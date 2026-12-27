import {loadConfig,buildEncounter,piece,merged,makeInput} from '../runner.mjs';
import {enemy,stableJSON,modelFingerprint,sourceFingerprint} from '../../catalog.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const candidates=JSON.parse(readFileSync('endgame/candidates.json','utf8'));
const base=loadConfig('candidate-versions.json#v3c-195-alternative');
const clean=e=>({...e,waves:e.waves.map(w=>({...w,actors:w.actors.map(({hp,attack,...a})=>a)}))});
const seq=(c)=>Array.from({length:200},(_,i)=>{
 const s=i+1,e=buildEncounter(c,s),actors=e.waves.flatMap(w=>w.actors),boss=actors.find(a=>enemy(a.enemyId).kind==='boss'),regular=actors.filter(a=>enemy(a.enemyId).kind!=='boss');
 let f=c.formula;let stats={};for(let k of ['regular','boss'])for(let v of ['hp','attack'])stats[k+'_'+v]=piece(s,f.anchors,f[k][v]);
 return {stage:s,...stats,bossId:boss?.enemyId??null,bossActualHP:boss?.hp??null,bossActualATK:boss?.attack??null,actorCount:actors.length,waveCount:e.waves.length,regularHPsum:regular.reduce((a,b)=>a+b.hp,0),regularATKsum:regular.reduce((a,b)=>a+b.attack,0),totalHP:actors.reduce((a,b)=>a+b.hp,0)};
});
const original=seq(base);let result={base:'v3c-195-alternative',modelHash:modelFingerprint(),sourceHash:sourceFingerprint,metricCaveat:'Total HP and sum of regular base ATK are static workload measures, not DPS, survival or clearance probability.',original,candidates:{}};
for(let k of Object.keys(candidates)){
 const c=loadConfig('endgame/candidates.json#'+k);
 assert.equal(stableJSON(c.params),stableJSON(base.params));assert.equal(stableJSON(c.formula.classFactors),stableJSON(base.formula.classFactors));assert.equal(stableJSON(c.stageOverrides),stableJSON(base.stageOverrides));
 let rows=seq(c);let maxStep={};let localDecrease=[];
 for(let i=0;i<200;i++){
  let s=i+1,b=buildEncounter(base,s),a=buildEncounter(c,s);
  assert.equal(stableJSON(clean(a)),stableJSON(clean(b)));
  if(s<=35)assert.equal(stableJSON(a),stableJSON(b));
  for(let stat of ['regular_hp','regular_attack','boss_hp','boss_attack']){
   if(i){assert.ok(rows[i][stat]>=rows[i-1][stat],k+' '+s+' '+stat);let rate=rows[i][stat]/rows[i-1][stat];if(!maxStep[stat]||rate>maxStep[stat].ratio)maxStep[stat]={stage:s,ratio:rate};}
   rows[i][stat+'_ratio']=rows[i][stat]/original[i][stat];
  }
  rows[i].totalHPRatio=rows[i].totalHP/original[i].totalHP;
  if(i&&i%5===4&&i>=9&&rows[i].bossActualATK<rows[i-5].bossActualATK)localDecrease.push({stage:s,old:rows[i-5].bossActualATK,new:rows[i].bossActualATK});
 }
 result.candidates[k]={unchangedRosterStages:200,unchangedFullEncounters:35,monotoneBaseStats:true,unchangedParams:true,bossAttackLocalDecreases:localDecrease,maxPerStageGrowth:maxStep,rows};
}
writeFileSync('endgame/curve-check.json',JSON.stringify(result,null,2)+'\n');
console.log('verified 3×200 structural equality; 3×35 exact encounters unchanged; all four base curves monotone');
