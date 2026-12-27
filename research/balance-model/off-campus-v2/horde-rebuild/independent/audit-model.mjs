import fs from 'node:fs';import assert from 'node:assert/strict';
import {candidate} from '../B/generate.mjs';
import {evaluate,makeInput} from '../../study3-bf/runner.mjs';
import {normalizeBuild} from '../../catalog.mjs';
import {simulateBattle as official} from '../../../../../src/battle/engine/model.mjs';
import {formalParams,buildFormalEncounter,formalStageConfig} from '../../../../../src/battle/engine/formal-stages.mjs';
const builds=JSON.parse(fs.readFileSync(new URL('../career/ownership-builds.json',import.meta.url))),c=candidate('BplusMicro');
const output=new URL('./model-result.json',import.meta.url);
const out=process.argv.includes('--append-growth')?JSON.parse(fs.readFileSync(output)): {version:formalStageConfig.version,scope:'actual simulations independent of A/B candidate design: fixed formal .0125 with legal growth witness, paired .025 low/near decisions; exact research/formal outcomes and legacy-independent seed runs',rows:[]};
const tests=process.argv.includes('--append-growth')?[{stage:1,build:'balanced-2026122702-w52',seed:2026122789,step:.0125}]:[
 {stage:1,build:'balanced-2026122702-first-eligible',seed:2026122789,step:.0125},
 {stage:1,build:'story-2026122702-first-eligible',seed:2026122789,step:.0125},
 {stage:1,build:'gear-2026122702-w13',seed:2026122789,step:.0125},
 {stage:1,build:'balanced-2026122702-w26',seed:2026122789,step:.0125},
 {stage:1,build:'balanced-2026122702-first-eligible',seed:2026122789,step:.025},
 {stage:1,build:'balanced-2026122702-w26',seed:2026122789,step:.025},
 {stage:100,build:'balanced-2026122701-w104',seed:2026122701,step:.0125},
 {stage:200,build:'balanced-2026122701-w520',seed:2026122701,step:.0125},
];
for(const test of tests){
 const {stage,build,seed,step}=test;
 const player=builds[build],normalized=normalizeBuild(player);assert.ok(normalized.entryEligible&&normalized.progressWitnessChecked);
 let r=evaluate(c,test,builds,makeInput(c,test,builds));let t=performance.now();
 let f=official({player,encounter:buildFormalEncounter(stage),params:{...formalParams,step},seed,observation:'minimal'});let officialMs=performance.now()-t;
 assert.equal(r.authorityDigest,f.authorityDigest);assert.equal(r.outcome,f.outcome);assert.equal(r.reason,f.reason);assert.equal(r.time,f.time);assert.equal(r.hp,f.playerHp);assert.deepEqual(r.counts,f.counts);
 const row={...test,rankCount:normalized.skills.length,rankSum:normalized.skills.reduce((a,s)=>a+s.tier,0),items:normalized.items.length,inputHash:r.inputHash,sourceHash:r.sourceHash,modelHash:r.modelHash,authorityDigest:r.authorityDigest,outcome:r.outcome,reason:r.reason,time:r.time,hp:r.hp,maxHp:r.maxHp,counts:r.counts,stats:r.stats,playerStats:r.playerStats,researchMs:r.wallMs,officialMs,parity:true};
 out.rows.push(row);fs.writeFileSync(output,JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({stage,build,step,outcome:r.outcome,k:r.counts.killed,time:r.time,hp:r.hp,researchMs:r.wallMs,officialMs,parity:true}));
}
