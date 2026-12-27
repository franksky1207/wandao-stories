/* Full stage198 authority parity without browser rendering. A Node thread wraps
 * the same Web Worker implementation through its actual message RPC contract. */
import path from 'node:path';
import fs from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {Worker} from 'node:worker_threads';
import assert from 'node:assert/strict';
import {createAsyncBattleSession} from '../../src/battle/runtime/async-session.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const fixture=process.argv[2]??path.join(root,'research/art/battle-8-evidence/dense-results.json'),out=process.argv[3]??'/tmp/stage2-worker-node-evidence.json';
const f=JSON.parse(fs.readFileSync(fixture)),input={player:f.player,encounter:f.encounter,params:f.params,seed:f.seed,mode:'profile'};
class WorkerShim{
 constructor(url){
  const code=`import {parentPort,workerData} from 'node:worker_threads';globalThis.self={postMessage:data=>parentPort.postMessage(data),onmessage:null};await import(workerData);parentPort.on('message',data=>self.onmessage({data}));`;
  this.worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(code)),{workerData:url.href});
  this.worker.on('message',data=>this.onmessage?.({data}));this.worker.on('error',e=>this.onerror?.(e));this.worker.on('messageerror',e=>this.onmessageerror?.(e));
 }
 postMessage(x){this.worker.postMessage(x);}
 terminate(){return this.worker.terminate();}
}
async function run(preferWorker){
 const s=await createAsyncBattleSession(input,{preferWorker,WorkerClass:WorkerShim});const memoryBefore=process.memoryUsage();const start=performance.now();let count=s.initial.events.length,batches=0,target=0,r,authority=0,maxPiece=0;const cpuStart=process.cpuUsage();
 try{while(!r?.update.done){target+=1/60;const begun=performance.now();r=await s.advanceTo(target,{maxTimestamps:120});maxPiece=Math.max(maxPiece,performance.now()-begun);count+=r.events.length;batches++;authority+=r.authorityMs;}
 const wallMs=performance.now()-start,cpu=process.cpuUsage(cpuStart),result=r.result;return {backend:s.backend,workerInitError:s.workerInitError,batches,events:count,authorityMs:authority,wallMs,cpuMs:(cpu.user+cpu.system)/1000,maxPieceMs:maxPiece,memoryBefore,memoryAfter:process.memoryUsage(),time:result.time,count:result.counts,authorityEvents:result.stats.events,outcome:result.outcome,digest:result.authorityDigest,playerHp:result.playerHp,profile:result.profile};}
 finally{s.dispose();}
}
const direct=await run(false),worker=await run(true);assert.equal(worker.backend,'worker');for(const key of ['events','time','outcome','digest','authorityEvents','playerHp'])assert.equal(direct[key],worker[key],key);assert.deepEqual(direct.count,worker.count);
const result={scope:'Full legal stage198 actual authority, direct versus real Node worker_threads invoking Web Worker protocol with 1x logical 60Hz partitions. No UI, rendering or audio; no hardware/browser performance claim.',fixture,stage:f.encounter.stage,seed:f.seed,direct,worker};fs.writeFileSync(out,JSON.stringify(result,null,2));
console.log(JSON.stringify({output:out,direct:direct.wallMs,worker:worker.wallMs,digest:worker.digest,time:worker.time,events:worker.events,authorityEvents:worker.authorityEvents,batches:worker.batches,scope:result.scope},null,2));
