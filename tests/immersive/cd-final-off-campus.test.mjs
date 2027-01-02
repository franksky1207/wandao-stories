// Verify the already published isolated initial configuration still feeds
// the owned build adapter after removing the old fixture battle bypass.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createTestInitialState} from '../../src/immersive/test-session.mjs';
import {buildOwnedBattleSnapshot} from '../../src/progression/owned-battle.mjs';
import {buildFormalEncounter,formalParams} from '../../src/battle/engine/formal-stages.mjs';
import {simulateBattle} from '../../src/battle/engine/model.mjs';
test('existing off-campus initial player uses owned skills and wins the authentic first stage',()=>{
 const state=createTestInitialState('off-campus',{},1700000000000),owned=buildOwnedBattleSnapshot(state);
 assert(owned.entryEligible);assert.equal(owned.ownership.spec,'直擊');
 assert.deepEqual(owned.ownership.equipment,[]);
 assert.equal(Object.keys(owned.ownership.skills).length,10);
 for(const seed of [1,2,3]){const r=simulateBattle({player:owned.ownership,encounter:buildFormalEncounter(1),params:formalParams,seed});
 assert.equal(r.outcome,'win');assert.equal(r.counts.killed,220);
 console.log(JSON.stringify({seed,outcome:r.outcome,killed:r.counts.killed,time:r.time,hp:r.playerHp}));}
});
