/* C1 private Chromium + IndexedDB + approved study animation.
 * Fixed test RNG is never exposed publicly; zero sample earns all 42 study
 * points via actual user clicks and 70s foreground playback. */
const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),mime={'.mjs':'text/javascript;charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.mp3':'audio/mpeg','.ogg':'audio/ogg','.css':'text/css;charset=utf-8'};
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/web/development-center/studio.css"><link rel="stylesheet" href="/web/development-center/study.css"><main id="mount"></main><aside id="progress"></aside>');}
  if(u.pathname==='/favicon.ico'){res.writeHead(204);return res.end();}
  const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))throw Error('bad path');
  res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1000,height:800},timezoneId:'America/Los_Angeles'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  const url='http://127.0.0.1:'+server.address().port+'/';await page.goto(url);
  await page.evaluate(async()=>{
   const {CDV_NAMESPACE,FORMAL_NAMESPACE,AB02_NAMESPACE,openPlayerRepository,needsCDVRecovery,checksum}=await import('/src/player-state/repository.mjs');
   const {createPlayerService}=await import('/src/player-state/service.mjs');
   const {SCHEMA_VERSION}=await import('/src/player-state/model.mjs');
   const {beginActivity,finishActivity}=await import('/src/player-state/activities.mjs');
   const {createCDVInitialState}=await import('/src/progression/economy.mjs');
   const {lockStudyResult}=await import('/src/progression/study-authority.mjs');
   const {validateProgressionState,readAcquisitionStatus,acquireFromCompletion,buildBattlePlayer,canEnterOwnedBattle}=await import('/src/progression/acquisition.mjs');
   const {createWorldNavigation,assertWorldLocation,getWorldMap}=await import('/src/exploration/world.mjs');
   const {createStudyWorkshop}=await import('/src/study/workshop.mjs');
   const {mountProgressionPanel}=await import('/src/progression/panel.mjs');
   const expect=(v,m)=>{if(!v)throw Error(m);};
   expect(!await needsCDVRecovery(),'fresh route guard');expect(!(await indexedDB.databases()).some(x=>x.name===CDV_NAMESPACE),'fresh route created DB');
   const repo=await openPlayerRepository({namespace:CDV_NAMESPACE,initialState:createCDVInitialState(Date.now(),{representative:false})});
   let panel,svc=createPlayerService({repo,owner:'c1-zero',validateSave:s=>{validateProgressionState(s);assertWorldLocation(s.location);},onChange:()=>panel?.refresh(),checkpointMs:10000});
   await svc.open();const nav=createWorldNavigation(svc);await nav.travel('academy-01');
   const map=getWorldMap('academy-01'),door=map.doors.find(d=>d.scenePath==='assets/backgrounds/01/01-02.webp');expect(door,'study door missing');
   const pose={mapId:map.id,sceneId:null,x:door.x,y:door.y,direction:'left'};assertWorldLocation(pose);nav.savePose(pose);await nav.enterScene(door.id,pose);
   const state=()=>svc.getSnapshot().state;
   expect(state().abilities['推理']===0&&!readAcquisitionStatus(state(),'01A-1').available&&!canEnterOwnedBattle(state()),'zero test seed is not zero');
   const study=await createStudyWorkshop({container:document.querySelector('#mount'),repoBase:new URL('/',location.href),assetBase:new URL('/',location.href),integration:{
    academy:'01',gender:'female',
    state(){const s=state(),a=s.activity,p=a?.type==='study'?a.payload:null,q=s.quotas.study;return {quota:q.points,nextAt:q.points<100?Date.now()+q.remainingMs:null,values:s.abilities,pending:p?{id:a.id,academy:p.academyId,gender:p.gender,axes:p.axes,results:p.results}:null};},
    begin({academy,gender,count}){const id=crypto.randomUUID();return svc.command('study-start',{id,academy,gender,count},s=>beginActivity(s,{id,type:'study',payload:lockStudyResult(s,{academyId:academy,gender,count},()=>.5)}));},
    settle(id){return svc.command('study-finish',{id},s=>finishActivity(s,id),{operationId:'finish:'+id});},
    exit(){}
   }});
   panel=mountProgressionPanel({container:document.querySelector('#progress'),service:svc});
   // Local-only inspection API is deliberately not in the published entry.
   window.__c1={study,state:()=>structuredClone(state()),status:()=>readAcquisitionStatus(state(),'01A-1'),
    async afterStudy(){
     expect(state().abilities['推理']===42&&state().quotas.study.points===86,'actual 14 study increment/debit mismatch');
     expect(readAcquisitionStatus(state(),'01A-1').available&&!canEnterOwnedBattle(state())&&!state().skills['01A'],'study was confused with actual acquisition');
     expect(state().location.sceneId==='bg-01-02'&&state().location.direction==='left','study original location mismatch');
     await nav.exitScene();
     const targetId='01A-1',taskId='c1-engineering-completion';
     // C interface guard evidence: a synthetic completed D record exists only
     // within this engineering test; genuine public D gameplay is separately tested.
     const receipt={taskId,targetId,completedPointIds:['p']};
     await svc.command('c1-accepted-task-fixture',{taskId,targetId},s=>{s.tasks[taskId]={targetId,definitionRevision:'test',accepted:true,completed:false,points:{p:{kind:'quiz',status:'entered'}},items:{}};return true;});
     let rejected=false;try{await svc.command('c1-invalid-grant',{receipt},s=>acquireFromCompletion(s,targetId,{completionReceipt:receipt}));}catch{rejected=true;}expect(rejected&&!state().skills['01A'],'incomplete receipt granted');
     const command=()=>svc.command('c1-complete-test-fixture',{receipt},s=>{s.tasks[taskId].points.p.status='completed';const result=acquireFromCompletion(s,targetId,{completionReceipt:receipt});s.tasks[taskId].completed=true;s.tasks[taskId].completionReceipt=receipt;return result;},{operationId:'c1-real-receipt'});
     const first=await command(),second=await command();expect(!first.duplicate&&second.duplicate&&state().skills['01A']===1&&canEnterOwnedBattle(state()),'single acquisition receipt not durable');
     expect(buildBattlePlayer(state()).skills['01A']===1,'battle build missing owned rank');
     const exported=await svc.exportSave();expect(JSON.parse(exported).version===SCHEMA_VERSION,'wrong schema version');
     const foreign=await openPlayerRepository({namespace:AB02_NAMESPACE});let bad=false;try{await svc.importSave(await foreign.exportSave());}catch{bad=true;}foreign.close();expect(bad,'AB02 import crossed CDV');
     expect(!(await indexedDB.databases()).some(x=>x.name===FORMAL_NAMESPACE),'CDV test wrote formal DB');
     const saved=state();await study.dispose();panel.dispose();await svc.dispose();
     const reloadRepo=await openPlayerRepository({namespace:CDV_NAMESPACE}),reloaded=await reloadRepo.read();expect(reloaded.state.skills['01A']===1&&reloaded.state.abilities['推理']===42,'reload lost acquisition');reloadRepo.close();
     // Real schema migration of a prior v1 isolated record with subunit
     // accrued material; no gameplay fixture is imported into CDV.
     const legacyName='wandao.player.c1.test.legacy',oldRepo=await openPlayerRepository({namespace:legacyName});oldRepo.close();
     const raw=await new Promise((resolve,reject)=>{const r=indexedDB.open(legacyName);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
     await new Promise((resolve,reject)=>{const tx=raw.transaction('snapshot','readwrite'),store=tx.objectStore('snapshot'),r=store.get('single');r.onsuccess=()=>{const record=r.result,s=record.current.body.state;s.version=1;s.resources['定相砂']=7;s.production.remainder['定相砂']=2700000;record.current.checksum=checksum(record.current.body);store.put(record,'single');};tx.oncomplete=resolve;tx.onerror=reject;});raw.close();
     const migrated=await openPlayerRepository({namespace:legacyName}),oldState=(await migrated.read()).state;migrated.close();expect(oldState.version===SCHEMA_VERSION&&oldState.resources['定相砂']===7.75&&oldState.production.remainder['定相砂']===0,'real IDB migration lost fractional balance');
     return {zeroStart:true,ordinaryStudyCount:14,earnedReasoning:saved.abilities['推理'],quota:saved.quotas.study.points,acquired:saved.skills['01A'],actualOwnedBattle:true,duplicateReceipt:true,legacyBalance:oldState.resources['定相砂'],isolatedScope:true,realIDBReload:true};
    }
   };
  });
  const button=page.getByRole('button',{name:'開始研習',exact:true});await button.waitFor();await page.waitForFunction(()=>!window.__c1.study.getStats().loading&&window.__c1.study.getStats().resources>=20,null,{timeout:30000});
  const began=Date.now();
  await page.getByLabel('研習次數').selectOption('10');await button.click();
  await page.waitForFunction(()=>window.__c1.state().activity?.payload.count===10);assert.equal(await page.evaluate(()=>window.__c1.state().abilities['推理']),0);
  assert.equal(await page.getByRole('button',{name:'返回探索',exact:true}).isVisible(),false);
  await page.waitForFunction(()=>!window.__c1.state().activity&&window.__c1.state().abilities['推理']===30,null,{timeout:120000});
  await page.getByLabel('研習次數').selectOption('4');await button.click();
  await page.waitForFunction(()=>window.__c1.state().activity?.payload.count===4);assert.equal(await page.evaluate(()=>window.__c1.state().abilities['推理']),30);
  await page.waitForFunction(()=>!window.__c1.state().activity&&window.__c1.state().abilities['推理']===42,null,{timeout:65000});
  const elapsedMs=Date.now()-began;assert.ok(elapsedMs>=70000,'study animation was shortened');
  const results=await page.evaluate(()=>window.__c1.afterStudy());assert.deepEqual(errors,[]);
  console.log(JSON.stringify({browser:browser.version(),elapsedMs,...results,errors},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
