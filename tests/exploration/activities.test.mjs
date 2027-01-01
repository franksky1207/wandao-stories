import test from 'node:test';
import assert from 'node:assert/strict';
import {freshPlayerState,makeLocation} from '../../src/player-state/model.mjs';
import {AB02_NAMESPACE} from '../../src/player-state/repository.mjs';
import {advanceTime} from '../../src/player-state/time.mjs';
import {recoverAfterReload,movePlayer} from '../../src/player-state/activities.mjs';
import {flipLamp,lampSuccess,getFixture} from '../../src/interaction/challenge/batch1-grid.mjs';
import {createExplorationActivities,lockContestResult,validateExplorationSave} from '../../src/exploration/activities.mjs';
// Deterministic service port for pure adapter tests; real IDB/fencing/visibility
// is independently exercised by existing browser foundation tests and AB02 UI tests.
function harness(){
 let s=freshPlayerState(0,makeLocation('academy-01',200,200,'up','bg-01-02'));
 s.settings.explorationFixture='ab02-v1';let tick=0,seed=123;
 const receipt=new Map(),service={namespace:AB02_NAMESPACE,getSnapshot:()=>({state:structuredClone(s)}),command:async(kind,input,mutator,{operationId='op:'+receipt.size}={})=>{
  if(receipt.has(operationId))return {state:structuredClone(s),result:receipt.get(operationId),duplicate:true};
  const next=structuredClone(s),result=mutator(next);s=next;const r={result};receipt.set(operationId,r);return {state:structuredClone(s),result:r};
 }};
 const controller=createExplorationActivities({service,documentRef:undefined,now:()=>tick,rng:()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}});
 return {controller,service,state:()=>s,advance:ms=>{tick+=ms;},reload:()=>recoverAfterReload(s),mutate:f=>f(s)};
}
test('study is actual scene-only, count locked, pre-debit once, reload and exact return',async()=>{
 const h=harness(),c=h.controller,before=structuredClone(h.state().location);
 await assert.rejects(c.start('study',{academyId:'02'}));
 await c.start('study',{academyId:'01',gender:'female',count:10});
 const a=structuredClone(h.state().activity);assert.equal(h.state().quotas.study.points,90);
 assert.equal(h.state().abilities['推理'],0);assert.equal(a.payload.results.length,10);
 await assert.rejects(c.interrupt());h.reload();assert.deepEqual(h.state().activity,a);
 await c.finishLocked(a.id);await c.finishLocked(a.id);
 const great=a.payload.results.filter(Boolean).length;
 assert.equal(h.state().abilities['推理'],30+great*3);assert.equal(h.state().quotas.study.points,90);
 assert.deepEqual(h.state().location,before);assert.equal(h.state().activity,null);c.dispose();
});
test('accepted competition C model, selected daily event and cross-day receipt',async()=>{
 const h=harness(),c=h.controller;
 h.mutate(s=>{for(const a of Object.keys(s.abilities))s.abilities[a]=100;});
 const model=lockContestResult(h.state(),'0',()=>.5);assert.equal(model.qualified,true);assert.equal(model.place,5);
 assert.equal(model.calibratedQ,100/1.03-5);assert.equal(model.rewards.gold,25600);assert.equal(model.rewards['定相砂'],800);
 await c.start('contest',{contestId:'0'});validateExplorationSave(h.state());const invalid=structuredClone(h.state());invalid.activity.payload.result.rewards.gold++;assert.throws(()=>validateExplorationSave(invalid));const a=structuredClone(h.state().activity);
 h.reload();assert.deepEqual(h.state().activity,a);assert.deepEqual(h.state().contest.used,['0']);
 h.mutate(s=>advanceTime(s,{now:86400000,mode:'offline'}));assert.equal(h.state().contest.q['0'],29);assert.deepEqual(h.state().contest.used,[]);
 await c.finishLocked(a.id);assert.equal(h.state().contest.q['0'],a.payload.result.calibratedQ+5);assert.deepEqual(h.state().contest.used,[]);
 const gold=h.state().resources.gold;await c.finishLocked(a.id);assert.equal(h.state().resources.gold,gold);
 await c.start('contest',{contestId:'0'});await c.finishLocked();await assert.rejects(c.start('contest',{contestId:'0'}));c.dispose();
});
test('quiz redraw after interrupt/failure, full actual question play, persistent successful point',async()=>{
 const h=harness(),c=h.controller;
 await c.start('task-quiz',{academyId:'01'});const initial=c.getView().presentation.questions.map(x=>x.id);await c.interrupt();
 assert.equal(h.state().quotas.story.points,100);
 await c.start('task-quiz',{academyId:'01'});assert.notDeepEqual(c.getView().presentation.questions.map(x=>x.id),initial);
 for(let i=0;i<10;i++){const q=c.getView().presentation;await c.quizAnswer((q.question.correctIndex+1)%4,i);await c.quizNext(i);}
 assert.equal(h.state().quotas.story.points,100);assert.equal(h.state().tasks['ab02-fixture-task'].points.quiz.status,'entered');
 await c.start('task-quiz',{academyId:'01'});
 for(let i=0;i<10;i++){const q=c.getView().presentation;await c.quizAnswer(q.question.correctIndex,i);await c.quizNext(i);}
 assert.equal(h.state().quotas.story.points,99);assert.equal(h.state().tasks['ab02-fixture-task'].points.quiz.status,'completed');await assert.rejects(c.start('task-quiz'));c.dispose();
});
test('challenge validates actual board, narrative complete only, failed attempts free',async()=>{
 const h=harness(),c=h.controller;
 await c.start('task-challenge');await c.challengeAction({type:'toggle',index:0});await c.interrupt();assert.equal(h.state().quotas.story.points,100);
 await c.start('task-challenge');const f=getFixture('C14-1:39');let solution;
 for(let mask=0;mask<512;mask++){let cells=f.initial.slice(),moves=[];for(let i=0;i<9;i++)if(mask&(1<<i)){cells=flipLamp(f,cells,i);moves.push(i);}if(lampSuccess(f,cells)){solution=moves;break;}}
 assert.ok(solution?.length);for(const i of solution)await c.challengeAction({type:'toggle',index:i});assert.equal(h.state().quotas.story.points,99);
 await c.start('task-narrative');await c.narrativeNext(0);await c.interrupt();assert.equal(h.state().quotas.story.points,99);
 await c.start('task-narrative');assert.equal(c.getView().presentation.index,0);
 for(let i=0;i<3;i++)await c.narrativeNext(i);
 assert.equal(h.state().quotas.story.points,98);assert.equal(h.state().tasks['ab02-fixture-task'].points.narrative.status,'completed');c.dispose();
});
test('actual battle deaths complete legitimately entered two tasks atomically at one quota',async()=>{
 const h=harness(),c=h.controller;
 await c.start('task-battle',{taskId:'ab02-fixture-task-b',pointId:'battle-b'});await c.interrupt();
 h.mutate(s=>s.quotas.story.points=1);
 await c.start('task-battle',{taskId:'ab02-fixture-task',pointId:'battle-a'});
 for(let i=0;i<480&&h.state().activity;i++)await c.tickBattle(250);
 assert.equal(h.state().activity,null);assert.equal(h.state().quotas.story.points,0);
 assert.equal(h.state().tasks['ab02-fixture-task'].points['battle-a'].status,'completed');
 assert.equal(h.state().tasks['ab02-fixture-task-b'].points['battle-b'].status,'completed');
 assert.equal(c.getView().lastResult.applied.completed.length,2);await assert.rejects(c.start('task-quiz'));c.dispose();
});
test('offcampus has actual fixed speed and voluntary interruption unavailable',async()=>{
 const h=harness(),c=h.controller;
 await c.start('off-campus');assert.equal(h.state().activity.payload.speed,1);await assert.rejects(c.interrupt());
 for(let i=0;i<480&&h.state().activity;i++)await c.tickBattle(250);
 assert.equal(h.state().activity,null);assert.equal(h.state().battle.cleared,1);assert.equal(h.state().battle.successesToday,1);
 await c.start('off-campus');h.reload();assert.equal(h.state().activity,null);assert.equal(h.state().battle.cleared,1);c.dispose();
});
test('fixture import validates identity and active layout',async()=>{
 const h=harness(),c=h.controller;validateExplorationSave(h.state());
 const foreign=structuredClone(h.state());foreign.settings={};assert.throws(()=>validateExplorationSave(foreign));
 await c.start('study',{academyId:'01'});validateExplorationSave(h.state());
 const broken=structuredClone(h.state());broken.activity.payload.axes=['生命','構造','策略'];assert.throws(()=>validateExplorationSave(broken));c.dispose();
});
