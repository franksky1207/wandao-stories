// Resource-size stress based on research plan. Deliberately synthetic colors
// at planned independent file dimensions; no artistic claim. Real selected
// prototype files can be appended through manifest by a separate game test.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'research/art/battle-av-rebuild/asset-catalog.json')));
const assets=new Map(catalog.assets.map(a=>[a.id,a.planned_output_px]));
const plan=catalog.atlas_plan.map(p=>({id:p.id,group:p.group,units:p.units.map(u=>({id:u.asset_id+':'+u.frame,dim:assets.get(u.asset_id)}))}));
const out=process.argv[2]??'/tmp/stage2-atlas-resources-browser.json';
const server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<html><body>atlas resource evidence</body></html>');return;}const url=new URL(req.url,'http://localhost');let filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)){res.writeHead(404).end();return;}res.setHeader('Content-Type','text/javascript');fs.createReadStream(filename).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']});
try{
 const page=await browser.newPage();await page.goto(base);
 const r=await page.evaluate(async(plan)=>{
  const {SpriteBatch}=await import('/src/battle/presentation/sprite-renderer.mjs');
  function mk(w,h,color){const c=document.createElement('canvas');c.width=w;c.height=h;if(color){const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,w,h);}return c;}
  const target=mk(360,360),ctx=target.getContext('2d');
  const colors=['#ca1010','#12a0f0','#04b04c','#ffbc01','#f414de','#f2f2f2'];
  const pixel=()=>Array.from(ctx.getImageData(180,180,1,1).data);
  const heap=()=>performance.memory?.usedJSHeapSize??null;
  // Explicit multi-page order and overflow. Each 120x120 image with padding
  // occupies its own 128x128 page; A/B/A must remain three batches.
  const a=mk(120,120,'#ff0000'),b=mk(120,120,'#0000ff'),c=mk(120,120,'#00ff00');
  const draw=(batch,image,alpha=1)=>batch.draw(image,{x:20,y:20,width:320,height:320,alpha});
  const orderBatch=new SpriteBatch({preferWebGL:true,pageSize:128,maxPages:3});ctx.clearRect(0,0,360,360);orderBatch.begin(360,360);draw(orderBatch,a);draw(orderBatch,b);draw(orderBatch,a,.5);orderBatch.flush(ctx);const order={...orderBatch.getStats(),pixel:pixel()};orderBatch.destroy();
  const limited=new SpriteBatch({preferWebGL:true,pageSize:128,maxPages:2});ctx.clearRect(0,0,360,360);limited.begin(360,360);draw(limited,a);draw(limited,b);draw(limited,c);limited.flush(ctx);const overflow={...limited.getStats(),pixel:pixel()};
  ctx.clearRect(0,0,360,360);limited.begin(360,360);draw(limited,c);limited.flush(ctx);const retry={...limited.getStats(),pixel:pixel()};limited.clearAssets();const clearSmall=limited.getStats();limited.destroy();
  // Sequentially process all 48 historical planned groups, at actual planned
  // independent dimensions. Each page is bounded; old textures evict. The test
  // models loading the currently-needed group only, not all art simultaneously.
  const batch=new SpriteBatch({preferWebGL:true,pageSize:1024,maxPages:8,maxTextureBytes:64*1024*1024});
  const samples=[];let total=0,peakPages=0,peakBytes=0,peakHeap=heap(),fallbacks=0,maxUploads=0,hash=0;globalThis.gc?.();const initialHeap=heap();
  function loadGroup(group,index){ctx.clearRect(0,0,360,360);batch.begin(360,360);for(let i=0;i<group.units.length;i++){const u=group.units[i],im=mk(u.dim[0],u.dim[1],colors[(i+index)%colors.length]);batch.draw(im,{x:(i*37)%324,y:(i*47)%324,width:36,height:36,alpha:.6});}batch.flush(ctx);return batch.getStats();}
  for(let i=0;i<plan.length;i++){const t=performance.now(),stats=loadGroup(plan[i],i);const pixels=ctx.getImageData(8,8,1,1).data;hash=(hash*31+pixels[0]+pixels[1]+pixels[2])>>>0;total+=stats.sprites;peakPages=Math.max(peakPages,stats.atlasPages);peakBytes=Math.max(peakBytes,stats.textureBytes);maxUploads=Math.max(maxUploads,stats.uploads);fallbacks+=stats.fallbacks;peakHeap=Math.max(peakHeap??0,heap()??0);samples.push({id:plan[i].id,units:plan[i].units.length,sprites:stats.sprites,pages:stats.atlasPages,bytes:stats.textureBytes,uploads:stats.uploads,fallbacks:stats.fallbacks,backend:stats.backend,ms:performance.now()-t});}
  const fullEnd=batch.getStats(),beforeClearHeap=heap();batch.clearAssets();const cleared=batch.getStats();globalThis.gc?.();const clearedHeap=heap();
  const retryStats=loadGroup(plan.at(-1),plan.length-1);batch.clearAssets();batch.destroy();globalThis.gc?.();
  return {userAgent:navigator.userAgent,order,overflow,retry,clearSmall,plan:{count:plan.length,total,peakPages,peakBytes,maxUploads,fallbacks,hash,fullEnd,samples},cleanup:{initialHeap,peakHeap,beforeClearHeap,clearedHeap,cleared,retryStats,afterDestroyHeap:heap(),note:'heap values only JS wrapper memory; texture bytes derive allocated RGBA dimensions, not process/GPU driver RSS.'}};
 },plan);
 assert.equal(r.order.backend,'webgl2');assert.equal(r.order.drawCalls,3);assert(r.order.pixel[0]>=120&&r.order.pixel[2]>=120&&r.order.pixel[3]===255);
 assert.equal(r.overflow.backend,'canvas2d');assert.equal(r.overflow.fallbacks,1);assert.equal(r.overflow.atlasPages,2);assert.deepEqual(r.overflow.pixel,[0,255,0,255]);
 assert.equal(r.retry.backend,'webgl2');assert.equal(r.retry.fallbacks,0);assert.deepEqual(r.retry.pixel,[0,255,0,255]);assert.equal(r.clearSmall.textureBytes,0);
 assert.equal(r.plan.total,plan.reduce((n,p)=>n+p.units.length,0));assert(r.plan.peakPages<=8);assert(r.plan.peakBytes<=64*1024*1024);assert.equal(r.cleanup.cleared.textureBytes,0);assert.equal(r.cleanup.cleared.atlasPages,0);assert(r.cleanup.retryStats.sprites>0);
 const result={scope:'Research-plan dimensional stress, synthetic equal-size RGBA test canvases, not formal art or real gameplay. True Chromium SwiftShader, not physical GPU/Safari. Plan groups streamed sequentially; explicit overflow fallback and recovery.',...r};fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify({out,order:r.order,overflow:r.overflow,retry:r.retry,plan:{count:r.plan.count,total:r.plan.total,peakPages:r.plan.peakPages,peakBytes:r.plan.peakBytes,fallbacks:r.plan.fallbacks},cleanup:r.cleanup},null,2));
}finally{await browser.close();server.close();}
