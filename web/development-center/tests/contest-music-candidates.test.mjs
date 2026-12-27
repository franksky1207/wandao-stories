// Candidate-index contract + the shared engine's playback routing/lifecycle.
// A fake context makes this a deterministic unit test, not browser or listening validation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {createAudioEngine} from '../../../src/audio/audio-engine.mjs';
const repo=new URL('../../../',import.meta.url);
const index=JSON.parse(fs.readFileSync(new URL('assets/music/contest-candidates/index.json',repo),'utf8'));
assert.equal(index.tracks.length,12);
assert.equal(index.defaultSelectionIsFormal,false);
assert.equal(new Set(index.tracks.map(t=>t.sha256)).size,12);
assert.equal(new Set(index.tracks.map(t=>t.sourceSHA256)).size,12);
const ids=new Set(index.tracks.map(t=>t.id));
assert.equal(ids.size,12);
const durationByPath=new Map();
for(const cat of ['light','heat']){
 const p=index.pools['contest-'+cat];assert.equal(p.length,6);assert.ok(p.includes(index.defaults[cat]));
 for(const id of p){assert.ok(index.tracks.some(t=>t.id===id&&t.category===cat));}
}
for(const t of index.tracks){
 assert.equal(t.license,'CC0-1.0');
 assert.equal(t.path,t.playback.loop.path);
 assert.ok(t.path.startsWith('assets/music/contest-candidates/'));
 assert.ok(t.sourcePage.startsWith('https://opengameart.org/content/'));
 assert.equal(t.sampleRateHz,44100);assert.equal(t.channels,2);assert.equal(t.codec,'aac');assert.equal(t.profile,'LC');
 assert.ok(t.truePeakDbTP<=-1);assert.ok(Math.abs(t.lufs+16)<.2);
 const data=fs.readFileSync(new URL(t.path,repo));
 assert.equal(data.length,t.bytes);
 assert.equal(crypto.createHash('sha256').update(data).digest('hex'),t.sha256);
 durationByPath.set(t.path,t.durationSeconds);
}
assert.equal(index.totalBytes,index.tracks.reduce((s,t)=>s+t.bytes,0));
const downloads=[],playing=[];
class Param{value=1;cancelScheduledValues(){}setTargetAtTime(v){this.value=v;}}
class AudioNode{constructor(){this.gain=new Param();this.playbackRate=new Param();this.stopped=false;}connect(){}disconnect(){}start(){playing.push(this);}stop(){this.stopped=true;}}
const ctx={state:'suspended',currentTime:0,destination:{},createGain:()=>new AudioNode(),createBufferSource:()=>new AudioNode(),resume:async()=>ctx.state='running',decodeAudioData:async a=>({duration:a.duration,length:Math.round(a.duration*44100),numberOfChannels:2}),close:async()=>ctx.state='closed'};
const e=createAudioEngine({musicIndex:index,soundIndex:{sounds:[]},contextFactory:()=>ctx,fetcher:async path=>{assert.ok(durationByPath.has(path));downloads.push(path);return {ok:true,arrayBuffer:async()=>({duration:durationByPath.get(path)})}}});
assert.equal(downloads.length,0);
await e.unlock();assert.equal(downloads.length,0);
for(const t of index.tracks){
 assert.equal(await e.playTrack(t.id,{loop:true}),true);
 assert.equal(e.getStatus().trackId,t.id);
 assert.equal(playing.filter(p=>!p.stopped).length,1);
 assert.equal(playing.at(-1).loop,true);
 assert.equal(downloads.at(-1),t.path);
}
assert.equal(downloads.length,12);
ctx.currentTime=.1;e.pause();assert.equal(e.getStatus().playing,false);
assert.equal(playing.filter(p=>!p.stopped).length,0);
await e.resume();assert.equal(playing.filter(p=>!p.stopped).length,1);
e.setMuted(true);assert.equal(playing.filter(p=>!p.stopped).length,0);
e.setMusicVolume(0);assert.equal(e.getStatus().musicVolume,0);e.setMusicVolume(.23);assert.equal(e.getStatus().musicVolume,.23);
e.setMuted(false);assert.equal(playing.filter(p=>!p.stopped).length,1);
e.stop();assert.equal(e.getStatus().trackId,null);assert.equal(playing.filter(p=>!p.stopped).length,0);
await e.dispose();assert.equal(ctx.state,'closed');
console.log('PASS 12 CC0 candidate files, source/output SHA uniqueness, format/gain/length/index consistency, on-demand 12/12 shared-engine routes, single voice, pause/resume, mute, stop, disposal. Mock context only; not subjective or real browser validation.');
