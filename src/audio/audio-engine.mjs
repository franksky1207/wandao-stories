import {EFFECT_SOUND_MAP} from './effect-sound-map.mjs';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Number(n)||0));
const db=n=>10**(n/20);
const volume=n=>clamp(n,0,1);
const wall=()=>globalThis.performance?.now?.()??Date.now();
const safeRandom=()=>globalThis.crypto?.getRandomValues?globalThis.crypto.getRandomValues(new Uint32Array(1))[0]/2**32:Math.random();
const defaultContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)();
const noop=()=>{};
const normKey=e=>e.eventId??e.id??[e.rootId,e.effectId,e.actorId,e.targetId,e.type,e.segmentIndex,e.t??e.logicalTime,e.seq??e.sequence,e.kind].join('|');
const falseStatus=new Set(['blocked','wall-block','miss','not-applicable','invalid-target','guard','illegal','no-target','not-applicable','wall','illegal-target']);
const rejectStatus=new Set(['immune','resisted','resist','immunity','resistance','rejected-immunity','hard-control-immune','control-immune','抗性','免疫','免控']);
function resolvedType(e){return e.type??e.eventType??e.kind}
export function mapBattleAudioEvent(e) {
 if(!e||typeof e!=='object')return null;
 const type=resolvedType(e), row=EFFECT_SOUND_MAP[e.effectId], fs=(row?.families??[]).filter(f=>/^S\d{2}$/.test(f));
 const kind=e.kind??row?.segments?.[e.segmentIndex]?.kind;
 const purelyRestorative=fs.length>0&&fs.every(f=>f==='S17');
 const purelyControl=fs.length>0&&fs.every(f=>f==='S18');
 // These contextual routes come from the individual row's audio_mapping, not the renderer module.
 // V09 covers summon bodies AND their subsequent true attacks; never infer spawn from a lash.
 const summonSkill=String(e.effectId??'').match(/^(10A|14B|18A|20A|35A)-/)?.[1];
 const summonRoute={
  '10A':{summonEntry:'S15',summon:'S03',summonSweep:'S02',summonPounce:'S04',summonExit:'S02'},
  '14B':{summonEntry:'S04',summon:'S04',summonExit:'S04'},
  '18A':{summonEntry:'S05',summon:'S05',summonExit:'S05'},
  '20A':{summonEntry:'S14',summon:'S03',summonExit:'S04'},
  '35A':{summonEntry:'S15',summon:'S02',summonLash:'S02',summonExit:'S02'}
 }[summonSkill]?.[kind];
 const imprint=String(e.effectId??'').startsWith('01B-') ? (kind==='referenceSegment'||(e.effectId==='01B-IV'&&e.segmentIndex===3)?'S04':'S13'):null;
 const semantic=summonRoute&&fs.includes(summonRoute)?summonRoute:imprint&&fs.includes(imprint)?imprint:null;
 const first=(wanted=[],fallback=null)=>wanted.find(f=>fs.includes(f))??fallback??fs[0]??null;
 const damage=Number(e.amount??e.effectiveDamage??e.damage??0);
 const targetPlayer=e.targetTeam==='player'||e.targetId==='player'||e.targetKind==='player';
 const p=e.major||e.critical?1:2;
 let f,priority=p;
 switch(type){
  case 'bossEnter':return {family:'G03',priority:0};
  case 'death':{
   // G02 marks a true enemy defeat; player loss uses G05, and summon/decoy removal has its own exit route.
   const victimTeam=e.targetTeam??e.team,victimKind=e.targetKind;
   if(victimTeam!=='enemy'||targetPlayer||!['enemy','boss'].includes(victimKind))return null;
   return {family:'G02',priority:victimKind==='boss'||e.major?1:2};
  }
  case 'heal':if(!(Number(e.amount??e.effectiveHeal??e.heal)>0)||e.accepted===false)return null;f='S17';priority=e.major?0:1;break;
  case 'hit':case 'damage':if(!(damage>0)||e.accepted===false||e.hit===false||purelyRestorative||purelyControl)return null; if(targetPlayer)return {family:'G01',priority:e.major||e.critical||e.hpRatio<=.25?0:1}; if(semantic){f=semantic;break} f=first(['S04','S05','S02','S03','S06','S08','S09','S10','S11','S12','S13','S16'],'S04');break;
  case 'control':if(purelyRestorative)return null;if(e.accepted===false){const reason=String(e.reason??e.status??'');if(falseStatus.has(reason)||!rejectStatus.has(reason))return null;return {family:'G06',priority:1}}if(e.accepted!==true)return null; f='S18';priority=1;break;
  case 'spawn':case 'summonEnd':if(e.accepted===false||purelyRestorative||purelyControl||(!row&&!['summon','decoy'].includes(e.actor?.kind??e.actorKind)))return null;f=summonSkill==='20A'?'S14':'S15';break;
  case 'cast':if(e.accepted===false||!row||purelyRestorative||purelyControl)return null;f=first(['S01','S13','S07','S14','S06','S15','S16','S12','S09','S03'],'S01');priority=3;break;
  case 'segment':if(e.accepted===false||!row||purelyRestorative||purelyControl||kind==='heal'||kind==='control')return null;if(semantic){f=semantic;break}switch(e.module){case 'V04':f=first(['S07']);break;case 'V09':f=kind==='summonEntry'||kind==='summonExit'?first(['S15','S14']):first(['S03','S02','S04','S05','S14'],'S01');break;case 'V11':return null;case 'V12':return null;case 'V10':f=first(['S13','S12']);break;case 'V01':f=first(['S01','S03','S06','S08']);break;case 'V03':f=first(['S08','S13','S01']);break;case 'V07':f=first(['S13','S16','S01']);break;default:f=first(['S06','S09','S10','S11','S13','S16','S14','S15','S01'],'S01')}priority=2;break;
  case 'move':case 'end':default:return null;
 }
 if(!f||!(/^S\d\d$/.test(f)))return null;
 // Cast and unresolved segments may only use gesture/origin sounds; never healing, control or impact cues.
 if((type==='cast'||type==='segment')&&['S17','S18'].includes(f))return null;
 return {family:f,priority};
}
export function createAudioEngine({musicIndex,soundIndex,assetBase='',assetURL,contextFactory=defaultContext,random=safeRandom,fetcher=globalThis.fetch?.bind(globalThis),now=wall,voiceLimit=typeof navigator!=='undefined'&&/mobile|iphone|ipad/i.test(navigator.userAgent)?16:24,cacheLimitBytes=64*1024*1024,mergeWindowMs=80,settings={},prototypeProfile=null}={}) {
 const tracks=new Map((musicIndex?.tracks??[]).map(t=>[t.id,t])),sounds=new Map((soundIndex?.sounds??[]).map(t=>[t.id,t]));
 const resolvePrototype=t=>t&&prototypeProfile?(sounds.get(prototypeProfile[t.id])??sounds.get(prototypeProfile[t.family])??t):t;
 const terminalKind=t=>t?.terminalKind??(['G04','G05'].includes(t?.id)?t.id:null);
 const families=new Map();for(const t of sounds.values()){if(!families.has(t.family))families.set(t.family,[]);families.get(t.family).push(t)}
 const metrics={requested:0,played:0,merged:0,dropped:0,failed:0,peakVoices:0,ducks:0,cacheBytes:0,errors:0};
 let cacheEpoch=0;
 let ctx=null,master=null,musicGain=null,duckGain=null,sfxGain=null,settlementGain=null,settled=false,locked=true,disposed=false,muted=Boolean(settings.muted),musicVolume=volume(settings.musicVolume??.7),sfxVolume=volume(settings.sfxVolume??.75),speed=1,track=null,parts=null,nodes=[],fading=[],paused=true,elapsed=0,started=0,loop=true,epoch=0,voiceEpoch=0,duckUntil=0,lastError=null,cache=new Map(),pending=new Map(),sfxCache=new Map(),sfxPending=new Map(),recent=new Map(),seen=new Map(),voices=new Set(),subscribers=new Set(),currentLoader=null;
 const err=e=>{metrics.errors++;lastError=String(e?.message??e);emit()};
 const emit=()=>{for(const cb of subscribers){try{cb(getStatus())}catch{}}};
 const stopNode=n=>{try{n.onended=null;n.stop()}catch{}try{n.disconnect()}catch{}};
 const killVoice=(v)=>{if(!voices.has(v))return;voices.delete(v);try{v.source.stop()}catch{}try{v.source.disconnect()}catch{}try{v.gain.disconnect()}catch{}};
 const sweepVoices=()=>{for(const v of [...voices])if(ctx.currentTime>=v.end+0.05)killVoice(v)};
 const setGain=(node,v)=>{if(!node||!ctx)return;const p=node.gain,t=ctx.currentTime;try{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.015)}catch{p.value=v}};
 function applyVolumes(){setGain(master,muted?0:1);setGain(musicGain,musicVolume);setGain(sfxGain,sfxVolume*.40);setGain(settlementGain,sfxVolume*.92)}
 function makeContext(){
  if(ctx)return ctx;ctx=contextFactory();master=ctx.createGain();musicGain=ctx.createGain();duckGain=ctx.createGain();sfxGain=ctx.createGain();settlementGain=ctx.createGain();
  if(ctx.createDynamicsCompressor){const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-7;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.12;master.connect(limiter);limiter.connect(ctx.destination)}else master.connect(ctx.destination);musicGain.connect(duckGain);duckGain.connect(master);sfxGain.connect(master);settlementGain.connect(master);duckGain.gain.value=1;applyVolumes();return ctx;
 }
 async function unlock(){
  if(disposed)return false;
  try{const c=makeContext();if(c.state!=='running')await c.resume();locked=c.state!=='running';if(!locked&&!muted&&!paused&&track&&nodes.length===0){if(parts)schedule();else await ensureMusicLoaded()}emit();return !locked}catch(e){locked=true;err(e);return false}
 }
 const url=p=>assetURL?assetURL(p):assetBase?new URL(p,assetBase.endsWith('/')?assetBase:assetBase+'/').href:p;
 async function decode(path,holder,inflight,signal){
  if(holder.has(path)){const b=holder.get(path);holder.delete(path);holder.set(path,b);return b}
  if(inflight.has(path))return inflight.get(path);
  const decodeEpoch=cacheEpoch;const promise=(async()=>{const r=await fetcher(url(path),signal?{signal}:{});if(!r.ok)throw new Error('音源讀取 '+r.status);const a=await r.arrayBuffer();return await ctx.decodeAudioData(a)})();inflight.set(path,promise);
  try{const b=await promise;if(!disposed&&decodeEpoch===cacheEpoch&&(!signal||!signal.aborted)){holder.set(path,b);if(holder===cache){let bytes=[...cache.values()].reduce((s,x)=>s+x.length*x.numberOfChannels*4,0);while(bytes>cacheLimitBytes&&cache.size>1){const [k,x]=cache.entries().next().value;cache.delete(k);bytes-=x.length*x.numberOfChannels*4}metrics.cacheBytes=bytes}}return b}finally{if(inflight.get(path)===promise)inflight.delete(path)}
 }
 function activeElapsed(){return elapsed+(!paused&&nodes.length&&ctx?Math.max(0,ctx.currentTime-started):0)}
 const segmentSize=p=>p?Math.max(0,Math.min(p.buffer.duration,p.end)-p.start):0;
 function position(){
  const e=activeElapsed();if(!track)return 0;if(!parts)return e;
  const a=segmentSize(parts.intro),b=segmentSize(parts.loop);if(e<a)return e;
  return loop&&b>0?a+(e-a)%b:Math.min(e,a+b)
 }
 function slice(buffer,part){const sr=part.sampleRateHz??44100;return {buffer,start:part.startSeconds??(part.effectiveStartSample??0)/sr,end:Math.min(buffer.duration,part.endSeconds??((part.effectiveEndSampleExclusive??Math.round(part.durationSeconds*sr))/sr))}}
 function schedule(){
  if(!ctx||locked||disposed||paused||muted||!parts||nodes.length)return;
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
 function clearVoices(){voiceEpoch++;for(const v of [...voices])killVoice(v);recent.clear();duckUntil=0;if(duckGain&&ctx){duckGain.gain.cancelScheduledValues(ctx.currentTime);duckGain.gain.value=1}}
 function terminateFading(){for(const n of fading)stopNode(n);fading=[]}
 function stop(){settled=false;epoch++;currentLoader?.abort();pending.clear();terminateFading();currentLoader=null;detachMusic(false);elapsed=0;paused=true;track=null;parts=null;clearVoices();seen.clear();emit()}
 async function playTrack(id,options={}){
  if(disposed)return false;const t=tracks.get(id);if(!t)return false;settled=false;
  epoch++;let token=epoch;currentLoader?.abort();pending.clear();terminateFading();const ctrl=new AbortController();currentLoader=ctrl; // context created only after UI/entry gesture via unlock
  detachMusic(false);clearVoices();setGain(musicGain,musicVolume);track=t;parts=null;paused=false;elapsed=0;loop=options.loop??true;emit();if(!ctx||locked||muted)return false;
  try{const pb=t.playback,lb=await decode(pb.loop.path,cache,pending,ctrl.signal);if(token!==epoch)return false;
   let ib=pb.intro?await decode(pb.intro.path,cache,pending,ctrl.signal):null;if(token!==epoch)return false;
   parts={loop:slice(lb,pb.loop),intro:ib?slice(ib,pb.intro):null};if(!paused)schedule();emit();return true
  }catch(e){if(token===epoch){parts=null;metrics.failed++;err(e)}return false}
 }
 async function ensureMusicLoaded(){
  if(!track||parts||paused||muted||locked)return;const oldElapsed=elapsed,oldTrack=track.id,oldLoop=loop;await playTrack(oldTrack,{loop:oldLoop});if(oldElapsed&&track?.id===oldTrack)seek(oldElapsed)
 }
 function pause(){if(paused)return;detachMusic(true);paused=true;clearVoices();emit()}
 async function resume(){if(!track)return false;paused=false;if(!locked&&!muted){if(parts)schedule();else await ensureMusicLoaded()}emit();return !locked}
 function seek(seconds){if(!track)return;detachMusic(false);elapsed=clamp(seconds,0,track.durationSeconds??Number.MAX_SAFE_INTEGER);if(!paused)schedule();emit()}
 function setMusicVolume(x){musicVolume=volume(x);applyVolumes();emit()}
 function setSfxVolume(x){sfxVolume=volume(x);applyVolumes();emit()}
 function setMuted(x){muted=Boolean(x);if(muted){detachMusic(true);clearVoices()}applyVolumes();if(!muted&&!paused){if(parts)schedule();else void ensureMusicLoaded()}emit()}
 function setSpeed(x){speed=clamp(x,1,4);emit()}
 function duck(terminalDuration=0){if(!ctx||!duckGain||muted)return;const t=ctx.currentTime;duckUntil=Math.max(duckUntil,t+Math.max(.30,terminalDuration));const p=duckGain.gain;p.cancelScheduledValues(t);p.setTargetAtTime(db(terminalDuration?-12:-4.5),t,.012);p.setTargetAtTime(1,duckUntil,.08);metrics.ducks++}
 function chooseVoice(family,priority){
  sweepVoices();const cap=priority<=1?voiceLimit:Math.max(1,voiceLimit-4);const same=[...voices].filter(v=>v.family===family);
  if(same.length>=3){const low=same.filter(v=>v.priority>priority).sort((a,b)=>b.priority-a.priority)[0];if(low)killVoice(low);else return false}
  if(voices.size>=cap){const low=[...voices].filter(v=>v.priority>priority).sort((a,b)=>b.priority-a.priority||a.end-b.end)[0];if(low)killVoice(low);else return false}
  return true
 }
 async function playEffect(id,opts={}){
  metrics.requested++;if(disposed||muted||locked||!ctx||sfxVolume<=0){metrics.dropped++;return false}
  const choices=families.get(id);const baseSound=sounds.get(id)??choices?.[Math.min(choices.length-1,Math.floor(clamp(random(),0,.999999)*choices.length))];const sound=opts.audition?baseSound:resolvePrototype(baseSound);if(!sound){metrics.failed++;return false}
  const terminalCue=!!terminalKind(sound);const priority=terminalCue?0:clamp(opts.priority??sound.priority??2,0,3),tok=voiceEpoch,t0=now(),bucket=opts.mergeKey;
  if(bucket){const prev=recent.get(bucket);if(prev!==undefined&&t0-prev<mergeWindowMs&&priority>0){metrics.merged++;return false}recent.set(bucket,t0);if(recent.size>1024)recent.delete(recent.keys().next().value)}
  try{const b=await decode(sound.path,sfxCache,sfxPending);if(tok!==voiceEpoch||disposed||muted||locked||(now()-t0>180&&priority>1)){metrics.dropped++;return false}
   if(terminalCue){sweepVoices();for(const v of [...voices])if(v.terminalCue||v.family==='G04'||v.family==='G05')killVoice(v);if(voices.size>=voiceLimit){const victim=[...voices].sort((a,b)=>b.priority-a.priority||a.end-b.end)[0];if(victim)killVoice(victim)}}else if(!chooseVoice(sound.family,priority)){metrics.dropped++;return false}
   const source=ctx.createBufferSource(),gain=ctx.createGain(),rate=terminalCue||opts.audition?1:2**((clamp(opts.tier??1,1,4)-1)*.39/12)*(opts.side==='enemy'?.97:1);source.buffer=b;source.playbackRate.value=rate;gain.gain.value=opts.audition?clamp(opts.auditionGain??sound.auditionGain??1,0,2.5):terminalCue?1:(priority===0?.85:priority===1?.69:priority===2?.43:.25)*(opts.side==='enemy'?.92:1);
   source.connect(gain);gain.connect(terminalCue?settlementGain:sfxGain);const v={source,gain,family:sound.family,priority,terminalCue,end:ctx.currentTime+b.duration/rate};voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();gain.disconnect()}catch{};emit()};source.start();metrics.played++;metrics.peakVoices=Math.max(metrics.peakVoices,voices.size);if(priority<=1)duck(terminalCue?b.duration:0);emit();return true
  }catch(e){metrics.failed++;err(e);return false}
 }
 async function beginBattle(category){
  const key=category==='boss'||category==='battle-boss'?'battle-boss':'battle-general',pool=musicIndex?.pools?.[key]??[];
  if(!pool.length)return false;seen.clear();
  // Warm just the two terminal UI cues at an unlocked battle entry; regular voice assets remain lazy.
  if(ctx&&!locked&&!muted){for(const id of ['G04','G05']){const cue=resolvePrototype(sounds.get(id));if(cue)void decode(cue.path,sfxCache,sfxPending).catch(()=>{});}}
  return playTrack(pool[Math.floor(clamp(random(),0,.999999)*pool.length)],{loop:true})
 }
 function handleEvent(e){
  if(!e||typeof e!=='object')return false;
  if(settled)return false;const type=resolvedType(e);if(type==='end'){const outcome=e.result??e.outcome??e.label;if(outcome==='win'||outcome==='victory'||outcome==='lose'||outcome==='loss'||outcome==='defeat')finishBattle(outcome);return false}
  const m=mapBattleAudioEvent(e);if(!m)return false;const key=normKey(e);if(seen.has(key)){metrics.merged++;return false}seen.set(key,now());if(seen.size>4096)seen.delete(seen.keys().next().value);
  const side=e.team==='enemy'?'enemy':'player',p=e.point??{},zone=[Math.floor((p.x??.5)*6),Math.floor((p.y??.5)*6)].join(':');
  const tier=({I:1,II:2,III:3,IV:4})[EFFECT_SOUND_MAP[e.effectId]?.tier]??1;
  return playEffect(m.family,{priority:m.priority,side,tier,mergeKey:m.family+'|'+type+'|'+side+'|'+zone})
 }
 function finishBattle(result){
  const isWin=['win','victory'].includes(result),isLoss=['lose','loss','defeat'].includes(result);if(!isWin&&!isLoss)return Promise.resolve(false);settled=true;epoch++;currentLoader?.abort();pending.clear();terminateFading();clearVoices();const fade=.12;if(ctx&&nodes.length){const t=ctx.currentTime;musicGain.gain.cancelScheduledValues(t);musicGain.gain.setTargetAtTime(0,t,.022);for(const n of nodes){fading.push(n);n.onended=()=>{fading=fading.filter(x=>x!==n);try{n.disconnect()}catch{}};try{n.stop(t+fade)}catch{}}nodes=[]}
  track=null;parts=null;elapsed=0;paused=true;seen.clear();const finished=playEffect(isWin?'G04':'G05',{priority:0});emit();return finished;
 }
 function getStatus(){return {trackId:track?.id??null,playing:!paused&&!!track,paused,muted,musicVolume,sfxVolume,position:position(),duration:track?.durationSeconds??0,unlocked:!locked,activeVoices:voices.size,speed,loop,lastError,metrics:{...metrics,sfxCache:sfxCache.size,musicCache:cache.size,ducking:!!ctx&&ctx.currentTime<duckUntil}}}
 function subscribe(cb){subscribers.add(cb);return()=>subscribers.delete(cb)}
 function clearCache(){cacheEpoch++;cache.clear();sfxCache.clear();pending.clear();sfxPending.clear();metrics.cacheBytes=0}
 async function dispose(){if(disposed)return;stop();disposed=true;clearCache();subscribers.clear();try{await ctx?.close()}catch{}ctx=null;locked=true}
 return {unlock,playTrack,playEffect,beginBattle,handleEvent,finishBattle,pause,resume,seek,stop,setMusicVolume,setSfxVolume,setMuted,setSpeed,getStatus,subscribe,clearCache,dispose};
}
