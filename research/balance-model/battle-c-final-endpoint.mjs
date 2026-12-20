// Frozen C endpoint fresh holdout; research only. Run blocks resume from validated checkpoints.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,mkdirSync,renameSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {Worker,workerData,isMainThread,parentPort} from 'node:worker_threads';
import {simulateBattle,battleCatalog} from './battle-precision-model.mjs';
import {makeDenseStage,makeDenseEncounter,random,calibrationSeeds,holdoutSeeds} from './battle-dense-curves.mjs';
import {makeCurveLoadout} from './curve-loadouts.mjs';

const BASIS='b2e7299c';const STAGE=makeDenseStage(200,'C');
const open=f=>readFileSync(new URL(f,import.meta.url));const json=f=>JSON.parse(open(f));
const sha=x=>createHash('sha256').update(x).digest('hex');
const fileHashes=Object.fromEntries(['battle-c-final-endpoint.mjs','battle-precision-model.mjs','battle-integrated-candidates.json','curve-loadouts.mjs','battle-dense-curves.mjs','battle-dense-tuning.json','battle-dense-endpoint.json','battle-stages.mjs'].map(f=>[f,sha(open(f))]));
const old=json('battle-dense-endpoint.json');
assert.deepEqual(STAGE,old.configs.C.find(x=>x.stage===200));
assert.equal(STAGE.count,1752);const step=old.step;
const oldBank=new Set([...calibrationSeeds,...holdoutSeeds,...old.seedBank]);
function individualSeeds(node,depth=0){
 if(depth>9||!node||typeof node!=='object')return;
 for(const [key,v] of Object.entries(node)){
  if(/^(?:seed|gseed|gSeed|seeds|seedBank|arenaSeed|gearSeed|enemySeed|battleSeed)$/i.test(key)) {
    for(const n of [v].flat(Infinity))if(Number.isInteger(n)&&n>=0&&n<=0xffffffff)oldBank.add(n);
  }else if(typeof v==='object')individualSeeds(v,depth+1);
 }
}
const historicalSources=['battle-dense-endpoint.json','battle-dense-lifecycle-results.json','battle-dense-witness.json','curve-win-audit.json','curve-horde-probe.json','battle-integrated-step-results.json','battle-dense-stages.json'];
for(const f of historicalSources)individualSeeds(json(f));
const oldAlt=random(46620382);
for(let i=0;i<4;i++)oldBank.add(Math.floor(oldAlt()*4294967296));
const bankSeed=2001203159,rand=random(bankSeed);
const seeds=[];const seen=new Set();
while(seeds.length<512) {
 const battle=Math.floor(rand()*4294967296),gear=(battle^0x505a1451)>>>0;
 if(oldBank.has(battle)||oldBank.has(gear)||oldBank.has((battle^0x505a1451)>>>0)||oldBank.has((gear^0x505a1451)>>>0)||
 seen.has(battle)||seen.has(gear))continue;
 seen.add(battle);seen.add(gear);seeds.push({battle,gear});
}
const main=['ivOrdinary','ivWash','ivHigh','ivPerfect'],side=['ivInitial','ivMatched','iiiFull','iiiIVGear','ivPartial','ivDelayed20','ivNoArtifacts'];
const activeCounts=(p)=>[1,2,3,4].map(rank=>Object.values(p.ranks).filter(r=>r===rank).length);
function loadout(id,seed){
 if(!['ivDelayed20','ivNoArtifacts'].includes(id))return makeCurveLoadout(id,seed);
 // Delaying an artifact story also disables the corresponding production effects during crafting.
 // A player can legally craft after artifact acquisition? Cannot disable permanent unlocks.
 // To avoid benefiting retroactively, use only the first raw craft. It is independent of item discounts,
 // excludes two-choice selection, and fits unaided base cost. Materials come from existing masteries.
 const x=makeCurveLoadout('ivInitial',seed);
 const keep=id==='ivDelayed20'?x.combat.items.filter(k=>Number(k.slice(0,2))%2===1):[];
 for(const k of x.combat.items)if(!keep.includes(k))delete x.progress.storyByRoute[k];
 return {...x,id,combat:{...x.combat,items:keep},ledger:{paidCraftTransactions:3,paidWashTransactions:0,materialPaid:{},sideArmNote:'直接接受首件；未取得的道具不提供二選一或減免。未載入成本捷徑，此組不估經濟。'}};
}
const frac=(a,b)=>b>0?a/b:null;
const cnt=(a,key)=>a.reduce((z,v)=>(z[v[key]]=(z[v[key]]??0)+1,z),{});
const sum=a=>a.reduce((n,x)=>n+x,0);
const near=(a,b)=>Math.abs(a-b)<Math.max(1e-4,Math.abs(b)*1e-7);
function simulate(id,i){
 const {battle,gear}=seeds[i],x=loadout(id,gear),encounter=makeDenseEncounter(STAGE,battle);
 const r=simulateBattle({player:x.combat,encounter,seed:battle,step,catalog:battleCatalog,healthTrajectory:true});
 const h=r.healthTrajectory;assert.ok(near(h.finalHp,r.hp)&&near(h.durationSeconds,r.time));
 assert.ok(near(h.maxHp-h.incomingEffective+h.healingEffective,r.hp)&&near(h.healingOffered-h.healingEffective,h.overheal),i);
 assert.ok(near(h.incomingRaw-h.incomingEffective,h.overkill));
 assert.ok(near(sum(h.phases.map(p=>p.durationSeconds)),h.durationSeconds));
 assert.ok(h.minHp<=r.hp&&h.secondsBelow[10]<=h.secondsBelow[25]+1e-7&&h.secondsBelow[25]<=h.secondsBelow[50]+1e-7);
 assert.equal(r.plannedMobs,1752);
 if(r.outcome==='win')assert.ok(r.hp>0&&r.remaining===0&&r.time>=120&&r.time<=180);
 if(r.outcome==='death')assert.ok(r.hp===0);
 const lines=x.slots.flatMap(s=>s.selected.lines.map(l=>({slot:s.kind,id:l.id,main:l.main,value:l.value,baseline:l.baseline})));
 const ratios=lines.map(l=>l.value/l.baseline);
 assert.equal(lines.length,3*(x.slots[0].tier+1));
 const gearQuality=sum(ratios)/ratios.length;
 const slots=x.slots.map(s=>[s.kind,s.tier,s.selected.main]);
 return {id,index:i,seed:battle,gearSeed:gear,outcome:r.outcome,time:r.time,secondsLeft:180-r.time,
   stage:{plannedMobs:r.plannedMobs,spawnedMobs:r.spawnedMobs,killedMobs:r.killedMobs,remaining:r.remaining,peak:r.peak,bossDeath:r.bossDeath,lastMobDeath:r.lastMobDeath,
     enemyComposition:{types:cnt(encounter.mobs,'type'),archetypes:cnt(encounter.mobs,'archetype')},at90:r.at90,at120:r.at120},
   hp:h,phases:r.phases,evt:r.evt,cast:r.cast,itemUsed:r.itemUsed,itemAttempt:r.itemAttempt,damage:r.damage,
   cadence:{emptySeconds:r.idleSeconds,readySkillSeconds:r.readySkillSeconds,noTargetReadySkillSeconds:r.noTargetReadySkillSeconds,
     readyTimeWithoutTargetFraction:frac(r.noTargetReadySkillSeconds,r.readySkillSeconds),
     readyOpportunities:r.evt.cooldownReadyOpportunities,readyOpportunitiesWithoutTarget:r.evt.cooldownReadyWithoutTarget,
     readyOpportunitiesWithoutTargetFraction:frac(r.evt.cooldownReadyWithoutTarget,r.evt.cooldownReadyOpportunities),
     appliedHits:r.evt.appliedHits,skillsActuallyCast:Object.keys(r.cast).length,itemsActuallyUsed:Object.keys(r.itemUsed).length},
   gear:{quality:gearQuality,maxRatio:Math.max(...ratios),top1LineCount:ratios.filter(v=>v>1.1898).length,slots,lines,stats:x.combat.gear,
     acquiredItems:x.combat.items,activeByTier:activeCounts(x.combat),nonCombatCounts:[1,2,3,4].map(k=>Object.values(x.nonCombatRanks).filter(v=>v===k).length),
     transactions:{craft:x.ledger.paidCraftTransactions,wash:x.ledger.paidWashTransactions}},
 };
}
const blockSize=16;
const tasks=[];
for(let i=0;i<512;i+=blockSize)for(const id of main)tasks.push({id,start:i,n:blockSize});
for(let i=0;i<64;i+=blockSize)for(const id of side)tasks.push({id,start:i,n:blockSize});
const identity=sha(JSON.stringify({basis:BASIS,stage:STAGE,step,seeds,fileHashes,tasks}));
const fname=t=>t.id+'-'+String(t.start).padStart(3,'0')+'.json.gz';
const compress=data=>gzipSync(Buffer.from(JSON.stringify(data)),{level:6});
const decode=buf=>JSON.parse(gunzipSync(buf));
const write=(file,data)=>{const temp=file+'.tmp-'+process.pid;writeFileSync(temp,data);renameSync(temp,file);};
function checkBlock(dir,task){
 const f=resolve(dir,fname(task));if(!existsSync(f))return null;
 const z=decode(readFileSync(f));
 assert.equal(z.identity,identity,'checkpoint is from a different model, runner, or seed bank');
 assert.deepEqual(z.task,task);
 assert.equal(z.rows.length,task.n);
 assert.ok(z.rows.every((x,i)=>x.id===task.id&&x.index===task.start+i&&x.seed===seeds[x.index].battle));
 return z.rows;
}
function doTask(dir,task){
 if(checkBlock(dir,task))return;
 const rows=[];
 for(let i=task.start;i<task.start+task.n;i++)rows.push(simulate(task.id,i));
 write(resolve(dir,fname(task)),compress({identity,task,rows}));
}
function stats(a){
 const ok=a.filter(Number.isFinite).sort((x,y)=>x-y),p=q=>ok[Math.floor((ok.length-1)*q)]??null;
 return {n:ok.length,min:ok[0]??null,p10:p(.1),p25:p(.25),p50:p(.5),p75:p(.75),p90:p(.9),max:ok.at(-1)??null,mean:ok.length?sum(ok)/ok.length:null};
}
const ratio=x=>x.hp.minHp/x.hp.maxHp;
const mapStats=(o,arr)=>Object.fromEntries(Object.entries(o).map(([key,fn])=>[key,stats(arr.map(fn))]));
function summary(a){
 return {...mapStats({minHp:x=>x.hp.minHp,minHpRatio:ratio,minHpTime:x=>x.hp.minHpTime,finalHp:x=>x.hp.finalHp,
  finalHpRatio:x=>x.hp.finalHp/x.hp.maxHp,secondsLeft:x=>x.secondsLeft,time:x=>x.time,
  below50:x=>x.hp.secondsBelow[50],below25:x=>x.hp.secondsBelow[25],below10:x=>x.hp.secondsBelow[10],
  incomingRaw:x=>x.hp.incomingRaw,incomingEffective:x=>x.hp.incomingEffective,overkill:x=>x.hp.overkill,
  healingOffered:x=>x.hp.healingOffered,healingEffective:x=>x.hp.healingEffective,overheal:x=>x.hp.overheal,
  regenerationEffective:x=>x.hp.regenerationEffective,
  nearDeathEntries:x=>x.hp.nearDeathEntries,nearDeathRecoveries:x=>x.hp.nearDeathRecoveries,maxRecoverySeconds:x=>x.hp.maxRecoverySeconds,
  killedMobs:x=>x.stage.killedMobs,left:x=>x.stage.remaining,peak:x=>x.stage.peak,bossDeath:x=>x.stage.bossDeath,lastMobDeath:x=>x.stage.lastMobDeath,
  itemsUsed:x=>x.cadence.itemsActuallyUsed,skillsCast:x=>x.cadence.skillsActuallyCast,empty:x=>x.cadence.emptySeconds,
  hits:x=>x.cadence.appliedHits,readyNoTarget:x=>x.cadence.readyTimeWithoutTargetFraction,
  opportunitiesNoTarget:x=>x.cadence.readyOpportunitiesWithoutTargetFraction,quality:x=>x.gear.quality,cd:x=>x.gear.stats.cd??0,
  caster:x=>x.stage.enemyComposition.types.caster??0,tank:x=>x.stage.enemyComposition.types.tank??0},a),
  n:a.length,unrecoveredNearDeath:a.filter(x=>x.hp.unrecoveredNearDeath).length,
  everNearDeath:a.filter(x=>x.hp.nearDeathEntries>0).length,everRecovered:a.filter(x=>x.hp.nearDeathRecoveries>0).length,
  phases:[0,1,2].map(i=>mapStats({
    hpStart:x=>x.hp.phases[i].startHp,hpEnd:x=>x.hp.phases[i].endHp,minHp:x=>x.hp.phases[i].minHp,
    below50:x=>x.hp.phases[i].secondsBelow[50],below25:x=>x.hp.phases[i].secondsBelow[25],below10:x=>x.hp.phases[i].secondsBelow[10],
    incomingRaw:x=>x.hp.phases[i].incomingRaw,incomingEffective:x=>x.hp.phases[i].incomingEffective,healingEffective:x=>x.hp.phases[i].healingEffective,
    overheal:x=>x.hp.phases[i].overheal,observedDuration:x=>x.phases[i].durationSeconds,
    casts:x=>x.phases[i].casts,nativeHits:x=>x.phases[i].nativeHits,terminalHits:x=>x.phases[i].terminalHits,
    effectiveRoots:x=>x.phases[i].effectiveRoots,killedMobs:x=>x.phases[i].killedMobs,spawnedMobs:x=>x.phases[i].spawnedMobs,
    peak:x=>x.phases[i].peak,empty:x=>x.phases[i].emptySeconds,exactlyOneEnemy:x=>x.phases[i].exactlyOneEnemySeconds,multiEnemy:x=>x.phases[i].multiEnemySeconds,
    noTargetReadyTime:x=>x.phases[i].noTargetReadySkillSeconds,allReadyTime:x=>x.phases[i].readySkillSeconds
  },a.filter(x=>x.phases[i].durationSeconds>0)))
 };
}
function bin(a){const n=a.length,k=a.filter(x=>x.outcome==='win').length;if(!n)return {n,k,rate:null,wilson95:null};
 const p=k/n,z=1.959963984540054,d=1+z*z/n,m=(p+z*z/(2*n))/d,e=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
 return {n,k,rate:p,wilson95:[Math.max(0,m-e),Math.min(1,m+e)],death:a.filter(x=>x.outcome==='death').length,timeout:a.filter(x=>x.outcome==='timeout').length};
}
function collect(dir,target){
 const rows=tasks.flatMap(t=>{const x=checkBlock(dir,t);assert.ok(x,'missing checkpoint: '+fname(t));return x;});
 assert.equal(rows.length,main.length*512+side.length*64);
 const by=Object.fromEntries([...main,...side].map(id=>[id,rows.filter(x=>x.id===id)]));
 const groups=Object.fromEntries(Object.entries(by).map(([id,a])=>[id,{...bin(a),all:summary(a),win:summary(a.filter(x=>x.outcome==='win')),
   loss:summary(a.filter(x=>x.outcome!=='win')),deathSummary:summary(a.filter(x=>x.outcome==='death')),
   timeoutSummary:summary(a.filter(x=>x.outcome==='timeout'))}]));
 const o=by.ivOrdinary,q=stats(o.map(x=>x.gear.quality));
 const strata={all:bin(o),belowMedian:bin(o.filter(x=>x.gear.quality<=q.p50)),aboveMedian:bin(o.filter(x=>x.gear.quality>q.p50)),
   notTopQuartile:bin(o.filter(x=>x.gear.quality<=q.p75)),topQuartile:bin(o.filter(x=>x.gear.quality>q.p75)),
   noTop1Line:bin(o.filter(x=>x.gear.top1LineCount===0)),hasTop1Line:bin(o.filter(x=>x.gear.top1LineCount>0)),
   withoutCD:bin(o.filter(x=>!x.gear.stats.cd)),withCD:bin(o.filter(x=>x.gear.stats.cd>0))};
 const switches=Object.fromEntries(main.slice(1).map(id=>[id,{n:512,ordinaryLossOtherWin:by[id].filter((y,j)=>y.outcome==='win'&&o[j].outcome!=='win').length,
   ordinaryWinOtherLoss:by[id].filter((y,j)=>y.outcome!=='win'&&o[j].outcome==='win').length}]));
 const out={basis:BASIS,modelBasis:battleCatalog.basis,archivedL200:STAGE,step,identity,fileHashes,bankSeed,seeds,
   oldSeedConflict:0,oldSeedCount:oldBank.size,historicalSources,total:rows.length,groups,strata,switches,
   interpretation:'保持舊 C，第 200 關 1752 小怪；不調參。四個主要組各 512 個新種子，另一批旁證各 64，共用可配對但不將組間計為獨立。普通勝裝分層不構成因果。單條詞綴 top1 約為截斷常態≥1.1898。時間占比與合法就緒事件比例分列。血線恢復為正生命低於10%後回達25%。',
   encoding:'gzip + base64 JSON array; exact raw group and index on rows',packed:compress(rows).toString('base64')};
 write(resolve(target),Buffer.from(JSON.stringify(out)+'\n'));
 console.log(Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{n:v.n,k:v.k,D:v.death,T:v.timeout,CI:v.wilson95}])));
}
if(!isMainThread) {
 for(const task of workerData.tasks){doTask(workerData.dir,task);parentPort.postMessage(fname(task));}
}else {
 const [mode='--run',path='/workspace/shared/wandao-c-final-runs/endpoint',outPath='research/balance-model/battle-c-final-endpoint.json']=process.argv.slice(2),dir=resolve(path);
 if(mode==='--smoke'){
  const x=simulate('ivOrdinary',0);console.log({stage:STAGE.count,identity,oldBank:oldBank.size,result:x.outcome,health:x.hp.minHp,seconds:x.time});
 }else if(mode==='--collect')collect(dir,outPath);
 else{
  assert.equal(mode,'--run');mkdirSync(dir,{recursive:true});
  const todo=tasks.filter(t=>!checkBlock(dir,t));const count=Math.min(12,Math.max(1,Number(process.env.C_FINAL_WORKERS)||4),todo.length);
  let finished=tasks.length-todo.length;
  console.log({identity,stage:STAGE.count,checkpointBlocks:tasks.length,finished,workers:count});
  await Promise.all(Array.from({length:count},(_,idx)=>new Promise((ok,bad)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{dir,tasks:todo.filter((_,i)=>i%count===idx)}});
   w.on('message',f=>{finished++;console.log(finished+'/'+tasks.length,f);});w.on('error',bad);w.on('exit',c=>c?bad(Error('exit '+c)):ok());
  })));
  collect(dir,outPath);
 }
}

