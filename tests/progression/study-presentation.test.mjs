import test from 'node:test';
import assert from 'node:assert/strict';
import {freshPlayerState,makeLocation,AXES,validateState} from '../../src/player-state/model.mjs';
import {confirmStudyPlan,nextStudyBatch,startStudyPlanBatch,resumeStudyPlan,studySceneId} from '../../src/progression/study-itinerary.mjs';
import {finishActivity,recoverAfterReload} from '../../src/player-state/activities.mjs';
import {createStudyPresentation,finishedStudyRolls,positiveStudyGains} from '../../src/study/presentation.mjs';
const zeros=()=>Object.fromEntries(AXES.map(a=>[a,0]));
const currentBatch=s=>{const p=s.activity.payload;return {id:s.activity.id,academy:p.academyId,gender:p.gender,axes:p.axes,results:p.results};};
const atAcademy=(s,id)=>{s.location=makeLocation('academy-'+id,100,100,'down',studySceneId(id));};
const start=(s,id,rng)=>{const next=nextStudyBatch(s);atAcademy(s,next.academyId);startStudyPlanBatch(s,{planId:'plan',activityId:id},rng);return createStudyPresentation(currentBatch(s),s);};
function gainPrefix(batch,count){const gains=zeros();for(const great of batch.results.slice(0,count))batch.axes.forEach((a,i)=>gains[a]+=(i===0?3:1)*(great?2:1));return gains;}
const add=(a,b)=>Object.fromEntries(AXES.map(axis=>[axis,a[axis]+b[axis]]));
test('one and ten locked rolls disclose gains only at 5s boundaries; positive-only, great result preserved',()=>{
 for(const count of [1,10]){
  const batch={id:'direct-'+count,academy:'01',axes:['推理','感知','時序'],results:Array.from({length:count},(_,i)=>i%2===0)};
  const p=createStudyPresentation(batch,null);
  assert.equal(p.at(0).academyNumber,1);assert.equal(p.at(0).academyTotal,count);assert.deepEqual(p.at(0).positive,[]);
  for(let i=0;i<count;i++){
   const before=p.at(i*5000+4999.999);assert.equal(before.completedBatch,i);assert.deepEqual(before.gains,gainPrefix(batch,i));
   const at=p.at((i+1)*5000);assert.equal(at.completedBatch,i+1);assert.equal(at.overallDone,i+1);assert.deepEqual(at.gains,gainPrefix(batch,i+1));assert.equal(at.last.great,batch.results[i]);assert(at.positive.every(row=>row.value>0));
   assert.equal(at.academyNumber,Math.min(i+2,count));assert.equal(at.last.academyNumber,i+1);
  }
  assert.deepEqual(p.at(1e9),p.at(count*5000));
 }
 assert.equal(finishedStudyRolls(4999,10),0);assert.equal(finishedStudyRolls(5000,10),1);assert.equal(finishedStudyRolls(9999,10),1);
});
test('14 adjacent academy rolls + >20 overall, cross-academy and noncontiguous revisit preserve only committed prefix',()=>{
 const s=freshPlayerState(0);confirmStudyPlan(s,{id:'plan',segments:[{academyId:'01',count:10},{academyId:'01',count:4},{academyId:'02',count:8},{academyId:'01',count:1}]});
 let serial=0,prior=zeros(),priorDone=0;
 const expectedLocal=[[1,14],[11,14],[1,8],[1,1]];
 for(const [local,total] of expectedLocal){
  let i=0;const p=start(s,'b'+(++serial),()=>i++%3===0?.01:.5);const b=currentBatch(s),before=structuredClone(s);
  const initial=p.at(0);assert.deepEqual([initial.academyNumber,initial.academyTotal],[local,total]);assert.deepEqual(initial.gains,prior);assert.equal(initial.overallDone,priorDone);assert.equal(initial.overallTotal,23);
  for(let n=0;n<=b.results.length;n++){const visible=p.at(n*5000);assert.deepEqual(visible.gains,add(prior,gainPrefix(b,n)));assert.equal(visible.overallDone,priorDone+n);}
  // Rendering the full preview is purely presentational, not a state write.
  assert.deepEqual(s,before);const final=p.at(b.results.length*5000);finishActivity(s,b.id);
  prior=final.gains;priorDone=final.overallDone;validateState(s);
  assert.deepEqual(s.abilities,prior);assert.deepEqual((s.collections.studyPlan??s.collections.studySummary).gains,prior);
 }
 assert.equal(priorDone,23);assert.equal(s.collections.studySummary.done,23);assert.deepEqual(s.collections.studySummary.gains,prior);assert.throws(()=>finishActivity(s,'b4'));
});
test('reload after previewed unfinished batch loses transient prefix only; replay and atomic finish do not double count',()=>{
 const s=freshPlayerState(0);confirmStudyPlan(s,{id:'plan',segments:[{academyId:'01',count:14}]});
 const first=start(s,'b1',()=>.5),firstLocked=currentBatch(s);const firstPreview=first.at(50000);finishActivity(s,'b1');assert.deepEqual(s.abilities,firstPreview.gains);
 let i=0;const next=start(s,'b2',()=>i++===0?.01:.5),secondLocked=currentBatch(s),preview=next.at(5000);
 assert.equal(preview.academyNumber,12);assert.equal(preview.overallDone,11);assert.notDeepEqual(preview.gains,s.abilities);
 const lockedBefore=structuredClone(s.activity),quota=s.quotas.study.points;
 assert.equal(recoverAfterReload(s).status,'recover-locked');
 const recovered=createStudyPresentation(currentBatch(s),s);assert.deepEqual(s.activity,lockedBefore);assert.equal(s.quotas.study.points,quota);
 assert.deepEqual(recovered.at(0).gains,firstPreview.gains);assert.equal(recovered.at(0).academyNumber,11);assert.equal(recovered.at(0).overallDone,10);assert.deepEqual(recovered.at(5000),preview);
 const final=recovered.at(20000);assert.deepEqual(final.gains,add(gainPrefix(firstLocked,10),gainPrefix(secondLocked,4)));finishActivity(s,'b2');
 assert.deepEqual(s.abilities,final.gains);assert.deepEqual(s.collections.studySummary.gains,final.gains);assert.equal(s.collections.studySummary.done,14);assert.throws(()=>finishActivity(s,'b2'));
 assert(positiveStudyGains(s.collections.studySummary.gains).every(x=>x.value>0));validateState(s);
});
