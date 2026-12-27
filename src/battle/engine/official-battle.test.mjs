import test from 'node:test';import assert from 'node:assert/strict';
import {createOfficialBattle,createDebugBattle} from './official-battle.mjs';
import {createMemoryProgressStore,getLegalProfiles} from './battle-gate.mjs';
test('real core official bound entry, terminal authoritative result and atomic contract; debug remains isolated',async()=>{
 const player=getLegalProfiles().find(p=>p.id==='direct').player,progress=player.progress;delete player.progress;
 const store=createMemoryProgressStore(),provider={readBattleOwnership:async()=>({week:5,storyFirstClearCount:100,freeActivity:true,player,progress})};
 const official=await createOfficialBattle({stage:1,ownershipProvider:provider,progressStore:store});
 await official.advanceTo(120);const r=official.result();
 assert.equal(r.stage,1);assert.ok(['win','loss','timeout'].includes(r.outcome));
 if(r.win)assert.deepEqual(await store.read(),{firstClearWeeks:[5]});else assert.deepEqual(await store.read(),{firstClearWeeks:[]});
 const before=await store.read();
 const debug=createDebugBattle({stage:1,profileId:'starter',seed:42});debug.advanceTo(120);assert.ok(debug.result());
 assert.deepEqual(await store.read(),before);assert.throws(()=>createOfficialBattle({stage:1,ownershipProvider:provider,progressStore:store,engineFactory:()=>{}}));
 console.log('real gate sample',JSON.stringify({outcome:r.outcome,time:r.time,settlement:r.progressSettlement.status,debug:debug.result().outcome}));
});
test('real same core receives explicit enemy customization; official and unmarked paths reject it',async()=>{
 const {prepareDebugBattle}=await import('./battle-gate.mjs');const {createBattleSession}=await import('./model.mjs');
 const opt={stage:1,profileId:'starter',seed:42,observation:'debug',enemyConfig:{enabled:true,enemyId:'battle-enemy-40',overrides:[{enemyId:'battle-enemy-40',skills:['07A-IV'],items:['07D']}]}};
 const args=prepareDebugBattle(opt),s=createDebugBattle(opt);s.advanceTo(120);const r=s.result();
 assert.ok(r.trace.some(e=>e.type==='root'&&e.ownerId!=='player'&&e.skillId==='07A'),'real enemy cast should use selected canonical ability');
 assert.ok(!r.trace.some(e=>e.type==='root'&&e.ownerId!=='player'&&e.family==='P'&&e.skillId!=='07A'),'no unexpected original enemy ability');
 const bossArgs=prepareDebugBattle({stage:5,profileId:'starter',seed:42,enemyConfig:{enabled:true,bossId:'battle-boss-40',overrides:[{enemyId:'battle-boss-40',skills:['07A-IV','04A-I'],items:['07D']}]}});
 const boss=createBattleSession(bossArgs);boss.advanceTo(.01);assert.ok(boss.snapshot().actors.some(a=>a.enemyId==='battle-boss-40'));boss.advanceTo(180);assert.ok(boss.result());
 assert.throws(()=>createBattleSession({...args,debugEnemyConfig:false}),/debug|override/i);
 const unmarked=structuredClone(args);delete unmarked.encounter.debugEnemyConfig;assert.throws(()=>createBattleSession(unmarked),/debug|override/i);
 const forged=structuredClone(args);forged.encounter.waves[0].actors[0].skills=[{id:'07A-IV',coefficientPct:99999}];assert.throws(()=>createBattleSession(forged),/override|formal tier IDs/i);
 assert.throws(()=>createOfficialBattle({stage:1,enemyConfig:opt.enemyConfig}),/official/);
 console.log('actual debug enemy samples',JSON.stringify({enemy:r.outcome,boss:boss.result().outcome,skillRoots:r.trace.filter(e=>e.type==='root'&&e.ownerId!=='player'&&e.skillId==='07A').length}));
});
