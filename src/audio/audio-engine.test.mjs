import assert from 'node:assert/strict';
import {createAudioEngine,mapBattleAudioEvent} from './audio-engine.mjs';
import {FORMAL_AUDIO_MAP} from './formal-audio-map.generated.mjs';
import fs from 'node:fs';
const p=process.env.WANDAO_AUDIO_ROOT??new URL('../../',import.meta.url).pathname;
const snd=JSON.parse(fs.readFileSync(p+'/assets/sound-effects/sound-index.json'));
const music={pools:{'battle-general':['N03','N01'],'battle-boss':['B01']},tracks:[{id:'N03',durationSeconds:5,playback:{intro:{path:'intro',durationSeconds:1,sampleRateHz:10,effectiveEndSampleExclusive:10},loop:{path:'loop',durationSeconds:4,sampleRateHz:10,effectiveEndSampleExclusive:40}}},{id:'N01',durationSeconds:5,playback:{loop:{path:'normal',durationSeconds:5}}},{id:'B01',durationSeconds:6,playback:{loop:{path:'boss',durationSeconds:6}}}]};
const downloads=[],all=[];
class Param{value=1;cancelScheduledValues(){}setTargetAtTime(v){this.value=v}}
class Node{constructor(){this.gain=new Param();this.playbackRate=new Param();this.stopped=false;this.disconnected=false;}connect(){}disconnect(){this.disconnected=true}start(...x){this.args=x;all.push(this)}stop(){this.stopped=true} }
let ctx={state:'suspended',currentTime:0,destination:{},createGain:()=>new Node(),createBufferSource:()=>new Node(),resume:async()=>ctx.state='running',decodeAudioData:async a=>({duration:a[0]??4,length:10,numberOfChannels:1}),close:async()=>ctx.state='closed'};
let tm=0;
const e=createAudioEngine({musicIndex:music,soundIndex:snd,contextFactory:()=>ctx,fetcher:async path=>{downloads.push(path);return {ok:true,arrayBuffer:async()=>[path==='intro'?1:path==='loop'?4:path==='boss'?6:path==='normal'?5:.3]}},random:()=>0,now:()=>tm,voiceLimit:8});
assert.equal(await e.unlock(),true);assert.equal(await e.beginBattle('boss'),true);assert.equal(e.getStatus().trackId,'B01');assert.equal(downloads.filter(x=>x==='boss').length,1);assert.equal(downloads.filter(x=>/g0[45]\.wav$/.test(x)).length,2);
e.stop();await e.beginBattle('general');assert.equal(e.getStatus().trackId,'N03');assert.equal(all.at(-2).loop,false);assert.equal(all.at(-1).loop,true);assert.equal(all.at(-1).args[0],1);
ctx.currentTime=.5;e.pause();assert.equal(e.getStatus().position,.5);await e.resume();assert.equal(all.at(-2).args[1],.5);assert.equal(all.at(-1).args[0],1);ctx.currentTime=3;assert.equal(e.getStatus().position,3);e.pause();await e.resume();assert.equal(all.at(-1).args[1],2);e.setSpeed(4);assert.equal(all.at(-1).playbackRate.value,1);assert.equal(e.getStatus().speed,4);
 e.stop();await e.beginBattle('general');assert.equal(e.getStatus().trackId,'N03');assert.equal(downloads.filter(x=>x==='intro').length,1);e.setMusicVolume(.13);e.setSfxVolume(.4);assert.equal(e.getStatus().musicVolume,.13);assert.equal(e.getStatus().sfxVolume,.4);
 e.setMuted(true);assert.equal(await e.playEffect('P-S01-a'),false);e.setMuted(false);
 assert.equal(mapBattleAudioEvent({type:'heal',amount:0}),null);assert.equal(mapBattleAudioEvent({type:'hit',amount:0}),null);assert.equal(mapBattleAudioEvent({type:'control',accepted:false,reason:'wall'}),null);assert.equal(mapBattleAudioEvent({type:'control',accepted:false,reason:'immune'}).family,'G06');assert.equal(mapBattleAudioEvent({type:'hit',targetId:'player',amount:10}).family,'P-S04-a');
 assert.equal(Object.keys(FORMAL_AUDIO_MAP).length,296);for(const r of Object.values(FORMAL_AUDIO_MAP))assert.ok(r.segments.length||r.sequence.length);
 const ev=Object.freeze({type:'cast',effectId:'01A-I',rootId:'r1',t:0,team:'player'});let json=JSON.stringify(ev);await e.handleEvent(ev);await e.handleEvent(ev);assert.equal(JSON.stringify(ev),json);assert.ok(e.getStatus().metrics.merged>=1);
 await Promise.all(Array.from({length:40},(_,i)=>e.playEffect(snd.sounds[i%36].id,{priority:2})));assert.ok(e.getStatus().activeVoices<=4);await e.playEffect('G03',{priority:0});assert.ok(e.getStatus().metrics.ducks>0);assert.ok(e.getStatus().activeVoices<=8);e.finishBattle('victory');await new Promise(r=>setTimeout(r,10));assert.equal(e.getStatus().trackId,null);assert.ok(downloads.some(x=>x.includes('g04.wav')));e.stop();assert.equal(e.getStatus().activeVoices,0);await e.dispose();assert.equal(ctx.state,'closed');console.log('PASS 296 event mappings, pools, N03 scheduling, pause/resume, rate, mute, event guards/dedup, voice limits, duck, settlement, cleanup');
