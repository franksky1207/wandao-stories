// AB-01: shared references and activity boundary, independent of any storage/UI.
// Fixed world data remain in their authoritative catalogs. Never serialize maps or assets.
export const ACTIVITY_TYPES=Object.freeze(['study','contest','off-campus','task-quiz','task-challenge','task-narrative','task-battle']);
export const OFF_CAMPUS_SPEED=1;
export const DIRECTIONS=Object.freeze(['up','down','left','right']);
export const OCCUPANCIES=Object.freeze(['unoccupied','permanent','reusable']);
export const POINT_USES=Object.freeze(['npc','item','investigate','narrative','battle','guidance','entrance']);
export function stableId(value,label='ID'){
  if(typeof value!=='string'||!value.trim()||value.length>200||/[\u0000-\u001f]/u.test(value))throw new TypeError('Invalid '+label);
  return value;
}
export function locationRef(value){
  if(!value||!Number.isFinite(value.x)||!Number.isFinite(value.y)||!DIRECTIONS.includes(value.direction))throw new TypeError('Invalid location');
  return {mapId:stableId(value.mapId,'mapId'),sceneId:value.sceneId==null?null:stableId(value.sceneId,'sceneId'),x:value.x,y:value.y,direction:value.direction};
}
export function activityRef(value){
  if(!value||!ACTIVITY_TYPES.includes(value.type)||!Number.isSafeInteger(value.startDay))throw new TypeError('Invalid activity');
  return {id:stableId(value.id,'activityId'),type:value.type,startDay:value.startDay,payload:structuredClone(value.payload??{}),returnPoint:locationRef(value.returnPoint)};
}
export function canExplore({activity=null,sleepNotice=false}={}){
  return activity===null&&!sleepNotice;
}
export function assertCanExplore(state){if(!canExplore(state))throw new Error('Activity or sleep notice must be resolved');}
export function assertOperation({operationId,revision,fence}){
  stableId(operationId,'operationId');
  if(!Number.isSafeInteger(revision)||revision<0||!Number.isSafeInteger(fence)||fence<0)throw new TypeError('Invalid revision/fence');
}
// Only a verified authoritative event may supply these already-active, completed points.
// This helper does not decide task eligibility or whether an event really met a goal.
export function storyDebit(remaining,completedIds,{simultaneousKill=false}={}){
  if(!Number.isInteger(remaining)||remaining<0||remaining>100||!Array.isArray(completedIds)||!completedIds.length)throw new TypeError('Invalid story debit');
  const ids=completedIds.map(id=>stableId(id,'taskPointId'));
  if(new Set(ids).size!==ids.length)throw new Error('Duplicate completed point');
  if(!simultaneousKill&&(ids.length!==1||remaining<1))throw new Error('Story quota insufficient or invalid ordinary completion');
  const after=Math.max(0,remaining-ids.length);
  return {remaining:after,debited:remaining-after,completedIds:[...ids]};
}
export function canStartTaskPoint(storyRemaining,state){return Number.isInteger(storyRemaining)&&storyRemaining>0&&canExplore(state);}
export const QUIZ_RULES=Object.freeze({bankPerAcademy:300,choices:4,questions:10,secondsPerQuestion:10,passingCorrect:6,interruption:'discard-and-redraw',successfulStoryDebit:1});
