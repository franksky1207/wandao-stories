// Read-only comparison baseline for the second B8–B10 study.
// This decodes committed evidence, not a rerun of batches 1–7.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
const read=name=>readFileSync(new URL(name,import.meta.url));
const load=name=>JSON.parse(read(name));
const digest=name=>createHash("sha256").update(read(name)).digest("hex");
const unzip=b=>JSON.parse(gunzipSync(Buffer.from(b,"base64")));
const pr=(a,p=.5)=>a.length?a.toSorted((a,b)=>a-b)[Math.floor((a.length-1)*p)]:null;
const summarize=a=>({n:a.length,p10:pr(a,.1),p50:pr(a),p90:pr(a,.9)});
const stage="battle-stages-results.json", step="battle-integrated-step-results.json", life="lifecycle-final-results.json";
const p=load(stage), u=load(step), l=load(life), d=unzip(p.packed), lives=unzip(l.raw.lives);
const col=k=>p.fields.indexOf(k);
const primary=p.summary.filter(x=>/^stage-\d+$/.test(x.id));
assert.equal(primary.length,200);
for(const x of p.summary) {
 assert.equal(d[x.id].length,x.n);
 for(const [name,count] of Object.entries(x.outcomes))
  assert.equal(d[x.id].filter(y=>y[0]===name).length,count);
}
assert.equal(lives.length,l.exercises);
assert.equal(lives.reduce((n,x)=>n+x.final.fought,0),l.battleAttempts);
const points=[1,25,28,31,50,60,75,100,125,150,175,200];
const interval=(lo,hi)=>{
 const selected=primary.filter(x=>lo<=x.stage&&x.stage<=hi);
 return {lo,hi,emptyStages:summarize(selected.map(x=>x.bounds.emptyPreBoss[4]).filter(Number.isFinite)),
  oneOrNone:"原研究沒有儲存一敵曝光，不能由無敵時間推估",
  earlyEmpty: selected.filter(x=>x.bounds.emptyPreBoss[4]>.25).map(x=>x.stage),
  difficulties:selected.filter(x=>x.win<.5).map(x=>({stage:x.stage,result:x.outcomes,n:x.n}))};
};
const firstClears=lives.filter(c=>c.first.battle200);
const control=u.boundary?.summaries??{};
const quantify=[.5,.25,.125,.0625].map(step=>{
 const archived=x=>Math.max(0,Math.ceil(x/step-1e-9))*step;
 const x={step,enemyAttack:{interval:2.8,effective:archived(2.8)},freeze:{duration:.65,effective:archived(.65)},cast:{interval:1.4,effective:archived(1.4)}};
 x.enemyAttack.driftAfter20=20*(x.enemyAttack.effective-x.enemyAttack.interval);
 x.cast.driftAfter20=20*(x.cast.effective-x.cast.interval);
 return x;
});
const results={run:"archive decode only",base:"af847d493895db9a71b130b4d4a69ea2468e5a45",
  hashes:Object.fromEntries([stage,step,life,"../../遊戲玩法構想.md","../../學院能力規模研究.md","../../研習數值系統研究.md","battle-integrated-candidates.json"].map(k=>[k,digest(k)])),
  stageTrials:p.trials,firstClears:l.exercises,stages:points.map(n=>{
   const w=primary[n-1],c=p.configs[p.selected][n-1];return {stage:n,n:w.n,bossHP:c.bossHp,bossAttack:c.bossAttack,mobs:c.count,pctWin:w.win,
    time:w.bounds.time[4],hp:w.bounds.healthRatio[4],empty:w.bounds.emptyPreBoss[4],topEnemies:w.bounds.peak[6],outcome:w.outcomes};
  }),intervals:[interval(1,40),interval(41,100),interval(101,150),interval(151,200)],
  end: p.summary.filter(x=>x.stage===200&&x.id.startsWith("route-200")).map(x=>({id:x.id,n:x.n,win:x.outcomes.win,time:x.bounds.time[4]})),
  timingBoundary:control, archivedCeilBias:quantify, vsLife: {
   lived:l.exercises,battleAttempts:l.battleAttempts, clears:firstClears.length,
   clearBeforeGearIV:firstClears.filter(x=>!x.first.threeIV||x.first.battle200.week<x.first.threeIV.week).length,
   clearBeforeAllSkillIV:firstClears.filter(x=>!x.first.allSkillsIV||x.first.battle200.week<x.first.allSkillsIV.week).length,
   finish:summarize(firstClears.map(x=>x.first.battle200.week))
  }, caveat:"此為原研究的歷史比較，不混用新時鐘的占用率、限定配裝勝率或敵人刻度。"};
console.log(JSON.stringify(results));
