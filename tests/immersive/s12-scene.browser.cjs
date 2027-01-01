// Real Chromium + formal source assets, isolated scene surface only. Integration
// path is covered separately by the actual exploration tests.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.S12_SCENE_EVIDENCE||'/tmp/s12-scene-evidence';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}.immersive-frame{position:fixed;inset:0;color:#fff;font:16px sans-serif}button{min-height:44px;padding:8px 16px}</style><link rel="stylesheet" href="/src/exploration/workshop.css"><link rel="stylesheet" href="/src/exploration/scene-surface.css"><div class="immersive-frame"><section class="explore-scene" data-exploration-scene-view="test"><header class="explore-scene-head"><div><h3>場景研究</h3></div><button id="return">返回</button></header><div class="explore-scene-actions"><button id="action">開始活動（隔離流程驗證）</button></div></section></div><script type="module">
import {createSceneSurface} from '/src/exploration/scene-surface.mjs';import {normalizeSphereScene,sphereViewport} from '/src/panorama/sphere.mjs';import {createSphereRenderer} from '/src/panorama/warp-renderer.mjs';
const base=location.origin+'/',host=document.querySelector('.explore-scene'),indexes=new Map();let scene;window.start=async descriptor=>{scene?.dispose();host.hidden=false;scene=createSceneSurface({host,descriptor,repoBase:base,assetBase:base,indexes,onError:e=>console.log(String(e))});return scene.ready};window.stats=()=>scene?.getStats();window.actionCount=0;document.querySelector('#action').onclick=()=>window.actionCount++;document.querySelector('#return').onclick=()=>{scene.dispose();host.hidden=true};window.compare=async(row,limit)=>{const raw=normalizeSphereScene({...row.panorama,id:row.id}),im=new Image();im.src=base+raw.path;await im.decode();const c=document.querySelector('.explore-scene-panorama'),context=c.getContext('2d'),r=createSphereRenderer();r.draw(context,im,null,sphereViewport(raw,c.width,c.height,{longAxisLimit:limit}),{yaw:0,pitch:0},c.width,c.height);r.dispose()};
</script>`;
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://local');if(u.pathname==='/fixture'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(html)}const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const descriptors=[
 ['assets/backgrounds/scene-index.json','scenes',r=>r.id==='bg-01-01','academy-scene',null],
 ['assets/residences/residence-index.json','residences',r=>r.path.endsWith('/00.webp'),'hall','residence'],
 ['assets/main-city/index.json','rows',r=>r.path.endsWith('/contest.webp'),'hall','contest'],
 ['assets/backgrounds/scene-index.json','scenes',r=>r.id==='bg-35-02','academy-scene',null],
 ['assets/residences/residence-index.json','residences',r=>r.path.endsWith('/31.webp'),'hall','residence'],
 ['assets/backgrounds/scene-index.json','scenes',r=>r.id==='bg-20-01','academy-scene',null]
].map(([file,k,fn,kind,doorId])=>{const row=JSON.parse(fs.readFileSync(path.join(root,file)))[k].find(fn);return {row,descriptor:{id:row.id,kind,doorId,label:row.name||row.id,scenePath:row.path,panoramaPath:row.panorama.path}}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const report={browser:browser.version(),cases:[]};
try{if(!process.env.S12_SCENE_EDGE_ONLY)for(const [i,w,h] of [[0,1280,900],[1,1440,900],[2,390,844],[3,844,390],[4,320,720],[5,1024,360]]){
 const {row,descriptor}=descriptors[i];const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:i===2||i===3||i===4,hasTouch:i>=2&&i<=4});const page=await ctx.newPage(),base='http://127.0.0.1:'+server.address().port+'/fixture';const run={viewport:[w,h],descriptor:descriptor.id};report.cases.push(run);
 try{await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){const result=original.call(this,type,...args);if(type==='webgl'&&result)window.lastSceneGL=result;return result}});await page.goto(base);await page.waitForFunction(()=>!!window.start);let result=await page.evaluate(d=>start(d),descriptor);assert.equal(result.mode,'sphere');
 const geometry=()=>page.evaluate(()=>{const c=document.querySelector('.explore-scene-panorama'),img=document.querySelector('.explore-scene-image'),stage=c.parentElement,rect=c.getBoundingClientRect(),ir=img.getBoundingClientRect(),s=stage.getBoundingClientRect();return {canvas:[rect.width,rect.height],image:[ir.width,ir.height],stage:[s.width,s.height],buffer:[c.width,c.height],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],canvasHidden:c.hidden,imgHidden:img.hidden,fit:getComputedStyle(img).objectFit,loaded:img.complete&&img.naturalWidth>0,stats:stats()}});
 run.normal=await geometry();assert.deepEqual(run.normal.canvas,[w,h]);assert.deepEqual(run.normal.doc,[w,h]);assert.ok(run.normal.stats.panorama.renderedPose);assert.equal(run.normal.imgHidden,true);
 await page.screenshot({path:path.join(out,w+'x'+h+'-webgl.png')});
 await page.locator('.explore-scene-panorama').focus();await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>stats().panorama.renderedPose?.yaw===10);run.moved=await page.evaluate(()=>stats().panorama.renderedPose);await page.mouse.move(w/2,h/2);await page.mouse.down();await page.mouse.move(w/2-40,h/2+20,{steps:4});await page.mouse.up();await page.waitForFunction(()=>stats().panorama.renderedPose?.yaw>10);run.dragged=await page.evaluate(()=>stats().panorama.renderedPose);
 if(i>=3){await page.evaluate(r=>compare(r,145),row);await page.screenshot({path:path.join(out,w+'x'+h+'-145.png')});await page.evaluate(r=>compare(r,170),row);await page.screenshot({path:path.join(out,w+'x'+h+'-uncapped.png')})}
 // Native WebGL context loss after a valid first frame must also retain a usable static scene.
 if(i===0){await page.evaluate(()=>lastSceneGL.getExtension('WEBGL_lose_context').loseContext());await page.waitForFunction(()=>stats().mode==='static');run.afterContextLoss=await geometry();}
 await page.locator('#action').click();assert.equal(await page.evaluate(()=>actionCount),1);await page.locator('#return').click();assert.equal(await page.locator('.explore-scene-panorama').count(),0);
 // Actual browser context creation failure, not a synthetic ready callback.
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:original.call(this,type,...args)}});
 await page.reload();await page.waitForFunction(()=>!!window.start);result=await page.evaluate(d=>start(d),descriptor);assert.equal(result.mode,'static');run.fallback=await geometry();assert.equal(run.fallback.fit,'contain');assert.equal(run.fallback.canvasHidden,true);assert.equal(run.fallback.loaded,true);
 await page.screenshot({path:path.join(out,w+'x'+h+'-fallback.png')});await page.locator('#action').click();assert.equal(await page.evaluate(()=>actionCount),1);await page.locator('#return').click();assert.equal(await page.locator('.explore-scene-panorama').count(),0);run.pass=true;
 }finally{await ctx.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2))}
}
 const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage(),base='http://127.0.0.1:'+server.address().port+'/fixture';try{
 await page.goto(base);await page.waitForFunction(()=>!!window.start);
 // An early disposed request must resolve as disposed and cannot paint a
 // following scene, even if delayed network callbacks later complete.
 await page.route('**/01-01-pano.webp',async route=>{await new Promise(r=>setTimeout(r,500));await route.continue().catch(()=>{})});
 const requested=page.waitForRequest('**/01-01-pano.webp');await page.evaluate(a=>{window.firstScene=start(a)},descriptors[0].descriptor);await requested;
 const stale=await page.evaluate(async b=>{const second=start(b);return [await window.firstScene,await second,stats()]},descriptors[1].descriptor);
 assert.equal(stale[0].mode,'disposed');assert.equal(stale[1].mode,'sphere');assert.equal(stale[2].id,descriptors[1].descriptor.id);await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>stats().id),descriptors[1].descriptor.id);
 await page.locator('#return').click();await page.unroute('**/01-01-pano.webp');
 // Either asset can independently fail without dropping the healthy path.
 await page.route('**/01-01.webp',route=>route.abort());const onlyPano=await page.evaluate(d=>start(d),descriptors[0].descriptor);assert.equal(onlyPano.mode,'sphere');await page.locator('#return').click();await page.unroute('**/01-01.webp');
 await page.route('**/01-01-pano.webp',route=>route.abort());const onlyOriginal=await page.evaluate(d=>start(d),descriptors[0].descriptor);assert.equal(onlyOriginal.mode,'static');assert.equal(await page.locator('.explore-scene-image').isVisible(),true);await page.locator('#return').click();await page.unroute('**/01-01-pano.webp');
 await page.route('**/01-01*.webp',route=>route.abort());const both=await page.evaluate(d=>start(d),descriptors[0].descriptor);assert.equal(both.mode,'unavailable');assert.equal(await page.locator('.explore-scene-panorama').isVisible(),false);assert.equal(await page.locator('.explore-scene-image').isVisible(),false);await page.locator('#action').click();assert.equal(await page.evaluate(()=>actionCount),1);await page.locator('#return').click();
 report.edges={stale,onlyPano,onlyOriginal,bothUnavailable:both,pass:true};fs.writeFileSync(path.join(out,'edge-results.json'),JSON.stringify(report.edges,null,2));
 }finally{await context.close()}
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
