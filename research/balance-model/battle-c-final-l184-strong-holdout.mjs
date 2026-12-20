// Independent validation of a single prospective local mob-HP seam profile; not installed.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import assert from 'node:assert/strict';
import {makeFinalCStage,makeFinalCEncounter,BASIS} from './battle-c-final-stage-baseline.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const get=n=>JSON.parse(readFileSync(new URL(n,import.meta.url)));
const hist=JSON.parse(gunzipSync(Buffer.from(get('battle-dense-lifecycle-results.json').raw.lives,'base64')));
const owners=Object.fromEntries(hist.ownershipTracks.map(x=>[x.id,x]));
const catalog=get('battle-integrated-candidates.json'),holdout=[316874259,4012675831],stages=[183,184,185,186];
const frozenPatch=Object.freeze({184:.82,185:.85});
const candidates=get('battle-c-final-extra-seams.json').evidence.filter(x=>x.right===184).sort((a,b)=>a.life.localeCompare(b.life));
const policy=life=>life.split('/')[0];
const by=Object.groupBy(candidates,c=>policy(c.life));
const snapshot=[...Object.values(by).map(v=>v[0]),...Object.keys(by).sort().slice(0,3).map(k=>by[k][1])];
assert.equal(snapshot.length,8);
const jobs=snapshot.flatMap(s=>holdout.flatMap(seed=>stages.map(stage=>({stage,seed,life:s.life,build:s.oldBuild}))));
const snap=r=>({outcome:r.outcome,time:r.time,hp:r.healthRatio,killed:r.killedMobs,peak:r.peak,bossDeath:r.bossDeath,phases:r.phases.map(p=>({damage:p.damage,taken:p.taken,heal:p.heal,duration:p.durationSeconds}))});
function run(j){
 const base=makeFinalCStage(j.stage), x=frozenPatch[j.stage], p=owners[j.life].builds[j.build].player;
 const changed=x?{...base,mobHp:Math.round(base.mobHp*x)}:base;
 const doRun=c=>simulateBattle({player:p,encounter:makeFinalCEncounter(c,j.seed),step:.125,seed:j.seed,catalog});
 const a=doRun(base),b=x?doRun(changed):a;
 assert.equal(a.planned,b.planned);
 return {...j,before:snap(a),after:snap(b),same:!x,mobHpBefore:base.mobHp,mobHpAfter:changed.mobHp,count:base.count};
}
async function main(){
 const q=Array.from({length:4},()=>[]);jobs.forEach((x,i)=>q[i%q.length].push(x));
 const r=(await Promise.all(q.map(x=>new Promise((ok,bad)=>{const w=new Worker(new URL(import.meta.url),{workerData:{l185Cases:x}});w.on('message',ok);w.on('error',bad);w.on('exit',c=>{if(c)bad(new Error('seam worker '+c));});})))).flat();
 r.sort((a,b)=>a.stage-b.stage||a.life.localeCompare(b.life)||a.seed-b.seed);
 const total=r.reduce((s,x)=>s+(x.same?1:2),0);
 writeFileSync(process.argv[2]??'battle-c-final-l184-strong-holdout.json',JSON.stringify({basis:BASIS,holdout,frozenPatch,total,results:r,
  scope:'Optional C local candidate, fixed before running independent seeds on 8 deterministic historical first-L183-clear inventories ×2. Not installed. Old/new at183 and186 identical and only computed once. No change to strategy, opponent counts, L1/L200, boss or rates.'})+'\n');
 console.log({total,rows:r.length});
}
if(!isMainThread&&workerData?.l185Cases)parentPort.postMessage(workerData.l185Cases.map(run));
else if(isMainThread)await main();
