import {ACQUISITION_TARGETS,getAcquisitionTarget,readAcquisitionStatus,acquireFromCompletion,canEnterOwnedBattle} from '../progression/acquisition.mjs';
import {copy,integer,invariant,plain} from '../player-state/model.mjs';
import {ensureFree} from '../player-state/activities.mjs';
import {createQuizPrototype} from '../interaction/shared/prototypes.mjs';
import {clonePlainConfig} from '../interaction/shared/external-config.mjs';
import {resolveChallengeConfig} from '../interaction/registry.mjs';
import {enemy} from '../battle/engine/catalog.mjs';
import {formalEnemyStats,formalParams} from '../battle/engine/formal-stages.mjs';
import {Movement} from '../main-city/movement.mjs';
import {getWorldMap,getScene,bindFixedNpcs,assertWorldLocation} from '../exploration/world.mjs';
import {loadAcademyPoints} from '../academies/points.mjs';

// Collection membership and selection are changed inside the same domain transaction.
export function actionList(s){return s.collections.actions??(s.collections.actions={version:1,ordered:[],selected:null});}
export function appendTaskAction(s,id){const a=actionList(s);if(!a.ordered.some(x=>x.kind==='task'&&x.id===id))a.ordered.push({kind:'task',id});}
export function selectTaskAction(s,id,actionKey){const a=actionList(s);if(id!==null){appendTaskAction(s,id);a.selected={kind:'task',id,...(actionKey?{actionKey}:{})};}else if(a.selected?.kind==='task')a.selected=null;s.collections.trackedTask=id;}
export function removeTaskAction(s,id){const a=actionList(s);a.ordered=a.ordered.filter(x=>x.kind!=='task'||x.id!==id);if(a.selected?.kind==='task'&&a.selected.id===id)a.selected=null;if(s.collections.trackedTask===id)s.collections.trackedTask=null;}
export const taskActionKey=(a)=>JSON.stringify([a.taskId,a.pointId?'point':a.type==='task-item'?'item':a.kind??a.type?.replace(/^task-/,''),a.pointId??a.objectId??null,a.action??null]);
const statuses=['available','entered','completed'];
const safeId=x=>typeof x==='string'&&x.trim().length>0&&x.length<=150&&!/[\u0000-\u001f]/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const nonblank=x=>typeof x==='string'&&x.trim().length>0;
const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
const fields=(x,required,optional=[])=>plain(x)&&required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k));
const uniqueIds=xs=>Array.isArray(xs)&&xs.every(safeId)&&new Set(xs).size===xs.length;
function checked(label,fn){try{return fn();}catch(e){throw new Error(label+': '+e.message,{cause:e});}}
const reqs=(t,p)=>p.requires.every(id=>t.points[id]?.status==='completed');
const completePoints=t=>Object.values(t.points).every(p=>p.status==='completed');
const objectComplete=t=>Object.values(t.items).every(x=>x.delivered===x.quantity);
const scope=(state,mode)=>invariant(mode==='cdv'?state.settings?.progressionFixture==='cdv-v1':!state.settings?.progressionFixture&&!state.settings?.explorationFixture,'task dataset namespace mismatch');
const pointOf=(task,id)=>{const p=task.points.find(p=>p.id===id);invariant(p,'unknown task point');return p;};
const targetResolver=definitions=>{const byId=new Map(definitions.map(t=>[t.id,t]));return id=>{const t=byId.get(id);invariant(t,'task content not connected');return t;};};
export function validateTaskQuizBank(raw,academyId,{isolated=false}={}){
 const bank=clonePlainConfig(raw);
 invariant(fields(bank,['id','revision','academyId','questions'],['isolated'])&&bank.academyId===academyId&&safeId(bank.id)&&integer(bank.revision,1)&&Array.isArray(bank.questions)&&(!Object.hasOwn(bank,'isolated')||typeof bank.isolated==='boolean'),'invalid bank identity or academy');
 invariant(bank.isolated===true?isolated&&bank.questions.length>=10:bank.questions.length===300,'bank must contain 300 official questions (sample exception only isolated)');
 const seen=new Set();for(const q of bank.questions){
  invariant(nonblank(q.prompt)&&safeId(q.id)&&Array.isArray(q.options),'question missing');if(bank.isolated!==true)invariant(q.source?.kind==='self-contained'&&typeof q.source.note==='string'&&q.source.note.trim()||q.source?.kind==='reference'&&typeof q.source.url==='string'&&/^https?:\/\//.test(q.source.url)&&/^\d{4}-\d{2}-\d{2}$/.test(q.source.checkedAt),'formal question needs reference or self-contained derivation provenance');const text=x=>String(x).normalize('NFKC').trim().replace(/\s+/g,'');const key=JSON.stringify([text(q.prompt),q.options.map(text).sort(),q.diagram??null]);invariant(!seen.has(key),'duplicate question');seen.add(key);
  if(q.diagram){const d=q.diagram;invariant(plain(d)&&['rect','triangle','orbit','moon'].includes(d.type),'unsupported diagram');const expected=d.type==='rect'?['type','w','h']:d.type==='triangle'?['type','a','b']:['type'];invariant(Object.keys(d).length===expected.length&&expected.every(x=>Object.hasOwn(d,x))&&expected.slice(1).every(x=>typeof d[x]==='number'&&Number.isFinite(d[x])&&d[x]>0),'invalid diagram fields');}
 }
 createQuizPrototype(bank.questions);return bank;
}
export function narrativeFromData(raw){const d=clonePlainConfig(raw);invariant(fields(d,['sceneId','npcNames','npcIds','paragraphs'])&&/^bg-\d{2}-\d{2}$/.test(d.sceneId)&&Array.isArray(d.npcNames)&&d.npcNames.every(nonblank)&&uniqueIds(d.npcIds)&&d.npcIds.length===d.npcNames.length&&Array.isArray(d.paragraphs)&&d.paragraphs.length>0,'invalid narrative');
 for(const p of d.paragraphs){invariant(fields(p,['speaker','text','visibleNpcIndices','speakerIndex'])&&nonblank(p.speaker)&&nonblank(p.text)&&Array.isArray(p.visibleNpcIndices)&&p.visibleNpcIndices.length<=2&&new Set(p.visibleNpcIndices).size===p.visibleNpcIndices.length&&p.visibleNpcIndices.every(i=>integer(i,0,d.npcNames.length-1))&&(p.speakerIndex===null||p.visibleNpcIndices.includes(p.speakerIndex)),'invalid narrative step');}
 return {kind:'narrative',initial:()=>({...copy(d),index:0,result:null}),reduce:(s,a)=>a.type!=='next'?s:s.index+1>=s.paragraphs.length?{...s,status:'complete',result:{success:true}}:{...s,index:s.index+1}};
}
export function taskBattleBounds(target){const n=target.stage;return target.kind==='fragment'?[[30,60],[80,110],[130,160],[160,180]][n-1]:target.skillType==='production'?(n===4?[130,160]:null):[null,[30,60],[80,110],[130,160]][n-1];}
export function compileTaskEncounter(raw,targetId){const d=clonePlainConfig(raw),b=taskBattleBounds(getAcquisitionTarget(targetId));
 invariant(b&&integer(d.stageBenchmark,b[0],b[1]),'battle benchmark outside authorized range');
 invariant(fields(d,['sceneId','background','stageBenchmark','enemyId','target','timeout','kind','waves'])&&safeId(d.sceneId)&&safeId(d.enemyId)&&typeof d.background==='string'&&/^assets\/backgrounds\/\d{2}\/\d{2}-\d{2}\.webp$/.test(d.background)&&integer(d.target,1)&&Number.isFinite(d.timeout)&&d.timeout>0&&['regular','boss'].includes(d.kind)&&Array.isArray(d.waves)&&d.waves.length>0,'illegal encounter');
 const waves=d.waves.map((w,i)=>{invariant(fields(w,['at','actors'])&&Number.isFinite(w.at)&&w.at>=0&&w.at<d.timeout&&(i===0||w.at>=d.waves[i-1].at)&&Array.isArray(w.actors)&&w.actors.length>0,'illegal wave');const occupied=new Set();return {at:w.at,early:false,actors:w.actors.map((a,j)=>{invariant(fields(a,['enemyId','x','y'])&&safeId(a.enemyId)&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=.1&&a.x<=.9&&a.y>=.1&&a.y<=formalParams.playerY-.1&&!occupied.has(a.x+','+a.y),'illegal actor');occupied.add(a.x+','+a.y);enemy(a.enemyId);return {id:'task-'+i+'-'+j,enemyId:a.enemyId,x:a.x,y:a.y,...formalEnemyStats(d.stageBenchmark,a.enemyId)};})};});
 const roster=waves.flatMap(w=>w.actors);invariant(roster.filter(a=>a.enemyId===d.enemyId).length>=d.target,'insufficient designated enemies');invariant(roster.filter(a=>enemy(a.enemyId).kind==='boss').length===(d.kind==='boss'?1:0),'wrong boss count');
 return {encounter:{kind:d.kind,timeout:d.timeout,waves},sceneId:d.sceneId,enemyId:d.enemyId,target:d.target,background:d.background,stageBenchmark:d.stageBenchmark};
}
function pointSite(p,npcMap,pointMap){
 if(Object.hasOwn(p,'npcId')){const n=npcMap.get(p.npcId);invariant(safeId(p.npcId)&&n&&!Object.hasOwn(p,'trigger'),'invalid NPC trigger');return {mapId:n.mapId,sceneId:null,npc:n};}
 const t=p.trigger;invariant((fields(t,['mapId','sceneId'])&&safeId(t.sceneId)||fields(t,['mapId','pointId'])&&safeId(t.pointId))&&safeId(t.mapId),'point needs a fixed trigger');const map=getWorldMap(t.mapId);invariant(map.kind==='academy','task trigger requires academy map');
 if(t.sceneId){invariant(!t.pointId&&getScene({mapId:t.mapId,sceneId:t.sceneId}),'invalid scene trigger');return {mapId:t.mapId,sceneId:t.sceneId};}
 const point=pointMap.get(t.pointId),legalUses=p.kind==='battle'?['battle']:p.kind==='narrative'?['narrative','investigate','guidance']:['investigate','item','guidance'];
 invariant(point&&point.mapId===map.id&&point.uses.some(u=>legalUses.includes(u))&&new Movement(map).isLegal(point.x,point.y),'invalid fixed point trigger');return {mapId:t.mapId,sceneId:null,point};
}
export function validateTaskDefinitions(definitions=[],placements=[],{mode='formal',pointMap=new Map(),roster=null,storyCatalog=null}={}){
 invariant(['cdv','formal'].includes(mode)&&Array.isArray(definitions),'invalid task dataset');
 const npcMap=new Map(placements.map(n=>[n.id,n])),byTarget=new Map(definitions.map(t=>[t.targetId,t])),byId=new Set(definitions.map(t=>t.id));
 const locations=new Set();for(const n of placements)checked('NPC '+n.id,()=>{
  invariant(safeId(n.id)&&nonblank(n.name)&&nonblank(n.dialogue)&&safeId(n.pointId)&&['male','female'].includes(n.gender)&&['up','down','left','right'].includes(n.direction)&&Array.isArray(n.actions)&&n.actions.length===0,'invalid NPC identity');
  invariant(getWorldMap(n.mapId).kind==='academy'&&n.pointId.startsWith(n.mapId+':')&&!locations.has(n.pointId),'invalid or occupied NPC location');
  const p=pointMap.get(n.pointId);invariant(p?.uses.includes('npc')&&p.mapId===n.mapId&&p.x===n.x&&p.y===n.y&&new Movement(getWorldMap(n.mapId)).isLegal(n.x,n.y),'NPC must use verified permanent point');locations.add(n.pointId);
 });
 invariant(npcMap.size===placements.length&&byTarget.size===definitions.length&&byId.size===definitions.length,'duplicate definition');
 for(const t of definitions)checked('task '+t.id,()=>{const target=getAcquisitionTarget(t.targetId);invariant(fields(t,['id','targetId','revision','title','publisher','opening','points','objects'],['reportNpc'])&&safeId(t.id)&&nonblank(t.title)&&nonblank(t.opening)&&npcMap.has(t.publisher)&&(!Object.hasOwn(t,'reportNpc')||t.reportNpc===null||npcMap.has(t.reportNpc))&&integer(t.revision,1)&&Array.isArray(t.points)&&Array.isArray(t.objects)&&t.points.some(p=>p.kind!=='narrative'),'invalid task definition');const ids=new Set(t.points.map(p=>p.id));invariant(ids.size===t.points.length&&t.points.every(p=>safeId(p.id)&&uniqueIds(p.requires)),'duplicate points or dependencies');
  if(mode==='formal'){
   invariant(!taskBattleBounds(target)||t.points.some(p=>p.kind==='battle'),'positive target without battle requires explicit formal difficulty decision');
   const prior=byTarget.get(target.abilityId+'-'+(target.stage-1));invariant(!prior||prior.points.length<t.points.length,'formal stages must strictly increase in length');
  }
  const done=new Set();let moved=true;while(moved){moved=false;for(const p of t.points)if(!done.has(p.id)&&p.requires.every(x=>done.has(x))){done.add(p.id);moved=true;}}invariant(done.size===ids.size,'cyclic or missing point dependencies');
  for(const p of t.points)checked('point '+p.id,()=>{invariant(fields(p,['id','kind','label','config','requires','guidance'],['npcId','trigger','clue'])&&nonblank(p.label)&&['quiz','challenge','narrative','battle'].includes(p.kind)&&['exact','range','clue'].includes(p.guidance),'invalid point');const site=pointSite(p,npcMap,pointMap),academyId=getWorldMap(site.mapId).academy;
   if(p.guidance==='clue')invariant(typeof p.clue==='string'&&p.clue.trim(),'clue-guided point requires authored clue');
   if(p.kind==='quiz')validateTaskQuizBank(p.config,academyId,{isolated:mode==='cdv'});
   if(p.kind==='challenge'){invariant(fields(p.config,['versionId','academyId','configId','revision','config'],['kind'])&&(!Object.hasOwn(p.config,'kind')||p.config.kind==='challenge')&&p.config.academyId===academyId,'challenge academy mismatch or invalid configuration wrapper');invariant(roster,'challenge catalogue required');resolveChallengeConfig({...p.config,roster});}
   if(p.kind==='narrative'){narrativeFromData(p.config);invariant(p.config.sceneId.startsWith('bg-'+academyId+'-'),'narrative academy mismatch');invariant(storyCatalog,'narrative catalogue required');{invariant(storyCatalog.scenes.has(p.config.sceneId)&&(!site.sceneId||p.config.sceneId===site.sceneId)&&Array.isArray(p.config.npcIds)&&p.config.npcIds.length===p.config.npcNames.length&&p.config.npcIds.every(id=>storyCatalog.characters.has(id)),'narrative catalogue reference missing or scene mismatch');}}
   if(p.kind==='battle'){compileTaskEncounter(p.config,t.targetId);invariant(p.config.sceneId===(site.sceneId??site.mapId+':outdoor'),'battle scene trigger mismatch');invariant(p.config.background.startsWith('assets/backgrounds/'+academyId+'/'),'battle background academy mismatch');if(site.sceneId)invariant(getScene({mapId:site.mapId,sceneId:site.sceneId}).scenePath===p.config.background,'indoor battle background/scene mismatch');invariant(storyCatalog&&[...storyCatalog.scenes.values()].some(x=>x.path===p.config.background),'battle background missing');}
  });
  invariant(new Set(t.objects.map(o=>o.id)).size===t.objects.length,'duplicate task objects');
  for(const o of t.objects)checked('object '+o.id,()=>invariant(fields(o,['id','label','quantity','pickupNpc','deliveryNpc','requires','deliverRequires'])&&safeId(o.id)&&nonblank(o.label)&&integer(o.quantity,1)&&npcMap.has(o.pickupNpc)&&npcMap.has(o.deliveryNpc)&&uniqueIds(o.requires)&&uniqueIds(o.deliverRequires)&&o.requires.every(x=>ids.has(x))&&o.deliverRequires.every(x=>ids.has(x)),'invalid task object'));
 });
 return true;
}
export function taskOverview(s,definitions=[],mode='formal'){scope(s,mode);const byTarget=new Map(definitions.map(t=>[t.targetId,t]));return ACQUISITION_TARGETS.map(target=>{const a=readAcquisitionStatus(s,target.id),def=byTarget.get(target.id),p=def?s.tasks[def.id]:null;return {...a,taskId:def?.id??null,contentConnected:!!def,status:a.completed?'completed':p?.accepted?'ongoing':a.status, ...(a.available&&def?{title:def.title,publisher:def.publisher}:{}),progress:p?{done:Object.values(p.points).filter(x=>x.status==='completed').length,total:Object.keys(p.points).length}:null};});}
export function createTaskDomain(placements=[],{definitions=[],mode='formal',pointMap=new Map(),roster=null,storyCatalog=null}={}){
 validateTaskDefinitions(definitions,placements,{mode,pointMap,roster,storyCatalog});definitions=deepFreeze(copy(definitions));placements=deepFreeze(copy(placements));const targetOf=targetResolver(definitions);
 const npcMap=new Map(placements.map(n=>[n.id,n]));
 function at(s,npcId){ensureFree(s);const n=npcMap.get(npcId),l=assertWorldLocation(s.location);invariant(n&&l.mapId===n.mapId&&l.sceneId===null&&Math.hypot(l.x-n.x,l.y-n.y)<=42+1e-6&&new Movement(getWorldMap(n.mapId))._clear(l,n),'not at required NPC');return n;}
 function accept(s,taskId,npcId){scope(s,mode);const d=targetOf(taskId);at(s,npcId);invariant(d.publisher===npcId&&readAcquisitionStatus(s,d.targetId).available&&!s.tasks[taskId],'task locked or already accepted');
 const points=Object.fromEntries(d.points.map(p=>[p.id,{kind:p.kind,status:'available',...(p.kind==='battle'?{sceneId:p.config.sceneId,enemyId:p.config.enemyId,target:p.config.target,kills:0}:{})}]));
 const items=Object.fromEntries(d.objects.map(o=>[o.id,{quantity:o.quantity,acquired:0,held:0,delivered:0}]));
 s.tasks[taskId]={targetId:d.targetId,definitionRevision:d.revision,accepted:true,points,items,completed:false,reported:false};appendTaskAction(s,taskId);const selected=s.collections.actions?.selected;if(selected?.kind==='task'&&selected.id===taskId&&selected.actionKey&&!guidance(s,taskId).actions.some(a=>a.actionKey===selected.actionKey))delete selected.actionKey;return {taskId};}
 function finishTargets(s,ids){const acquired=[];for(const id of new Set(ids)){const d=targetOf(id),t=s.tasks[id];if(!t||t.completed||!completePoints(t)||!objectComplete(t)||(d.reportNpc&&!t.reported))continue;
 const completionReceipt={taskId:id,targetId:d.targetId,completedPointIds:Object.keys(t.points)};
 acquired.push(acquireFromCompletion(s,d.targetId,{completionReceipt}));t.completed=true;t.completionReceipt=completionReceipt;removeTaskAction(s,id);}const selected=s.collections.actions?.selected;if(selected?.kind==='task'&&selected.actionKey&&!guidance(s,selected.id)?.actions.some(a=>a.actionKey===selected.actionKey))delete selected.actionKey;return acquired;}
 function item(s,{taskId,npcId,objectId,action}){scope(s,mode);at(s,npcId);const d=targetOf(taskId),t=s.tasks[taskId],o=d.objects.find(x=>x.id===objectId);invariant(t?.accepted&&!t.completed&&o,'unknown task object');
 const x=t.items[objectId];if(action==='pickup'){invariant(o.pickupNpc===npcId&&reqs(t,{requires:o.requires})&&x.acquired===0,'object unavailable');x.acquired=o.quantity;x.held=o.quantity;}
 else{invariant(action==='deliver'&&o.deliveryNpc===npcId&&reqs(t,{requires:o.deliverRequires})&&x.held===o.quantity&&x.delivered===0,'object not deliverable');x.held=0;x.delivered=o.quantity;}
 return {taskId,acquired:finishTargets(s,[taskId])};}
 function report(s,{taskId,npcId}){scope(s,mode);at(s,npcId);const d=targetOf(taskId),t=s.tasks[taskId];invariant(t?.accepted&&!t.completed&&d.reportNpc===npcId&&!t.reported&&completePoints(t)&&objectComplete(t),'report prerequisites missing');t.reported=true;return {taskId,acquired:finishTargets(s,[taskId])};}
 function payload(s,kind,request){scope(s,mode);const d=targetOf(request.taskId),p=pointOf(d,request.pointId??request.taskPointId),t=s.tasks[d.id];const site=pointSite(p,npcMap,pointMap);
 if(site.npc)at(s,p.npcId);else{ensureFree(s);const l=assertWorldLocation(s.location);invariant(l.mapId===site.mapId&&l.sceneId===site.sceneId&&(!site.point||Math.hypot(l.x-site.point.x,l.y-site.point.y)<=42&&new Movement(getWorldMap(l.mapId))._clear(l,site.point)),'not at required task site');}
 invariant(t?.accepted&&!t.completed&&t.points[p.id].status!=='completed'&&reqs(t,p)&&kind==='task-'+p.kind,'point unavailable');
 if(p.kind==='battle')invariant(canEnterOwnedBattle(s),'學會任一具傷害能力的主動技能後才可戰鬥');
 return {taskId:d.id,taskPointId:p.id,academyId:getWorldMap(site.mapId).academy,definitionRevision:d.revision,...(p.kind==='battle'?{sceneId:p.config.sceneId,enemyId:p.config.enemyId}:{})};}
 function actions(npc,s){scope(s,mode);const list=[];for(const d of definitions){const r=readAcquisitionStatus(s,d.targetId),t=s.tasks[d.id];
 if(!t&&r.available&&d.publisher===npc.id)list.push({type:'task-accept',taskId:d.id,taskLabel:d.title,opening:d.opening,label:d.title,npcId:npc.id});
 if(!t?.accepted||t.completed)continue;
 for(const p of d.points)if(p.npcId===npc.id&&t.points[p.id].status!=='completed'&&reqs(t,p))list.push({type:'task-'+p.kind,taskId:d.id,pointId:p.id,taskLabel:d.title,label:p.label,npcId:npc.id,hiddenMark:p.guidance!=='exact'});
 for(const o of d.objects){const x=t.items[o.id];if(o.pickupNpc===npc.id&&x.acquired===0&&reqs(t,{requires:o.requires}))list.push({type:'task-item',action:'pickup',taskId:d.id,npcId:npc.id,objectId:o.id,label:'領取'+o.label});if(o.deliveryNpc===npc.id&&x.held===o.quantity&&!x.delivered&&reqs(t,{requires:o.deliverRequires}))list.push({type:'task-item',action:'deliver',taskId:d.id,npcId:npc.id,objectId:o.id,label:'交付'+o.label});}
 if(d.reportNpc===npc.id&&!t.reported&&completePoints(t)&&objectComplete(t))list.push({type:'task-report',taskId:d.id,npcId:npc.id,label:'回報：'+d.title});
 }return list.sort((a,b)=>(b.taskId===s.collections.trackedTask)-(a.taskId===s.collections.trackedTask));}
 function locationActions(s){const out=[];if(s.activity||s.time.sleepNotice)return out;for(const d of definitions){const t=s.tasks[d.id];if(!t?.accepted||t.completed)continue;for(const p of d.points){if(p.npcId||t.points[p.id].status==='completed'||!reqs(t,p))continue;const site=pointSite(p,npcMap,pointMap),l=s.location;if(l.mapId===site.mapId&&l.sceneId===site.sceneId&&(!site.point||Math.hypot(l.x-site.point.x,l.y-site.point.y)<=42&&new Movement(getWorldMap(l.mapId))._clear(l,site.point)))out.push({type:'task-'+p.kind,taskId:d.id,pointId:p.id,label:p.label,taskLabel:d.title});}}return out;}
 function track(s,id,actionKey){scope(s,mode);ensureFree(s);if(id!==null){const d=targetOf(id);invariant(readAcquisitionStatus(s,d.targetId).available&&!s.tasks[id]?.completed,'task not trackable');if(actionKey)invariant(guidance(s,id)?.actions.some(a=>a.actionKey===actionKey),'task action no longer legal');}selectTaskAction(s,id,actionKey);}
 /** Read-only guidance is a projection of the same prerequisites as the
  * activity/action authority. Range and clue entries never carry hidden
  * NPC, scene, fixed-point, coordinates or automatic route destinations. */
 function guidance(s,id=s.collections.trackedTask){if(!id)return null;const d=targetOf(id),t=s.tasks[id];if(t?.completed)return null;
 const title=d.title;
 const npcAction=(n,label,kind,extra={})=>({level:'exact',kind,label,npc:n,mapId:n.mapId,taskId:id,...extra});
 const destination=(p)=>{const site=pointSite(p,npcMap,pointMap),base={level:p.guidance,kind:p.kind,label:p.label,taskId:id,pointId:p.id,
  ...(p.kind==='battle'&&!canEnterOwnedBattle(s)?{blockedReason:'尚未習得具傷害能力的主動技能'}:{})};
  if(p.guidance==='clue')return {...base,clue:p.clue};
  if(p.guidance==='range')return {...base,academy:site.mapId};
  if(site.npc)return {...base,npc:site.npc,mapId:site.mapId};
  if(site.point)return {...base,point:site.point,mapId:site.mapId};
  const scene=getScene({mapId:site.mapId,sceneId:site.sceneId});return {...base,mapId:site.mapId,sceneId:scene.id,doorId:scene.doorId,sceneLabel:scene.label};
 };
 const actions=[];
 if(!t){
  if(!readAcquisitionStatus(s,d.targetId).available)return null;
  actions.push(npcAction(npcMap.get(d.publisher),'與發布人物完成開場對話','accept'));
 }else{
  for(const p of d.points)if(t.points[p.id].status!=='completed'&&reqs(t,p))actions.push(destination(p));
  for(const o of d.objects){const x=t.items[o.id];
   if(x.acquired===0&&reqs(t,{requires:o.requires}))actions.push(npcAction(npcMap.get(o.pickupNpc),'領取'+o.label,'pickup',{type:'task-item',objectId:o.id,action:'pickup'}));
   if(x.held===o.quantity&&!x.delivered&&reqs(t,{requires:o.deliverRequires}))actions.push(npcAction(npcMap.get(o.deliveryNpc),'交付'+o.label,'deliver',{type:'task-item',objectId:o.id,action:'deliver'}));
  }
  if(d.reportNpc&&!t.reported&&completePoints(t)&&objectComplete(t))actions.push(npcAction(npcMap.get(d.reportNpc),'回報：'+title,'report'));
 }
 // The first-action fields are kept for older consumers; all current legal
 // choices are exposed separately, and no mutation occurs here.
 for(const a of actions)a.actionKey=taskActionKey(a);return {taskId:id,title,targetId:d.targetId,accepted:Boolean(t?.accepted),progress:t?{done:Object.values(t.points).filter(p=>p.status==='completed').length,total:d.points.length}:null,actions,...(actions[0]??{})};
 }
 // Exact, currently legal non-NPC sites only. Range and clue locations never
 // leave the domain in this map projection, tracked or otherwise. Multiple
 // parallel points at one site use one strongest marker; locationActions still
 // exposes all legal choices on arrival without auto-launching an activity.
 function mapMarkers(s,mapId){scope(s,mode);const map=getWorldMap(mapId),result=new Map();for(const d of definitions){const t=s.tasks[d.id];if(!t?.accepted||t.completed)continue;
  for(const p of d.points){if(p.npcId||p.guidance!=='exact'||t.points[p.id]?.status==='completed'||!reqs(t,p))continue;const site=pointSite(p,npcMap,pointMap);if(site.mapId!==map.id)continue;
   const marker=d.id===s.collections.trackedTask?'tracked':'continue',scene=site.sceneId?getScene({mapId:map.id,sceneId:site.sceneId}):null,door=scene&&map.doors.find(x=>x.id===scene.doorId),dest=site.point??door;if(!dest)continue;
   const id=site.point?'point:'+site.point.id:'door:'+door.id,existing=result.get(id);if(existing?.marker==='tracked'||existing?.marker===marker)continue;
   result.set(id,{id,mapId:map.id,x:dest.x,y:dest.y,marker,label:site.point?site.point.name:scene.label,...(site.point?{point:site.point}:{doorId:door.id})});
  }
 }return [...result.values()];}
 return {accept,item,report,payload,actions,locationActions,track,guidance,mapMarkers,finishTargets,overview:s=>taskOverview(s,definitions,mode),validate:s=>validateDState(s,{definitions,mode}),point:(id,p)=>pointOf(targetOf(id),p),definitions,npcs:placements,mode};
}
export async function loadTaskDomain({repoBase,assetBase,signal,fetchImpl=globalThis.fetch,definitions=[],npcs=[],mode='formal'}={}){
 const base=repoBase??new URL('../../',import.meta.url),json=async path=>{const r=await fetchImpl(new URL(path,base),{signal});invariant(r.ok,'missing catalogue '+path);return r.json();};
 invariant(Array.isArray(npcs)&&npcs.every(n=>fields(n,['id','mapId','pointId','name','gender','direction','dialogue','actions'])),'NPC must cite permanent point ID only');
 const [roster,sceneData,npcData]=await Promise.all([json('src/interaction/catalogue.json'),json('assets/backgrounds/scene-index.json'),json('assets/characters/npc-index.json')]);
 const storyCatalog={scenes:new Map(sceneData.scenes.map(x=>[x.id,x])),characters:new Map(npcData.characters.map(x=>[x.id,x]))};
 for(const n of npcs){const canonical=storyCatalog.characters.get(n.id);if(canonical)invariant(n.mapId==='academy-'+canonical.academyNumber&&n.name===canonical.name,'core NPC identity is inconsistent with catalogue');}
 const placements=[],pointMap=new Map(),mapIds=new Set([...npcs.map(n=>n.mapId),...definitions.flatMap(t=>t.points.flatMap(p=>p.trigger?.pointId?[p.trigger.mapId]:[]))]);
 for(const mapId of mapIds){const map=getWorldMap(mapId),r=await loadAcademyPoints(map,{repoBase,signal,fetchImpl});placements.push(...bindFixedNpcs(map,r,npcs.filter(n=>n.mapId===mapId)));for(const p of r.points)pointMap.set(p.id,p);}
 return createTaskDomain(placements,{definitions,mode,pointMap,roster,storyCatalog});}
export function validateDState(s,{definitions=[],mode='formal'}={}){scope(s,mode);const targetOf=targetResolver(definitions),byTarget=new Map(definitions.map(t=>[t.targetId,t]));
 for(const [id,t] of Object.entries(s.tasks)){const d=targetOf(id);invariant(t.targetId===d.targetId&&t.definitionRevision===d.revision&&t.accepted===true&&typeof t.completed==='boolean'&&typeof t.reported==='boolean'&&plain(t.points)&&plain(t.items)&&Object.keys(t.points).length===d.points.length&&Object.keys(t.items).length===d.objects.length,'invalid task state');
 for(const p of d.points){const x=t.points[p.id];invariant(x&&x.kind===p.kind&&statuses.includes(x.status)&&(x.status==='available'||reqs(t,p)),'invalid point state');if(p.kind==='battle')invariant(x.sceneId===p.config.sceneId&&x.enemyId===p.config.enemyId&&x.target===p.config.target&&integer(x.kills,0,x.target)&&(x.kills===x.target)===(x.status==='completed'),'invalid persisted kill objective');}
 for(const o of d.objects){const x=t.items[o.id];invariant(x&&x.quantity===o.quantity&&[x.acquired,x.held,x.delivered].every(n=>integer(n,0,o.quantity))&&x.acquired===x.held+x.delivered&&(x.acquired===0||reqs(t,{requires:o.requires}))&&(x.delivered===0||reqs(t,{requires:o.deliverRequires})),'invalid task item');}
 invariant(!t.reported||d.reportNpc&&completePoints(t)&&objectComplete(t),'invalid report');
 const all=completePoints(t)&&objectComplete(t)&&(!d.reportNpc||t.reported);invariant(t.completed===all,'inconsistent task completion');
 if(t.completed){invariant(t.completionReceipt?.taskId===id&&t.completionReceipt.targetId===d.targetId&&Array.isArray(t.completionReceipt.completedPointIds)&&JSON.stringify([...t.completionReceipt.completedPointIds].sort())===JSON.stringify(Object.keys(t.points).sort())&&readAcquisitionStatus(s,d.targetId).completed,'invalid task acquisition receipt');}
 }
 for(const [key,rank] of Object.entries(s.skills))for(let i=1;i<=rank;i++)invariant(s.tasks[byTarget.get(key+'-'+i)?.id]?.completed,'learned skill has no CDV task receipt');
 for(const [key,count] of Object.entries(s.fragments))for(let i=1;i<=count;i++)invariant(s.tasks[byTarget.get(key+'-'+i)?.id]?.completed,'fragment has no CDV task receipt');
 if(s.collections.trackedTask!=null)targetOf(s.collections.trackedTask);
 const actionState=s.collections.actions;
 if(actionState){const seen=new Set();for(const entry of actionState.ordered){if(entry.kind!=='task')continue;const d=targetOf(entry.id);invariant(!seen.has(entry.id)&&!s.tasks[entry.id]?.completed&&(s.tasks[entry.id]?.accepted||readAcquisitionStatus(s,d.targetId).available),'invalid task action entry');seen.add(entry.id);}for(const [id,t] of Object.entries(s.tasks))invariant(!t.accepted||t.completed||seen.has(id),'accepted task missing from actions');}

 if(s.activity?.type.startsWith('task-')){const p=s.activity.payload,t=s.tasks[p.taskId],d=targetOf(p.taskId),point=pointOf(d,p.taskPointId);invariant(t?.accepted&&!t.completed&&t.points[point.id].status==='entered'&&s.activity.type==='task-'+point.kind&&p.definitionRevision===d.revision,'invalid active task');}
 return s;
}
