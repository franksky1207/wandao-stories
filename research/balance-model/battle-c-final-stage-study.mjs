// Research-only paired C local relief. No A/B execution or endpoint tuning.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {gzipSync,gunzipSync} from 'node:zlib';
import {makeDenseStage,makeDenseEncounter,random,calibrationSeeds,holdoutSeeds} from './battle-dense-curves.mjs';
import {makeFinalCStage,makeFinalCEncounter,adjustmentAt,LOCAL_BANDS,mobs,BASIS} from './battle-c-final-stage-baseline.mjs';
import {makeProfile} from './battle-stages.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const dir=new URL('.',import.meta.url);
const read=n=>JSON.parse(readFileSync(new URL(n,dir),'utf8'));
const fingerprint=n=>createHash('sha256').update(readFileSync(new URL(n,dir))).digest('hex');
const catalog=read('battle-integrated-candidates.json');
const history=JSON.parse(gunzipSync(Buffer.from(read('battle-dense-lifecycle-results.json').raw.lives,'base64')));
const owner=Object.fromEntries(history.ownershipTracks.map(x=>[x.id,x]));
const stageOld=Array.from({length:200},(_,i)=>makeDenseStage(i+1,'C'));
const stageNew=Array.from({length:200},(_,i)=>makeFinalCStage(i+1));
const changed=n=>adjustmentAt(n).some(x=>x!==1);
const obs=.125, seeds=Array.from({length:48},(_,i)=>Math.floor(random((0x79b51e2b+199*i)>>>0)()*4294967296));
assert.equal(new Set([...calibrationSeeds,...holdoutSeeds,...seeds]).size,560);
const keyMetrics=['outcome','time','hp','maxHp','healthRatio','killedMobs','plannedMobs','spawnedMobs','peak','remaining','bossDeath','at90.hp','at120.hp','evt.roots','evt.effectiveRoots','evt.pendingPeak','evt.peakPerTick','evt.projectilePendingPeak','evt.summonPeak','observation.eventInstants', ...[0,1,2].flatMap(i=>['durationSeconds','emptySeconds','exactlyOneEnemySeconds','multiEnemySeconds','enemySeconds','cooldownReadyWithoutTarget','cooldownReadyOpportunities'].map(s=>'phases.'+i+'.'+s))];
const field=(obj,path)=>path.split('.').reduce((a,k)=>a?.[k],obj);
const collect=x=>keyMetrics.map(k=>{const a=field(x,k);return Number.isFinite(a)?+a.toFixed(6):a??null;});
const mixed={};
for(let i=1;i<200;i++)mixed[i]=makeProfile(i,'hybrid');
const snapshots={};
const anchors=[28,74,90,191];
for(const stage of anchors)for(const life of history.matched.filter(x=>x.curve==='C')){
 const a=life.attempts.find(k=>k.stage===stage);if(!a)continue;
 const built=owner[life.id].builds[a.build];
 snapshots[stage+'/'+life.id] = {id:life.id,stage,week:a.week,ownershipHash:life.ownershipHash,oldAttempt:a.attempt,
   legalActive:Object.keys(built.player.ranks).length,items:built.player.items.length,player:built.player};
}
function seedTape(c){return seeds.slice(c.slice??0,(c.slice??0)+c.n);}
function go(c){
 const p=c.type==='naked'?{ranks:c.skill?{[c.skill]:1}:{},items:[],gear:{},spec:'直擊'}:
   c.type==='owned'?snapshots[c.snapshot].player:mixed[c.stage];
 const old=stageOld[c.stage-1],next=stageNew[c.stage-1],a=[];
 for(const seed of seedTape(c)){
    const one=simulateBattle({player:p,encounter:makeDenseEncounter(old,seed),seed,step:obs,catalog});
    const two=changed(c.stage)?simulateBattle({player:p,encounter:makeFinalCEncounter(next,seed),seed,step:obs,catalog}):one;
    for(const r of [one,two]) {
       assert.equal(r.planned,c.stage===200?1753:next.count+1);
       if(r.outcome==='win')assert.ok(r.time>=120&&r.time<=180&&r.remaining===0&&r.hp>0);
    }
    a.push({seed,before:collect(one),after:collect(two),reused:!changed(c.stage)});
 }
 return [c.id,a];
}
function pairSummary(a){
 const r={before:{win:0,death:0,timeout:0},after:{win:0,death:0,timeout:0},promoted:0,regressed:0};
 for(const x of a){r.before[x.before[0]]++;r.after[x.after[0]]++;
   if(x.before[0]!=='win'&&x.after[0]==='win')r.promoted++;
   if(x.before[0]==='win'&&x.after[0]!=='win')r.regressed++;
 }
 function quant(b,p){const z=b.filter(Number.isFinite).sort((m,n)=>m-n);return z[Math.floor((z.length-1)*p)]??null;}
 for(const name of ['time','healthRatio','killedMobs','peak','remaining','evt.roots','evt.pendingPeak','observation.eventInstants','phases.0.emptySeconds','phases.0.multiEnemySeconds']){
  const i=keyMetrics.indexOf(name);
  const sides=Object.fromEntries(['before','after'].map(k=>[k,[.1,.5,.9].map(p=>quant(a.map(x=>x[k][i]),p))]));
  r[name]=sides;
 }
 return r;
}
function makeJobs(){
 const cases=Array.from({length:199},(_,i)=>({id:'F/'+(i+1),type:'frontier',stage:i+1,n:4,slice:0}));
 for(const anchor of anchors)for(const snapshot of Object.keys(snapshots).filter(x=>x.startsWith(anchor+'/'))){
    for(const stage of [anchor-1,anchor,anchor+1])cases.push({id:'O/'+snapshot+'/'+stage,type:'owned',anchor,stage,snapshot,n:2,slice:6});
 }
 for(const skill of catalog.skills.filter(x=>x.numeric.tiers[0].segments.some(s=>s.coefficientPct>0)))cases.push({id:'N/'+skill.id,type:'naked',stage:1,skill:skill.id,n:8,slice:12});
 cases.push({id:'N/no',type:'naked',stage:1,n:8,slice:12});
 return cases;
}
async function main(){
 // Suitable for continued work while lifecycle and end-game another agent run.
 const all=makeJobs(),kind=process.env.C_FINAL_STAGE_SCOPE;
 const rows=kind?all.filter(x=>x.type===kind):all;
 const jobs=Array.from({length:Math.min(rows.length,Number(process.env.C_FINAL_STAGE_WORKERS)||6)},()=>[]);
 rows.forEach((x,i)=>jobs[i%jobs.length].push(x));
 const chunks=await Promise.all(jobs.map(j=>new Promise((ok,bad)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{finalCStageJobs:j}});
   w.on('message',ok);w.on('error',bad);w.on('exit',c=>{if(c)bad(new Error('stage worker '+c));});
 })));
 const by=Object.fromEntries(chunks.flat()),packed=gzipSync(JSON.stringify(Object.fromEntries(rows.map(c=>[c.id,by[c.id]]))),{level:9}).toString('base64');
 const summary=rows.map(c=>({...c,...pairSummary(by[c.id])}));
 const actual=rows.reduce((s,c)=>s+c.n*(changed(c.stage)?2:1),0);
 const out={basis:BASIS,step:obs,seeds,actual,logicalLabels:rows.reduce((s,c)=>s+2*c.n,0),cases:rows.length,keys:keyMetrics,stageOld,stageNew,bands:LOCAL_BANDS,
   snapshots:Object.fromEntries(Object.entries(snapshots).map(([k,{player,...v}])=>[k,v])),summary,packed,
   fingerprints:Object.fromEntries(['battle-dense-curves.mjs','battle-c-final-stages.mjs','battle-dense-lifecycle-results.json','battle-precision-model.mjs','battle-integrated-candidates.json'].map(n=>[n,fingerprint(n)])),
   limits:['Identical scenarios use one simulation and label before/after identically; actual is the count of executed battles.','Independent common-seed static frontiers test all 1–199; old legitimate-owned snapshots are from previously played C starts and held fixed across adjacent stages, not a new coupling or alternate unlock progression.','Pressure and action counts are proxy telemetry, not device frame timings or completed game acceptance.']};
 writeFileSync(process.argv[2]??'battle-c-final-stage-results.json',JSON.stringify(out)+'\n');
 console.log(JSON.stringify({actual,out:process.argv[2],labeled:out.logicalLabels,cases:rows.length}));
}
if(!isMainThread&&workerData?.finalCStageJobs)parentPort.postMessage(workerData.finalCStageJobs.map(go));
else if(isMainThread)await main();
