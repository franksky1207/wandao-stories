import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CityEnvironment,CityAudio,CITY_BGM_CHOICES} from '../../src/main-city/environment.mjs';
// Stage 3 independently gates the automatically changing day and weather.
const env=new CityEnvironment({random:()=>0});
assert.deepEqual(env.config,{density:'rich',time:'day',weather:'clear',autoDay:true,autoWeather:true});
env.set('autoDay',false);
for(let i=0;i<240;i++)env.update(.25);
assert.equal(env.config.time,'day');
assert.equal(env.config.weather,'cloud');
env.set('autoDay',true);env.set('autoWeather',false);
for(let i=0;i<240;i++)env.update(.25);
assert.equal(env.config.time,'dusk');assert.equal(env.config.weather,'cloud');
assert(env.set('time','night'));assert(!env.set('time','bad'));assert(env.set('weather','overcast'));assert.equal(env.config.weather,'cloud');
const saved=env.elapsed;env.pause();env.update(.25);assert.equal(env.elapsed,saved);env.resume();env.update(.25);assert.equal(env.elapsed,saved+.25);
let fills=0,strokes=0,arcs=0,saves=0,restores=0;
const g={addColorStop(){}},ctx={save(){saves++},restore(){restores++},fillRect(){fills++},createLinearGradient(){return g},createRadialGradient(){return g},beginPath(){},moveTo(){},lineTo(){},stroke(){strokes++},arc(){arcs++},fill(){}};
env.set('autoDay',false);env.set('autoWeather',false);env.set('density','rich');env.set('weather','rain');env.draw(ctx,{width:390,height:700},{worldToScreen:(x,y)=>({x,y})},{doors:[{x:150,y:150}]});
env.set('weather','clear');env.draw(ctx,{width:390,height:700});
assert.equal(saves,2);assert.equal(restores,2);assert(fills>6);assert(strokes>0);assert(arcs>0);env.dispose();env.draw(ctx,{width:390,height:700});assert.equal(saves,2);

// Test with the actual shared audio engine and controllable WebAudio clocks/nodes,
// using only the formal candidate index metadata (no new/downloaded music).
const index=JSON.parse(readFileSync(new URL('../../assets/music/music-index.json',import.meta.url),'utf8'));
const ids=CITY_BGM_CHOICES.slice(1).map(([id])=>id),downloads=[],sources=[];
let closed=0,contextCreates=0;
class Param{value=1;cancelScheduledValues(){}setTargetAtTime(v){this.value=v}}
class AudioNode{
 constructor(){this.gain=new Param();this.frequency=new Param();this.playbackRate=new Param();this.stopped=false;this.disconnected=false;}
 connect(){}disconnect(){this.disconnected=true}start(...args){this.args=args;sources.push(this)}stop(){this.stopped=true}
}
const fakeContext={state:'suspended',sampleRate:1000,currentTime:0,destination:{},async resume(){this.state='running'},async close(){this.state='closed';closed++},createBuffer(ch,n){let data=new Float32Array(n);return {getChannelData:()=>data}},createBufferSource(){return new AudioNode()},createBiquadFilter(){return new AudioNode()},createGain(){return new AudioNode()},async decodeAudioData(a){return {duration:a.duration,length:a.length,numberOfChannels:2}}};
const fakeFetcher=async url=>{downloads.push(url);if(url.endsWith('music-index.json'))return {ok:true,json:async()=>index};const track=index.tracks.find(t=>url.endsWith(t.playback.loop.path));assert.ok(track,'Only indexed formal candidate track paths');return {ok:true,arrayBuffer:async()=>({duration:track.durationSeconds,length:track.playback.loop.effectiveEndSampleExclusive})}};
const aud=new CityAudio({assetBase:'https://example.invalid/',contextFactory:()=>{contextCreates++;return fakeContext;},fetcher:fakeFetcher});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const musicSources=()=>sources.filter(n=>typeof n.buffer?.duration==='number');
const activeMusic=()=>musicSources().findLast(n=>!n.stopped&&!n.disconnected);
const status=()=>aud.getStatus();
const finish=async()=>{const s=activeMusic();assert.ok(s);assert.equal(s.loop,false);fakeContext.currentTime+=status().track.duration-status().track.position;s.onended();await flush()};
assert.equal(status().selection,'auto');assert(await aud.unlock());await flush();
assert.equal(status().track.trackId,ids[0]);assert.equal(status().track.loop,false);assert.equal(status().ambient,true);assert.equal(contextCreates,1);
const original=activeMusic();fakeContext.currentTime=2;
for(let i=0;i<8;i++){
 aud.setCityVisible(false);assert.equal(status().ambient,false);
 const before=status().track.position;fakeContext.currentTime+=2;
 assert.equal(status().track.position,before+2);assert.equal(status().track.trackId,ids[0]);assert.equal(status().track.paused,false);assert.equal(activeMusic(),original);
 aud.setCityVisible(true);assert.equal(status().ambient,true);assert.equal(activeMusic(),original);
}
assert.equal(status().metrics.trackStarts,1);assert.equal(status().metrics.engineCreates,1);
aud.setCityVisible(false);await finish();assert.equal(status().track.trackId,ids[1]);assert.equal(status().ambient,false);assert.equal(status().track.loop,false);assert.equal(status().metrics.rotations,1);
await finish();assert.equal(status().track.trackId,ids[2]);await finish();assert.equal(status().track.trackId,ids[0]);assert.equal(status().metrics.rotations,3);
aud.setCityVisible(true);assert(aud.setSelection(ids[1]));await flush();const manual=activeMusic();
assert.equal(status().track.trackId,ids[1]);assert.equal(manual.loop,true);assert.equal(status().selection,ids[1]);
fakeContext.currentTime+=status().track.duration+2;assert.ok(status().track.position>1&&status().track.position<3);
aud.setCityVisible(false);fakeContext.currentTime+=2;assert.equal(activeMusic(),manual);assert.equal(status().selection,ids[1]);assert.equal(status().track.trackId,ids[1]);aud.setCityVisible(true);
aud.setPrefs({muted:true});assert.equal(status().ambient,false);assert.equal(status().track.musicVolume,0);const mutePos=status().track.position;fakeContext.currentTime++;assert.equal(status().track.position,mutePos+1);
aud.setPrefs({muted:false,music:0,sfx:0});assert.equal(status().ambient,false);assert.equal(status().track.musicVolume,0);assert.equal(activeMusic(),manual);
aud.setSelection('auto');await flush();assert.equal(status().track.trackId,ids[1]);assert.equal(status().track.loop,false);await finish();assert.equal(status().track.trackId,ids[2]);assert.equal(status().track.musicVolume,0);
aud.setPrefs({muted:true});await finish();assert.equal(status().track.trackId,ids[0]);assert.equal(status().track.musicVolume,0);aud.setPrefs({muted:false,music:70,sfx:35});assert.equal(status().ambient,true);
aud.setCityVisible(false);fakeContext.currentTime+=2;const hiddenPos=status().track.position;aud.pause();assert.equal(status().track.paused,true);fakeContext.currentTime+=10;assert.equal(status().track.position,hiddenPos);aud.resume();assert.equal(status().track.position,hiddenPos);assert.equal(status().track.paused,false);assert.equal(status().ambient,false);
// Future dedicated owner hook remains independent of document visibility.
aud.setExternalMusicActive(true);assert.equal(status().track.paused,true);aud.pause();
aud.setExternalMusicActive(false);assert.equal(status().track.paused,true);aud.resume();assert.equal(status().track.paused,false);
aud.pause();aud.setExternalMusicActive(true);aud.resume();assert.equal(status().track.paused,true);aud.setExternalMusicActive(false);assert.equal(status().track.paused,false);
aud.setCityVisible(true);assert.equal(status().ambient,true);assert.equal(status().metrics.steps,0);
aud.setMoving(true);for(let i=0;i<50;i++)aud.update(.25,true);assert.equal(status().metrics.steps,0);assert.equal(status().track.metrics.requested,0);
assert(await aud.unlock());assert.equal(contextCreates,1);assert.equal(status().metrics.engineCreates,1);
assert(!aud.setSelection('invalid'));assert.equal(status().selection,'auto');
await aud.dispose();assert.equal(closed,1);assert.equal(status().disposed,true);assert.equal(await aud.unlock(),false);assert.equal(status().ambient,false);
console.log('主城第3階段：日夜／天氣獨立；八次功能進出BGM同源及時鐘延續、功能內自然輪播、單曲循環、靜音及0%仍輪播、背景頁pause/resume、無腳步、唯一音訊owner和dispose通過（共享引擎＋模擬音訊時鐘）。');

// First contact: index preparation must not create or resume a context.
// An unresolved resume must not consume the next valid user gesture.
let resumes=0,strictGesture=false;
const blockedContext={...fakeContext,state:'suspended',currentTime:0,resume(){resumes++;if(!strictGesture)return new Promise(()=>{});this.state='running';return Promise.resolve()}};
let created=0;const retry=new CityAudio({assetBase:'https://example.invalid/',contextFactory:()=>{created++;return blockedContext},fetcher:fakeFetcher});
await retry.prepare();assert.equal(created,0);assert.equal(retry.getStatus().needsUnlock,true);
void retry.unlock();assert.equal(created,1);assert.equal(resumes,1);
strictGesture=true;assert(await retry.unlock());strictGesture=false;await flush();
assert.equal(resumes,2);assert.equal(retry.getStatus().contextState,'running');assert.equal(retry.getStatus().metrics.trackStarts,1);
const recovered=activeMusic();blockedContext.currentTime=3;assert(await retry.unlock());assert.equal(activeMusic(),recovered);assert.equal(resumes,2);
assert.equal(retry.getStatus().track.position,3);
retry.setPrefs({muted:true});assert.equal(retry.getStatus().track.musicVolume,0);assert(await retry.unlock());assert.equal(retry.getStatus().muted,true);
await retry.dispose();
console.log('首次啟動：預備索引不建立 context；未完成 resume 可由下一次手勢接管；不重播、不解除靜音。');

// A different subsystem/global trusted release can resume the shared context
// while a city-owned previous resume promise remains indefinitely pending.
const {createSharedAudioManager}=await import('../../src/audio/shared-audio-manager.mjs');
let releaseGesture=false,sharedResumes=0;
const globalRecoveryContext={...fakeContext,state:'suspended',currentTime:0,resume(){
 sharedResumes++;if(!releaseGesture)return new Promise(()=>{});this.state='running';return Promise.resolve();
}};
const recoveryManager=createSharedAudioManager({contextFactory:()=>globalRecoveryContext,gestureTarget:null,closeWhenIdle:true});
const recoveredCity=new CityAudio({manager:recoveryManager,assetBase:'https://example.invalid/',fetcher:fakeFetcher});
await recoveredCity.prepare();void recoveredCity.unlock();
releaseGesture=true;assert(await recoveryManager.unlock());await flush();await flush();
assert.equal(sharedResumes,2);assert.equal(recoveredCity.getStatus().unlocked,true);
assert.equal(recoveredCity.getStatus().track.playing,true);assert.equal(recoveredCity.getStatus().metrics.trackStarts,1);
await recoveredCity.dispose();assert.equal(recoveryManager.getStatus().activeOwners,0);
console.log('共享 context 全域恢復：舊 City resume 永不resolve，獨立共用手勢恢復後仍僅一次開播。');
