// 3F synchronization: actual shared runner, durable result/decision journals, no proxy advancement.
// Import is inert. CLI --check validates initial inputs with no battle invocations.
// CLI run requires explicit --run, --config, --out. Use distinct --out per policy for parallel processes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {createGrowthPath} from './growth.mjs';
import {makeInput,evaluate,readCache,loadConfig} from './runner.mjs';
import {modelFingerprint,sourceFingerprint,stableJSON} from '../catalog.mjs';
const sha=x=>createHash('sha256').update(stableJSON(x)).digest('hex');
const fileSha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const key=x=>x.inputHash+'|'+x.observation;
const driverVersion=1;
const inputGuard=(r,input)=>assert.ok(r.inputHash===input.inputHash&&r.modelHash===input.modelHash&&r.sourceHash===input.sourceHash&&r.observation===input.observation&&r.authorityDigest&&r.seed===input.seed&&r.step===input.params.step,'incompatible authority row');
function readRows(path){
 if(!fs.existsSync(path)) return [];
 const data=fs.readFileSync(path,'utf8');const lines=data.split('\n');
 // Never discard a malformed middle record. A partial final append is preserved separately, no fabricated result.
 if(lines.at(-1)){try{JSON.parse(lines.at(-1));fs.appendFileSync(path,'\n');}catch{const tail=lines.pop();fs.writeFileSync(path+'.interrupted-tail',tail);fs.truncateSync(path,Buffer.byteLength(lines.length?lines.join('\n')+'\n':''));}}
 return fs.readFileSync(path,'utf8').split('\n').filter(Boolean).map(JSON.parse);
}
function durableAppend(path,obj){const fd=fs.openSync(path,'a');try{fs.writeSync(fd,JSON.stringify(obj)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}}
function durableJSON(path,obj){const pending=path+'.tmp';fs.writeFileSync(pending,JSON.stringify(obj,null,2)+'\n');fs.renameSync(pending,path);}
const frac=(a,b)=>Math.max(Math.abs(a),Math.abs(b));
const differs=(a,b,floor,rel)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)>Math.max(floor,rel*frac(a,b));
export function compare(a,b){
 const f=[];
 if(a.outcome!==b.outcome)f.push('outcome');
 if(a.reason!==b.reason)f.push('reason');
 for(const k of ['planned','spawned','killed'])if(a.counts[k]!==b.counts[k])f.push(k);
 if(differs(a.time,b.time,.05,.02))f.push('elapsed');
 if(differs(a.hp,b.hp,.02*Math.max(a.maxHp,b.maxHp),0))f.push('remainingHp');
 if(differs(a.minHp,b.minHp,.02*Math.max(a.maxHp,b.maxHp),0))f.push('minimumHp');
 for(const k of ['received','healed'])if(differs(a[k],b[k],.01*Math.max(a.maxHp,b.maxHp),.03))f.push(k);
 for(const k of ['roots','skillRoots','appliedHits'])if(differs(a.stats?.[k],b.stats?.[k],1,.02))f.push(k);
 for(const k of ['damage','healed'])if(differs(a.playerStats?.[k],b.playerStats?.[k],.01*Math.max(a.maxHp,b.maxHp),.03))f.push('player'+k);
 if(differs(a.hardSeconds,b.hardSeconds,.05,.02))f.push('playerHardControlSeconds');
 return f;
}
export function pairingReasons(r){
 const a=[];const k=r.counts.killed/r.counts.planned;
 if(r.outcome==='win'&&(r.hp/r.maxHp<=.20||(r.minHp!==null&&r.minHp/r.maxHp<=.20)||r.time>=165))a.push('near-win-hp-or-time');
 if(r.outcome!=='win'&&k>=.65)a.push('near-loss-kill-progress');
 if(r.stage%5===0)a.push('named-boss');
 if((r.stats?.peakAlive??0)>=32||(r.stats?.peakSummons??0)>=12)a.push('dense-or-summon-pressure');
 if((r.hardSeconds??0)>=3||((r.stats?.controlAccepted??0)>20&&r.outcome==='loss'))a.push('control-sensitive');
 return a;
}
function slotKey(slot){return sha({policy:slot.policy,careerSeed:slot.careerSeed,stage:slot.stage,week:slot.week,ordinal:slot.ordinal,attemptSeed:slot.attemptSeed,speed:slot.speed,player:slot.player});}
function jobFor(slot,step,tag){return {stage:slot.stage,seed:slot.attemptSeed,player:slot.player,step,purpose:'3F-'+slot.policy+'-'+tag,observation:'debug'};}
function growthResult(row){return {fingerprints:{input:row.inputHash},seed:row.seed,stateHash:row.authorityDigest,authorityDigest:row.authorityDigest,counts:row.counts,time:row.time,outcome:row.outcome,win:row.outcome==='win',playerHp:row.hp,playerMaxHp:row.maxHp};}
export function runIntegrated({config,configSource=null,policy='balanced',seed=2026122701,weeksMax=780,output,cacheFiles=[],check=false,quiet=false}){
 assert.ok(output,'explicit output prefix required');
 assert.ok(['balanced','casual'].includes(policy),'authorized integration policies: balanced/casual');
 assert.equal(seed,2026122701);assert.ok(Number.isSafeInteger(weeksMax)&&weeksMax>=1&&weeksMax<=780);
 const start=performance.now(),clock=process.cpuUsage(),configHash=sha(config),meta={driverVersion,policy,seed,weeksMax,configHash,configSource,modelHash:modelFingerprint(),sourceHash:sourceFingerprint,growthHash:fileSha(new URL('./growth.mjs',import.meta.url)),driverHash:fileSha(new URL('./3f-driver.mjs',import.meta.url)),runnerHash:fileSha(new URL('./runner.mjs',import.meta.url)),precision:{main:.0125,pair:.025,reference:.00625},habit:'daily',retryPolicy:'changed-build'};
 const path=output+'.results.jsonl',decpath=output+'.decisions.jsonl',metapath=output+'.meta.json';
 const iterator=createGrowthPath({policy,seed,weeksMax,integrated:true});let z=iterator.next();
 if(check){
  assert.ok(!z.done,'no legal slot within requested check weeks');
  const input=makeInput(config,jobFor(z.value,.0125,'check'),{});
  return {status:'zero-battle guard check',policy,stage:z.value.stage,week:z.value.week,seed:input.seed,inputHash:input.inputHash,modelHash:input.modelHash,configHash,simulations:0};
 }
 if(fs.existsSync(metapath)){const old=json(metapath);assert.equal(sha({...old,configSource:null}),sha({...meta,configSource:null}),'resume metadata mismatch: use new output prefix; no invalid reuse');}
 else {assert.ok(!fs.existsSync(path)&&!fs.existsSync(decpath),'unowned journals without metadata');durableJSON(metapath,meta);}
 const localRows=readRows(path),decisions=readRows(decpath);
 const cache=readCache([...cacheFiles,path]); // actual 3A model/source and observation schema fingerprints.
 const preexisting=localRows.map(x=>key(x));const chosenHashes=new Set();
 let newCalls=0,cachedCalls=0,replay=0,slots=0,cpuCurrent=0,simWallCurrent=0,holds=0;
 const countByStep={'.025':0,'.0125':0,'.00625':0};
 const run=(slot,step,tag)=>{
  const job=jobFor(slot,step,tag),input=makeInput(config,job,{});
  let row=cache.get(key(input)),reused=!!row;
  // On resume, reuse existing complete row exactly, but persist cross-stage cache use with full actual input player.
  if(row){inputGuard(row,input);cachedCalls++;}
  else {row=evaluate(config,job,{},input);inputGuard(row,input);newCalls++;countByStep[String(step).replace(/^0/,'')]=(countByStep[String(step).replace(/^0/,'')]??0)+1;cpuCurrent+=row.cpuMs;simWallCurrent+=row.wallMs;cache.set(key(input),row);}
  if(!preexisting.includes(key(input))){
   durableAppend(path,{...row,purpose:job.purpose,player:input.player,configHash,career:{policy,seed,week:slot.week,stage:slot.stage,ordinal:slot.ordinal},reused});
   preexisting.push(key(input));
  }
  return {row,input,reused};
 };
 function restoreDecision(slot,prior){
  assert.equal(prior.slotKey,slotKey(slot),'changed deterministic career prefix: stop instead of corrupting subsequent progress');
  if(prior.defer)return {defer:true,reason:prior.reason};
  const input=makeInput(config,jobFor(slot,prior.step,'resume'),{}),row=cache.get(key(input));
  assert.ok(row,'selected prefix result missing');inputGuard(row,input);assert.equal(prior.selectedInputHash,input.inputHash);assert.equal(prior.authorityDigest,row.authorityDigest);
  chosenHashes.add(prior.selectedInputHash);
  return {input,result:growthResult(row),exactReuse:prior.exactReuse};
 }
 try{
 while(!z.done){
  const slot=z.value;slots++;
  if(decisions[slots-1]){const record=decisions[slots-1];z=iterator.next(restoreDecision(slot,record));replay++;if(record.defer)holds++;continue;}
  const primary=run(slot,.0125,'main'),reasons=pairingReasons(primary.row),compared=[primary.row.inputHash];let selected=primary, coarseFlags=[],referenceFlags=[],hold=false;
  if(reasons.length){
   const pair=run(slot,.025,'pair');compared.push(pair.row.inputHash);coarseFlags=compare(pair.row,primary.row);
   if(coarseFlags.length){
    const ref=run(slot,.00625,'reference');compared.push(ref.row.inputHash);referenceFlags=compare(primary.row,ref.row);
    // A change in actual clearance or plausible progression boundary cannot silently choose the easier fine-step result.
    hold=referenceFlags.some(f=>['outcome','reason','planned','spawned','killed'].includes(f))&&
      (primary.row.outcome!==ref.row.outcome||primary.row.outcome==='win'||ref.row.outcome==='win'||
      Math.max(primary.row.counts.killed/primary.row.counts.planned,ref.row.counts.killed/ref.row.counts.planned)>=.90);
    if(!hold)selected=referenceFlags.length?ref:primary;
   }
  }
  const reason=hold?'未解決：.0125/.00625仍有進度實質差異，暫不授予通關並保留兩組真實結果':null;
  const record={slotKey:slotKey(slot),policy,careerSeed:seed,week:slot.week,stage:slot.stage,ordinal:slot.ordinal,attemptSeed:slot.attemptSeed,chapter:slot.chapter,comparisonInputHashes:compared,reasons,coarseFlags,referenceFlags,defer:hold,reason,step:hold?null:selected.row.step,selectedInputHash:hold?null:selected.row.inputHash,authorityDigest:hold?null:selected.row.authorityDigest,outcome:hold?null:selected.row.outcome,selectedTime:hold?null:selected.row.time,exactReuse:hold?false:selected.reused};
  // Save decision before advancing, replay it from the exact immutable prefix after interruption.
  durableAppend(decpath,record);
  if(hold){holds++;z=iterator.next({defer:true,reason});}
  else {chosenHashes.add(selected.row.inputHash);z=iterator.next({input:selected.input,result:growthResult(selected.row),exactReuse:selected.reused});}
  if(!quiet&&(slots%10===0||hold||slot.stage%5===0))console.log(JSON.stringify({policy,slots,week:slot.week,stage:slot.stage,clearance:record.outcome,holds,step:record.step,calls:newCalls,reused:cachedCalls,cpuMs:cpuCurrent,referenceFlags}));
 }
 assert.equal(replay===decisions.length,true,'journal contains unreachable decision suffix');
 const allRecords=readRows(decpath),allRows=readRows(path),life=z.value,byStep={};
 for(const r of allRows){let o=byStep[r.step]??={calls:0,reused:0,cpuMs:0,wallMs:0};if(r.reused)o.reused++;else{o.calls++;o.cpuMs+=r.cpuMs;o.wallMs+=r.wallMs;}}
 const c=process.cpuUsage(clock);
 const result={status:'true sequential integrated research, no proxy progress; unresolved precision events deferred',meta,life,summary:{policy,slots,actualAttempts:life.final.attemptCount,progress:life.final.trueProgress,completed200:life.final.trueProgress===200,holds,selectedInputCount:chosenHashes.size,newCallsThisRun:newCalls,cacheHitsThisRun:cachedCalls,prefixReplayed:replay,countsByStep:byStep,newCallsByStepThisRun:countByStep,cpuMsThisRun:cpuCurrent,simWallMsThisRun:simWallCurrent,totalCpuMsThisRun:(c.user+c.system)/1000,wallMsThisRun:performance.now()-start,pairedSlots:allRecords.filter(x=>x.reasons.length).length,referenceSlots:allRecords.filter(x=>x.comparisonInputHashes.length===3).length,unresolvedMetricSlots:allRecords.filter(x=>x.referenceFlags.length>0).length}};
 durableJSON(output+'.summary.json',result);return result;
 }catch(e){durableJSON(output+'.interrupted.json',{meta,slots,replay,newCalls,cachedCalls,holds,cpuMsThisRun:cpuCurrent,simWallMsThisRun:simWallCurrent,wallMsThisRun:performance.now()-start,error:String(e.stack??e)});throw e;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const a=Object.fromEntries(process.argv.slice(2).map(s=>{const n=s.indexOf('=');return n<0?[s.replace(/^--/,''),true]:[s.slice(0,n).replace(/^--/,''),s.slice(n+1)];}));
 assert.ok(a.config&&a.out&&((a.check===true)!==(a.run===true)),'usage: node 3f-driver.mjs --check|--run --config=... --out=... --policy=balanced|casual [--cache=a.jsonl,b.jsonl]');
 const r=runIntegrated({config:loadConfig(a.config),configSource:a.config,policy:a.policy??'balanced',weeksMax:+(a.weeks??780),output:a.out,cacheFiles:a.cache?.split(',')??[],check:a.check===true,quiet:a.quiet===true});
 console.log(JSON.stringify(r.summary??r));
}
