// Isolated real browser test. Response substitution ONLY; never write formal repo.
// Uses the existing D03 author fixture and core NPC already in official art catalogue,
// existing legal placement points, no new authored quest or formal NPC definitions.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(process.argv[2]||'/tmp/wandao-skill'),out=path.resolve(process.argv[3]||path.join(__dirname,'evidence'));fs.mkdirSync(out,{recursive:true});
const modelUrl='/src/player-state/model.mjs',repoUrl='/src/player-state/repository.mjs',worldUrl='/src/exploration/world.mjs',workshopUrl='/src/exploration/workshop.mjs';
const dialogueOnly=process.env.U3_MUSEUM_DIALOGUE_ONLY==='1';
let model=fs.readFileSync(root+modelUrl,'utf8'),repo=fs.readFileSync(root+repoUrl,'utf8'),world=fs.readFileSync(root+worldUrl,'utf8');
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)};
model=once(model,'export const SCHEMA_VERSION=5;', "import {newDiscoveries,validateDiscoveries,migrateMuseum} from '/u3-discovery-contract.mjs';\nexport const SCHEMA_VERSION=6;");
model=once(model,'collections:{actions:', 'collections:{discovered:newDiscoveries(),actions:');
model=once(model,'validateActionCollections(s);','validateActionCollections(s);validateDiscoveries(s.collections.discovered);');
model=once(model,'export function migrateState(raw){','export function migrateState(raw,receipts={}){');
model=once(model,'if(raw.version===SCHEMA_VERSION)return validateState(copy(raw));','if(raw.version===SCHEMA_VERSION)return validateState(copy(raw));\n if(raw.version===5){const migrated=copy(raw);migrated.version=SCHEMA_VERSION;return validateState(migrateMuseum(migrated,receipts));}');
model=once(model,'validateState(migrateEquipmentUnread(migrated))','validateState(migrateMuseum(migrateEquipmentUnread(migrated),receipts))');
model=once(model,'validateState(migrateEquipmentUnread(migrateEquipment(migrated)))','validateState(migrateMuseum(migrateEquipmentUnread(migrateEquipment(migrated)),receipts))');
assert.equal(model.split('validateState(migrateEquipmentUnread(migrateEquipment(migrateActions(migrated))))').length,3);
model=model.replaceAll('validateState(migrateEquipmentUnread(migrateEquipment(migrateActions(migrated))))','validateState(migrateMuseum(migrateEquipmentUnread(migrateEquipment(migrateActions(migrated))),receipts))');
repo=once(repo,'[0,1,2,3,4,SCHEMA_VERSION]','[0,1,2,3,4,5,SCHEMA_VERSION]');
repo=once(repo,'[0,1,2,3,4].includes(r.current','[0,1,2,3,4,5].includes(r.current');
repo=once(repo,'migrateState(sealed.body.state)','migrateState(sealed.body.state,sealed.body.receipts)');
repo=once(repo,'migrateState(e.payload.state)','migrateState(e.payload.state,e.payload.receipts)');
world="import {observeScene,observeDialogue,npcPresentation} from '/u3-discovery-contract.mjs';\n"+world;
world=once(world,"return movePlayer(s,assertWorldLocation({...p,sceneId:scene.id}));","const location=movePlayer(s,assertWorldLocation({...p,sceneId:scene.id}));observeScene(s,scene);return location;");
world=once(world,"export function createWorldNavigation(service,{fixtureNpcs=false,taskDomain=null,repoBase,fetchImpl,signal}={}){","export function createWorldNavigation(service,{fixtureNpcs=false,taskDomain=null,repoBase,fetchImpl,signal,actionKey=null}={}){");
world=once(world,"async interactNpc(npcId,currentPose){","async interactNpc(npcId,currentPose,{requestedActionKey=null}={}){");
world=once(world,"'world-interact-npc',{npcId,pose:currentPose??null}","'world-interact-npc',{npcId,pose:currentPose??null,requestedActionKey}");
world=once(world,"return {npc:view,mode:view.actions.length===0?'dialogue':view.actions.length===1?'direct':'select',actions:view.actions,dialogue:view.dialogue};","const mode=view.actions.length===0?'dialogue':view.actions.length===1?'direct':'select',presentation=npcPresentation(view.actions,requestedActionKey,actionKey),text=presentation.kind==='task-opening'?(presentation.action?.opening??view.dialogue):view.dialogue;observeDialogue(s,npc,presentation.kind,text);return {npc:view,mode,actions:view.actions,dialogue:view.dialogue,presentation};");
let workshop=fs.readFileSync(root+workshopUrl,'utf8');
const oldNpcStart=workshop.indexOf("const intent=runtimeIntent;const result=await nav.interactNpc(npc.id,pose);");
const oldNpcEnd=workshop.indexOf("openDialogue(result);",oldNpcStart)+"openDialogue(result);".length;
workshop=workshop.slice(0,oldNpcStart)+`const intent=runtimeIntent,matched=intent?.gen===guideGeneration&&intent.mapId===pose.mapId&&intent.npcId===npc.id;
const result=await nav.interactNpc(npc.id,pose,{requestedActionKey:matched&&intent.kind==='task'?intent.key:null});if(!result)return;guideNotice=null;
if(matched){runtimeIntent=null;if(intent.kind==='temporary')tempIntent=null;}
const presentation=result.presentation,a=presentation.action;
if(presentation.kind==='task-opening'&&a){openTaskOpening(a,result);return}
if(presentation.kind==='activity'&&a){activityRequest={type:a.type,context:activityContext(a,result.dialogue,npc)};return}
openDialogue(a?{...result,actions:[a]}:result);`+workshop.slice(oldNpcEnd);
workshop=once(workshop,"createWorldNavigation(service,{fixtureNpcs:!formalTasks,taskDomain,repoBase,signal:abort.signal})","createWorldNavigation(service,{fixtureNpcs:!formalTasks,taskDomain,repoBase,signal:abort.signal,actionKey:taskActionKey})");
const changes=new Map([[modelUrl,model],[repoUrl,repo],[worldUrl,world],[workshopUrl,workshop]]);
const npcCatalog=JSON.parse(fs.readFileSync(root+'/assets/characters/npc-index.json')).characters;
const scenes=JSON.parse(fs.readFileSync(root+'/assets/backgrounds/scene-index.json')).scenes;
const core=npcCatalog[0];
let bundle={tasks:[],npcs:[{id:core.id,mapId:'academy-01',pointId:'academy-01:p47',name:core.name,gender:'female',direction:'down',dialogue:'隔離驗證：已抵達人物。',actions:[]},{id:'cdv-npc-math-contact',mapId:'academy-01',pointId:'academy-01:p46',name:'調查聯絡員',gender:'male',direction:'down',dialogue:'隔離驗證：一般人物。',actions:[]}]};
let variant=dialogueOnly?'v6':'v5';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg'};
const fixture=fs.readFileSync(root+'/tests/tasks/author-fixture.html','utf8').replace("startPanel:'tasks',overviewAcademy:'01'",dialogueOnly?"startPanel:'tasks',overviewAcademy:'01'":"overviewAcademy:'01'").replace('createService:opts=>service=createPlayerService(opts)','createService:opts=>service=createPlayerService(opts)').replace('namespace,dispose:()=>handle.dispose()','namespace,exportSave:()=>service.exportSave(),dispose:()=>handle.dispose()');
const server=http.createServer((req,res)=>{try{let u=decodeURIComponent(new URL(req.url,'http://local').pathname);const send=(b,t)=>{res.writeHead(200,{'Content-Type':t,'Cache-Control':'no-store'});res.end(b)};
 if(u==='/tests/tasks/author-fixture.html')return send(fixture,'text/html');
 if(u==='/d03-author-bundle.json')return send(JSON.stringify(bundle),'application/json');
 if(u==='/u3-discovery-contract.mjs')return send(fs.readFileSync(path.join(__dirname,'discovery-contract.mjs')),'text/javascript');
 if(u==='/audit')return send('<!doctype html><meta charset=utf-8><title>U3 isolated IDB audit</title>','text/html');
 if(variant==='v6'&&changes.has(u))return send(changes.get(u),'text/javascript');
 const f=path.resolve(root,'.'+u);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size,'Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
}catch(e){res.writeHead(404).end()}});
const txonly=process.env.U3_MUSEUM_TRANSACTION_ONLY==='1';
const report=txonly?JSON.parse(fs.readFileSync(path.join(out,'museum-migration.json'))):{scope:'Isolated local real UI and IndexedDB; v5 and candidate v6 response-only. Existing D03 fixture and existing core art identity at previously legal test point; not formal placements, not content production. Old save backfill only positive visited receipt/current scene or no-action dialogue receipt; no speculative past discovery.',checks:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(out,dialogueOnly?'museum-dialogue.json':'museum-migration.json'),JSON.stringify(report,null,2));
(async()=>{if(dialogueOnly){const os=require('os'),fsp=require('fs/promises');const temp=await fsp.mkdtemp(path.join(os.tmpdir(),'u3-museum-author-'));try{const {prepareSamplePackage}=await import(root+'/tests/tasks/author-sample.mjs');const {readAuthorBundle,dryRunAuthorBundle}=await import(root+'/tools/tasks/authoring.mjs');const source=await readAuthorBundle(await prepareSamplePackage(temp));const raw=JSON.stringify(source).replaceAll('cdv-npc-math-guide','npc-01-01').replaceAll('cdv-npc-astro-guide','npc-02-01');bundle=JSON.parse(raw);for(const npc of bundle.npcs){const core=npcCatalog.find(x=>x.id===npc.id);if(core)npc.name=core.name;}bundle.tasks[0].points.find(p=>p.kind==='challenge').guidance='exact';const {report:dry}=await dryRunAuthorBundle(bundle,{isolated:true});assert.equal(dry.blockers.length,0);report.authorDryRun={blockers:dry.blockers};}finally{await fsp.rm(temp,{recursive:true,force:true})}}await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))report.http.push([r.status(),r.url().replace(origin,'')])});const btn=s=>p.getByRole('button',{name:s,exact:true}),state=()=>p.evaluate(()=>d03.snapshot().state),stats=()=>p.evaluate(()=>d03.stats());const mark=async(label)=>{const s=await state();report.checks.push({label,version:s.version,location:s.location,discovered:s.collections.discovered??null,quota:s.quotas.story.points,abilities:s.abilities,resources:s.resources});save();console.log(label,s.version,s.collections.discovered)};
 const until=async(fn,msg,ms=90000)=>{const start=Date.now();while(Date.now()-start<ms){if(await fn())return;await p.waitForTimeout(150)}throw Error(msg+' '+JSON.stringify(await stats()))};
 const map=()=>until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'&&!s.pending&&!s.frame?.transition},'map');const waitInitial=()=>p.waitForFunction(()=>!!window.d03?.stats()?.ready,{},{timeout:90000});
 const scene=async(index)=>{await map();await p.locator('[data-imm-shortcut=map]').click();const options=p.locator('[data-exploration-entrance]').filter({hasNotText:'對外'});await options.nth(index).click();await until(async()=>(await stats()).screen==='scene'&&!(await stats()).pending&&!(await stats()).frame?.transition,'scene');};
 const back=async()=>{await p.locator('[data-exploration-return=true]').click();await map()};const talk=async(id)=>{await map();await p.locator('[data-imm-shortcut=map]').click();await p.locator('[data-exploration-npc="'+id+'"]').click();await p.locator('.explore-dialogue').waitFor({timeout:90000});await mark('talk-'+id);await p.locator('.explore-dialogue').getByRole('button',{name:'返回探索',exact:true}).click();await map()};
 let newScene;try{
 if(dialogueOnly){
  report.scope='Actual lawful isolated D03 author bundle; existing story/challenge/quiz, canonical core asset IDs bound to existing test points only. Verify exact tracked non-dialogue direct activity does not unlock NPC; actual opening/select dialogues do. No new formal content.';
  await p.goto(origin+'/tests/tasks/author-fixture.html');await waitInitial();await p.locator('[data-exploration-task-progress]').waitFor({state:'visible',timeout:90000});const id=bundle.tasks[0].id,bank=bundle.tasks[0].points[0].config.questions,target=p.locator('[data-target-id="01A-1"]'),route=p.locator('details[data-route-id="01A"]');if(!await route.evaluate(e=>e.open))await route.locator('summary').click();
  await target.getByRole('button',{name:'前往發布人物'}).click();await p.locator('.explore-dialogue').waitFor({timeout:90000});await mark('actual-task-opening-core');assert.deepEqual((await state()).collections.discovered.characters,['npc-01-01']);await btn('繼續').click();await map();
  const row=p.locator('[data-action-id="'+id+'"]');await row.locator('.explore-action-compact-multiple').click();await row.locator('[data-action-key]').filter({hasText:'核對數量'}).click();await btn('開始問答').click();for(let i=0;i<10;i++){const prompt=await p.locator('.exploration-quiz-prompt').innerText();const q=bank.find(q=>q.prompt===prompt);assert(q);await p.locator('.exploration-quiz-options button').nth(q.correctIndex).click();await btn(i===9?'查看結果':'下一題').click()}await p.getByRole('heading',{name:'完成！'}).waitFor();await btn('返回探索').click();await map();
  await row.locator('.explore-action-compact-multiple').click();await row.locator('[data-action-key]').filter({hasText:'校正星環燈陣'}).click();await btn('開始挑戰').waitFor({timeout:90000});await mark('direct-npc02-activity-no-dialogue');assert.deepEqual((await state()).collections.discovered.characters,['npc-01-01']);await btn('開始挑戰').click();await p.locator('button.ig-cell').nth(4).click();await p.getByRole('heading',{name:'完成！'}).waitFor({timeout:30000});await btn('返回探索').click();await map();await talk('npc-02-01');assert.deepEqual((await state()).collections.discovered.characters,['npc-01-01','npc-02-01']);await p.evaluate(()=>d03.dispose());report.success=true;save();return;
 }
 if(!txonly){await p.goto(origin+'/tests/tasks/author-fixture.html');await waitInitial();await map();await mark('v5-original');
  await scene(0);const oldScene=(await state()).location.sceneId;assert(oldScene.startsWith('bg-02-'));await mark('v5-real-scene');await back();
  const old=await p.evaluate(async()=>JSON.parse(await d03.exportSave()));assert.equal(old.version,5);report.v5Receipt=Object.values(old.payload.receipts).filter(x=>x.kind==='world-enter-scene');assert.equal(report.v5Receipt.length,1);await p.evaluate(()=>d03.dispose());
  variant='v6';await p.reload();await waitInitial();await map();await mark('v6-auto-migrated');assert.deepEqual((await state()).collections.discovered,{version:1,scenes:[oldScene],characters:[]});
  await p.locator('[data-imm-shortcut=menu]').click();await btn('跨院傳送').click();await btn('數學學院').click();await map();await mark('travel-not-discovery');assert.equal((await state()).collections.discovered.scenes.length,1);
  await scene(0);newScene=(await state()).location.sceneId;await mark('v6-real-scene');assert.equal((await state()).collections.discovered.scenes.length,2);await p.screenshot({path:path.join(out,'museum-actual-scene.jpg'),type:'jpeg',quality:70});await back();
  await scene(0);await mark('repeat-scene');assert.equal((await state()).collections.discovered.scenes.length,2);await back();
  await talk('cdv-npc-math-contact');assert.deepEqual((await state()).collections.discovered.characters,[]);await talk(core.id);assert.deepEqual((await state()).collections.discovered.characters,[core.id]);await talk(core.id);assert.deepEqual((await state()).collections.discovered.characters,[core.id]);
  const before=await p.evaluate(async()=>JSON.parse(await d03.exportSave()));report.v6ReceiptCounts=Object.values(before.payload.receipts).reduce((x,y)=>(x[y.kind]=(x[y.kind]??0)+1,x),{});
  await p.evaluate(()=>d03.dispose());await p.reload();await waitInitial();await map();await mark('v6-reloaded');assert.deepEqual((await state()).collections.discovered,{version:1,scenes:[newScene,oldScene].sort(),characters:[core.id]});
  // Verified export actually read by new parser; checksum tamper & scope mismatch
  report.exportChecks=await p.evaluate(async old=>{const {parseExport,checksum}=await import('/src/player-state/repository.mjs');const current=JSON.parse(await d03.exportSave());const migrated=parseExport(old,{expectedScope:'isolated-test'});const now=parseExport(current,{expectedScope:'isolated-test'});const rejects=(x,scope)=>{try{parseExport(x,{expectedScope:scope});return false}catch{return true}};const malformed=structuredClone(current);malformed.payload.state.collections.discovered.scenes.push('bg-99-99');const {checksum:unused,...body}=malformed;malformed.checksum=checksum(body);const duplicate=structuredClone(current);duplicate.payload.state.collections.discovered.characters.push(duplicate.payload.state.collections.discovered.characters[0]);const {checksum:ignore,...dup}=duplicate;duplicate.checksum=checksum(dup);return{oldMigrated:migrated.state.collections.discovered,latestRoundtrip:now.state.collections.discovered,scopeRejected:rejects(current,'formal'),invalidIdRejected:rejects(malformed,'isolated-test'),duplicateRejected:rejects(duplicate,'isolated-test')}} ,old);assert(report.exportChecks.scopeRejected&&report.exportChecks.invalidIdRejected&&report.exportChecks.duplicateRejected);
  await p.evaluate(()=>d03.dispose());}else{variant='v6';newScene=report.checks.find(c=>c.label==='v6-real-scene').location.sceneId;report.firstTransactionFailure=report.failure;delete report.failure;}
  // Separate real IndexedDB repository in same disposable context; use existing
  // legal map definitions and prior route evidence, explicit fault injections
  // for transaction model only (not player-flow evidence).
  await p.goto(origin+'/audit');report.transaction=await p.evaluate(async({sceneId,coreId,pose})=>{
   const {canonicalDiscoveryIds}=await import('/u3-discovery-contract.mjs');const sceneCatalog=await fetch('/assets/backgrounds/scene-index.json').then(r=>r.json()),npcCatalog=await fetch('/assets/characters/npc-index.json').then(r=>r.json());const check=(kind,data)=>JSON.stringify(canonicalDiscoveryIds(kind).sort())===JSON.stringify(data.map(x=>x.id).sort());
   const {openPlayerRepository,parseExport}=await import('/src/player-state/repository.mjs');const {createPlayerService}=await import('/src/player-state/service.mjs');const {createCDVInitialState}=await import('/src/progression/economy.mjs');const {getWorldMap,getScene,createWorldNavigation}=await import('/src/exploration/world.mjs');
   const {recordDiscovery}=await import('/u3-discovery-contract.mjs');const ns='wandao.player.cdv.test.v1.session.'+crypto.randomUUID(),rep=await openPlayerRepository({namespace:ns,initialState:createCDVInitialState(Date.now(),{location:{...pose,sceneId:null}})}),svc=createPlayerService({repo:rep,autoSample:false}),nav=createWorldNavigation(svc);
   let afterLost,afterDuplicate,afterFence,afterRejected,ops,responseLoss=false;try{
    await svc.open();const map=getWorldMap(pose.mapId);const door=map.doors.find(x=>getScene({...pose,sceneId}).doorId===x.id);
    // Fault after commit: service reads durable receipt. Repeats not duplicate set.
    let thrown=false;rep.setFaultHook(phase=>{if(phase==='after-commit'&&!thrown){thrown=true;responseLoss=true;throw Error('U3 mock response loss')}});
    await nav.enterScene(door.id,{...pose,sceneId:null});rep.setFaultHook(null);afterLost=svc.getSnapshot().state.collections.discovered;
    await nav.exitScene();await nav.enterScene(door.id,{...pose,sceneId:null});afterDuplicate=svc.getSnapshot().state.collections.discovered;
    let rejected=false;try{await svc.command('discovery-negative',null,s=>recordDiscovery(s,'characters','npc-99-01'))}catch{rejected=true}afterRejected=rejected;
    const other=await openPlayerRepository({namespace:ns});const service2=createPlayerService({repo:other,autoSample:false});try{await service2.open({takeover:true});try{await svc.command('discovery-stale',null,s=>recordDiscovery(s,'characters',coreId));afterFence=false}catch{afterFence=true};ops=JSON.parse(await service2.exportSave()).payload.receipts;const c=service2.getSnapshot().state.collections.discovered; if(c.characters.length)throw Error('old writer modified discovery');}finally{await service2.dispose()}
   }finally{await svc.dispose()}
   return {responseLoss,catalogExact:[check('scenes',sceneCatalog.scenes),check('characters',npcCatalog.characters)],afterLost,afterDuplicate,afterFence,afterRejected,ops:Object.values(ops??{}).map(x=>x.kind),namespaces:(await indexedDB.databases()).map(x=>x.name)}
  },{sceneId:newScene,coreId:core.id,pose:report.checks.find(c=>c.label==='v6-real-scene').location});assert(report.transaction.responseLoss&&report.transaction.catalogExact.every(Boolean)&&report.transaction.afterFence&&report.transaction.afterRejected&&report.transaction.afterLost.scenes.length===1&&report.transaction.afterDuplicate.scenes.length===1);
  assert(report.transaction.namespaces.every(n=>n.includes('.test.')));report.success=true;
 }catch(e){report.failure=e.stack;process.exitCode=1;console.error(e);await p.screenshot({path:path.join(out,'museum-failure.jpg'),type:'jpeg',quality:70}).catch(()=>{})}finally{save();await ctx.close();await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;save()});
