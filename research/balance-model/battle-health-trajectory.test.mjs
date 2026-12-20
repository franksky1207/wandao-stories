import test from "node:test";
import assert from "node:assert/strict";
import {simulateBattle,makeGear} from "./battle-precision-model.mjs";
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,JSON.stringify({actual,expected}));
const foe=(extra={})=>({hp:1000,attack:0,distance:1,speed:0,reach:1,cd:200,type:"mob",...extra});
const scenario=(mob,player={hp:100,ranks:{}})=>({player,encounter:{mobs:[foe({at:0,...mob})],boss:foe({type:"boss"})},trace:true,healthTrajectory:true});
const strip=({healthTrajectory,...core})=>core;
test("lethal damage accounting distinguishes attempted, actual and overkill",()=>{
 const out=simulateBattle(scenario({attack:55,cd:1}));
 const h=out.healthTrajectory;
 assert.equal(out.outcome,"death");assert.equal(out.time,1);assert.equal(h.minHp,0);
 assert.equal(h.minHpTime,1);assert.equal(h.incomingRaw,110);assert.equal(h.incomingEffective,100);assert.equal(h.overkill,10);
 assert.deepEqual(h.secondsBelow,{50:1,25:0,10:0});assert.equal(h.nearDeathEntries,0);
 assert.equal(h.phases[1].startHp,null);assert.equal(h.phases[2].minHp,null);
});
test("continuous regeneration crosses thresholds and phase starts at exact moments",()=>{
 const p={hp:100,ranks:{},gear:{regen:.01}}, opts=scenario({attack:95},p);
 const out=simulateBattle({...opts,healthTrajectory:"points"}),h=out.healthTrajectory;
 assert.equal(h.minHp,5);assert.equal(h.minHpTime,0);assert.equal(h.finalHp,100);
 near(h.secondsBelow[50],45);near(h.secondsBelow[25],20);near(h.secondsBelow[10],5);
 near(h.healingOffered,180);near(h.healingEffective,95);near(h.overheal,85);
 assert.equal(h.nearDeathEntries,1);assert.equal(h.nearDeathRecoveries,1);near(h.maxRecoverySeconds,20);
 assert.equal(h.unrecoveredNearDeath,false);assert.equal(h.phases[0].startHp,100);
 assert.equal(h.phases[0].endHp,95);assert.equal(h.phases[1].startHp,95);assert.equal(h.phases[2].startHp,100);
 near(h.phases[0].healingEffective,90);near(h.phases[1].healingEffective,5);
 assert.deepEqual(h.points.map(p=>p.kind),["initial","damage","regeneration","regeneration"]);
 const balance=h.initialHp-h.incomingEffective+h.healingEffective;near(balance,h.finalHp);
});
test("same-timestamp survival effects do not hide the true pre-heal minimum",()=>{
 const p={hp:100,ranks:{},items:["09D"]},opts=scenario({attack:95},p);
 const out=simulateBattle(opts),h=out.healthTrajectory;
 assert.equal(h.minHp,5);assert.equal(h.minHpTime,0);assert.equal(h.finalHp,17);assert.equal(h.nearDeathRecoveries,0);
 assert.equal(h.nearDeathEntries,1);assert.equal(h.unrecoveredNearDeath,true);near(h.healingEffective,12);
 near(h.secondsBelow[10],0);near(h.secondsBelow[25],180);
 assert.equal("points" in h,false);
});
test("phase ledger reconciles with actual trace; instrumentation cannot change events, random draws or result",()=>{
 const player={ranks:{"09A":2,"01A":2,"31A":2,"20A":2},items:["09D","02D","13D"],gear:makeGear(2,"crit",1.05)};
 const encounter={mobs:Array.from({length:14},(_,i)=>foe({at:i*7.21,hp:260,attack:20,speed:1.5,distance:5,cd:2.3})),boss:foe({type:"boss",hp:3200,attack:85,speed:1.1,distance:7,cd:2.3})};
 for(const seed of [10,33,321,2252]){
   const args={player,encounter,seed,trace:true};
   const base=simulateBattle(args), logged=simulateBattle({...args,healthTrajectory:true}), points=simulateBattle({...args,healthTrajectory:"points"});
   assert.equal("healthTrajectory" in base,false);
   assert.deepEqual(strip(logged),base);assert.deepEqual(strip(points),base);
   const h=logged.healthTrajectory;
   near(h.incomingEffective,base.events.filter(e=>e.type==="hurt").reduce((s,e)=>s+e.amount,0));
   near(h.healingEffective,base.events.filter(e=>e.type==="heal").reduce((s,e)=>s+e.amount,0));
   near(h.initialHp-h.incomingEffective+h.healingEffective,h.finalHp);near(h.finalHp,base.hp);
   near(h.phases.reduce((s,p)=>s+p.durationSeconds,0),base.time);
   for(const key of [50,25,10])near(h.phases.reduce((s,p)=>s+p.secondsBelow[key],0),h.secondsBelow[key]);
   assert.ok(h.secondsBelow[50]>=h.secondsBelow[25]&&h.secondsBelow[25]>=h.secondsBelow[10]);
 }
});

