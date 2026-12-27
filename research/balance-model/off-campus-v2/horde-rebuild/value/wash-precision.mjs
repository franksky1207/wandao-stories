import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const root=process.env.HORDE_FROZEN??'/tmp/horde-career-frozen/research/balance-model/off-campus-v2',imp=p=>import(pathToFileURL(root+'/'+p).href);
const {loadConfig,runJobs,makeInput}=await imp('study3-bf/runner.mjs');
const {sourceFingerprint,modelFingerprint,stableJSON}=await imp('catalog.mjs');
const {compare}=await imp('study3-bf/3f-driver.mjs');
const config=loadConfig(process.env.HORDE_CONFIG??'/tmp/horde-career-frozen-config.json');
const j=JSON.parse(gunzipSync(fs.readFileSync(root+'/study3-bf/gear-study.json.gz'))),r=j.rows[0].high;
const keys=['quality-0-high-before-wash','quality-0-high'];
const builds=Object.fromEntries(keys.map((k,i)=>[k,{...j.commonBuild,equipment:i?r.equipment:['W','A','X'].map(kind=>r.ledger.transactions.filter(t=>t.kind===kind&&t.action==='craft').at(-1).best)}]));
const job=(build,step)=>({stage:200,build,seed:2026122728,step,observation:'minimal',purpose:'wash-pair-precision'});
const main=[...fs.readFileSync(new URL('./results-wash.jsonl',import.meta.url),'utf8').trim().split('\n'),...fs.readFileSync(new URL('./results-gear.jsonl',import.meta.url),'utf8').trim().split('\n')].map(l=>JSON.parse(l)).filter(x=>x.stage===200&&keys.includes(x.build));
const byKey=Object.fromEntries(main.map(x=>[x.build,x]));
const output=new URL('./results-wash-precision.jsonl',import.meta.url).pathname;
const run=async jobs=>(await runJobs({config,jobs,builds,output,workers:1,onRow:(x,r)=>console.log(JSON.stringify({key:x.build,step:x.step,outcome:x.outcome,kills:x.counts.killed,time:x.time,hp:x.hp,reuse:r}))})).rows;
let initial=await run(keys.map(k=>job(k,.025))),decision={};let ref=[];
for(let c of initial){let f=byKey[c.build],flags=compare(c,f);decision[c.build]={coarse:c.inputHash,main:f.inputHash,flags,coarseOutcome:c.outcome,mainOutcome:f.outcome};if(flags.length)ref.push(job(c.build,.00625));}
if(ref.length){let finer=await run(ref);for(let z of finer){const d=decision[z.build];d.fine=z.inputHash;d.fineOutcome=z.outcome;d.fineFlags=compare(byKey[z.build],z);}}
fs.writeFileSync(new URL('./wash-precision-summary.json',import.meta.url),JSON.stringify({modelHash:modelFingerprint(),sourceHash:sourceFingerprint,configHash:createHash('sha256').update(stableJSON(config)).digest('hex'),reason:'Targeted same-layout wash before/after contrasting win/loss; check potentially material timing difference, refine only if flagged; no new large matrix.',decision},null,2)+'\n');
