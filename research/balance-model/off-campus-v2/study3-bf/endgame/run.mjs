import fs from 'node:fs';
import {loadConfig,runJobs,makeInput,buildEncounter,piece} from '../runner.mjs';
import {modelFingerprint,sourceFingerprint} from '../../catalog.mjs';
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const a=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
let builds={...json('builds-v3.json'),...json('endgame/career-builds.json')};
let jobs=json(a.jobs);let versions=[...new Set(jobs.map(j=>j.version))];
let outputs=[];
const cache=a.cache?.split(',')??[];
for(let version of versions){
 let config=loadConfig((version==='v3c-195-alternative'?'candidate-versions.json':'endgame/candidates.json')+'#'+version);
 let target=a.out+'-'+version+'.jsonl';
 let r=await runJobs({config,jobs:jobs.filter(j=>j.version===version).map(j=>({...j,purpose:version+'|'+j.purpose})),builds,output:target,workers:Number(a.workers??2),cacheFiles:cache,onRow:(x,reused)=>console.log(version,x.stage,x.build,x.step,x.seed,x.outcome,x.time.toFixed(2),x.minHp?.toFixed(1),x.received?.toFixed(0),x.healed?.toFixed(0),reused?'reuse':'')});
 fs.writeFileSync(target+'.summary.json',JSON.stringify({counts:r.counts,workers:r.workers,wallMs:r.wallMs},null,2));outputs.push({version,counts:r.counts,wallMs:r.wallMs});
}
console.log('DONE',outputs)
