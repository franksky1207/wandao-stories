// AB-02 shared lifecycle integration. Gameplay examples are explicitly isolated
// from formal task/ownership/economy authorities, not shortcut result buttons.
import {AB02_NAMESPACE,isCDVNamespace,FORMAL_NAMESPACE} from '../player-state/repository.mjs';
import {FIXTURE_TASKS} from './fixtures.mjs';
export {needsExplorationRecovery} from '../player-state/repository.mjs';
import {invariant,integer,copy,freshPlayerState} from '../player-state/model.mjs';
import {beginActivity,finishActivity,interruptActivity,applyKill,ensureFree} from '../player-state/activities.mjs';
import {layouts} from '../study/layouts.mjs';
import {OFFICIAL_CONTESTS,MATERIALS,ROUND_LABELS} from '../contest/authority.mjs';
import {makeThemeQuiz} from '../interaction/quiz/batch1-quiz.mjs';
import {createQuizPrototype,narrativePrototype} from '../interaction/shared/prototypes.mjs';
import {createGridPrototype} from '../interaction/challenge/batch1-grid.mjs';
import {createSession} from '../interaction/shared/session.mjs';
import {createDebugBattle} from '../battle/engine/official-battle.mjs';
import {buildFormalEncounter,stageInfo,formalParams} from '../battle/engine/formal-stages.mjs';
import {createBattleSession} from '../battle/engine/model.mjs';
import {buildOwnedBattleSnapshot} from '../progression/owned-battle.mjs';
import {assertWorldLocation,getScene} from './world.mjs';
import {lockStudyResult} from '../progression/study-authority.mjs';
import {lockContestResult} from '../contest/live-authority.mjs';
import {compileTaskEncounter,validateTaskQuizBank,narrativeFromData} from '../tasks/domain.mjs';
export {AB02_NAMESPACE,lockContestResult};
const fixtureId='ab02-fixture-task',fixtureB='ab02-fixture-task-b';
const fixturePointIds=Object.freeze(Object.fromEntries(FIXTURE_TASKS.map(t=>[t.id,t.pointIds])));
const pointIds=FIXTURE_TASKS.flatMap(t=>t.pointIds);
const enemyId=buildFormalEncounter(1).waves[0].actors[0].enemyId;
// Representative, isolated starter state; the balanced 40-axis sample lets the
// player actually enter contest rounds without first performing dozens of study
// animations. No skill ownership, acquired items, gear or formal task data seeded.
export function createExplorationInitialState(now=Date.now()){
 const s=freshPlayerState(now);s.settings.explorationFixture='ab02-v1';
 for(const axis of Object.keys(s.abilities))s.abilities[axis]=40;
 return s;
}
export const ACTIVITY_LABELS={study:'研習',contest:'校內競賽','off-campus':'校外戰鬥','task-quiz':'問答','task-challenge':'挑戰','task-narrative':'劇情','task-battle':'任務戰鬥'};
const fixtureKind=pointId=>pointId.startsWith('battle-')?'battle':pointId;
function initialPoint(pointId){
 const kind=fixtureKind(pointId);
 return {kind,status:'available',...(kind==='battle'?{sceneId:null,enemyId,target:5,kills:0}:{})};
}
function acceptFixture(s,taskId){
 invariant(s.settings.explorationFixture==='ab02-v1'&&Object.hasOwn(fixturePointIds,taskId),'isolated fixture only');
 const t=s.tasks[taskId]??={points:{}};t.accepted=true;
 for(const pointId of fixturePointIds[taskId])t.points[pointId]??=initialPoint(pointId);
 return t;
}
/** Local fixture schema refinement only; prior AB02 point rewards/progress
 * and receipts survive. The historical battle-b point used the first task's
 * ID. The new independent task owns it, without granting or debiting anything. */
export function migrateExplorationFixture(s){
 if(s.settings.explorationFixture!=='ab02-v1')return;
 const old=s.tasks[fixtureId]?.points?.['battle-b'];
 if(old){
  // A boot recovery has already discarded every incomplete task activity.
  invariant(!s.activity?.type.startsWith('task-'),'migrate only after resumable task recovery');
  const target=s.tasks[fixtureB]??={points:{}},existing=target.points['battle-b'];
  const rank=p=>p?.status==='completed'?3:p?.status==='entered'?2:p?.status==='available'?1:0;
  if(rank(old)>rank(existing)||(rank(old)===rank(existing)&&old.kills>(existing?.kills??0)))target.points['battle-b']=old;
  delete s.tasks[fixtureId].points['battle-b'];
 }
 for(const taskId of [fixtureId,fixtureB])if(s.tasks[taskId])acceptFixture(s,taskId);
}
function ensureFixturePoint(s,type,request){
 invariant(s.settings.explorationFixture==='ab02-v1','isolated fixture only');ensureFree(s);migrateExplorationFixture(s);
 const taskPointId=request.pointId??request.taskPointId??type.slice(5);
 const requestedId=request.taskId??fixtureId;
 // Accept prior AB02 fixture references, but all new battle-b progress has a
 // separate canonical task ID.
 const taskId=taskPointId==='battle-b'&&requestedId===fixtureId?fixtureB:requestedId;
 invariant(fixturePointIds[taskId]?.includes(taskPointId),'unknown isolated task fixture');
 const kind=fixtureKind(taskPointId);
 invariant(type==='task-'+kind,'wrong isolated point kind');
 const t=acceptFixture(s,taskId);
 const p=t.points[taskPointId],expectedScene=s.location.sceneId??s.location.mapId+':outdoor';
 if(kind==='battle'){
  if(p.sceneId===null&&p.status==='available')p.sceneId=expectedScene;
  invariant(p.sceneId===expectedScene,'return to the original battle scene');
 }
 return {taskId,taskPointId,...(kind==='battle'?{sceneId:p.sceneId,enemyId:p.enemyId}:{})};
}
export function validateExplorationSave(state,validateWorldLocation=()=>{}){
 invariant(state.settings.explorationFixture==='ab02-v1','not an AB-02 exploration save');
 validateWorldLocation(state.location);if(state.activity)validateWorldLocation(state.activity.returnPoint);
 for(const [taskId,t] of Object.entries(state.tasks)){
  invariant([fixtureId,fixtureB].includes(taskId)&&t&&typeof t.points==='object','foreign task fixture');
  for(const [pointId,p] of Object.entries(t.points)){
   const kind=fixtureKind(pointId);
   invariant(pointIds.includes(pointId)&&p.kind===kind&&['available','entered','completed'].includes(p.status),'invalid task fixture');
   if(kind==='battle')invariant(p.enemyId===enemyId&&p.target===5&&integer(p.kills,0,5)&&(typeof p.sceneId==='string'||(p.sceneId===null&&p.status==='available'&&p.kills===0))&&(p.kills===5)===(p.status==='completed'),'invalid kill fixture');
  }
 }
 const a=state.activity;if(!a)return;
 const p=a.payload;
 if(a.type==='study')invariant(layouts.some(x=>x.id===p.academyId&&JSON.stringify(x.axes)===JSON.stringify(p.axes))&&['male','female'].includes(p.gender)&&integer(p.count,1,10)&&p.results?.length===p.count&&p.results.every(x=>typeof x==='boolean'),'invalid locked study fixture');
 else if(a.type==='contest'){
  const event=OFFICIAL_CONTESTS.find(c=>String(c.id)===p.contestId),r=p.result;
  invariant(event&&r&&integer(r.place,1,5)&&typeof r.qualified==='boolean'&&Array.isArray(r.rounds)&&Array.isArray(r.stats)&&r.stats.length===4&&r.stats.every(v=>integer(v))&&Number.isFinite(p.qAtStart)&&p.qAtStart>=24&&r.threshold===p.qAtStart,'invalid locked contest fixture');
  const M=Math.min(...r.stats),P=r.stats.reduce((sum,v)=>sum+v,0)/4,goal=Math.max(p.qAtStart,Math.min(M,Math.max(P/1.03,P-30))-5);
  invariant(r.M===M&&r.P===P&&r.qualified===(M>=p.qAtStart)&&r.calibratedQ===(r.qualified?goal:p.qAtStart),'invalid locked contest calibration');
  const grade=[0,0,1,2,4,8][r.place],expected={gold:grade*3200};for(const key of MATERIALS[event.material])expected[key]=grade*(event.material==='洗煉'?100:400);
  invariant(r.rewards&&Object.keys(r.rewards).length===Object.keys(expected).length&&Object.entries(expected).every(([k,v])=>r.rewards[k]===v),'invalid locked contest rewards');
  invariant(r.rounds.length===(r.qualified?Math.min(r.place-1,3):0)&&(!r.qualified?r.place===1:r.place>=2)&&r.rounds.every((x,i)=>x.round===i+1&&typeof x.won==='boolean'&&x.won===(i<r.place-2)&&x.playerRaw===P&&[x.opponentRaw,x.playerScore,x.opponentScore].every(Number.isFinite)),'invalid locked contest rounds');
 }
 else if(a.type==='off-campus')invariant(p.stage===state.battle.cleared+1&&p.speed===1&&integer(p.seed,0,4294967295),'invalid battle fixture');
 else {
  const point=state.tasks[p.taskId]?.points?.[p.taskPointId];invariant(point?.status==='entered'&&a.type==='task-'+point.kind,'invalid task activity fixture');
  if(a.type==='task-quiz')invariant(['01','02'].includes(p.quizTheme),'invalid quiz fixture');
  if(a.type==='task-battle')invariant(p.sceneId===point.sceneId&&p.enemyId===enemyId&&integer(p.seed,0,4294967295),'invalid battle fixture');
 }
}
export function createExplorationActivities({service,taskDomain=null,rng=Math.random,now=()=>performance.now(),documentRef=globalThis.document,onChange=()=>{}}={}){
 const cdv=!!taskDomain;invariant(service&&(cdv?(taskDomain.mode==='cdv'?isCDVNamespace(service.namespace):service.namespace===FORMAL_NAMESPACE):service.namespace===AB02_NAMESPACE),'activity repository namespace mismatch');
 let local=null,lastResult=null,serial=Promise.resolve(),battleBatch=null,disposed=false;
 const run=fn=>{const p=serial.then(()=>{if(disposed)return getView();return fn();});serial=p.catch(()=>{});return p;};
 const state=()=>service.getSnapshot()?.state;
 function clear({preserveBattle=false}={}){if(local?.session){local.session.leave();}if(local?.battle)local.battle.dispose();local=null;if(!preserveBattle)battleBatch=null;}
 function current(){const a=state()?.activity;if(local&&local.id!==a?.id)clear({preserveBattle:!a&&!!battleBatch});return a;}
 function getView(){
  const a=current();let presentation=null;
  if(local?.session){presentation=local.session.getState();if(a?.type==='task-challenge'&&!cdv)presentation.target=presentation.fixture.target;}
  if(local?.battle)presentation=local.battle.snapshot();
  if(a&&['study','contest'].includes(a.type))presentation=copy(a.payload);
  const battleActivity=a??lastResult?.activity;const taskBackground=cdv&&battleActivity?.type==='task-battle'?taskDomain.point(battleActivity.payload.taskId,battleActivity.payload.taskPointId).config.background:null;const scene=battleActivity?.returnPoint?.sceneId?.match(/^bg-(\d{2})-(\d{2})$/);const battleBackground=battleBatch?(taskBackground??(battleActivity?.type==='task-battle'&&scene?'assets/backgrounds/'+scene[1]+'/'+scene[1]+'-'+scene[2]+'.webp':stageInfo(battleBatch.snapshot.stage).backgroundPath)):null;
  return {activity:a?copy(a):null,kind:a?.type??null,presentation,lastResult:copy(lastResult),battleBatch:copy(battleBatch),battleBackground,battleEnemyIds:local?.battleEnemyIds?.slice()??[]};
 }
 function notify(){if(!disposed)onChange(getView());}
 function makeLocal(a){
  if(!a||['study','contest'].includes(a.type))return;
  clear();
  if(['off-campus','task-battle'].includes(a.type)){
   const encounter=cdv&&a.type==='task-battle'?compileTaskEncounter(taskDomain.point(a.payload.taskId,a.payload.taskPointId).config,state().tasks[a.payload.taskId].targetId).encounter:buildFormalEncounter(a.payload.stage??1);
   // Both formal and CDV are built from the one validated owned-state bridge.
   // The old AB fixture remains explicitly isolated in its original namespace.
   const owned=cdv?buildOwnedBattleSnapshot(state()):null;
   if(owned)invariant(owned.entryEligible,'學會任一具傷害能力的主動技能後才可戰鬥');
   const battle=cdv?createBattleSession({player:owned.ownership,encounter,params:formalParams,seed:a.payload.seed}):createDebugBattle({profileId:'direct',stage:a.payload.stage??1,seed:a.payload.seed});
   const battleEnemyIds=[...new Set(encounter.waves.flatMap(w=>w.actors.map(e=>e.enemyId)))];
   local={id:a.id,battle,battleEnemyIds,killIds:new Set(),pendingKills:[]};battleBatch={snapshot:local.battle.snapshot(),events:[],result:null};
  }else{
   if(cdv&&a.type==='task-challenge'){local={id:a.id};return;}
   const config=cdv?taskDomain.point(a.payload.taskId,a.payload.taskPointId).config:null;
   const prototype=a.type==='task-quiz'?(cdv?createQuizPrototype(validateTaskQuizBank(config,a.payload.academyId,{isolated:taskDomain.mode==='cdv'}).questions,rng):makeThemeQuiz(a.payload.quizTheme,rng)):a.type==='task-challenge'?createGridPrototype('C14-1:39'):cdv?narrativeFromData(config):narrativePrototype;
   const session=createSession({prototype,now,context:{fixtureId:'ab02-exploration',academyId:a.payload.academyId},onChange:()=>{}});
   local={id:a.id,session};session.bindFocus(documentRef,globalThis.window);session.start();
  }
 }
 async function settle(a,outcome){
  const snapshot=await service.command('activity-finish',{id:a.id,outcome},s=>{const result=finishActivity(s,a.id,outcome);if(cdv&&outcome.success&&a.type.startsWith('task-'))result.acquired=taskDomain.finishTargets(s,[a.payload.taskId]);if(cdv)taskDomain.validate(s);return result;},{operationId:'finish:'+a.id});
  if(disposed)return getView();
  if(snapshot.state.activity?.id!==a.id){lastResult={...snapshot.result?.result,...outcome,activity:copy(a)};clear({preserveBattle:!!battleBatch});}notify();return getView();
 }
 function start(kind,request={}){
  return run(async()=>{
   invariant(Object.hasOwn(ACTIVITY_LABELS,kind),'unknown activity');
   const activityId=crypto.randomUUID();
   const snapshot=await service.command('activity-start',{id:activityId,kind,request},s=>{
    let payload={};
    const academyId=request.academyId??'01';
    if(kind==='study'){
     if(cdv)payload=lockStudyResult(s,{academyId,gender:request.gender??'male',count:request.count??1},rng);else {
     const layout=layouts.find(x=>x.id===academyId);const count=request.count??1,gender=request.gender??'male';
     invariant(layout&&integer(count,1,10)&&['male','female'].includes(gender),'invalid study option');
     const sceneId='bg-'+layout.background.match(/(\d{2}-\d{2})\.webp$/)[1];invariant(s.location.sceneId===sceneId,'enter the academy study scene first');
     payload={academyId,gender,count,axes:[...layout.axes],results:Array.from({length:count},()=>rng()<.1)};}
    }else if(kind==='contest'){
     const contestId=String(request.contestId??'0');payload={contestId,result:lockContestResult(s,contestId,rng)};
    }else if(kind==='off-campus'){
     if(cdv){invariant(buildOwnedBattleSnapshot(s).entryEligible,'學會任一具傷害能力的主動技能後才可戰鬥');const location=assertWorldLocation(s.location);invariant(getScene(location)?.doorId==='battle','請先前往校外戰鬥館');}payload={stage:s.battle.cleared+1,speed:1,seed:Math.floor(rng()*4294967296)};
    }else{
     payload=cdv?taskDomain.payload(s,kind,request):{...ensureFixturePoint(s,kind,request),academyId};
     if(kind==='task-quiz'&&!cdv)payload.quizTheme=['01','02'].includes(academyId)?academyId:'01';
     if(kind==='task-battle'){if(cdv)invariant(buildOwnedBattleSnapshot(s).entryEligible,'學會任一具傷害能力的主動技能後才可戰鬥');payload.seed=Math.floor(rng()*4294967296);}
    }
    const result=beginActivity(s,{id:activityId,type:kind,payload});if(cdv)taskDomain.validate(s);return result;
   },{operationId:'start:'+activityId});
   if(disposed)return getView();
   lastResult=null;battleBatch=null;
   if(snapshot.state.activity?.id===activityId)makeLocal(snapshot.state.activity);
   notify();return getView();
  });
 }
 function action(type,action){
  const expected=current()?.id;return run(async()=>{
   const a=current();invariant(a?.id===expected&&a?.type===type&&local?.session,'no matching active session');
   local.session.dispatch(action);const {status,result}=local.session.getState();
   if(status==='complete'&&result)return settle(a,result);
   notify();return getView();
  });
 }
 return {start,getView,
  getFormalLevel(){const a=current();return cdv&&a?.type==='task-challenge'?copy(taskDomain.point(a.payload.taskId,a.payload.taskPointId).config):null;},
  finishAuthorityChallenge(id,outcome){return run(async()=>{const a=current();invariant(cdv&&a?.type==='task-challenge'&&a.id===id&&typeof outcome?.success==='boolean','invalid challenge authority result');return settle(a,outcome);});},
  acceptTask({taskId,npcId}){return run(()=>service.command('task-accept',{taskId,npcId},s=>{const r=taskDomain.accept(s,taskId,npcId);taskDomain.validate(s);return r;}));},
  taskInteraction(request){return run(()=>service.command(request.type,request,s=>{const r=request.type==='task-item'?taskDomain.item(s,request):taskDomain.report(s,request);taskDomain.validate(s);return r;}));},
  acceptFixtureTask({taskId}={}){return run(async()=>{
   await service.command('fixture-task-accept',{taskId},s=>{ensureFree(s);migrateExplorationFixture(s);const t=acceptFixture(s,taskId);return {taskId,accepted:t.accepted};});
   notify();return getView();
  });},

  finishLocked(activityId){return run(async()=>{const a=current();if(!a&&lastResult?.activity?.id===activityId)return getView();invariant(a&&['study','contest'].includes(a.type)&&(!activityId||a.id===activityId),'no matching locked activity');return settle(a,{});});},
  interrupt(){return run(async()=>{const a=current();if(!a)return getView();invariant(!['study','contest','off-campus'].includes(a.type),'activity must continue');const snapshot=await service.command('activity-interrupt',{id:a.id},s=>interruptActivity(s,a.id));if(!snapshot.state.activity){clear();lastResult={status:'discarded',activity:a};}notify();return getView();});},
  quizAnswer(index,expectedIndex){return action('task-quiz',{type:'answer',index,expectedIndex});},
  quizNext(expectedIndex){return action('task-quiz',{type:'next',expectedIndex});},
  challengeAction(value){return action('task-challenge',{...value,type:value?.type==='toggle'?'tile':value?.type});},
  narrativeNext(expectedIndex){return action('task-narrative',{type:'next',expectedIndex});},
  tickBattle(elapsedMs){return run(async()=>{
   const a=current();if(!a||!local?.battle||documentRef?.hidden||state().time.sleepNotice)return getView();
   invariant(Number.isFinite(elapsedMs)&&elapsedMs>=0,'invalid elapsed time');
   const runtime=local,battle=runtime.battle;
   // If a previous frame was interrupted while the persistent kill write
   // was queued, finish that exact batch before advancing again. Retain the
   // detached spawn/death observations so a short enemy still gets rendered.
   if(!runtime.pendingKills.length&&!battle.result()){
    battle.advanceTo(battle.time+Math.min(elapsedMs,250)/1000);
    const events=battle.drainEvents();battleBatch={snapshot:battle.snapshot(),events,result:battle.result()};
    if(a.type==='task-battle')runtime.pendingKills.push(...events.filter(ev=>ev.type==='death'&&ev.actor?.team==='enemy'&&ev.actor?.planned&&typeof ev.actor?.enemyId==='string'));
   }
   if(a.type==='task-battle'){
    // One authoritative timestamp is one write: a multi-target hit may finish
    // the active point and other entered same-site objectives at the same instant.
    // Do not discard those peers just because the first death completes the active
    // point; do stop before processing later timestamps after the activity ends.
    while(runtime.pendingKills.length){
     const first=runtime.pendingKills[0],deaths=runtime.pendingKills.filter(ev=>ev.t===first.t&&!runtime.killIds.has(ev.actor.id));
     const killIds=[...new Set(deaths.map(ev=>ev.actor.id))];
     if(!killIds.length){runtime.pendingKills=runtime.pendingKills.filter(ev=>ev.t!==first.t);continue;}
     const snapshot=await service.command('activity-kill',{id:a.id,killIds},s=>{
      const completed=[];
      for(const killId of killIds){
       const ev=deaths.find(e=>e.actor.id===killId);
       completed.push(...applyKill(s,{sceneId:a.payload.sceneId,enemyId:ev.actor.enemyId}).completed);
      }
      const applied={completed,remaining:s.quotas.story.points};
      if(cdv)applied.acquired=taskDomain.finishTargets(s,completed.map(p=>p.taskId));
      if(s.tasks[a.payload.taskId].points[a.payload.taskPointId].status==='completed'){const settlement=finishActivity(s,a.id,{success:true});if(cdv)taskDomain.validate(s);return {applied,settlement};}
      if(cdv)taskDomain.validate(s);return {applied};
     },{operationId:'kill:'+a.id+':'+killIds[0]});
     if(disposed)return getView();
     if(snapshot.result?.result?.status==='blocked-by-sleep')return getView();
     for(const id of killIds)runtime.killIds.add(id);
     runtime.pendingKills=runtime.pendingKills.filter(e=>e.t!==first.t);
     if(!snapshot.state.activity){lastResult={status:'settled',success:true,activity:a,...snapshot.result?.result};if(local===runtime)clear({preserveBattle:true});notify();return getView();}
     if(local!==runtime)return getView();
    }
   }
   const result=battle.result();if(result)return settle(a,{success:a.type==='off-campus'&&result.win,battle:{outcome:result.outcome,time:result.time,counts:result.counts,playerHp:result.playerHp}});
   notify();return getView();
  });},
  dispose(){disposed=true;clear();}
 };
}
