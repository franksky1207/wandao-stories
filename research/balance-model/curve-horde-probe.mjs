// Supplied-foe stress is deliberately separate from selecting A/B/C.
// Count proposals do not become mandatory enemies or on-screen caps.
import {Worker,isMainThread,parentPort,workerData} from "node:worker_threads";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {makeDenseStage,makeDenseEncounter,random} from "./battle-dense-curves.mjs";
import {makeCurveLoadout} from "./curve-loadouts.mjs";
import {simulateBattle} from "./battle-precision-model.mjs";
const rng=random(31532001);
const seeds=Array.from({length:4},()=>Math.floor(rng()*4294967296));
const stage=makeDenseStage(200,{family:"D45",mobHP:1.24,mobAttack:1.29,bossHP:1.13,bossAttack:1.05});
const amounts=[450,900,1350,2100];
const idBase="ivOrdinary";
const challenge=[
 {id:"flow",bossFactor:1},
 {id:"hardBoss",bossFactor:1.56}
];
const rnd=(x,d=6)=>Number.isFinite(x)?Number(x.toFixed(d)):null;
function one({n,variant,seed}){
 const factor=450/n;
 const cfg={...stage,count:n,group:Math.round(6*Math.sqrt(n/450)),
  mobHp:Math.max(1,Math.round(stage.mobHp*factor**.55)),
  mobAttack:Math.max(1,Math.round(stage.mobAttack*factor**.55)),
  bossHp:Math.round(stage.bossHp*variant.bossFactor)};
 const p=makeCurveLoadout(idBase,(seed^0x105a6271)>>>0);
 const x=simulateBattle({seed,step:.125,encounter:makeDenseEncounter(cfg,seed),player:p.combat});
 assert.equal(x.planned,n+1);
 assert.ok(x.time<=180&&x.killedMobs<=x.spawnedMobs&&x.spawnedMobs<=n);
 if(x.outcome==='win')assert.ok(x.time>=120&&x.remaining===0&&x.hp>0);
 const phases=x.phases.map((a,i)=>({
  until:[90,120,180][i],seconds:rnd(a.durationSeconds),kills:a.killedMobs,spawn:a.spawnedMobs,
  emptyFraction:rnd(a.emptySeconds/a.durationSeconds),singleFraction:rnd(a.exactlyOneEnemySeconds/a.durationSeconds),
  meanActive:rnd(a.enemySeconds/a.durationSeconds),peak:a.peak,hits:a.hits,
  readyNoTarget:rnd(a.cooldownReadyWithoutTarget/a.cooldownReadyOpportunities),
  effectiveRoots:a.effectiveRoots,roots:a.casts,
 }));
 return {seed,n,variant:variant.id,mobHp:cfg.mobHp,mobAttack:cfg.mobAttack,bossHp:cfg.bossHp,
  outcome:x.outcome,time:x.time,kills:x.killedMobs,spawned:x.spawnedMobs,effectiveRoots:x.evt.effectiveRoots,roots:x.evt.roots,cooldownReadyOpportunities:x.evt.cooldownReadyOpportunities,cooldownReadyWithoutTarget:x.evt.cooldownReadyWithoutTarget,killPerSecond:rnd(x.killedMobs/x.time),
  killShareOfSpawned:rnd(x.killedMobs/x.spawnedMobs),hpFraction:rnd(x.healthRatio),bossDeath:x.bossDeath,
  skills:Object.keys(x.cast).sort(),itemIDs:Object.keys(x.itemUsed).sort(),hitsBySource:{P:x.evt.P,S:x.evt.S,T:x.evt.T,I:x.evt.I},
  events:{instantaneous:x.evt.peakPerTick,observerFrame:x.observation.peakActionsPerFrame,peakQueue:x.evt.pendingPeak,
    projectiles:x.evt.projectilePendingPeak,summons:x.evt.summonPeak},phases};
}
if(!isMainThread)parentPort.postMessage(workerData.map(one));
else {
 const jobs=amounts.flatMap(n=>challenge.flatMap(variant=>seeds.map(seed=>({n,variant,seed}))));
 const workers=Array.from({length:Number(process.env.HORDE_WORKERS??3)},()=>[]);
 jobs.forEach((c,i)=>workers[i%workers.length].push(c));
 const all=(await Promise.all(workers.map(a=>new Promise((ok,bad)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:a});w.once('message',ok);w.once('error',bad);
  w.on('exit',x=>{if(x!==0)bad(new Error(String(x)));});
 })))).flat().toSorted((a,b)=>a.n-b.n||a.variant.localeCompare(b.variant)||a.seed-b.seed);
 assert.equal(all.length,jobs.length);
 const sources=Object.fromEntries(['battle-precision-model.mjs','battle-dense-curves.mjs','curve-loadouts.mjs','battle-integrated-candidates.json'].map(f=>[f,createHash('sha256').update(readFileSync(new URL(f,import.meta.url))).digest('hex')]));
 console.log(JSON.stringify({status:"獨立常數壓力探針，不是 A/B/C 配置，不納入三案驗收勝率。敵人總數增加時下調個體血量與攻擊，兩種王血驗證通關以外的表現。無同屏硬上限，觀測格事件量非手機 FPS。",sources,seeds,runs:all.length,amounts,all}));
}
