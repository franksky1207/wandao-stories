import test from "node:test";
import assert from "node:assert/strict";
import {simulateBattle,battleSkills,makeGear} from "./battle-precision-model.mjs";
const enemy=(opts={})=>({type:"mob",hp:1,attack:0,speed:0,distance:1,reach:1,cd:2,...opts});
const profile=(opts={})=>({hp:1150,critChance:0,ranks:{F1:1},skills:[{id:"F1",cd:2,range:3,area:3,tick:0,affix:"冷",role:"",aim:"",rank:Array.from({length:4},()=>[100,1,1]),...opts}]});
const run=(opts={})=>simulateBattle({player:profile(),encounter:{mobs:[],boss:enemy({type:"boss"})},trace:true,...opts});
const approx=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
const stable=({observation,...r})=>r;

test("exact authored spawns remain independent of observation frames and phase gates",()=>{
 const enc={mobs:[enemy({at:.1375}),enemy({at:119.99999})],boss:enemy({type:"boss"})};
 const ref=run({encounter:enc,step:.0625});
 for(const step of [.125,.25,.5,.07])assert.deepEqual(stable(run({encounter:enc,step})),stable(ref));
 assert.deepEqual(ref.events.filter(e=>e.type==="spawn").map(x=>x.t),[.1375,90,119.99999]);
 assert.equal(ref.outcome,"win");assert.equal(ref.time,120);
});
test("a legal 180-second kill beats that enemy's simultaneous attack without inventing a tie rule",()=>{
 const p={...profile({cd:90}),hp:200}, boss=enemy({hp:200,attack:150,cd:90,type:"boss"});
 const result=run({player:p,encounter:{mobs:[],boss}});
 assert.deepEqual(result.events.filter(x=>x.t===180).map(x=>x.type),["cast","hit","kill","finish"]);
 assert.equal(result.outcome,"win");assert.equal(result.hp,50);
 const miss=run({player:{...profile({cd:90.000000001}),hp:200},encounter:{mobs:[],boss}});
 assert.equal(miss.outcome,"death");assert.equal(miss.time,180);assert.equal(miss.bossDeath,null);
});
test("cooldown and analytically intersected range do not accumulate observation rounding",()=>{
 const mob=enemy({at:0,hp:1e12,distance:7.123456789,speed:2});
 const p=profile({cd:.333333333});
 const result=run({player:p,encounter:{mobs:[mob],boss:enemy({type:"boss",distance:99})}});
 const casts=result.events.filter(e=>e.type==="cast").slice(0,350);
 assert.ok(casts.length>300);
 approx(casts[0].t,(mob.distance-3)/2,1e-9);
 for(const [i,x] of casts.entries())approx(x.t,casts[0].t+i*.333333333,1e-8);
});
test("hard-control expiration reactivates a due enemy at its exact next legal instant",()=>{
 const p=profile({cd:9,cc:"stun",value:".63"});
 const mob=enemy({at:0,hp:2000,attack:20,cd:.37});
 const result=run({player:p,encounter:{mobs:[mob],boss:enemy({type:"boss",distance:40})}});
 assert.deepEqual(result.events.filter(e=>e.type==="hurt").slice(0,5).map(x=>x.t),[.63,1,1.37,1.74,2.11]);
});
test("phase exposure is integrated independently of sample cadence and matches hand arithmetic",()=>{
 const p={ranks:{}}, enc={mobs:[enemy({at:10}),enemy({at:20})],boss:enemy({type:"boss"})};
 const result=run({player:p,encounter:enc});
 for(const [i,want] of [[0,[90,10,10,70,150]],[1,[30,0,0,30,90]],[2,[60,0,0,60,180]]]){
   const p=result.phases[i];assert.deepEqual([p.durationSeconds,p.emptySeconds,p.exactlyOneEnemySeconds,p.multiEnemySeconds,p.enemySeconds],want);
 }
 assert.equal(result.idleSeconds,10);assert.equal(result.evt.roots,0);
});
test("pushed original target outside range cannot receive its scheduled locked hit",()=>{
 const hit=profile({id:"16A",range:1.1,affix:"冷、速",cd:600}).skills[0];
 const push=profile({id:"F2",range:1.1,cc:"push",value:"2",cd:600}).skills[0];
 const player={ranks:{"16A":1,F2:1},critChance:0,skills:[hit,push]};
 const result=run({player,encounter:{mobs:[enemy({at:0,hp:5000})],boss:enemy({type:"boss",distance:99})}});
 assert.ok(result.evt.nativeNoTarget>=1);
 assert.ok(!result.events.some(e=>e.type==="hit"&&e.source==="16A"));
 assert.ok(result.phases[0].legalTargetMisses>=1);
});
test("full skill and item proxies produce identical logical logs at 1–5× and 4 observer cadences",()=>{
 const player={ranks:Object.fromEntries(battleSkills.map(s=>[s.id,4])),items:Array.from({length:40},(_,i)=>String(i+1).padStart(2,"0")+"D"),gear:makeGear(4,"tempo",1.15)};
 const encounter={mobs:Array.from({length:28},(_,i)=>enemy({at:i*4.2553,type:["tank","caster","pack"][i%3],hp:5200,attack:50,speed:2,distance:7.2})),boss:enemy({type:"boss",hp:170000,attack:750,speed:1.3,distance:9.7})};
 const base=run({player,encounter,seed:7,speed:1,step:.0625});
 for(let i=1;i<=5;i++)assert.deepEqual(stable(run({player,encounter,seed:7,speed:i,step:[.5,.25,.125,.0625][(i-1)%4]})),stable(base));
 assert.ok(base.evt.pendingPeak&&base.evt.projectilePendingPeak&&base.evt.summonPeak);
 assert.equal(base.evt.appliedHits,base.phases.reduce((s,p)=>s+p.hits,0));
 approx(base.phases.reduce((s,p)=>s+p.emptySeconds+p.exactlyOneEnemySeconds+p.multiEnemySeconds,0),base.time);
});


test("ready opportunities count each initial/due moment once, and actual positive roots are separate",()=>{
 const p=profile({cd:50,range:1}), enc={mobs:[enemy({at:10})],boss:enemy({type:"boss"})};
 const r=run({player:p,encounter:enc});
 assert.equal(r.evt.cooldownReadyOpportunities,2);assert.equal(r.evt.cooldownReadyWithoutTarget,2);
 assert.equal(r.evt.roots,2);assert.equal(r.evt.effectiveRoots,2);
 assert.equal(r.readySkillSeconds,40);assert.equal(r.noTargetReadySkillSeconds,40);
 const p2=profile({cd:1,range:1}), r2=run({player:p2,encounter:{mobs:[],boss:enemy({type:"boss",hp:480})}});
 assert.equal(r2.evt.cooldownReadyOpportunities,6);assert.equal(r2.evt.cooldownReadyWithoutTarget,2);
 assert.equal(r2.evt.effectiveRoots,5);assert.equal(r2.evt.effectiveRoots,r2.phases.reduce((n,p)=>n+p.effectiveRoots,0));
});
