import test from 'node:test';
import assert from 'node:assert/strict';
import {CDV_NAMESPACE,FORMAL_NAMESPACE,AB02_NAMESPACE,isCDVNamespace} from '../../src/player-state/repository.mjs';
import {createExplorationActivities} from '../../src/exploration/activities.mjs';
test('only UUID descendants of the CDV fixture namespace receive CDV authority',()=>{
 const valid=CDV_NAMESPACE+'.session.12345678-1234-1234-1234-123456789abc';assert(isCDVNamespace(valid));assert(isCDVNamespace(CDV_NAMESPACE));
 for(const n of [FORMAL_NAMESPACE,AB02_NAMESPACE,CDV_NAMESPACE+'.session.bad',CDV_NAMESPACE+'.session.',valid+'.extra',undefined,'wandao.player.p1.test.x'])assert(!isCDVNamespace(n));
 assert.throws(()=>createExplorationActivities({service:{namespace:valid},taskDomain:{mode:'formal'}}),/namespace mismatch/);
 assert.throws(()=>createExplorationActivities({service:{namespace:FORMAL_NAMESPACE},taskDomain:{mode:'cdv'}}),/namespace mismatch/);
 assert.throws(()=>createExplorationActivities({service:{namespace:valid}}),/namespace mismatch/);
});
