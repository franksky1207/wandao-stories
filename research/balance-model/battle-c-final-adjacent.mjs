// C-only adjacent matched control. The player's full build is held fixed across each edge.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {gzipSync} from 'node:zlib';
import {makeProfile} from './battle-stages.mjs';
import {makeCurveLoadout} from './curve-loadouts.mjs';
import {makeDenseStage,makeDenseEncounter} from './battle-dense-curves.mjs';
import {makeFinalCStage,makeFinalCEncounter,adjustmentAt,BASIS} from './battle-c-final-stage-baseline.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const catalog=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url)));
const step=.125, seeds=[2412698137,712671443], blocks=[1,10,25,40,60,75,95,110,130,150,175,190,199];
const configAnchor=i=>blocks.findLast(n=>n<=i);
const index={};const edges=[];
function request(n,build,seed){
 const key=n+'/'+build+'/'+seed;
 index[key]??={key,stage:n,build,seed};
 return key;
}
for(let n=1;n<200;n++){
 const build='hybrid@'+configAnchor(n);
 edges.push({left:n,right:n+1,build,pairs:seeds.map(s=>[request(n,build,s),request(n+1,build,s)])});
}
const ordinary={left:199,right:200,build:'ordinary-IV-fixed',pairs:seeds.map(s=>[request(199,'ordinary-IV-fixed',s),request(200,'ordinary-IV-fixed',s)])};
const config=p=>p.startsWith('hybrid@')?makeProfile(+p.split('@')[1],'hybrid'):makeCurveLoadout('ivOrdinary',1492819207).combat;
const planFields=['outcome','time','hp','healthRatio','killedMobs','spawnedMobs','peak','remaining','bossDeath','evt.roots','evt.effectiveRoots','evt.pendingPeak','evt.peakPerTick','observation.eventInstants'];
const phaseKeys=['durationSeconds','damage','taken','heal','emptySeconds','exactlyOneEnemySeconds','multiEnemySeconds','enemySeconds','cooldownReadyOpportunities','cooldownReadyWithoutTarget'];
const keys=[...planFields,...[0,1,2].flatMap(p=>phaseKeys.map(k=>'phases.'+p+'.'+k))];
const field=(o,k)=>k.split('.').reduce((x,y)=>x?.[y],o);
function run(j){
 const p=config(j.build), data={seed:j.seed,step,catalog,player:p};
 const before=simulateBattle({...data,encounter:makeDenseEncounter(j.stage,j.seed,'C')});
 const same=adjustmentAt(j.stage).every(x=>x===1);
 const after=same?before:simulateBattle({...data,encounter:makeFinalCEncounter(j.stage,j.seed)});
 const get=r=>keys.map(k=>Number.isFinite(field(r,k))?+field(r,k).toFixed(6):field(r,k)??null);
 for(const a of [before,after]){
  const f=makeFinalCStage(j.stage);assert.equal(a.planned,f.count+1);
  assert.ok(a.time<=180&&a.killedMobs<=a.spawnedMobs);
 }
 return [j.key,{before:get(before),after:get(after),same}];
}
function swing(left,right,keysMap,side){
 const a=left[side],b=right[side];
 const value=k=>(b[keysMap[k]]??0)-(a[keysMap[k]]??0);
 const rate=(r,k)=>{
    const t= [0,1,2].reduce((s,i)=>s+(r[keysMap['phases.'+i+'.'+k]]??0),0);
    return t/Math.max(r[keysMap.time],1e-9);
 };
 return {outcomes:[a[0],b[0]],seconds:value('time'),healthRatio:value('healthRatio'),kills:value('killedMobs'),peak:value('peak'),
   damagePerSecDelta:rate(b,'damage')-rate(a,'damage'),takenPerSecDelta:rate(b,'taken')-rate(a,'taken'),healPerSecDelta:rate(b,'heal')-rate(a,'heal')};
}
async function main(){
 const jobs=Object.values(index),p=Array.from({length:Math.min(jobs.length,Number(process.env.C_FINAL_ADJ_WORKERS)||4)},()=>[]);
 jobs.forEach((j,i)=>p[i%p.length].push(j));
 const d=Object.fromEntries((await Promise.all(p.map(j=>new Promise((ok,bad)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{finalCAdjJobs:j}});
  w.on('message',ok);w.on('error',bad);w.on('exit',c=>{if(c)bad(new Error('adj worker '+c));});
 })))).flat());
 const key=Object.fromEntries(keys.map((k,i)=>[k,i]));
 const summarized=[...edges,ordinary].map(e=>({...e,summary:e.pairs.map(([a,b])=>({before:swing(d[a],d[b],key,'before'),after:swing(d[a],d[b],key,'after')}))}));
 const actual=Object.values(d).reduce((s,x)=>s+(x.same?1:2),0);
 const packed=gzipSync(JSON.stringify(Object.fromEntries(jobs.map(j=>[j.key,d[j.key]]))),{level:9}).toString('base64');
 const hash=name=>createHash('sha256').update(readFileSync(new URL(name,import.meta.url))).digest('hex');
 const designs=Object.fromEntries([...new Set(summarized.map(e=>e.build))].map(b=>[b,config(b)]));
 writeFileSync(process.argv[2]??'battle-c-final-adjacent-results.json',JSON.stringify({basis:BASIS,actual,keys,seeds,step,blocks,designs,edges:summarized,packed,
  fingerprints:Object.fromEntries(['battle-c-final-stages.mjs','battle-precision-model.mjs','battle-integrated-candidates.json'].map(n=>[n,hash(n)])),
  limits:['199 edges ×2 seeds with unchanged full player setup across each edge; piecewise anchor changes only when starting a new adjacent pair, with extra right-side crossover simulations at boundary.', 'Additional 199→200 pair uses the same fixed ordinary IV/80/40 inventory, not a hidden prerequisite.', 'Damage/taken/heal exposure rates follow observed alive time. Early death can censor heavier pressure; inspect outcome and duration.', 'When enemy weights and health change together, pairing controls equipment + initial random tape, not the actual sampled enemy identities. These are joint encounter design comparisons, not isolated scalar causal claims.']})+'\n');
 console.log(JSON.stringify({edgeCount:edges.length,actual,rows:jobs.length}));
}
if(!isMainThread&&workerData?.finalCAdjJobs)parentPort.postMessage(workerData.finalCAdjJobs.map(run));
else if(isMainThread)await main();
