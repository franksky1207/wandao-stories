import test from 'node:test';
import assert from 'node:assert/strict';
import {createExplorationActivities} from '../../src/exploration/activities.mjs';
import {FORMAL_NAMESPACE} from '../../src/player-state/repository.mjs';
import {createProgressionInitialState} from '../../src/progression/economy.mjs';
import {createTaskDomain} from '../../src/tasks/domain.mjs';
import {buildOwnedBattleSnapshot} from '../../src/progression/owned-battle.mjs';

test('formal battle entry cannot silently use the old isolated adapter or consume a ticket without owned damage',async()=>{
 const state=createProgressionInitialState(1800000000000);
 let commands=0;
 const service={namespace:FORMAL_NAMESPACE,getSnapshot:()=>({state}),async command(_name,_data,mutate){commands++;const draft=structuredClone(state);mutate(draft);throw Error('must not commit invalid entry');}};
 const activities=createExplorationActivities({service,taskDomain:createTaskDomain()});
 try{
  await assert.rejects(()=>activities.start('off-campus'),/具傷害能力/);
  await assert.rejects(()=>activities.start('task-battle',{taskId:'cdv-task-01D-1',pointId:'battle'}),/task content not connected/);
  assert.equal(commands,2);
  assert.equal(state.battle.cleared,0);assert.equal(state.battle.successesToday,0);
  assert.equal(state.quotas.story.points,100);
  const snapshot=buildOwnedBattleSnapshot(state);assert.equal(snapshot.entryEligible,false);assert.equal(snapshot.ownership.spec,'直擊');assert(!Object.hasOwn(snapshot,'specResolutionRequired'));
 }finally{activities.dispose();}
});
