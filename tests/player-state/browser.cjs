/* Real Chromium/IndexedDB integration + local-only AB01B engineering harness. Run: node tests/player-state/browser.cjs */
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(u.pathname==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end('<!doctype html><html lang="zh-Hant"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main id="mount"></main><script type="module">import {mountAb01B} from "/tests/ab01/foundation.mjs";window.ab01=mountAb01B(document.querySelector("#mount"));</script></body></html>');}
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
  // Carry forward the formerly public integration fixture in this local-only harness.
  await page.getByRole('button',{name:'開始問答測試',exact:true}).click();
  await page.getByText(/活動：task-quiz/).waitFor();
  await page.getByRole('button',{name:'完成活動（問答6正解）',exact:true}).click();
  await page.getByText(/ab-quiz:completed/).waitFor();
  assert.match(await page.locator('[data-ab01b] pre').textContent(),/故事 99\/100/);
  // The virtual time controls remain executable, but are no longer deployed.
  await page.getByLabel('前進分鐘，可輸入負數').fill('10');
  await page.getByLabel('時間模式').selectOption('offline');
  await page.getByRole('button',{name:'套用時間',exact:true}).click();
  await page.getByText(/故事 100\/100/).waitFor();
  await page.getByText(/研習 99\/100/).waitFor();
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
   const {freshPlayerState,makeLocation,SCHEMA_VERSION}=await import('/src/player-state/model.mjs');
   const {createPlayerService}=await import('/src/player-state/service.mjs');
   const {beginActivity}=await import('/src/player-state/activities.mjs');
   const {advanceTime}=await import('/src/player-state/time.mjs');
   const expect=(v,m)=>{if(!v)throw Error(m)};const eventually=async(fn,m)=>{const deadline=performance.now()+2000;while(!fn()&&performance.now()<deadline)await new Promise(r=>setTimeout(r,10));expect(fn(),m);};const rejects=async(fn)=>{try{await fn();throw Error('expected failure')}catch(e){if(e.message==='expected failure')throw e;}};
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
   const migrated=await openPlayerRepository({namespace:prefix});sb=await migrated.read();expect(sb.state.version===SCHEMA_VERSION&&sb.owner===null&&Array.isArray(sb.state.time.dayLedger),'persisted migration failed');migrated.close();
   await editRaw(r=>{r.current.checksum='corrupt';r.backup=null});
   const external=await openPlayerRepository({namespace:prefix});await rejects(()=>external.restoreExternal('external',JSON.stringify(bad)));sb=await external.restoreExternal('external',exported);expect(sb.state.resources.gold===2,'external recovery failed');external.close();
   // Controller uses the real DB and injected wall/monotonic + real EventTarget lifecycle.
   const svcRepo=await openPlayerRepository({namespace:prefix+'.service',initialState:freshPlayerState(1000000)});let wall=1000000,mono=0;
   const doc=new EventTarget();doc.hidden=false;const win=new EventTarget();const service=createPlayerService({repo:svcRepo,owner:'service',wallNow:()=>wall,monoNow:()=>mono,documentRef:doc,windowRef:win,autoSample:false,locationDebounceMs:20});
   await service.open();service.queueLocation(makeLocation('radial',769,490));service.queueLocation(makeLocation('radial',770,490));await eventually(()=>service.getSnapshot().state.location.x===770,'location coalescing failed');
   await service.command('fixture',null,s=>{s.tasks.t={points:{q:{kind:'quiz',status:'available'}}};s.quotas.study.points=1;s.production.rates.gold=100;});
   await service.command('quiz',null,s=>beginActivity(s,{id:'quiz',type:'task-quiz',payload:{taskId:'t',taskPointId:'q'}}));
   doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await eventually(()=>service.getSnapshot().state.activity===null,'background quiz not discarded');
   wall+=600000;mono+=600000;doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await eventually(()=>service.getSnapshot().state.quotas.study.points===2,'background recovery failed');
   await service.dispose();
   // A known rejected forward-time interval survives actual DB reopen and is not reissued on offline replay.
   const h=3600000,anchor=Date.parse('2027-01-01T04:00:00+08:00'),clockNamespace=prefix+'.clock-anomaly';
   const clockState=freshPlayerState(anchor);clockState.production.rates.gold=100;clockState.quotas.story.points=20;
   clockState.quotas.study.points=30;clockState.contest.used=['0'];clockState.battle.successesToday=8;
   let clockRepo=await openPlayerRepository({namespace:clockNamespace,initialState:clockState}),cv=await clockRepo.claim('clock');
   const clockReq=(operationId,input)=>({owner:'clock',fence:cv.fence,revision:cv.revision,operationId,kind:'clock',input});
   const clockTick=async(operationId,input)=>{cv=await clockRepo.commit(clockReq(operationId,input),s=>advanceTime(s,input));return cv.result;};
   const jump={now:anchor+2*h,mode:'active',monotonicElapsedMs:0};
   clockRepo.setFaultHook((phase,tx)=>{if(phase==='after-put-before-complete')tx.abort()});
   await rejects(()=>clockTick('aborted-forward',jump));clockRepo.setFaultHook(null);
   cv=await clockRepo.read();expect(cv.state.time.wallMs===anchor&&cv.state.time.untrusted.length===0,'aborted clock update not atomic');
   expect((await clockTick('forward',jump)).kind==='anomaly','clock jump not detected');
   await clockTick('backward',{now:anchor,mode:'active',monotonicElapsedMs:0});
   await clockRepo.release({owner:'clock',fence:cv.fence});clockRepo.close();
   clockRepo=await openPlayerRepository({namespace:clockNamespace});cv=await clockRepo.claim('clock');
   expect(cv.state.time.untrusted.length===1,'quarantine lost after DB reopen');
   const replay={now:anchor+2*h,mode:'offline',monotonicElapsedMs:null},replayRequest=clockReq('offline-replay',replay);
   cv=await clockRepo.commit(replayRequest,s=>advanceTime(s,replay));
   expect(cv.result.creditedMs===0&&cv.result.productionMs===0&&cv.result.resets===0,'known abnormal wall range replay granted');
   expect(cv.state.quotas.story.points===20&&cv.state.quotas.study.points===30&&cv.state.resources.gold===0&&cv.state.contest.q['0']===24&&cv.state.contest.used[0]==='0'&&cv.state.battle.successesToday===8,'clock replay mutated rewards or flags');
   const replayDuplicate=await clockRepo.commit(replayRequest,s=>{throw Error('duplicate clock operation was executed')});
   expect(replayDuplicate.duplicate,'clock operation receipt lost');
   await clockTick('correct',{now:anchor,mode:'active',monotonicElapsedMs:0});
   await clockTick('trusted-live',{now:anchor+1000,mode:'active',monotonicElapsedMs:1000});
   expect(cv.state.time.untrusted.length===0,'recovery still held a future quarantine');
   await clockTick('legit-offline',{now:anchor+2*h,mode:'offline',monotonicElapsedMs:null});
   expect(cv.state.resources.gold===200&&cv.state.contest.q['0']===29&&cv.state.quotas.story.points===32&&cv.state.quotas.study.points===42,'normal rewards did not recover');
   // Standalone rollback from a recovered ordinary state also protects earlier unvisited dates.
   await clockTick('standalone-backward',{now:anchor-26*h,mode:'active',monotonicElapsedMs:0});
   await clockTick('standalone-backward-replay',{now:anchor-h,mode:'offline',monotonicElapsedMs:null});
   expect(cv.result.creditedMs===0&&cv.result.productionMs===0&&cv.result.resets===0,'standalone rollback replay granted');
   expect(cv.state.resources.gold===200&&cv.state.contest.q['0']===29,'standalone rollback replay mutated rewards');
   clockRepo.close();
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
   return {faults:3,revisionRace:1,staleFence:3,exportImport:1,backup:1,externalRecovery:1,migration:1,serviceLifecycle:1,clockAnomalyAtomicReopen:1,bytes,populatedMs,readings,writes};
  });
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browser.version(),viewports:['390x844','844x390','1280x800'],timezone:'America/Los_Angeles',localHarness:{quizAtomicSuccess:true,virtualQuotaRecovery:true},realIDB:evidence},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
