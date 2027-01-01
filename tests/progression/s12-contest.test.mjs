import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgressionInitialState} from '../../src/progression/economy.mjs';
import {beginActivity,finishActivity} from '../../src/player-state/activities.mjs';
import {contestEligibility,lockContestResult} from '../../src/contest/live-authority.mjs';
import {OFFICIAL_CONTESTS} from '../../src/contest/authority.mjs';

test('S12 all 13 contest doors reject any deficient required axis, preserving state and daily eligibility',()=>{
 for(const event of OFFICIAL_CONTESTS){
  const id=String(event.id),s=createProgressionInitialState(Date.parse('2027-01-01T09:00:00+08:00'));
  for(const axis of Object.keys(s.abilities))s.abilities[axis]=100;
  s.abilities[event.axes[2]]=23;
  const before=structuredClone(s);
  assert.equal(contestEligibility(s,id).qualified,false);
  assert.equal(contestEligibility(s,id).missing[0].axis,event.axes[2]);
  assert.throws(()=>lockContestResult(s,id,()=>.5),/requirements not met/);
  // Deliberately forged positive locked result cannot bypass formal authority.
  assert.throws(()=>beginActivity(s,{id:'forged-'+id,type:'contest',payload:{contestId:id,result:{qualified:true,calibratedQ:100,rewards:{gold:3200}}}}),/requirements not met/);
  assert.deepEqual(s,before);
  s.abilities[event.axes[2]]=24;
  const result=lockContestResult(s,id,()=>.5);
  beginActivity(s,{id:'allowed-'+id,type:'contest',payload:{contestId:id,result}});
  assert.deepEqual(s.contest.used,[id]);assert.equal(s.activity.payload.result.qualified,true);
  finishActivity(s,'allowed-'+id);
  assert.throws(()=>lockContestResult(s,id,()=>.5),/already used/);
 }
});

import {offCampusOffer} from '../../src/exploration/activity-view.mjs';
import {advanceTime} from '../../src/player-state/time.mjs';
test('S12 actual daily reset changes result CTA from cap to next uncleared stage',()=>{
 const now=Date.parse('2027-01-01T04:59:59+08:00'),s=createProgressionInitialState(now);
 s.battle.cleared=10;s.battle.successesToday=10;
 assert.deepEqual(offCampusOffer(s),{available:false,stage:11,remaining:0,text:'今日已突破10關，05:00重置後開放下一關。'});
 advanceTime(s,{now:now+1000,mode:'offline'});
 assert.equal(offCampusOffer(s).available,true);assert.equal(offCampusOffer(s).stage,11);assert.equal(offCampusOffer(s).remaining,10);
 beginActivity(s,{id:'stage11',type:'off-campus',payload:{stage:11,speed:1}});finishActivity(s,'stage11',{success:false});
 assert.equal(offCampusOffer(s).stage,11);assert.equal(offCampusOffer(s).remaining,10);
 beginActivity(s,{id:'stage11-retry',type:'off-campus',payload:{stage:11,speed:1}});finishActivity(s,'stage11-retry',{success:true});
 assert.equal(offCampusOffer(s).stage,12);assert.equal(offCampusOffer(s).remaining,9);
 s.battle.cleared=200;assert.equal(offCampusOffer(s).available,false);
});
