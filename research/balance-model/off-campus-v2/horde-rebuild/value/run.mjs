import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=path.dirname(fileURLToPath(import.meta.url));
const arg=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const root=arg.root??'/tmp/horde-career-frozen/research/balance-model/off-campus-v2';
const configPath=arg.config??'/tmp/horde-career-frozen-config.json';
const imp=p=>import(pathToFileURL(path.resolve(root,p)).href);
const {loadConfig,runJobs,makeInput}=await imp('study3-bf/runner.mjs');
const {normalizeBuild,sourceFingerprint,modelFingerprint,stableJSON}=await imp('catalog.mjs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sha=x=>createHash('sha256').update(x).digest('hex');
const config=loadConfig(configPath);
const builds=read(path.join(root,'horde-rebuild/career/ownership-builds.json'));
const source=path.join(root,'study3-bf/gear-study.json.gz'),gear=JSON.parse(gunzipSync(fs.readFileSync(source)));
const gearMeta={};
for(let i of [0,1])for(let quality of ['ordinary','reasonable','high','theory']){
 const row=quality==='theory'?gear.theory:gear.rows[i][quality];
 const id='quality-'+i+'-'+quality,player={...gear.commonBuild,equipment:row.equipment};
 let nb=normalizeBuild(player);assert.ok(nb.entryEligible&&nb.progressWitnessChecked&&nb.skills.length===64&&nb.items.length===40&&nb.equipment.length===3);
 builds[id]=player;gearMeta[id]={quality,sourceRowIndex:i,sourceRollSeed:row.seed,supportSupremum:quality==='theory',maxHp:nb.maxHp,qualityMean:row.quality,damageExpectFactor:row.damageExpectFactor,cdThroughputFactor:row.cooldownThroughputFactor,dodge:row.dodge,ledger:row.ledger?{craftTransactions:row.ledger.craftTransactions,washTransactions:row.ledger.washTransactions,grossPaid:row.ledger.grossPaid,hoursAtIV:row.ledger.hoursAtIV,parallelIdleHours:row.resourceProof.parallelIdleHours}:null,resourceProof:row.resourceProof??null,equipment:row.equipment};
}
const strategies=['balanced','casual','battle','gear','optimize'];
const policyJobs=[[1,26],[100,104],[198,390]].flatMap(([stage,week])=>strategies.map(p=>({stage,build:p+'-2026122701-w'+week,seed:2026122728,step:.0125,observation:'minimal',purpose:'same-week-policy'})));
const gearJobs=[[200,0],[198,1]].flatMap(([stage,index])=>['ordinary','reasonable','high','theory'].map(q=>({stage,build:'quality-'+index+'-'+q,seed:2026122728,step:.0125,observation:'minimal',purpose:'IV-quality-pair'})));
const jobs=arg.group==='gear'?gearJobs:arg.group==='policy'?policyJobs:[...policyJobs,...gearJobs];
const allJobs=[...policyJobs,...gearJobs];
let policyMeta={};for(let j of policyJobs){let b=normalizeBuild(builds[j.build]);assert.ok(b.entryEligible&&b.progressWitnessChecked);policyMeta[j.build]={skills:b.skills.length,rankSum:b.skills.reduce((n,s)=>n+s.tier,0),items:b.items.length,equipment:b.equipment.map(e=>e.tier),maxHp:b.maxHp,progressWitnessChecked:b.progressWitnessChecked};}
const manifest={scope:'same-build progression and gear quality comparison, not career progression or population win rates',configHash:sha(stableJSON(config)),configBytesSha:sha(fs.readFileSync(configPath)),modelHash:modelFingerprint(),sourceHash:sourceFingerprint,gearArchiveSha:sha(fs.readFileSync(source)),gearHistoricalSourceHash:gear.sourceFingerprint,gearMeta,policyMeta,expected:allJobs.map(j=>({stage:j.stage,build:j.build,seed:j.seed,step:j.step,inputHash:makeInput(config,j,builds).inputHash})),rules:'Same mature full-IV lawful skills, noncombat, 40 items; quality candidates sampled old sealed legal craft/wash rolls. Theoretical all-support upper bound is not sampled or observed ownership. Same battle seed within each gear group. Same week/policy comparison is lawful ownership not causal single-variable intervention; no historical win imported.'};
fs.writeFileSync(path.join(dir,'inputs.json'),JSON.stringify(manifest,null,2)+'\n');
const cache=['/tmp/horde-quick.jsonl','/tmp/horde-balanced.results.jsonl','/tmp/horde-casual.results.jsonl'].filter(p=>fs.existsSync(p));
 // Journals may be growing. Parse only complete lines and copy them to an immutable local cache.
const snaps=cache.map((p,i)=>{let target=path.join('/tmp','horde-value-cache-'+i+'-'+process.pid+'.jsonl');let lines=fs.readFileSync(p,'utf8').split('\n');if(lines.at(-1))lines.pop();fs.writeFileSync(target,lines.filter(Boolean).join('\n')+'\n');return target});
const output=path.join(dir,'results-'+(arg.group??'all')+'.jsonl');
const r=await runJobs({config,jobs,builds,output,workers:+(arg.workers??1),cacheFiles:snaps,onRow:(x,reuse)=>console.log(JSON.stringify({stage:x.stage,key:x.build,outcome:x.outcome,reason:x.reason,time:x.time,hp:x.hp,maxHp:x.maxHp,kills:x.counts.killed,n:x.counts.planned,peak:x.stats.peakAlive,wall:x.wallMs,reuse}))});
fs.writeFileSync(path.join(dir,'summary-'+(arg.group??'all')+'.json'),JSON.stringify({counts:r.counts,wallMs:r.wallMs,workerCount:r.workers,cacheSnapshots:snaps.length,configHash:manifest.configHash,modelHash:manifest.modelHash,sourceHash:manifest.sourceHash},null,2)+'\n');
for(let p of snaps)fs.unlinkSync(p);
