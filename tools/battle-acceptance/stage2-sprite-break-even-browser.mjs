// Actual prototype WebP sprites, isolated source-over compositor cost; no game
// results or gameplay performance claims. Alternate modes per trial to limit bias.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),require=createRequire(import.meta.url),{chromium}=require('playwright');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/battle/effects/index.json')));
const frames=manifest.assets.slice(0,8).map(a=>a.frames[0].path);
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(url.pathname==='/'){res.setHeader('Content-Type','text/html');res.end('<html><body>sprite</body></html>');return;}const f=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404).end();return;}res.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':'text/javascript');fs.createReadStream(f).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{const page=await browser.newPage();await page.goto(base);
 const result=await page.evaluate(async frames=>{const {SpriteBatch}=await import('/src/battle/presentation/sprite-renderer.mjs');const images=await Promise.all(frames.map(src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src='/'+src;})));
 const size=610;const c=document.createElement('canvas');c.width=c.height=size;const cc=c.getContext('2d');
 const batches=[new SpriteBatch({preferWebGL:false}),new SpriteBatch({preferWebGL:true})];let out=[];
 for(const sprites of [4,16,64,256]){
  const times=[[],[]],draws=[[],[]];
  for(let i=0;i<14;i++)for(let offset=0;offset<2;offset++){
   const mode=(i+offset)%2,b=batches[mode],start=performance.now();cc.clearRect(0,0,size,size);b.begin(size,size);
   for(let j=0;j<sprites;j++){const im=images[j%images.length],scale=26/Math.max(im.naturalWidth,im.naturalHeight);b.draw(im,{x:(j*41+i*4)%size,y:(j*73+i*2)%size,width:im.naturalWidth*scale,height:im.naturalHeight*scale,alpha:.8,rotation:j%8*.3,originX:.5,originY:.5});}
   const st=b.flush(cc);cc.getImageData(0,0,1,1);if(i>=4){times[mode].push(performance.now()-start);draws[mode].push(st.drawCalls);}
  }
  const stats=(a)=>{let z=[...a].sort((x,y)=>x-y);return {mean:z.reduce((a,b)=>a+b,0)/z.length,p50:z[5],p90:z[9],values:z};};
  out.push({sprites,canvas:stats(times[0]),webgl:stats(times[1]),drawCalls:{canvas:draws[0],gl:draws[1]},gl:batches[1].getStats()});
 }
 for(const b of batches)b.destroy();return {scope:'Headless Chromium SwiftShader actual candidate WebP isolated compositor 610x610; 4 warmup, 10 paired alternating measurements/count; intentionally no authority/audio. One-pixel readback both.',ua:navigator.userAgent,frames,dimensions:images.map(i=>[i.naturalWidth,i.naturalHeight]),cases:out};
 },frames);
 fs.writeFileSync(process.argv[2]??'/tmp/stage2-sprite-break-even.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result.cases.map(x=>({n:x.sprites,c:[x.canvas.p50,x.canvas.p90],g:[x.webgl.p50,x.webgl.p90]}))));}finally{await browser.close();server.close();}
