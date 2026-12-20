// Optional independent small C-L200 calibration, only if frozen holdout misses target.
// Do not run or apply a candidate without the experiment owner's go-ahead.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {Worker,parentPort,workerData,isMainThread} from 'node:worker_threads';
import {resolve} from 'node:path';
import {makeDenseStage,makeDenseEncounter,calibrationSeeds,holdoutSeeds} from './battle-dense-curves.mjs';
import {makeCurveLoadout} from './curve-loadouts.mjs';
import {simulateBattle,battleCatalog} from './battle-precision-model.mjs';
const stage=makeDenseStage(200,'C');
const prior=JSON.parse(readFileSync(new URL('./battle-dense-endpoint.json',import.meta.url)));
assert.deepEqual(stage,prior.configs.C.at(-1));
assert.equal(stage.count,1752);
const ratios={frozen:1,late102:1.02,late104:1.04,late106:1.06};
const groups=['ivOrdinary','ivWash','ivHigh','ivPerfect'];
// A retrospective calibration bank independent from validation/holdout, never used as final evidence.
const seeds=calibrationSeeds.slice(128,176);
assert.equal(seeds.length,48);
for(const seed of seeds)assert.ok(!holdoutSeeds.includes(seed)&&!prior.seedBank.includes(seed));
function run(task){
 const mult=ratios[task.id];
 const rows=seeds.map(seed=>{
  const e=makeDenseEncounter(stage,seed);
  const player=makeCurveLoadout(task.group,(seed^0x505a1451)>>>0).combat;
  let changed=0;
  if(mult!==1)for(const m of e.mobs)if(m.at>=75){
   const revised=Math.round(m.attack*mult);if(revised!==m.attack)changed++;
   m.attack=revised;
  }
  const r=simulateBattle({player,seed,encounter:e,step:prior.step,catalog:battleCatalog,healthTrajectory:true});
  return [seed,r.outcome,r.time,r.hp,r.healthTrajectory.minHp,r.maxHp,r.remaining,changed];
 });
 return {...task,rows};
}
function count(x){
 const n=x.length,k=x.filter(y=>y[1]==='win').length,death=x.filter(y=>y[1]==='death').length,z=1.95996398454,p=k/n,d=1+z*z/n;
 const center=(p+z*z/(2*n))/d,r=z*Math.sqrt(p*(1-p)/n+z*z/4/n**2)/d;
 return {n,k,death,timeout:n-k-death,rate:p,wilson95:[center-r,center+r]};
}
if(!isMainThread) {
 for(const t of workerData.tasks)parentPort.postMessage(run(t));
}else {
 assert.equal(process.argv[2],'--probe');
 const newBank=JSON.parse(readFileSync(new URL('./battle-c-final-endpoint.json',import.meta.url))).seeds;
 assert.ok(newBank&&Array.isArray(newBank),'Frozen validation evidence has not finished');
 for(const b of newBank)assert.ok(!seeds.includes(b.battle)&&!seeds.includes(b.gear));
 const target=resolve(process.argv[3]??'/workspace/shared/wandao-c-final-runs/calibration/c-pilot.json');
 mkdirSync(resolve(target,'..'),{recursive:true});
 const tasks=Object.keys(ratios).flatMap(id=>groups.map(group=>({id,group})));
 const workers=Math.min(tasks.length,Number(process.env.C_PILOT_WORKERS)||4);
 const rows=(await Promise.all(Array.from({length:workers},(_,i)=>new Promise((ok,bad)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{tasks:tasks.filter((_,j)=>j%workers===i)}});
  const result=[];w.on('error',bad);w.on('message',row=>{result.push(row);console.log(JSON.stringify({progress:[row.id,row.group],...count(row.rows),firstDeaths:row.rows.filter(r=>r[1]==='death'&&r[2]<120).length}));});w.on('exit',c=>c?bad(new Error('worker '+c)):ok(result));
 })))).flat().sort((a,b)=>a.id.localeCompare(b.id)||a.group.localeCompare(b.group));
 const baseline=Object.fromEntries(rows.filter(x=>x.id==='frozen').map(x=>[x.group,x.rows]));
 const summary=rows.map(x=>({...x,rows:undefined,counts:count(x.rows),
    flipWinLost:x.rows.filter((z,i)=>z[1]!=='win'&&baseline[x.group][i][1]==='win').length,
    flipLossWin:x.rows.filter((z,i)=>z[1]==='win'&&baseline[x.group][i][1]!=='win').length}));
 writeFileSync(target,JSON.stringify({stage,ratios,seeds,criteria:'候選僅改第200關至少75秒生成的普通敵原始攻擊，不改既有實作、時序、數量、體力、魔王或池。舊校準專用銀行，不計入凍結C終驗。不得直接發布或改權威規格。',legend:['seed','outcome','time','finalHp','minHp','maxHp','remaining','mobAttackChanges'],summary,rows})+'\n');
 console.log(summary);
}

