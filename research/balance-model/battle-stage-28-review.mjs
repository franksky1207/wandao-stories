// Targeted follow-up to the early-stage sensitivity, without changing the canonical research map.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {simulateBattle} from "./battle-integrated-model.mjs";
import {makeStage,makeEncounter,makeProfile,seeds} from "./battle-stages.mjs";
const hash=f=>createHash("sha256").update(readFileSync(new URL(f,import.meta.url))).digest("hex");
const base=makeStage(28),rows=[];
const match=seeds.slice(64,96);
for(const player of ["hybrid","survival","aoe","single"]){
 const profile=makeProfile(28,player);
 for(const hpMultiplier of [1,.8,.65]) for(const step of [.25,.0625]) {
   const stage={...base,bossHp:Math.round(base.bossHp*hpMultiplier)};
   const raw=match.map(seed=>{
    const r=simulateBattle({seed,step,player:profile,encounter:makeEncounter(stage,seed)});
    assert.ok(r.time<=180&&r.planned===base.count+1);
    if(r.outcome==="win")assert.ok(r.time>=120&&r.hp>0&&r.remaining===0);
    return [r.outcome,r.time,r.hp,r.bossDeath,r.remaining];
   });
   const wins=raw.filter(x=>x[0]==="win").length;
   rows.push({player,hpMultiplier,bossHp:stage.bossHp,step,wins,n:raw.length,raw});
 }
}
console.log(JSON.stringify({stage:28,id:base.archetype,method:"同一關同款配裝和種子；只改固定王血（不改已封存候選）及邏輯步長。取未用於早期補驗的第65至96個種子。",seeds:match,
 fields:["outcome","time","hp","bossDeath","remaining"],runs:rows.length*match.length,rows,
 source:Object.fromEntries(["battle-integrated-model.mjs","battle-integrated-candidates.json","battle-stages.mjs"].map(f=>[f,hash(f)]))}));
