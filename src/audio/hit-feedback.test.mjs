import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createAudioEngine} from './audio-engine.mjs';
import {mapFormalAudioEvent,createFormalAudioResolver} from './formal-event-audio.mjs';
const sounds=JSON.parse(fs.readFileSync(new URL('../../assets/sound-effects/sound-index.json',import.meta.url)));
const music={pools:{'battle-general':['test']},tracks:[{id:'test',durationSeconds:30,playback:{loop:{path:'bgm',durationSeconds:30}}}]};
const source=e=>({type:'heal',amount:1,targetId:'player',...e});
const cache=createFormalAudioResolver();
assert.equal(mapFormalAudioEvent(source({source:'regen'})).length,0);
assert.equal(mapFormalAudioEvent(source({source:'onkill'})).length,0);
assert.equal(cache.resolve(source({source:'regen'})).length,0);
assert.ok(cache.resolve(source({effectId:'09A-IV',segmentIndex:1})).length);
assert.ok(cache.resolve(source({})).length); // Unknown source is not silently treated as natural healing.
function mock(){
 const gains=[],started=[];let second=0;
 class Param{value=1;events=[];cancelScheduledValues(t){this.events.push(['cancel',t]);}setTargetAtTime(v,t,tau){this.value=v;this.events.push([v,t,tau])}}
 class Node{constructor(){this.gain=new Param;this.playbackRate=new Param;}connect(n){this.target=n;}disconnect(){}stop(){this.stopped=true;}start(){started.push(this)}}
 const context={state:'running',get currentTime(){return second},destination:{},createGain(){let n=new Node;gains.push(n);return n;},createBufferSource:()=>new Node,decodeAudioData:async a=>({duration:a.duration,id:a.id,numberOfChannels:1,length:1000})};
 const fetcher=async path=>{let s=sounds.sounds.find(x=>x.path===path);return {ok:true,arrayBuffer:async()=>({duration:s?.duration??30,id:s?.id??'bgm'})}};
 return {context,gains,started,fetcher,at(t){second=t;}};
}
function init(create,m,{musicVolume=.7,sfxVolume=.35}={}){
 return create({musicIndex:music,soundIndex:sounds,contextFactory:()=>m.context,fetcher:m.fetcher,now:()=>m.context.currentTime*1000,voiceLimit:24,settings:{musicVolume,sfxVolume}});
}
// 10-second synthetic event fixture, same normalized authority-like event shape and
// sound-index durations for both revisions; NO large battle or audible render.
async function run(create,settings){
 const m=mock(),e=init(create,m,settings);await e.unlock();await e.beginBattle('general');
 let seq=0,duckSamples=0;const t0=performance.now();
 async function at(t,cues){m.at(t);await Promise.all(cues.map(x=>e.handleEvent({eventId:++seq,t,team:'player',...x}))); if(e.getStatus().metrics.ducking)duckSamples++;}
 for(let i=0;i<100;i++){
  const t=i/10;const events=[];
  for(let k=0;k<33;k++)events.push(source({source:'regen'}));
  for(let k=0;k<17;k++)events.push({type:'control',effectId:'03D',kind:'slow',accepted:true,targetId:'e'+k,rootId:'r03'});
  for(let k=0;k<3;k++)events.push({type:'hit',effectId:'25D',amount:3,kind:'dot',family:'T',targetId:'e'+k});
  for(let k=0;k<2;k++)events.push({type:'hit',effectId:'19D',amount:2,kind:'dot',family:'T',targetId:'e'+k});
  events.push({type:'hit',effectId:'01D',amount:4,targetKind:'enemy',targetId:'a',maxHp:100});
  events.push({type:'hit',effectId:'01A-I',segmentIndex:0,amount:10,critical:i%5===0,targetKind:'enemy',targetId:'b',maxHp:100});
  events.push({type:'segment',effectId:'01A-I',segmentIndex:0});
  if(i%5===0)events.push({type:'death',targetKind:'enemy',targetTeam:'enemy',targetId:'e'+i});
  if(i%9===0)events.push({type:'heal',effectId:'09A-IV',segmentIndex:1,amount:4,targetId:'player'});
  if(i===20)events.push({type:'bossEnter'});
  if(i===80)events.push({type:'death',targetKind:'boss',targetTeam:'enemy'});
  if(i>=30&&i<=36)events.push({type:'hit',effectId:'01A-I',segmentIndex:0,targetId:'player',targetKind:'player',targetTeam:'player',amount:2,hpAfter:20,maxHp:100,team:'enemy'});
  await at(t,events);
 }
 const status=e.getStatus(),ids={};let energy=0,seconds=0;
 for(const node of m.started){if(node.buffer?.id==='bgm')continue;const id=node.buffer.id;ids[id]=(ids[id]??0)+1;const dur=node.buffer.duration/node.playbackRate.value;
 seconds+=dur;energy+=dur*(node.target.gain.value*node.target.target.gain.value)**2;}
 const row={inputEvents:seq,duckSamples,totalSamples:100,scheduledVoiceSeconds:+seconds.toFixed(3),scheduledGainSquaredSeconds:+energy.toFixed(6),cpuProxyMs:+(performance.now()-t0).toFixed(2),ids,...status.metrics};
 // Actual important material cues survive; no volume bypass.
 assert.ok(ids['G03']);assert.ok(ids['AV-BOSS-DEATH']);assert.ok(ids['G01']);assert.ok(ids['S17-b']);assert.ok(ids['P-S02-b']);
 await e.finishBattle('win');assert.equal(m.started.at(-1).buffer.id,'G04');assert.equal(e.getStatus().activeVoices,1);e.stop();assert.equal(e.getStatus().activeVoices,0);
 return row;
}
const after=await run(createAudioEngine,{musicVolume:.7,sfxVolume:.35});
assert.equal(after.passiveHealsSilent,3300);assert.equal(after.zoneRefreshSilent,1699);assert.equal(after.ids['AV-SAND-CLOCK'],1);
assert.ok(after.ducks<=3);assert.ok(after.duckSamples<=9);
const m=mock(),e=init(createAudioEngine,m);await e.unlock();await e.beginBattle('general');
assert.equal(await e.playEffect('G03'),true);e.setSfxVolume(0);assert.equal(e.getStatus().activeVoices,0);assert.equal(await e.playEffect('G03'),false);
e.setSfxVolume(.35);e.setMuted(true);assert.equal(await e.finishBattle('loss'),false);e.setMuted(false);
await e.beginBattle('general');await e.playEffect('G03');e.pause();assert.equal(e.getStatus().activeVoices,0);assert.equal(e.getStatus().metrics.ducking,false);await e.resume();
await e.finishBattle('loss');assert.equal(m.started.at(-1).buffer.id,'G05');e.stop();assert.equal(e.getStatus().activeVoices,0);
// True 03D root starts once (segment then control), later distinct root can
// play again; illegal/no-effect control does not consume the root or warning.
const z=mock(),ze=init(createAudioEngine,z);await ze.unlock();await ze.beginBattle('general');
const zone=(ev)=>ze.handleEvent({effectId:'03D',rootId:'r',team:'player',...ev});
assert.equal(await zone({eventId:'invalid',type:'control',accepted:false,reason:'not-applicable'}),false);
assert.equal(await zone({eventId:'start',type:'segment'}),true);
z.at(.6);assert.equal(await zone({eventId:'slow',type:'control',kind:'slow',accepted:true}),false);
z.at(1.1);assert.equal(await zone({eventId:'new',rootId:'r2',type:'control',kind:'slow',accepted:true}),true);
assert.equal(await zone({eventId:'immune',type:'control',accepted:false,reason:'immune'}),true);
assert.equal(ze.getStatus().metrics.zoneRefreshSilent,1);
ze.stop();assert.equal(ze.getStatus().activeVoices,0);
let before=null,beforeAtNewVolumes=null;
if(process.env.BASELINE_AUDIO){const {createAudioEngine:old}=await import(pathToFileURL(resolve(process.env.BASELINE_AUDIO)).href);before=await run(old,{musicVolume:.55,sfxVolume:.55});beforeAtNewVolumes=await run(old,{musicVolume:.7,sfxVolume:.35});assert.ok(after.played<before.played*.7);assert.ok(after.ducks<before.ducks*.1);}
console.log(JSON.stringify({scope:'10-second synthetic dense fixture; fake AudioContext and indexed original durations, not actual audio or live battle; scheduled gain² s proxy excludes waveform correlation and truncation; CPU wall proxy is not browser FPS',before,beforeAtNewVolumes,after},null,2));
