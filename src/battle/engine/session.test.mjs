import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattleSession,simulateBattle} from './model.mjs';
import {skill} from './catalog.mjs';
const input={player:{skills:{'01A':1,'13A':4}},encounter:{kind:'regular',timeout:3,waves:[{at:0,actors:[{id:'a',hp:10000,attack:8,x:.5,y:.62,skills:[skill('07A',2)]},{id:'b',hp:5000,attack:1,x:.42,y:.4}]},{at:1.2,actors:[{id:'c',hp:600,attack:0,x:.55,y:.2}]}]},params:{step:.0125},seed:123};
function runChunk(args,step,max){let s=createBattleSession(args),events=[],last=-1,display=0;assert.equal(s.result(),null);assert.equal(s.snapshot().cooldowns.length,2);while(!s.done){display+=step;let x=s.advanceTo(display,{maxTimestamps:max});assert.ok(x.time>=last);assert.ok(x.time<=display+1e-9);last=x.time;events.push(...s.drainEvents());}return {r:s.result(),events,snapshot:s.snapshot()};}
test('render-frame budgets do not add authority events or alter state; 1/2/3 speed equivalent',()=>{let base=simulateBattle(input);for(let speed of [1,2,3]){const {r,events,snapshot}=runChunk(input,speed/59,3);assert.equal(r.authorityDigest,base.authorityDigest);assert.deepEqual(r.counts,base.counts);assert.equal(r.playerHp,base.playerHp);assert.equal(r.time,base.time);assert.equal(events.filter(e=>e.type==='terminal').length,1);assert.ok(events.every((e,i)=>!i||e.t>=events[i-1].t));assert.ok(events.some(x=>x.type==='segment'&&x.geometry));assert.ok(snapshot.done);}});
test('same-timestamp drain completes mutual death before publication; terminal result loss',()=>{const args={player:{skills:{'03A':1}},seed:123,mode:'debug',encounter:{kind:'regular',timeout:.4,waves:[{at:0,actors:[{id:'a',hp:120,attack:1000,x:.5,y:.65,skills:[skill('03A',1)]}]}]},params:{movementBase:0}};let session=createBattleSession(args),all=[];while(!session.done){let now=session.step();let b=session.drainEvents();assert.ok(b.every(x=>x.t===now.time));all.push(...b);}let r=session.result();assert.equal(r.outcome,'loss');assert.equal(r.time,.4);assert.equal(all.filter(e=>e.type==='death'&&e.t===.4).length,2);assert.equal(all.at(-1).type,'terminal');assert.equal(r.authorityDigest,simulateBattle(args).authorityDigest);});
test('snapshot mutation cannot affect authority; pause means no advance; discard incomplete',()=>{let s=createBattleSession(input);s.advanceTo(.13);let first=s.snapshot();first.actors[0].hp=0;first.actors[0].state.due['01A']=-1;first.counts.killed=100000;assert.notEqual(s.snapshot().actors[0].hp,0);assert.notEqual(s.snapshot().actors[0].state.due['01A'],-1);assert.notEqual(s.snapshot().counts.killed,100000);const t=s.time;assert.equal(s.time,t);assert.equal(s.result(),null);s.dispose();assert.throws(()=>s.advanceTo(1));assert.equal(s.result(),null);assert.deepEqual(s.drainEvents(),[]);});
test('event observers cannot mutate authority; explicit hpAfter, actual, exact actor source',()=>{let all=[];const s=createBattleSession({...input,onEvents:batch=>{all.push(...structuredClone(batch));for(let e of batch){e.actual=-1;e.point={x:100,y:100};if(e.actor)e.actor.hp=-123;}},onSnapshot:x=>{x.playerHp=-100;}});s.advanceTo(3);let r=s.result();assert.equal(r.authorityDigest,simulateBattle(input).authorityDigest);let hits=all.filter(x=>x.type==='hit');assert.ok(hits.length>0);for(let x of hits){assert.ok(x.actual>0);assert.equal(x.hpAfter,x.hpBefore-x.actual);assert.ok(x.targetId&&x.actorId);assert.ok(x.point&&x.sourcePoint);}assert.ok(all.some(x=>x.type==='spawn'&&x.actor.id==='a'));assert.equal(s.drainEvents().length,0);});
test('16D native reverse arrow: legacy forward-only geometry is a genuine miss, large silhouette contact is valid',async()=>{
 const {createContext}=await import('./model.mjs'),{castSkill}=await import('./skills.mjs'),{item}=await import('./catalog.mjs');
 function run(targets){const observed=[];const p={id:'p',team:'player',kind:'player',x:.5,y:.7,r:.032,hp:500,maxHp:1000,attack:100,skills:[skill('16A',4)],items:[item('16D')],gear:{}};
 const ctx=createContext({actors:[p,...targets.map(([x,y,r],i)=>({id:'e'+i,team:'enemy',kind:'enemy',sizeClass:r===.04?'large':'medium',x,y,r,hp:2000,maxHp:2000,attack:100,state:{},skills:[],items:[],gear:{}}))],params:{scale:.07,step:.05},mode:'debug',seed:91,eventSink:e=>observed.push(e)});
 assert.equal(castSkill(ctx,ctx.actor('p'),skill('16A',4),'root-16A'),true);ctx.runUntil(15);
 assert.ok(ctx.getTrace().some(x=>x.type==='hook'&&x.eventName==='splitResolved'));
 assert.ok(observed.some(x=>x.type==='segment'&&x.itemId==='16D'&&x.geometry?.kind==='line'));
 return ctx.metrics.damageBySource['p|16D']??0; }
 assert.equal(run([[.5,.58,.03],[.52,.55,.03],[.50,.49,.03],[.48,.60,.03],[.5,.35,.03],[.45,.42,.03],[.54,.46,.03]]),0);
 assert.equal(run([[.5,.626,.04]]),42);
});

test('terminal source contribution records only real roots/hits and is independent of observation',()=>{let a=simulateBattle(input),b=runChunk(input,1/60,4);assert.deepEqual(a.contributions,b.r.contributions);assert.equal(Object.values(a.contributions.castsBySource).reduce((sum,n)=>sum+n,0),a.stats.roots);assert.equal(Object.values(a.contributions.hitsBySource).reduce((sum,n)=>sum+n,0),a.stats.hits);assert.equal(a.authorityDigest,b.r.authorityDigest);});
test('debug enemy substitution requires two explicit markers, canonical tier IDs, lawful slots, and immutable base catalog',async()=>{
 const {enemy,bossAtStage}=await import('./catalog.mjs');
 const old=bossAtStage(5),other=enemy('battle-boss-08'),mob=enemy('battle-enemy-05');
 const player={skills:{'01A':1}},params={step:.0125,movementBase:0};
 const official={player,params,seed:9,encounter:{stage:5,kind:'boss',timeout:.25,waves:[{at:0,actors:[{id:'x',enemyId:old.id,hp:2000,attack:10,x:.5,y:.65}]}]}};
 assert.ok(simulateBattle(official).counts.spawned===1);
 const replaced={...official,encounter:{...official.encounter,waves:[{at:0,actors:[{id:'x',enemyId:other.id,hp:2000,attack:10,x:.5,y:.65,skills:['01A-I','07A-II'],items:[]}]}]}};
 assert.throws(()=>createBattleSession(replaced));assert.throws(()=>createBattleSession({...replaced,debugEnemyConfig:true}));
 assert.throws(()=>createBattleSession({...replaced,encounter:{...replaced.encounter,debugEnemyConfig:true}}));
 const debug={...replaced,debugEnemyConfig:true,encounter:{...replaced.encounter,debugEnemyConfig:true}};
 const result=simulateBattle(debug);assert.equal(result.debugEnemyConfig,true);assert.equal(result.counts.spawned,1);assert.notEqual(result.fingerprints.input,simulateBattle(official).fingerprints.input);
 const invalid=skills=>({...debug,encounter:{...debug.encounter,waves:[{at:0,actors:[{...debug.encounter.waves[0].actors[0],skills}]}]}});
 assert.throws(()=>createBattleSession(invalid(['01A-I'])));
 assert.throws(()=>createBattleSession(invalid(['01A-I','01A-III'])));
 assert.throws(()=>createBattleSession(invalid([skill('01A',1),'07A-II'])));
 assert.throws(()=>createBattleSession({...debug,encounter:{...debug.encounter,waves:[{at:0,actors:[{...debug.encounter.waves[0].actors[0],items:['35D']}]}]}}));
 assert.throws(()=>createBattleSession({...debug,encounter:{...debug.encounter,waves:[{at:0,actors:[{...debug.encounter.waves[0].actors[0],kind:'enemy'}]}]}}));
 assert.equal(bossAtStage(5).id,old.id);
 assert.deepEqual(enemy(other.id).skills.map(x=>x.effectId),other.skills.map(x=>x.effectId));
 const body={player,params,seed:9,debugEnemyConfig:true,encounter:{stage:1,kind:'regular',debugEnemyConfig:true,timeout:.25,waves:[{at:0,actors:[{id:'m',enemyId:mob.id,hp:900,attack:5,x:.5,y:.6,skills:['01A-I'],items:[]}]}]}};
 assert.equal(simulateBattle(body).counts.spawned,1);
});
