import test from 'node:test';
import assert from 'node:assert/strict';
import {EffectAtlasCache} from './atlas-runtime.mjs';
const atlas={schemaVersion:1,pages:Array.from({length:5},(_,i)=>({path:'p'+i,width:10,height:10,bytes:100+i})),frames:Object.fromEntries(Array.from({length:5},(_,i)=>['f'+i,{page:i,x:4,y:4,width:2,height:2}]))};
const fakeImage=src=>({src,width:10,height:10,closed:false,close(){this.closed=true}});
test('page request dedupes, complete source crop and sequence geometry, bound cache by decoded bytes',async()=>{
 const loads=[],evicted=[];
 const cache=new EffectAtlasCache({adaptive:false,loadImage:async src=>{loads.push(src);return fakeImage(src)},onEvict:im=>evicted.push(im),maxDecodedBytes:800,maxPages:2});
 cache.setManifest(atlas);assert.equal(cache.get('f0'),null);
 assert.equal(await Promise.all([cache.request('f0'),cache.request('f0')]).then(x=>x.every(Boolean)),true);
 assert.deepEqual(loads,['p0']);const a=cache.get('f0');
 assert.deepEqual([a.sx,a.sy,a.sw,a.sh,a.atlasPage],[4,4,2,2,true]);
 await cache.request('f1');cache.get('f1');assert.equal(cache.getStats().decodedBytes,800);
 // Both pinned; queued third waits until next frame.
 const pending=cache.request('f2',{priority:1});assert.equal(cache.getStats().queuedPages,1);cache.beginFrame();assert.equal(await pending,true);
 assert.equal(cache.get('f0'),null);assert.equal(a.image.closed,true);assert.equal(evicted.length,1);
 assert.equal(cache.getStats().peakDecodedBytes,800);assert.equal(cache.getStats().peakPages,2);
 cache.clear();assert.equal(cache.getStats().decodedBytes,0);assert.equal(cache.getStats().residentPages,0);assert.equal(evicted.length,3);
});
test('error is explicit and can select standalone source fallback, clear and restart',async()=>{
 let loads=0;const cache=new EffectAtlasCache({loadImage:async src=>{loads++;if(loads===1)throw Error('bad page');if(src.startsWith('f'))return {width:2,height:2};return fakeImage('ok')}});
 cache.setManifest(atlas);assert.equal(await cache.request('f0'),false);assert(cache.hasFrame('f0'));assert(!cache.failed('f0'));
 assert.equal(await cache.request('f0'),true);assert.equal(loads,2);assert.equal(cache.getStats().failures,1);assert.equal(cache.get('f0').atlasPage,false);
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

test('hybrid workload hint streams exact standalone frames, ordinary common pages remain shared, memory stays bounded',async()=>{
 const calls=[];const high={...atlas,pages:atlas.pages.map((p,i)=>({...p,groups:i===0?['fx-global-common']:['fx-'+i]}))};
 const cache=new EffectAtlasCache({maxDecodedBytes:500,maxPages:2,maxFrames:3,loadImage:async src=>{calls.push(src);return src.startsWith('p')?fakeImage(src):{width:2,height:2,close(){}}}});
 cache.setManifest(high).setDemandHint({pages:5,decodedBytes:1500});
 assert.equal(cache.getStats().hybrid,true);
 for(const path of ['f0','f1','f2','f3','f4']){cache.beginFrame();assert.equal(await cache.request(path,{priority:2}),true);const f=cache.get(path);assert.equal(f.atlasPage,path==='f0');assert.deepEqual([f.sw,f.sh],[2,2]);}
 assert.deepEqual(calls,['p0','f1','f2','f3','f4']);const stats=cache.getStats();assert.equal(stats.pageLoads,1);assert.equal(stats.frameLoads,4);assert(stats.peakDecodedBytes<=500);assert(stats.peakFrames<=3);cache.clear();assert.equal(cache.getStats().decodedBytes,0);
});
test('blob cache actual fetch calls versus decode-input bytes and cleanup',async()=>{
 const data=new Blob(['12345']),fetches=[];
 const cache=new EffectAtlasCache({adaptive:false,maxPages:1,maxDecodedBytes:400,maxBlobBytes:10,fetcher:async src=>{fetches.push(src);return {ok:true,blob:async()=>data}},loadImage:async(src,signal,fetchBlob)=>{await fetchBlob(src,signal);return fakeImage(src);}});
 cache.setManifest(atlas);
 for(const path of ['f0','f1','f0']){cache.beginFrame();assert.equal(await cache.request(path,{priority:2}),true);cache.get(path);}
 const st=cache.getStats();assert.deepEqual(fetches,['p0','p1']);assert.equal(st.fetchCalls,2);assert.equal(st.blobHits,1);assert.equal(st.decodedSourceBytes,15);assert.equal(st.fetchedBlobBytes,10);assert.equal(st.compressedBlobBytes,10);cache.clear();assert.equal(cache.getStats().compressedBlobBytes,0);
});
