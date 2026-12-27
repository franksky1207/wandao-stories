import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/battle/effects/index.json'))).runtimeAtlas;
const fr=Object.entries(manifest.frames).filter(([p,x])=>fs.existsSync(path.join(root,p)));
const picks=manifest.pages.slice(0,24).map((p,j)=>({src:p.path,...fr.find(([p,x])=>x.page===j)[1]}));
const originals=fr.filter(([p,x])=>x.page===2).slice(0,12).map(([p,x])=>({src:p,x:0,y:0,width:x.width,height:x.height,standalone:true}));
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');if(url.pathname==='/'){res.end('<html><body>atlas preflight proof</body></html>');return;}const filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)){res.writeHead(404).end();return;}res.setHeader('Content-Type',filename.endsWith('.webp')?'image/webp':'text/javascript');fs.createReadStream(filename).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port);
const result=await page.evaluate(async ({picks,originals})=>{
  const {SpriteBatch:New}=await import('/src/battle/presentation/sprite-renderer.mjs');
  class Old extends New{_capacityPlan(){return null;}} // same prior GL preparation + Canvas fallback
  const decode=async rec=>{const im=await createImageBitmap(await (await fetch('/'+rec.src)).blob(),{premultiplyAlpha:'premultiply'});return {...rec,im}};
  const entries=await Promise.all(picks.map(decode)),standalone=await Promise.all(originals.map(decode));
  const rows=[];
  const size=480;
  async function digest(data){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('')}
  function mk(B){return new B({preferWebGL:true,pageSize:1024,maxPages:16,maxTextureBytes:64*1024*1024,adaptiveThreshold:0})}
  function canvas(){const c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d');}
  const a=mk(Old),b=mk(New),ca=canvas(),cb=canvas();
  function run(batch,ctx,src,n,frame){
    const t=performance.now();ctx.clearRect(0,0,size,size);batch.begin(size,size);
    for(let j=0;j<n;j++){
      const r=src[(j*5+frame)%src.length],im=r.im,s=22+((j*11)%64),w=s*r.width/Math.max(r.width,r.height),h=s*r.height/Math.max(r.width,r.height);
      batch.draw(im,{x:(j*41+frame*3)%size,y:(j*73+frame*2)%size,sx:r.x,sy:r.y,sw:r.width,sh:r.height,atlasPage:!r.standalone,width:w,height:h,alpha:.35+(j%6)*.11,rotation:j%4===0?.2:0,originX:.5,originY:.5});
    }
    batch.flush(ctx);const pixels=ctx.getImageData(0,0,size,size).data;
    return {pixels,ms:performance.now()-t,stats:batch.getStats()};
  }
  const cases=[
   {label:'cold-fit-mixed',src:[...entries.slice(0,6),...standalone],n:157},
   {label:'warm-fit-mixed',src:[...entries.slice(0,6),...standalone],n:157},
   {label:'over-capacity-24-pages',src:entries,n:384},
   {label:'over-capacity-repeat',src:entries,n:384},
   {label:'warm-fit-post-capacity',src:[...entries.slice(0,6),...standalone],n:157},
   {label:'over-capacity-mixed',src:[...entries,...standalone],n:457},
  ];
  for(let i=0;i<cases.length;i++){
   const f=cases[i],before=i%2?null:run(a,ca,f.src,f.n,i),after=run(b,cb,f.src,f.n,i),v=before??run(a,ca,f.src,f.n,i);
   let diffs=0,maxDiff=0,totalDiff=0;for(let j=0;j<v.pixels.length;j++){const diff=Math.abs(v.pixels[j]-after.pixels[j]);if(diff)diffs++;maxDiff=Math.max(maxDiff,diff);totalDiff+=diff;}const same=diffs===0;
   rows.push({label:f.label,sprites:f.n,exactSamePixels:same,comparison:{differingBytes:diffs,maxChannelError:maxDiff,meanAbsoluteChannelError:totalDiff/v.pixels.length},before:{ms:v.ms,pixelSha:await digest(v.pixels),...v.stats},after:{ms:after.ms,pixelSha:await digest(after.pixels),...after.stats}});
  }
  a.destroy();b.destroy();for(const r of [...entries,...standalone])r.im.close();return {scope:'Short actual formal WebP atlas and standalone cropped source-over blending on headless SwiftShader; same visual commands, no combat or FPS claim',ua:navigator.userAgent,rows};
},{picks,originals});
result.pageLimit=16;result.byteLimit=64*1024*1024;
result.passes=result.rows.every(r=>{
 const cap=r.label.startsWith('over-capacity');
 const within=[r.before,r.after].every(q=>q.atlasPages<=result.pageLimit&&q.textureBytes<=result.byteLimit);
 if(!within)return false;
 if(cap)return r.before.backend==='canvas2d'&&r.before.fallbacks>0&&r.before.uploads>0&&r.after.backend==='canvas2d'&&r.after.uploads===0&&r.after.fallbacks===0&&r.after.capacityPreflightCanvas===true&&r.exactSamePixels;
 return r.before.backend==='webgl2'&&r.after.backend==='webgl2'&&!r.after.fallbacks&&!r.after.capacityPreflightCanvas&&(r.exactSamePixels||r.label==='warm-fit-post-capacity'&&r.comparison.maxChannelError<=4&&r.comparison.differingBytes<960);
});
fs.writeFileSync(process.argv[2]??'/tmp/horde-sprite-capacity-browser.json',JSON.stringify(result,null,2));if(!result.passes)process.exitCode=1;
console.log(JSON.stringify(result.rows.map(x=>({label:x.label,eq:x.exactSamePixels,cmp:x.comparison,b:[x.before.ms,x.before.backend,x.before.uploads,x.before.fallbacks,x.before.textureBytes],a:[x.after.ms,x.after.backend,x.after.uploads,x.after.capacityPreflightCanvas,x.after.textureBytes]}))));
}finally{await browser.close();server.close();}
