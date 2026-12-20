// Reproducible step/control sensitivity; an event proxy is not device profiling.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {simulateBattle, battleCatalog, battleSkills, makeGear, makeRandom, enemyTypes} from "./battle-integrated-model.mjs";
const hashes=Object.fromEntries(["battle-integrated-model.mjs","battle-integrated-candidates.json"].map(f=>[f,createHash("sha256").update(readFileSync(new URL(f,import.meta.url))).digest("hex")]));
const steps=[.5,.25,.125,.0625];
const regimes={
 "archival-cutoff":{hardWindow:8,hardMultipliers:[1,.5,.25,0],bossSlowFactor:.4,displacementFactor:1,displacementMax:2},
 "short-recovery":{hardWindow:5,hardMultipliers:[1,.6,.3,0],bossSlowFactor:.5,displacementFactor:1,displacementMax:2},
 "conservative":{hardWindow:11,hardMultipliers:[1,.4,.15,0],bossSlowFactor:.2,displacementFactor:.65,displacementMax:1.25}
};
const allItems=battleCatalog.items.map(x=>x.id);
const build=(ids,rank,gear={},items=[],spec="直擊")=>({ranks:Object.fromEntries(ids.map(x=>[x,rank])),gear,items,spec});
const builds={
 beginner:build(["01A"],1),
 mixed:build(["01A","07B","09A","10A","14A","24B","37B"],2,makeGear(2,"coverage",1),[],"持續"),
 control:build(["06A","07A","07B","12A","20A","30A","30B","35A","35B","36A","36B"],4,makeGear(4,"tempo",1.12),["07D","20D","30D","35D","36D"],"持續"),
 stress:build(battleSkills.map(x=>x.id),4,makeGear(4,"crit",1.23),allItems,"直擊")
};
const scenario={
 beginner:{total:16,hp:74,attack:18,bossHp:1100,bossAttack:66,mix:["mob","pack"]},
 mixed:{total:85,hp:950,attack:45,bossHp:9500,bossAttack:176,mix:["mob","pack","tank","caster","striker"]},
 control:{total:180,hp:1740,attack:73,bossHp:39000,bossAttack:282,mix:["pack","striker","tank","caster","mob"]},
 stress:{total:224,hp:4700,attack:125,bossHp:380000,bossAttack:470,mix:["pack","striker","tank","caster","mob"]}
};
function makeEncounter(key,seed,scale=1){
 const rule=scenario[key], rng=makeRandom(seed^0xff015db8);
 const mobs=Array.from({length:rule.total},(_,i)=>{
   const type=rule.mix[Math.floor(rng()*rule.mix.length)], form=enemyTypes[type];
   return {at:Math.floor(i*119.6/rule.total*16)/16,type,hp:rule.hp*form.hp*(.9+.2*rng())*scale,attack:rule.attack*form.atk*scale,cd:form.cd,speed:form.speed,reach:form.hit,distance:9.25+rng()*3.5};
 });
 const boss={type:"boss",hp:rule.bossHp*(.97+.06*rng())*scale,attack:rule.bossAttack*scale,cd:2.8,reach:2.2,speed:1.45,distance:10+rng()*2};
 return {mobs,boss};
}
const labels=["win","death","timeout"];
const distribution=xs=>{
 const v=[...xs].sort((a,b)=>a-b),p=x=>v[Math.floor(x*(v.length-1))]??null;
 return {n:v.length,mean:v.reduce((a,b)=>a+b,0)/v.length,min:p(0),p10:p(.1),p50:p(.5),p90:p(.9),max:p(1)};
};
function toRow(result){
 const {outcome,time,hp,healthRatio,killedMobs,bossDeath,peak,idleSeconds,idleBefore90Seconds,evt,damage}=result;
 return {outcome,time,hp,healthRatio,killedMobs,bossDeath,peak,idleSeconds,idleBefore90Seconds,native:evt.P+evt.T+evt.S,terminal:evt.I,
   rejectedControl:evt.Q,peakPerTick:evt.peakPerTick,pending:evt.pendingPeak,projectilesPending:evt.projectilePendingPeak,
   summons:evt.summonPeak,skippedConditional:evt.unsupportedConditionalSegments,damageTaken:result.phases.reduce((acc,x)=>acc+x.taken,0),
   healing:evt.heal,actualDamage:Object.values(damage).reduce((a,b)=>a+b,0)};
}
function wilson(count,n){
 const z=1.959963984540054,p=count/n,den=1+z*z/n,d=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));
 return [(p+z*z/(2*n)-d)/den,(p+z*z/(2*n)+d)/den];
}
function summary(values,ref){
 const wins=values.filter(r=>r.outcome==="win").length;
 const keys=Object.keys(values[0]).filter(k=>k!=="outcome");
 const stats=Object.fromEntries(keys.map(k=>[k,distribution(values.map(x=>x[k]).filter(Number.isFinite))]));
 return {wins,n:values.length,wilson95:wilson(wins,values.length),outcomes:Object.fromEntries(labels.map(k=>[k,values.filter(x=>x.outcome===k).length])),
   outcomesDiffer:values.reduce((n,x,i)=>n+Number(x.outcome!==ref[i].outcome),0),
   deltaAbsolute: Object.fromEntries(["time","hp","actualDamage","idleSeconds","killedMobs","rejectedControl"].map(k=>[k,distribution(values.map((x,i)=>Math.abs(x[k]-ref[i][k])))])),stats};
}
function run(){
 const seedFn=makeRandom(98182549), seeds=Array.from({length:64},()=>Math.floor(seedFn()*2**32)>>>0);
 const rawSteps={}, stepChecks={}, rawControl={}, controlChecks={};
 for(const key of Object.keys(builds)){
   const encounters=seeds.map(s=>makeEncounter(key,s));rawSteps[key]={};
   for(const step of steps)rawSteps[key][step]=seeds.map((seed,i)=>toRow(simulateBattle({player:builds[key],encounter:encounters[i],seed,step,catalog:battleCatalog})));
   stepChecks[key]=Object.fromEntries(steps.map(step=>[step,summary(rawSteps[key][step],rawSteps[key][.0625])]));
   if(key!=="control"&&key!=="stress")continue;
   rawControl[key]={};
   for(const [regime,control] of Object.entries(regimes)){
     rawControl[key][regime]=control===regimes["archival-cutoff"]?rawSteps[key][.125]
       :seeds.map((seed,i)=>toRow(simulateBattle({player:builds[key],encounter:encounters[i],seed,step:.125,catalog:battleCatalog,control})));
   }
   controlChecks[key]=Object.fromEntries(Object.entries(rawControl[key]).map(([r,v])=>[r,summary(v,rawControl[key]["archival-cutoff"])]));
 }
 return {status:"未定案候選代理；非正式關卡、瀏覽器效能或真人試玩。最細步長只作配對參照。",hashes,
  input:{steps,referenceStep:.0625,controlStep:.125,scenarios:scenario,builds,seeds,regimes},
  counts:{uniqueSeeds:seeds.length,stepBattles:64*4*4,newControlBattles:64*2*2,reusedControlBattles:64*2},stepChecks,controlChecks,rawSteps,rawControl};
}
function withBoundary(result){
 const rng=makeRandom(4431825),seeds=Array.from({length:64},()=>Math.floor(rng()*2**32)>>>0);
 const scenarios=[{key:"beginner",scale:.88},{key:"control",scale:1.20}];
 const raw={}, summaries={};
 for(const {key,scale} of scenarios){
   const encounters=seeds.map(seed=>makeEncounter(key,seed,scale));
   raw[key]={};
   for(const step of steps)raw[key][step]=seeds.map((seed,i)=>toRow(simulateBattle({player:builds[key],encounter:encounters[i],seed,step,catalog:battleCatalog})));
   summaries[key]=Object.fromEntries(steps.map(step=>[step,summary(raw[key][step],raw[key][.0625])]));
 }
 result.counts.boundaryUniqueSeeds=seeds.length;result.counts.boundaryBattles=64*2*4;
 result.boundary={selection:"以原種子中的12個做單變量探勘；此表採未參與原選擇的64個新種子。敵方生命與攻擊用同倍率，非調整玩家基礎值或正式關卡。",seeds,scenarios,summaries,raw};
 return result;
}
const output=process.argv[2], augment=process.argv[3]==="--add-boundary-to-pinned-run";
if(augment&&!output)throw new Error("須提供現有結果路徑");
const initial=augment?JSON.parse(readFileSync(output,"utf8")):run();
if(JSON.stringify(initial.hashes)!==JSON.stringify(hashes))throw new Error("既有證據與現行模型、候選表不同");
const result=withBoundary(initial);
if(output)writeFileSync(output,JSON.stringify(result)+"\n");
else console.log(JSON.stringify(result));
