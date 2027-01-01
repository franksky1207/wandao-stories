/* Local-only real IndexedDB/AB02 service integration. Not included in a public build. */
const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const server=createServer(async(req,res)=>{
 try{const uri=new URL(req.url,'http://localhost');if(uri.pathname==='/')return res.end('<!doctype html><title>AB02 isolated service test</title>');
 const f=path.resolve(root,'.'+uri.pathname);if(!f.startsWith(root+path.sep))throw Error('bad path');
 res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript;charset=utf-8':'text/plain');res.end(await readFile(f));}catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles'});await page.goto('http://127.0.0.1:'+server.address().port+'/');
 const evidence=await page.evaluate(async()=>{
  const {AB02_NAMESPACE,AB01_NAMESPACE,FORMAL_NAMESPACE,openPlayerRepository,needsExplorationRecovery,checksum}=await import('/src/player-state/repository.mjs');
  const {createPlayerService}=await import('/src/player-state/service.mjs');
  const {createExplorationInitialState,createExplorationActivities,validateExplorationSave}=await import('/src/exploration/activities.mjs');
  const {makeLocation}=await import('/src/player-state/model.mjs');
  const {movePlayer}=await import('/src/player-state/activities.mjs');
  const expect=(x,m)=>{if(!x)throw Error(m);};
  const reject=async f=>{let failed=false;try{await f()}catch{failed=true;}expect(failed,'expected rejection');};
  const doc=new EventTarget();doc.hidden=false;const win=new EventTarget();let wall=Date.now(),mono=0;
  const options={wallNow:()=>wall,monoNow:()=>mono,documentRef:doc,windowRef:win,autoSample:false,validateSave:validateExplorationSave,resetState:createExplorationInitialState};
  expect(!await needsExplorationRecovery(),'fresh DB incorrectly locked');
  expect(!(await indexedDB.databases()).some(x=>x.name===AB02_NAMESPACE),'fresh home created DB');
  const repo=await openPlayerRepository({namespace:AB02_NAMESPACE,initialState:createExplorationInitialState(wall)});
  const a=createPlayerService({repo,owner:'tab-A',...options});await a.open();
  expect(a.isWritable(),'first writer');
  await a.command('study-scene',null,s=>movePlayer(s,makeLocation('academy-01',10,10,'left','bg-01-02')));
  const c=createExplorationActivities({service:a,documentRef:doc,rng:()=>.05});
  const original=a.getSnapshot().state.location;await c.start('study',{academyId:'01',count:2});
  const locked=a.getSnapshot().state.activity;expect(await needsExplorationRecovery(),'locked save recovery missing');
  const repo2=await openPlayerRepository({namespace:AB02_NAMESPACE}),b=createPlayerService({repo:repo2,owner:'tab-B',...options});
  await b.open();expect(!b.isWritable(),'second tab silently acquired');await b.takeover();expect(b.isWritable(),'takeover failed');
  await reject(()=>a.command('stale-write',null,s=>{s.resources.gold++}));expect(!a.isWritable(),'stale writer re-adopted fence');
  expect(JSON.stringify(b.getSnapshot().state.activity)===JSON.stringify(locked),'study lock changed on takeover');
  const d=createExplorationActivities({service:b,documentRef:doc,rng:()=>.9});
  // After >=72h, pending activity remains and blocked settlement ID is NOT consumed.
  wall+=259200000;await b.checkpoint(); // active drift doesn't trigger sleep; force a real offline return.
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,20));
  wall+=259200000;doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,30));
  expect(b.getSnapshot().state.time.sleepNotice,'sleep notice missing');
  await d.finishLocked(locked.id);expect(b.getSnapshot().state.activity?.id===locked.id,'premature locked settlement');
  await b.acknowledgeSleep();await d.finishLocked(locked.id);expect(!b.getSnapshot().state.activity,'blocked receipt prevented legitimate settlement');
  expect(b.getSnapshot().state.abilities['推理']===52&&b.getSnapshot().state.quotas.study.points===98,'locked study duplicated or redrawn');
  expect(JSON.stringify(b.getSnapshot().state.location)===JSON.stringify(original),'exact return lost');expect(!await needsExplorationRecovery(),'settled activity guard still true');
  await d.start('task-quiz',{academyId:'01'});const q=d.getView().presentation.questions.map(x=>x.id).join(',');
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,30));expect(!b.getSnapshot().state.activity,'hidden quiz not discarded');
  doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,30));expect(b.getSnapshot().state.quotas.story.points===100,'quiz interruption charged');
  await d.start('task-quiz',{academyId:'01'});expect(d.getView().presentation.index===0,'quiz restart index');await d.interrupt();
  const exported=await b.exportSave(),bad=JSON.parse(exported);bad.payload.state.settings={};bad.checksum=checksum({format:bad.format,version:bad.version,scope:bad.scope,payload:bad.payload});
  const before=JSON.stringify(b.getSnapshot().state);await reject(()=>b.importSave(bad));expect(JSON.stringify(b.getSnapshot().state)===before,'bad export changed state');
  const foreignRepo=await openPlayerRepository({namespace:AB01_NAMESPACE});const foreign=await foreignRepo.exportSave();foreignRepo.close();await reject(()=>b.importSave(foreign));
  await b.resetSave(wall);expect(b.getSnapshot().state.abilities['推理']===40,'reset lost isolated sample');
  await b.importSave(exported);expect(b.getSnapshot().state.abilities['推理']===52,'legitimate import lost state');c.dispose();d.dispose();await a.dispose();await b.dispose();
  expect(!(await indexedDB.databases()).some(x=>x.name===FORMAL_NAMESPACE),'formal save polluted');
  // Corruption route guard and explicit service backup recovery.
  const raw=await new Promise((res,rej)=>{const r=indexedDB.open(AB02_NAMESPACE);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  await new Promise((res,rej)=>{const tx=raw.transaction('snapshot','readwrite'),store=tx.objectStore('snapshot'),g=store.get('single');g.onsuccess=()=>{const r=g.result;r.current.checksum='invalid';store.put(r,'single')};tx.oncomplete=res;tx.onerror=rej});raw.close();
  expect(await needsExplorationRecovery(),'corruption guard missing');
  const repairedRepo=await openPlayerRepository({namespace:AB02_NAMESPACE}),repair=createPlayerService({repo:repairedRepo,owner:'repair',...options});
  await reject(()=>repair.open());expect(repair.getRecoveryStatus().backupOK,'verified backup missing');await repair.recoverBackup();expect(repair.isWritable(),'backup recovery authority missing');await repair.dispose();
  return {freshGuardNoDb:true,lockedRecovery:true,secondTabReadOnly:true,staleWriterRejected:true,sleepThenSettlement:true,quizHiddenDiscard:true,scopeReject:true,validImportReset:true,corruptGuardBackup:true,formalNamespaceUntouched:true};
 });
 assert.equal(Object.values(evidence).every(Boolean),true);console.log(JSON.stringify({browser:browser.version(),evidence},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
