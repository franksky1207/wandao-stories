// True battle advancement, resumable journals. No skipped levels or proxy wins allowed.
// Existing 3F build snapshot generator plus stage-timeout adapter; one research policy, one seed.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {loadConfig,makeInput,evaluate,readCache} from '../../study3-bf/runner.mjs';
import {compare} from '../../study3-bf/3f-driver.mjs';
import {modelFingerprint,sourceFingerprint,stableJSON} from '../../catalog.mjs';
import {createGrowthPath,historicalGrowthSha,growthAdapterSha} from './growth-adapter.mjs';
const sha=x=>createHash('sha256').update(stableJSON(x)).digest('hex');
const digestFile=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const a=Object.fromEntries(process.argv.slice(2).map(s=>{const n=s.indexOf('=');return n<0?[s.replace(/^--/,''),true]:[s.slice(0,n).replace(/^--/,''),s.slice(n+1)];}));
assert.ok(a.config&&a.out,'usage --config=... --out=... [--check] [--policy=balanced] [--seed=2026122701] [--weeks=780] [--stop-stage=...]');
const config=loadConfig(a.config), policy=a.policy??'balanced', seed=+(a.seed??2026122701), weeksMax=+(a.weeks??780), observation=a.debug?'debug':'minimal', output=a.out;
assert.ok(['balanced','casual','battle','gear','optimize'].includes(policy)&&Number.isInteger(seed)&&Number.isSafeInteger(weeksMax)&&weeksMax>=1&&weeksMax<=780);
const prefix=output+'.',path=prefix+'results.jsonl',decpath=prefix+'decisions.jsonl',metapath=prefix+'meta.json';
const meta={version:2,policy,seed,weeksMax,configHash:sha(config),modelHash:modelFingerprint(),sourceHash:sourceFingerprint,historicalGrowthSha,growthAdapterSha,protocolSha:digestFile(new URL('../../precision-contract.json',import.meta.url)),driverSha:digestFile(new URL(import.meta.url)),runnerSha:digestFile(new URL('../../study3-bf/runner.mjs',import.meta.url)),precision:{main:.0125,pair:.025,reference:.00625},observation,habit:'daily',battleSpeed:1,retryPolicy:'changed-build'};
function readRows(p){
 if(!fs.existsSync(p))return [];
 let lines=fs.readFileSync(p,'utf8').split('\n');
 if(lines.at(-1)){try{JSON.parse(lines.at(-1));fs.appendFileSync(p,'\n');}catch{const tail=lines.pop();fs.writeFileSync(p+'.interrupted-tail',tail);fs.truncateSync(p,Buffer.byteLength(lines.length?lines.join('\n')+'\n':''));}}
 return fs.readFileSync(p,'utf8').split('\n').filter(Boolean).map(JSON.parse);
}
function append(p,obj){const fd=fs.openSync(p,'a');try{fs.writeSync(fd,JSON.stringify(obj)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}}
function save(p,obj){const t=p+'.tmp';fs.writeFileSync(t,JSON.stringify(obj,null,2)+'\n');fs.renameSync(t,p);}
const slotKey=s=>sha({policy:s.policy,careerSeed:s.careerSeed,stage:s.stage,week:s.week,ordinal:s.ordinal,attemptSeed:s.attemptSeed,speed:s.speed,player:s.player});
const jobFor=(s,step)=>({stage:s.stage,player:s.player,seed:s.attemptSeed,step,observation,purpose:'horde-career-'+policy});
const checkRow=(r,i)=>assert.ok(r.inputHash===i.inputHash&&r.modelHash===i.modelHash&&r.sourceHash===i.sourceHash&&r.observation===i.observation&&r.seed===i.seed&&r.step===i.params.step&&r.authorityDigest,'incompatible true authority row');
const growthResult=r=>({fingerprints:{input:r.inputHash},seed:r.seed,stateHash:r.authorityDigest,authorityDigest:r.authorityDigest,counts:r.counts,time:r.time,outcome:r.outcome,win:r.outcome==='win',playerHp:r.hp,playerMaxHp:r.maxHp});
const iterator=createGrowthPath({config,policy,seed,weeksMax});let z=iterator.next();
if(a.check){
 const i=makeInput(config,jobFor(z.value,.0125),{});
 console.log(JSON.stringify({status:'zero-battle legal slot check',policy,week:z.value.week,stage:z.value.stage,ordinal:z.value.ordinal,battleSeed:i.seed,timeout:i.encounter.timeout,inputHash:i.inputHash,...meta}));
 process.exit(0);
}
if(fs.existsSync(metapath))assert.equal(sha(meta),sha(JSON.parse(fs.readFileSync(metapath,'utf8'))),'resume metadata mismatch; keep old journals, choose new prefix');
else{assert.ok(!fs.existsSync(path)&&!fs.existsSync(decpath),'unowned journal');save(metapath,meta);}
const existing=readRows(path), decisions=readRows(decpath), cache=readCache([...(a.cache?.split(',')??[]),path]), saved=new Set(existing.map(x=>x.inputHash+'|'+x.observation));
let slots=0,calls=0,reused=0,replayed=0,holds=0,progress=0,lastWeek=0;
let byStep={},cpuMs=0,start=performance.now();
function run(s,step){
 const j=jobFor(s,step),i=makeInput(config,j,{}),k=i.inputHash+'|'+i.observation;
 let row=cache.get(k),wasReused=!!row;
 if(row){checkRow(row,i);reused++;}
 else{row=evaluate(config,j,{},i);checkRow(row,i);cache.set(k,row);calls++;cpuMs+=row.cpuMs;byStep[step]=(byStep[step]??0)+1;}
 if(!saved.has(k)){
   append(path,{...row,player:i.player,configHash:meta.configHash,career:{policy,seed,week:s.week,stage:s.stage,ordinal:s.ordinal},reused:wasReused});saved.add(k);
 }
 return {row,input:i,reused:wasReused};
}
function risks(r){
 const k=r.counts.killed/r.counts.planned, reasons=[];
 if(r.stage%5===0)reasons.push('named-boss');
 if((r.stats?.peakAlive??0)>=32||(r.stats?.peakSummons??0)>=12)reasons.push('density/summon');
 if(r.outcome==='win'&&r.hp/r.maxHp<=.20||r.outcome!=='win'&&k>=.65)reasons.push('near-progress');
 if((r.hardSeconds??0)>=3)reasons.push('control');
 if(r.time>=(config.rows.find(x=>x.stage===r.stage).timeout*.85))reasons.push('timeout-risk');
 return reasons;
}
function replay(s,d){
 assert.equal(d.slotKey,slotKey(s),'deterministic career prefix changed');
 if(d.defer){holds++;return {defer:true,reason:d.reason};}
 const input=makeInput(config,jobFor(s,d.step),{}),row=cache.get(input.inputHash+'|'+input.observation);
 assert.ok(row,'historical selected row unavailable');checkRow(row,input);assert.equal(d.inputHash,input.inputHash);assert.equal(d.authorityDigest,row.authorityDigest);
 if(row.outcome==='win')progress++;
 return {input,result:growthResult(row),exactReuse:true};
}
function report(partial,life=null){
 const r={status:partial?'partial real career prefix; no assumed future progress':'completed 780-week (or configured) true sequential integrated research; no proxy progress',meta,summary:{policy,slots,progress,holds,lastWeek,calls,reused,replayed,byStep,cpuMs,wallMs:performance.now()-start},life};
 save(prefix+'summary.json',r);
 return r;
}
while(!z.done){
 const s=z.value;slots++;lastWeek=s.week;
 if(decisions[slots-1]){z=iterator.next(replay(s,decisions[slots-1]));replayed++;continue;}
 if(a['stop-stage']&&s.stage>+a['stop-stage']){slots--;report(true);console.log('PARTIAL',JSON.stringify({progress,lastWeek,calls,reused}));process.exit(0);}
 const primary=run(s,.0125);let selected=primary, reasons=risks(primary.row),flags=[],refFlags=[],compared=[primary.row.inputHash],hold=false;
 // All advancement successes may determine the actual real-time trajectory. Pair every win;
 // also pair high-risk losses (Boss, dense, near-boundary or long stalemate).
 if(primary.row.outcome==='win'||reasons.length){
  const pair=run(s,.025);compared.push(pair.row.inputHash);flags=compare(pair.row,primary.row);
  // A material discrepancy gets a targeted fine-step reference. Keep all effects in the journal.
  if(flags.length){
   const ref=run(s,.00625);compared.push(ref.row.inputHash);refFlags=compare(primary.row,ref.row);
   const progressSensitive=refFlags.some(f=>['outcome','reason','planned','spawned','killed'].includes(f))&&
      (primary.row.outcome!==ref.row.outcome||primary.row.outcome==='win'||ref.row.outcome==='win'||
      Math.max(primary.row.counts.killed/primary.row.counts.planned,ref.row.counts.killed/ref.row.counts.planned)>=.90);
   hold=progressSensitive;
   if(!hold&&refFlags.length)selected=ref;
  }
 }
 const d={slotKey:slotKey(s),policy,seed,stage:s.stage,week:s.week,ordinal:s.ordinal,attemptSeed:s.attemptSeed,chapter:s.chapter,
  comparisonInputHashes:compared,risks:reasons,coarseFlags:flags,referenceFlags:refFlags,defer:hold,
  reason:hold?'unresolved .0125/.00625 progress difference; no progression granted':null,
  ...(hold?{}:{step:selected.row.step,inputHash:selected.row.inputHash,authorityDigest:selected.row.authorityDigest,outcome:selected.row.outcome,time:selected.row.time,counts:selected.row.counts,hp:selected.row.hp,maxHp:selected.row.maxHp,player:selected.input.player})
 };
 append(decpath,d);
 if(hold){holds++;z=iterator.next({defer:true,reason:d.reason});}
 else{if(selected.row.outcome==='win')progress++;z=iterator.next({input:selected.input,result:growthResult(selected.row),exactReuse:selected.reused});}
 if(slots%10===0||s.stage%5===0||hold)console.log(JSON.stringify({policy,slots,progress,week:s.week,stage:s.stage,outcome:d.outcome??'hold',time:d.time??null,calls,reused,holds,refFlags}));
 if(slots%10===0)report(true);
}
assert.equal(replayed,decisions.length,'unreachable decision suffix: invalid prefix');
assert.equal(progress,z.value.final.trueProgress);
const r=report(false,z.value);console.log(JSON.stringify(r.summary));
