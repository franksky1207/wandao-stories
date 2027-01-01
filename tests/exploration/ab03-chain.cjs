/* AB-03 same-save, real IndexedDB + existing world and gameplay adapters.
   The injected wall/monotonic clock and storage failures are engineering-only. */
const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');if(url.pathname==='/')return res.end('<!doctype html><title>AB03 engineering</title>');
  const f=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!f.startsWith(root+path.sep))throw Error('bad path');
  res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript;charset=utf-8':f.endsWith('.json')?'application/json':'text/plain;charset=utf-8');
  res.end(await readFile(f));
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles'});await page.goto('http://127.0.0.1:'+server.address().port+'/');
  const started=Date.now();
  const evidence=await page.evaluate(async()=>{
   const {AB02_NAMESPACE,AB01_NAMESPACE,FORMAL_NAMESPACE,openPlayerRepository,needsExplorationRecovery,checksum,canonicalJson}=await import('/src/player-state/repository.mjs');
   const {createPlayerService}=await import('/src/player-state/service.mjs');
   const {createExplorationInitialState,createExplorationActivities,validateExplorationSave,migrateExplorationFixture}=await import('/src/exploration/activities.mjs');
   const {createWorldNavigation,getWorldMap,assertWorldLocation}=await import('/src/exploration/world.mjs');
   const {getFixture,flipLamp,lampSuccess}=await import('/src/interaction/challenge/batch1-grid.mjs');
   const {layouts}=await import('/src/study/layouts.mjs');
   const expect=(v,m)=>{if(!v)throw Error(m);};
   const equal=(a,b,m)=>expect(canonicalJson(a)===canonicalJson(b),m+' '+JSON.stringify({a,b}));
   const reject=async f=>{try{await f()}catch{return;}throw Error('expected operation to reject');};
   const wait=()=>new Promise(r=>setTimeout(r,10));
   let wall=Date.parse('2027-01-01T04:59:50+08:00'),mono=0,seed=20270101,quizClock=0,serial=0;
   const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const stats={},history=[];let repo,service,nav,controller,doc,win,owner;
   function record(name){const s=state();history.push({name,scene:s.location.sceneId,map:s.location.mapId,x:s.location.x,y:s.location.y,dir:s.location.direction,story:s.quotas.story.points,study:s.quotas.study.points,gold:s.resources.gold,day:s.time.day,q0:s.contest.q['0'],battle:s.battle.cleared,dailyBattle:s.battle.successesToday});}
   const state=()=>service.getSnapshot().state;
   async function open({takeover=false,fixture=false,name}={}){
    owner=name??'chain-'+(++serial);doc=new EventTarget();doc.hidden=false;win=new EventTarget();
    repo=await openPlayerRepository({namespace:AB02_NAMESPACE,...(fixture?{initialState:createExplorationInitialState(wall)}:{})});
    service=createPlayerService({repo,owner,wallNow:()=>wall,monoNow:()=>mono,documentRef:doc,windowRef:win,autoSample:false,resetState:createExplorationInitialState,recoverState:migrateExplorationFixture,validateSave:s=>validateExplorationSave(s,assertWorldLocation)});
    await service.open({takeover});
    nav=createWorldNavigation(service,{fixtureNpcs:true,repoBase:new URL('/',location.href)});
    controller=createExplorationActivities({service,rng,now:()=>quizClock,documentRef:doc});
   }
   async function reload(){controller.dispose();repo.close();await open({takeover:true});}
   async function active(ms){wall+=ms;mono+=ms;await service.checkpoint();}
   async function offline(ms){
    doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await service.checkpoint();wall+=ms;
    doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await service.checkpoint();
   }
   async function enter(doorId,heading='left'){
    const p=nav.getLocation(),door=getWorldMap(p.mapId).doors.find(d=>d.id===doorId);
    expect(door,'missing door '+doorId);
    const exact={mapId:p.mapId,x:door.x,y:door.y,direction:heading,sceneId:null};
    assertWorldLocation(exact);nav.savePose(exact);await nav.enterScene(doorId,exact);equal(nav.getLocation(),{...exact,sceneId:nav.getScene().id},'entry position mismatch');return nav.getLocation();
   }
   async function exit(expected){await nav.exitScene();equal(nav.getLocation(),{...expected,sceneId:null},'scene return mismatch');}
   async function npc(id){const n=(await nav.getNpcs()).find(x=>x.id===id);expect(n,'missing actor '+id);const p={mapId:n.mapId,x:n.x,y:n.y,direction:'up',sceneId:null};nav.savePose(p);const v=await nav.interactNpc(n.id,p);equal(nav.getLocation(),p,'NPC position mismatch');return v;}
   async function actualQuiz(correct){
    for(let i=0;i<10;i++){const q=controller.getView().presentation;expect(q.index===i,'quiz index');await controller.quizAnswer(correct?q.question.correctIndex:(q.question.correctIndex+1)%4,i);await controller.quizNext(i);}
   }
   async function battle(){
    let i=0;for(;state().activity&&i<480;i++)await controller.tickBattle(250);
    expect(!state().activity,'battle did not reach terminal result');return {frames:i,time:controller.getView().battleBatch.snapshot.time};
   }
   expect(!await needsExplorationRecovery(),'fresh origin has pending save');await open({fixture:true});record('初始主城');
   await nav.travel('academy-13');const a13=nav.getLocation();expect(a13.mapId==='academy-13','13 academy arrival');assertWorldLocation(a13);
   await nav.travel('academy-01');const m=getWorldMap('academy-01'),layout=layouts.find(x=>x.id==='01'),studyDoor=m.doors.find(d=>d.scenePath===layout.background);
   const studyPos=await enter(studyDoor.id,'left');
   const initialStudy=state().quotas.study.points;
   await controller.start('study',{academyId:'01',gender:'female',count:2});const lock=structuredClone(state().activity);
   expect(state().quotas.study.points===initialStudy-2,'study not predebited');
   const lockedExport=await service.exportSave();
   await reject(()=>nav.travel('academy-02'));await reject(()=>nav.exitScene());await reject(()=>controller.start('contest'));await reject(()=>service.resetSave());await reject(()=>service.importSave(lockedExport));
   wall+=15000;await reload();equal(state().activity,lock,'reload altered study lock');
   expect(state().contest.q['0']===29,'05:00 reset during study not counted');expect(state().quotas.study.points===initialStudy-2,'reload duplicated study debit');
   await repo.setFaultHook((phase,tx)=>{if(phase==='after-put-before-complete')tx.abort();});await reject(()=>controller.finishLocked(lock.id));repo.setFaultHook(null);
   equal(state().activity,lock,'aborted settlement changed lock');expect(state().abilities['推理']===40,'aborted settlement credited ability');
   await controller.finishLocked(lock.id);await controller.finishLocked(lock.id);
   const expectedStudy=40+lock.payload.results.reduce((sum,v)=>sum+(v?6:3),0);
   expect(state().abilities['推理']===expectedStudy,'study result not exactly once');equal(nav.getLocation(),studyPos,'study return');
   record('跨05:00／重載／故障後研習結算');await exit(studyPos);
   await nav.travel('radial');const contestPos=await enter('contest','right');
   // Real contest lock across the next effective 05:00: preserve both
   // calibrated strength from the start and the new action's daily eligibility.
   // C-line production is not connected. Inject only a representative
   // fixed 5/h material rate in engineering scope to validate the same
   // shared clock and durable 12h cap alongside actual activities.
   await service.command('ab03-boundary-production',null,s=>{s.production.rates['岩芯鋼']=5;return true;});
   const productionBefore=state().resources['岩芯鋼'];
   await offline(86400000-10000);
   expect(state().resources['岩芯鋼']===productionBefore+60,'offline production exceeded 12h cap');
   await controller.start('contest',{contestId:'0'});const crossing=structuredClone(state().activity),crossGold=state().resources.gold;
   expect(crossing.payload.result.qualified,'representative contest failed qualification unexpectedly');
   await active(10000);expect(state().contest.q['0']===crossing.payload.qAtStart+5,'locked contest lost natural reset');expect(!state().contest.used.includes('0'),'old contest consumed new day');
   await controller.finishLocked(crossing.id);expect(state().contest.q['0']===crossing.payload.result.calibratedQ+5,'calibration overwrote cross-day natural growth');
   expect(state().resources.gold===crossGold+crossing.payload.result.rewards.gold,'cross-day contest wrong reward');record('競賽跨日校準／新日資格');
   await controller.start('contest',{contestId:'0'});const contest=structuredClone(state().activity),gold=state().resources.gold;
   // 72h exactly: whole interval must be skipped, lock survives, one subsequent settlement.
   const preSleep={q:state().contest.q['0'],gold,material:state().resources['岩芯鋼'],story:state().quotas.story,study:state().quotas.study,used:state().contest.used};
   await offline(259200000);
   expect(state().time.sleepNotice,'72h did not enter sleep');
   equal(state().activity,contest,'sleep changed contest lock');equal(state().contest.used,preSleep.used,'sleep reset contest ticket');
   equal(state().quotas.story,preSleep.story,'sleep recovered story');equal(state().quotas.study,preSleep.study,'sleep recovered study');
   expect(state().contest.q['0']===preSleep.q&&state().resources.gold===gold&&state().resources['岩芯鋼']===preSleep.material,'sleep awarded time');
   await controller.finishLocked(contest.id);expect(state().activity?.id===contest.id,'settled through sleep guard');
   await service.acknowledgeSleep();
   // Critical AB03 case: a response lost AFTER durable completion is not a failed activity;
   // recover the exact operation receipt from the owning save, not a second/anonymous award.
   repo.setFaultHook(phase=>{if(phase==='after-commit')throw Error('AB03 injected lost completion response');});
   await controller.finishLocked(contest.id);
   repo.setFaultHook(null);
   expect(!state().activity,'contest did not settle');expect(state().resources.gold===gold+contest.payload.result.rewards.gold,'contest reward incorrect');
   expect(state().contest.q['0']===contest.payload.result.calibratedQ,'contest calibration incorrect');
   equal(nav.getLocation(),contestPos,'contest return');await controller.finishLocked(contest.id);expect(state().resources.gold===gold+contest.payload.result.rewards.gold,'contest double reward');
   record('72小時休眠／競賽回覆遺失後一次結算');await exit(contestPos);
   const battlePos=await enter('battle','down');
   repo.setFaultHook(phase=>{if(phase==='after-commit')throw Error('AB03 injected lost start response');});
   await controller.start('off-campus');repo.setFaultHook(null);
   expect(controller.getView().battleBatch?.snapshot,'lost start response left active battle without actual local session');expect(state().activity.payload.speed===1,'offcampus speed');
   await reject(()=>controller.interrupt());await controller.tickBattle(250);await reload();expect(!state().activity&&state().battle.cleared===0,'reload granted unfinished battle');
   equal(nav.getLocation(),battlePos,'unfinished battle return mismatch');
   await controller.start('off-campus');const actual=await battle();expect(state().battle.cleared===1&&state().battle.successesToday===1,'real offcampus win did not count');
   stats.offCampus=actual;record('校外真實戰鬥完成／未完成重載作廢');
   await offline(86400000-10000);
   await controller.start('off-campus');const crossingStage=state().activity;expect(crossingStage.payload.stage===2,'next stage not sequential');
   await active(10000);expect(state().battle.successesToday===0,'daily battle counter did not reset');
   stats.crossDayBattle=await battle();expect(state().battle.cleared===2&&state().battle.successesToday===0,'prior day victory consumed new day quota');
   record('校外第二關跨05:00歸屬開始日');await exit(battlePos);
   await nav.travel('academy-01');const guide=await npc('ab02-fixture-math-guide');expect(guide.actions.some(a=>a.type==='task-quiz'),'quiz NPC missing');
   const qAction=guide.actions.find(a=>a.type==='task-quiz'),qPos=nav.getLocation(),baseStory=state().quotas.story.points;
   await controller.acceptFixtureTask({taskId:qAction.taskId});expect(state().tasks[qAction.taskId].accepted&&Object.keys(state().tasks[qAction.taskId].points).length===4,'opening did not persist independent task acceptance');
   expect(state().quotas.story.points===baseStory,'opening dialogue charged story');
   await reload();expect(state().tasks[qAction.taskId].accepted&&state().tasks[qAction.taskId].points.quiz.status==='available','accepted task did not survive reload before activity');
   equal(nav.getLocation(),qPos,'accepted-before-play reload lost location');
   await controller.start(qAction.type,{...qAction,academyId:'01'});const oldQuestions=controller.getView().presentation.questions.map(q=>q.id);
   await controller.quizAnswer(0,0);doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await service.checkpoint();expect(!state().activity,'background quiz not discarded');
   doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await service.checkpoint();
   await controller.start(qAction.type,{...qAction,academyId:'01'});const fresh=controller.getView().presentation;expect(fresh.index===0,'quiz did not restart');expect(JSON.stringify(fresh.questions.map(q=>q.id))!==JSON.stringify(oldQuestions),'fixed seed redraw unchanged');
   await actualQuiz(false);expect(state().quotas.story.points===baseStory,'failed quiz charged');
   await controller.start(qAction.type,{...qAction,academyId:'01'});await actualQuiz(true);expect(state().quotas.story.points===baseStory-1,'quiz success wrong charge');equal(nav.getLocation(),qPos,'quiz return');
   expect(!(await nav.getNpcs()).find(n=>n.id===guide.npc.id).actions.some(a=>a.pointId===qAction.pointId),'completed quiz marker remained');
   record('問答背景作廢／重新抽題／敗免扣／成功一次');
   const contact=await npc('ab02-fixture-math-contact'),pose=nav.getLocation(),challenge=contact.actions.find(a=>a.type==='task-challenge'),narrative=contact.actions.find(a=>a.type==='task-narrative');
   await controller.start(challenge.type,{...challenge,academyId:'01'});
   const f=getFixture('C14-1:39');let moves;
   for(let bits=0;bits<512;bits++){let c=f.initial.slice(),a=[];for(let i=0;i<9;i++)if(bits&(1<<i)){c=flipLamp(f,c,i);a.push(i);}if(lampSuccess(f,c)){moves=a;break;}}
   expect(moves&&moves.length,'no engineering witness for actual challenge');for(const i of moves)await controller.challengeAction({type:'toggle',index:i});
   expect(state().quotas.story.points===baseStory-2,'challenge charge');equal(nav.getLocation(),pose,'challenge return');
   await controller.start(narrative.type,{...narrative,academyId:'01'});await controller.narrativeNext(0);await reload();expect(!state().activity,'unfinished narrative not restarted');
   await controller.start(narrative.type,{...narrative,academyId:'01'});expect(controller.getView().presentation.index===0,'narrative resume did not restart');
   for(let i=0;i<3;i++)await controller.narrativeNext(i);expect(state().quotas.story.points===baseStory-3,'narrative charge');record('正式燈陣核心／劇情中斷重開與完成');
   const ba=contact.actions.find(a=>a.pointId==='battle-a'),bb=contact.actions.find(a=>a.pointId==='battle-b');
   expect(ba.taskId!==bb.taskId,'two independent tasks required');
   await controller.acceptFixtureTask({taskId:bb.taskId});expect(state().tasks[bb.taskId].accepted,'second task opening not accepted');
   // Test the exact simultaneous-completion boundary in this isolated save,
   // no fake gameplay point or result is created: two genuine engine kills
   // objectives begin, while the test starts with only one story quota.
   await service.command('ab03-boundary-quota',null,s=>{s.quotas.story.points=1;return true;});
   await controller.start(bb.type,{...bb,academyId:'01'});await controller.interrupt();await controller.start(ba.type,{...ba,academyId:'01'});
   stats.taskBattle=await battle();expect(state().quotas.story.points===0,'synchronized kills must saturate at zero');
   await reject(()=>controller.start('task-quiz',{academyId:'01'}));
   expect(state().tasks[ba.taskId].points[ba.pointId].status==='completed'&&state().tasks[bb.taskId].points[bb.pointId].status==='completed','sync defeat did not complete both entered tasks');
   record('兩個不同已進入任務同步真實擊殺');
   // Travel, checkpoint/save, actual new owner fence, and exact reload state.
   await nav.travel('academy-02');const saved=nav.getLocation(),exported=await service.exportSave(),savedState=structuredClone(state());
   const old={service,controller,repo};await open({name:'second-tab'});expect(!service.isWritable(),'second tab auto-owned');await service.takeover();
   expect(service.isWritable(),'takeover not granted');await reject(()=>old.service.command('stale',null,s=>s.resources.gold++));expect(!old.service.isWritable(),'old writer reattached');old.controller.dispose();old.repo.close();
   equal(nav.getLocation(),saved,'takeover position mismatch');expect(state().battle.cleared===2,'takeover lost completed battle');
   const corrupted=JSON.parse(exported);corrupted.payload.state.resources.gold++;
   const before=JSON.stringify(state());await reject(()=>service.importSave(corrupted));expect(JSON.stringify(state())===before,'invalid import changed state');
   const foreign=await openPlayerRepository({namespace:AB01_NAMESPACE});const foreignExport=await foreign.exportSave();await reject(()=>service.importSave(foreignExport));foreign.close();
   const resetWork=service.resetSave(wall);
   // A command queued against the old state while reset is pending must
   // not acquire the replacement fence merely because it executes later.
   const staleQueued=service.command('ab03-old-queued-operation',null,s=>{s.resources.gold+=777;return true;});
   const oldQueueResult=staleQueued.then(()=>false,()=>true);
   await resetWork;expect(await oldQueueResult,'queued old callback acquired replacement fence');
   expect(state().battle.cleared===0&&state().abilities['推理']===40&&state().resources.gold===0,'reset did not isolate old queued work');
   await service.importSave(exported);equal(nav.getLocation(),saved,'import exact pose');equal(state().tasks,savedState.tasks,'import task progress');expect(state().resources.gold===savedState.resources.gold,'import reward');record('跨頁接管／壞匯入拒絕／合法重開和匯入');
   // AB02's real legacy layout used battle-b under the first task and lacked
   // explicit accepted/seeded points. Import a correctly sealed old shape;
   // preserve all prior progress and receipts, never charge/reward again.
   const legacy=JSON.parse(exported),t=legacy.payload.state.tasks;
   t['ab02-fixture-task'].points['battle-b']=t['ab02-fixture-task-b'].points['battle-b'];delete t['ab02-fixture-task-b'];delete t['ab02-fixture-task'].accepted;
   legacy.checksum=checksum({format:legacy.format,version:legacy.version,scope:legacy.scope,payload:legacy.payload});
   await service.importSave(legacy);
   equal(state().tasks,savedState.tasks,'legacy task migration lost progress');expect(state().resources.gold===savedState.resources.gold&&state().quotas.story.points===0,'legacy migration changed rewards');
   const migratedReceipts=JSON.parse(await service.exportSave()).payload.receipts;
   for(const [key,value] of Object.entries(legacy.payload.receipts))equal(migratedReceipts[key],value,'legacy durable receipt changed');
   record('舊AB02合併乙支點安全遷移');
   expect(!(await indexedDB.databases()).some(x=>x.name===FORMAL_NAMESPACE),'formal DB written');controller.dispose();await service.dispose();
   // Corruption of the latest snapshot does not silently reset the same career.
   const raw=await new Promise((resolve,reject)=>{const r=indexedDB.open(AB02_NAMESPACE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   await new Promise((resolve,reject)=>{const tx=raw.transaction('snapshot','readwrite'),st=tx.objectStore('snapshot'),r=st.get('single');r.onsuccess=()=>{const val=r.result;val.current.checksum='broken';st.put(val,'single')};tx.oncomplete=resolve;tx.onerror=reject});raw.close();
   expect(await needsExplorationRecovery(),'corruption not guarded');
   const repairRepo=await openPlayerRepository({namespace:AB02_NAMESPACE});const repair=createPlayerService({repo:repairRepo,owner:'repair',wallNow:()=>wall,monoNow:()=>mono,autoSample:false,documentRef:new EventTarget(),windowRef:new EventTarget()});
   await reject(()=>repair.open());expect(repair.getRecoveryStatus().backupOK,'no valid backup');await repair.recoverBackup();
   expect(repair.getSnapshot().state.battle.cleared===2,'corruption recovery lost durable completed battle');
   equal(repair.getSnapshot().state.tasks,savedState.tasks,'backup task results');await repair.dispose();
   // A view disposed by a service publication while a battle kill is being
   // committed must not dereference released session memory or issue another
   // kill from the now-stale presentation. Use the same isolated DB after a
   // deliberate test reset, and a real engine kill rather than a fake result.
   const destroyRepo=await openPlayerRepository({namespace:AB02_NAMESPACE});
   let destroyController,seenKill=false,armed=false;
   const destroyService=createPlayerService({repo:destroyRepo,owner:'destroy-test',wallNow:()=>wall,monoNow:()=>mono,autoSample:false,documentRef:new EventTarget(),windowRef:new EventTarget(),resetState:createExplorationInitialState,onChange:v=>{
    const k=v.state.tasks['ab02-fixture-task']?.points?.['battle-a']?.kills;
    if(armed&&k>0&&!seenKill){seenKill=true;destroyController.dispose();}
   }});
   await destroyService.open();await destroyService.resetSave(wall);
   destroyController=createExplorationActivities({service:destroyService,rng});
   await destroyController.start('task-battle',{taskId:'ab02-fixture-task',pointId:'battle-a',academyId:'01'});armed=true;
   for(let i=0;i<480&&!seenKill;i++)await destroyController.tickBattle(250);
   expect(seenKill,'no genuine kill reached the disposal boundary');
   expect(destroyService.getSnapshot().state.tasks['ab02-fixture-task'].points['battle-a'].kills===1,'disposed controller issued more kills');
   await destroyController.tickBattle(250);
   expect(destroyService.getSnapshot().state.tasks['ab02-fixture-task'].points['battle-a'].kills===1,'disposed controller handled a delayed callback');
   await destroyService.dispose();
   return {history,stats,checks:{actualWorldExact:true,singleCareer:true,studyLockAndTransactionAbort:true,contestCrossDay:true,contestSleepAndLostAcknowledgment:true,lostBattleStartAcknowledgment:true,battleReloadAndActualWin:true,battleCrossDay:true,production12HourCap:true,quizRedrawFailureSuccess:true,challengeActualCore:true,narrativeRestart:true,explicitTaskAcceptance:true,syncKillsAtOneQuota:true,legacyFixtureMigration:true,multiTabFence:true,staleQueuedGeneration:true,scopeValidImportReset:true,backupRecovery:true,disposeDuringKillCommit:true,formalNamespaceUnchanged:true}};
  });
  assert.equal(Object.values(evidence.checks).every(Boolean),true);console.log(JSON.stringify({browser:browser.version(),elapsedMs:Date.now()-started,...evidence},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
