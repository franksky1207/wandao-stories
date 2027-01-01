// Small read-only B3 study, not a balance change or new gameplay policy.
// Run from repository: node research/cd-remainder-phase1/spec/compare.mjs
import fs from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {normalizeBuild,affixBaseline,effectiveGear,modelFingerprint,catalog} from "../../../src/battle/engine/catalog.mjs";
import {createBattleSession,createContext} from "../../../src/battle/engine/model.mjs";
import {formalParams,buildFormalEncounter} from "../../../src/battle/engine/formal-stages.mjs";

const root=new URL("../../../",import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),"utf8"));
const sha=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const ownFile="research/balance-model/off-campus-v2/horde-rebuild/career/ownership-builds.json";
const quickFile="research/balance-model/off-campus-v2/horde-rebuild/career/quick-profiles.json";
const own=read(ownFile), quick=read(quickFile);
const specList=["直擊","召喚","持續"], familyList=["P","S","T","I"], familyCategory={P:"直擊",S:"召喚",T:"持續"};
const tally=()=>Object.fromEntries(familyList.map(k=>[k,{n:0,raw:0,actual:0,eligibleBaseRaw:0}]));
// Single fixed hit proves type arithmetic on actual runtime (not mocked formula).
// No transforms to production modules; use existing isolated context API.
const formula=[];
for(const tier of [1,2,3,4])for(const q of [.75,1,1.25]){
 const typ=affixBaseline("typ",tier,false)*q;
 for(const spec of specList){
  const c=createContext({seed:12345});
  const p=c.addActor({id:"player",kind:"player",team:"player",x:.5,y:.85,hp:1150,attack:108,spec,gear:effectiveGear({typ}).effective});
  const t=c.addActor({id:"dummy",team:"enemy",kind:"enemy",x:.5,y:.35,hp:100000,attack:0});
  const hit=Object.fromEntries(familyList.map(f=>[f,c.damage(p,t,100,{family:f,canCrit:false,canDodge:false}).raw]));
  for(const f of familyList)assert.ok(Math.abs(hit[f]-108*(familyCategory[f]===spec?1+typ:1))<1e-8);
  formula.push({tier,q,typ,spec,hit});
 }
}

// Uses actual existing legal ownership snapshots and the official immutable 200-stage roster.
// Run only the opening sample of each battle (no full battle replay or simulated career).
const cases=[
 {name:"no-affix-control",build:quick.profiles["1"].player,stage:1,seed:quick.profiles["1"].seed,until:12},
 {name:"mid-19-learned-with-typ",build:own["gear-2026122702-w52"],stage:50,seed:2026122728,until:12},
 {name:"late-64-learned-with-typ",build:quick.profiles["198"].player,stage:198,seed:quick.profiles["198"].seed,until:12},
];
const observed=[];
for(const x of cases){
 const n=normalizeBuild(x.build), t=n.rawGear.typ??0;
 assert(n.entryEligible&&n.progressWitnessChecked);
 const runs=[];
 for(const spec of specList){
  const p={...x.build,spec};
  const sums=tally(), h=createHash("sha256"), s=createBattleSession({player:p,encounter:buildFormalEncounter(x.stage),params:formalParams,seed:x.seed,emitEvents:true});
  let at=performance.now();
  // Consume incremental emitted hits; avoid memory bloat from the large early wave count.
  for(let i=1;i<=x.until&&!s.done;i++){
   s.advanceTo(i);
   for(const e of s.drainEvents())if(e.type==="hit"&&e.ownerId==="player"&&familyList.includes(e.family)){
    const row=sums[e.family];
    row.n++;row.raw+=e.raw;row.actual+=e.actual;
    if(familyCategory[e.family]&&e.rawAmount===undefined)row.eligibleBaseRaw+=e.raw/(familyCategory[e.family]===spec?1+t:1);
    h.update(JSON.stringify([e.t,e.family,e.raw,e.actual,e.targetId])+"\n");
   }
  }
  const snap=s.snapshot();
  // Freeze the hit-event stream: compare conditional expected issued raw damage, NOT counterfactual
  // kills/actual damage/Hp, since changing damage changes later events/overkill.
  const baseline=Object.values(sums).reduce((k,row)=>k+row.raw,0)-t*(sums.P.eligibleBaseRaw*(spec==="直擊"?1:0)+sums.S.eligibleBaseRaw*(spec==="召喚"?1:0)+sums.T.eligibleBaseRaw*(spec==="持續"?1:0));
  const bonus=Object.fromEntries(specList.map((q,i)=>[q,t*sums[familyList[i]].eligibleBaseRaw]));
  const frozen={baseRaw:baseline,bonus,conditionalRaw:Object.fromEntries(specList.map(q=>[q,baseline+bonus[q]])),allTypeFullRaw:baseline+Object.values(bonus).reduce((a,b)=>a+b,0),allType2over3Raw:baseline+Object.values(bonus).reduce((a,b)=>a+b,0)*2/3};
  runs.push({spec,actualSimSeconds:snap.time,done:snap.done,outcome:snap.outcome??null,counts:snap.counts,playerHp:snap.playerHp,playerMaxHp:snap.playerMaxHp,playerHits:sums,hitDigest:h.digest("hex"),frozenEventStream:frozen,wallMs:Math.round(performance.now()-at)});
  s.dispose();
 }
 if(!t)assert.equal(new Set(runs.map(q=>q.hitDigest)).size,1);
 observed.push({name:x.name,stage:x.stage,seed:x.seed,until:x.until,originalSpec:n.spec,typ:t,skillCount:n.skills.length,items:n.items.length,buildSha:sha(x.build),ranks:x.build.ranks,runs});
}
const normalizedOwn=Object.values(own).map(x=>normalizeBuild(x));
// Candidate nominal automatic type: sum one listed segment coefficient / base cooldown
// by family for actually learned active skill ranks. This is the old 3D/E one-target
// research index (not DPS); each root may miss and periodic/quantity effects vary.
const nominalSkills=skills=>{
 const scores={P:0,S:0,T:0};
 for(const sk of skills)for(const line of sk.segments)if(Object.hasOwn(scores,line.eventFamily)&&line.coefficientPct>0)scores[line.eventFamily]+=line.coefficientPct/sk.cd;
 const chosen=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]||familyList.indexOf(a)-familyList.indexOf(b))[0];
 return {scores,chosen,category:familyCategory[chosen]};
};
const nominalOwnership=Object.entries(own).map(([name,p])=>{const b=normalizeBuild(p);return {name,original:b.spec,typ:b.rawGear.typ??0,...nominalSkills(b.skills)}});
const nominalQuicks=Object.entries(quick.profiles).map(([stage,p])=>{const b=normalizeBuild(p.player);return {stage,original:b.spec,typ:b.rawGear.typ??0,...nominalSkills(b.skills)}});
const singleRank1=catalog.skills.filter(s=>s.tier===1).map(s=>{const k=nominalSkills([s]);return {id:s.id,active:s.canDamage,families:Object.keys(k.scores).filter(f=>k.scores[f]>0),...k}});
assert.equal(nominalOwnership.filter(x=>x.typ>0&&x.original!==x.category).length,0);
assert.equal(nominalQuicks.filter(x=>x.typ>0&&x.original!==x.category).length,0);
const manifest={scope:"read-only B3; 36 formula groups × 4 families, 9 × 12s opening slices, no complete stages or official rebalancing; synthetic fixed hit != full game, frozen stream alternatives are arithmetic, not simulated gameplay",modelFingerprint:modelFingerprint(),ownershipCount:normalizedOwn.length,ownershipSpec:Object.fromEntries(specList.map(s=>[s,normalizedOwn.filter(x=>x.spec===s).length])),ownershipWithTyp:normalizedOwn.filter(x=>x.rawGear.typ>0).length,quickWithTyp:Object.entries(quick.profiles).filter(([_,p])=>normalizeBuild(p.player).rawGear.typ>0).map(([k])=>Number(k)),quickSpec:Object.fromEntries(specList.map(s=>[s,[...Object.values(quick.profiles),quick.insufficient].filter(x=>x.player.spec===s).length])),formula,observed,nominalOwnership,nominalQuicks,singleRank1};
console.log(JSON.stringify(manifest,null,2));
