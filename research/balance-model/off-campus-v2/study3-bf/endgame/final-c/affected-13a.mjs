import fs from 'node:fs';
import {normalizeBuild,modelFingerprint} from '../../../catalog.mjs';
import {loadConfig,makeInput,runJobs} from '../../runner.mjs';
const v='endgame-C-ultimate-p1',config=loadConfig('endgame/candidates.json#'+v),builds={...JSON.parse(fs.readFileSync('builds-v3.json')),...JSON.parse(fs.readFileSync('endgame/career-builds.json'))};
let paths=fs.readdirSync('endgame').filter(x=>/^(pilot|holdout|curve|growth|curve-growth|fine)-endgame-C-ultimate-p1\.jsonl$/.test(x)).map(x=>'endgame/'+x).concat(['endgame/final-c/balanced.results.jsonl','endgame/final-c/casual.results.jsonl']);
let rows=paths.flatMap(p=>fs.readFileSync(p,'utf8').trim().split('\n').map(JSON.parse).map(r=>({...r,oldPath:p})));
let jobs=[],old=[],unaffected={no13AIV:0,withinOldBound:0};
for(let r of rows){
 let player=r.player??builds[r.build];if(!player)throw Error('no player');
 let player13A=player.ranks?.['13A']===4,enemy13A=r.stage===180;
 if(!player13A&&!enemy13A){unaffected.no13AIV++;continue;}
 let n=normalizeBuild(player),pv=2*8*(1+(n.gear.reach??0))/(4.5*(1+(n.gear.speed??0)))+3*r.step;
 // Worst-case physical round trip plus rounding; intersection retry started .7s after root.
 let bound=Math.max(player13A?pv:0,enemy13A?2*8/4.5+3*r.step:0);
 let oldDeadline=.7+300*r.step;
 if(bound<=oldDeadline){unaffected.withinOldBound++;continue;}
 let b=r.build??(r.career.policy+'-w'+r.career.week+'-s'+r.stage);
 jobs.push({stage:r.stage,build:b,player,seed:r.seed,step:r.step,purpose:'13A-repair|'+r.inputHash,observation:'debug'});
 old.push({oldPath:r.oldPath,oldInputHash:r.inputHash,oldModel:r.modelHash,build:b,stage:r.stage,seed:r.seed,step:r.step,bound,oldDeadline,player13A,enemy13A,oldOutcome:r.outcome,oldDigest:r.authorityDigest,oldTime:r.time,oldHp:r.hp,oldMinHp:r.minHp});
}
fs.writeFileSync('endgame/final-c/affected-13a-index.json',JSON.stringify({newModel:modelFingerprint(),total:rows.length,unaffected,affected:old},null,2));
fs.writeFileSync('endgame/final-c/13a-regression-jobs.json',JSON.stringify(jobs,null,2));
console.log('affected',old.length,'unaffected',unaffected,old.map(x=>[x.build,x.stage,x.step,x.oldOutcome]));
const res=await runJobs({config,jobs,builds,output:'endgame/final-c/13a-regression-results.jsonl',workers:2,onRow:r=>console.log(r.build,r.stage,r.step,r.outcome,r.time,r.hp,r.minHp)});
fs.writeFileSync('endgame/final-c/13a-regression-summary.json',JSON.stringify({counts:res.counts,workers:res.workers,wallMs:res.wallMs},null,2));
