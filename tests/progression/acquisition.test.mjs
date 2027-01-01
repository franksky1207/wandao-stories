import test from 'node:test';
import assert from 'node:assert/strict';
import {ACQUISITION_TARGETS,getAcquisitionTarget,readAcquisitionStatus,acquireFromCompletion,validateProgressionState,buildBattlePlayer,canEnterOwnedBattle} from '../../src/progression/acquisition.mjs';
import {createProgressionInitialState,createCDVInitialState,deriveProductionRates,PRODUCTION_SKILL_BY_RESOURCE} from '../../src/progression/economy.mjs';
import {freshPlayerState,migrateState,SCHEMA_VERSION,RESOURCE_KEYS} from '../../src/player-state/model.mjs';
import {advanceTime,SLEEP_MS} from '../../src/player-state/time.mjs';
import {beginActivity,finishActivity,applyKill} from '../../src/player-state/activities.mjs';
import {lockContestResult,contestEligibility} from '../../src/contest/live-authority.mjs';
import {skillRequirements} from '../../src/battle/engine/catalog.mjs';
import {layouts} from '../../src/study/layouts.mjs';
import {lockStudyResult} from '../../src/progression/study-authority.mjs';
import {OFFICIAL_CONTESTS,MATERIALS} from '../../src/contest/authority.mjs';
const start=Date.parse('2027-01-01T04:59:50+08:00');
const fixture=(zero=true)=>zero?createProgressionInitialState(start):createCDVInitialState(start);
function task(s,targetId,{complete=true,accepted=true}={}){
 const taskId='task-'+targetId,points={p1:{kind:'narrative',status:'completed'},p2:{kind:'quiz',status:complete?'completed':'entered'}};
 s.tasks[taskId]={targetId,definitionRevision:'test-1',accepted,points,items:{},completed:false};
 return {taskId,targetId,completedPointIds:['p1','p2']};
}
function acquire(s,targetId){const receipt=task(s,targetId);const result=acquireFromCompletion(s,targetId,{completionReceipt:receipt});s.tasks[receipt.taskId].completed=true;s.tasks[receipt.taskId].completionReceipt=receipt;return result;}
const allAxes=(s,n)=>{for(const axis of Object.keys(s.abilities))s.abilities[axis]=n;};
test('derived target catalogue covers 480 unique IDs, 320 skill tiers and 160 item fragments',()=>{
 assert.equal(ACQUISITION_TARGETS.length,480);assert.equal(new Set(ACQUISITION_TARGETS.map(t=>t.id)).size,480);
 assert.equal(ACQUISITION_TARGETS.filter(t=>t.kind==='skill').length,320);assert.equal(ACQUISITION_TARGETS.filter(t=>t.kind==='fragment').length,160);
 for(let i=1;i<=40;i++)assert.equal(ACQUISITION_TARGETS.filter(t=>t.academyId===String(i).padStart(2,'0')).length,12);
 assert.equal(getAcquisitionTarget('02N-4').skillType,'production');assert.equal(getAcquisitionTarget('01D-1').kind,'fragment');
 assert.throws(()=>getAcquisitionTarget('01A-5'));
});
test('dual study requirements, previous tier and exact grant; incomplete or foreign completion rejected',()=>{
 const s=fixture(),dual=Object.entries(skillRequirements).find(([,a])=>a.length===2),[key,axes]=dual;
 const first=key+'-1',second=key+'-2';
 s.abilities[axes[0]]=40;assert.equal(readAcquisitionStatus(s,first).available,false);
 assert.deepEqual(readAcquisitionStatus(s,first).missing.map(x=>x.id),[axes[1]]);
 s.abilities[axes[1]]=40;assert.equal(readAcquisitionStatus(s,first).available,true);
 const incomplete=task(s,first,{complete:false});assert.throws(()=>acquireFromCompletion(s,first,{completionReceipt:incomplete}));assert.equal(s.skills[key],undefined);
 const good=task(s,first);assert.throws(()=>acquireFromCompletion(s,first,{completionReceipt:{...good,completedPointIds:['p1','p1']}}));
 assert.throws(()=>acquireFromCompletion(s,first,{completionReceipt:{...good,targetId:second}}));
 const before=structuredClone(s.abilities);acquire(s,first);assert.equal(s.skills[key],1);assert.deepEqual(s.abilities,before);
 assert.equal(readAcquisitionStatus(s,first).status,'completed');assert.throws(()=>acquireFromCompletion(s,first,{completionReceipt:good}));
 assert.equal(readAcquisitionStatus(s,second).available,false);allAxes(s,120);assert.equal(readAcquisitionStatus(s,second).available,true);acquire(s,second);
 assert.equal(s.skills[key],2);assert.equal(readAcquisitionStatus(s,key+'-4').available,false);validateProgressionState(s);
});
test('fragment order I-III free of study gates, IV requires both actual III including N, permanent effect once',()=>{
 const s=fixture();assert.equal(readAcquisitionStatus(s,'02D-1').available,true);assert.equal(readAcquisitionStatus(s,'02D-2').available,false);
 for(let i=1;i<=3;i++)acquire(s,'02D-'+i);
 assert.deepEqual(s.items,[]);assert.equal(readAcquisitionStatus(s,'02D-4').available,false);
 allAxes(s,360);
 for(let i=1;i<=3;i++)acquire(s,'02A-'+i);assert.equal(readAcquisitionStatus(s,'02D-4').available,false);
 for(let i=1;i<=3;i++)acquire(s,'02N-'+i);assert.equal(readAcquisitionStatus(s,'02D-4').available,true);
 const grant=acquire(s,'02D-4');assert.equal(grant.itemActivated,true);assert.deepEqual(s.items,['02D']);assert.equal(s.fragments['02D'],4);
 assert.throws(()=>acquire(s,'02D-4'));validateProgressionState(s);
});
test('zero state real study authority reaches a threshold, no rank before a completed D goal, actual damage only',()=>{
 const s=fixture();assert.equal(s.abilities['推理'],0);assert.equal(canEnterOwnedBattle(s),false);
 // 01A single/dual prerequisites depend on authoritative study names.
 // Cover each formal requirement with genuine study activity math: 10 + 4
 // ordinary sessions give any chosen main axis +42; actual batch debits.
 for(const axis of skillRequirements['01A']){
  const layout=layouts.find(x=>x.axes[0]===axis),scene='bg-'+layout.background.match(/(\d{2}-\d{2})\.webp$/)[1];
  s.location={...s.location,mapId:'academy-'+layout.id,sceneId:scene};
  for(const count of [10,4]){
   const id='study-'+axis+'-'+count;
   beginActivity(s,{id,type:'study',payload:lockStudyResult(s,{academyId:layout.id,count},()=>.5)});
   assert.equal(s.skills['01A'],undefined);finishActivity(s,id);
  }
 }
 assert.equal(readAcquisitionStatus(s,'01A-1').available,true);assert.equal(canEnterOwnedBattle(s),false);
 acquire(s,'01A-1');assert.equal(canEnterOwnedBattle(s),true);assert.deepEqual(buildBattlePlayer(s).skills,{'01A':1});
 const healer=fixture();allAxes(healer,40);acquire(healer,'09A-1');assert.equal(canEnterOwnedBattle(healer),false);
});
test('production derives all twelve rates; old rate first and exact quarter remainder survives learning',()=>{
 const s=fixture();assert.equal(Object.keys(PRODUCTION_SKILL_BY_RESOURCE).length,12);
 for(const k of RESOURCE_KEYS)assert.equal(s.production.rates[k],k==='gold'?100:5);
 // 90s at 5/h produces one eighth, not yet a full quarter.
 advanceTime(s,{now:start+90000,mode:'offline'});assert.equal(s.resources['岩芯鋼'],0);assert.equal(s.production.remainder['岩芯鋼'],1800000);
 allAxes(s,40);acquire(s,'05N-1');assert.equal(s.production.rates['岩芯鋼'],20);assert.equal(s.production.remainder['岩芯鋼'],1800000);
 advanceTime(s,{now:start+112500,mode:'offline'});assert.equal(s.resources['岩芯鋼'],0.25);assert.equal(s.production.remainder['岩芯鋼'],0);
 assert.equal(s.resources['隕晶砂'],0);assert.equal(s.production.rates['隕晶砂'],5);
 assert.deepEqual(deriveProductionRates({'31N':4}).gold,3200);validateProgressionState(s);
 const bad=structuredClone(s);bad.production.rates['岩芯鋼']=99;assert.throws(()=>validateProgressionState(bad));
});
test('legacy whole balances and uncredited fraction migrate to exact quarters; no loss or cross-scope change',()=>{
 const s=freshPlayerState(start);s.version=1;s.resources['定相砂']=7;s.production.remainder['定相砂']=2700000;s.resources.gold=9;s.production.remainder.gold=2200000;
 const migrated=migrateState(s);assert.equal(migrated.version,SCHEMA_VERSION);
 assert.equal(migrated.resources['定相砂'],7.75);assert.equal(migrated.production.remainder['定相砂'],0);
 assert.equal(migrated.resources.gold,9);assert.equal(migrated.production.remainder.gold,2200000);
 const illegal=structuredClone(s);illegal.resources['定相砂']=7.125;assert.throws(()=>migrateState(illegal));
 const valid=fixture();valid.resources['定相砂']=3.75;validateProgressionState(valid);valid.resources['定相砂']=3.125;assert.throws(()=>validateProgressionState(valid));
});
test('independent story/study quotas, 12h production and exact 72h sleep, with progression state',()=>{
 const s=fixture();s.quotas.story.points=10;s.quotas.study.points=20;advanceTime(s,{now:start+13*3600000,mode:'offline'});
 assert.equal(s.resources['岩芯鋼'],60);assert.equal(s.resources.gold,1200);assert.equal(s.quotas.story.points,88);assert.equal(s.quotas.study.points,98);
 const before=structuredClone([s.resources,s.quotas,s.contest.q]);advanceTime(s,{now:s.time.wallMs+SLEEP_MS,mode:'offline'});assert.deepEqual([s.resources,s.quotas,s.contest.q],before);assert.ok(s.time.sleepNotice);
});
test('C competition formula, all 13 actual tickets/material classes, final reward once and cross-day growth',()=>{
 const s=fixture(false);allAxes(s,100);const event=OFFICIAL_CONTESTS[0],key=String(event.id),locked=lockContestResult(s,key,()=>.5);
 assert.equal(locked.qualified,true);assert.equal(locked.place,5);assert.equal(locked.calibratedQ,100/1.03-5);
 beginActivity(s,{id:'contest-cross',type:'contest',payload:{contestId:key,result:locked}});
 advanceTime(s,{now:start+15000,mode:'offline'});assert.equal(s.contest.q[key],29);assert.deepEqual(s.contest.used,[]);
 finishActivity(s,'contest-cross');assert.equal(s.contest.q[key],locked.calibratedQ+5);assert.equal(s.resources.gold,25600);assert.throws(()=>finishActivity(s,'contest-cross'));
 for(const e of OFFICIAL_CONTESTS){
  const id=String(e.id),model=lockContestResult(s,id,()=>.5);
  assert.equal(contestEligibility(s,id).used,false);
  assert.deepEqual(Object.keys(model.rewards).sort(),['gold',...MATERIALS[e.material]].sort());
  beginActivity(s,{id:'day-'+id,type:'contest',payload:{contestId:id,result:model}});finishActivity(s,'day-'+id);
  assert.equal(contestEligibility(s,id).used,true);
 }
 assert.equal(s.contest.used.length,13);validateProgressionState(s);
});
test('same authoritative kill can simultaneously finish two acquired targets at one point, no negative story charge',()=>{
 const s=fixture(false);s.quotas.story.points=1;
 const a='01D-1',b='02D-1';
 for(const [targetId,taskId] of [[a,'a'],[b,'b']])s.tasks[taskId]={targetId,accepted:true,completed:false,points:{kill:{kind:'battle',status:'entered',sceneId:'same-scene',enemyId:'enemy-01',target:1,kills:0}}};
 beginActivity(s,{id:'battle',type:'task-battle',payload:{taskId:'a',taskPointId:'kill'}});
 const result=applyKill(s,{sceneId:'same-scene',enemyId:'enemy-01'});assert.equal(result.completed.length,2);assert.equal(s.quotas.story.points,0);
 for(const [targetId,taskId] of [[a,'a'],[b,'b']]){
  const receipt={taskId,targetId,completedPointIds:['kill']};acquireFromCompletion(s,targetId,{completionReceipt:receipt});s.tasks[taskId].completed=true;
 }
 finishActivity(s,'battle',{success:true});assert.equal(s.fragments['01D'],1);assert.equal(s.fragments['02D'],1);assert.equal(s.quotas.story.points,0);validateProgressionState(s);
});
