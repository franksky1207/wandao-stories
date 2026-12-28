import test from 'node:test';
import assert from 'node:assert/strict';
import {listFixtures,getFixture,evaluatePipe,rotatePipe} from '../../src/interaction/challenge/batch1-grid.mjs';
import {LANE_FIXTURES,BRICK_FIXTURES,BREAKER,laneChoose,laneStep,laneInputReason,laneFeedback,brickFeedback,createLaneState,createBrickState,brickStep} from '../../src/interaction/challenge/batch1-realtime.mjs';
import {legacyPlayerGuides,quizPlayerGuides} from '../../src/interaction/shared/player-guides.mjs';
import {witnessFor} from '../../tools/interaction/grid-witness.mjs';
const run=(s,n)=>{for(let i=0;i<n;i++)laneStep(s);};

test('every legacy challenge theme has objective, rules, failure and non-answer help; quiz lacks hints',()=>{
  const keys=[...listFixtures(),...Object.entries(LANE_FIXTURES).map(([k,f])=>k+':'+f.academyId),...Object.entries(BRICK_FIXTURES).map(([k,f])=>k+':'+f.academyId)];
  assert.equal(keys.length,12);
  for(const k of keys)for(const f of ['goal','controls','success','failure','hint'])assert.ok(legacyPlayerGuides[k][f],k+' '+f);
  for(const q of Object.values(quizPlayerGuides))assert.equal(q.hint,undefined);
});
test('every pipe sink diagnostic follows live graph, and terminal type and coordinates are preserved',()=>{
  for(const key of listFixtures().filter(k=>k.startsWith('C05'))){
    const f=getFixture(key);let ts=f.tiles;
    const a=evaluatePipe(f,ts);
    assert.equal(a.sinks.filter(t=>t.correct).length,a.reached);
    assert.deepEqual(a.sinks.map(t=>t.index),f.terminals.filter(t=>t.kind==='sink').map(t=>t.index));
    for(const i of witnessFor(key))ts=rotatePipe(ts,i);
    const b=evaluatePipe(f,ts);assert(b.success);assert.equal(b.sinks.every(t=>t.correct),true);assert.equal(b.leaks.length,0);
  }
});
test('lane feedback distinguishes no input, late move and duplicate or too-distant input',()=>{
  const f=LANE_FIXTURES['C08-1'];
  let s=createLaneState(f);run(s,480);assert.equal(s.outcome,'failure');assert.match(laneFeedback(s),/第 2 輪撞到中線.*沒有選新路/);
  s=createLaneState(f);run(s,479);laneChoose(s,0);laneStep(s);assert.equal(s.outcome,'failure');assert.match(laneFeedback(s),/車還在轉線/);
  s=createLaneState(f);laneChoose(s,0);assert.match(laneInputReason(s,2),/已經選定/);run(s,240);assert.match(laneInputReason(s,2),/不能直接跨/);assert.equal(s.accepted,false);
  assert.equal(laneChoose(s,1),true);
});
test('safe terminal with insufficient quota explains only actual deficits, not path',()=>{
  const s=createLaneState(LANE_FIXTURES['C08-2']);
  for(const target of [1,1,2,2,1,1,2]){assert(laneChoose(s,target));run(s,240);}
  assert.equal(s.outcome,'failure');assert.equal(s.lastEvent.collision,null);
  assert.match(laneFeedback(s),/安全抵達終點.*△ 少 2 枚/);
  assert.doesNotMatch(laneFeedback(s),/撞到/);
});
test('real miss feedback uses actual fall point and remaining ball and brick counts',()=>{
  for(const f of Object.values(BRICK_FIXTURES)){
    const s=createBrickState(f);
    for(let i=0;i<4;i++){
      s.waiting=false;s.ball={x:15,y:BREAKER.height+BREAKER.r-1,vx:0,vy:BREAKER.speed};brickStep(s);
      assert.match(brickFeedback(s),/底板沒有接到球.*左側/);
      if(i<3)assert.match(brickFeedback(s),new RegExp('還剩 '+(3-i)+' 球'));
      else{assert.equal(s.outcome,'failure');assert.match(brickFeedback(s),new RegExp('四球已用完，還有 '+f.bricks.length+' 塊磚'));}
    }
  }
});
