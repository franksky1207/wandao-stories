import test from 'node:test';import assert from 'node:assert/strict';
import {buildFormalEncounter,formalEnemyStats,formalParams,stageCoverage,stageSourceFiles,formalStageConfig,listStages,validateFormalEncounter,validateFormalParams} from './formal-stages.mjs';
import {prepareDebugBattle,getLegalProfiles,listDebugEnemyChoices,validateDebugEnemyConfig,validateDebugBuild,canEnterFromOwnership,prepareFormalBattle,startFormalBattle,createMemoryProgressStore,validateBattleProgress,nextOfficialStage,progressSummary,unlockedSpeeds} from './battle-gate.mjs';
import {catalog,enemy,skillRequirements,damageSkillIds} from './catalog.mjs';
const profile=(id='starter')=>getLegalProfiles().find(p=>p.id===id).player;
const provider=(id='starter',week=3,extra={})=>({readBattleOwnership:async()=>{const player=profile(id),progress=player.progress;delete player.progress;return {player,progress,week,storyFirstClearCount:40,freeActivity:true,...extra};}});
const mockCore=(outcome='win',opts={})=>args=>{
 let done=false,disposed=false;const planned=args.encounter.waves.reduce((n,w)=>n+w.actors.length,0);
 return {advanceTo(t){if(disposed)throw Error('disposed');done=t>=1;return {done,time:t,outcome:done?outcome:null};},step(){return this.advanceTo(1);},result(){assert.ok(done);return {outcome,win:outcome==='win',reason:outcome==='win'?'all-planned-dead':'player-dead',time:1,seed:args.seed,playerHp:outcome==='win'?100:0,counts:{planned,spawned:planned,killed:outcome==='win'?planned:0},...opts};},snapshot(){return {done};},drainEvents(){return [];},dispose(){disposed=true;}};
};
test('all pinned formal stage data/80 enemy configurations and exact coverage',()=>{
 assert.equal(stageCoverage.stages,200);assert.equal(stageCoverage.plannedEnemies,167691);assert.equal(stageCoverage.waves,13323);assert.equal(stageCoverage.regular,160);assert.equal(stageCoverage.bosses,40);
 assert.equal(stageCoverage.regularInRegularStages,133636);assert.equal(stageCoverage.regularInBossStages,34015);assert.equal(Object.keys(stageCoverage.firstAppearance).length,80);
 assert.equal(catalog.counts.enemySkillSlots,177);assert.equal(catalog.counts.enemyItemSlots,23);assert.equal(Object.keys(stageSourceFiles).length,4);
 assert.equal(new Set(listStages().filter(x=>x.bossId).map(x=>x.bossId)).size,40);
 assert.equal(listStages()[199].backgroundPath,'assets/battle/backgrounds/20.webp');assert.equal(listStages()[0].backgroundPath,'assets/battle/backgrounds/01.webp');
});
test('independent geometric interpolation for every actor across all 200 official stages',()=>{
 const F=formalStageConfig.formula;
 for(let s=1;s<=200;s++){let e=buildFormalEncounter(s);assert.ok(validateFormalEncounter(e));assert.equal(e.timeout,Math.max(180,Math.ceil(e.waves.at(-1).at+150)));assert.equal(e.waves.flatMap(w=>w.actors).length,Math.round(220+1280*((s-1)/199)**1.07));assert.ok(e.waves.every(w=>w.early===false&&!w.trigger));assert.equal(new Set(e.waves.flatMap(w=>w.actors.map(a=>a.id))).size,e.waves.flatMap(w=>w.actors).length);
 const i=F.anchors.findIndex(x=>x>=s),t=i?(s-F.anchors[i-1])/(F.anchors[i]-F.anchors[i-1]):0,formula=(kind,stat)=>s===F.anchors[i]?F[kind][stat][i]:Math.exp(Math.log(F[kind][stat][i-1])*(1-t)+Math.log(F[kind][stat][i])*t);
 for(let a of e.waves.flatMap(w=>w.actors)){const en=enemy(a.enemyId),k=en.kind==='boss'?'boss':'regular';const maxDebugRadius=en.kind==='boss'?.06:.04;assert.ok(Math.min(a.x,1-a.x,a.y,formalStageConfig.parameters.playerY-a.y)>=maxDebugRadius-1e-9,'all official spawn sites accommodate any same-kind debug replacement');const cf=en.kind==='boss'?{hp:1,attack:1}:F.classFactors[en.sizeClass],m=formalStageConfig.stageOverrides[s]?.enemies?.[en.id]??{};
 // Independent log interpolation can differ for an exact .5 tie versus the approved JS ratio-power
 // evaluation. Record only an IEEE half-integer tie, and require the research runner expression
 // exactly; do not tolerate any other HP discrepancy.
 const independentHp=formula(k,'hp')*cf.hp*(m.hp??1),powerHp=(i?F[k].hp[i-1]*Math.pow(F[k].hp[i]/F[k].hp[i-1],t):F[k].hp[0])*cf.hp*(m.hp??1);
 if(a.hp!==Math.round(independentHp))assert.ok(Math.abs(independentHp-Math.floor(independentHp)-.5)<1e-8&&Math.abs(independentHp-powerHp)<1e-8,'non-tie interpolation difference');
 assert.equal(a.hp,Math.round(powerHp),s+'/'+en.id);assert.equal(a.attack,Math.round(formula(k,'attack')*cf.attack*(m.attack??1)*1e4)/1e4,s+'/'+en.id);
 }}
 assert.deepEqual(formalEnemyStats(200,'battle-boss-40'),{hp:720000,attack:102.5});const medium=catalog.enemies.find(e=>e.kind==='enemy'&&e.sizeClass==='medium');assert.deepEqual(formalEnemyStats(200,medium.id),{hp:2200,attack:19});
});
test('reject corrupted roster, stage and authority params; independent debug precision only',()=>{
 const bad=buildFormalEncounter(1);bad.waves[0].actors[0].hp++;
 assert.throws(()=>validateFormalEncounter(bad));assert.throws(()=>buildFormalEncounter(0));assert.throws(()=>buildFormalEncounter(201));
 assert.ok(validateFormalParams({...formalParams}));assert.throws(()=>validateFormalParams({...formalParams,enemySkillDamageMultiplier:1}));
 assert.equal(prepareDebugBattle({stage:200,step:.00625}).params.step,.00625);assert.throws(()=>prepareDebugBattle({stage:200,step:.1}));assert.throws(()=>prepareDebugBattle({stage:200,params:{}}));
});
test('all 248 damage tiers enter; pure heal, noncombat, fake stats and gear/items not eligible',()=>{
 assert.equal(damageSkillIds.length,62);
 for(const s of catalog.skills){let b=validateDebugBuild({skills:{[s.id]:s.tier},items:[],equipment:[]});assert.ok(b.ok);assert.equal(b.eligible,s.canDamage);}
 assert.equal(validateDebugBuild({skills:{'09A':4,'36A':4}}).eligible,false);
 assert.equal(validateDebugBuild({skills:{},nonCombatRanks:{'20N':4}}).eligible,false);
 assert.equal(validateDebugBuild({skills:{'01A':1},hp:100000}).ok,false);
 assert.equal(validateDebugBuild({skills:{'01A':1},items:['01D']}).ok,false);
 assert.equal(validateDebugBuild({skills:{'01A':1},gear:{hp:1000}}).ok,false);
 assert.throws(()=>prepareDebugBattle({profileId:'healer-only'}));
});
test('official actual ranks witness/free activity/next-stage and no replay/seed override',async()=>{
 let store=createMemoryProgressStore();let p=await prepareFormalBattle({stage:1,ownershipProvider:provider(),progressStore:store});assert.equal(p.args.player.progress.storyByRoute['01A'],10);assert.deepEqual(p.speeds,[1,2]);assert.ok(Number.isInteger(p.args.seed));
 await assert.rejects(()=>prepareFormalBattle({stage:2,ownershipProvider:provider(),progressStore:store}),/next uncleared/);
 await assert.rejects(()=>prepareFormalBattle({stage:1,ownershipProvider:provider('healer-only'),progressStore:store}),/學會/);
 await assert.rejects(()=>prepareFormalBattle({stage:1,ownershipProvider:provider('starter',3,{freeActivity:false}),progressStore:store}),/free activity/);
 await assert.rejects(()=>prepareFormalBattle({stage:1,ownershipProvider:provider('starter',3,{progress:{storyByRoute:{'01A':0},attainedStudy:{}}}),progressStore:store}),/story authority/);
 await assert.rejects(()=>prepareFormalBattle({stage:1,ownershipProvider:provider(),progressStore:store,seed:4}),/cannot accept/);
 assert.equal(canEnterFromOwnership(await provider().readBattleOwnership()).eligible,true);
 assert.deepEqual(unlockedSpeeds(0),[1]);assert.deepEqual(unlockedSpeeds(40),[1,2]);assert.deepEqual(unlockedSpeeds(160),[1,2,3]);assert.deepEqual(unlockedSpeeds(400),[1,2,3]);
});
test('loss, timeout, abandoned run and invalid terminal do not commit; debug has no storage path',async()=>{
 const store=createMemoryProgressStore();for(const outcome of ['loss','timeout']){let s=await startFormalBattle({stage:1,ownershipProvider:provider(),progressStore:store,engineFactory:mockCore(outcome)});await s.step();assert.equal(s.result().progressSettlement.status,'no-progress');}
 let s=await startFormalBattle({stage:1,ownershipProvider:provider(),progressStore:store,engineFactory:mockCore()});await s.advanceTo(.1);s.dispose();await assert.rejects(()=>s.step(),/abandoned/);
 let fake=await startFormalBattle({stage:1,ownershipProvider:provider(),progressStore:store,engineFactory:mockCore('win',{playerHp:0})});await assert.rejects(()=>fake.step(),/invalid authoritative win/);
 assert.deepEqual(await store.read(),{firstClearWeeks:[]});let debug=prepareDebugBattle({stage:200});assert.equal(debug.encounter.stage,200);assert.deepEqual(await store.read(),{firstClearWeeks:[]});
});
test('win commits immediately once, concurrent duplicate victory is idempotent and first week immutable',async()=>{
 const store=createMemoryProgressStore(),opts={stage:1,progressStore:store,engineFactory:mockCore()};
 const a=await startFormalBattle({...opts,ownershipProvider:provider('starter',3)}),b=await startFormalBattle({...opts,ownershipProvider:provider('starter',4)});
 await a.step();assert.equal((await store.read()).firstClearWeeks[0],3);assert.equal(a.result().progressSettlement.status,'committed');
 await b.step();assert.equal(b.result().progressSettlement.status,'already-cleared');assert.deepEqual(await store.read(),{firstClearWeeks:[3]});
 await a.settle();await a.advanceTo(1);assert.equal(nextOfficialStage(await store.read()),2);
 await assert.rejects(()=>startFormalBattle({...opts,ownershipProvider:provider()}),/next uncleared/);
 const c=await startFormalBattle({...opts,stage:2,ownershipProvider:provider('starter',3)});await c.step();assert.deepEqual(await store.read(),{firstClearWeeks:[3,3]});
});
test('transaction failure exposes no terminal result; retry commits exactly once and no partial progress',async()=>{
 const base=createMemoryProgressStore();let fails=true;
 const store={read:base.read,atomicUpdate:fn=>fails?(fails=false,Promise.reject(Error('injected atomic failure'))):base.atomicUpdate(fn)};
 let s=await startFormalBattle({stage:1,ownershipProvider:provider(),progressStore:store,engineFactory:mockCore()});
 await assert.rejects(()=>s.step(),/injected atomic failure/);assert.deepEqual(await base.read(),{firstClearWeeks:[]});assert.throws(()=>s.result(),/not atomically settled/);assert.throws(()=>s.dispose(),/pending/);
 await s.settle();assert.deepEqual(await base.read(),{firstClearWeeks:[3]});assert.equal(s.result().progressSettlement.status,'committed');
});
test('invalid sparse/rewound progress rejected; final stage unlocks line completion but no new mode or reward',async()=>{
 assert.throws(()=>validateBattleProgress({firstClearWeeks:[,2]}));assert.throws(()=>validateBattleProgress({firstClearWeeks:[4,3]}));assert.throws(()=>validateBattleProgress({firstClearWeeks:[],reward:999}));
 const store=createMemoryProgressStore({firstClearWeeks:Array(199).fill(1)}),s=await startFormalBattle({stage:200,ownershipProvider:provider('starter',2),progressStore:store,engineFactory:mockCore()});await s.step();assert.deepEqual(progressSummary(await store.read()),{completed:200,nextStage:null,lineComplete:true});assert.deepEqual(Object.keys(await store.read()),['firstClearWeeks']);await assert.rejects(()=>prepareFormalBattle({stage:200,ownershipProvider:provider(),progressStore:store}),/cleared/);
});

test('debug enemy menu supports all 80 official identities, preserves formal stage wave structure and explicit isolation',()=>{
 const choices=listDebugEnemyChoices();assert.equal(choices.length,80);assert.equal(new Set(choices.map(x=>x.id)).size,80);
 for(const e of choices){const stage=e.kind==='boss'?5:1,formal=buildFormalEncounter(stage);const first=formal.waves.flatMap(w=>w.actors).filter(a=>enemy(a.enemyId).kind===e.kind);
 const opts={enabled:true,[e.kind==='boss'?'bossId':'enemyId']:e.id,overrides:[{enemyId:e.id,skills:e.skills,items:e.items}]};const validated=validateDebugEnemyConfig(stage,opts);assert.ok(validated.ok,e.id+' '+validated.error);
 const args=prepareDebugBattle({stage,enemyConfig:opts});assert.equal(args.debugEnemyConfig,true);assert.equal(args.encounter.debugEnemyConfig,true);assert.throws(()=>validateFormalEncounter(args.encounter));
 assert.deepEqual(args.params,formalParams);assert.equal(args.encounter.timeout,formal.timeout);assert.equal(args.encounter.waves.length,formal.waves.length);
 for(let i=0;i<formal.waves.length;i++){const x=formal.waves[i],y=args.encounter.waves[i];assert.deepEqual({at:y.at,early:y.early,trigger:y.trigger},{at:x.at,early:x.early,trigger:x.trigger});assert.equal(x.actors.length,y.actors.length);
 for(let j=0;j<x.actors.length;j++){const a=x.actors[j],b=y.actors[j];assert.equal(a.x,b.x);assert.equal(a.y,b.y);assert.equal(a.id,b.id);
 if(enemy(a.enemyId).kind===e.kind){assert.equal(b.enemyId,e.id);assert.deepEqual({hp:b.hp,attack:b.attack},formalEnemyStats(stage,e.id));assert.deepEqual(b.skills,e.skills);assert.deepEqual(b.items,e.items);}else assert.deepEqual(a,b);}
 }}
 assert.ok(validateFormalEncounter(prepareDebugBattle({stage:5}).encounter));assert.equal(prepareDebugBattle({stage:5}).debugEnemyConfig,undefined);
});
test('custom enemy IDs, legal slot/family/link restrictions, no raw attacks, no unlisted targets/hidden config',async()=>{
 const ordinary='battle-enemy-05',boss='battle-boss-40',valid={enabled:true,enemyId:ordinary,overrides:[{enemyId:ordinary,skills:['04A-I'],items:['04D']}]};
 assert.ok(validateDebugEnemyConfig(1,valid).ok);
 const invalid=[
 {enabled:false,enemyId:ordinary},{enabled:true},{enabled:true,enemyId:'fake'},{enabled:true,enemyId:boss},{enabled:true,bossId:boss},
 {enabled:true,enemyId:ordinary,hp:999999},
 {...valid,overrides:[{enemyId:ordinary,skills:['04A-I','04A-II'],items:[]}]},
 {...valid,overrides:[{enemyId:ordinary,skills:['04A-I','01A-I','02A-I'],items:[]}]},
 {...valid,overrides:[{enemyId:ordinary,skills:[],items:[]}]},
 {...valid,overrides:[{enemyId:ordinary,skills:['04A-I'],items:['05D']}]},
 {...valid,overrides:[{enemyId:ordinary,skills:[{id:'04A-I',coefficientPct:99999}],items:[]}]},
 {...valid,overrides:[{enemyId:ordinary,skills:null,items:[]}]},
 {...valid,overrides:[{enemyId:ordinary,skills:['04A-I'],items:['01D','02D']}]},
 {...valid,overrides:[{enemyId:boss,skills:['04A-I'],items:[]}]},
 {...valid,overrides:[{enemyId:ordinary,skills:['04A-I'],items:[],attack:9000}]}
 ];
 for(const cfg of invalid)assert.equal(validateDebugEnemyConfig(1,cfg).ok,false,JSON.stringify(cfg));
 assert.equal(validateDebugEnemyConfig(5,{enabled:true,bossId:boss,overrides:[{enemyId:boss,skills:['04A-I'],items:[]}]}).ok,false);
 assert.ok(validateDebugEnemyConfig(5,{enabled:true,bossId:boss,overrides:[{enemyId:boss,skills:['04A-I','04B-IV'],items:['04D','01D']}]}).ok);
 await assert.rejects(()=>prepareFormalBattle({stage:1,ownershipProvider:provider(),progressStore:createMemoryProgressStore(),enemyConfig:valid}),/cannot accept/);
});
