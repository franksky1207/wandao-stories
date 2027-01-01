// S3 isolated real WebGL lifecycle: formal source assets, repeated switches,
// simulated visibilitychange (not a claim of physical lockscreen), context
// loss, projection resize, stale network, and resource accounting. No CPU path.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.S3_SCENE_EVIDENCE||'/tmp/s3-scene-evidence';
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}.immersive-frame{position:fixed;inset:0;background:#13212e}</style><link rel="stylesheet" href="/src/exploration/workshop.css"><link rel="stylesheet" href="/src/exploration/scene-surface.css"><main class="immersive-frame"><section class="explore-scene" data-exploration-scene-view="test"></section></main><script type="module">
import {createSceneSurface} from '/src/exploration/scene-surface.mjs';
import {createStorySceneView} from '/src/story/scene-view.mjs';
const host=document.querySelector('.explore-scene'),indexes=new Map(),base=location.origin+'/';let scene;const events=[];
window.storyTest=async()=>{const link=document.createElement('link');link.rel='stylesheet';link.href=base+'web/development-center/story-view.css';document.head.append(link);let count=0;const story=await createStorySceneView({container:host,repoBase:base,assetBase:base,formal:true,onAdvance:()=>{count++;return false}});await story.show({sceneId:'bg-01-01',npcIds:['npc-01-01'],speakerId:'npc-01-01',text:'正式素材隔離測試。'},{storyName:'劇情測試',levelType:'N'});window.storyHarness={stats:()=>story.getStats(),advanceCount:()=>count,dispose:()=>story.dispose()};return story.getStats()};
window.harness={start:d=>{scene?.dispose();scene=createSceneSurface({host,descriptor:d,repoBase:base,assetBase:base,indexes,onError:e=>events.push(String(e))});return scene.ready},dispose:()=>{scene?.dispose();scene=null},stats:()=>scene?.getStats()??null,events,geometry:()=>{const c=host.querySelector('canvas'),r=c?.getBoundingClientRect();return c?{css:[r.width,r.height],buffer:[c.width,c.height],visible:!c.hidden}:null}};
</script>`;
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://local');if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)}const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const all=[
 ['assets/backgrounds/scene-index.json','scenes','academy-scene',null,['bg-01-01','bg-20-01','bg-35-02','bg-13-01','bg-38-03','bg-40-02']],
 ['assets/residences/residence-index.json','residences','hall','residence',['residence-00','residence-31']],
 ['assets/main-city/index.json','rows','hall','contest',['city-hall-contest','city-hall-library']]
].flatMap(([file,key,kind,doorId,ids])=>JSON.parse(fs.readFileSync(path.join(root,file)))[key].filter(r=>ids.includes(r.id)).map(row=>({id:row.id,kind,doorId,label:row.name||row.id,scenePath:row.path,panoramaPath:row.panorama.path})));
assert.equal(all.length,10);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const report={browser:browser.version(),cycles:[]};
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}),page=await context.newPage();
try{await page.addInitScript(()=>{
 const metrics={glCreated:0,glLoseCalls:0,created:{},deleted:{},frames:new Set(),timers:new Set(),listeners:0,resizeObservers:0};
 const glSeen=new WeakSet(),lostSeen=new WeakSet(),ctxGet=HTMLCanvasElement.prototype.getContext;let currentGL=null;
 HTMLCanvasElement.prototype.getContext=function(type,...args){const gl=ctxGet.call(this,type,...args);if(type==='webgl'&&gl&&!glSeen.has(gl)){
  currentGL=gl;glSeen.add(gl);metrics.glCreated++;
  for(const type of ['Texture','Buffer','Program','Shader']){const create=gl['create'+type].bind(gl),del=gl['delete'+type].bind(gl);gl['create'+type]=(...a)=>{const x=create(...a);if(x)metrics.created[type]=(metrics.created[type]||0)+1;return x};gl['delete'+type]=x=>{if(x)metrics.deleted[type]=(metrics.deleted[type]||0)+1;return del(x)}}
  const ext=gl.getExtension.bind(gl);gl.getExtension=name=>{const x=ext(name);if(name==='WEBGL_lose_context'&&x&&!lostSeen.has(x)){lostSeen.add(x);const lose=x.loseContext.bind(x);x.loseContext=()=>{metrics.glLoseCalls++;return lose()}}return x};
 }return gl};
 const add=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener,known=new WeakMap(),tracked=new Set(['visibilitychange','pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','keydown','webglcontextlost']);
 EventTarget.prototype.addEventListener=function(type,fn,...rest){if(fn&&tracked.has(type)){let a=known.get(this);if(!a)known.set(this,a=new Map());if(!a.has(type))a.set(type,new Set());if(!a.get(type).has(fn)){a.get(type).add(fn);metrics.listeners++}}return add.call(this,type,fn,...rest)};
 EventTarget.prototype.removeEventListener=function(type,fn,...rest){if(known.get(this)?.get(type)?.delete(fn))metrics.listeners--;return remove.call(this,type,fn,...rest)};
 const Obs=ResizeObserver;window.ResizeObserver=class extends Obs{observe(...args){if(!this.tracked){metrics.resizeObservers++;this.tracked=true}return super.observe(...args)}disconnect(){if(this.tracked){metrics.resizeObservers--;this.tracked=false}return super.disconnect()}};
 const raf=requestAnimationFrame.bind(window),caf=cancelAnimationFrame.bind(window),st=setTimeout.bind(window),ct=clearTimeout.bind(window);
 window.requestAnimationFrame=fn=>{const id=raf(ts=>{metrics.frames.delete(id);fn(ts)});metrics.frames.add(id);return id};window.cancelAnimationFrame=id=>{metrics.frames.delete(id);return caf(id)};
 window.setTimeout=(fn,ms,...a)=>{const id=st(()=>{metrics.timers.delete(id);fn(...a)},ms);metrics.timers.add(id);return id};window.clearTimeout=id=>{metrics.timers.delete(id);return ct(id)};
 let simulatedHidden=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>simulatedHidden});window.simulateVisibility=v=>{simulatedHidden=v;document.dispatchEvent(new Event('visibilitychange'))};
 window.sceneMetrics=()=>({glCreated:metrics.glCreated,glLoseCalls:metrics.glLoseCalls,created:{...metrics.created},deleted:{...metrics.deleted},frames:metrics.frames.size,timers:metrics.timers.size,listeners:metrics.listeners,resizeObservers:metrics.resizeObservers,canvases:document.querySelectorAll('canvas').length});
 window.loseSceneGL=()=>currentGL.getExtension('WEBGL_lose_context').loseContext();
});await page.goto('http://127.0.0.1:'+server.address().port+'/fixture');await page.waitForFunction(()=>!!window.harness);
const baseline=await page.evaluate(()=>sceneMetrics());report.baseline=baseline;
const descriptors=all;
const record=()=>page.evaluate(()=>({stats:harness.stats(),geometry:harness.geometry(),metrics:sceneMetrics(),resources:performance.getEntriesByType('resource').map(r=>({name:r.name,transfer:r.transferSize,body:r.decodedBodySize}))}));
async function empty(){await page.evaluate(()=>harness.dispose());await page.waitForTimeout(60);const m=await page.evaluate(()=>sceneMetrics());for(const k of ['frames','timers','listeners','resizeObservers','canvases'])assert.equal(m[k],baseline[k],k+' returned to baseline');assert.deepEqual(m.created,m.deleted);return m}
if(!process.env.S3_SCENE_STORY_ONLY){for(let i=0;i<12;i++){
 const d=descriptors[i%descriptors.length],v=[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]][i%6];await page.setViewportSize({width:v[0],height:v[1]});
 const started=Date.now(),r=await page.evaluate(d=>harness.start(d),d),firstFrameMs=Date.now()-started;assert.equal(r.mode,'sphere');const active=await record();assert.deepEqual(active.geometry.css,v);assert.equal(active.stats.panorama.pendingFrame,false);assert.ok(active.stats.panorama.decodedBytes>0);assert.equal(active.stats.deadlinePending,false);
 // Idle panorama should not continually redraw.
 await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>harness.stats().panorama.draws),active.stats.panorama.draws);
 if(i===3){await page.evaluate(()=>loseSceneGL());await page.waitForFunction(()=>harness.stats()?.mode==='static');assert.equal(await page.evaluate(()=>harness.stats().panorama),null)}
 const released=await empty();report.cycles.push({id:d.id,viewport:v,firstFrameMs,cycleMs:Date.now()-started,active:{stats:active.stats,geometry:active.geometry,metrics:active.metrics},released});fs.writeFileSync(path.join(out,'lifecycle.json'),JSON.stringify(report,null,2));
}
// Simulated background while first valid WebGL frame is waiting: hold network,
// exceed the real 12s visible timeout, then resume. The surface must not fall
// back merely because rAF was suspended while hidden.
let releaseNet;const gate=new Promise(r=>releaseNet=r),d=descriptors[0];await page.route('**/'+d.panoramaPath,async route=>{await gate;await route.continue().catch(()=>{})});
const requested=page.waitForRequest('**/'+d.panoramaPath);await page.evaluate(d=>{window.pendingScene=harness.start(d)},d);await requested;await page.evaluate(()=>simulateVisibility(true));releaseNet();await page.waitForTimeout(12400);
const background=await record();assert.equal(background.stats.mode,'loading');assert.equal(background.stats.panorama.draws,0);assert.equal(background.stats.panorama.pendingFrame,false);assert.equal(background.stats.deadlinePending,true);
await page.setViewportSize({width:844,height:390});await page.evaluate(()=>simulateVisibility(false));const resumed=await page.evaluate(()=>pendingScene);assert.equal(resumed.mode,'sphere');const resumedRecord=await record();assert.deepEqual(resumedRecord.geometry.css,[844,390]);
await page.evaluate(()=>simulateVisibility(true));await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>harness.stats().panorama.draws),resumedRecord.stats.panorama.draws);
await page.evaluate(()=>simulateVisibility(false));await page.waitForFunction(()=>harness.geometry().buffer[1]>harness.geometry().buffer[0]&&harness.stats().panorama.draws>1);const rotation=await record();
report.background={before:background.stats,resumed:resumedRecord.stats,rotation:{stats:rotation.stats,geometry:rotation.geometry},released:await empty()};
}
 // The same context's formal AVG must fall back on browser-induced context
 // loss without exposing engineering mode selectors or blocking a paragraph.
 await page.setViewportSize({width:844,height:390});const storyStart=await page.evaluate(()=>storyTest());await page.waitForFunction(()=>storyHarness.stats().renderedPose!==null);assert.equal(await page.locator('button').filter({hasText:/原圖|環景|視角回正/}).count(),0);
 await page.evaluate(()=>loseSceneGL());await page.waitForFunction(()=>storyHarness.stats().mode==='original');const storyFallback=await page.evaluate(()=>storyHarness.stats());
 assert.equal(storyFallback.rendererBytes,0);await page.locator('.story-view-next').click();assert.equal(await page.evaluate(()=>storyHarness.advanceCount()),1);
 await page.evaluate(()=>storyHarness.dispose());await page.waitForTimeout(100);const storyReleased=await page.evaluate(()=>({stats:storyHarness.stats(),metrics:sceneMetrics()}));assert.equal(storyReleased.stats.cacheEntries,0);assert.equal(storyReleased.stats.cacheBytes,0);assert.equal(storyReleased.metrics.canvases,0);assert.equal(storyReleased.metrics.resizeObservers,0);assert.equal(storyReleased.metrics.listeners,baseline.listeners);
 report.story={start:storyStart,fallback:storyFallback,released:storyReleased};if(process.env.S3_SCENE_STORY_ONLY){fs.writeFileSync(path.join(out,'story-lifecycle.json'),JSON.stringify(report.story,null,2));console.log('AVG context-loss PASS');return}
 report.final=await page.evaluate(()=>sceneMetrics());report.resourceUrls=(await record()).resources.filter(e=>e.name.endsWith('.webp'));report.valid=true;fs.writeFileSync(path.join(out,'lifecycle.json'),JSON.stringify(report,null,2));
console.log('S3 scene lifecycle PASS',report.cycles.length,report.final,report.background.rotation.geometry);
}finally{await context.close();await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
