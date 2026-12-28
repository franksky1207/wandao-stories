import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClock, createSession } from '../../src/interaction/shared/session.mjs';
import { quizPrototype, participationPrototype, challengePrototype, narrativePrototype } from '../../src/interaction/shared/prototypes.mjs';

function harness(prototype) {
  let time = 0;
  let intervalId = 0;
  const intervals = new Map();
  const updates = [];
  const session = createSession({
    prototype, now: () => time,
    setIntervalFn: fn => { intervals.set(++intervalId, fn); return intervalId; },
    clearIntervalFn: id => intervals.delete(id),
    onChange: state => updates.push(state),
  });
  return {
    session, updates, intervals,
    advance(ms, tick = true) {
      time += ms;
      if (tick) for (const fn of [...intervals.values()]) fn();
    },
  };
}

test('Q draws 10 unique questions, 4 options, 10 seconds each; first answer locked', () => {
  const { session, intervals, advance } = harness(quizPrototype);
  session.start();
  let q = session.getState();
  assert.equal(new Set(q.questions.map(q => q.id)).size, 10);
  assert(q.questions.every(x => x.options.length === 4));
  assert.equal(q.remainingMs, 10000);
  assert.equal(intervals.size, 1);
  advance(2000);
  assert.equal(session.getState().remainingMs, 8000);
  assert.equal(session.dispatch({type:'answer',index:q.question.correctIndex}), true);
  assert.equal(intervals.size, 0);
  assert.equal(session.dispatch({type:'answer',index:(q.question.correctIndex+1)%4}), false);
  assert.equal(session.getState().answers.length, 1);
  assert.equal(session.getState().review.correct, true);
  advance(90000);
  assert.equal(session.getState().index, 0);
  assert.equal(session.dispatch({type:'next',expectedIndex:0}), true);
  assert.equal(session.dispatch({type:'next',expectedIndex:0}), false);
  assert.equal(session.getState().remainingMs, 10000);
  assert.equal(session.getState().index, 1);
  assert.equal(intervals.size, 1);
  session.leave();
  assert.equal(intervals.size, 0);
});

test('Q timeout adjudicated by absolute deadline even if browser callback has not fired', () => {
  const { session, intervals, advance } = harness(quizPrototype);
  session.start();
  advance(10000, false);
  assert.equal(session.dispatch({type:'answer',index:session.getState().question.correctIndex}), false);
  let state = session.getState();
  assert.equal(state.review.timeout,true);
  assert.equal(state.review.correct,false);
  assert.equal(state.review.selectedIndex,null);
  assert.equal(intervals.size, 0);
  advance(70000);
  assert.equal(session.getState().index,0);
  assert.equal(session.getState().answers.length,1);
  session.dispatch({type:'next'});
  advance(10000);
  assert.equal(session.getState().review.timeout,true);
  assert.equal(session.getState().answers.length,2);
  session.leave();
});

test('Q all ten questions required even when score threshold already settled; exactly 6 passes, 5 fails', () => {
  for (const correctCount of [6,5,10,0]) {
    const { session } = harness(quizPrototype);
    session.start();
    for (let i=0;i<10;i++) {
      const state = session.getState();
      assert.equal(state.status,'active');
      assert.equal(state.index,i);
      assert.equal(session.dispatch({type:'next'}),false);
      assert.equal(session.dispatch({type:'answer',index:i<correctCount?state.question.correctIndex:(state.question.correctIndex+1)%4}),true);
      assert.equal(session.getState().status,'active');
      session.dispatch({type:'next'});
    }
    assert.deepEqual(session.getState().result,{success:correctCount>=6,correct:correctCount,total:10});
    assert.equal(session.getState().answers.length,10);
    assert.equal(session.dispatch({type:'next'}),false);
    session.reset();
    assert.equal(session.getState().answers.length,0);
    assert.equal(new Set(session.getState().questions.map(q=>q.id)).size,10);
    session.leave();
  }
});

test('Q cannot use challenge pause or external timeout shortcut', () => {
  const {session,advance}=harness(quizPrototype);
  session.start();
  assert.equal(session.pause(),false);
  assert.equal(session.dispatch({type:'timeout'}),false);
  advance(1000);
  assert.equal(session.getState().remainingMs,9000);
  session.leave();
});

test('P can finish from entry, at any time, or after feedback actions', () => {
  const {session,advance}=harness(participationPrototype);
  for(const count of [0,1,5]) {
    session.start();
    for(let i=0;i<count;i++) session.dispatch({type:'interact'});
    assert.equal(session.getState().actions,count);
    assert.equal(session.getState().intensity,count%4);
    advance(count*1111);
    assert.equal(session.dispatch({type:'finish'}),true);
    assert.deepEqual(session.getState().result,{success:true});
    assert.equal(session.dispatch({type:'finish'}),false);
  }
  session.leave();
});

test('C independent state predicate, equal difficulty free retry; manual and background pause reasons', () => {
  const {session,advance}=harness(challengePrototype);
  session.start();
  const target=session.getState().target;
  assert.equal(session.dispatch({type:'finish'}),true);
  assert.deepEqual(session.getState().result,{success:false});
  session.reset();
  assert.deepEqual(session.getState().target,target);
  session.pause('user');
  session.pause('visibility');
  advance(5000);
  assert.equal(session.getState().elapsedMs,0);
  assert.equal(session.dispatch({type:'toggle',index:0}),false);
  assert.equal(session.resume('visibility'),false);
  assert.equal(session.getState().paused,true);
  assert.equal(session.resume('user'),true);
  for(let i=0;i<target.length;i++) if(target[i]) session.dispatch({type:'toggle',index:i});
  assert.equal(session.dispatch({type:'finish'}),true);
  assert.deepEqual(session.getState().result,{success:true});
  session.leave();
});

test('C actual focus hooks, listener disposal, and independent pause reasons',()=>{
  const {session}=harness(challengePrototype);
  const doc=new EventTarget();
  const win=new EventTarget();
  doc.hidden=false;
  session.start();
  session.bindFocus(doc,win);
  doc.hidden=true;
  doc.dispatchEvent(new Event('visibilitychange'));
  win.dispatchEvent(new Event('blur'));
  assert.equal(session.getState().paused,true);
  doc.hidden=false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(session.getState().paused,true);
  win.dispatchEvent(new Event('focus'));
  assert.equal(session.getState().paused,false);
  session.leave();
  win.dispatchEvent(new Event('blur'));
  assert.equal(session.getState().status,'idle');
});

test('N complete paragraphs and exactly one step per event; 0,1,2 NPC fixtures',()=>{
  const {session}=harness(narrativePrototype);
  session.start();
  assert.deepEqual(session.getState().paragraphs.map(p=>p.visibleNpcIndices.length),[0,1,2]);
  for(let i=0;i<3;i++){
    assert.equal(session.getState().index,i);
    assert.ok(session.getState().paragraphs[i].text.length>20);
    assert.equal(session.dispatch({type:'next',expectedIndex:i}),true);
    assert.equal(session.dispatch({type:'next',expectedIndex:i}),false);
  }
  assert.equal(session.getState().status,'complete');
  session.leave();
});

test('Round resources abort/reset, mount listeners removed on leave, stale callback cannot affect new round',()=>{
  const {session,intervals}=harness(quizPrototype);
  const target=new EventTarget();
  session.start();
  const oldId=session.getState().sessionId;
  const oldSignal=session.getSignal();
  const oldCallback=[...intervals.values()][0];
  let releases=0,calls=0;
  session.trackCleanup(()=>releases++);
  session.listen(target,'input',()=>calls++);
  session.reset();
  assert.equal(releases,1);
  assert.equal(oldSignal.aborted,true);
  assert.notEqual(session.getState().sessionId,oldId);
  assert.equal(session.dispatch({type:'answer',index:0,sessionId:oldId}),false);
  oldCallback();
  assert.equal(session.getState().answers.length,0);
  target.dispatchEvent(new Event('input'));
  assert.equal(calls,1);
  session.leave();
  assert.equal(intervals.size,0);
  assert.equal(session.getSignal().aborted,true);
  target.dispatchEvent(new Event('input'));
  assert.equal(calls,1);
});

test('Clock excludes pause and allows reset; state view cannot mutate state',()=>{
  let time=0;
  const clock=createClock(()=>time);
  clock.resume(); time=100; clock.pause(); time=200;
  assert.equal(clock.elapsed(),100);
  clock.resume(); time=300;
  assert.equal(clock.elapsed(),200);
  clock.reset();
  assert.equal(clock.elapsed(),0);
  const {session}=harness(challengePrototype);
  session.start();
  const snapshot=session.getState();
  snapshot.cells[0]=true;
  assert.equal(session.getState().cells[0],false);
  session.leave();
});
