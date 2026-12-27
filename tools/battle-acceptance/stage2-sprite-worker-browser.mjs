// Local browser proof of actual WebGL2 instancing, bounded atlas and the same
// authority-worker session. Not a game-frame benchmark; full UI run separate.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const fixture=process.argv[2]??path.join(root,'research/art/battle-8-evidence/dense-results.json'),out=process.argv[3]??'/tmp/stage2-sprite-worker-evidence.json';
const f=JSON.parse(fs.readFileSync(fixture));
const input={player:f.player,encounter:f.encounter,params:f.params,seed:f.seed,mode:'profile'};
const server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<html><body>sprite worker evidence</body></html>');return;}const url=new URL(req.url,'http://localhost');let filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)){res.writeHead(404).end();return;}res.setHeader('Content-Type','text/javascript');fs.createReadStream(filename).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 const page=await browser.newPage();
 await page.goto(base);
 const sprite=await page.evaluate(async()=>{
  const {SpriteBatch}=await import('/src/battle/presentation/sprite-renderer.mjs');
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const im=mk(32,16),i=im.getContext('2d');i.fillStyle='rgba(255,0,0,0.85)';i.fillRect(0,0,16,16);i.fillStyle='rgba(0,0,255,0.6)';i.fillRect(16,0,16,16);
  const im2=mk(16,16),i2=im2.getContext('2d');i2.fillStyle='rgba(0,255,0,0.6)';i2.fillRect(0,0,16,16);
  const canvases=[mk(128,128),mk(128,128)],batchers=[new SpriteBatch({preferWebGL:true,pageSize:128,maxPages:2}),new SpriteBatch({preferWebGL:false})];
  const commands=[[im,{x:0,y:0,width:32,height:16}],[im2,{x:9,y:3,width:32,height:32,alpha:.8}],[im,{x:60,y:35,width:32,height:16,originX:.5,originY:.5,rotation:Math.PI/2}]];
  for(let j=0;j<2;j++){const b=batchers[j];b.begin(128,128);for(const [img,o] of commands)b.draw(img,o);b.flush(canvases[j].getContext('2d'));}
  const sample=(c,x,y)=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data);
  const points=[[2,4],[26,10],[12,6],[60,28],[119,100]];
  const paired=points.map(([x,y])=>({x,y,webgl:sample(canvases[0],x,y),canvas:sample(canvases[1],x,y)}));
  let first=batchers[0].getStats();
  batchers[0].begin(128,128);for(let j=0;j<100;j++)batchers[0].draw(im,{x:j%100,y:12,width:12,height:6});batchers[0].flush(canvases[0].getContext('2d'));
  const batched=batchers[0].getStats();batchers[0].clearAssets();const cleared=batchers[0].getStats();
  for(const b of batchers)b.destroy();
  const pressure=[];const images=Array.from({length:8},(_,j)=>{const c=mk(48,48),x=c.getContext('2d'),grad=x.createRadialGradient(24,24,1,24,24,24);grad.addColorStop(0,['#f00','#0f0','#00f','#ff0','#f0f','#0ff','#fff','#bbb'][j]);grad.addColorStop(1,'transparent');x.fillStyle=grad;x.fillRect(0,0,48,48);return c;});
  for(const size of [360,720])for(const useGL of [false,true]){
   const c=mk(size,size),ctx=c.getContext('2d'),b=new SpriteBatch({preferWebGL:useGL,pageSize:512,maxPages:4}),samples=[];let maxTexture=0,calls=0;
   for(let frame=0;frame<36;frame++){
    const start=performance.now();ctx.clearRect(0,0,size,size);b.begin(size,size);for(let j=0;j<1780;j++)b.draw(images[j%images.length],{x:(j*71+frame*3)%size,y:(j*47+frame*5)%size,width:16+((j%4)*6),height:16+((j%4)*6),originX:.5,originY:.5,alpha:.35,rotation:(j%32)*.1});const stats=b.flush(ctx);
    // Same readback on both backends to wait for actual composited pixels. A
    // controlled synthetic sprite workload, never infer game FPS from it.
    ctx.getImageData(0,0,1,1);if(frame>=6)samples.push(performance.now()-start);maxTexture=Math.max(maxTexture,stats.textureBytes);calls+=stats.drawCalls;
   }
   samples.sort((a,b)=>a-b);pressure.push({size,requested:useGL?'webgl2':'canvas2d',backend:b.getStats().backend,frames:samples.length,spritesPerFrame:1780,meanMs:samples.reduce((a,b)=>a+b,0)/samples.length,p50:samples[Math.floor(samples.length*.5)],p95:samples[Math.floor(samples.length*.95)],meanDrawCalls:calls/36,maxTextureBytes:maxTexture,fallbacks:b.getStats().fallbacks});b.destroy();
  }
  return {first,paired,batched,cleared,pressure,userAgent:navigator.userAgent};
 });
 assert.equal(sprite.first.backend,'webgl2',JSON.stringify(sprite));assert.equal(sprite.batched.drawCalls,1);assert.equal(sprite.batched.sprites,100);assert.equal(sprite.cleared.textureBytes,0);
 for(const p of sprite.paired)assert(p.webgl.every((v,i)=>Math.abs(v-p.canvas[i])<=3),JSON.stringify(p));
 const worker=await page.evaluate(async(input)=>{
  const {createAsyncBattleSession}=await import('/src/battle/runtime/async-session.mjs');
  async function run(preferWorker){const s=await createAsyncBattleSession(input,{preferWorker});let count=s.initial.events.length,batches=0;const start=performance.now();let target=0,r,authority=0,started=performance.now(),memoryBefore=performance.memory?.usedJSHeapSize;
   while(!r?.update.done){target+=1/60;r=await s.advanceTo(target,{maxTimestamps:120});count+=r.events.length;batches++;authority+=r.authorityMs;}
   const wallMs=performance.now()-started,result=r.result;const out={backend:s.backend,workerInitError:s.workerInitError,batches,events:count,authorityMs:authority,wallMs,clientHeapBefore:memoryBefore,clientHeapAfter:performance.memory?.usedJSHeapSize,time:result.time,count:result.counts,authorityEvents:result.stats.events,outcome:result.outcome,digest:result.authorityDigest,playerHp:result.playerHp,profile:result.profile};s.dispose();return out;}
  return {direct:await run(false),worker:await run(true)};
 },input);
 assert.equal(worker.worker.backend,'worker');for(const key of ['events','time','outcome','digest','authorityEvents','playerHp'])assert.equal(worker.direct[key],worker.worker[key],key);
 assert.deepEqual(worker.direct.count,worker.worker.count);const result={scope:'Headless Chromium SwiftShader real WebGL2; sampled pixels; actual full stage198 authority via direct and worker with 1x 60Hz logical partitions, no battle art/audio/DOM rendering, not real wall-clock gameplay FPS.',fixture,stage:f.encounter.stage,seed:f.seed,sprite,worker};
 fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify({output:out,sprite:sprite.batched,worker:{direct:worker.direct.wallMs,worker:worker.worker.wallMs,digest:worker.worker.digest,time:worker.worker.time,events:worker.worker.events}},null,2));
}finally{await browser.close();server.close();}
