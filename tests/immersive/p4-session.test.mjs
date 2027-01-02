import test from 'node:test';
import assert from 'node:assert/strict';
import {createTestInitialState,authoritativeScenarios,PERSISTENT_TEST_NAMESPACE} from '../../src/immersive/test-session.mjs';
import {isCDVNamespace,FORMAL_NAMESPACE,CDV_NAMESPACE} from '../../src/player-state/repository.mjs';
import {getScene,assertWorldLocation} from '../../src/exploration/world.mjs';
import {categories,catalogueGroups,scenarios,existingRouteIds,routeAliases,roleVariants,artTabs,parseRoute,initialRoute} from '../../web/development-center/scenarios.mjs';
import {artStudioTabs} from '../../web/development-center/art-studio.mjs';
test('all old test links retain their purpose and no general integrated trial',()=>{
 const routeIds=scenarios.map(x=>x.id),visibleIds=catalogueGroups.flatMap(x=>x.links.map(([id])=>id));
 assert.equal(routeIds.length,11);assert.equal(new Set(routeIds).size,routeIds.length);assert.equal(new Set(visibleIds).size,visibleIds.length);assert.deepEqual([...visibleIds].sort(),[...routeIds].sort());
 assert.equal(new Set(categories.map(x=>x.id)).size,categories.length);assert.equal(new Set(catalogueGroups.map(x=>x.id)).size,catalogueGroups.length);
 for(const group of catalogueGroups){assert(categories.some(x=>x.id===group.group));assert.equal(group.links.length,1);for(const [id] of group.links)assert.equal(scenarios.find(x=>x.id===id).group,group.group);}
 for(const id of existingRouteIds)assert(['home',...routeIds].includes(initialRoute('#'+id)),id);
 for(const [alias,target] of Object.entries(routeAliases)){assert(!routeIds.includes(alias),alias);assert(routeIds.includes(target.id),alias);assert.equal(parseRoute('#'+alias).id,target.id);assert.equal(parseRoute('#'+alias).variant,target.variant);}
 for(const route of routeIds)assert.equal(initialRoute('#'+route),route);
 assert.equal(initialRoute('#unrecognized-route'),'home');
 assert.equal(initialRoute('#role?scenario=unrecognized'),'role');
 assert.deepEqual([...artTabs].sort(),artStudioTabs.map(x=>x.id).sort());
 assert.deepEqual(roleVariants.map(x=>x.id),['role','progression','task-battle','workshop']);
 assert.equal(parseRoute('#visual-prototype').variant,'effects');assert(!artTabs.includes('visual-prototype'));
 assert.equal(initialRoute('#foundation'),'home');assert.equal(initialRoute('#story'),'home');
 assert.equal(scenarios.filter(x=>x.persistent).length,1);assert.deepEqual(scenarios.filter(x=>x.kind==='page').map(x=>x.id),['audio']);
});
test('test snapshot legal world and data; full fresh session each time',()=>{
 for(const id of authoritativeScenarios){const a=createTestInitialState(id,{},1000000000),b=createTestInitialState(id,{},1000000000);assert.deepEqual(a,b);assert.notEqual(a,b);assert.equal(a.activity,null);assertWorldLocation(a.location);assert.equal(a.settings.progressionFixture,'cdv-v1');assert.equal(Object.keys(a.activityIds).length,0);assert.equal(PERSISTENT_TEST_NAMESPACE===FORMAL_NAMESPACE,false);}
 assert(isCDVNamespace(PERSISTENT_TEST_NAMESPACE));assert.notEqual(PERSISTENT_TEST_NAMESPACE,CDV_NAMESPACE);
});
test('all 40 study initial locations equal real legal scene doorway with designated study background',()=>{
 for(let i=1;i<=40;i++){const mapId='academy-'+String(i).padStart(2,'0');const s=createTestInitialState('study',{mapId,ability:120,study:5,studySeconds:1,story:30,storySeconds:123,gold:300,materials:2.25});assert(getScene(s.location).isStudyBackground);assert.equal(s.abilities['推理'],120);assert.deepEqual(s.quotas.study,{points:5,remainingMs:1000});assert.deepEqual(s.quotas.story,{points:30,remainingMs:123000});assert.equal(s.resources.gold,300);assert.equal(s.resources['岩芯鋼'],2.25);}
});
test('malformed scenario values rejected by existing world and progression contracts',()=>{
 for(const options of [{study:-1},{story:101},{story:3,storySeconds:0},{ability:3.5},{gold:-1},{materials:0.1},{mapId:'forged'}])assert.throws(()=>createTestInitialState('study',options));
 assert.throws(()=>createTestInitialState('role',{ability:39}));assert.throws(()=>createTestInitialState('contest',{contestQ:23}));
 const s=createTestInitialState('role');assert.equal(s.skills['01A'],1);assert.equal(s.tasks['cdv-task-01A-1'].completed,true);assert.equal(s.tasks['cdv-task-01A-1'].completionReceipt.targetId,'01A-1');
});

test('workshop uses only lawful pre-existing qualifications, no equipment or forced rewards at test start',()=>{
 const s=createTestInitialState('workshop',{},1700000000000);
 assert.equal(s.location.sceneId,'city-hall-workshop');
 assert.equal(s.settings.progressionFixture,'cdv-v1');
 assert.deepEqual(s.skills,{'01A':1,'20N':1,'21N':1,'23N':1,'27N':1});
 assert.equal(Object.keys(s.tasks).length,5);
 assert(Object.values(s.tasks).every(t=>t.completed&&t.completionReceipt));
 assert.deepEqual(s.gear.inventory,{});assert.equal(s.gear.pending,null);assert.equal(s.activity,null);
 assert.equal(s.resources.gold,300000);
 assert.equal(s.resources['岩芯鋼'],1600);
 assert.throws(()=>createTestInitialState('workshop',{ability:39}));
 assert.deepEqual(parseRoute('#role?scenario=workshop'),{id:'role',variant:'workshop'});
});

test('advanced workshop scenario has legitimate prerequisites, isolated preexisting receipts and no injected equipment',()=>{
 const s=createTestInitialState('workshop',{workshopLoadout:'advanced',ability:1080,materials:25600},1700000000000);
 for(const id of ['20N','21N','23N','27N'])assert.equal(s.skills[id],4);
 for(const id of ['20A','21A','23A','27A'])assert.equal(s.skills[id],3);
 assert.deepEqual(s.items,['20D','21D','23D','27D']);
 for(const id of s.items)assert.equal(s.fragments[id],4);
 assert.equal(Object.keys(s.tasks).length,45);
 assert(Object.values(s.tasks).every(t=>t.completed&&t.completionReceipt));
 assert.deepEqual(s.gear.inventory,{});assert.equal(s.gear.pending,null);
 assert.throws(()=>createTestInitialState('workshop',{workshopLoadout:'advanced',ability:1079}));
 assert.throws(()=>createTestInitialState('workshop',{workshopLoadout:'unknown'}));
});
