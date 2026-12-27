// Bounded, real source decode experiment; NOT browser frame-rate or combat performance.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import assert from 'node:assert/strict';import {EffectAtlasCache} from '../../src/battle/presentation/atlas-runtime.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
const index=JSON.parse(await fs.readFile(path.join(root,'assets/battle/effects/index.json'),'utf8')),atlas=index.runtimeAtlas;
const files=Object.keys(atlas.frames),groups=Array.from({length:atlas.pages.length},()=>[]);for(const f of files)groups[atlas.frames[f].page].push(f);
// 24 widely spaced real non-global pages, 2 representative frames/page/repetition.
// Same order, real WebP pixels & geometry, enough working set to exceed 16 pages.
const selected=Array.from({length:24},(_,i)=>i*4).filter(i=>groups[i].length>=2);
const order=Array.from({length:3},(_,rep)=>selected.flatMap(i=>{const a=groups[i];return [a[rep%a.length],a[(rep+1)%a.length]]})).flat();
async function run(mode){
 const fetcher=async src=>{const data=await fs.readFile(path.join(root,src));return {ok:true,blob:async()=>new Blob([data])};};
 const loader=async(src,signal,fetchBlob)=>loadImage(Buffer.from(await(await fetchBlob(src,signal)).arrayBuffer()));
 const cache=new EffectAtlasCache({adaptive:mode==='hybrid',maxBlobBytes:mode==='hybrid'?32*1024*1024:0,fetcher,loadImage:loader});
 cache.setManifest(atlas);
 if(mode==='hybrid')cache.setDemandHint({pages:107,decodedBytes:493210624}); // known 198 legal-build potential union, not all requested
 let loaded=0,raw=0,packed=0;const start=performance.now();
 for(const file of order){
  cache.beginFrame();assert(await cache.request(file,{priority:2}));const f=cache.get(file);assert(f);
  const src=atlas.frames[file];assert.equal(f.sw,src.width);assert.equal(f.sh,src.height);
  if(f.atlasPage){packed++;assert.equal(f.sx,src.x);assert.equal(f.sy,src.y);}
  else{raw++;assert.equal(f.sx,0);assert.equal(f.sy,0);}
  loaded++;
 }
 const stats=cache.getStats(),elapsedMs=performance.now()-start;cache.clear();const clear=cache.getStats();
 assert.equal(loaded,order.length);assert(stats.peakDecodedBytes<=64*1024*1024);assert.equal(clear.decodedBytes,0);assert.equal(clear.compressedBlobBytes,0);
 return {mode,loaded,raw,packed,elapsedMs,stats,clear:{decodedBytes:clear.decodedBytes,compressedBlobBytes:clear.compressedBlobBytes}};
}
const baseline=await run('page-only'),hybrid=await run('hybrid');
assert.equal(baseline.loaded,hybrid.loaded);assert(hybrid.stats.pageLoads<baseline.stats.pageLoads);assert(hybrid.stats.decodedSourceBytes<baseline.stats.decodedSourceBytes);
const result={scope:'Node native actual WebP decode and cache comparison using same 24-page / 144-frame synthetic request sequence; 198 legal workload hint. Not authority, not Chrome/game FPS, not real transfer over Internet. Source input bytes and fetch() invocations, actual local file reads.',selectedPages:selected.length,requests:order.length,baseline,hybrid};
const out=process.argv[2]??'/tmp/stage4-atlas-hybrid-pressure.json';await fs.writeFile(out,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({out,selectedPages:selected.length,requests:order.length,baseline:{elapsedMs:baseline.elapsedMs,pageLoads:baseline.stats.pageLoads,sourceBytes:baseline.stats.decodedSourceBytes,fetchCalls:baseline.stats.fetchCalls},hybrid:{elapsedMs:hybrid.elapsedMs,frameLoads:hybrid.stats.frameLoads,pageLoads:hybrid.stats.pageLoads,sourceBytes:hybrid.stats.decodedSourceBytes,fetchCalls:hybrid.stats.fetchCalls,blobHits:hybrid.stats.blobHits,peakDecoded:hybrid.stats.peakDecodedBytes,peakBlob:hybrid.stats.peakBlobBytes}}));
