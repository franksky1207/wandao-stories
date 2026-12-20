// Independent re-read and reconciliation of final C endpoint corpus; no retuning.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {simulateBattle,battleCatalog} from './battle-precision-model.mjs';
import {makeDenseStage,makeDenseEncounter} from './battle-dense-curves.mjs';
import {makeCurveLoadout} from './curve-loadouts.mjs';
const input=process.argv[2]??new URL('./battle-c-final-endpoint.json',import.meta.url);
const out=JSON.parse(readFileSync(input));
const rows=JSON.parse(gunzipSync(Buffer.from(out.packed,'base64')));
const cfg=makeDenseStage(200,'C'), unchanged=JSON.parse(readFileSync(new URL('./battle-dense-endpoint.json',import.meta.url))).configs.C.at(-1);
assert.deepEqual(cfg,unchanged);assert.deepEqual(cfg,out.archivedL200);assert.equal(cfg.count,1752);
assert.equal(rows.length,2496);
assert.equal(new Set(out.seeds.map(x=>x.battle)).size,512);
assert.equal(new Set(out.seeds.map(x=>x.gear)).size,512);
assert.equal(new Set(out.seeds.flatMap(x=>[x.battle,x.gear])).size,1024);
for(const [file,hash] of Object.entries(out.fileHashes)) {
 assert.equal(createHash('sha256').update(readFileSync(new URL(file,import.meta.url))).digest('hex'),hash,file);
}
const main=new Set(['ivOrdinary','ivWash','ivHigh','ivPerfect']);
const nearly=(a,b,id='')=>assert.ok(Math.abs(a-b)<=Math.max(1e-5,Math.abs(b)*1e-8),id+': '+a+' vs '+b);
const sum=(a,fn=x=>x)=>a.reduce((u,x)=>u+fn(x),0);
const wins=a=>a.filter(x=>x.outcome==='win');
const stable=Object.groupBy(rows,x=>x.id);
for(const [k,a] of Object.entries(stable)){
 assert.equal(a.length,main.has(k)?512:64);
 for(let j=0;j<a.length;j++){
  const x=a[j];
  assert.equal(x.index,j);
  assert.equal(x.seed,out.seeds[j].battle);
  assert.equal(x.gearSeed,out.seeds[j].gear);
  assert.equal(x.stage.plannedMobs,1752);
  assert.equal(sum(Object.values(x.stage.enemyComposition.types)),1752);
  assert.equal(sum(Object.values(x.stage.enemyComposition.archetypes)),1752);
  assert.ok(['win','death','timeout'].includes(x.outcome));
  if(x.outcome==='death')assert.equal(x.hp.finalHp,0);
  if(x.outcome==='timeout')assert.equal(x.time,180);
  if(x.outcome==='win'){assert.equal(x.stage.remaining,0);assert.ok(x.hp.finalHp>0&&x.time>=120);}
  assert.ok(x.gear.lines.every(y=>y.value>=.75*y.baseline-1e-10&&y.value<=1.25*y.baseline+1e-10));
  nearly(sum(x.gear.lines,r=>r.value/r.baseline)/x.gear.lines.length,x.gear.quality);
  nearly(x.hp.initialHp+x.hp.healingEffective-x.hp.incomingEffective,x.hp.finalHp,'HP conservation');
  nearly(x.hp.healingOffered,x.hp.healingEffective+x.hp.overheal,'healing conservation');
  nearly(x.hp.incomingRaw,x.hp.incomingEffective+x.hp.overkill,'damage conservation');
  nearly(sum(x.hp.phases,r=>r.durationSeconds),x.time,'phase durations');
  nearly(sum(x.hp.phases,r=>r.healingEffective),x.hp.healingEffective,'phase healing');
  nearly(sum(x.phases,r=>r.killedMobs),x.stage.killedMobs,'phase kills');
  for(const threshold of [50,25,10])nearly(sum(x.hp.phases,r=>r.secondsBelow[threshold]),x.hp.secondsBelow[threshold],'threshold');
 }
 const g=out.groups[k];assert.equal(g.k,wins(a).length);assert.equal(g.n,a.length);
 const center=g.k/g.n, z=1.959963984540054;
 // Wilson as roots of the test inversion (quadratic).
 const A=g.n+z*z,B=-(2*g.n*center+z*z),C=g.n*center**2;
 const discriminant=Math.sqrt(Math.max(0,B*B-4*A*C));
 nearly(g.wilson95[0],Math.max(0,(-B-discriminant)/(2*A)));
 nearly(g.wilson95[1],Math.min(1,(-B+discriminant)/(2*A)));
}
const base=stable.ivOrdinary;
assert.equal(out.strata.noTop1Line.k,wins(base.filter(x=>x.gear.top1LineCount===0)).length);
assert.equal(out.strata.withoutCD.k,wins(base.filter(x=>!x.gear.stats.cd)).length);
const examples=[];
for(const k of main){
 const a=stable[k];
 for(const wanted of ['win','loss']){
  const x=a.find(y=>wanted==='win'?y.outcome==='win':y.outcome!=='win');
  if(!x)continue;
  const rx=makeCurveLoadout(k,x.gearSeed);
  const result=simulateBattle({player:rx.combat,encounter:makeDenseEncounter(cfg,x.seed),seed:x.seed,step:out.step,catalog:battleCatalog,healthTrajectory:true});
  assert.deepEqual(x.hp,result.healthTrajectory);
  assert.deepEqual(x.evt,result.evt);
  assert.deepEqual(x.cast,result.cast);
  assert.deepEqual(x.itemUsed,result.itemUsed);
  assert.equal(x.outcome,result.outcome);
  assert.equal(x.time,result.time);
  examples.push([k,wanted,x.seed,x.time]);
 }
}
console.log(JSON.stringify({checks:'unchanged C / seeds & gear / outcomes & Wilson / phase totals & HP / representative outcome replay',rows:rows.length,exampleReplays:examples}));

