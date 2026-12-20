// Context-only owned power bracket for late optional seams; no player or enemy rule edits.
import {readFileSync,writeFileSync} from 'node:fs';
import {makeCurveLoadout} from './curve-loadouts.mjs';
import {makeFinalCEncounter,makeFinalCStage,BASIS} from './battle-c-final-stage-baseline.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const catalog=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url)));
const gseed=1492819207, stages=[119,120,165,166,181,182,183,184,194,195,199,200], seeds=[2287212203,141598123], results=[];
for(const k of ['ivOrdinary','ivPerfect']){
 const p=makeCurveLoadout(k,gseed).combat;
 for(const s of stages)for(const seed of seeds){
   const r=simulateBattle({player:p,encounter:makeFinalCEncounter(s,seed),catalog,seed,step:.125});
   results.push({kind:k,stage:s,seed,outcome:r.outcome,time:r.time,hp:r.healthRatio,planned:makeFinalCStage(s).count,kills:r.killedMobs,peak:r.peak,bossDeath:r.bossDeath,
   phases:r.phases.map(x=>({seconds:x.durationSeconds,damage:x.damage,taken:x.taken,heal:x.heal}))});
 }
}
writeFileSync(process.argv[2]??'battle-c-final-seam-ceilings.json',JSON.stringify({basis:BASIS,gseed,seeds,results,scope:'One fixed legally generated ordinary IV 80/40 and one mathematical upper bound across all shown neighboring stages. Small context study only, not a loss-rate estimate.'})+'\n');
console.log(results.length);
