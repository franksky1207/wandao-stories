// Compare the prior fixed-step engine and the absolute-event reference on same inputs.
// This is a research-only timing comparison. Observer cadence is not a mechanics step.
import fs from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {simulateBattle as current, makeRandom, enemyTypes, battleCatalog} from "./battle-precision-model.mjs";
import {simulateBattle as prior} from "./battle-integrated-model.mjs";
const read=f=>fs.readFileSync(new URL(f,import.meta.url));
const digest=f=>createHash("sha256").update(read(f)).digest("hex");
const archive=JSON.parse(read("./battle-integrated-step-results.json"));
const before=digest("./battle-integrated-model.mjs"),catalog=digest("./battle-integrated-candidates.json");
assert.equal(archive.hashes["battle-integrated-model.mjs"],before);
assert.equal(archive.hashes["battle-integrated-candidates.json"],catalog);
const steps=[.5,.25,.125,.0625];
const scenarios=[
 {id:"entry",key:"beginner",scale:1},
 {id:"entry-frontier",key:"beginner",scale:.88,boundary:true},
 {id:"mixed",key:"mixed",scale:1},
 {id:"control",key:"control",scale:1},
 {id:"control-frontier",key:"control",scale:1.20,boundary:true},
 {id:"full-stress",key:"stress",scale:1}
];
function encounter(key,seed,scale){
 const rule=archive.input.scenarios[key], rng=makeRandom(seed^0xff015db8);
 const mobs=Array.from({length:rule.total},(_,i)=>{
   const type=rule.mix[Math.floor(rng()*rule.mix.length)], form=enemyTypes[type];
   return {at:Math.floor(i*119.6/rule.total*16)/16,type,hp:rule.hp*form.hp*(.9+.2*rng())*scale,attack:rule.attack*form.atk*scale,cd:form.cd,speed:form.speed,reach:form.hit,distance:9.25+rng()*3.5};
 });
 const boss={type:"boss",hp:rule.bossHp*(.97+.06*rng())*scale,attack:rule.bossAttack*scale,cd:2.8,reach:2.2,speed:1.45,distance:10+rng()*2};
 return {mobs,boss};
}
const fields=["outcome","time","hp","healthRatio","killedMobs","bossDeath","peak","idleSeconds","idleBefore90Seconds"];
function local(x){return Object.fromEntries(fields.map(k=>[k,x[k]]));}
function precise(x){
 return {...local(x),eventInstants:x.observation.eventInstants,framePeak:x.observation.peakActionsPerFrame,
  instantaneousPeak:x.evt.peakPerTick,hits:x.evt.appliedHits, nativeNoTarget:x.evt.nativeNoTarget,lockedTargetLost:x.evt.lockedTargetLost,
  invalidImpact:x.evt.invalidImpact,projectilePendingPeak:x.evt.projectilePendingPeak,summonPeak:x.evt.summonPeak,
  pendingPeak:x.evt.pendingPeak,roots:x.evt.roots,effectiveRoots:x.evt.effectiveRoots,
  cooldownReadyOpportunities:x.evt.cooldownReadyOpportunities,cooldownReadyWithoutTarget:x.evt.cooldownReadyWithoutTarget,
  readySkillSeconds:x.readySkillSeconds,noTargetReadySkillSeconds:x.noTargetReadySkillSeconds,phases:x.phases};
}
function distribution(xs){const a=xs.slice().sort((a,b)=>a-b), p=x=>a[Math.floor(x*(a.length-1))]??null;
 return {n:a.length,mean:a.length?a.reduce((x,y)=>x+y,0)/a.length:null,min:p(0),p10:p(.1),p50:p(.5),p90:p(.9),max:p(1)};}
function wilson(k,n){const z=1.959964,p=k/n,a=z*z/(2*n),w=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)),den=1+z*z/n;return [(p+a-w)/den,(p+a+w)/den];}
const counts={canonical:0,archivedRowsUsed:0,archivedLiveReplay:0,observerReplays:0};
const report={};
for(const def of scenarios){
 const player=archive.input.builds[def.key], allSeeds=def.boundary?archive.boundary.seeds:archive.input.seeds,
  archiveRows=def.boundary?archive.boundary.raw[def.key]:archive.rawSteps[def.key];
 const seeds=allSeeds.slice(0,def.key==="stress"?24:64), core=[];let checked=0;
 for(let i=0;i<seeds.length;i++){
   const seed=seeds[i],params={seed,player,encounter:encounter(def.key,seed,def.scale),catalog:battleCatalog};
   const result=current({...params,step:.125});counts.canonical++;
   core.push({seed,...precise(result)});
   if(i<4){
     for(const step of steps){
       const expected=archiveRows[step][i], live=prior({...params,step});
       assert.deepEqual(local(live),local(expected));counts.archivedLiveReplay++;
       if(i<2){
         const {observation,...canonical}=result;
         const {observation:obs,...observed}=current({...params,step,speed:i?5:1});
         assert.deepEqual(observed,canonical);counts.observerReplays++;checked++;
       }
     }
   }
 }
 let comparison={};const win=xs=>xs.filter(x=>x.outcome==="win").length;
 for(const step of steps){
   const previous=archiveRows[step].slice(0,seeds.length), wins0=win(previous),wins1=win(core);counts.archivedRowsUsed+=previous.length;
   comparison[step]={n:seeds.length,previousWins:wins0,canonicalWins:wins1,previous95:wilson(wins0,seeds.length),canonical95:wilson(wins1,seeds.length),
     statusDiff:previous.filter((x,i)=>x.outcome!==core[i].outcome).length,
     winsLost:previous.filter((x,i)=>x.outcome==="win"&&core[i].outcome!=="win").length,
     winsGained:previous.filter((x,i)=>x.outcome!=="win"&&core[i].outcome==="win").length,
     timeAbsoluteDelta:distribution(previous.map((x,i)=>Math.abs(x.time-core[i].time))),
     hpAbsoluteDelta:distribution(previous.map((x,i)=>Math.abs(x.hp-core[i].hp)))};
 }
 const phaseStats=Array.from({length:3},(_,i)=>Object.fromEntries(["durationSeconds","emptySeconds","exactlyOneEnemySeconds","multiEnemySeconds","enemySeconds","legalTargetMisses","hits","peak","effectiveRoots","cooldownReadyOpportunities","cooldownReadyWithoutTarget","readySkillSeconds","noTargetReadySkillSeconds"].map(k=>[k,distribution(core.map(x=>x.phases[i][k]))])));
 report[def.id]={...def,declaredFixedSteps:steps,canonObserverCadence:.125,candidateCatalog:battleCatalog.basis,
  seeds,archivalRowsLiveVerifiedPerStep:4,observerReplays:checked,comparison,phaseStats,
  pressure:Object.fromEntries(["pendingPeak","projectilePendingPeak","summonPeak","instantaneousPeak","framePeak","hits","nativeNoTarget","lockedTargetLost","invalidImpact","roots","effectiveRoots","cooldownReadyOpportunities","cooldownReadyWithoutTarget","readySkillSeconds","noTargetReadySkillSeconds"].map(k=>[k,distribution(core.map(x=>x[k]))])),core};
}
const out={pin:"af847d493895db9a71b130b4d4a69ea2468e5a45",oldFixedStepSha256:before,precisionSha256:digest("./battle-precision-model.mjs"),catalogSha256:catalog,
 status:"正式邏輯步長未定；舊模型四個數字是計算步長，新代理四個數字是觀測幀間隔。納秒事件鐘比較參考，非遊戲正式引擎。",counts,report};
const raw=JSON.stringify(out)+"\n";
if(process.argv[2])fs.writeFileSync(process.argv[2],raw);
else process.stdout.write(raw);
