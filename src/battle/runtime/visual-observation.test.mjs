import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Worker} from 'node:worker_threads';
import {execFileSync} from 'node:child_process';
import {createBattleSession} from '../engine/model.mjs';
import {runtimeCodeHashes} from '../engine/model-id.generated.mjs';
import {modelFingerprint} from '../engine/catalog.mjs';
import {prepareDebugBattle,prepareFormalBattle} from '../engine/battle-gate.mjs';
import {createOfficialBattle} from '../engine/official-battle.mjs';
import {createAsyncBattleSession} from './async-session.mjs';
import {createDevelopmentBattleSession,isVisualObservation} from './development-session.mjs';
import {createPresentationBridge} from './presentation-bridge.mjs';
const input={player:{skills:{'03A':1}},seed:18,mode:'minimal',params:{step:.0125,movementBase:0,basicInterval:1},encounter:{kind:'regular',timeout:4,waves:[{at:0,actors:[{id:'hit-me',hp:100000,attack:5000,x:.5,y:.78,skills:[],gear:{crit:0,critd:1}}]}]}};
const asVisual=i=>({...i,visualImmortalPlayer:true,encounter:{...i.encounter,visualImmortalPlayer:true}});
async function run(i){const s=await createDevelopmentBattleSession(i),events=[];s.advanceTo(i.encounter.timeout);events.push(...s.drainEvents());const snapshot=s.snapshot(),result=s.result();s.dispose();return {snapshot,result,events};}
test('formal kernel/gate/catalog identity bytes unchanged; generated projection check passes',()=>{
 for(const [name,expected] of Object.entries(runtimeCodeHashes)){let raw=readFileSync(new URL('../engine/'+name,import.meta.url));assert.equal(createHash('sha256').update(raw).digest('hex'),expected,name);}
 const compiler=new URL('../../../tools/compile-visual-observation.mjs',import.meta.url);execFileSync(process.execPath,[compiler.pathname,'--check']);
});
test('explicit matching visual markers only; formal gate and original engine unaffected',async()=>{
 assert.equal(isVisualObservation(input),false);assert.equal(isVisualObservation(asVisual(input)),true);
 for(const i of [{...input,visualImmortalPlayer:true},{...input,encounter:{...input.encounter,visualImmortalPlayer:true}},{...input,visualImmortalPlayer:false,encounter:{...input.encounter,visualImmortalPlayer:true}}])await assert.rejects(()=>createDevelopmentBattleSession(i),/explicit matching/);
 assert.throws(()=>prepareDebugBattle({visualImmortalPlayer:true}),/unsupported debug option/);
 await assert.rejects(()=>prepareFormalBattle({visualImmortalPlayer:true}),/formal cannot accept/);
 assert.throws(()=>createOfficialBattle({visualImmortalPlayer:true}),/only official/);
 const src=prepareDebugBattle({stage:1,seed:42}),obs=asVisual(src);assert.deepEqual(obs.encounter.waves,src.encounter.waves);assert.deepEqual(obs.params,src.params);
 const canonical=createBattleSession(input);canonical.advanceTo(4);const expected=canonical.result();canonical.dispose();
 const formal=await run(input);assert.equal(formal.result.authorityDigest,expected.authorityDigest);assert.equal(formal.result.fingerprints.input,expected.fingerprints.input);assert.equal(formal.result.modelVersion,expected.modelVersion);assert.equal(formal.result.outcome,'loss');assert.equal(formal.result.visualImmortalPlayer,undefined);
 assert.equal(modelFingerprint().length,64);
});
test('repeated lethal hits keep positive floor, normal raw/actual, legal hits and no death or fake healing',async()=>{
 const v=await run(asVisual(input));
 assert.equal(v.result.outcome,'timeout');assert.equal(v.result.time,4);assert.equal(v.result.visualImmortalPlayer,true);assert.equal(v.result.formalProgressEligible,false);
 const player=v.snapshot.actors.find(a=>a.kind==='player');assert(player.alive);assert.equal(player.hp,1);
 const hits=v.events.filter(e=>e.type==='hit'&&e.targetId==='player');
 assert(hits.length>=2,JSON.stringify(hits));
 assert(hits.every(e=>e.raw>1000&&e.observationDamage===e.raw&&e.visualImmortalPlayer&&e.killed===false&&e.hpAfter===1&&e.actual===Math.min(e.hpBefore,e.raw)));
 assert(hits.slice(1).every(e=>e.actual===1));
 assert(!v.events.some(e=>e.type==='death'&&e.targetId==='player'));
 assert(!v.events.some(e=>e.type==='heal'&&e.targetId==='player'));
 assert(v.events.some(e=>e.type==='terminal'&&e.visualImmortalPlayer&&e.formalProgressEligible===false));
});
test('legal control and hit hooks still run; ordinary enemy death settles observation win and separate fingerprint',async()=>{
 const win={...input,encounter:{kind:'regular',timeout:6,waves:[{at:0,actors:[{id:'mob',hp:5,attack:0,x:.5,y:.77}]}]}};
 const formal=await run(win),v=await run(asVisual(win));
 assert.equal(formal.result.outcome,'win');assert.equal(v.result.outcome,'win');assert.deepEqual(v.result.counts,formal.result.counts);assert.equal(v.result.formalProgressEligible,false);assert.notEqual(v.result.authorityDigest,formal.result.authorityDigest);assert.notEqual(v.result.fingerprints.input,formal.result.fingerprints.input);
 assert(v.events.some(e=>e.type==='death'&&e.targetId==='mob'));
 // Same context path explicitly tests an accepted control and lethal hit.
 const {createContext:visualContext}=await import('../engine/visual-observation-model.generated.mjs');
 const source={id:'p',kind:'player',team:'player',x:.5,y:.85,hp:100,maxHp:100,attack:10};
 const enemy={id:'e',kind:'enemy',team:'enemy',x:.5,y:.77,hp:100,maxHp:100,attack:2000};
 assert.throws(()=>visualContext({actors:[source,enemy]}),/explicit/);
 let events=[];const ctx=visualContext({actors:[source,enemy],visualImmortalPlayer:true,mode:'debug',eventSink:e=>events.push(e)});
 ctx.damage('e','p',100,{family:'P',committed:true,rawAmount:2000,hitId:'one'});
 const accepted=ctx.control(ctx.actor('e'),ctx.actor('p'),{kind:'stun',seconds:1},{family:'P'});assert(accepted.accepted);
 assert.equal(ctx.actor('p').hp,1);assert(ctx.getTrace().some(e=>e.type==='hook'&&e.hook==='hit'));
 assert(events.some(e=>e.type==='control'&&e.accepted===true));
});
test('renderer gets calculated observation damage without changing formal actual amount',()=>{
 const observed=[];const renderer={time:0,realTime:0,actors:new Map(),stop(){},clear(){},setSpeed(){},setScene(){},update(){},push(e){observed.push(e)},render(){}};
 const b=createPresentationBridge({renderer});const snap={time:0,actors:[{id:'player',kind:'player',team:'player',x:.5,y:.85,hp:1,maxHp:100,alive:true},{id:'e',kind:'enemy',team:'enemy',x:.5,y:.77,hp:100,maxHp:100,alive:true}]};b.beginBattle('general',{snapshot:{...snap,visualImmortalPlayer:true,formalProgressEligible:false}});
 b.consume([{type:'hit',t:.1,actorId:'e',targetId:'player',actual:1,raw:2000,hpAfter:1,visualImmortalPlayer:true,observationDamage:2000,eventId:'obs'},{type:'hit',t:.1,actorId:'e',targetId:'player',actual:1,raw:2000,eventId:'formal'}],{...snap,time:.1});
 const hits=observed.filter(e=>e.type==='hit');assert.equal(hits[0].amount,2000);assert.equal(hits[0].actual,1);assert.equal(hits[1].amount,1);b.stop();
 b.beginBattle('general',{snapshot:snap});b.consume([{type:'hit',t:.1,actorId:'e',targetId:'player',actual:1,raw:2000,visualImmortalPlayer:true,observationDamage:2000,eventId:'old-obs'}],{...snap,time:.1});assert.equal(observed.filter(e=>e.type==='hit').at(-1).amount,1);b.stop();
});
class WorkerShim{
 constructor(url){const code=`import {parentPort,workerData} from 'node:worker_threads';globalThis.self={postMessage:data=>parentPort.postMessage(data),onmessage:null};await import(workerData);parentPort.on('message',data=>self.onmessage({data}));`;this.worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(code)),{workerData:url.href});this.worker.on('message',data=>this.onmessage?.({data}));this.worker.on('error',e=>this.onerror?.(e));this.worker.on('messageerror',e=>this.onmessageerror?.(e));}postMessage(x){this.worker.postMessage(x)}terminate(){return this.worker.terminate()}
}
test('real Node worker RPC and direct observation agree; next formal session does not inherit immortality',async()=>{
 const visual=asVisual(input),direct=await run(visual),worker=await createAsyncBattleSession(visual,{WorkerClass:WorkerShim});try{assert.equal(worker.backend,'worker');assert.equal(worker.initial.snapshot.visualImmortalPlayer,true);const r=await worker.advanceTo(4);assert.equal(r.result.authorityDigest,direct.result.authorityDigest);assert.deepEqual(r.result.counts,direct.result.counts);assert.equal(r.result.playerHp,1);}finally{worker.dispose();}
 const next=await createAsyncBattleSession(input,{preferWorker:false});try{const r=await next.advanceTo(4);assert.equal(r.result.outcome,'loss');assert.equal(r.result.visualImmortalPlayer,undefined);}finally{next.dispose();}
});
