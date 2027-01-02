import {contestEligibility} from '../contest/live-authority.mjs';
import {settleStudyPlanBatch,recoverStudyPlan,nextStudyBatch} from '../progression/study-itinerary.mjs';
import {canExplore, activityRef, storyDebit, OFF_CAMPUS_SPEED, QUIZ_RULES} from '../shared/ab-contract.mjs';
import {ACTIVITY_TYPES, AXES, CONTEST_KEYS, QUOTA_MAX, copy, invariant, integer, id, plain, validateJson, spendQuota, validateLocation} from './model.mjs';
export const OFF_CAMPUS_SPEEDS=Object.freeze([OFF_CAMPUS_SPEED]);
export const TASK_TYPES=ACTIVITY_TYPES.filter(x=>x.startsWith('task-'));
export const LOCKED_TYPES=['study','contest'];
export function canAct(s){return !s.gear?.pending&&canExplore({activity:s.activity,sleepNotice:s.time.sleepNotice});}
export function ensureFree(s){invariant(canAct(s),'activity, equipment selection or sleep recovery blocks other actions');}
function task(s,taskId){
 invariant(id(taskId)&&Object.hasOwn(s.tasks,taskId),'unknown task');
 const t=s.tasks[taskId];invariant(plain(t)&&plain(t.points),'invalid task progress');return t;
}
function point(s,taskId,pointId){
 const t=task(s,taskId);invariant(id(pointId)&&Object.hasOwn(t.points,pointId),'unknown task point');
 const p=t.points[pointId];invariant(plain(p),'invalid task point');return p;
}
export function movePlayer(s,location){ensureFree(s);validateLocation(location);s.location=copy(location);return s.location;}
/** Testable activity adapter contract. Payloads must come from future formal authorities, not player controls. */
export function beginActivity(s,{id:activityId,type,payload={},returnPoint=s.location}={}){
 ensureFree(s);invariant(!Object.hasOwn(s.activityIds,activityId),'activity ID already used');invariant(id(activityId)&&ACTIVITY_TYPES.includes(type)&&plain(payload),'invalid activity request');validateJson(payload);validateLocation(returnPoint);
 if(type==='study'){
  const {count,axes,results}=payload;
  invariant(integer(count,1,10)&&Array.isArray(axes)&&axes.length===3&&new Set(axes).size===3&&axes.every(x=>AXES.includes(x))&&Array.isArray(results)&&results.length===count&&results.every(v=>typeof v==='boolean'),'invalid locked study outcome');
  if(s.collections.studyPlan){const next=nextStudyBatch(s);invariant(next&&payload.studyPlanId===next.id&&payload.academyId===next.academyId&&count===next.count,'finish or cancel confirmed study itinerary first');}
  else invariant(!payload.studyPlanId,'unknown study itinerary');
  spendQuota(s.quotas.study,count);
 }else if(type==='contest'){
  invariant(CONTEST_KEYS.includes(payload.contestId)&&!s.contest.used.includes(payload.contestId)&&plain(payload.result),'contest unavailable or no locked outcome');
  invariant(contestEligibility(s,payload.contestId).qualified,'contest ability requirements not met');
  payload={...payload,qAtStart:s.contest.q[payload.contestId]};
  s.contest.used.push(payload.contestId);
 }else if(type==='off-campus'){
  invariant(integer(payload.stage,1,200)&&payload.stage===s.battle.cleared+1&&s.battle.successesToday<10&&payload.speed===OFF_CAMPUS_SPEED,'off-campus stage unavailable or speed not 1x');
 }else{
  invariant(s.quotas.story.points>0,'no story quota to start');
  const p=point(s,payload.taskId,payload.taskPointId);
  invariant((p.status==='available'||p.status==='entered')&&p.kind===type.slice(5),'task point unavailable or wrong kind');
  p.status='entered';
 }
 s.activityIds[activityId]=true;s.activity=activityRef({id:activityId,type,startDay:s.time.day,payload,returnPoint});
 return copy(s.activity);
}
export function interruptActivity(s,activityId,{reloading=false}={}){
 invariant(!s.time.sleepNotice||reloading,'sleep notice not acknowledged');
 invariant(s.activity&&s.activity.id===activityId,'wrong active activity');const a=s.activity;
 invariant(a.type!=='off-campus'||reloading,'off-campus battle cannot be interrupted voluntarily');
 if(LOCKED_TYPES.includes(a.type))return {status:'recover-locked',activity:copy(a)};
 // All incomplete quiz/challenge/narrative/battle points restart; no quota cost. A quiz adapter must draw a new bank attempt.
 s.location=copy(a.returnPoint);s.activity=null;return {status:'discarded',redraw:a.type==='task-quiz'};
}
function completePoint(s,taskId,pointId){
 const p=point(s,taskId,pointId);invariant(p.status==='entered','task point not entered');p.status='completed';
}
/** Settlement only consumes result authority, never attempts to implement Q/C/N/B gameplay. */
export function finishActivity(s,activityId,outcome={}){
 invariant(!s.time.sleepNotice,'sleep notice not acknowledged');invariant(s.activity&&s.activity.id===activityId,'wrong/already settled activity');
 const a=s.activity,p=a.payload;const result={id:a.id,type:a.type,status:'settled'};
 if(a.type==='study'){
  p.results.forEach(great=>p.axes.forEach((axis,i)=>{s.abilities[axis]+=(i===0?3:1)*(great?2:1)}));
  const summary=settleStudyPlanBatch(s,a);if(summary)result.studySummary=summary;
 }else if(a.type==='contest'){
  // Locked outcome and rewards are adapter inputs; formal contest model not connected.
  const r=p.result;
  invariant(typeof r.qualified==='boolean'&&plain(r.rewards??{}),'invalid contest locked result');
  if(r.qualified){invariant(Number.isFinite(r.calibratedQ)&&r.calibratedQ>=24,'invalid calibration');s.contest.q[p.contestId]=Math.max(s.contest.q[p.contestId],r.calibratedQ+Math.max(0,s.contest.q[p.contestId]-p.qAtStart));}
  if(integer(r.place,2,5)){const t=s.contest.trophies[p.contestId]??{counts:[0,0,0,0],last:null};t.counts[r.place-2]++;t.last={place:r.place,day:a.startDay};s.contest.trophies[p.contestId]=t;}
  for(const [k,v] of Object.entries(r.rewards??{})){invariant(Object.hasOwn(s.resources,k)&&integer(v),'invalid locked reward');s.resources[k]+=v;}
 }else if(a.type==='off-campus'){
  invariant(typeof outcome.success==='boolean','missing authoritative result');
  if(outcome.success){invariant(p.stage===s.battle.cleared+1,'nonsequential success');if(a.startDay===s.time.day){invariant(s.battle.successesToday<10,'daily cap');s.battle.successesToday++;}s.battle.cleared=p.stage;}
  else result.status='failed';
 }else{
  if(a.type==='task-quiz'){
   invariant(integer(outcome.correct,0,QUIZ_RULES.questions),'missing authoritative quiz score');
   invariant(outcome.success===(outcome.correct>=QUIZ_RULES.passingCorrect),'quiz success inconsistent with score');
  }
  invariant(typeof outcome.success==='boolean','missing authoritative result');
  if(outcome.success){
   if(a.type==='task-battle'&&integer(point(s,p.taskId,p.taskPointId).target,1)){
    invariant(point(s,p.taskId,p.taskPointId).status==='completed','kill objective requires authoritative kill event');
    result.completed=[p.taskPointId];s.location=copy(a.returnPoint);s.activity=null;return result;
   }
   completePoint(s,p.taskId,p.taskPointId);s.quotas.story.points=storyDebit(s.quotas.story.points,[p.taskPointId]).remaining;result.completed=[p.taskPointId];}
  else result.status='failed';
 }
 s.location=copy(a.returnPoint);s.activity=null;return result;
}
/** Apply one authoritative enemy event to all entered compatible battle points in one transaction.
 * The calling repository must deduplicate event IDs persistently. Only entered points count;
 * completed points all persist and story balance saturates at zero, not a negative amount.
 */
export function applyKill(s,{sceneId,enemyId,count=1}={}){
 invariant(!s.time.sleepNotice&&s.activity?.type==='task-battle','no active task battle');
 invariant(id(sceneId)&&id(enemyId)&&integer(count,1),'invalid kill event');
 const active=s.activity.payload;const activePoint=point(s,active.taskId,active.taskPointId);
 invariant(activePoint.sceneId===sceneId,'kill event not in active battle scene');
 const completed=[];
 for(const [taskId,t] of Object.entries(s.tasks))for(const [taskPointId,p] of Object.entries(t.points??{})){
  if(p.status!=='entered'||p.kind!=='battle'||p.sceneId!==sceneId||p.enemyId!==enemyId)continue;
  invariant(integer(p.kills)&&integer(p.target,1)&&p.kills<p.target,'invalid kill objective');
  p.kills=Math.min(p.target,p.kills+count);
  if(p.kills===p.target){p.status='completed';completed.push({taskId,taskPointId});}
 }
 if(completed.length)s.quotas.story.points=storyDebit(s.quotas.story.points,completed.map(p=>JSON.stringify([p.taskId,p.taskPointId])),{simultaneousKill:true}).remaining;
 // The battle adapter decides when its presentation terminates; the recorded completed points cannot be re-debited.
 return {completed,remaining:s.quotas.story.points};
}

/** Only a page reload / owner takeover invokes this, never ordinary backgrounding of off-campus battle. */
export function recoverAfterReload(s){
 recoverStudyPlan(s);
 if(!s.activity)return {status:'idle'};
 return interruptActivity(s,s.activity.id,{reloading:true});
}
