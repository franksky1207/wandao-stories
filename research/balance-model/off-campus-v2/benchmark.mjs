// 3A only: small non-official representative fixtures; no production art, UI, stage table or balance sweep.
import {performance} from 'node:perf_hooks';
import {resourceUsage, memoryUsage, cpuUsage, argv} from 'node:process';
import {writeFileSync,readFileSync} from 'node:fs';
import {availableParallelism,cpus,platform,arch} from 'node:os';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createHash} from 'node:crypto';
const init0=performance.now(),initCPU=cpuUsage();
const {simulateBattle}=await import('./model.mjs');
const {affixBaseline}=await import('./catalog.mjs');
const raw=JSON.parse(readFileSync(new URL('../battle-integrated-candidates.json',import.meta.url)));
const source=JSON.parse(readFileSync(new URL('../../enemy-ability/battle-enemy-ability-candidates.json',import.meta.url)));
const initDelta=cpuUsage(initCPU);const init={wallMs:performance.now()-init0,cpuMs:(initDelta.user+initDelta.system)/1000,rssBytes:memoryUsage.rss()};
const allSkillIds=raw.skills.map(s=>s.id),allNonCombat=raw.nonCombat.map(s=>s.id),allItems=raw.items.map(s=>s.id);
const fx=(ids,n)=>Object.fromEntries(ids.map(id=>[id,n]));
function gear(tier){
 const cols={W:['dmg','crit','critd','typ','mob'],A:['hp','hpp','regen','dodge','onkill'],X:['cd','qty','area','dur','reach']};
 return Object.entries(cols).map(([kind,ids])=>({kind,tier,lines:ids.slice(0,tier+1).map((id,i)=>({id,main:i===0,value:affixBaseline(id,tier,i===0)}))}));
}
const bossIds=['battle-boss-16','battle-boss-37','battle-boss-40'];
const regularIds=source.rows.filter(x=>x.id.startsWith('battle-enemy-')).map(x=>x.id);
function build(kind){
 if(kind==='early')return {ranks:fx(['01A'],1),equipment:[],items:[]};
 if(kind==='mid')return {ranks:fx(['01A','01B','03A','04A','04B','07A','07B','09A','09B','11A','19A','19B','20A'],3),nonCombatRanks:fx(allNonCombat,3),items:['01D','04D','07D','09D','11D','19D','20D'],equipment:gear(2)};
 if(kind==='late')return {ranks:fx(allSkillIds.slice(0,36),4),nonCombatRanks:fx(allNonCombat,4),items:[],equipment:gear(4)};
 if(kind==='boss')return {ranks:fx(allSkillIds.filter(id=>['07','09','10','11','12','13','18','19','20','24','30','35','36','40'].includes(id.slice(0,2))),4),nonCombatRanks:fx(allNonCombat,4),items:['07D','09D','10D','11D','12D','13D','18D','19D','20D','24D','30D','35D','36D','40D'],equipment:gear(4)};
 return {ranks:fx(allSkillIds,4),nonCombatRanks:fx(allNonCombat,4),items:allItems,equipment:gear(4)};
}
function createFixture(kind){
 const settings={early:[6,1,17,130,8],mid:[24,3,18,700,20],late:[80,4,20,2200,28],boss:[42,3,22,1800,22],peak:[160,4,22,3500,32],dense:[240,1,6,8000,30]}[kind];
 const [count,wn,timeout,hp,attack]=settings;
 const waves=[];
 for(let w=0;w<wn;w++){
  let actors=[];
  for(let i=w;i<count;i+=wn){
   const local=i/wn|0;
   const enemyId=kind==='early'?['battle-enemy-05','battle-enemy-10'][i%2]:regularIds[(i*7)%regularIds.length];
   // Deterministic legal front or diagonal center, same fixtures under all observations/modes.
   actors.push({id:'e'+(i+1),enemyId,hp,attack,x:.12+(local%9)*.095,y:kind==='dense'?.13+(Math.floor(local/9)%14)*.025:.10+Math.floor(local/9)*.075});
  }
  waves.push({at:w*2.5,actors});
 }
 if(kind==='boss'||kind==='peak'){
  waves[kind==='boss'?1:2].actors.push({id:'boss',enemyId:kind==='boss'?bossIds[1]:bossIds[2],hp:kind==='boss'?18000:42000,attack:kind==='boss'?38:52,x:.5,y:.22});
 }
 return {player:build(kind),encounter:{kind:kind==='boss'||kind==='peak'?'boss':'regular',timeout,waves,...(kind==='boss'||kind==='peak'?{bossId:'boss'}:{})}};
}
function authoritative(r) {
 if(typeof r.authorityDigest==='string')return r.authorityDigest;
 // No observation fields, CPU time or trace included. Authority fingerprint when supplied plus invariant outcome.
 return createHash('sha256').update(JSON.stringify({outcome:r.outcome,reason:r.reason,time:r.time,playerHp:r.playerHp,playerMaxHp:r.playerMaxHp,stats:r.stats,authority:r.authorityDigest??r.fingerprints?.result})).digest('hex');
}
function runOne(job){
 const f=createFixture(job.kind), c0=cpuUsage(), t0=performance.now(), m0=memoryUsage();
 const r=simulateBattle({...f,seed:job.seed,observation:job.observation,mode:job.mode,params:job.params});
 const wallMs=performance.now()-t0,cu=cpuUsage(c0),mem=memoryUsage(),res=resourceUsage();
 return {job,wallMs,cpuMs:(cu.user+cu.system)/1000,logicalSeconds:r.time,outcome:r.outcome,reason:r.reason,playerHp:r.playerHp,counts:r.counts,stats:Object.fromEntries(Object.entries(r.stats??{}).filter(([k,v])=>typeof v==='number')),segmentVisitKeys:Object.keys(r.stats?.segmentVisits??{}).length,actorMetricKeys:Object.keys(r.stats?.byActor??{}).length,authorityDigest:authoritative(r),memory:{rssBefore:m0.rss,rssAfter:mem.rss,heapBefore:m0.heapUsed,heapAfter:mem.heapUsed,processPeakRssKB:res.maxRSS},traceRecords:r.trace?.length??0,profile:r.profile??null};
}
function runBatch(jobs){return jobs.map(runOne);}
if(!isMainThread){parentPort.postMessage({init,rows:runBatch(workerData.jobs)});}
else {
 const args=Object.fromEntries(argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
 const seedCount=Number(args.seeds??8),workers=Math.max(1,Math.min(Number(args.workers??2),availableParallelism(),4));
 const kinds=(args.cases??'early,mid,late,boss,peak').split(',');
 const seeds=Array.from({length:seedCount},(_,i)=>2026122700+i);
 const warm=kinds.map(kind=>runOne({kind,seed:1,mode:'research',observation:'minimal'})); // excluded from samples; per-kind initialization
 const jobs=kinds.flatMap(kind=>seeds.map(seed=>({kind,seed,mode:'research',observation:'minimal'})));
 const wall0=performance.now(), single=runBatch(jobs), singleWallMs=performance.now()-wall0;
 const parallelStart=performance.now(),blocks=Array.from({length:workers},()=>[]);
 jobs.forEach((j,i)=>blocks[i%workers].push(j));
 const blocksOut=await Promise.all(blocks.map(j=>new Promise((resolve,reject)=>{const w=new Worker(new URL(import.meta.url),{workerData:{jobs:j}});w.on('message',resolve);w.on('error',reject);w.on('exit',code=>{if(code)reject(Error('worker '+code));});})));
 const parallel=blocksOut.flatMap(x=>x.rows), parallelWallMs=performance.now()-parallelStart;
 const jKey=j=>j.kind+':'+j.seed, lookup=new Map(single.map(r=>[jKey(r.job),r]));
 const parallelMismatch=parallel.filter(r=>r.authorityDigest!==lookup.get(jKey(r.job)).authorityDigest);
 // Representative paired debug/precise/grid samples: 1 per kind, not all jobs.
 const debug=(args.fullDebug==='true'?jobs:kinds.map(kind=>({kind,seed:seeds[0],mode:'research'}))).map(j=>runOne({...j,observation:'debug'}));
 const debugMismatch=debug.filter(r=>r.authorityDigest!==lookup.get(jKey(r.job)).authorityDigest);
 const brute=args.brute==='true'?kinds.map(kind=>runOne({kind,seed:seeds[0],mode:'research',observation:'minimal',params:{spatialMode:'brute'}})):[];
 const bruteMismatch=brute.filter(r=>r.authorityDigest!==lookup.get(jKey(r.job)).authorityDigest);
 const fine=args.fine==='true'?kinds.map(kind=>runOne({kind,seed:seeds[0],mode:'research',observation:'minimal',params:{step:.025}})):[];
 const profileRows=args.profile==='true'?kinds.map(kind=>runOne({kind,seed:seeds[0],mode:'research',observation:'profile'})):[];
 const profileMismatch=profileRows.filter(r=>r.authorityDigest!==lookup.get(jKey(r.job)).authorityDigest);
 const fineCompare=fine.map(r=>{const a=lookup.get(jKey(r.job));return {kind:r.job.kind,baseOutcome:a.outcome,fineOutcome:r.outcome,baseTime:a.logicalSeconds,fineTime:r.logicalSeconds,baseHp:a.playerHp,fineHp:r.playerHp,baseCounts:a.counts,fineCounts:r.counts,exact:a.authorityDigest===r.authorityDigest}});
 const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
 const summaries=kinds.map(kind=>{let rows=single.filter(x=>x.job.kind===kind);return {kind,n:rows.length,cpuMedianMs:median(rows.map(x=>x.cpuMs)),cpuMaxMs:Math.max(...rows.map(x=>x.cpuMs)),wallMedianMs:median(rows.map(x=>x.wallMs)),logicalMedianSeconds:median(rows.map(x=>x.logicalSeconds)),outcomes:rows.map(x=>x.outcome),counts:rows.map(x=>x.counts),peakRssKB:Math.max(...rows.map(x=>x.memory.processPeakRssKB)),debugPairedMs:median(debug.filter(x=>x.job.kind===kind).map(x=>x.cpuMs))};});
 const out={scope:'3A representative synthetic fixtures only, not official stages, balance, game engine or device FPS',environment:{node:process.version,platform:platform(),arch:arch(),cpu:cpus()[0]?.model,availableParallelism:availableParallelism(),workers},seedCount,init,warm,singleWallMs,parallelWallMs,singleThroughput:jobs.length/(singleWallMs/1000),parallelThroughput:jobs.length/(parallelWallMs/1000),workerInit:blocksOut.map(x=>x.init),parallelMismatch:parallelMismatch.length,debugMismatch:debugMismatch.length,bruteMismatch:bruteMismatch.length,summary:summaries,single,parallel,debug,brute,fineCompare,fine,profileRows,profileMismatch:profileMismatch.length};
 const dst=args.out??'/tmp/wandao-3a-benchmark.json';writeFileSync(dst,JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({summary:summaries.map(({counts,...s})=>s),singleThroughput:out.singleThroughput,parallelThroughput:out.parallelThroughput,parallelMismatch:out.parallelMismatch,debugMismatch:out.debugMismatch,bruteMismatch:out.bruteMismatch,init},null,2));
 if(parallelMismatch.length||debugMismatch.length||bruteMismatch.length||profileMismatch.length)process.exitCode=1;
}
