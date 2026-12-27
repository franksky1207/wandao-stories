// Actual derived art pages and synthetic draw-pressure; no authority or game rules.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';
import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2]??'/tmp/stage4-atlas-browser.json';
const mime={'.mjs':'text/javascript','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{
 if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<html><body>actual atlas resource audit</body></html>');return;}
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(p)]??'application/octet-stream');fs.createReadStream(p).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??'/tmp/wan-chromium/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']});
try{
 const page=await browser.newPage(),errors=[],httpErrors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)httpErrors.push(r.status()+':'+r.url());});await page.goto('http://127.0.0.1:'+server.address().port);
 const result=await page.evaluate(async()=>{
  const {SpriteBatch}=await import('/src/battle/presentation/sprite-renderer.mjs');
  const {EffectAtlasCache}=await import('/src/battle/presentation/atlas-runtime.mjs');
  const index=await (await fetch('/assets/battle/effects/index.json')).json(),atlas=index.runtimeAtlas;
  const url=p=>'/'+p;
  const mk=(w=640,h=640)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const canvas=mk(),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const glBatch=new SpriteBatch({preferWebGL:true,maxPages:16,maxTextureBytes:64*1024*1024,adaptiveThreshold:0}),cvBatch=new SpriteBatch({preferWebGL:false});
  const cache=new EffectAtlasCache({resolve:url,onEvict:im=>glBatch.releaseImage(im)});
  cache.setManifest(atlas);
  const draw=(batch,f,{x=320,y=320,w=100,h=100,alpha=1,rotation=0}={})=>batch.draw(f.image,{x,y,width:w,height:h,alpha,originX:.5,originY:.5,rotation,sx:f.sx,sy:f.sy,sw:f.sw,sh:f.sh,atlasPage:true});
  const compare=async(path)=>{
   cache.beginFrame();await cache.request(path,{priority:1});const item=cache.get(path);if(!item)throw Error('cache missing '+path);
   const origin=await createImageBitmap(await(await fetch(url(path))).blob(),{premultiplyAlpha:'premultiply'});
   const srcCan=mk(item.sw,item.sh),arcCan=mk(item.sw,item.sh),s=srcCan.getContext('2d',{willReadFrequently:true}),a=arcCan.getContext('2d',{willReadFrequently:true});
   s.drawImage(origin,0,0);a.drawImage(item.image,item.sx,item.sy,item.sw,item.sh,0,0,item.sw,item.sh);origin.close();
   const aa=a.getImageData(0,0,item.sw,item.sh).data,bb=s.getImageData(0,0,item.sw,item.sh).data;
   let mismatch=0,alphaMismatch=0,max=0;for(let i=0;i<aa.length;i++){const d=Math.abs(aa[i]-bb[i]);if(d){mismatch++;max=Math.max(max,d);if(i%4===3)alphaMismatch++;}}
   // Direct GL crop vs 2D crop over same background; choose exact integer sizes
   // and compare alpha/premultiplied error in framebuffer, not author intent.
   const w=item.sw,h=item.sh,targetG=mk(w,h),targetC=mk(w,h);
   const gg=targetG.getContext('2d',{willReadFrequently:true}),cc=targetC.getContext('2d',{willReadFrequently:true});
   glBatch.begin(w,h);draw(glBatch,item,{x:w/2,y:h/2,w,h});glBatch.flush(gg);
   cvBatch.begin(w,h);draw(cvBatch,item,{x:w/2,y:h/2,w,h});cvBatch.flush(cc);
   const q=gg.getImageData(0,0,w,h).data,t=cc.getImageData(0,0,w,h).data;
   let abs=0,worst=0,near=0;for(let i=0;i<q.length;i+=4){for(let j=0;j<4;j++){const qv=j===3?q[i+j]:q[i+j]*q[i+3]/255,tv=j===3?t[i+j]:t[i+j]*t[i+3]/255;const d=Math.abs(qv-tv);abs+=d;worst=Math.max(worst,d);if(d>9)near++;}}
   return {path,size:[w,h],sourceAtlasMismatch:mismatch,alphaMismatch,maxDiff:max,glBackend:glBatch.getStats().backend,glPremulMeanAbs:abs/q.length,glPremulMaxAbs:worst,glChannelsAbove9:near,glStats:glBatch.getStats()};
  };
  const files=Object.keys(atlas.frames);
  const checkPaths=[files[0],files.find(p=>p.includes('fx-10-A-body-f06')),files.find(p=>p.includes('fx-23-A-arch-f04')),files.find(p=>p.includes('fx-global-boss-arrival-light-f03'))].filter(Boolean);
  const parity=[];for(const f of checkPaths)parity.push(await compare(f));
  cache.clear();glBatch.clearAssets();globalThis.gc?.();
  const heap=()=>performance.memory?.usedJSHeapSize??null;
  const memoryBefore=heap();
  // Stream every actual page sequentially. Touch each frame once without loading
  // all cells at once. Use Canvas cropped draws (not synthetic solid color).
  const stream=[];let frameCount=0,peak=0,peakPages=0,peakHeap=heap();
  const grouped=Array.from({length:atlas.pages.length},()=>[]);for(const f of files)grouped[atlas.frames[f].page].push(f);
  for(let i=0;i<grouped.length;i++){
   const list=grouped[i];cache.beginFrame();const t=performance.now();
   if(!await cache.request(list[0],{priority:1}))throw Error('load page '+i+' failed');
   ctx.clearRect(0,0,640,640);cvBatch.begin(640,640);
   for(let j=0;j<list.length;j++){const f=cache.get(list[j]);if(!f)throw Error('resident frame missing');draw(cvBatch,f,{x:20+j%16*40,y:20+Math.floor(j/16)*40,w:35,h:35});frameCount++;}
   cvBatch.flush(ctx);const stats=cache.getStats();peak=Math.max(peak,stats.reservedDecodedBytes);peakPages=Math.max(peakPages,stats.peakPages);peakHeap=Math.max(peakHeap??0,heap()??0);stream.push({page:i,frames:list.length,loadDrawMs:performance.now()-t,residentDecodedBytes:stats.decodedBytes,pages:stats.residentPages});
  }
  const streamEnd=cache.getStats();cache.clear();glBatch.clearAssets();const clearStats=cache.getStats();globalThis.gc?.();const memoryClear=heap();
  // Reopen after full release, demand only a handful of pages. Compare actual
  // same atlas crops under synthetic high sprite counts with stable source-order.
  const chosen=[0,10,26,55,70,90].map(i=>grouped[i][0]);
  cache.beginFrame();for(const p of chosen)await cache.request(p,{priority:1});
  const ready=chosen.map(p=>cache.get(p));if(ready.some(x=>!x))throw Error('pressure fixtures exceed cache budget');
  const results=[];
  const pct=(a,q)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(q*a.length))];
  for(const n of [64,256,512,1000]){
   for(const [name,batch] of [['canvas2d',cvBatch],['webgl2',glBatch]]){
    const sample=[],completedSample=[];let falls=0,drawCalls=0,uploads=0,bytes=0,backend='';
    for(let j=0;j<6;j++){const begin=performance.now();ctx.clearRect(0,0,640,640);batch.begin(640,640);
     // consecutive runs; transparent ordering must remain intact.
     for(let i=0;i<n;i++){const f=ready[Math.floor(i/8)%ready.length];draw(batch,f,{x:(i*73+j*5)%620+10,y:(i*39)%620+10,w:24+(i%5)*9,h:30+(i%4)*11,alpha:.65,rotation:i%9*.07});}
     batch.flush(ctx);const elapsed=performance.now()-begin;ctx.getImageData(320,320,1,1);const completed=performance.now()-begin;if(j>0){sample.push(elapsed);completedSample.push(completed);}const s=batch.getStats();falls+=s.fallbacks;drawCalls=s.drawCalls;uploads+=s.uploads;bytes=s.textureBytes;backend=s.backend;
    }
    results.push({n,requestedBackend:name,actualBackend:backend,p50:pct(sample,.5),p95:pct(sample,.95),max:Math.max(...sample),completedP50:pct(completedSample,.5),completedP95:pct(completedSample,.95),drawCalls,uploads,fallbacks:falls,gpuTextureBytes:bytes});
   }
  }
  const retryStats=cache.getStats(),gpuBefore=glBatch.getStats();cache.clear();glBatch.clearAssets();const gpuClear=glBatch.getStats();glBatch.destroy();cvBatch.destroy();globalThis.gc?.();
  return {scope:'Derived formal WebP pages in actual Chromium headless shell / SwiftShader software GL. Sequential full decode/crop stream; synthetic draw pressure and deterministic pixel comparison, NOT actual C battle or real GPU or phone.',userAgent:navigator.userAgent,atlas:{pages:atlas.pages.length,frames:files.length,bytes:atlas.bytes,decodedFullBytes:atlas.decodedBytes},parity,stream:{frameCount,pages:stream.length,peak,peakPages,streamEnd,samples:stream},cleanup:{memoryBefore,peakHeap,memoryClear,clearStats,retryStats,gpuBefore,gpuClear,afterDestroyHeap:heap()},syntheticPressure:results};
 });
 assert(result.parity.every(p=>p.sourceAtlasMismatch===0&&p.alphaMismatch===0));assert(result.parity.every(p=>p.glBackend==='webgl2'&&p.glPremulMeanAbs<.5));
 assert.equal(result.stream.frameCount,1846);assert.equal(result.stream.pages,result.atlas.pages);assert(result.stream.peak<=64*1024*1024&&result.stream.peakPages<=16);
 assert.equal(result.cleanup.clearStats.residentPages,0);assert.equal(result.cleanup.clearStats.decodedBytes,0);assert.equal(result.cleanup.gpuClear.textureBytes,0);
 assert.equal(errors.length,0);assert.equal(httpErrors.length,0);result.errors=errors;result.httpErrors=httpErrors;
 fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({out,atlas:result.atlas,parity:result.parity,peakBytes:result.stream.peak,peakPages:result.stream.peakPages,cleanup:result.cleanup,syntheticPressure:result.syntheticPressure},null,2));
}finally{await browser.close();server.close();}
