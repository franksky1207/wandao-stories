import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createAudioEngine} from './audio-engine.mjs';
const original=JSON.parse(fs.readFileSync(new URL('../../assets/sound-effects/sound-index.json',import.meta.url)));
const proto=JSON.parse(fs.readFileSync(new URL('../../assets/sound-effects/prototype/prototype-index.json',import.meta.url)));
const music={pools:{'battle-general':['N01']},tracks:[{id:'N01',durationSeconds:8,playback:{loop:{path:'bgm',durationSeconds:8}}}]};
const soundIndex={sounds:[...original.sounds,...proto.sounds]};
let sources=[],gains=[],loaded=[];
class Param{value=1;timeline=[];cancelScheduledValues(t){this.timeline.push(['cancel',t])}setTargetAtTime(v,t,tau){this.value=v;this.timeline.push([v,t,tau])}}
class Node{constructor(){this.gain=new Param();this.playbackRate=new Param()}connect(n){this.target=n}disconnect(){} start(){sources.push(this)}stop(){this.stopped=true}}
const ctx={currentTime:0,state:'suspended',destination:{},createGain:()=>{let n=new Node();gains.push(n);return n},createBufferSource:()=>new Node(),resume:async()=>ctx.state='running',decodeAudioData:async a=>({duration:a.duration,length:44100,numberOfChannels:1,path:a.path}),close:async()=>ctx.state='closed'};
const fetcher=path=>{loaded.push(path);return Promise.resolve({ok:true,arrayBuffer:async()=>({path,duration:soundIndex.sounds.find(s=>s.path===path)?.duration??8})})};
const config={musicIndex:music,soundIndex,prototypeProfile:proto.profile,contextFactory:()=>ctx,fetcher,now:()=>ctx.currentTime*1000,random:()=>0,voiceLimit:8};
const engine=createAudioEngine(config);
await engine.unlock();await engine.beginBattle('general');
const getId=path=>soundIndex.sounds.find(x=>x.path===path)?.id;
assert.ok(loaded.some(p=>getId(p)==='P-G04'));
assert.ok(loaded.some(p=>getId(p)==='P-G05'));
await engine.handleEvent({type:'cast',effectId:'01A-I',accepted:true,eventId:'c1'});
assert.equal(getId(sources.at(-1).buffer.path),'P-S01-a');
const p=proto.pairs[0];await engine.playEffect(p.old.id,{audition:true,auditionGain:p.old.auditionGain});
assert.equal(getId(sources.at(-1).buffer.path),p.old.id);assert.equal(sources.at(-1).playbackRate.value,1);assert.equal(sources.at(-1).target.gain.value,p.old.auditionGain);
await engine.playEffect(p.candidate.id,{audition:true,auditionGain:p.candidate.auditionGain});assert.equal(getId(sources.at(-1).buffer.path),p.candidate.id);
for(const id of ['win','loss']){
 await engine.beginBattle('general');await engine.handleEvent({type:'bossEnter',eventId:'boss-'+id});const prior=sources.filter(s=>!s.stopped);
 engine.setSpeed(3);await engine.finishBattle(id);assert.equal(getId(sources.at(-1).buffer.path),id==='win'?'P-G04':'P-G05');assert.equal(sources.at(-1).playbackRate.value,1);assert.equal(sources.at(-1).target.target,gains[4]);assert.ok(prior.every(s=>s.stopped));assert.equal(engine.handleEvent({type:'death',targetKind:'enemy',targetTeam:'enemy',eventId:'late-'+id}),false);
}
await engine.dispose();
assert.equal(ctx.state,'closed');
console.log('PASS: explicit opt-in profile, independent old/candidate audition, profile-aware terminal predecode and highest-priority bus, BGM fade/late-event guard');
