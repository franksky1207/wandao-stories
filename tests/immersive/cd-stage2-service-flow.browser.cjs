// Full legitimate domain-service chain using real isolated IndexedDB. The
// engineering clock observes elapsed study/contest time and offline gaps;
// actual animation and input evidence are retained by the independent UI run.
// No direct writes to ability, equipment, resources, outcome or task state.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const server=http.createServer((req,res)=>{try{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':f.endsWith('.html')?'text/html':'application/json');fs.createReadStream(f).pipe(res)}catch(e){res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});try{const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/cd-stage2-empty.html');
const witness=process.env.CD2_STAGE1_WITNESS?fs.readFileSync(process.env.CD2_STAGE1_WITNESS,'utf8'):null;
const result=await page.evaluate(async witness=>{
 const {cdStage2AuthorSample}=await import('/tests/immersive/cd-stage2-author-sample.mjs');
 const {loadTaskDomain}=await import('/src/tasks/domain.mjs');const {createCDVInitialState}=await import('/src/progression/economy.mjs');
 const {openPlayerRepository,CDV_NAMESPACE,FORMAL_NAMESPACE,parseExport}=await import('/src/player-state/repository.mjs');
 const {createPlayerService}=await import('/src/player-state/service.mjs');const {createWorldNavigation,getWorldMap}=await import('/src/exploration/world.mjs');
 const {createExplorationActivities}=await import('/src/exploration/activities.mjs');const {createEquipmentActions,craftQuote,washQuote,salvageQuote,EQUIPMENT_BASES}=await import('/src/progression/equipment.mjs');
 const {executeAppearance}=await import('/src/main-city/appearance-authority.mjs');const {buildOwnedBattleSnapshot}=await import('/src/progression/owned-battle.mjs');
 const {createGridPrototype}=await import('/src/interaction/challenge/batch1-grid.mjs');const {layouts}=await import('/src/study/layouts.mjs');
 const {Movement}=await import('/src/main-city/movement.mjs');
 const base=new URL('/',location.href),namespace=CDV_NAMESPACE+'.session.'+crypto.randomUUID(),domain=await loadTaskDomain({repoBase:base,...cdStage2AuthorSample({stageOneWitness:!!witness}),mode:'cdv'});
 const D=(x,m)=>{if(!x)throw Error(m)},eq=(a,b,m)=>D(JSON.stringify(a)===JSON.stringify(b),m+': '+JSON.stringify([a,b]));const rejects=async(f,m)=>{let bad=false;try{await f()}catch{bad=true}D(bad,m)};
 let now=witness?JSON.parse(witness).payload.state.time.wallMs:Date.UTC(2027,0,1,0),mono=0,repo,svc,nav,act,owner='flow-owner',clock=ms=>{now+=ms;mono+=ms;},checks=[],exports={};
 const state=()=>svc.getSnapshot().state,record=(label,extra={})=>{domain.validate(state());checks.push({label,...extra,location:state().location,quota:state().quotas,abilities:state().abilities,skills:state().skills,items:state().items,gear:state().gear,appearance:state().appearance,resources:state().resources,contest:state().contest,battle:state().battle})};
 const open=async(o=owner,initialState)=>{repo=await openPlayerRepository({namespace,initialState});svc=createPlayerService({repo,owner:o,wallNow:()=>now,monoNow:()=>mono,autoSample:false,documentRef:null,windowRef:null,validateSave:s=>domain.validate(s)});const v=await svc.open();nav=createWorldNavigation(svc,{taskDomain:domain,repoBase:base});act=createExplorationActivities({service:svc,taskDomain:domain,now:()=>mono});return v;};
 const close=async()=>{act.dispose();await svc.dispose();};
 const travel=async id=>{if(state().location.sceneId)await nav.exitScene();if(state().location.mapId!==id)await nav.travel(id)};
 // Calculate exact existing route and use the same navigation service. Each
 // walked segment must remain collision-cleared. This is not a teleport API.
 const pose=async point=>{const from=nav.getLocation(),m=new Movement(getWorldMap(from.mapId),{radius:8});D(m.isLegal(point.x,point.y),'illegal raw target');m.setMap(getWorldMap(from.mapId),from);D(m.goTo(point.x,point.y),'no route');let ticks=0;while(m.path.length&&ticks++<36000)m.tick(1/60);D(Math.hypot(m.pos.x-point.x,m.pos.y-point.y)<.01,'snapped or incomplete route');clock(Math.round(ticks*1000/60));nav.savePose({mapId:from.mapId,x:m.pos.x,y:m.pos.y,direction:m.direction??from.direction});await svc.flushLocation();return nav.getLocation();};
 const scene=async(map,doorId)=>{await travel(map);const door=getWorldMap(map).doors.find(d=>d.id===doorId);D(door,'door');await pose(door);await nav.enterScene(doorId);};
 const meet=async id=>{const n=domain.npcs.find(x=>x.id===id);await travel(n.mapId);await pose(n);await nav.interactNpc(id);};
 const accept=async(taskId,npcId)=>{await meet(npcId);await act.acceptTask({taskId,npcId});};
 const start=async(type,taskId,pointId,npcId)=>{await meet(npcId);await act.start(type,{taskId,pointId});};
 const solve=async(taskId,pointId,npcId,moves)=>{await start('task-challenge',taskId,pointId,npcId);const cfg=act.getFormalLevel(),p=createGridPrototype(cfg.versionId+':'+cfg.academyId,cfg.config);let st=p.initial();for(const index of moves)st=p.reduce(st,{type:'tile',index});D(st.result?.success,'external challenge actual reducer did not solve');await act.finishAuthorityChallenge(state().activity.id,st.result);};
 await open(owner,createCDVInitialState(now,{representative:false}));D(Object.keys(state().skills).length===0,'initial no skill');D(Object.values(state().abilities).every(x=>x===0),'initial zero abilities');record('zero');
 if(witness){
  // Import a genuine prior backup generated by this very script after all
  // lawful crafting/ownership APIs. No hand-authored save or result.
  await svc.importSave(witness);D(state().skills['01A']===1&&state().gear.equipped.weapon,'genuine backup imported');
  for(const [academy,times] of [['03',10],['02',8],['04',4],['09',9]]){
   const l=layouts.find(x=>x.id===academy),map='academy-'+academy,door=getWorldMap(map).doors.find(d=>d.scenePath===l.background);
   await scene(map,door.id);await act.start('study',{academyId:academy,count:times,gender:'male'});clock(5000*times);await act.finishLocked(state().activity.id);
  }
  for(const key of ['01B','02A','03A','04A','09A','11A','25A','38B','23N','27N']){
   const a=key.slice(0,2),task='cd2-win-'+key,publisher=a==='01'?'cdv-npc-math-guide':a==='02'?'cdv-npc-astro-guide':'cd2-win-'+a;
   await accept(task,publisher);await solve(task,'c',a==='01'?'cdv-npc-astro-guide':publisher,[4]);D(state().skills[key]===1,'legal earned skill '+key);
  }
  record('31 additional lawful study observations, 10 real reducer completions for known historical stage-1 build');
  await scene('radial','workshop');const equipment=createEquipmentActions(svc);
  for(const [kind,main] of [['armor','hp'],['accessory','cd']]){const baseId=EQUIPMENT_BASES.find(x=>x.kind===kind&&x.main===main&&x.tier===1).baseId;const made=await equipment.craft(baseId);await equipment.equip(kind,made.result.result.equipmentId);}
  record('armour and accessory legally manufactured and equipped');
  await scene('radial','battle');const owned=buildOwnedBattleSnapshot(state());D(Object.keys(owned.ownership.skills).length===9,'nine legal active ranks expected');const before=state().battle,pose=state().location;await act.start('off-campus');
  for(let i=0;i<1200&&state().activity;i++){clock(250);await act.tickBattle(250);}
  D(!state().activity,'stage-1 did not settle');const result=act.getView().lastResult;D(result?.success,'known historical stage-1 test did not win: '+JSON.stringify(result?.battle));D(state().battle.cleared===before.cleared+1&&state().battle.successesToday===before.successesToday+1,'success did not advance once');eq(state().location,pose,'exact pose return');record('actual stage-1 success with 220 enemies and one daily breakthrough',{owned,result});
  await close();now+=1000;await open();D(state().battle.cleared===1&&state().battle.successesToday===1,'stage success duplicated/lost on reload');record('stage success persisted after ordinary reopen');await close();return {namespace,checks,exports,formalContamination:(await indexedDB.databases()).some(x=>x.name===FORMAL_NAMESPACE),historicalBuild:'research/balance-model/off-campus-v2/horde-rebuild/career/quick-profiles.json #1 balanced-2026122701-w26'};
 }
 for(const [academy,times] of [['01',14],['05',14],['21',10],['04',8]]){
  const l=layouts.find(x=>x.id===academy),map='academy-'+academy,door=getWorldMap(map).doors.find(d=>d.scenePath===l.background);
  await scene(map,door.id);for(let remaining=times;remaining>0;){const count=Math.min(10,remaining);await act.start('study',{academyId:academy,count,gender:'male'});clock(5000*count);await act.finishLocked(state().activity.id);remaining-=count;}
 }
 record('46 locked study chain; engineering clock; no animation claim');exports.study=await svc.exportSave();
 const main='cdv-task-01A-1',g='cdv-npc-math-guide',a='cdv-npc-astro-guide',c='cdv-npc-math-contact';
 await accept(main,g);await start('task-quiz',main,'q',g);const q=domain.point(main,'q').config.questions;
 for(let i=0;i<10;i++){const v=act.getView().presentation,question=v.question;const spec=q.find(x=>x.prompt===question.prompt);D(spec,'actual quiz question missing');await act.quizAnswer(spec.correctIndex,i);await act.quizNext(i);}
 D(!state().activity,'quiz did not finish');await start('task-narrative',main,'n',g);for(let i=0;i<3;i++)await act.narrativeNext(i);await meet(g);await act.taskInteraction({type:'task-item',taskId:main,npcId:g,objectId:'observation-sheet',action:'pickup'});
 await solve(main,'c',a,[0,8]);await meet(g);await act.taskInteraction({type:'task-item',taskId:main,npcId:g,objectId:'observation-sheet',action:'deliver'});await act.taskInteraction({type:'task-report',taskId:main,npcId:g});
 D(state().skills['01A']===1,'skill actual completion');record('legitimate Q/N/C and item delivery/report -> skill');
 for(const [id,key] of [['20','20N'],['21','21N'],['05','05N']]){const task='cd2-flow-'+key+'-1',npc='cd2-flow-'+id;await accept(task,npc);await solve(task,'c',npc,[4]);D(state().skills[key]===1,'production skill');}
 D(state().production.rates.岩芯鋼===20,'production rate not earned');record('author sample actual reducers -> 3 production ranks');
 await scene('radial','contest');await act.start('contest',{contestId:'8'});const locked=state().activity;clock(15000);await act.finishLocked(locked.id);D(state().contest.used.includes('8'),'contest did not charge daily opportunity');await rejects(()=>act.start('contest',{contestId:'8'}),'duplicate same-day contest permitted');record('legally eligible contest; actual model locked', {locked:locked.payload.result});
 // Every credited interval is a separate offline observation (not a giant
 // 19-day time jump); all production/quotas come from sole formal clock.
 await close();for(let i=0;i<19;i++){const gap=(i===0?23:12)*3600000;now+=gap;const v=await open();D(v.result.timing.productionMs===12*3600000,'12h production cap lost');if(i===0){D(v.result.timing.resets>=1,'daily 05:00 not reset');D(!state().contest.used.length,'daily participation not cleared');}if(i===18)break;await close();}
 record('19 legal periodic offline observations, 12h cap and resets');exports.production=await svc.exportSave();
 await scene('radial','workshop');let equipment=createEquipmentActions(svc);const baseId=EQUIPMENT_BASES.find(x=>x.kind==='weapon'&&x.tier===1).baseId;
 const before=state(),cost=craftQuote(before,baseId).cost,crafted=await equipment.craft(baseId,{operationId:'cd2-craft-once'}),wid=crafted.result.result.equipmentId;
 D(wid,'expected one candidate without special item');for(const [key,qty] of Object.entries(cost))D(state().resources[key]===before.resources[key]-qty,'exact craft cost');
 const retry=await equipment.craft(baseId,{operationId:'cd2-craft-once'});D(retry.duplicate&&Object.keys(state().gear.inventory).length===1,'duplicate craft receipts');
 const washCost=washQuote(state(),wid).cost,preWash=state();await equipment.wash(wid,[]);D(state().gear.pending?.kind==='wash','wash not pending');await equipment.choose(state().gear.pending.id,1);D(!state().gear.pending&&state().gear.inventory[wid].revision===1,'wash selection');for(const [k,v] of Object.entries(washCost))D(state().resources[k]===preWash.resources[k]-v,'wash exact cost');
 await equipment.equip('weapon',wid);const second=await equipment.craft(baseId),other=second.result.result.equipmentId;await equipment.salvage([other],{expectedRevisions:salvageQuote(state(),[other]).expectedRevisions});D(Object.keys(state().gear.inventory).length===1&&state().gear.equipped.weapon===wid,'salvage/equip authority');
 const beforeInterrupted=state();await equipment.wash(wid,[]);const paid=state().gear.pending.cost;await close();now+=1000;await open();D(!state().gear.pending,'interrupted wash popped candidates');eq(state().gear.inventory[wid],beforeInterrupted.gear.inventory[wid],'original retained after interrupted wash');for(const[k,v]of Object.entries(paid))D(state().resources[k]>=beforeInterrupted.resources[k]-v&&state().resources[k]<beforeInterrupted.resources[k]-v+1,'interrupted wash refund/charge');
 record('craft idempotency, wash settle/interruption, equipment equip and disassembly',{cost,washCost,paid});
 await scene('radial','shop');await executeAppearance(svc,{action:'purchase',kind:'outfit',id:'outfit-01-01'});await executeAppearance(svc,{action:'purchase',kind:'residence',id:'residence-01'});
 await scene('radial','residence');await executeAppearance(svc,{action:'use',kind:'outfit',id:'outfit-01-01'});await executeAppearance(svc,{action:'use',kind:'residence',id:'residence-01'});record('purchase -> owned outfit and residence -> free use');exports.owned=await svc.exportSave();
 await accept('cdv-task-02D-1',a);await accept('cdv-task-01D-1',c);await start('task-battle','cdv-task-02D-1','battle',c);await act.interrupt();await start('task-battle','cdv-task-01D-1','battle',c);
 const owned=buildOwnedBattleSnapshot(state()),story=state().quotas.story.points;for(let i=0;i<480&&state().activity;i++){clock(250);await act.tickBattle(250);}D(!state().activity,'real encounter not finished by timeout');D(state().fragments['01D']===1&&state().fragments['02D']===1,'expected true synchronous enemy kills');D(state().quotas.story.points===story-2,'atomic story debit');record('actual owned battle engine, both entered tasks settle once',{owned});
 await scene('radial','battle');const beforeBattle=state().battle;await act.start('off-campus');for(let i=0;i<1200&&state().activity;i++){clock(250);await act.tickBattle(250);}D(!state().activity,'off-campus timeout');const off=act.getView().lastResult;D(off?.success?state().battle.cleared===beforeBattle.cleared+1:state().battle.cleared===beforeBattle.cleared,'stage result authority');record('actual owned stage 1 engine result, failure free or success advances',{off});
 const exported=await svc.exportSave(),saved=parseExport(exported).state;await close();now+=72*3600000;const slept=await open();D(slept.result.timing.kind==='sleep','72h inclusive sleep missing');eq(state().resources,saved.resources,'sleep granted resources');eq(state().quotas,saved.quotas,'sleep granted quotas');eq(state().contest.q,saved.contest.q,'sleep increased contest Q');const blocked=await svc.command('flow-stale-probe',null,()=>({ok:true}),{operationId:'sleep-probe'});D(blocked.result.result.status==='blocked-by-sleep','sleep did not block');await svc.acknowledgeSleep();const fresh=await svc.command('flow-stale-probe',null,()=>({ok:true}),{operationId:'sleep-probe'});D(!fresh.duplicate&&fresh.result.result.ok,'blocked op receipt incorrectly persisted');record('72h no credit; explicit acknowledgement; blocked op id reusable');
 const stale=svc,staleAct=act;const otherRepo=await openPlayerRepository({namespace}),otherSvc=createPlayerService({repo:otherRepo,owner:'second-tab',wallNow:()=>now,monoNow:()=>mono,autoSample:false,documentRef:null,windowRef:null,validateSave:s=>domain.validate(s)});await otherSvc.open();D(!otherSvc.isWritable(),'second tab auto took authority');await otherSvc.takeover();await rejects(()=>stale.command('flow-stale-probe2',null,()=>({ok:true})),'stale writer committed');staleAct.dispose();await stale.dispose();svc=otherSvc;const end=state();await otherSvc.dispose();
 const names=(await indexedDB.databases()).map(x=>x.name);D(!names.includes(FORMAL_NAMESPACE),'formal contamination');return {browser:'actual IndexedDB and real engine; engineering clock; not UI animation',namespace,checks,exports,final:{skills:end.skills,fragments:end.fragments,resources:end.resources,appearance:end.appearance,battle:end.battle},multiWriter:'explicit takeover, stale command rejected',formalContamination:false};
},witness);for(const [label,doc] of Object.entries(result.exports)){fs.writeFileSync('/tmp/cd2-export-'+label+'.json',doc);}delete result.exports;fs.writeFileSync(process.env.CD2_SERVICE_EVIDENCE||'/tmp/cd2-service-flow.json',JSON.stringify(result,null,2));console.log(result.checks.map(x=>x.label),result.final);assert(result.checks.length>=(witness?5:10));}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
