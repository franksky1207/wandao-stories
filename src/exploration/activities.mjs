// AB-02 shared lifecycle integration. Gameplay examples are explicitly isolated
// from formal task/ownership/economy authorities, not shortcut result buttons.
import {AB02_NAMESPACE} from '../player-state/repository.mjs';
import {FIXTURE_TASKS} from './fixtures.mjs';
export {needsExplorationRecovery} from '../player-state/repository.mjs';
import {invariant,integer,copy,freshPlayerState} from '../player-state/model.mjs';
import {beginActivity,finishActivity,interruptActivity,applyKill,ensureFree} from '../player-state/activities.mjs';
import {layouts} from '../study/layouts.mjs';
import {OFFICIAL_CONTESTS,MATERIALS,ROUND_LABELS} from '../contest/authority.mjs';
import {makeThemeQuiz} from '../interaction/quiz/batch1-quiz.mjs';
import {narrativePrototype} from '../interaction/shared/prototypes.mjs';
import {createGridPrototype} from '../interaction/challenge/batch1-grid.mjs';
import {createSession} from '../interaction/shared/session.mjs';
import {createDebugBattle} from '../battle/engine/official-battle.mjs';
import {buildFormalEncounter,stageInfo} from '../battle/engine/formal-stages.mjs';
export {AB02_NAMESPACE};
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
const triangular=(rand,half)=>half*(rand()+rand()-1);
export function lockContestResult(s,contestId,rng=Math.random){
 const contest=OFFICIAL_CONTESTS.find(x=>String(x.id)===String(contestId));invariant(contest,'unknown contest');
 const stats=contest.axes.map(x=>s.abilities[x]),threshold=s.contest.q[String(contestId)],M=Math.min(...stats),P=stats.reduce((a,b)=>a+b,0)/4;
 const qualified=M>=threshold,rounds=[];
 let place=qualified?2:1,calibratedQ=threshold;
 if(qualified){
  calibratedQ=Math.max(threshold,Math.min(M,Math.max(P/1.03,P-30))-5);
  const d=Math.min(.03*threshold,30),w=Math.min(.005*threshold,10);
  for(let j=1;j<=3;j++){
   const opponentRaw=threshold+j*d+triangular(rng,w),playerRaw=P;
   const playerScore=P+triangular(rng,Math.min(.05*P,160));
   const opponentScore=opponentRaw+triangular(rng,Math.min(.05*opponentRaw,160));
   const won=playerScore>opponentScore||(playerScore===opponentScore&&(P>opponentRaw||(P===opponentRaw&&rng()<.5)));
   rounds.push({round:j,label:ROUND_LABELS[j-1],name:'第'+j+'輪對手',opponentRaw,playerRaw,playerScore,opponentScore,won});
   if(!won)break;place++;
  }
 }
 const grade=[0,0,1,2,4,8][place],rewards={gold:grade*3200};
 for(const material of MATERIALS[contest.material])rewards[material]=grade*(contest.material==='洗煉'?100:400);
 return {qualified,place,calibratedQ,rewards,rounds,stats,threshold,M,P};
}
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
export function createExplorationActivities({service,rng=Math.random,now=()=>performance.now(),documentRef=globalThis.document,onChange=()=>{}}={}){
 invariant(service&&service.namespace===AB02_NAMESPACE,'exploration activity fixture requires isolated AB-02 repository');
 let local=null,lastResult=null,serial=Promise.resolve(),battleBatch=null,disposed=false;
 const run=fn=>{const p=serial.then(()=>{if(disposed)return getView();return fn();});serial=p.catch(()=>{});return p;};
 const state=()=>service.getSnapshot()?.state;
 function clear({preserveBattle=false}={}){if(local?.session){local.session.leave();}if(local?.battle)local.battle.dispose();local=null;if(!preserveBattle)battleBatch=null;}
 function current(){const a=state()?.activity;if(local&&local.id!==a?.id)clear({preserveBattle:!a&&!!battleBatch});return a;}
 function getView(){
  const a=current();let presentation=null;
  if(local?.session){presentation=local.session.getState();if(a?.type==='task-challenge')presentation.target=presentation.fixture.target;}
  if(local?.battle)presentation=local.battle.snapshot();
  if(a&&['study','contest'].includes(a.type))presentation=copy(a.payload);
  const battleActivity=a??lastResult?.activity;const scene=battleActivity?.returnPoint?.sceneId?.match(/^bg-(\d{2})-(\d{2})$/);const battleBackground=battleBatch?(battleActivity?.type==='task-battle'&&scene?'assets/backgrounds/'+scene[1]+'/'+scene[1]+'-'+scene[2]+'.webp':stageInfo(battleBatch.snapshot.stage).backgroundPath):null;
  return {activity:a?copy(a):null,kind:a?.type??null,presentation,lastResult:copy(lastResult),battleBatch:copy(battleBatch),battleBackground};
 }
 function notify(){if(!disposed)onChange(getView());}
 function makeLocal(a){
  if(!a||['study','contest'].includes(a.type))return;
  clear();
  if(['off-campus','task-battle'].includes(a.type)){
   local={id:a.id,battle:createDebugBattle({profileId:'direct',stage:a.payload.stage??1,seed:a.payload.seed}),killIds:new Set(),pendingKills:[]};battleBatch={snapshot:local.battle.snapshot(),events:[],result:null};
  }else{
   const prototype=a.type==='task-quiz'?makeThemeQuiz(a.payload.quizTheme,rng):a.type==='task-challenge'?createGridPrototype('C14-1:39'):narrativePrototype;
   const session=createSession({prototype,now,context:{fixtureId:'ab02-exploration',academyId:a.payload.academyId},onChange:()=>{}});
   local={id:a.id,session};session.bindFocus(documentRef,globalThis.window);session.start();
  }
 }
 async function settle(a,outcome){
  const snapshot=await service.command('activity-finish',{id:a.id,outcome},s=>finishActivity(s,a.id,outcome),{operationId:'finish:'+a.id});
  if(disposed)return getView();
  if(snapshot.state.activity?.id!==a.id){lastResult={...snapshot.result?.result,...outcome,activity:copy(a)};clear({preserveBattle:!!battleBatch});}notify();return getView();
 }
 function start(kind,request={}){
  return run(async()=>{
   invariant(Object.hasOwn(ACTIVITY_LABELS,kind),'unknown activity');const activityId=crypto.randomUUID();
   const snapshot=await service.command('activity-start',{id:activityId,kind,request},s=>{
    let payload={};
    const academyId=request.academyId??'01';
    if(kind==='study'){
     const layout=layouts.find(x=>x.id===academyId);const count=request.count??1,gender=request.gender??'male';
     invariant(layout&&integer(count,1,10)&&['male','female'].includes(gender),'invalid study option');
     const sceneId='bg-'+layout.background.match(/(\d{2}-\d{2})\.webp$/)[1];invariant(s.location.sceneId===sceneId,'enter the academy study scene first');
     payload={academyId,gender,count,axes:[...layout.axes],results:Array.from({length:count},()=>rng()<.1)};
    }else if(kind==='contest'){
     const contestId=String(request.contestId??'0');payload={contestId,result:lockContestResult(s,contestId,rng)};
    }else if(kind==='off-campus'){
     payload={stage:s.battle.cleared+1,speed:1,seed:Math.floor(rng()*4294967296)};
    }else{
     payload={...ensureFixturePoint(s,kind,request),academyId};
     if(kind==='task-quiz')payload.quizTheme=['01','02'].includes(academyId)?academyId:'01';
     if(kind==='task-battle')payload.seed=Math.floor(rng()*4294967296);
    }
    return beginActivity(s,{id:activityId,type:kind,payload});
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
   const a=current();if(!a||!local?.battle||documentRef?.hidden)return getView();
   invariant(Number.isFinite(elapsedMs)&&elapsedMs>=0,'invalid elapsed time');
   const runtime=local,battle=runtime.battle;
   battle.advanceTo(battle.time+Math.min(elapsedMs,250)/1000);
   const events=battle.drainEvents();battleBatch={snapshot:battle.snapshot(),events,result:battle.result()};
   if(a.type==='task-battle'){
    runtime.pendingKills.push(...events.filter(ev=>ev.type==='death'&&ev.actor?.team==='enemy'&&ev.actor?.planned&&ev.actor?.enemyId===a.payload.enemyId));
    for(const ev of [...runtime.pendingKills]){
     if(ev.type!=='death'||ev.actor?.team!=='enemy'||!ev.actor?.planned||ev.actor?.enemyId!==a.payload.enemyId||runtime.killIds.has(ev.actor.id))continue;
     const killId=ev.actor.id;
     const snapshot=await service.command('activity-kill',{id:a.id,killId},s=>{
      const applied=applyKill(s,{sceneId:a.payload.sceneId,enemyId:a.payload.enemyId});
      if(s.tasks[a.payload.taskId].points[a.payload.taskPointId].status==='completed')return {applied,settlement:finishActivity(s,a.id,{success:true})};
      return {applied};
     },{operationId:'kill:'+a.id+':'+killId});
     if(disposed)return getView();
     if(snapshot.result?.result?.status==='blocked-by-sleep')return getView();runtime.killIds.add(killId);runtime.pendingKills=runtime.pendingKills.filter(e=>e.actor.id!==killId);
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
