import test from 'node:test';
import assert from 'node:assert/strict';
import {EffectAtlasCache} from './atlas-runtime.mjs';
const atlas={schemaVersion:1,pages:Array.from({length:5},(_,i)=>({path:'p'+i,width:10,height:10,bytes:100+i})),frames:Object.fromEntries(Array.from({length:5},(_,i)=>['f'+i,{page:i,x:4,y:4,width:2,height:2}]))};
const fakeImage=src=>({src,width:10,height:10,closed:false,close(){this.closed=true}});
test('page request dedupes, complete source crop and sequence geometry, bound cache by decoded bytes',async()=>{
 const loads=[],evicted=[];
 const cache=new EffectAtlasCache({loadImage:async src=>{loads.push(src);return fakeImage(src)},onEvict:im=>evicted.push(im),maxDecodedBytes:800,maxPages:2});
 cache.setManifest(atlas);assert.equal(cache.get('f0'),null);
 assert.equal(await Promise.all([cache.request('f0'),cache.request('f0')]).then(x=>x.every(Boolean)),true);
 assert.deepEqual(loads,['p0']);const a=cache.get('f0');
 assert.deepEqual([a.sx,a.sy,a.sw,a.sh,a.atlasPage],[4,4,2,2,true]);
 await cache.request('f1');cache.get('f1');assert.equal(cache.getStats().decodedBytes,800);
 // Both pinned; queued third waits until next frame.
 const pending=cache.request('f2');assert.equal(cache.getStats().queuedPages,1);cache.beginFrame();assert.equal(await pending,true);
 assert.equal(cache.get('f0'),null);assert.equal(a.image.closed,true);assert.equal(evicted.length,1);
 assert.equal(cache.getStats().peakDecodedBytes,800);assert.equal(cache.getStats().peakPages,2);
 cache.clear();assert.equal(cache.getStats().decodedBytes,0);assert.equal(cache.getStats().residentPages,0);assert.equal(evicted.length,3);
});
test('error is explicit and can select standalone source fallback, clear and restart',async()=>{
 let loads=0;const cache=new EffectAtlasCache({loadImage:async()=>{loads++;if(loads===1)throw Error('bad page');return fakeImage('ok')}});
 cache.setManifest(atlas);assert.equal(await cache.request('f0'),false);assert(cache.hasFrame('f0'));assert(cache.failed('f0'));
 assert.equal(await cache.request('f0'),false);assert.equal(loads,1);assert.equal(cache.getStats().failures,1);
 cache.clear();assert.equal(cache.failed('f0'),false);assert.equal(await cache.request('f0'),true);cache.clear();
});
test('scene exit cancels queue and inflight, rejects stale generation image',async()=>{
 let fulfill;const image=fakeImage('late');const cache=new EffectAtlasCache({loadImage:()=>new Promise(r=>{fulfill=r}),maxInflight:1});
 cache.setManifest(atlas);const active=cache.request('f0'),wait=cache.request('f1');await Promise.resolve();cache.clear();
 assert.equal(await active,false);assert.equal(await wait,false);
 fulfill(image);await new Promise(r=>setTimeout(r,0));assert(image.closed);assert.equal(cache.getStats().residentPages,0);assert.equal(cache.getStats().reservedDecodedBytes,0);
});
test('queued preload is bounded and displaced by current active request',async()=>{
 let next;const cache=new EffectAtlasCache({loadImage:()=>new Promise(r=>{next=r}),maxInflight:1,maxQueue:1});
 cache.setManifest(atlas);const a=cache.request('f0'),b=cache.request('f1');await Promise.resolve();
 const c=cache.request('f2',{priority:1});assert.equal(await b,false);assert.equal(cache.getStats().queuedPages,1);
 cache.clear();assert.equal(await a,false);assert.equal(await c,false);next(fakeImage('late'));
});
