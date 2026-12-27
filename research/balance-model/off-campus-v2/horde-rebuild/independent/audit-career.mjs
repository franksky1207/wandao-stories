// Independently reconstruct legal sequential growth from actual journal. A result is evidence, not a new simulation.
// Usage: node audit-career.mjs frozen-repo config-json journal-prefix [second-prefix]; may use live prefix snapshot or unpacked archive.
// No assumed wins; validate every stored decision against exact original slot and complete input.
import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import path from 'node:path';
const [frozen,configPath,...prefixes]=process.argv.slice(2);assert.ok(frozen&&configPath&&prefixes.length);
const dir=path.join(frozen,'research/balance-model/off-campus-v2'),imp=p=>import(pathToFileURL(path.join(dir,p)).href);
const {createGrowthPath,historicalGrowthSha,growthAdapterSha}=await imp('horde-rebuild/career/growth-adapter.mjs');
const {makeInput}=await imp('study3-bf/runner.mjs');
const {modelFingerprint,sourceFingerprint,normalizeBuild,stableJSON}=await imp('catalog.mjs');
const {compare}=await imp('study3-bf/3f-driver.mjs');
const sha=x=>createHash('sha256').update(stableJSON(x)).digest('hex'),J=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const config=J(configPath),report={scope:'replayed already-run authoritative research career journal against original frozen exact input; no additional simulated results',frozenRepoIdentity:{modelHash:modelFingerprint(),sourceHash:sourceFingerprint,configHash:sha(config)},rows:[]};
function lines(p){const txt=fs.readFileSync(p,'utf8'),parts=txt.split('\n');if(parts.at(-1)){try{JSON.parse(parts.at(-1));}catch{parts.pop()}}return parts.filter(Boolean).map(JSON.parse)}
for(const prefix of prefixes){
  const meta=J(prefix+'.meta.json');
  // Decisions first so any concurrently appended results can only be ahead, never missing referenced records.
  const decisions=lines(prefix+'.decisions.jsonl'),results=lines(prefix+'.results.jsonl');
  assert.equal(meta.configHash,sha(config));assert.equal(meta.modelHash,modelFingerprint());assert.equal(meta.sourceHash,sourceFingerprint);assert.equal(meta.historicalGrowthSha,historicalGrowthSha);assert.equal(meta.growthAdapterSha,growthAdapterSha);
  const resultMap=new Map(results.map(r=>[r.inputHash,r]));assert.equal(results.length,resultMap.size);
  const iterator=createGrowthPath({config,policy:meta.policy,seed:meta.seed,weeksMax:meta.weeksMax,habit:meta.habit,retryPolicy:meta.retryPolicy});
  let next=iterator.next(),progress=0,holds=0,losses=0,timeouts=0,lastWeek=0,sensitive=0,unresolved=0;
  const firstClears=[];
  for(const d of decisions){
   assert.equal(next.done,false);let s=next.value;
   assert.equal(s.stage,progress+1);assert.equal(d.stage,s.stage);assert.equal(d.policy,s.policy);assert.equal(d.week,s.week);assert.equal(d.ordinal,s.ordinal);assert.equal(d.attemptSeed,s.attemptSeed);assert.equal(d.seed,s.careerSeed);
   const b=normalizeBuild(s.player);assert.ok(b.entryEligible&&b.progressWitnessChecked);
   assert.equal(d.slotKey,sha({policy:s.policy,careerSeed:s.careerSeed,stage:s.stage,week:s.week,ordinal:s.ordinal,attemptSeed:s.attemptSeed,speed:s.speed,player:s.player}));
   const comparisons=d.comparisonInputHashes.map(key=>{
    const row=resultMap.get(key);assert.ok(row);assert.equal(row.stage,s.stage);assert.equal(row.seed,s.attemptSeed);assert.equal(row.sourceHash,meta.sourceHash);assert.equal(row.modelHash,meta.modelHash);assert.equal(row.observation,meta.observation);assert.ok(/^[a-f0-9]{64}$/.test(row.authorityDigest));assert.deepEqual(row.player,s.player);
    const job={stage:s.stage,player:s.player,seed:s.attemptSeed,step:row.step,observation:meta.observation,purpose:'horde-career-'+s.policy},i=makeInput(config,job,{});
    assert.equal(i.inputHash,key);assert.ok(row.counts.killed<=row.counts.spawned&&row.counts.spawned<=row.counts.planned);
    assert.equal(row.counts.planned,i.encounter.waves.reduce((n,w)=>n+w.actors.length,0));assert.ok(row.time<=i.encounter.timeout+1e-9);
    if(row.outcome==='win')assert.ok(row.counts.killed===row.counts.planned&&row.hp>0);
    return {row,i};
   });
   assert.equal(comparisons[0].row.step,.0125);if(comparisons.length>1){assert.equal(comparisons[1].row.step,.025);assert.deepEqual(d.coarseFlags,compare(comparisons[1].row,comparisons[0].row));}
   if(comparisons.length>2){assert.equal(comparisons[2].row.step,.00625);assert.deepEqual(d.referenceFlags,compare(comparisons[0].row,comparisons[2].row));}
   if(d.referenceFlags.length){unresolved++;if(d.referenceFlags.some(x=>['outcome','reason','planned','spawned','killed'].includes(x)))sensitive++}
   lastWeek=s.week;
   if(d.defer){holds++;assert.ok(d.referenceFlags.some(x=>['outcome','reason','planned','spawned','killed'].includes(x)));next=iterator.next({defer:true,reason:d.reason});continue}
   const matched=comparisons.find(x=>x.row.inputHash===d.inputHash);assert.ok(matched);const {row:r,i}=matched;assert.equal(r.authorityDigest,d.authorityDigest);assert.equal(r.time,d.time);assert.equal(r.hp,d.hp);assert.equal(r.maxHp,d.maxHp);assert.equal(r.outcome,d.outcome);assert.deepEqual(r.counts,d.counts);assert.equal(r.step,d.step);assert.ok([.0125,.00625].includes(r.step));
   if(r.outcome==='win'){assert.equal(comparisons[0].row.outcome,'win','never grant win solely on finer result when actual .0125 lost');progress++;firstClears.push({stage:s.stage,week:s.week});}else if(r.outcome==='loss')losses++;else if(r.outcome==='timeout')timeouts++;else assert.fail('bad outcome '+r.outcome);
   next=iterator.next({input:i,result:{fingerprints:{input:r.inputHash},seed:r.seed,stateHash:r.authorityDigest,authorityDigest:r.authorityDigest,counts:r.counts,time:r.time,outcome:r.outcome,win:r.outcome==='win',playerHp:r.hp,playerMaxHp:r.maxHp},exactReuse:true});
  }
  if(next.done)assert.equal(next.value.final.trueProgress,progress);
  report.rows.push({policy:meta.policy,seed:meta.seed,validatedDecisions:decisions.length,validatedResultsReferenced:new Set(decisions.flatMap(d=>d.comparisonInputHashes)).size,progress,holds,losses,timeouts,lastWeek,sensitive,unresolved,firstClears,completedPath:next.done,nextSlot:next.done?null:{stage:next.value.stage,week:next.value.week}});
}
fs.writeFileSync(new URL('./career-result.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.rows.map(({firstClears,...x})=>x)));
