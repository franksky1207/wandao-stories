// Real browser, fixed immutable authority trace replay at recorded game-time
// cadence. Actual project WebPs/atlases/audio; same true committed batches;
// isolated rendering/bridge comparison, NOT full authority/UI timing.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url))),before=process.argv[2]??'/tmp/horde-pre',trace=process.argv[3]??'/tmp/horde-av-trace-198-slice.json.gz',out=path.resolve(process.argv[4]??'/tmp/horde-browser');
fs.mkdirSync(out,{recursive:true});
const html=`<!doctype html><html><meta charset="utf-8"><style>body{margin:0;background:#141b22;color:white;font:16px system-ui;text-align:center}canvas{width:640px;height:640px;display:block;margin:auto}</style><button id="start">開始真圖真聲回放</button><p id="status">準備</p><canvas id="field" width="640" height="640"></canvas>
<script type="module">
let last=null;const variant=new URL(location.href).searchParams.get('variant'),prefix=variant==='before'?'/before':'';
const root=location.origin+'/',assetURL=p=>root+p;
const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status+' '+url);return r.json();};
const load=async p=>import(prefix+p);
const [trace,manifest,battleIndex,musicIndex,soundIndex]=await Promise.all([get('/trace'),get('/assets/battle/effects/index.json'),get('/assets/battle/battle-index.json'),get('/assets/music/music-index.json'),get('/assets/sound-effects/sound-index.json')]);
const [{BattlePresentation},{createPresentationBridge},{profiles},{createAudioEngine}]=await Promise.all([load('/src/battle/presentation/renderer.mjs'),load('/src/battle/runtime/presentation-bridge.mjs'),load('/src/battle/presentation/fixtures.mjs'),load('/src/audio/audio-engine.mjs')]);
const byId=new Map(battleIndex.assets.map(a=>[a.id,a])),bg=byId.get('battle-background-'+String(Math.ceil(trace.stage/10)).padStart(2,'0'));
const getArt=a=>{let x=byId.get(a.id==='player'?'battle-player-00-male':a.enemyId);if(!x)return {};const out={image:x.path,name:x.name,shadow:x.shadow,locomotion:x.locomotion,floatingOffset:x.floating_offset,mirrorAllowed:x.mirror_allowed};if(x.anchor&&x.width&&x.height)out.anchor={x:x.anchor.x/x.width,y:x.anchor.y/x.height};if(x.visible_bbox&&x.width&&x.height){const [x1,y1,x2,y2]=x.visible_bbox;out.visibleBounds={x:x1/x.width,y:y1/x.height,width:(x2-x1)/x.width,height:(y2-y1)/x.height};}return out;};
const renderer=new BattlePresentation(document.querySelector('#field'),{autoStart:false,assetResolver:assetURL,quality:'standard',shake:true,damageMode:'merged'});renderer.setProfiles(profiles);renderer.setVisualManifest(manifest);
const audio=createAudioEngine({musicIndex,soundIndex,assetURL,settings:{musicVolume:.55,sfxVolume:.55}});
const bridge=createPresentationBridge({renderer,audio,actorVisualResolver:getArt,onError:e=>{errors.push(String(e));}});const errors=[];
const paths=[bg.path,byId.get('battle-player-00-male').path,...trace.enemyIds.map(id=>byId.get(id)?.path).filter(Boolean)];
const playerEffects=Object.entries(trace.player.ranks??{}).map(([id,tier])=>id+'-'+['I','II','III','IV'][tier-1]);renderer.preloadVisualEffects(playerEffects);
await renderer.preloadSceneAssets(paths);
window.__ready=true;document.querySelector('#start').onclick=async()=>{
 document.querySelector('#start').disabled=true;
 await audio.unlock();bridge.beginBattle(trace.stage%5?'general':'boss',{background:bg.path,snapshot:trace.batches[0].snapshot});
 const samples=[],readbacks=[];let prev=0,dtSum=0,start=performance.now(),prevWall=start,peakEffects=0,peakAlive=0;
 for(let i=0;i<trace.batches.length;i++){const row=trace.batches[i],time=row.snapshot.time;const wait=start+time*1000-performance.now();if(wait>0)await new Promise(r=>setTimeout(r,wait));await new Promise(r=>requestAnimationFrame(r));const t=performance.now(),dt=time-prev;
  bridge.consume(row.events,row.snapshot,{realDeltaSeconds:Math.max(0,dt)});const p=performance.now(),rs=renderer.getStats();let readback=0;
  if(i%8===0){const rb=performance.now();renderer.ctx.getImageData(0,0,1,1);readback=performance.now()-rb;readbacks.push(readback);}
  const alive=row.snapshot.actors.filter(a=>a.team==='enemy'&&a.alive!==false).length;
  peakEffects=Math.max(peakEffects,rs.activeEffects);peakAlive=Math.max(peakAlive,alive);samples.push({i,t:time,consumeMs:p-t,intervalMs:t-prevWall,readbackMs:readback,sprites:rs.spriteBackend.sprites,active:rs.activeEffects,alive,queue:rs.atlas.queuedPages+rs.atlas.queuedFrames});
  prev=time;prevWall=t;document.querySelector('#status').textContent='真權威資料回放：'+time.toFixed(2)+'秒 · 敵 '+alive+' · 效果 '+rs.activeEffects;
 }
 const elapsed=(performance.now()-start)/1000,status=bridge.getStatus(),heap=performance.memory?{used:performance.memory.usedJSHeapSize,total:performance.memory.totalJSHeapSize}:null;
 window.__report={variant,elapsed,gameSeconds:trace.time,stage:trace.stage,source:trace.source,configSHA:trace.configSHA,encounterSHA:trace.encounterSHA,playerSHA:trace.playerSHA,key:trace.key,seed:trace.seed,step:trace.step,authorityDigest:trace.digest,expectedEvents:trace.events,peakEffects,peakAlive,status,samples,readbacks,heap,errors,storage:[...Object.keys(localStorage),...Object.keys(sessionStorage)],resource:{network:performance.getEntriesByType('resource').filter(x=>/\\.(webp|wav|ogg)(\\?|$)/.test(x.name)).reduce((sum,x)=>sum+x.transferSize,0)}};
 bridge.pause();window.__cleanup=async()=>{bridge.dispose({destroyRenderer:true,destroyAudio:true});const started=performance.now();while(renderer.atlas.getStats().reservedDecodedBytes>0&&performance.now()-started<2000)await new Promise(r=>setTimeout(r,25));return {renderer:renderer.getStats(),audio:audio.getStatus()};};
 };
</script></html>`;
const mime={'.mjs':'text/javascript','.html':'text/html','.json':'application/json','.webp':'image/webp','.wav':'audio/wav','.ogg':'audio/ogg'};
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}if(u.pathname==='/trace'){res.setHeader('Content-Type','application/json');res.setHeader('Content-Encoding','gzip');fs.createReadStream(trace).pipe(res);return;}
 const b=u.pathname.startsWith('/before/'),dir=b?before:root,f=path.resolve(dir,'.'+(b?u.pathname.slice(7):u.pathname));
 if(!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(f)]??'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??'/tmp/wan-chromium/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--enable-precise-memory-info']});
let results=[];
try{
 for(const variant of (process.env.VARIANTS??'before,after').split(',')){
  const context=await browser.newContext({viewport:{width:850,height:750}}),page=await context.newPage();const errors=[],failed=[],canceled=[];let cleaning=false;page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>(cleaning&&r.failure()?.errorText==='net::ERR_ABORTED'?canceled:failed).push(r.url()+': '+r.failure()?.errorText));page.on('response',r=>{if(r.status()>=400)failed.push(r.url()+': '+r.status())});
  await page.goto(base+'/?variant='+variant);await page.waitForFunction(()=>window.__ready===true,{},{timeout:90000});await page.locator('#start').click();
  await page.waitForFunction(()=>window.__report,{},{timeout:240000});const r=await page.evaluate(()=>window.__report);
  await page.screenshot({path:path.join(out,variant+'-trace-final.png')});cleaning=true;r.cleanup=await page.evaluate(()=>window.__cleanup());
  r.pageErrors=errors;r.failedResources=failed;r.canceledDuringCleanup=canceled;r.reportType='true Chromium SwiftShader + real WebP/atlas/audio. Recorded candidate authority observation replay only; no independent authority/full UI/physical device or human audio validation.';
  results.push(r);fs.writeFileSync(path.join(out,variant+'.json'),JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({variant,elapsed:r.elapsed,peakEffects:r.peakEffects,peakAlive:r.peakAlive,events:r.status.stats,errors,failed:failed.length,atlas:r.status.renderer.atlas,draw:r.status.renderer.spriteBackend,merges:r.status.renderer.denseVisualMerges},null,2));await context.close();
 }
}finally{await browser.close();server.close();}
const percentile=(a,q)=>a.slice().sort((a,b)=>a-b)[Math.floor((a.length-1)*q)];
const summary=results.map(x=>({variant:x.variant,elapsed:x.elapsed,gameSeconds:x.gameSeconds,peakEffects:x.peakEffects,peakAlive:x.peakAlive,consumeP50Ms:percentile(x.samples.map(y=>y.consumeMs),.5),consumeP95Ms:percentile(x.samples.map(y=>y.consumeMs),.95),intervalP95Ms:percentile(x.samples.map(y=>y.intervalMs),.95),readbackP95Ms:percentile(x.readbacks,.95),status:x.status,heap:x.heap,errors:x.errors,pageErrors:x.pageErrors,failedResources:x.failedResources,canceledDuringCleanup:x.canceledDuringCleanup,cleanup:x.cleanup}));
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({traceSHA:crypto.createHash('sha256').update(fs.readFileSync(trace)).digest('hex'),chromium:browser.version(),summary},null,2)+'\n');console.log(summary.map(x=>({variant:x.variant,elapsed:x.elapsed,consumeP95Ms:x.consumeP95Ms,intervalP95Ms:x.intervalP95Ms,readbackP95Ms:x.readbackP95Ms})));if(summary.some(x=>x.errors.length||x.pageErrors.length||x.failedResources.length||x.status.renderer.legacyRendered||x.status.renderer.assetFailures||x.status.stats.errors))process.exitCode=1;
