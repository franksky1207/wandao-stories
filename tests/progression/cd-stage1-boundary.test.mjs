import test from 'node:test';
import assert from 'node:assert/strict';
import {createExplorationActivities} from '../../src/exploration/activities.mjs';
import {FORMAL_NAMESPACE} from '../../src/player-state/repository.mjs';
import {createProgressionInitialState} from '../../src/progression/economy.mjs';
import {buildOwnedBattleSnapshot} from '../../src/progression/owned-battle.mjs';

test('formal battle preflight cannot silently use the old direct-spec isolated adapter or consume a ticket',async()=>{
 const state=createProgressionInitialState(1800000000000);
 let commands=0;
 const service={namespace:FORMAL_NAMESPACE,getSnapshot:()=>({state}),command(){commands++;throw Error('must not commit before specialization/phase 2');}};
 const activities=createExplorationActivities({service,taskDomain:{mode:'formal'}});
 try{
  await assert.rejects(()=>activities.start('off-campus'),/正式戰鬥接入/);
  await assert.rejects(()=>activities.start('task-battle'),/正式戰鬥接入/);
  assert.equal(commands,0);
  assert.equal(state.battle.cleared,0);assert.equal(state.battle.successesToday,0);
  assert.equal(state.quotas.story.points,100);
  const snapshot=buildOwnedBattleSnapshot(state);assert.equal(snapshot.specResolutionRequired,true);assert(!Object.hasOwn(snapshot.ownership,'spec'));assert(!Object.hasOwn(snapshot,'spec'));
 }finally{activities.dispose();}
});
