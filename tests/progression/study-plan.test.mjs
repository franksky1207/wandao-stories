import test from 'node:test';
import assert from 'node:assert/strict';
import {freshPlayerState,makeLocation,AXES,validateState} from '../../src/player-state/model.mjs';
import {minimumStudy} from '../../src/progression/study-solver.mjs';
import {studyRecommendations,plannedStudyGains} from '../../src/progression/study-planner.mjs';
import {confirmStudyPlan,nextStudyBatch,startStudyPlanBatch,cancelStudyPlan,resumeStudyPlan,pauseStudyPlan,acknowledgeStudySummary,studySceneId} from '../../src/progression/study-itinerary.mjs';
import {beginActivity,finishActivity,recoverAfterReload} from '../../src/player-state/activities.mjs';
import {layouts} from '../../src/study/layouts.mjs';
const loc=(s,i)=>s.location=makeLocation('academy-'+i,100,100,'down',studySceneId(i));
test('exact high recommendation and fractional threshold; witness and cap',()=>{
 const axes=['推理','感知','精神','協調'],need=[10000,10000,10000,10000],r=minimumStudy(axes,need);
 assert.equal(r.count,10001);
 assert.equal(minimumStudy(axes,need,{budget:10000}).count,null);
 const g=plannedStudyGains(Object.entries(r.plan).map(([academyId,count])=>({academyId,count})));assert(axes.every((a,i)=>g[a]>=need[i]));
 assert.equal(minimumStudy(['推理'],[40.1]).count,14);
});
test('minimumStudy independently matches BFS for all small covering pairs',()=>{
 const vectors=(axes)=>layouts.map(l=>axes.map(a=>l.axes.indexOf(a)===0?3:l.axes.includes(a)?1:0));
 for(const axes of [['推理','感知'],['精神','策略'],['生命','操控','協調','時序']]){
  const vs=vectors(axes);
  for(let trial=0;trial<12;trial++){
   const need=axes.map((_,i)=>(trial*3+i*5)%10);
   let seen=new Set([need.join(',')]),queue=[need],n=0;
   while(!queue.some(v=>v.every(x=>x===0))){let next=[];for(const r of queue)for(const v of vs){const rr=r.map((x,i)=>Math.max(0,x-v[i])),k=rr.join(',');if(!seen.has(k)){seen.add(k);next.push(rr);}}queue=next;n++;}
   assert.equal(minimumStudy(axes,need).count,n);
  }
 }
});
test('recommendation sorts true min including over quota; draft coverage removes target; only next skill tier',()=>{
 const s=freshPlayerState(0);s.quotas.study.points=20;s.contest.q['0']=10000;
 const r=studyRecommendations(s);assert.equal(r.skills.length,80);assert.equal(r.contests.length,13);
 assert(r.skills.every((x,i)=>!i||r.skills[i-1].count<=x.count));
 const high=r.contests.find(x=>x.id==='0');assert.equal(high.count,10001);assert.equal(high.affordable,false);
 const r2=studyRecommendations(s,[{academyId:'01',count:14}]);assert(!r2.skills.some(x=>x.id==='01A-1'));assert.equal(r2.remaining,6);
 assert(r2.skills.every(x=>x.affordable===(x.count<=6)));
});
test('confirmed plan locks batches, reload pauses, resume and cancel atomically',()=>{
 const s=freshPlayerState(0);s.collections.trackedTask='old-task';const plan=confirmStudyPlan(s,{id:'p',segments:[{academyId:'01',count:12},{academyId:'02',count:3}]});
 assert.equal(s.quotas.study.points,100);assert.equal(plan.done,0);assert.equal(s.collections.actions.selected.id,'p');assert.equal(s.collections.trackedTask,null);validateState(s);
 assert.throws(()=>confirmStudyPlan(s,{id:'duplicate',segments:[{academyId:'02',count:1}]}));
 loc(s,'01');assert.equal(nextStudyBatch(s).count,10);
 startStudyPlanBatch(s,{planId:'p',activityId:'b1'},()=>0);assert.equal(s.quotas.study.points,90);validateState(s);assert.equal(s.abilities['推理'],0);
 assert.equal(recoverAfterReload(s).status,'recover-locked');finishActivity(s,'b1');
 assert.equal(s.abilities['推理'],60);assert.equal(s.collections.studyPlan.done,10);validateState(s);assert.equal(nextStudyBatch(s),null);
 assert.throws(()=>finishActivity(s,'b1'));resumeStudyPlan(s,'p');assert.equal(nextStudyBatch(s).count,2);
 startStudyPlanBatch(s,{planId:'p',activityId:'b2'},()=>.5);assert.equal(s.quotas.study.points,88);cancelStudyPlan(s,'p');
 finishActivity(s,'b2');assert.equal(s.collections.studyPlan,null);assert.equal(s.collections.studySummary.done,12);assert.equal(s.collections.studySummary.greatCount,10);assert.equal(s.collections.studySummary.gains['推理'],66);assert.equal(s.collections.studySummary.status,'cancelled');validateState(s);assert.equal(s.collections.actions.ordered.length,0);
 acknowledgeStudySummary(s,'p');assert.equal(s.collections.studySummary,null);
});
test('full multi academy final summary once, manual pause and cancellation before start',()=>{
 const s=freshPlayerState(0);
 confirmStudyPlan(s,{id:'p',segments:[{academyId:'01',count:1},{academyId:'02',count:1}]});
 pauseStudyPlan(s,'p');assert.equal(nextStudyBatch(s),null);resumeStudyPlan(s,'p');
 loc(s,'01');startStudyPlanBatch(s,{planId:'p',activityId:'b1'},()=>.5);finishActivity(s,'b1');assert.equal(nextStudyBatch(s).academyId,'02');
 loc(s,'02');startStudyPlanBatch(s,{planId:'p',activityId:'b2'},()=>.5);finishActivity(s,'b2');
 assert.equal(s.collections.studySummary.status,'completed');assert.equal(s.collections.studySummary.done,2);assert.equal(s.collections.studySummary.gains['感知'],4);assert.equal(s.location.sceneId,studySceneId('02'));
 assert.equal(s.quotas.study.points,98);assert.throws(()=>confirmStudyPlan(s,{id:'pending-summary',segments:[{academyId:'01',count:1}]}));acknowledgeStudySummary(s,'p');confirmStudyPlan(s,{id:'p2',segments:[{academyId:'01',count:1}]});cancelStudyPlan(s,'p2');assert.equal(s.quotas.study.points,98);
});
test('unqualified contest cannot consume daily opportunity and limit enforced',()=>{
 const s=freshPlayerState(0);assert.throws(()=>beginActivity(s,{id:'c',type:'contest',payload:{contestId:'0',result:{qualified:true}}}));assert.deepEqual(s.contest.used,[]);assert(!s.activityIds.c);
 assert.throws(()=>confirmStudyPlan(s,{id:'p',segments:[{academyId:'01',count:100},{academyId:'02',count:1}]}));
});
test('fractional current Q and draft guarantee are exact; real daily use excluded',()=>{
 const s=freshPlayerState(0);for(const axis of AXES)s.abilities[axis]=24;s.contest.q['0']=24.2;s.contest.used.push('1');
 const r=studyRecommendations(s),c=r.contests.find(x=>x.id==='0');assert(c);assert.deepEqual(c.needs,[1,1,1,1]);assert(!r.contests.some(x=>x.id==='1'));
 const g=plannedStudyGains(c.segments);assert(c.axes.every(a=>s.abilities[a]+g[a]>=24.2));assert.equal(c.count,minimumStudy(c.axes,c.needs).count);
 const draft=studyRecommendations(s,c.segments);assert(!draft.contests.some(x=>x.id==='0'));assert(draft.newlyMet.some(x=>x.includes('學術辯論')));
});
test('confirmed itinerary cannot bypass scene authority or directly consume reserved future quota',()=>{
 const s=freshPlayerState(0);confirmStudyPlan(s,{id:'scene-guard',segments:[{academyId:'01',count:1}]});loc(s,'02');
 assert.throws(()=>startStudyPlanBatch(s,{planId:'scene-guard',activityId:'bad-scene'}));assert.equal(s.quotas.study.points,100);
 assert.throws(()=>beginActivity(s,{id:'bad-direct',type:'study',payload:{count:1,axes:['推理','感知','時序'],results:[false]}}));assert.equal(s.quotas.study.points,100);
 loc(s,'01');startStudyPlanBatch(s,{planId:'scene-guard',activityId:'ok'},()=>.5);finishActivity(s,'ok');
 assert.equal(s.collections.studySummary.done,1);assert.throws(()=>finishActivity(s,'ok'));acknowledgeStudySummary(s,'scene-guard');assert.throws(()=>acknowledgeStudySummary(s,'scene-guard'));
});
