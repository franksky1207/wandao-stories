// Actual source-local development center operations through public-facing UI.
// Read-only IndexedDB inspection asserts isolation; no forced results.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),directory=process.env.P4_EVIDENCE||'/tmp/p4-evidence';
fs.mkdirSync(directory,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const oldSource=filename=>execFileSync('git',['show','d0caa8df795bef7888e8c5334f0825ff3876e7cb:web/development-center/'+filename],{cwd:root,encoding:'utf8'});
const legacyHtml=process.env.P4_BASELINE==='1'?oldSource('index.html').replace('src="./app.mjs"','src="./p4-legacy-app.mjs"'):null;
const legacyApp=legacyHtml?oldSource('app.mjs'):null;
const server=http.createServer((req,res)=>{
 if(legacyHtml&&req.url==='/web/development-center/p4-legacy-home.html'){res.setHeader('Content-Type','text/html');return res.end(legacyHtml)}
 if(legacyApp&&req.url==='/web/development-center/p4-legacy-app.mjs'){res.setHeader('Content-Type','text/javascript');return res.end(legacyApp)}
 let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(file.endsWith('/development-center'))file+='/index.html';
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(file).size);fs.createReadStream(file).pipe(res)}catch{res.writeHead(404).end()}
});
const prefix='wandao.player.cdv.test.v1.session.',persist=prefix+'00000000-0000-4000-8000-000000000001';
const views=[['desktop1280',1280,900,false],['desktop1440',1440,900,false],['portrait',390,844,true],['landscape',844,390,true],['narrow',320,720,true],['short',1024,360,false]];
const summary={browser:null,cases:[]},save=()=>fs.writeFileSync(path.join(directory,'results.json'),JSON.stringify(summary,null,2));
(async()=>{
 const {categories,catalogueGroups,scenarios}=await import('../../web/development-center/scenarios.mjs');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/web/development-center/index.html';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});summary.browser=browser.version();
 try{for(const [view,width,height,touch] of views){
  if(process.env.P4_VIEW&&!process.env.P4_VIEW.split(',').includes(view))continue;
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await context.newPage(),report={view,width,height,checks:[],errors:[],http:[]};summary.cases.push(report);
  page.on('pageerror',e=>{console.error(view,'PAGE',e.message);report.errors.push(e.message)});
  page.on('response',r=>{if(r.status()>=400&&!/release-info\.json|favicon.ico/.test(r.url()))report.http.push([r.status(),r.url()])});
  const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats?.()),names=()=>page.evaluate(async()=> (await indexedDB.databases()).map(d=>d.name));
  const read=async name=>page.evaluate(name=>new Promise((resolve,reject)=>{
    const req=indexedDB.open(name);req.onupgradeneeded=()=>req.transaction.abort();req.onerror=()=>reject(req.error||Error('missing'));
    req.onsuccess=()=>{const db=req.result,tx=db.transaction('snapshot','readonly'),r=tx.objectStore('snapshot').get('single');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close()}
  }),name);
  const scratch=async()=>{const n=(await names()).filter(x=>x.startsWith(prefix)&&x!==persist);return n.length===1?n[0]:null};
  const state=async n=>(await read(n)).current.body.state;
  const until=async(fn,msg,ms=45000)=>{let t=Date.now();while(Date.now()-t<ms){if(await fn())return;await page.waitForTimeout(120)}throw Error(msg+' '+JSON.stringify(await stats()))};
  const shot=async label=>{await page.screenshot({path:path.join(directory,view+'-'+label+'.png')})};
  const note=(label,extra={})=>{report.checks.push({label,...extra});console.log(view,label);save()};
  const geom=()=>page.evaluate(()=>{const f=document.querySelector('.immersive-frame'),d=document.documentElement,r=f?.getBoundingClientRect();return {frames:document.querySelectorAll('.immersive-frame').length,viewport:[innerWidth,innerHeight],doc:[d.scrollWidth,d.scrollHeight],scroll:[scrollX,scrollY],frame:r&&[r.x,r.y,r.width,r.height],visibleCanvases:[...document.querySelectorAll('canvas')].filter(c=>c.getClientRects().length).length}});
  const geometry=async label=>{const g=await geom();assert.equal(g.frames,1,JSON.stringify(g));assert.deepEqual(g.frame,[0,0,...g.viewport]);assert(g.doc[0]<=g.viewport[0]+1&&g.doc[1]<=g.viewport[1]+1&&g.scroll.every(v=>v===0),JSON.stringify(g));note(label,g)};
  const openTools=async()=>{const planner=page.locator('.imm-dialog[data-panel=study-plan]');if(await planner.isVisible())await planner.getByRole('button',{name:'關閉',exact:true}).click();await page.locator('[data-test-tools]').click();await page.locator('.imm-dialog[data-panel=test-tools]').waitFor({state:'visible'})};
  const setAudio=async()=>{await page.getByRole('button',{name:'音量',exact:true}).click();await page.getByLabel('音樂音量').fill('27');await page.getByRole('button',{name:'關閉',exact:true}).click()};
  const plannerReady=async()=>{const s=await stats();return s?.ready&&s.screen==='scene'&&!s.frame.transition&&s.frame.panel==='study-plan'&&await page.locator('.study-planner').isVisible()};
  const beginPlan=async count=>{await page.getByRole('button',{name:'依能力研習',exact:true}).click();await page.locator('.study-planner-option').filter({hasText:'數學學院'}).getByRole('button',{name:'加入 1 次'}).click();const input=page.getByLabel('數學學院 研習次數');await input.fill(String(count));await input.press('Tab');await page.getByRole('button',{name:'確認並開始研習（'+count+' 次）',exact:true}).click()};
  const goto=async route=>{await page.evaluate(id=>location.hash=id,route);await until(async()=>page.evaluate(id=>window.WandaoDevelopmentCenter?.getView()===id,route),'route '+route)};
  try{
   if(legacyHtml){
    await page.goto(url.replace('index.html','p4-legacy-home.html'),{waitUntil:'domcontentloaded'});await page.locator('.module-card').first().waitFor();
    const baseline=await page.evaluate(()=>({docHeight:document.documentElement.scrollHeight,firstTop:document.querySelector('.module-card').getBoundingClientRect().top,visibleCards:[...document.querySelectorAll('.module-card')].filter(e=>e.getBoundingClientRect().bottom<=innerHeight).length}));
    await shot('before-home');note('matched old homepage baseline',baseline);
   }
   await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('.p4-card').first().waitFor();
   assert.equal(await page.locator('.p4-category').count(),categories.length);assert.equal(await page.locator('.p4-feature').count(),catalogueGroups.length);assert.equal(await page.locator('.p4-card').count(),scenarios.length);
   assert((await page.locator('.p4-card').allTextContents()).every(x=>!/整合遊戲試玩|進階開局|AB-0/.test(x)));
   assert.equal((await geom()).doc[0],width);await shot('home');note('catalogue home',{directRoutes:scenarios.length,sections:categories.length,featureGroups:catalogueGroups.length,...await page.evaluate(()=>({docHeight:document.documentElement.scrollHeight,firstTop:document.querySelector('.p4-card').getBoundingClientRect().top,visibleCards:[...document.querySelectorAll('.p4-card')].filter(e=>e.getBoundingClientRect().bottom<=innerHeight).length}))});
   await page.locator('a[href="#study"]').click();await until(plannerReady,'legitimate study planner');
   const initial=await scratch();assert(initial);assert(!(await names()).includes('wandao.player.formal.v1'));
   const init=await state(initial);assert.equal(init.location.sceneId,'bg-01-02');assert.equal(init.quotas.study.points,20);await geometry('study shared frame');await shot('study');
   await beginPlan(2);
   await until(async()=>Boolean((await state(initial)).activity),'durably locked study');
   const locked=await state(initial);assert.equal(locked.quotas.study.points,18);await page.getByRole('button',{name:'音量',exact:true}).waitFor({state:'visible'});await setAudio();
   await openTools();await page.locator('[data-test-reset]').click();
   await until(async()=>{const n=await scratch();return n&&n!==initial&&await plannerReady()},'full reset during actual locked batch');
   const next=await scratch(),fresh=await state(next);assert.equal(fresh.quotas.study.points,20);assert.equal(fresh.abilities['推理'],0);assert.equal(fresh.activity,null);assert(!(await names()).includes(initial));assert.equal(JSON.parse(await page.evaluate(()=>localStorage.getItem('wandao.development-center.audio.v1'))).music,27);
   await geometry('reset state and one frame');note('locked batch reset',{old:initial,new:next,discarded:locked.activity.id,remaining:fresh.quotas.study.points});
   await openTools();await shot('tools');await page.getByLabel('研習初始額度').fill('5');await page.getByLabel('研習下一點恢復秒數').fill('1');await page.getByLabel('十項初始能力').fill('120');
   await page.locator('[data-test-apply]').click();
   await until(async()=>{const n=await scratch();return n&&n!==next&&await plannerReady()},'settings applied');
   const configured=await scratch(),configuredState=await state(configured);assert.equal(configuredState.abilities['推理'],120);assert(configuredState.quotas.study.points>=5&&configuredState.quotas.study.points<=6);
   await until(async()=>(await state(configured)).quotas.study.points===6,'actual next recovery committed',15000);const recovered=await state(configured);assert(recovered.quotas.study.remainingMs>590000);await note('legal reconfigured and actual recovery',{before:configuredState.quotas.study,after:recovered.quotas.study});
   await page.reload({waitUntil:'domcontentloaded'});await until(async()=>{return await plannerReady()&&!(await names()).includes(configured)},'reload clean fresh session');
   const reloaded=await scratch();assert(reloaded&&reloaded!==configured);assert.equal((await state(reloaded)).abilities['推理'],120);assert((await state(reloaded)).quotas.study.points>=5&&(await state(reloaded)).quotas.study.points<=6);assert.equal((await state(reloaded)).activity,null);note('ordinary reload restores selected initial options only',{dbs:await names()});
   await goto('save-recovery');await until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'},'persistent save scenario');
   assert((await names()).includes(persist));assert(!(await names()).includes(reloaded));await geometry('persistent save map');await shot('save');
   // Change legal exploration pose via direct Canvas interaction, then reload.
   const p0=(await state(persist)).location;
   const target=await page.evaluate(async()=>{const s=window.WandaoDevelopmentCenter.getExtensionStats().map,{Movement}=await import('/src/main-city/movement.mjs'),{getWorldMap}=await import('/src/exploration/world.mjs'),m=new Movement(getWorldMap(s.mapId)),p=s.position,c=s.camera;for(const [dx,dy] of [[0,-65],[65,0],[-65,0],[0,65]]){const q={x:p.x+dx,y:p.y+dy},x=(q.x-c.x)*c.scale,y=(q.y-c.y)*c.scale;if(m.isLegal(q.x,q.y)&&m._clear(p,q)&&document.elementFromPoint(x,y)?.matches('canvas.city-canvas'))return {x,y};}return null});
   assert(target);await page.mouse.click(target.x,target.y);await until(async()=>Math.hypot((await state(persist)).location.x-p0.x,(await state(persist)).location.y-p0.y)>10,'persist actual map movement');
   const saved=await state(persist);await page.reload({waitUntil:'domcontentloaded'});await until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'},'persistent reload');assert.deepEqual((await state(persist)).location,saved.location);note('dedicated save reload kept position',{before:p0,after:saved.location,dbs:await names()});
   await goto('home');await until(async()=>await page.locator('.immersive-frame').count()===0,'no frame on home');assert.deepEqual((await names()).filter(x=>x.startsWith(prefix)),[persist]);assert(!(await names()).includes('wandao.player.formal.v1'));note('home after teardown');
   if(process.env.P4_DEEP==='1'){
    // Switch during a slow, real asset request; stale constructor cannot
    // activate the abandoned view or keep its database.
    let requests=0;await page.route('**/assets/study/male/**',async route=>{requests++;await new Promise(r=>setTimeout(r,1200));try{await route.continue()}catch{}});
    await goto('study');await until(plannerReady,'study planner ready');await beginPlan(1);await until(()=>requests>0,'study asset delayed');await goto('exploration');
    await until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'},'new scene after old in-flight resource');
    await page.unroute('**/assets/study/male/**');assert.equal(await page.locator('.immersive-frame').count(),1);assert.equal((await page.evaluate(()=>window.WandaoDevelopmentCenter.getAudioRuntime())).owners.includes('study-workshop'),false);note('delayed real asset abandoned',{requests,dbs:await names()});
    let hanging=0;await page.route('**/assets/study/male/**',async route=>{hanging++;await new Promise(r=>setTimeout(r,1800));try{await route.continue()}catch{}});
    await goto('study');await until(plannerReady,'study planner ready');await beginPlan(1);await until(async()=>hanging>0&&await page.locator('[data-test-tools]').isVisible(),'pending study transition reset control');
    const loadingDb=await scratch();assert(loadingDb);
    await openTools();await page.locator('[data-test-reset]').click();
    await until(async()=>{const n=await scratch();return n&&n!==loadingDb&&await plannerReady()},'reset during real pending load');
    assert(!(await names()).includes(loadingDb));assert.equal(await page.locator('.immersive-frame').count(),1);
    await page.unroute('**/assets/study/male/**');note('pending load reset via actual test control',{hanging,dbs:await names()});

   }
   assert.equal(report.errors.length,0,JSON.stringify(report.errors));assert.equal(report.http.length,0,JSON.stringify(report.http));report.success=true;
  }catch(e){report.error=e.stack;console.error(view,e.message);try{await shot('failure')}catch{}if(process.env.P4_FAIL_FAST)throw e}
  finally{await context.close();save()}
 }}finally{await browser.close();server.close();save()}
 if(summary.cases.some(x=>!x.success))process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
