// Replays a single immutable true authority trace through before/after
// presentation only; NO authoritative math, image decode, or GPU measurement.
import fs from 'node:fs';import zlib from 'node:zlib';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const before=process.argv[2]??'/tmp/horde-pre',trace=process.argv[3]??'/tmp/horde-av-trace-C198.json.gz',out=process.argv[4]??'/tmp/horde-presentation-replay.json';
const root=path.resolve(new URL('../../',import.meta.url).pathname),x=JSON.parse(zlib.gunzipSync(fs.readFileSync(trace)));
const manifest=JSON.parse(fs.readFileSync(root+'/assets/battle/effects/index.json')),actorIndex=JSON.parse(fs.readFileSync(root+'/assets/battle/battle-index.json')).assets;
const actorMeta=new Map(actorIndex.map(x=>[x.id,x])),getMeta=a=>{const e=actorMeta.get(a.enemyId);return e?{image:e.path,locomotion:e.locomotion,sizeClass:e.size_class}:{}};
const load=async root=>({R:(await import(pathToFileURL(root+'/src/battle/presentation/renderer.mjs'))).BattlePresentation,B:(await import(pathToFileURL(root+'/src/battle/runtime/presentation-bridge.mjs'))).createPresentationBridge,A:await import(pathToFileURL(root+'/src/audio/formal-event-audio.mjs'))});
const m={before:await load(before),after:await load(root)};
const stable=v=>JSON.stringify(v,(k,v)=>k==='_renderAssets'?undefined:v);const sh=()=>crypto.createHash('sha256');
const rows=[],checks=[],trials=Number(process.env.REPLAY_TRIALS??3);
function run(which,verify=false,limit=x.batches.length){
 const {R,B,A}=m[which],renderer=new R({getContext:()=>({})},{autoStart:false,damageMode:'merged',spriteBackend:'canvas2d',adaptiveDensity:false});
 renderer._requestFrame=()=>{};renderer.render=()=>{};renderer._image=async()=>null;renderer.setVisualManifest(manifest);
 const resolver=A.createFormalAudioResolver?.(),aHash=verify?sh():null,vHash=verify?sh():null,strictHash=verify?sh():null;let audioCount=0,cueCount=0,terminal=null,errors=0;
 const audio={handleEvent(e){const result=resolver?resolver.resolve(e):A.mapFormalAudioEvent(e);if(verify&&stable(result)!==stable(A.mapFormalAudioEvent(e)))throw Error('memoized audio mismatch '+e.eventId);if(aHash)aHash.update(stable(result));audioCount++;cueCount+=result.length;},finishBattle(v){terminal=v;}};if(which==='after')audio.handleCommittedEvent=audio.handleEvent;
 const bridge=B({renderer,audio,actorVisualResolver:getMeta,onError(){errors++;},now:()=>0});
 bridge.beginBattle('general',{snapshot:x.batches[0].snapshot});let prev=0;
 const cpu=process.cpuUsage(),start=performance.now();let peakEffects=0,peakNumbers=0;
 for(const q of x.batches.slice(0,limit)){const t=q.snapshot.time;bridge.consume(q.events,q.snapshot,{realDeltaSeconds:Math.max(0,t-prev)});prev=t;peakEffects=Math.max(peakEffects,renderer.effects.length);peakNumbers=Math.max(peakNumbers,renderer.numbers.length);
  if(vHash){const actorState=[...renderer.actors].map(([id,a])=>[id,a.hp,a._deadAt,a.x,a.y]),state={effects:renderer.effects,numbers:renderer.numbers,actorState,stats:renderer.eventsRendered};vHash.update(stable(state));
   const protectedEffects=renderer.effects.filter(e=>!(e.effectId==='03D'&&e.type==='control'&&e.kind==='slow'&&e.accepted===true&&e.rootId&&e.targetId&&Number.isFinite(e.duration)&&e.duration>0&&e.from&&e.to&&Math.hypot(e.from.x-e.to.x,e.from.y-e.to.y)<=1e-9&&Math.abs(e.moved??0)<=1e-9));
   strictHash.update(stable({...state,effects:protectedEffects}));}}
 const wallMs=performance.now()-start,u=process.cpuUsage(cpu),s=bridge.getStatus();
 const result={which,wallMs,cpuMs:(u.user+u.system)/1e3,verify,visualHash:vHash?.digest('hex'),protectedVisualHash:strictHash?.digest('hex'),audioHash:aHash?.digest('hex'),consumed:s.stats.consumed,visualEvents:s.stats.visualEvents,audioEvents:s.stats.audioEvents,audioCount,cueCount,terminal,errors,peakEffects,peakNumbers,cache:resolver?.getStats()};
 bridge.dispose();return result;
}
run('before',false,30);run('after',false,30);
const a=run('before',true),b=run('after',true);
for(const k of ['protectedVisualHash','audioHash','consumed','visualEvents','audioEvents','audioCount','cueCount','terminal','errors','peakNumbers'])checks.push({k,before:a[k],after:b[k],equal:a[k]===b[k]});
for(let i=0;i<trials;i++)for(const w of i%2?['after','before']:['before','after'])rows.push({...run(w,false),trial:i});
const result={scope:'isolated fixed true authority event replay, density optional ornament merge disabled; authored 03D stationary status marker intentionally differs, all protected effects/positions/numbers remain exact; no render/audio playback/GPU',fullVisualHashes:[a.visualHash,b.visualHash],traceSHA:crypto.createHash('sha256').update(fs.readFileSync(trace)).digest('hex'),authorityDigest:x.digest,historyDigest:x.historyDigest,batches:x.batches.length,gameSeconds:x.time,checks,rows};
fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');console.log({checks:checks.filter(x=>!x.equal),before:rows.filter(x=>x.which==='before').map(x=>x.wallMs),after:rows.filter(x=>x.which==='after').map(x=>x.wallMs),cache:b.cache,consumed:a.consumed,peakEffects:a.peakEffects,peakNumbers:a.peakNumbers});if(checks.some(x=>!x.equal)||a.errors||b.errors)process.exitCode=1;
