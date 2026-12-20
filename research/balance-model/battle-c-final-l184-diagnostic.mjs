// Prospective cause test only. Not part of the frozen C stage module or progression.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import assert from 'node:assert/strict';
import {makeFinalCEncounter,makeFinalCStage,BASIS} from './battle-c-final-stage-baseline.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const get=n=>JSON.parse(readFileSync(new URL(n,import.meta.url)));
const history=JSON.parse(gunzipSync(Buffer.from(get('battle-dense-lifecycle-results.json').raw.lives,'base64')));
const owner=Object.fromEntries(history.ownershipTracks.map(x=>[x.id,x]));
const paired=get('battle-c-final-extra-seams.json').evidence.filter(x=>x.right===184);
const catalog=get('battle-integrated-candidates.json');
const summary=r=>({outcome:r.outcome,time:r.time,hp:r.healthRatio,kills:r.killedMobs,remaining:r.remaining,bossDeath:r.bossDeath,
  phases:r.phases.map(x=>({seconds:x.durationSeconds,damage:x.damage,taken:x.taken,heal:x.heal,peak:x.peak}))});
const base=makeFinalCStage(184), options={bossOnly:{...base,bossAttack:Math.round(base.bossAttack*.84)},mobOnly:{...base,mobHp:Math.round(base.mobHp*.875)},return185:makeFinalCStage(185)};
const jobs=paired.flatMap(x=>x.pairs.flatMap(p=>Object.keys(options).map(k=>({k,life:x.life,seed:p.seed,build:x.oldBuild,baseline:p.stages[1].after,left:p.stages[0].after}))));
function run(j){
 const stage=options[j.k], player=owner[j.life].builds[j.build].player, e=makeFinalCEncounter(stage,j.seed);
 const r=simulateBattle({player,encounter:e,seed:j.seed,step:.125,catalog});
 assert.equal(r.planned,stage.count+1);assert.equal(e.boss.at,90);
 return {...j,observed:summary(r)};
}
async function main(){
 const p=Array.from({length:4},()=>[]);
 jobs.forEach((x,i)=>p[i%p.length].push(x));
 const results=(await Promise.all(p.map(j=>new Promise((ok,bad)=>{
 const w=new Worker(new URL(import.meta.url),{workerData:{l184:j}});
 w.on('message',ok);w.on('error',bad);w.on('exit',c=>{if(c)bad(new Error('worker '+c));});
 })))).flat().sort((a,b)=>a.k.localeCompare(b.k)||a.life.localeCompare(b.life)||a.seed-b.seed);
 writeFileSync(process.argv[2]??'battle-c-final-l184-diagnostic.json',JSON.stringify({basis:BASIS,options,results,scope:'Only prospective diagnosis using previously discovered late-C seam. Same locally held previously-earned builds and same scenario seeds for scalar alternatives; no official selected C data or lifecycle changed. These are calibration comparisons, not a fresh validation bank.'})+'\n');
 console.log(results.length);
}
if(!isMainThread&&workerData?.l184)parentPort.postMessage(workerData.l184.map(run));
else if(isMainThread)await main();
