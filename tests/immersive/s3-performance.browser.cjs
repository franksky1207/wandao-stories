// S3 paired source-local comparison against the P5 published-era code. Run
// alone with the identical official assets. Browser software rendering and
// viewport simulation are not an actual smartphone/Safari benchmark.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),baseRoot=process.env.S3_BASELINE,out=process.env.S3_PERF_EVIDENCE||'/tmp/s3-perf';
if(!baseRoot||!fs.existsSync(path.join(baseRoot,'src/immersive/frame.mjs')))throw Error('S3_BASELINE must point to the pre-S1/P5 source checkout');
fs.mkdirSync(out,{recursive:true});const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{
 const u=new URL(req.url,'http://local'),m=decodeURIComponent(u.pathname).match(/^\/(base|final)\/(.*)$/);if(!m)return res.writeHead(404).end();const [,mode,rel]=m,dir=mode==='base'&&/^(src|web|tests)\//.test(rel)?baseRoot:root,f=path.resolve(dir,rel);
 if(!f.startsWith(dir+path.sep))return res.writeHead(403).end();
 if(rel==='tests/immersive/p2-fixture.html'){const h=fs.readFileSync(f,'utf8').replace('remainingMs:185000','remainingMs:300000').replace('remainingMs:12000','remainingMs:300000');res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(h)}
 const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
 const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const a=+range[1],b=range[2]?Math.min(+range[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(res)}
 res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404).end()}});
const report={browser:null,baseline:process.env.S3_BASELINE_SHA||'unspecified',method:'serial fresh contexts, same academy-02 entrance/world, 1.4s settle then 4s rAF idle and same long route moving 4s; same legal running quotas; movement via actual map door selection; local source baseline and final share exact assets',cases:[]};
const save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
const views=[['desktop1280',1280,900,false],['desktop1440',1440,900,false],['portrait',390,844,true],['landscape',844,390,true],['narrow',320,720,true],['short',1024,360,false]];
async function sample(page,ms){return page.evaluate(async ms=>{
 const r=e=>{const b=e?.getBoundingClientRect();return b?[b.x,b.y,b.width,b.height]:null};
 const scene=document.querySelector('canvas.city-canvas'),meters=document.querySelector('.imm-meters'),track=document.querySelector('.imm-track'),rail=document.querySelector('.imm-navigation-rail')??track,temporary=document.querySelector('.imm-temporary'),before=window.p2.stats(),start=performance.now(),gaps=[],mutations={attribute:0,childList:0,characterData:0};
 const obs=new MutationObserver(events=>{for(const e of events)mutations[e.type==='attributes'?'attribute':e.type]++});
 if(meters)obs.observe(meters,{subtree:true,attributes:true,childList:true,characterData:true});if(rail)obs.observe(rail,{subtree:true,attributes:true,childList:true,characterData:true});
 const meterBefore=r(meters);let last;await new Promise(done=>{const fn=ts=>{if(last!==undefined)gaps.push(ts-last);last=ts;if(ts-start>=ms)done();else requestAnimationFrame(fn)};requestAnimationFrame(fn)});
 obs.disconnect();gaps.sort((a,b)=>a-b);const after=window.p2.stats();
 return {samples:gaps.length,p50:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.min(gaps.length-1,Math.floor(gaps.length*.95))],longFrames:gaps.filter(x=>x>50).length,positionBefore:before.map.position,positionAfter:after.map.position,pathBefore:before.map.path.length,pathAfter:after.map.path.length,canvas:[scene.width,scene.height],css:[scene.clientWidth,scene.clientHeight],cameraScale:after.map.camera.scale,mapResources:after.map.resources,audio:window.p2.audio(),meterBefore,meterAfter:r(meters),track:r(track),actionRail:r(rail),temporary:r(temporary),temporaryVisible:!!temporary&&!temporary.hidden&&temporary.getClientRects().length>0,actionRows:rail?.querySelectorAll('.explore-action-row').length??0,mutations,canvasVisible:[...document.querySelectorAll('canvas')].filter(e=>e.getClientRects().length).length,overflow:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight],formalQuotas:window.p2.state().state.quotas};
 },ms)}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();const origin='http://127.0.0.1:'+server.address().port;
try{for(const [idx,[name,w,h,touch]] of views.entries()){
 if(process.env.S3_VIEW&&process.env.S3_VIEW!==name)continue;
 for(const variant of (idx%2?['final','base']:['base','final'])[process.env.S3_REVERSE?'reverse':'slice']()){
 const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');const mem=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m=>['JSHeapUsedSize','JSHeapTotalSize','Nodes','JSEventListeners','Documents','LayoutObjects'].includes(m.name)).map(m=>[m.name,m.value]));
 const test={name,variant,viewport:[w,h],errors};report.cases.push(test);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))errors.push(r.status()+' '+r.url())});
 try{
 await page.addInitScript(()=>{performance.setResourceTimingBufferSize(3000);let made=0;const WorkerNative=window.Worker;window.Worker=class extends WorkerNative{constructor(...args){super(...args);made++}};window.perfWorkerStarts=()=>made});
 const start=Date.now();await page.goto(origin+'/'+variant+'/tests/immersive/p2-fixture.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const s=window.p2?.stats();return s?.ready&&s.screen==='map'&&!s.pending&&!s.frame?.transition},undefined,{timeout:60000});
 test.bootMs=Date.now()-start;await page.waitForTimeout(1400);
 test.idle=await sample(page,4000);test.idle.cdpMetrics=await mem();assert.equal(test.idle.canvasVisible,1);assert.deepEqual(test.idle.meterBefore,test.idle.meterAfter);assert.equal(test.idle.formalQuotas.story.points,88);assert.equal(test.idle.formalQuotas.study.points,99);
 test.initialNetwork=await page.evaluate(()=>{const rs=performance.getEntriesByType('resource');return {requests:rs.length,transferBytes:rs.reduce((n,r)=>n+r.transferSize,0),bodyBytes:rs.reduce((n,r)=>n+r.decodedBodySize,0),pano:rs.filter(r=>/-pano\.webp/.test(r.name)).map(r=>r.name),studyFrames:rs.filter(r=>/assets\/study\/\w+\//.test(r.name)).length,workers:perfWorkerStarts(),images:rs.filter(r=>/\.webp/.test(r.name)).length}});assert.deepEqual(test.initialNetwork.pano,[]);assert.equal(test.initialNetwork.studyFrames,0);assert.equal(test.initialNetwork.workers,0);
 await page.locator('[data-imm-shortcut=map]').click();await page.locator('.city-map-legend [data-door-id="academy-02-01"]').click();
 await page.waitForFunction(()=>{const m=window.p2.stats().map;return m?.moving&&m.path.length>0},undefined,{timeout:45000});
 test.moving=await sample(page,4000);test.moving.cdpMetrics=await mem();assert.equal(test.moving.canvasVisible,1);assert.ok(Math.hypot(test.moving.positionAfter.x-test.moving.positionBefore.x,test.moving.positionAfter.y-test.moving.positionBefore.y)>100);assert.ok(test.moving.overflow.every(n=>n<=1));assert.deepEqual(errors,[]);
 test.disposed=await page.evaluate(async()=>{await p2.dispose();return {audio:p2.audio(),frames:document.querySelectorAll('.immersive-frame').length,canvas:document.querySelectorAll('canvas').length,dbs:(await indexedDB.databases()).length}});assert.equal(test.disposed.frames,0);assert.equal(test.disposed.canvas,0);assert.equal(test.disposed.dbs,0);assert.equal(test.disposed.audio.activeOwners,0);test.disposed.cdpMetrics=await mem();
 test.pass=true;console.log(name,variant,'idle',test.idle.p50,test.idle.p95,'moving',test.moving.p50,test.moving.p95,'transfer',test.initialNetwork.transferBytes);save();
 }catch(e){test.error=e.stack;save();throw e}finally{await ctx.close()}
 }
}}finally{await browser.close();server.close()}
})().catch(e=>{report.error=e.stack;save();console.error(e);server.close();process.exitCode=1});
