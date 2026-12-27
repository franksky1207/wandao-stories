import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createAudioEngine} from './audio-engine.mjs';
const index=JSON.parse(fs.readFileSync(new URL('../../assets/sound-effects/sound-index.json',import.meta.url)));
const music={pools:{'battle-general':['N01']},tracks:[{id:'N01',durationSeconds:8,playback:{loop:{path:'bgm',durationSeconds:8}}}]};
const all=[],gains=[],downloaded=[],pending=new Map();
class Param{value=1;timeline=[];cancelScheduledValues(t){this.timeline.push(['cancel',t])}setTargetAtTime(v,t,tau){this.value=v;this.timeline.push([v,t,tau])}}
class Node{constructor(){this.gain=new Param();this.playbackRate=new Param();this.stopped=false;this.disconnected=false}connect(n){this.target=n}disconnect(){this.disconnected=true}start(){all.push(this)}stop(...args){this.stopped=true;this.stopArgs=args}}
let ctx={currentTime:0,state:'suspended',destination:{},createGain:()=>{let n=new Node();gains.push(n);return n},createBufferSource:()=>new Node(),resume:async()=>ctx.state='running',decodeAudioData:async a=>({duration:a.duration,length:1000,numberOfChannels:1,kind:a.kind}),close:async()=>ctx.state='closed'};
const fetcher=path=>{downloaded.push(path);const kind=path.split('/').at(-1);const d=kind==='bgm'?8:index.sounds.find(s=>s.path===path)?.duration??.25;return Promise.resolve({ok:true,arrayBuffer:async()=>pending.has(path)?pending.get(path):{kind,duration:d}})};
const e=createAudioEngine({musicIndex:music,soundIndex:index,volume:1,contextFactory:()=>ctx,fetcher,now:()=>ctx.currentTime*1000,voiceLimit:8,settings:{musicVolume:.55,sfxVolume:.55}});
assert.equal(await e.unlock(),true);await e.beginBattle('general');assert.ok(downloaded.some(x=>x.endsWith('g04.wav'))&&downloaded.some(x=>x.endsWith('g05.wav')));
assert.equal(gains[4].gain.value,.55*.92);
for(let speed of [1,2,3,4]){
 await e.beginBattle('general');e.setSpeed(speed);ctx.currentTime+=.3;
 await Promise.all(Array.from({length:16},()=>e.playEffect('G03',{priority:0})));
 const prior=all.filter(x=>!x.stopped);
 assert.equal(await e.finishBattle(speed%2?'win':'loss'),true);
 const played=all.at(-1);assert.equal(played.buffer.kind,speed%2?'g04.wav':'g05.wav');assert.equal(played.playbackRate.value,1);assert.equal(played.target.target,gains[4]);
 assert.equal(gains[1].gain.timeline.at(-1)[2],.022);assert.ok(prior.every(x=>x.stopped));
 assert.equal(e.getStatus().activeVoices,1);assert.equal(e.getStatus().trackId,null);
 let count=all.length;
 assert.equal(e.handleEvent({type:'end',result:'win'}),false);
 assert.equal(e.handleEvent({type:'death',eventId:'late'+speed}),false);
 assert.equal(all.length,count);
 e.stop();assert.equal(e.getStatus().activeVoices,0);
}
// In-flight low-priority events cannot start after terminal; a new round cancels prior cue.
await e.beginBattle('general');let resolve;const path=index.sounds.find(s=>s.id==='P-S01-a').path;
pending.set(path,new Promise(r=>resolve=r));const req=e.playEffect('P-S01-a',{priority:2});
assert.equal(await e.finishBattle('win'),true);resolve({kind:'s01-a.wav',duration:.22});assert.equal(await req,false);
e.stop();await e.beginBattle('general');e.setSfxVolume(0);assert.equal(await e.finishBattle('loss'),false);
e.setSfxVolume(.55);e.setMuted(true);assert.equal(await e.finishBattle('win'),false);
e.setMuted(false);await e.beginBattle('general');await e.finishBattle('win');e.stop();assert.equal(e.getStatus().activeVoices,0);await e.dispose();
assert.equal(ctx.state,'closed');
console.log('PASS: 1–4x isolated settlement rate and forced priority, terminal bus, BGM fade timing, predecode, saturated slots, dedup/late-event, pending decode invalidation, restart, mute, zero volume, stop/dispose');
