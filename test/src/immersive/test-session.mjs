// Test-only session adapter. Formal saves never pass through this module.
// All snapshots and activity transactions still use the existing domain,
// progression validator, world navigation and IndexedDB repository.
import {openPlayerRepository,CDV_NAMESPACE,isCDVNamespace} from '../player-state/repository.mjs';
import {createPlayerService} from '../player-state/service.mjs';
import {AXES,RESOURCE_KEYS,CONTEST_KEYS,integer,copy,validateState,makeLocation,invariant} from '../player-state/model.mjs';
import {createCDVInitialState} from '../progression/economy.mjs';
import {validateProgressionState,acquireFromCompletion,getAcquisitionTarget,buildBattlePlayer} from '../progression/acquisition.mjs';
import {getWorldMap,travelDestinations,getScene,assertWorldLocation} from '../exploration/world.mjs';
import {CDV_TASKS,CDV_NPCS} from '../tasks/sample.mjs';
import {validateDState,loadTaskDomain} from '../tasks/domain.mjs';
import {layouts} from '../study/layouts.mjs';

export const PERSISTENT_TEST_NAMESPACE=CDV_NAMESPACE+'.session.00000000-0000-4000-8000-000000000001';
const routeDefaults={
 exploration:{mapId:'radial',ability:40},
 progression:{mapId:'academy-02',ability:40,startPanel:'tasks',overviewAcademy:'01'},
 role:{mapId:'radial',ability:120,startPanel:'role',earnedDemo:true},
 workshop:{mapId:'radial',scene:'workshop',ability:40,earnedDemo:true,gold:300000,materials:1600,workshopLoadout:'standard'},
 study:{mapId:'academy-01',ability:0,scene:'study',study:20,studySeconds:37,startPanel:'study-plan'},
 contest:{mapId:'radial',ability:80,scene:'contest',startActivity:'contest',contestQ:24},
 'off-campus':{mapId:'radial',ability:40,scene:'battle',startActivity:'off-campus',earnedDemo:true,battleLoadout:'multi',battleCleared:0,battleToday:0},
 'task-battle':{mapId:'academy-01',ability:40,earnedDemo:true,startPanel:'tasks',overviewAcademy:'01'},
 'save-recovery':{mapId:'academy-01',ability:40,persistent:true,story:60,study:60}
};
export const scenarioDefaults=id=>copy(routeDefaults[id]??{});
export const authoritativeScenarios=Object.freeze(Object.keys(routeDefaults));
const arrivals=new Map(travelDestinations().map(d=>[d.mapId,d.entrance]));
export const academyChoices=()=>travelDestinations().filter(x=>x.mapId!=='radial');
function sceneLocation(mapId,kind){
 const map=getWorldMap(mapId),door=kind==='study'?map.doors.find(d=>layouts.some(l=>l.background===d.scenePath)):map.doors.find(d=>d.id===kind);
 invariant(door,'測試情境找不到正式入口');
 const sceneId=kind==='study'?'bg-'+door.scenePath.split('/').at(-1).replace('.webp',''):'city-hall-'+kind;
 const location=makeLocation(mapId,door.x,door.y,arrivals.get(mapId).direction,sceneId);
 assertWorldLocation(location);
 invariant(kind!=='study'||getScene(location).isStudyBackground,'非法研習場景');
 return location;
}
function seedLearnedExample(s){
 // A labelled, pre-existing completed example ONLY at test initialization.
 // Its ownership is validated with the real task receipts; no live point or
 // activity result is forced and no ordinary game shortcut can call this.
 const d=CDV_TASKS.find(t=>t.targetId==='01A-1'),points=Object.fromEntries(d.points.map(p=>[p.id,{kind:p.kind,status:'completed'}]));
 const t={targetId:d.targetId,definitionRevision:d.revision,accepted:true,completed:false,reported:true,points,items:Object.fromEntries(d.objects.map(o=>[o.id,{quantity:o.quantity,acquired:o.quantity,held:0,delivered:o.quantity}]))};
 s.tasks[d.id]=t;
 const receipt={taskId:d.id,targetId:d.targetId,completedPointIds:Object.keys(points)};
 acquireFromCompletion(s,d.targetId,{completionReceipt:receipt});t.completed=true;t.completionReceipt=receipt;
}
// Off-campus-only test initialization. The nine extra initial ownership
// receipts reuse an already validated challenge configuration. They are
// permanently completed before the session opens, not newly authored tasks
// or forced live battle results; no other route or formal domain imports them.
const multiSkills=['01B','03A','05A','07A','13A','21A','24A','30A','38A'];
function multiBattleDefinitions(){const point=CDV_TASKS[0].points.find(p=>p.kind==='challenge');return multiSkills.map(skill=>{const targetId=skill+'-1',target=getAcquisitionTarget(targetId);return {id:'cdv-off-campus-owned-'+targetId,targetId,revision:1,title:target.name+'（已習得）',publisher:point.npcId,opening:'本次試玩已習得此技能。',points:[{...copy(point),requires:[]}],objects:[]};});}
// Workbench convenience starts with the four lawful first-tier production
// qualifications, not with forged equipment. Acquisition receipts are initial
// isolated history, plainly labeled; all later craft/wash/venue/battle
// transactions use the ordinary player service.
const workshopSkills=['20N','21N','23N','27N'];
function workshopDefinitions(advanced=false){
 const point=CDV_TASKS[0].points.find(p=>p.kind==='challenge');
 const targets=advanced?[
  ...workshopSkills.flatMap(skill=>[1,2,3,4].map(tier=>skill+'-'+tier)),
  ...['20A','21A','23A','27A'].flatMap(skill=>[1,2,3].map(tier=>skill+'-'+tier)),
  ...['20D','21D','23D','27D'].flatMap(item=>[1,2,3,4].map(stage=>item+'-'+stage))
 ]:workshopSkills.map(skill=>skill+'-1');
 return targets.map(targetId=>{const target=getAcquisitionTarget(targetId);return {id:'cdv-workshop-owned-'+targetId,targetId,revision:1,title:target.name+'（已取得）',publisher:point.npcId,opening:'本次隔離試玩開始前已合法取得此能力。',points:[{...copy(point),requires:[]}],objects:[]};});
}
function scenarioDefinitions(id,settings){if(id==='workshop')return [...CDV_TASKS,...workshopDefinitions(settings.workshopLoadout==='advanced')];return id==='off-campus'&&settings.battleLoadout==='multi'?[...CDV_TASKS,...multiBattleDefinitions()]:CDV_TASKS;}
function seedBattleLoadout(s,definitions){for(const d of definitions.filter(t=>t.id.startsWith('cdv-off-campus-owned-')||t.id.startsWith('cdv-workshop-owned-'))){const points=Object.fromEntries(d.points.map(p=>[p.id,{kind:p.kind,status:'completed'}]));const t={targetId:d.targetId,definitionRevision:d.revision,accepted:true,completed:false,reported:false,points,items:{}};s.tasks[d.id]=t;const receipt={taskId:d.id,targetId:d.targetId,completedPointIds:Object.keys(points)};acquireFromCompletion(s,d.targetId,{completionReceipt:receipt});t.completed=true;t.completionReceipt=receipt;}}
export function createTestInitialState(id,changes={},now=Date.now()){
 const p={...routeDefaults[id],...changes};invariant(Object.hasOwn(routeDefaults,id),'unknown test scenario');
 invariant(arrivals.has(p.mapId),'invalid scenario map');
 const location=p.scene?sceneLocation(p.mapId,p.scene):copy(arrivals.get(p.mapId));
 const s=createCDVInitialState(now,{representative:false,location});
 invariant(integer(p.ability,0,100000),'能力須為合法非負整數');
 for(const axis of AXES)s.abilities[axis]=p.ability;
 if(p.earnedDemo){invariant(p.ability>=40,'指定已習得技能需要符合實際能力門檻');seedLearnedExample(s);}
 const definitions=scenarioDefinitions(id,p);if(id==='workshop'){invariant(['standard','advanced'].includes(p.workshopLoadout),'未知工坊試玩配置');invariant(p.workshopLoadout!=='advanced'||p.ability>=1080,'進階工坊配置需要十項能力至少1080');seedBattleLoadout(s,definitions);}if(id==='off-campus'){invariant(['beginner','multi'].includes(p.battleLoadout),'未知校外試玩戰力');if(p.battleLoadout==='multi')seedBattleLoadout(s,definitions);buildBattlePlayer(s);}
 for(const k of ['story','study']){
  const points=p[k]??100;invariant(integer(points,0,100),'額度必須為0至100');
  const sec=points===100?600:p[k+'Seconds']??600;invariant(integer(sec,1,600),'下次恢復須在1至600秒之內');
  s.quotas[k]={points,remainingMs:sec*1000};
 }
 if(p.gold!=null){invariant(integer(p.gold),'金錢須為非負整數');s.resources.gold=p.gold;}
 if(p.materials!=null){invariant(Number.isSafeInteger(p.materials*4)&&p.materials>=0,'材料須為非負四分之一單位');for(const k of RESOURCE_KEYS.filter(x=>x!=='gold'))s.resources[k]=p.materials;}
 if(id==='off-campus'){invariant(integer(p.battleCleared,0,200)&&integer(p.battleToday,0,Math.min(10,p.battleCleared)),'校外通關與今日成功數不符合正式進度限制');s.battle.cleared=p.battleCleared;s.battle.successesToday=p.battleToday;}
 if(p.contestQ!=null){invariant(Number.isFinite(p.contestQ)&&p.contestQ>=24,'競賽Q不可低於24');for(const k of CONTEST_KEYS)s.contest.q[k]=p.contestQ;}
 if(p.gender!=null){invariant(['male','female'].includes(p.gender),'invalid gender');s.settings.exploreGender=p.gender;}
 assertWorldLocation(s.location);validateState(s);validateProgressionState(s);validateDState(s,{definitions,mode:'cdv'});
 return s;
}
const deleteDatabase=(name,indexedDB)=>new Promise((resolve,reject)=>{
 invariant(isCDVNamespace(name)&&name!==CDV_NAMESPACE&&name!==PERSISTENT_TEST_NAMESPACE,'cannot delete non-disposable test store');
 const r=indexedDB.deleteDatabase(name);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error??Error('測試資料清理失敗'));r.onblocked=()=>reject(Error('舊測試連線尚未釋放'));
});
// A per-database Web Lock is only used for stale scratch cleanup; it is
// never the player transaction authority. If unavailable, fresh UUIDs still
// isolate reloads; no speculative deletion of another active tab's DB.
const REGISTRY='wandao.p4.scratch.v1';
function registryRead(){try{return JSON.parse(sessionStorage.getItem(REGISTRY)||'[]').filter(n=>n!==PERSISTENT_TEST_NAMESPACE&&n!==CDV_NAMESPACE&&isCDVNamespace(n));}catch{return [];}}
function registryWrite(names){try{sessionStorage.setItem(REGISTRY,JSON.stringify([...new Set(names)]));}catch{}}
function registryRemove(name){registryWrite(registryRead().filter(n=>n!==name))}
async function cleanupAbandoned(indexedDB){
 if(!globalThis.navigator?.locks?.request)return;
 await Promise.all(registryRead().map(name=>navigator.locks.request('test-session:'+name,{ifAvailable:true},async lock=>{
  if(!lock)return;
  try{await deleteDatabase(name,indexedDB);registryRemove(name)}catch{}
 })));
}
async function acquireLifetimeLock(name){
 if(!globalThis.navigator?.locks?.request)return ()=>{};
 let release;
 await new Promise((resolve,reject)=>{
  navigator.locks.request('test-session:'+name,{ifAvailable:true},lock=>{
   if(!lock){reject(Error('測試會話識別重複'));return;}
   resolve();return new Promise(done=>{release=done});
  }).catch(reject);
 });
 return ()=>release?.();
}
export async function createIsolatedScenario(id,changes={},opts={}){
 const settings={...scenarioDefaults(id),...changes};
 const persistent=id==='save-recovery',indexedDB=opts.indexedDB??globalThis.indexedDB;
 const initialState=createTestInitialState(id,settings,opts.now??Date.now());
 invariant(indexedDB?.open,'IndexedDB unavailable');
 const namespace=persistent?PERSISTENT_TEST_NAMESPACE:CDV_NAMESPACE+'.session.'+crypto.randomUUID();
 let owner=crypto.randomUUID();
 if(persistent){try{const key="wandao.p4.recovery-owner.v1";owner=sessionStorage.getItem(key)||owner;sessionStorage.setItem(key,owner)}catch{}}
 const unlock=persistent?()=>{}:await acquireLifetimeLock(namespace);
 if(!persistent){await cleanupAbandoned(indexedDB);registryWrite([...registryRead(),namespace]);}
 let repository=null,service=null,live=true,disposing=null;
 const session={
  owner,testMode:persistent?'persistent':'ordinary',initialState,...((id==='workshop'||id==='off-campus'&&settings.battleLoadout==='multi')?{loadTaskDomain:options=>loadTaskDomain({...options,definitions:scenarioDefinitions(id,settings),npcs:CDV_NPCS,mode:'cdv'})}:{}),resetState:now=>createTestInitialState(id,settings,now),
  startPanel:settings.startPanel??null,overviewAcademy:settings.overviewAcademy??null,
  startActivity:settings.startActivity?{type:settings.startActivity,context:settings.scene==='study'?{academyId:settings.mapId.slice(-2),gender:settings.gender??'male'}:{}}:null,
  async openRepository(options){invariant(live,'已停止測試會話');const r=await openPlayerRepository({...options,namespace,indexedDB,initialState});if(!live){r.close();throw Error('測試會話已更換');}repository=r;return r;},
  createService(options){invariant(live,'測試會話已更換');service=createPlayerService(options);return service;},
  onReady(value){if(live)opts.onReady?.(value)},
  dispose(){
   if(disposing)return disposing;live=false;
   return disposing=(async()=>{try{if(service)await service.dispose();else repository?.close();}finally{try{if(!persistent){await deleteDatabase(namespace,indexedDB);registryRemove(namespace)}}finally{unlock()}}})();
  }
 };
 return {id,settings,namespace,persistent,session,snapshot:()=>service?.getSnapshot(),dispose:()=>session.dispose()};
}
