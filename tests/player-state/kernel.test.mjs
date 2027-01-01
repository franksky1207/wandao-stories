import test from 'node:test';
import assert from 'node:assert/strict';
import {freshPlayerState,validateState,makeLocation,QUOTA_MS} from '../../src/player-state/model.mjs';
import {advanceTime,acknowledgeSleep,SLEEP_MS,OFFLINE_PRODUCTION_MS} from '../../src/player-state/time.mjs';
import {beginActivity,finishActivity,interruptActivity,applyKill,movePlayer,recoverAfterReload,canAct,OFF_CAMPUS_SPEEDS} from '../../src/player-state/activities.mjs';
const at=Date.parse('2027-01-01T04:59:59.999+08:00');
const setup=()=>{const s=freshPlayerState(at);s.production.rates.gold=100;s.production.rates['岩芯鋼']=5;return s;};
const tick=(s,delta,mode='offline',mono=null)=>advanceTime(s,{now:s.time.wallMs+delta,mode,monotonicElapsedMs:mono});
test('official map ID and initial state; two independent capped quota clocks',()=>{
 const s=setup();assert.deepEqual(s.location,makeLocation('radial',768,490));validateState(s);
 s.quotas.story.points=98;s.quotas.story.remainingMs=1;s.quotas.study.points=98;s.quotas.study.remainingMs=1000;
 tick(s,1);assert.equal(s.quotas.story.points,99);assert.equal(s.quotas.study.points,98);
 tick(s,QUOTA_MS);assert.equal(s.quotas.story.points,100);assert.equal(s.quotas.story.remainingMs,QUOTA_MS);assert.equal(s.quotas.study.points,99);
 tick(s,QUOTA_MS*10);assert.equal(s.quotas.story.remainingMs,QUOTA_MS);assert.equal(s.quotas.study.points,100);
});
test('Taiwan 05:00 boundary + fixed UTC+8 irrespective timezone',()=>{
 const s=setup();s.contest.used=['0'];s.battle.successesToday=10;
 assert.equal(tick(s,0).resets,0);assert.equal(tick(s,1).resets,1);assert.deepEqual(s.contest.used,[]);assert.equal(s.contest.q['0'],29);assert.equal(s.battle.successesToday,0);
 assert.equal(tick(s,0).resets,0);assert.equal(tick(s,86400000*2).resets,2);assert.equal(s.contest.q['12'],39);
});
test('12h production cap vs 72h inclusive sleep',()=>{
 for(const delta of [OFFLINE_PRODUCTION_MS-1,OFFLINE_PRODUCTION_MS,OFFLINE_PRODUCTION_MS+1,SLEEP_MS-1]){
  const s=setup();s.quotas.story.points=0;const r=tick(s,delta);assert.equal(r.kind,'normal');assert.equal(r.productionMs,Math.min(delta,OFFLINE_PRODUCTION_MS));assert.equal(s.resources.gold,Math.floor(Math.min(delta,OFFLINE_PRODUCTION_MS)*100/3600000));
 }
 for(const delta of [SLEEP_MS,SLEEP_MS+1]){
  const s=setup();tick(s,3600000);s.resources.gold=0;s.quotas.story={points:40,remainingMs:1};s.contest.used=['0'];s.battle.successesToday=10;
  beginActivity(s,{id:'study-lock',type:'study',payload:{count:1,axes:['推理','感知','操控'],results:[true]}});
  const locked=structuredClone(s.activity);const r=tick(s,delta);assert.equal(r.kind,'sleep');assert.equal(s.quotas.story.points,40);assert.equal(s.resources.gold,0);assert.equal(s.contest.q['0'],29);assert.deepEqual(s.contest.used,['0']);assert.equal(s.battle.successesToday,10);assert.deepEqual(s.activity,locked);assert.equal(canAct(s),false);
  assert.throws(()=>finishActivity(s,'study-lock'));const q=s.quotas.story.points;tick(s,7200000);assert.equal(s.quotas.story.points,q);assert.equal(s.resources.gold,0);acknowledgeSleep(s);tick(s,1);assert.equal(s.quotas.story.points,41);assert.deepEqual(s.contest.used,['0']);finishActivity(s,'study-lock');assert.equal(s.abilities['推理'],6);
 }
});
test('exact partial production, repeated observations, backward, jump, corrected monotonic',()=>{
 const s=setup();s.quotas.story.points=0;tick(s,3600000);assert.equal(s.resources.gold,100);assert.equal(s.resources['岩芯鋼'],5);const old=s.quotas.story.points;
 assert.equal(tick(s,0).creditedMs,0);assert.equal(tick(s,-3600000).kind,'anomaly');
 assert.equal(tick(s,3600000).creditedMs,0);assert.equal(s.quotas.story.points,old);assert.equal(s.resources.gold,100);
 assert.equal(tick(s,86400000,'active',0).kind,'anomaly');assert.equal(s.resources.gold,100);
 assert.equal(tick(s,-86400000).kind,'anomaly');assert.equal(tick(s,3600000,'active',3600000).creditedMs,3600000);assert.equal(s.resources.gold,200);
 // One hour accumulated in fragments is exact; no repeated truncation.
 const p=setup();for(let i=0;i<3600;i++)tick(p,1000,'active',1000);assert.equal(p.resources.gold,100);assert.equal(p.resources['岩芯鋼'],5);
});
test('calendar corrections do not reset twice or permanently block earlier valid dates',()=>{
 const s=setup();tick(s,1);const q=s.contest.q['0'];tick(s,-1);assert.equal(tick(s,1).resets,0);assert.equal(s.contest.q['0'],q);
 tick(s,365*86400000,'active',0);tick(s,86400000,'active',86400000);const future=s.contest.q['0'];tick(s,-366*86400000);
 assert.equal(tick(s,86400000).resets,1);assert.equal(s.contest.q['0'],future+5);
});
test('study lock, idempotent finish and reload guards',()=>{
 const s=setup();const req={id:'study',type:'study',payload:{count:2,axes:['推理','感知','操控'],results:[true,false]}};
 beginActivity(s,req);assert.equal(s.quotas.study.points,98);assert.throws(()=>movePlayer(s,makeLocation()));assert.equal(recoverAfterReload(s).status,'recover-locked');assert.equal(s.abilities['推理'],0);
 finishActivity(s,'study');assert.equal(s.abilities['推理'],9);assert.equal(s.abilities['感知'],3);assert.throws(()=>finishActivity(s,'study'));assert.throws(()=>beginActivity(s,req));
});
test('contest locked once, cross-day natural growth retained',()=>{
 const s=setup();beginActivity(s,{id:'contest',type:'contest',payload:{contestId:'0',result:{qualified:true,calibratedQ:50,rewards:{gold:3200}}}});
 assert.deepEqual(s.contest.used,['0']);tick(s,1);assert.equal(s.contest.q['0'],29);finishActivity(s,'contest');assert.equal(s.contest.q['0'],55);assert.deepEqual(s.contest.used,[]);assert.equal(s.resources.gold,3200);
});
test('off-campus victory only consumes, cross-day attribution, speed 1, unfinished discard',()=>{
 const s=setup();assert.deepEqual(OFF_CAMPUS_SPEEDS,[1]);assert.throws(()=>beginActivity(s,{id:'bad',type:'off-campus',payload:{stage:1,speed:2}}));
 beginActivity(s,{id:'b1',type:'off-campus',payload:{stage:1,speed:1}});finishActivity(s,'b1',{success:false});assert.equal(s.battle.successesToday,0);assert.equal(s.battle.cleared,0);
 beginActivity(s,{id:'b2',type:'off-campus',payload:{stage:1,speed:1}});tick(s,1);finishActivity(s,'b2',{success:true});assert.equal(s.battle.successesToday,0);assert.equal(s.battle.cleared,1);
 beginActivity(s,{id:'b3',type:'off-campus',payload:{stage:2,speed:1}});recoverAfterReload(s);assert.equal(s.activity,null);assert.equal(s.battle.cleared,1);
});
test('quiz reset, 6/10 success, 0 quota prevents begin',()=>{
 const s=setup();s.tasks.t={points:{q:{kind:'quiz',status:'available'}}};s.quotas.story.points=1;
 const req={type:'task-quiz',payload:{taskId:'t',taskPointId:'q'}};
 beginActivity(s,{id:'q1',...req});assert.deepEqual(interruptActivity(s,'q1'),{status:'discarded',redraw:true});assert.equal(s.quotas.story.points,1);
 beginActivity(s,{id:'q2',...req});assert.throws(()=>finishActivity(s,'q2',{success:true,correct:5}));finishActivity(s,'q2',{success:false,correct:5});assert.equal(s.quotas.story.points,1);
 beginActivity(s,{id:'q3',...req});finishActivity(s,'q3',{success:true,correct:6});assert.equal(s.quotas.story.points,0);assert.equal(s.tasks.t.points.q.status,'completed');assert.throws(()=>beginActivity(s,{id:'q4',...req}));
});
test('same-scene synchronized kills across entered points and other foe types, saturates quota',()=>{
 const s=setup();const p=(sceneId,enemyId,status='entered')=>({kind:'battle',status,sceneId,enemyId,kills:0,target:1});
 s.tasks.a={points:{a:p('s','e')}};s.tasks.b={points:{a:p('s','e')}};s.tasks.c={points:{c:p('s','f')}};s.tasks.d={points:{d:p('s','e','available'),e:p('different','e')}};
 s.quotas.story.points=1;beginActivity(s,{id:'kill',type:'task-battle',payload:{taskId:'a',taskPointId:'a'}});
 const r=applyKill(s,{sceneId:'s',enemyId:'e'});assert.equal(r.completed.length,2);assert.equal(r.remaining,0);
 assert.equal(s.tasks.d.points.d.kills,0);assert.equal(s.tasks.d.points.e.kills,0);
 const second=applyKill(s,{sceneId:'s',enemyId:'f'});assert.equal(second.completed.length,1);assert.equal(s.quotas.story.points,0);
 finishActivity(s,'kill',{success:true});assert.equal(s.quotas.story.points,0);validateState(s);
});
