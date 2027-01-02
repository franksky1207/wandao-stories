import {mapFormalAudioEvent,movementCues,createFormalAudioResolver} from './formal-event-audio.mjs';
import {createSharedAudioManager,sharedAudioManager} from './shared-audio-manager.mjs';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Number(n)||0));
const db=n=>10**(n/20);
const volume=n=>clamp(n,0,1);
const wall=()=>globalThis.performance?.now?.()??Date.now();
const safeRandom=()=>globalThis.crypto?.getRandomValues?globalThis.crypto.getRandomValues(new Uint32Array(1))[0]/2**32:Math.random();
const normKey=e=>e.eventId??e.id??[e.rootId,e.effectId,e.actorId,e.targetId,e.type,e.segmentIndex,e.t??e.logicalTime,e.seq??e.sequence,e.kind].join('|');
function resolvedType(e){return e.type??e.eventType??e.kind}
export function mapBattleAudioEvent(e){const cues=mapFormalAudioEvent(e);return cues.length?{family:cues[0].id,priority:cues[0].priority,cues}:null}
export function createAudioEngine({musicIndex,soundIndex,assetBase='',assetURL,contextFactory,manager,ownerId='audio-engine',random=safeRandom,fetcher=globalThis.fetch?.bind(globalThis),now=wall,voiceLimit=typeof navigator!=='undefined'&&/mobile|iphone|ipad/i.test(navigator.userAgent)?16:24,cacheLimitBytes=64*1024*1024,mergeWindowMs=80,settings={}}={}) {
 const tracks=new Map((musicIndex?.tracks??[]).map(t=>[t.id,t])),sounds=new Map((soundIndex?.sounds??[]).map(t=>[t.id,t]));
 const terminalKind=t=>t?.terminalKind??(['G04','G05'].includes(t?.id)?t.id:null);
 const families=new Map();for(const t of sounds.values()){if(!families.has(t.family))families.set(t.family,[]);families.get(t.family).push(t)}
 const routeResolver=createFormalAudioResolver();
 const metrics={requested:0,played:0,merged:0,dropped:0,failed:0,peakVoices:0,ducks:0,passiveHealsSilent:0,zoneRefreshSilent:0,scheduledVoiceSeconds:0,scheduledGainSquaredSeconds:0,cacheBytes:0,errors:0};
 let battleSuspended=false,battleActive=false,voiceAbort=new AbortController(); const movementLast=new Map(),zoneCueRoots=new Set();
 let ctx=null,master=null,musicGain=null,duckGain=null,sfxGain=null,settlementGain=null,limiter=null,settled=false,locked=true,disposed=false,muted=Boolean(settings.muted),musicVolume=volume(settings.musicVolume??.7),sfxVolume=volume(settings.sfxVolume??.35),speed=1,track=null,parts=null,nodes=[],fading=[],paused=true,elapsed=0,started=0,loop=true,epoch=0,voiceEpoch=0,duckUntil=0,lastDuckAt=-Infinity,lastError=null,recent=new Map(),seen=new Map(),voices=new Set(),subscribers=new Set(),currentLoader=null,recovery=null;
 // Explicit contextFactory is retained for isolated offline/mocked engine tests.
 // Production and injected shared managers are page-owned, never engine-closed.
 const runtime=manager??(contextFactory?createSharedAudioManager({contextFactory,gestureTarget:null,closeWhenIdle:true,cacheLimitBytes}):sharedAudioManager());
 const lease=runtime.acquire({ownerId,onRunning:()=>{void activate()},onStateChange:state=>{if(state!=='running'&&!disposed){locked=true;emit()}}});
 const err=e=>{metrics.errors++;lastError=String(e?.message??e);emit()};
 const emit=()=>{for(const cb of subscribers){try{cb(getStatus())}catch{}}};
 const stopNode=n=>{try{n.onended=null;n.stop()}catch{}try{n.disconnect()}catch{}};
 const killVoice=(v)=>{if(!voices.has(v))return;voices.delete(v);try{v.source.stop()}catch{}try{v.source.disconnect()}catch{}try{v.gain.disconnect()}catch{}};
 const sweepVoices=()=>{for(const v of [...voices])if(ctx.currentTime>=v.end+0.05)killVoice(v)};
 const setGain=(node,v)=>{if(!node||!ctx)return;const p=node.gain,t=ctx.currentTime;try{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.015)}catch{p.value=v}};
 function applyVolumes(){setGain(master,muted?0:1);setGain(musicGain,musicVolume);setGain(sfxGain,sfxVolume*.40);setGain(settlementGain,sfxVolume*.92)}
 function makeContext(){
  if(ctx)return ctx;ctx=lease.getContext();master=ctx.createGain();musicGain=ctx.createGain();duckGain=ctx.createGain();sfxGain=ctx.createGain();settlementGain=ctx.createGain();
  if(ctx.createDynamicsCompressor){limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-7;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.12;master.connect(limiter);limiter.connect(lease.output())}else master.connect(lease.output());musicGain.connect(duckGain);duckGain.connect(master);sfxGain.connect(master);settlementGain.connect(master);duckGain.gain.value=1;applyVolumes();return ctx;
 }
 function activate(){
  if(disposed)return Promise.resolve(false);
  try{
   const c=makeContext();locked=c.state!=='running';
   if(locked){emit();return Promise.resolve(false)}
   if(!muted&&!paused&&track&&!nodes.length){
    if(parts)schedule();
    else if(!currentLoader){
     const task=ensureMusicLoaded();recovery=task;
     void task.then(()=>{if(recovery===task)recovery=null},()=>{if(recovery===task)recovery=null});
    }
   }
   emit();return recovery??Promise.resolve(true);
  }catch(e){locked=true;err(e);return Promise.resolve(false)}
 }
 async function unlock(){
  if(disposed)return false;
  try{
   makeContext(); // graph and resume invocation occur inside trusted gesture
   const ok=await lease.unlock();if(disposed)return false;
   if(!ok&&ctx.state!=='running'){locked=true;const failure=runtime.getStatus().lastError;if(failure)err(failure);else emit();return false}
   await activate();return !locked&&!disposed&&ctx?.state==='running';
  }catch(e){locked=true;err(e);return false}
 }
 const url=p=>assetURL?assetURL(p):assetBase?new URL(p,assetBase.endsWith('/')?assetBase:assetBase+'/').href:p;
 const decode=(path,kind,signal)=>lease.decode(url(path),{fetcher,kind,signal});
 function activeElapsed(){return elapsed+(!paused&&nodes.length&&ctx?Math.max(0,ctx.currentTime-started):0)}
 const segmentSize=p=>p?Math.max(0,Math.min(p.buffer.duration,p.end)-p.start):0;
 function position(){
  const e=activeElapsed();if(!track)return 0;if(!parts)return e;
  const a=segmentSize(parts.intro),b=segmentSize(parts.loop);if(e<a)return e;
  return loop&&b>0?a+(e-a)%b:Math.min(e,a+b)
 }
 function slice(buffer,part){const sr=part.sampleRateHz??44100;return {buffer,start:part.startSeconds??(part.effectiveStartSample??0)/sr,end:Math.min(buffer.duration,part.endSeconds??((part.effectiveEndSampleExclusive??Math.round(part.durationSeconds*sr))/sr))}}
 function schedule(){
  if(!ctx||ctx.state!=='running'||locked||disposed||paused||muted||!parts||nodes.length)return;
  const a=segmentSize(parts.intro),b=segmentSize(parts.loop);if(!(b>0))return;
  if(!loop&&elapsed>=a+b){paused=true;emit();return}
  let when=ctx.currentTime;started=when;const e=elapsed;const token=epoch;
  function mk(seg,at,offset,repeat,duration){
   const s=ctx.createBufferSource();s.buffer=seg.buffer;s.playbackRate.value=1;s.loop=repeat;
   if(repeat){s.loopStart=seg.start;s.loopEnd=seg.end} s.connect(musicGain);
   s.onended=()=>{nodes=nodes.filter(n=>n!==s);try{s.disconnect()}catch{}if(!repeat&&!nodes.length&&epoch===token&&!paused){elapsed=a+b;paused=true;emit()}};
   nodes.push(s);if(repeat)s.start(at,offset);else s.start(at,offset,Math.max(0,duration))
  }
  if(e<a&&parts.intro){mk(parts.intro,when,parts.intro.start+e,false,a-e);when+=a-e;mk(parts.loop,when,parts.loop.start,loop,b)}
  else {const offset=loop?(e-a)%b:Math.min(e-a,b);mk(parts.loop,when,parts.loop.start+Math.max(0,offset),loop,b-offset)}
 }
 function detachMusic(remember=true){if(remember)elapsed=activeElapsed();for(const n of nodes)stopNode(n);nodes=[]}
 function clearVoices(){voiceEpoch++;voiceAbort.abort();voiceAbort=new AbortController();for(const v of [...voices])killVoice(v);recent.clear();zoneCueRoots.clear();duckUntil=0;lastDuckAt=-Infinity;if(duckGain&&ctx){duckGain.gain.cancelScheduledValues(ctx.currentTime);duckGain.gain.value=1}}
 function terminateFading(){for(const n of fading)stopNode(n);fading=[]}
 function stop(){settled=false;battleActive=false;battleSuspended=false;movementLast.clear();epoch++;currentLoader?.abort();terminateFading();currentLoader=null;detachMusic(false);elapsed=0;paused=true;track=null;parts=null;clearVoices();seen.clear();routeResolver.clear();emit()}
 async function playTrack(id,options={}){
  if(disposed)return false;const t=tracks.get(id);if(!t)return false;settled=false;
  epoch++;let token=epoch;currentLoader?.abort();currentLoader=null;terminateFading();
  detachMusic(false);clearVoices();setGain(musicGain,musicVolume);track=t;parts=null;paused=false;elapsed=0;loop=options.loop??true;emit();if(!ctx||ctx.state!=='running'||locked||muted)return false;
  const ctrl=new AbortController();currentLoader=ctrl;
  try{const pb=t.playback,lb=await decode(pb.loop.path,'music',ctrl.signal);if(token!==epoch)return false;
   let ib=pb.intro?await decode(pb.intro.path,'music',ctrl.signal):null;if(token!==epoch)return false;
   parts={loop:slice(lb,pb.loop),intro:ib?slice(ib,pb.intro):null};if(!paused)schedule();emit();return true
  }catch(e){if(token===epoch&&e?.name!=='AbortError'){parts=null;metrics.failed++;err(e)}return false}finally{if(currentLoader===ctrl)currentLoader=null}
 }
 async function ensureMusicLoaded(){
  if(!track||parts||paused||muted||locked||currentLoader)return;const oldElapsed=elapsed,oldTrack=track.id,oldLoop=loop,oldEpoch=epoch;await playTrack(oldTrack,{loop:oldLoop});if(oldElapsed&&track?.id===oldTrack&&epoch===oldEpoch+1)seek(oldElapsed)
 }
 function pause(){if(battleActive)battleSuspended=true;if(paused){clearVoices();return;}detachMusic(true);paused=true;clearVoices();emit()}
 async function resume(){battleSuspended=false;if(!track)return false;paused=false;if(!locked&&!muted){if(parts)schedule();else await ensureMusicLoaded()}emit();return !locked}
 function seek(seconds){if(!track)return;detachMusic(false);elapsed=clamp(seconds,0,track.durationSeconds??Number.MAX_SAFE_INTEGER);if(!paused)schedule();emit()}
 function setMusicVolume(x){musicVolume=volume(x);applyVolumes();emit()}
 function setSfxVolume(x){sfxVolume=volume(x);if(sfxVolume===0)clearVoices();applyVolumes();emit()}
 function setMuted(x){muted=Boolean(x);if(muted){detachMusic(true);terminateFading();clearVoices()}applyVolumes();if(!muted&&!paused){if(parts)schedule();else void ensureMusicLoaded()}emit()}
 function setSpeed(x){speed=clamp(x,1,4);emit()}
 function duck(terminalDuration=0){
  if(!ctx||!duckGain||muted||sfxVolume<=0)return;
  const t=ctx.currentTime;if(!terminalDuration&&t-lastDuckAt<.8)return;
  lastDuckAt=t;duckUntil=t+(terminalDuration||.20);
  const p=duckGain.gain;p.cancelScheduledValues(t);p.setTargetAtTime(db(terminalDuration?-12:-3),t,.012);
  p.setTargetAtTime(1,duckUntil,.08);metrics.ducks++
 }
 function chooseVoice(family,priority,background){
  sweepVoices();const cap=priority<=1?voiceLimit:Math.max(1,voiceLimit-4);const same=[...voices].filter(v=>v.family===family);
  if(same.length>=(background?1:priority<=1?3:2)){const low=same.filter(v=>v.priority>priority).sort((a,b)=>b.priority-a.priority)[0];if(low)killVoice(low);else return false}
  if(voices.size>=cap){const low=[...voices].filter(v=>v.priority>priority).sort((a,b)=>b.priority-a.priority||a.end-b.end)[0];if(low)killVoice(low);else return false}
  return true
 }
 async function playEffect(id,opts={}){
  metrics.requested++;if(disposed||muted||locked||!ctx||ctx.state!=='running'||sfxVolume<=0||(globalThis.document?.hidden&&!opts.audition)||(battleSuspended&&!opts.audition)){metrics.dropped++;return false}
  const choices=families.get(id);const baseSound=sounds.get(id)??choices?.[Math.min(choices.length-1,Math.floor(clamp(random(),0,.999999)*choices.length))];const sound=baseSound;if(!sound){metrics.failed++;return false}
  const terminalCue=!!terminalKind(sound);const priority=terminalCue?0:clamp(opts.priority??sound.priority??2,0,3),tok=voiceEpoch,t0=now(),bucket=opts.mergeKey;
  if(bucket){const prev=recent.get(bucket);if(prev!==undefined&&t0-prev<(opts.windowMs??mergeWindowMs)&&!terminalCue){metrics.merged++;return false}recent.set(bucket,t0);if(recent.size>1024)recent.delete(recent.keys().next().value)}
  try{const b=await decode(sound.path,'sfx',voiceAbort.signal);if(tok!==voiceEpoch||disposed||muted||locked||ctx?.state!=='running'||sfxVolume<=0||(globalThis.document?.hidden&&!opts.audition)||(battleSuspended&&!opts.audition)||(now()-t0>180&&priority>1)){metrics.dropped++;return false}
   if(terminalCue){sweepVoices();for(const v of [...voices])if(v.terminalCue||v.family==='G04'||v.family==='G05')killVoice(v);if(voices.size>=voiceLimit){const victim=[...voices].sort((a,b)=>b.priority-a.priority||a.end-b.end)[0];if(victim)killVoice(victim)}}else if(!chooseVoice(sound.family,priority,opts.background)){metrics.dropped++;return false}
   const source=ctx.createBufferSource(),gain=ctx.createGain(),rate=terminalCue||opts.audition?1:2**((clamp(opts.tier??1,1,4)-1)*.39/12)*(opts.side==='enemy'?.97:1);source.buffer=b;source.playbackRate.value=rate;gain.gain.value=opts.audition?clamp(opts.auditionGain??sound.auditionGain??1,0,2.5):terminalCue?1:(priority===0?.85:priority===1?.69:priority===2?.43:.25)*(opts.side==='enemy'?.92:1)*(opts.trim??1);
   source.connect(gain);gain.connect(terminalCue?settlementGain:sfxGain);const v={source,gain,family:sound.family,priority,terminalCue,end:ctx.currentTime+b.duration/rate};voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();gain.disconnect()}catch{};emit()};source.start();metrics.played++;metrics.peakVoices=Math.max(metrics.peakVoices,voices.size);const duration=b.duration/rate;metrics.scheduledVoiceSeconds+=duration;metrics.scheduledGainSquaredSeconds+=duration*(gain.gain.value*sfxVolume*(terminalCue?.92:.40))**2;
   if(!opts.audition&&(terminalCue||['G01','G03','AV-BOSS-DEATH'].includes(sound.id)))duck(terminalCue?b.duration:0);emit();return true
  }catch(e){if(e?.name==='AbortError'){metrics.dropped++;return false}metrics.failed++;err(e);return false}
 }
 async function beginBattle(category){
  const key=category==='boss'||category==='battle-boss'?'battle-boss':'battle-general',pool=musicIndex?.pools?.[key]??[];
  battleActive=true;battleSuspended=false;movementLast.clear();if(!pool.length)return false;seen.clear();
  // Warm just the two terminal UI cues at an unlocked battle entry; regular voice assets remain lazy.
  const task=playTrack(pool[Math.floor(clamp(random(),0,.999999)*pool.length)],{loop:true});
  if(ctx&&!locked&&!muted){for(const id of ['G04','G05']){const cue=sounds.get(id);if(cue)void decode(cue.path,'sfx',voiceAbort.signal).catch(()=>{});}}
  return task
 }
 function dispatchCues(cues,e,key){
  if(!cues.length)return false;
  if(seen.has(key)){metrics.merged++;return false}seen.set(key,now());if(seen.size>4096)seen.delete(seen.keys().next().value);
  const side=e.team==='enemy'?'enemy':'player';
  const tier=({I:1,II:2,III:3,IV:4})[String(e.effectId??'').split('-')[1]]??1;
  // Playback-only density policy: group by real asset/side and perceptual role,
  // never drop authority events or alter original skill/material identity.
  const type=resolvedType(e);
  // 03D enters/refreshes one continuous zone: one sound per real root, not
  // a segment AND a sound per newly slowed actor on every step.
  const zone=e.effectId==='03D'&&(type==='segment'||(type==='control'&&e.accepted===true));
  if(zone&&e.rootId!=null){
   const z=[side,e.ownerId??e.actorId,e.rootId].join('|');
   if(zoneCueRoots.has(z)){metrics.zoneRefreshSilent++;return false;}
   zoneCueRoots.add(z);if(zoneCueRoots.size>1024)zoneCueRoots.delete(zoneCueRoots.values().next().value);
  }
  const periodic=(e.family==='T'||/^(dot|dotTick|periodic|tick)$/i.test(String(e.kind??'')))&&e.kind!=='endingShatter';
  const strong=(type==='hit'||type==='damage')&&!periodic&&(e.major===true||e.critical===true||e.killed===true||(Number(e.maxHp)>0&&Number(e.amount??e.actual??e.effectiveDamage??e.damage)/e.maxHp>=.08));
  const emitCue=c=>{
   let priority=c.priority,windowMs=mergeWindowMs,trim=1,background=false,role='contact';
   if(c.id==='G01'){windowMs=1000;role='alert';priority=0;}
   else if(c.id==='G03'||c.id==='AV-BOSS-DEATH'){windowMs=800;role='boss';priority=0;}
   else if(zone||type==='control'||c.id==='G06'){windowMs=zone?450:240;trim=.66;background=true;priority=Math.max(priority,2);role='control';}
   else if(type==='heal'){windowMs=200;trim=.82;role='heal';}
   else if(type==='death'){windowMs=180;priority=Math.min(priority,1);trim=.85;role='death';}
   else if(type==='hit'||type==='damage'){
    if(periodic){windowMs=180;trim=.70;background=true;priority=Math.max(priority,2);role='periodic';}
    else {windowMs=100;if(strong){priority=Math.min(priority,1);role='strong';}}
   }
   else if(type==='segment'||type==='spawn'||type==='summonEnd'||type==='summon-end'||type==='retarget'){windowMs=150;trim=.78;priority=Math.max(priority,2);background=true;role='motion';}
   else if(type==='move'||(typeof key==='string'&&key.startsWith('move|'))){windowMs=260;trim=.65;priority=3;background=true;role='move';}
   else if(type==='cast'){windowMs=120;trim=.9;background=true;role='cast';}
   // Distinguish genuine hit vs lower-value flight/refresh of the same audio asset.
   // Repeated priority-0 warnings still obey the same bucket clock.
   const bucket=c.id+'|'+(role==='alert'||role==='boss'?'global':side)+'|'+role;
   return playEffect(c.id,{priority,side,tier,windowMs,trim,background,mergeKey:bucket});
  };
  if(cues.length===1)return emitCue(cues[0]);
  return Promise.all(cues.map(emitCue)).then(xs=>xs.some(Boolean));
 }
 function handleEvent(e){
  if(!e||typeof e!=='object'||settled||battleSuspended)return false;
  const type=resolvedType(e);if(type==='end'||type==='terminal'){const outcome=e.result??e.outcome??e.label;if(['win','victory','lose','loss','defeat'].includes(outcome))void finishBattle(outcome);return false}
  if(type==='heal'&&['regen','onkill'].includes(e.source)){metrics.passiveHealsSilent++;return false}
  return dispatchCues(routeResolver.resolve(e),e,normKey(e));
 }
 function handleMovement(e){
  if(!battleActive||battleSuspended||settled||!e?.actorId)return false;
  const prev=movementLast.get(e.actorId),ms=now();if(prev!==undefined&&ms-prev<330)return false;
  const cues=movementCues(e);if(!cues.length)return false;
  movementLast.set(e.actorId,ms);if(movementLast.size>1024)movementLast.delete(movementLast.keys().next().value);
  return dispatchCues(cues,e,'move|'+e.actorId+'|'+e.t);
 }
 function finishBattle(result){
  const isWin=['win','victory'].includes(result),isLoss=['lose','loss','defeat'].includes(result);if(!isWin&&!isLoss||settled)return Promise.resolve(false);settled=true;battleActive=false;battleSuspended=false;movementLast.clear();epoch++;currentLoader?.abort();currentLoader=null;terminateFading();clearVoices();const fade=.12;if(ctx&&nodes.length){const t=ctx.currentTime;musicGain.gain.cancelScheduledValues(t);musicGain.gain.setTargetAtTime(0,t,.022);for(const n of nodes){fading.push(n);n.onended=()=>{fading=fading.filter(x=>x!==n);try{n.disconnect()}catch{}};try{n.stop(t+fade)}catch{}}nodes=[]}
  track=null;parts=null;elapsed=0;paused=true;seen.clear();const finished=playEffect(isWin?'G04':'G05',{priority:0});emit();return finished;
 }
 // Count retained decoded buffers separately from the shared LRU. A buffer may
 // occur in both readings; neither measures browser/GPU resident memory.
 function activeBufferBytes(){const refs=new Set([parts?.intro?.buffer,parts?.loop?.buffer,...nodes.map(n=>n.buffer),...fading.map(n=>n.buffer),...[...voices].map(v=>v.source.buffer)]);let bytes=0;for(const b of refs)if(b&&Number.isFinite(b.length*b.numberOfChannels*4))bytes+=b.length*b.numberOfChannels*4;return bytes;}
 function getStatus(){return {activeBufferBytes:activeBufferBytes(),trackId:track?.id??null,playing:!paused&&!!track,paused,muted,musicVolume,sfxVolume,position:position(),duration:track?.durationSeconds??0,unlocked:!locked&&ctx?.state==='running',activeVoices:voices.size,musicSources:nodes.length,speed,loop,lastError,audioRuntime:runtime.getStatus(),metrics:{...metrics,...lease.getStatus(),routeCache:routeResolver.getStats(),ducking:!!ctx&&ctx.currentTime<duckUntil}}}
 function subscribe(cb){subscribers.add(cb);return()=>subscribers.delete(cb)}
 function clearCache(){lease.clearCache();metrics.cacheBytes=0}
 let disposeTask=null;
 function dispose({fadeSeconds=0}={}){
  if(disposeTask)return disposeTask;
  if(disposed)return Promise.resolve();
  // Existing callers keep immediate disposal. A departing study route may
  // request a short bounded fade; the router awaits it before mounting audio peers.
  disposed=true;
  disposeTask=(async()=>{
   const fade=clamp(fadeSeconds,0,.25);
   if(fade>0&&ctx?.state==='running'&&!paused&&!muted&&nodes.length&&master){
    epoch++;currentLoader?.abort();currentLoader=null;clearVoices();terminateFading();
    try{
     const t=ctx.currentTime,p=master.gain;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(0,t+fade);
     for(const n of nodes){n.onended=null;n.stop(t+fade)}
     await new Promise(resolve=>setTimeout(resolve,Math.ceil(fade*1000)+20));
    }catch{} // a closed/suspended context still proceeds to the unconditional release
   }
   stop();clearCache();subscribers.clear();for(const n of [musicGain,duckGain,sfxGain,settlementGain,master,limiter])try{n?.disconnect()}catch{};await lease.release();ctx=null;master=musicGain=duckGain=sfxGain=settlementGain=limiter=null;locked=true;
  })();return disposeTask;
 }
 return {unlock,playTrack,playEffect,beginBattle,handleEvent,handleCommittedEvent:handleEvent,handleMovement,finishBattle,pause,resume,seek,stop,setMusicVolume,setSfxVolume,setMuted,setSpeed,getStatus,subscribe,clearCache,dispose};
}
