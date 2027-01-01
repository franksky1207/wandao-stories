// P5 precise recovery/routing UI regression. The first pair uses real elapsed
// time through the original IndexedDB authority; the long-duration case uses
// only the existing service's injectable matching clocks in an engineering
// fixture, never writes a quota result directly or exposes it publicly.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const root=path.resolve(__dirname,'../..'),dir=process.env.P5_QUOTA_EVIDENCE||'/tmp/p5-quota';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const result={browser:null,cases:[]},save=()=>fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(result,null,2));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/tests/immersive/p2-fixture.html';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});result.browser=browser.version();
try{for(const [name,w,h,touch,edge,virtual] of [['portrait-zero',390,844,true,'zero',false],['desktop-full',1280,900,false,'full',false],['landscape-repeat',844,390,true,'zero',true]]){
 const context=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await context.newPage(),report={name,w,h,checks:[],errors:[],http:[]};result.cases.push(report);
 page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico/.test(r.url()))report.http.push([r.status(),r.url()])});
 const state=()=>page.evaluate(()=>window.p2?.state()?.state),stats=()=>page.evaluate(()=>window.p2?.stats());
 const until=async(fn,label,ms=30000)=>{let t=Date.now();while(Date.now()-t<ms){if(await fn())return;await page.waitForTimeout(100)}throw Error(label+' '+JSON.stringify(await stats()))};
 const meter=kind=>page.locator('.imm-meters [data-quota-kind='+kind+']'),count=kind=>meter(kind).locator('.quota-countdown'),value=kind=>meter(kind).locator('.quota-number').textContent();
 const dims=()=>page.locator('.imm-meters').evaluate(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]});
 const text=()=>count('story').textContent(),shot=label=>page.screenshot({path:path.join(dir,name+'-'+label+'.png')});
 const geometry=()=>page.evaluate(()=>({v:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],scroll:[scrollX,scrollY],immersive:document.querySelectorAll('.immersive-frame').length,canvases:[...document.querySelectorAll('canvas')].filter(c=>c.getClientRects().length).length}));
 const assertTime=async()=>{const q=(await state()).quotas.story,parts=(await text()).split(':').map(Number);assert(q.remainingMs>0&&q.remainingMs<=600000);assert(Math.abs(parts[0]*60+parts[1]-Math.ceil(q.remainingMs/1000))<=10,'display within actual elapsed interval');};
 const note=async(label,extra={})=>{const g=await geometry();assert(g.doc.every((n,i)=>n<=g.v[i]+1)&&g.scroll.every(n=>n===0)&&g.immersive===1&&g.canvases<=1);report.checks.push({label,state:(await state()).quotas,display:{story:await value('story'),study:await value('study'),countdown:await text(),storyVisible:await count('story').isVisible(),studyVisible:await count('study').isVisible()},geometry:g,...extra});console.log(name,label);save()};
 try{await page.goto(url+'?edge='+edge+(virtual?'&virtual=1':''),{waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'fixture ready');const before=await state(),expected=edge==='full'?99:0;assert.equal(before.quotas.story.points,expected);assert.equal(before.quotas.study.points,100);assert(await count('story').isVisible());assert(!(await count('study').isVisible()));const prior=await dims();await shot('before');await note('initial');
 // Countdown keeps updating during a real panel visit, with map movement
 // suspended, and is not reset by closing or changing viewport orientation.
 const first=await text(),old=(await stats()).map.position;await page.locator('[data-imm-shortcut=role]').click();await page.waitForTimeout(1300);assert.deepEqual((await stats()).map.position,old);await page.locator('.imm-dialog-head').getByRole('button',{name:'關閉'}).click();const second=await text();assert(second<first,'countdown should decrease while panel open');await page.setViewportSize({width:h,height:w});await page.waitForTimeout(200);assert.match(await text(),/^\d{2}:\d{2}$/);await note('rotated-panel-return',{first,second});await shot('rotated');await page.setViewportSize({width:w,height:h});await page.waitForTimeout(100);assert.deepEqual(await dims(),prior,'rotation return must restore stable geometry');
 if(!virtual){await until(async()=> (await state()).quotas.story.points===expected+1,'real due boundary');assert.equal(await value('story'),(expected+1)+'/100');assert.deepEqual(await dims(),prior,'quota recovery must not change HUD geometry');assert.equal(await count('story').isVisible(),expected!==99);await note('recovered-real-time',{before:prior,after:await dims()});await shot('recovered');}
 else{
  // The actual authority processes several exact ten-minute intervals, no
  // forced point grant. Start with remainingMs as it really is now.
  const now=await state(),advance=now.quotas.story.remainingMs+1200000;await page.evaluate(ms=>window.p2.advance(ms),advance);await until(async()=> (await state()).quotas.story.points===3,'three continuous recoveries');assert.equal(await value('story'),'3/100');await assertTime();assert.equal((await state()).quotas.study.points,100);await page.evaluate(()=>window.p2.advance(0));assert.equal((await state()).quotas.story.points,3);await note('continuous-recovery',{advance});
  // Try real two-tab visibility first; the browser may keep headless pages
  // visible. In that case explicitly label deterministic visibility simulation.
  const tab=await context.newPage();await tab.goto('about:blank');await tab.bringToFront();await page.waitForTimeout(150);const actualHidden=await page.evaluate(()=>document.hidden);report.actualTabHidden=actualHidden;
  if(actualHidden){await page.bringToFront();await page.waitForTimeout(150);assert(!(await page.evaluate(()=>document.hidden)));await note('real-tab-switch');}
  await tab.close();
  // Real repository and advanceTime with controlled hidden event and matching
  // wall/monotonic clocks. This is a Chromium browser visibility simulation,
  // not evidence of physical phone lock or real background behavior.
  const h0=await state();await page.evaluate(ms=>window.p2.simulateBackground(ms),h0.quotas.story.remainingMs+600000);await until(async()=> (await state()).quotas.story.points===5,'offline recovery settled');assert.equal(await value('story'),'5/100');assert.equal((await state()).quotas.study.points,100);await assertTime();await note('background-authoritative',{visibilitySimulation:true,before:h0.quotas});await shot('background-recovered');
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;save();
 }catch(e){report.error=e.stack;console.error(name,e.message);await shot('failed').catch(()=>{});save();}finally{await page.evaluate(()=>window.p2?.dispose()).catch(()=>{});await context.close()}
}}finally{await browser.close();server.close();save()}if(result.cases.some(c=>!c.success))process.exitCode=1;})().catch(e=>{console.error(e);server.close();process.exitCode=1});
