// C/D shared acquisition authority. The 480 goals are derived from existing
// identifiers, not a second handwritten task catalogue. D owns accepted task
// definition, actual completed points and delivery checks; C owns the reward.
import {catalog,skillRequirements,skill,normalizeBuild} from '../battle/engine/catalog.mjs';
import {copy,integer,plain,id,invariant,validateState} from '../player-state/model.mjs';
import {refreshProductionRates,validateEconomyState} from './economy.mjs';

export const ACQUISITION_THRESHOLDS=Object.freeze([0,40,120,360,1080]);
const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))deepFreeze(v);Object.freeze(x);}return x;};
const activeIds=new Set(catalog.skills.map(s=>s.id));
const passiveById=new Map(catalog.nonCombat.map(s=>[s.id,s]));
const itemById=new Map(catalog.items.map(i=>[i.id,i]));
const allSkills=Object.keys(skillRequirements).sort();
invariant(allSkills.length===80&&activeIds.size===64&&passiveById.size===16&&itemById.size===40,'canonical acquisition source mismatch');
const rows=[];
for(const abilityId of [...allSkills,...itemById.keys()].sort()){
 const fragment=itemById.has(abilityId),academyId=abilityId.slice(0,2);
 const data=fragment?itemById.get(abilityId):passiveById.get(abilityId)??skill(abilityId,1);
 invariant(data&&typeof data.name==='string','missing canonical ability name '+abilityId);
 for(let stage=1;stage<=4;stage++){
 const description=fragment?data.lines.match(/\*\*玩家說明：\*\*([^\n]+)/)?.[1].trim():[data.function??data.role,data.stages?.[stage-1]].filter(Boolean).join('；');
 invariant(typeof description==='string'&&description.length>0,'missing canonical ability description '+abilityId);
 rows.push(deepFreeze({
  id:abilityId+'-'+stage,abilityId,academyId,kind:fragment?'fragment':'skill',stage,
  name:data.name,description,skillType:fragment?null:passiveById.has(abilityId)?'production':'combat'
 }));}
}
export const ACQUISITION_TARGETS=Object.freeze(rows);
const byId=new Map(rows.map(t=>[t.id,t]));
invariant(rows.length===480&&byId.size===480,'acquisition target coverage mismatch');
const rank=(state,key)=>state.skills[key]??0, fragmentCount=(state,key)=>state.fragments[key]??0;
const pairedSkills=academyId=>allSkills.filter(id=>id.startsWith(academyId));
export function getAcquisitionTarget(targetId){const t=byId.get(targetId);invariant(t,'unknown acquisition target '+targetId);return t;}
function requirement(type,id,required,actual,label=id){
 invariant(integer(actual)&&integer(required),'invalid acquisition requirement');
 return {type,id,label,required,actual,met:actual>=required};
}
export function readAcquisitionStatus(state,targetId){
 const target=getAcquisitionTarget(targetId),{abilityId,academyId,kind,stage}=target;
 const actual=kind==='skill'?rank(state,abilityId):fragmentCount(state,abilityId);
 const requirements=[];
 if(kind==='skill'){
  if(stage>1)requirements.push(requirement('rank',abilityId,stage-1,actual,target.name));
  for(const axis of skillRequirements[abilityId])requirements.push(requirement('ability',axis,ACQUISITION_THRESHOLDS[stage],state.abilities[axis],axis));
 }else{
  if(stage>1)requirements.push(requirement('fragment',abilityId,stage-1,actual,target.name));
  if(stage===4)for(const other of pairedSkills(academyId)){
   const otherName=passiveById.get(other)?.name??skill(other,1).name;
   requirements.push(requirement('rank',other,3,rank(state,other),otherName));
  }
 }
 const completed=actual>=stage,missing=requirements.filter(r=>!r.met),available=!completed&&actual===stage-1&&missing.length===0;
 return {target,status:completed?'completed':available?'available':'locked',available,completed,current:actual,requirements,missing};
}
// No direct grant UI. The caller is the D terminal-point transaction, which
// must additionally verify the authored definition revision and delivery.
export function acquireFromCompletion(draft,targetId,{completionReceipt}={}){
 const target=getAcquisitionTarget(targetId),receipt=completionReceipt;
 invariant(plain(receipt)&&id(receipt.taskId)&&receipt.targetId===targetId&&Array.isArray(receipt.completedPointIds),'invalid acquisition completion receipt');
 invariant(Object.hasOwn(draft.tasks,receipt.taskId),'unknown completion task');
 const task=draft.tasks[receipt.taskId];
 invariant(task.targetId===targetId&&task.accepted===true&&task.completed!==true&&plain(task.points),'task not accepted, completed, or mismatched acquisition');
 const expected=Object.keys(task.points),actual=receipt.completedPointIds;
 invariant(expected.length>0&&actual.length===expected.length&&new Set(actual).size===actual.length&&actual.every(x=>id(x)&&Object.hasOwn(task.points,x)&&task.points[x].status==='completed'),'all unique necessary task points must be completed');
 const status=readAcquisitionStatus(draft,targetId);
 invariant(status.available,'acquisition still locked or already granted');
 const {abilityId,kind,stage}=target;
 if(kind==='skill'){
  draft.skills[abilityId]=stage;
  // advanceTime has already used old rates inside service.command.
  refreshProductionRates(draft);
 }else{
  draft.fragments[abilityId]=stage;
  if(stage===4){invariant(!draft.items.includes(abilityId),'item already active');draft.items.push(abilityId);draft.items.sort();}
 }
 return {targetId,abilityId,kind,stage,itemActivated:kind==='fragment'&&stage===4};
}
// Ownership integrity for formal/CDV saves, not imposed on historical AB
// fixture namespaces. D independently validates task definition and receipt.
export function validateProgressionState(state){
 validateState(state);validateEconomyState(state);
 for(const [key,value] of Object.entries(state.skills)){
  invariant(allSkills.includes(key)&&integer(value,1,4),'invalid learned skill');
  invariant(skillRequirements[key].every(axis=>state.abilities[axis]>=ACQUISITION_THRESHOLDS[value]),'learned skill prerequisite missing');
 }
 for(const [key,count] of Object.entries(state.fragments)){
  invariant(itemById.has(key)&&integer(count,0,4),'invalid item fragment state');
  if(count===4)invariant(pairedSkills(key.slice(0,2)).every(other=>rank(state,other)>=3)&&state.items.includes(key),'complete fragments without required skills or active item');
 }
 for(const key of state.items)invariant(itemById.has(key)&&fragmentCount(state,key)===4,'active item lacks four fragments');
 return state;
}
// Real battle inputs from held state, not debug profiles or retired weekly
// story witness. createBattleSession itself normalizes the raw build again.
export function buildBattlePlayer(state){
 validateProgressionState(state);
 const skills={},nonCombatRanks={};
 for(const [key,value] of Object.entries(state.skills))(activeIds.has(key)?skills:nonCombatRanks)[key]=value;
 const equipment=[];
 for(const key of ['weapon','armor','accessory']){
  const worn=state.gear.equipped[key];if(worn===null)continue;
  invariant(Object.hasOwn(state.gear.inventory,worn),'unknown equipped gear');
  const g=state.gear.inventory[worn];
  invariant(g&&g.kind===key||g&&g.kind===({weapon:'W',armor:'A',accessory:'X'})[key],'wrong equipped slot');
  equipment.push(copy(g));
 }
 const raw={skills,nonCombatRanks,items:copy(state.items),equipment};
 normalizeBuild(raw);return raw;
}
export function canEnterOwnedBattle(state){return normalizeBuild(buildBattlePlayer(state)).entryEligible===true;}
