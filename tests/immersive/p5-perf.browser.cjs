// P5 matched P234/P5 steady-state and resource lifecycle check. Run alone,
// never in parallel with other Chromium tests; this is not a phone benchmark.
// Baseline directory extracted from git archive <P234 SHA> src web tests;
// immutable assets/world files are served from the same final checkout.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),baseline=process.env.P5_BASELINE;
const out=process.env.P5_PERF_EVIDENCE||'/tmp/p5-perf';
if(!baseline||!fs.existsSync(path.join(baseline,'src/immersive/frame.mjs')))throw Error('P5_BASELINE must be extracted P234 source');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  const u=new URL(req.url,'http://local'),match=decodeURIComponent(u.pathname).match(/^\/(base|final)\/(.*)$/);
  if(!match)return res.writeHead(404).end();const [,mode,rel]=match;
  const useBaseline=mode==='base'&&/^(src|web|tests)\//.test(rel),r=useBaseline?baseline:root,f=path.resolve(r,rel);
  if(!f.startsWith(r+path.sep))return res.writeHead(403).end();
  // Identical real test-fixture initial state in both variants; only choose
  // legal full or running quotas. Nothing mutates awards while sampling.
  if(rel==='tests/immersive/p2-fixture.html'){let h=fs.readFileSync(f,'utf8');h=h.replace('remainingMs:185000','remainingMs:300000').replace('remainingMs:12000','remainingMs:300000');
   if(u.searchParams.get('quota')==='full')h=h.replace('points:88,remainingMs:300000','points:100,remainingMs:600000').replace('points:99,remainingMs:300000','points:100,remainingMs:600000');
   res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end(h);}
  const size=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
  if(range){const a=+range[1],b=range[2]?Math.min(+range[2],size-1):size-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+size,'Content-Length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(res)}
  res.setHeader('Content-Length',size);fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404).end()}
});
const report={browser:null,baseline:'3466195a0ac990492572d4b542056c7f34c4f144',method:'serial fresh browser contexts, same academy-02 entrance, camera, viewport, asset source and real quota snapshot; 1.4s settle then 4s rAF',cases:[],lifecycle:[]};
function save(){fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2))}
const screen=async(page,type)=>page.waitForFunction(t=>{const s=window.p2?.stats();return s?.ready&&s.screen===t&&!s.pending&&!s.frame?.transition},type,{timeout:60000});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();
 const views=[['desktop1280',1280,900,false],['portrait',390,844,true],['landscape',844,390,true]];
 async function launch(name,w,h,touch,mode,quota){const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico/.test(r.url()))errors.push(r.status()+' '+r.url())});
  const start=Date.now();await page.goto(url+'/'+mode+'/tests/immersive/p2-fixture.html?quota='+quota,{waitUntil:'domcontentloaded'});await screen(page,'map');const bootMs=Date.now()-start;await page.waitForTimeout(1400);return {ctx,page,bootMs,errors};}
 async function sample(name,w,h,touch,mode,quota,run){
  const {ctx,page,bootMs,errors}=await launch(name,w,h,touch,mode,quota);
  try{const result=await page.evaluate(async()=>{
    const hud=document.querySelector('.imm-meters'),canvas=document.querySelector('canvas.city-canvas'),geom=()=>{const r=hud.getBoundingClientRect();return [r.width,r.height]};
    const rectBefore=geom(),gaps=[],before=window.p2.state().state.quotas,mutations={attribute:0,childList:0,characterData:0};const observer=new MutationObserver(entries=>{for(const entry of entries)mutations[entry.type==='attributes'?'attribute':entry.type]++});
    observer.observe(hud,{subtree:true,childList:true,characterData:true,attributes:true});const start=performance.now();let last;
    await new Promise(resolve=>{const fn=ts=>{if(last!==undefined)gaps.push(ts-last);last=ts;if(ts-start>=4000)resolve();else requestAnimationFrame(fn)};requestAnimationFrame(fn)});
    observer.disconnect();gaps.sort((a,b)=>a-b);const m=window.p2.stats().map,entries=performance.getEntriesByType('resource'),rectAfter=geom();
    return {samples:gaps.length,p50:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.min(gaps.length-1,Math.floor(gaps.length*.95))],longFrames:gaps.filter(x=>x>50).length,canvas:[canvas.width,canvas.height],css:[canvas.clientWidth,canvas.clientHeight],cameraScale:m.camera.scale,mapResources:m.resources,requests:entries.length,transferBytes:entries.reduce((n,e)=>n+e.transferSize,0),decodedBodyBytes:entries.reduce((n,e)=>n+e.decodedBodySize,0),audio:window.p2.audio(),before,after:window.p2.state().state.quotas,rectBefore,rectAfter,mutations,canvasCount:document.querySelectorAll('canvas.city-canvas').length};
   });assert.equal(result.canvasCount,1);assert.deepEqual(result.rectBefore,result.rectAfter);assert.equal(result.before.story.points,quota==='full'?100:88);assert.equal(result.before.study.points,quota==='full'?100:99);assert.deepEqual(errors,[]);
   report.cases.push({name,mode,quota,run,bootMs,...result,errors});console.log(name,mode,quota,run,result.p50,result.p95,result.longFrames,result.mutations);save();await page.evaluate(()=>window.p2.dispose());
  }finally{await ctx.close()}
 }
 try{
  // Alternating order across paired repeats avoids always warming one variant.
  for(const view of views){for(const run of [1,2])for(const mode of run===1?['base','final']:['final','base'])await sample(...view,mode,'running',run)}
  // Full quotas vs running countdown in final UI; no extra authority or award.
  for(const view of views.slice(0,2))await sample(...view,'final','full',1);
  const {ctx,page,errors}=await launch('portrait',390,844,true,'final','running');
  try{
   const record=async(label)=>{const r=await page.evaluate(()=>({stats:window.p2.stats(),audio:window.p2.audio(),dbs:[] ,canvases:[...document.querySelectorAll('canvas')].map(c=>({className:String(c.className),visible:!!c.getClientRects().length})),quota:window.p2.state()?.state?.quotas??null}));report.lifecycle.push({label,...r});save();return r};
   await record('initial');const btn=t=>page.getByRole('button',{name:t,exact:true});
   for(let i=1;i<=2;i++){
    await page.locator('[data-imm-shortcut=menu]').click();await btn('前往研習').click();await screen(page,'scene');await btn('開始研習').click();await screen(page,'activity');
    await page.waitForFunction(()=>window.p2.stats().activityView&&!window.p2.stats().activityView.loading,undefined,{timeout:60000});
    await page.getByLabel('研習次數').selectOption('1');await btn('開始研習').click();await page.waitForFunction(()=>!!window.p2.state()?.state.activity);await page.waitForFunction(()=>!window.p2.state()?.state.activity,undefined,{timeout:20000});await record('study-settled-'+i);
    await btn('返回探索').click();await screen(page,'scene');await btn('返回原探索位置').click();await screen(page,'map');await page.waitForTimeout(600);await record('returned-'+i);
   }
   await page.evaluate(()=>window.p2.dispose());await page.waitForTimeout(300);const final=await page.evaluate(async()=>({audio:window.p2.audio(),dbs:(await indexedDB.databases()).map(x=>x.name),frames:document.querySelectorAll('.immersive-frame').length,canvases:document.querySelectorAll('canvas').length}));report.lifecycle.push({label:'disposed',...final});assert.equal(final.frames,0);assert.equal(final.canvases,0);assert.equal(final.dbs.length,0);assert.deepEqual(errors,[]);save();
  }finally{await ctx.close()}
 }finally{await browser.close();server.close()}
})().catch(e=>{report.error=e.stack;save();console.error(e);server.close();process.exitCode=1});
