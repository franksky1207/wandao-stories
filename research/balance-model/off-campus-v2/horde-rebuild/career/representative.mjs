// 11 explicit quick-play sample profiles and one genuinely inadequate stage-1 profile.
// Uses lawful ownership fixtures only; never grants progress or imports old C wins.
// CLI: node representative.mjs --config=... --out=PREFIX --version=... [--workers=2]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadConfig,runJobs,makeInput} from '../../study3-bf/runner.mjs';
import {normalizeBuild,stableJSON,modelFingerprint,sourceFingerprint} from '../../catalog.mjs';
import {compare} from '../../study3-bf/3f-driver.mjs';
const arg=Object.fromEntries(process.argv.slice(2).map(s=>{const n=s.indexOf('=');return n<0?[s.replace(/^--/,''),true]:[s.slice(0,n).replace(/^--/,''),s.slice(n+1)];}));
assert.ok(arg.config&&arg.out&&arg.version);
const config=loadConfig(arg.config),builds=JSON.parse(fs.readFileSync(new URL('./ownership-builds.json',import.meta.url),'utf8')),meta=JSON.parse(fs.readFileSync(new URL('./ownership-provenance.json',import.meta.url),'utf8')).builds;
const cfgHash=createHash('sha256').update(stableJSON(config)).digest('hex');
const request={
  1:[26,52,104],5:[26,52,104],25:[52,104,156],50:[52,104,156,260],75:[104,156,260],100:[156,260,390],125:[156,260,390,520],150:[260,390,520],175:[390,520,780],198:[520,780],200:[520,780]
};
const policyOrder=['balanced','casual','battle','optimize','gear'];
const seeds=[2026122701,2026122702], battleSeed=2026122728;
const profiles={},used=[],attempts={},unresolved=[];
let insufficient=null;
let pending=Object.entries(request).map(([stage,weeks])=>({stage:+stage,candidates:weeks.flatMap(w=>policyOrder.flatMap(p=>seeds.map(s=>p+'-'+s+'-w'+w))),at:0}));
pending.push({stage:1,insufficient:true,candidates:policyOrder.flatMap(p=>seeds.map(s=>p+'-'+s+'-first-eligible')),at:0});
const report=()=>{const o={status:'true representative research battles; independent ownership snapshots, not career progression or population rates',formalVersion:arg.version,configHash:cfgHash,modelHash:modelFingerprint(),sourceHash:sourceFingerprint,profiles,insufficient,attempts,unresolved};fs.writeFileSync(arg.out+'.profiles.json.tmp',JSON.stringify(o,null,2)+'\n');fs.renameSync(arg.out+'.profiles.json.tmp',arg.out+'.profiles.json')};
const key=j=>j.stage+'|'+j.build+'|'+j.step;
const output=arg.out+'.jsonl', prior=[];
const run=async jobs=>{
 const r=await runJobs({config,jobs,builds,output,workers:+(arg.workers??2),cacheFiles:prior,onRow:(row,reused)=>console.log(JSON.stringify({stage:row.stage,build:row.build,step:row.step,outcome:row.outcome,counts:row.counts,time:row.time,hp:row.hp,wallMs:row.wallMs,reused}))});
 return new Map(r.rows.map(x=>[key(x),x]));
};
const job=(p,step)=>({stage:p.stage,build:p.candidates[p.at],step,seed:battleSeed,observation:'minimal',purpose:p.insufficient?'quick-insufficient':'quick-representative'});
const profile=(r,p,coarse,ref)=>{let b=normalizeBuild(builds[r.build]);assert.ok(b.entryEligible&&b.progressWitnessChecked);const i=makeInput(config,job(p,.0125),builds);assert.equal(i.inputHash,r.inputHash);return {stage:r.stage,player:builds[r.build],seed:r.seed,step:r.step,sourceWeek:meta[r.build].week,source:r.build,sourceType:'legal 3F ownership-provenance; new candidate actually simulated; not historical victory',inputHash:r.inputHash,authorityDigest:r.authorityDigest,modelHash:r.modelHash,sourceHash:r.sourceHash,time:r.time,outcome:r.outcome,kills:r.counts.killed,planned:r.counts.planned,spawned:r.counts.spawned,maxHp:r.maxHp,hp:r.hp,coarseHash:coarse?.inputHash??null,referenceHash:ref?.inputHash??null}};
while(pending.length){
 const base=await run(pending.map(p=>job(p,.0125)));
 const qualifies=p=>{const r=base.get(key(job(p,.0125)));return p.insufficient?r.outcome==='loss'&&r.counts.killed>0:r.outcome==='win'&&r.counts.killed===r.counts.planned;};
 const active=pending.filter(qualifies),coarse=active.length?await run(active.map(p=>job(p,.025))):new Map();
 const needRef=active.filter(p=>compare(coarse.get(key(job(p,.025))),base.get(key(job(p,.0125)))).length);
 const ref=needRef.length?await run(needRef.map(p=>job(p,.00625))):new Map();
 const next=[];
 for(const p of pending){
   const r=base.get(key(job(p,.0125))), c=coarse.get(key(job(p,.025))), f=ref.get(key(job(p,.00625)));
   const label=p.insufficient?'insufficient':p.stage;
   (attempts[label]??=[]).push({build:r.build,inputHash:r.inputHash,outcome:r.outcome,kills:r.counts.killed,planned:r.counts.planned,spawned:r.counts.spawned,step:r.step,time:r.time,hp:r.hp,coarseFlags:c?compare(c,r):[],referenceFlags:f?compare(r,f):[]});
   // If finer step still changes winning/legal progression, preserve evidence and try another
   // actual candidate. For insufficient must retain independent exact evidence of failure & kills.
   const changed=f&&(r.outcome!==f.outcome||r.reason!==f.reason||r.counts.planned!==f.counts.planned||(!p.insufficient&&r.counts.killed!==f.counts.killed)||(p.insufficient&&f.counts.killed<=0));
   if(qualifies(p)&&!changed){let x=profile(r,p,c,f);if(p.insufficient)insufficient=x;else profiles[p.stage]=x;}
   else if(++p.at<p.candidates.length)next.push(p);
   else unresolved.push(label);
 }
 pending=next;report();
 if(arg['one-round'])break;
}
report();console.log(JSON.stringify({profiles:Object.keys(profiles),insufficient:insufficient?.kills,unresolved,pending:pending.length}));
