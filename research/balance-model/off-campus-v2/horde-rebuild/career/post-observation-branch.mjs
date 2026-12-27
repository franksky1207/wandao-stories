// Optional authorized bounded FREE retry branch after a completed changed-build observation
// has stalled; never changes or replaces the original lifetime result. No fictional week,
// resource gains, gear or skills. Every additional progress point is a new actual victory.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadConfig,makeInput,evaluate} from '../../study3-bf/runner.mjs';
import {compare} from '../../study3-bf/3f-driver.mjs';
import {normalizeBuild,modelFingerprint,sourceFingerprint,stableJSON} from '../../catalog.mjs';
const sha=x=>createHash('sha256').update(stableJSON(x)).digest('hex');
const args=Object.fromEntries(process.argv.slice(2).map(s=>{let n=s.indexOf('=');return n<0?[s.replace(/^--/,''),true]:[s.slice(0,n).replace(/^--/,''),s.slice(n+1)]}));
assert.ok(args.config&&args.from&&args.out,'usage --config=... --from=/tmp/complete-casual --out=/tmp/free-retry-branch [--attempts=3]');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),rows=p=>fs.readFileSync(p,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const config=loadConfig(args.config),prior=read(args.from+'.summary.json'),oldDec=rows(args.from+'.decisions.jsonl'),oldRows=rows(args.from+'.results.jsonl'),oldMap=new Map(oldRows.map(x=>[x.inputHash,x]));
assert.ok(prior.life&&prior.summary.progress<200&&prior.life.final.week===prior.meta.weeksMax,'only a completed non-200 observation may branch');
assert.equal(prior.meta.configHash,sha(config));assert.equal(prior.meta.modelHash,modelFingerprint());assert.equal(prior.meta.sourceHash,sourceFingerprint);
const oldWins=oldDec.filter(x=>x.outcome==='win'&&!x.defer);
assert.equal(oldWins.length,prior.life.final.trueProgress);
for(let i=0;i<oldWins.length;i++){const x=oldWins[i],r=oldMap.get(x.inputHash);assert.ok(r&&r.authorityDigest===x.authorityDigest&&r.outcome==='win'&&r.stage===i+1&&r.counts.killed===r.counts.spawned&&r.counts.spawned===r.counts.planned&&r.hp>0);}
const build=prior.life.final.player,normal=normalizeBuild(build);assert.ok(normal.entryEligible&&normal.progressWitnessChecked);
const maxAttempts=+(args.attempts??3);assert.ok(Number.isInteger(maxAttempts)&&maxAttempts>=1&&maxAttempts<=5,'bounded transparent free retries only');
let progress=oldWins.length,records=[],simulations=[],meta={status:'optional free retry branch from actual ended observation; no exact later first-clear week, no resource rewards',configHash:prior.meta.configHash,modelHash:prior.meta.modelHash,sourceHash:prior.meta.sourceHash,initialTrueProgress:progress,originalPolicy:prior.meta.policy,originalObservedWeek:prior.meta.weeksMax,priorPrefixSha:sha(oldDec),ownershipSha:sha(build),player:build,attemptLimitPerStage:maxAttempts};
if(fs.existsSync(args.out+'.json'))throw Error('branch result path exists; explicit new prefix required');
const save=()=>{const o={meta,progress,records,simulations};fs.writeFileSync(args.out+'.json.tmp',JSON.stringify(o,null,2)+'\n');fs.renameSync(args.out+'.json.tmp',args.out+'.json')};save();
const jobSeed=(stage,attempt)=>createHash('sha256').update(stableJSON(['horde-lawful-post-observation-free-retry-v1',prior.meta.seed,stage,attempt])).digest().readUInt32LE(0);
function battle(stage,seed,step){const j={stage,player:build,seed,step,observation:'minimal',purpose:'post-observation-lawful-free-retry'},input=makeInput(config,j,{}),r=evaluate(config,j,{},input);assert.equal(r.inputHash,input.inputHash);simulations.push(r);save();return r;}
while(progress<200){
 const stage=progress+1;let win=false;
 for(let attempt=1;attempt<=maxAttempts;attempt++){
  const seed=jobSeed(stage,attempt),r=battle(stage,seed,.0125),q=battle(stage,seed,.025),coarseFlags=compare(q,r);
  const f=coarseFlags.length?battle(stage,seed,.00625):null,refFlags=f?compare(r,f):[];
  const hold=!!f&&(r.outcome!==f.outcome||(r.outcome==='win'&&r.counts.killed!==f.counts.killed));
  const chosen=f&&refFlags.length&&!hold?f:r,record={stage,attempt,seed,coarseFlags,refFlags,hold,compared:[r.inputHash,q.inputHash,...(f?[f.inputHash]:[])],...(hold?{}:{outcome:chosen.outcome,inputHash:chosen.inputHash,authorityDigest:chosen.authorityDigest,counts:chosen.counts,time:chosen.time,hp:chosen.hp})};records.push(record);
  if(!hold&&chosen.outcome==='win'){assert.equal(chosen.counts.killed,chosen.counts.planned);assert.equal(chosen.counts.spawned,chosen.counts.planned);assert.ok(chosen.hp>0);progress++;win=true;}
  save();console.log(JSON.stringify({stage,attempt,hold,outcome:record.outcome??null,progress,simulations:simulations.length}));
  if(win)break;
 }
 if(!win)break;
}
save();console.log(JSON.stringify({originalProgress:meta.initialTrueProgress,branchProgress:progress,simulations:simulations.length,complete:progress===200}));
