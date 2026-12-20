import assert from 'node:assert/strict';
import test from 'node:test';
import {validate} from './verify.mjs';
import {measure} from './metrics.mjs';
const school=n=>`A${n}`;
const routes=[],rows=[];
const playOrder=[[3,5,7,5,4,3,3],[3,4,4,4,5,6,4]].map(q=>q.flatMap((n,k)=>Array(n).fill(k)));
const used=Array.from({length:40},()=>[0,0]);
for(let home=0;home<40;home++)for(let j=0;j<3;j++){
  const storyId=`S${home}-${j}`, academy=school(home),abilityId=`B${home}-${j}`;
  const visits=Array.from({length:40},(_,i)=>school((home+i)%40));
  routes.push({storyId,academy,abilityId,visits});
  visits.forEach((visit,i)=>{
    const type=i===39?0:i===36?3:i%4;
    const play=type===1||type===2?playOrder[type-1][used[(home+i)%40][type-1]++]:null;
    rows.push({storyId,academy,abilityId,stage:i+1,visit,type,play,opening:i===0,ending:i===39});
  });
}
const basis={fixture:true}, doc={basis,rows},source={basis,routes};
test('exact quotas and source accept valid fixture and reject mutations',async()=>{
  assert.equal((await validate(doc,source)).stages,4800);
  for(const [mutate,error] of [
    [d=>d.basis.fixture=false,/basis/],
    [d=>d.rows[1].visit=school(2),/ordered visit/],
    [d=>d.rows[1].opening=true,/opening/],
    [d=>{d.rows[0].type=3;},/boundary/],
    [d=>d.rows[1].play=6,/play quotas/],
    [d=>d.rows[1].play=null,/invalid primary/],
    [d=>{d.rows[1].type=2;},/story type quotas/],
    [d=>{d.rows[5]={...d.rows[1]};},/duplicate stage/],
    [d=>d.rows[0].abilityId='guess',/ability ID/],
    [d=>d.rows.pop(),/row count/],
  ]) {
    const copy=structuredClone(doc);mutate(copy);
    await assert.rejects(()=>validate(copy,source),error);
  }
});
test('metrics count complete windows and distinguish visits within each route',()=>{
  const report=measure(doc);
  const s=report.summary;
  for(const n of [5,10]) for(const b of s.windowDistributions[n].type)
    assert.equal(Object.values(b).reduce((a,v)=>a+v,0),120*(41-n));
  assert.equal(s.storyPlacement.byStage[0],120);
  assert.equal(s.storyPlacement.byStage[39],120);
  assert.equal(s.pairPatterns.all.pairs,7140);
  assert.equal(s.pairPatterns.sameAcademy.pairs,120);
  assert.equal(s.periodicity[4].comparisons,120*34);
  assert(s.periodicity[4].typeRate>0.9);
  assert.equal(Object.keys(report.perStory).length,120);
});
test('combined difficulty windows and thirds have complete distributions',()=>{
  const {summary:s,perStory}=measure(doc);
  for(const n of [5,10]){
    for(const feature of ['challengeOrQuizCount','challengeOrQuizRun'])
      assert.equal(Object.values(s.windowDistributions[n][feature]).reduce((a,v)=>a+v,0),120*(41-n));
    assert(s.worstWindows[n].challengeOrQuizRun[0].challengeOrQuizRun<=s.worstWindows[n].challengeOrQuizCount[0].challengeOrQuizCount);
  }
  assert.equal(s.sameTypeTransitions.total,120*39);
  assert.equal(s.sameTypeTransitions.interiorTotal,120*37);
  const p=Object.values(perStory)[0];
  assert.deepEqual(p.thirds.map(xs=>xs.reduce((a,v)=>a+v,0)),[13,14,13]);
});
