import test from 'node:test';
import assert from 'node:assert/strict';
import {createSharedAudioManager} from './shared-audio-manager.mjs';
import {createAudioEngine} from './audio-engine.mjs';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
class Target{
 constructor(){this.listeners=new Map();this.hidden=false}
 addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn)}
 removeEventListener(type,fn){this.listeners.get(type)?.delete(fn)}
 dispatch(type,rest={}){for(const fn of this.listeners.get(type)??[])fn({type,isTrusted:true,...rest})}
}
class Param{value=1;cancelScheduledValues(){}setTargetAtTime(v){this.value=v}}
class Graph{
 constructor(){this.gain=new Param();this.playbackRate=new Param();this.connections=[];this.started=0;this.stopped=0}
 connect(dest){this.connections.push(dest)}
 disconnect(){this.connections=[]}
 start(){this.started++}
 stop(){this.stopped++}
}
function mock({stuckFirst=false}={}){
 const events=new Target(),sources=[],gains=[],ctx={state:'suspended',currentTime:0,destination:{},resumes:0,closes:0,decodes:0,
  addEventListener:(...args)=>events.addEventListener(...args),removeEventListener:(...args)=>events.removeEventListener(...args),
  change(state){this.state=state;events.dispatch('statechange')},
  resume(){this.resumes++;if(stuckFirst&&this.resumes===1)return new Promise(()=>{});this.change('running');return Promise.resolve()},
  close(){this.closes++;this.change('closed');return Promise.resolve()},
  createGain(){const n=new Graph();gains.push(n);return n},
  createBufferSource(){const n=new Graph();sources.push(n);return n},
  async decodeAudioData(a){this.decodes++;return {duration:a.duration??5,length:a.length??10,numberOfChannels:1}}
 };
 return {ctx,sources,gains};
}
const musicIndex={tracks:[{id:'A',durationSeconds:5,playback:{loop:{path:'music',durationSeconds:5}}}]};
const soundIndex={sounds:[{id:'S',path:'sound',family:'S',priority:1}]};
test('trusted release recovery retries stuck Safari resume, only one context, ignores synthetic and wrong phase',async()=>{
 const {ctx}=mock({stuckFirst:true}),target=new Target();let creates=0,runs=0;
 const manager=createSharedAudioManager({gestureTarget:target,contextFactory:()=>{creates++;return ctx}});
 const owner=manager.acquire({ownerId:'city',onRunning:()=>runs++});
 assert.equal(manager.getStatus().state,'not-created');assert.equal(creates,0);
 target.dispatch('click',{isTrusted:false});target.dispatch('pointerdown',{pointerType:'touch'});target.dispatch('pointerup',{pointerType:'mouse'});
 assert.equal(creates,0);
 target.dispatch('pointerup',{pointerType:'touch',target:{closest:()=>({})}});assert.equal(creates,0);
 target.dispatch('pointerup',{pointerType:'touch'});assert.equal(creates,1);assert.equal(ctx.resumes,1);
 target.dispatch('touchend');assert.equal(ctx.resumes,2);await flush();assert.equal(runs,1);assert.equal(manager.getStatus().state,'running');
 ctx.change('interrupted');target.dispatch('keydown',{key:'Enter'});assert.equal(ctx.resumes,3);await flush();assert.equal(runs,2);
 await owner.release();assert.equal(ctx.state,'running');assert.equal(manager.getStatus().activeOwners,0);assert.equal(ctx.closes,0);
 await manager.dispose();assert.equal(ctx.closes,1);assert.equal([...target.listeners.values()].reduce((n,x)=>n+x.size,0),0);
});
test('two owners share decode; abort, stop, gain and dispose do not touch peers; next route reuses context/cache',async()=>{
 const {ctx,sources}=mock();let loads=0,finish,fetchSignal;
 const manager=createSharedAudioManager({contextFactory:()=>ctx,gestureTarget:null});
 const fetcher=(path,{signal})=>{loads++;fetchSignal=signal;return new Promise(resolve=>{finish=()=>resolve({ok:true,arrayBuffer:async()=>({})})})};
 const a=createAudioEngine({manager,ownerId:'city',musicIndex,soundIndex,fetcher});
 const b=createAudioEngine({manager,ownerId:'battle',musicIndex,soundIndex,fetcher});
 await a.unlock();await b.unlock();
 assert.equal(manager.getStatus().contextCreates,1);assert.equal(ctx.resumes,1);assert.equal(manager.getStatus().activeOwners,2);
 const p1=a.playTrack('A'),p2=b.playTrack('A');assert.equal(loads,1);a.stop();assert.equal(fetchSignal.aborted,false);finish();
 assert.equal(await p1,false);assert.equal(await p2,true);assert.equal(ctx.decodes,1);
 const bSource=sources.at(-1);assert.equal(bSource.started,1);
 a.setMuted(true);a.setMusicVolume(.1);await a.dispose();assert.equal(b.getStatus().musicVolume,.7);assert.equal(ctx.closes,0);assert.equal(bSource.stopped,0);
 ctx.currentTime=1.25;ctx.change('interrupted');assert.equal(b.getStatus().unlocked,false);await manager.unlock();assert.equal(b.getStatus().unlocked,true);
 assert.equal(b.getStatus().position,1.25);assert.equal(bSource.started,1);assert.equal(sources.length,1);
 await b.dispose();assert.equal(bSource.stopped,1);assert.equal(ctx.closes,0);assert.equal(manager.getStatus().activeOwners,0);assert.equal(manager.getStatus().pendingDecodes,0);assert.equal(manager.getStatus().cacheEntries,1);
 const c=createAudioEngine({manager,ownerId:'audio-workshop',musicIndex,soundIndex,fetcher});await c.unlock();assert.equal(await c.playTrack('A'),true);
 assert.equal(loads,1);assert.equal(ctx.decodes,1);assert.equal(manager.getStatus().contextCreates,1);
 c.clearCache();assert.equal(c.getStatus().metrics.cacheBytes,0);assert.equal(manager.getStatus().cacheEntries,1);
 await c.dispose();await manager.dispose();
});
test('last consumer cancellation aborts fetch without a stale replay, failed fetch can be retried; shared LRU bounded',async()=>{
 const {ctx}=mock(),manager=createSharedAudioManager({contextFactory:()=>ctx,gestureTarget:null,cacheLimitBytes:80});
 const a=manager.acquire({ownerId:'a'}),b=manager.acquire({ownerId:'b'});await a.unlock();
 let signal,finish;const fetcher=(_,opts)=>{signal=opts.signal;return new Promise(resolve=>{finish=resolve})};
 const abort=new AbortController();const p=a.decode('slow',{fetcher,signal:abort.signal});const q=b.decode('slow',{fetcher});
 abort.abort();await assert.rejects(p,{name:'AbortError'});assert.equal(signal.aborted,false);
 await b.release();await assert.rejects(q,{name:'AbortError'});assert.equal(signal.aborted,true);
 finish({ok:true,arrayBuffer:async()=>({length:10})});await flush();assert.equal(ctx.decodes,0);assert.equal(manager.getStatus().pendingDecodes,0);assert.equal(manager.getStatus().cacheEntries,0);
 await assert.rejects(a.decode('bad',{fetcher:async()=>({ok:false,status:503})}),/503/);
 const good=async()=>({ok:true,arrayBuffer:async()=>({length:10})});
 await a.decode('bad',{fetcher:good,kind:'sfx'});await a.decode('b',{fetcher:good,kind:'music'});assert.equal(manager.getStatus().cacheBytes,80);
 await a.decode('c',{fetcher:good,kind:'music'});assert.equal(manager.getStatus().cacheBytes,80);assert.equal(manager.getStatus().cacheEntries,2);
 const before=ctx.decodes;await a.decode('bad',{fetcher:good});assert.equal(ctx.decodes,before+1);
 await a.decode('oversize',{fetcher:async()=>({ok:true,arrayBuffer:async()=>({length:100})})});assert.equal(manager.getStatus().cacheBytes,80);
 await a.release();await manager.dispose();
});
test('owner disposal rejects in-flight effects, no stale source or error, reacquired owner starts normally',async()=>{
 const {ctx,sources}=mock(),manager=createSharedAudioManager({contextFactory:()=>ctx,gestureTarget:null});
 let finish;const fetcher=()=>new Promise(resolve=>{finish=resolve});
 const a=createAudioEngine({manager,ownerId:'old',musicIndex,soundIndex,fetcher});await a.unlock();
 const result=a.playEffect('S');await a.dispose();assert.equal(await result,false);
 finish({ok:true,arrayBuffer:async()=>({})});await flush();assert.equal(sources.length,0);assert.equal(a.getStatus().metrics.errors,0);
 const b=createAudioEngine({manager,ownerId:'new',musicIndex,soundIndex,fetcher:async()=>({ok:true,arrayBuffer:async()=>({})})});
 await b.unlock();assert.equal(await b.playEffect('S'),true);assert.equal(sources.length,1);await b.dispose();assert.equal(ctx.closes,0);
 await manager.dispose();
});
test('pause aborts pending transient effects without aborting peer music or replaying after resume',async()=>{
 const {ctx,sources}=mock(),manager=createSharedAudioManager({contextFactory:()=>ctx,gestureTarget:null});
 let signal,finish;
 const old=createAudioEngine({manager,ownerId:'challenge',musicIndex,soundIndex,fetcher:(_,opts)=>{signal=opts.signal;return new Promise(resolve=>{finish=resolve})}});
 await old.unlock();const effect=old.playEffect('S');old.pause();assert.equal(signal.aborted,true);assert.equal(await effect,false);
 finish({ok:true,arrayBuffer:async()=>({})});await old.resume();await flush();
 assert.equal(sources.length,0);assert.equal(manager.getStatus().pendingDecodes,0);await old.dispose();await manager.dispose();
});
