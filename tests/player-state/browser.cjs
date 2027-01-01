/* Real Chromium/IndexedDB integration + actual AB01B viewer entry. Run: node tests/player-state/browser.cjs */
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(u.pathname==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end('<!doctype html><html lang="zh-Hant"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main id="mount"></main><script type="module">import {mountAb01B} from "/web/development-center/ab01-b.mjs";window.ab01=mountAb01B(document.querySelector("#mount"));</script></body></html>');}
  const file=path.resolve(root,'.'+u.pathname);if(!file.startsWith(root+path.sep))throw Error('bad path');res.setHeader('Content-Type',file.endsWith('.mjs')?'text/javascript;charset=utf-8':'text/plain;charset=utf-8');res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  const c=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles'});const page=await c.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
  await page.getByRole('status').filter({hasText:'已取得測試存檔寫入權'}).waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'portrait overflow');
  await page.getByRole('button',{name:'研習兩次（固定結果）'}).click();await page.getByText(/研習 98\/100/).waitFor();
  await page.getByRole('button',{name:'中斷／恢復判定'}).click();await page.getByRole('status').filter({hasText:'recover-locked'}).waitFor();
  await page.getByRole('button',{name:'完成活動（問答6正解）'}).click();await page.getByText(/推理 9/).waitFor();
  await page.getByRole('button',{name:'匯出 JSON',exact:true}).click();await page.getByRole('status').filter({hasText:'已匯出'}).waitFor();
  assert.equal(JSON.parse(await page.getByRole('textbox',{name:'隔離存檔 JSON'}).inputValue()).payload.state.abilities['推理'],9);
  for(const viewport of [{width:844,height:390},{width:1280,height:800}]){
   await page.setViewportSize(viewport);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'viewport overflow');
  }
  // A second real tab must explicitly claim, then stale first-tab writes fail.
  const second=await c.newPage();await second.goto(url);await second.getByRole('status').filter({hasText:'另一頁'}).waitFor();
  await second.getByRole('button',{name:'接管寫入權'}).click();await second.getByRole('status').filter({hasText:'已接管'}).waitFor();
  await page.getByRole('button',{name:'研習兩次（固定結果）'}).click();await page.getByRole('status').filter({hasText:'stale'}).waitFor();
  assert.equal(await page.getByRole('button',{name:'研習兩次（固定結果）'}).isDisabled(),true);
  const evidence=await second.evaluate(async()=>{
   const {openPlayerRepository,checksum,parseExport,FORMAL_NAMESPACE}=await import('/src/player-state/repository.mjs');
   const {freshPlayerState,makeLocation}=await import('/src/player-state/model.mjs');
   const {createPlayerService}=await import('/src/player-state/service.mjs');
   const {beginActivity}=await import('/src/player-state/activities.mjs');
   const expect=(v,m)=>{if(!v)throw Error(m)};const rejects=async(fn)=>{try{await fn();throw Error('expected failure')}catch(e){if(e.message==='expected failure')throw e;}};
   const prefix='wandao.player.ab01b.test.'+crypto.randomUUID(),repo=await openPlayerRepository({namespace:prefix});
   let snap=await repo.claim('writer-A');const request=(operationId,kind='test')=>({owner:'writer-A',fence:snap.fence,revision:snap.revision,operationId,kind,input:{n:1}});
   const change=s=>{s.resources.gold+=1;return s.resources.gold;};
   // Three actual IDB failure boundaries.
   repo.setFaultHook(phase=>{if(phase==='before-write')throw Error('injected pre-write');});await rejects(()=>repo.commit(request('before'),change));repo.setFaultHook(null);expect((await repo.read()).state.resources.gold===0,'pre-write corruption');
   repo.setFaultHook((phase,tx)=>{if(phase==='after-put-before-complete')tx.abort()});await rejects(()=>repo.commit(request('mid'),change));repo.setFaultHook(null);expect((await repo.read()).state.resources.gold===0,'mid transaction corruption');
   const after=request('after');repo.setFaultHook(phase=>{if(phase==='after-commit')throw Error('lost acknowledgement');});await rejects(()=>repo.commit(after,change));repo.setFaultHook(null);
   snap=await repo.read();expect(snap.state.resources.gold===1,'lost ack did not commit');const dup=await repo.commit(after,change);expect(dup.duplicate&&dup.state.resources.gold===1,'duplicate credited');
   // Competing revisions and actual owner fencing.
   const a=request('parallel-a'),b=request('parallel-b');const race=await Promise.allSettled([repo.commit(a,change),repo.commit(b,change)]);expect(race.filter(x=>x.status==='fulfilled').length===1,'revision race');snap=await repo.read();
   const other=await openPlayerRepository({namespace:prefix});await rejects(()=>other.claim('writer-B'));let sb=await other.claim('writer-B',{takeover:true});await rejects(()=>repo.commit(request('stale'),change));
   const ticket=()=>({owner:'writer-B',fence:sb.fence,revision:sb.revision});
   const exported=await other.exportSave(),oldTicket=ticket(),bad=JSON.parse(exported);bad.payload.state.resources.gold++;
   await rejects(()=>parseExport(exported,{expectedScope:'formal'}));expect(JSON.parse(exported).scope==='isolated-test','export scope missing');
   await rejects(()=>other.importSave(ticket(),JSON.stringify(bad)));expect((await other.read()).state.resources.gold===2,'bad import modified state');
   sb=await other.importSave(ticket(),exported);await rejects(()=>other.commit({...oldTicket,operationId:'old-import',kind:'test'},change));
   const prior=ticket();sb=await other.reset(ticket(),Date.now(),makeLocation());await rejects(()=>other.commit({...prior,operationId:'old-reset',kind:'test'},change));expect(sb.state.resources.gold===0,'reset failed');
   // Actual verified backup restoration, after deliberately corrupting only the test database.
   repo.close();other.close();
   async function editRaw(fn){let db=await new Promise((resolve,reject)=>{const r=indexedDB.open(prefix,1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    await new Promise((resolve,reject)=>{const tx=db.transaction('snapshot','readwrite'),store=tx.objectStore('snapshot'),g=store.get('single');g.onsuccess=()=>{const v=g.result;fn(v);store.put(v,'single')};tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});db.close();}
   await editRaw(r=>{r.current.checksum='corrupt'});
   const repair=await openPlayerRepository({namespace:prefix});let status=await repair.status();expect(!status.currentOK&&status.backupOK,'bad snapshot not detected');await rejects(()=>repair.read());
   const recover=await repair.claimRecovery('recovery');sb=await repair.recoverBackup(recover);expect(sb.state.resources.gold===2,'backup wrong');repair.close();
   // Explicit v0 prototype migration in persisted record. No old workshop state is imported.
   await editRaw(r=>{r.current.body.state.version=0;delete r.current.body.state.activityIds;delete r.current.body.state.time.covered;delete r.current.body.state.time.dayLedger;r.current.checksum=checksum(r.current.body)});
   const migrated=await openPlayerRepository({namespace:prefix});sb=await migrated.read();expect(sb.state.version===1&&sb.owner===null&&Array.isArray(sb.state.time.dayLedger),'persisted migration failed');migrated.close();
   await editRaw(r=>{r.current.checksum='corrupt';r.backup=null});
   const external=await openPlayerRepository({namespace:prefix});await rejects(()=>external.restoreExternal('external',JSON.stringify(bad)));sb=await external.restoreExternal('external',exported);expect(sb.state.resources.gold===2,'external recovery failed');external.close();
   // Controller uses the real DB and injected wall/monotonic + real EventTarget lifecycle.
   const svcRepo=await openPlayerRepository({namespace:prefix+'.service',initialState:freshPlayerState(1000000)});let wall=1000000,mono=0;
   const doc=new EventTarget();doc.hidden=false;const win=new EventTarget();const service=createPlayerService({repo:svcRepo,owner:'service',wallNow:()=>wall,monoNow:()=>mono,documentRef:doc,windowRef:win,autoSample:false,locationDebounceMs:20});
   await service.open();service.queueLocation(makeLocation('radial',769,490));service.queueLocation(makeLocation('radial',770,490));await new Promise(r=>setTimeout(r,40));
   expect(service.getSnapshot().state.location.x===770,'location coalescing failed');
   await service.command('fixture',null,s=>{s.tasks.t={points:{q:{kind:'quiz',status:'available'}}};s.quotas.study.points=1;s.production.rates.gold=100;});
   await service.command('quiz',null,s=>beginActivity(s,{id:'quiz',type:'task-quiz',payload:{taskId:'t',taskPointId:'q'}}));
   doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,30));expect(service.getSnapshot().state.activity===null,'background quiz not discarded');
   wall+=600000;mono+=600000;doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,30));expect(service.getSnapshot().state.quotas.study.points===2,'background recovery failed');
   await service.dispose();
   // Representative synthetic save size/latency; not a claim about final production data.
   const perfRepo=await openPlayerRepository({namespace:prefix+'.perf'});let p=await perfRepo.claim('perf');
   const t0=performance.now();p=await perfRepo.commit({owner:'perf',revision:p.revision,fence:p.fence,operationId:'populate',kind:'synthetic'},s=>{
    for(let i=0;i<480;i++){const points={};for(let j=0;j<14;j++)points['p'+i+'-'+j]={kind:'quiz',status:'available'};s.tasks['t'+i]={points};}
    for(let i=0;i<1000;i++)s.gear.inventory['g'+i]={tier:4,affixes:[1,2,3,4]};return true;
   });
   const populatedMs=performance.now()-t0,bytes=new TextEncoder().encode(await perfRepo.exportSave()).length;const readings=[],writes=[];
   for(let i=0;i<10;i++){
    let t=performance.now();p=await perfRepo.read();readings.push(performance.now()-t);t=performance.now();p=await perfRepo.commit({owner:'perf',revision:p.revision,fence:p.fence,operationId:'perf'+i,kind:'test'},s=>{s.resources.gold++;return true});writes.push(performance.now()-t);
   }
   perfRepo.close();expect(!(await indexedDB.databases()).some(d=>d.name===FORMAL_NAMESPACE),'formal namespace unexpectedly written');
   return {faults:3,revisionRace:1,staleFence:3,exportImport:1,backup:1,externalRecovery:1,migration:1,serviceLifecycle:1,bytes,populatedMs,readings,writes};
  });
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browser.version(),viewports:['390x844','844x390','1280x800'],timezone:'America/Los_Angeles',realIDB:evidence},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
