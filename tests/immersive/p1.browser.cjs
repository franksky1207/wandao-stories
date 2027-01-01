// Source-local Chromium, actual UI commands; no synthetic success or state writes
// after the explicitly isolated CDV initial scenario is constructed.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),directory=process.env.P1_EVIDENCE||'/tmp/p1-evidence';
fs.mkdirSync(directory,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const summary={browser:null,cases:[],baseline:[]};const save=()=>fs.writeFileSync(path.join(directory,'results.json'),JSON.stringify(summary,null,2));
const scenarios=[['desktop1280',1280,900,false],['desktop1440',1440,900,false],['portrait',390,844,true],['landscape',844,390,true],['narrow',320,720,true],['short',1024,360,false]];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/tests/immersive/fixture.html';
 console.log("server",url);const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});summary.browser=browser.version();console.log("browser",summary.browser);
 const view=process.env.P1_VIEW;
 try{for(const [name,w,h,touch] of scenarios){
  if(view&&name!==view)continue;
  const context=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await context.newPage(),report={name,w,h,touch,errors:[],http:[],checks:[]};summary.cases.push(report);
  page.on('pageerror',e=>{report.errors.push(e.message);console.error('PAGE',e.message)});
  page.on('response',r=>{if(r.status()>=400&&!/favicon.ico/.test(r.url()))report.http.push([r.status(),r.url()])});
  const stat=()=>page.evaluate(()=>window.p1?.stats()),snap=()=>page.evaluate(()=>window.p1?.state()),state=async()=>(await snap()).state,
   audio=()=>page.evaluate(()=>window.p1.audio()),btn=n=>page.getByRole('button',{name:n,exact:true}),shortcut=id=>page.locator('[data-imm-shortcut="'+id+'"]');
  const until=async(fn,msg,ms=50000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await page.waitForTimeout(100)}throw Error(msg+' '+JSON.stringify(await stat()))};
  const screen=kind=>until(async()=>{const s=await stat();return s?.ready&&s.screen===kind&&!s.pending&&!s.frame?.transition},'screen '+kind);
  const shot=async label=>{await page.screenshot({path:path.join(directory,name+'-'+label+'.png')});};
  const geometry=()=>page.evaluate(()=>{const f=document.querySelector('.immersive-frame'),d=document.documentElement,b=document.body,r=f?.getBoundingClientRect(),visible=[...document.querySelectorAll('canvas')].filter(c=>c.getClientRects().length&&getComputedStyle(c).visibility!=='hidden');return {viewport:[innerWidth,innerHeight],doc:[d.scrollWidth,d.scrollHeight],body:[b.scrollWidth,b.scrollHeight],scroll:[scrollX,scrollY],frame:r?[r.x,r.y,r.width,r.height]:null,mapCanvases:document.querySelectorAll('canvas.city-canvas').length,visible:visible.map(c=>c.className)}});
  const verifyGeom=async(label)=>{const g=await geometry();assert(g.frame&&g.frame[0]===0&&g.frame[1]===0&&g.frame[2]===g.viewport[0]&&g.frame[3]===g.viewport[1],JSON.stringify(g));assert(g.doc[0]<=g.viewport[0]+1&&g.doc[1]<=g.viewport[1]+1&&g.scroll.every(v=>v===0),JSON.stringify(g));assert.equal(g.mapCanvases,1);assert(g.visible.length<=1,JSON.stringify(g));report.checks.push({label,geometry:g});};
  const note=async(label,extra={})=>{report.checks.push({label,...extra});console.log(name,label);save()};
  try{
   // Matched legacy baseline: same functional mount, same legal test scenario.
   if(!process.env.P1_SKIP_BASELINE){await page.goto(url+'?legacy=1',{waitUntil:'domcontentloaded'});await screen('map');await page.waitForTimeout(600);await shot('before-map');const baseStat=await stat(),g=await geometry();summary.baseline.push({name,geometry:g,map:baseStat.map.frames,pose:baseStat.map.position,resources:baseStat.map.resources});await page.evaluate(()=>window.p1.dispose());}
   const startAt=Date.now();await page.goto(url,{waitUntil:'domcontentloaded'});await screen('map');const init=await state();const initialStats=await stat();await page.waitForTimeout(600);await verifyGeom('map');await shot('after-map');await note('map ready',{elapsedMs:Date.now()-startAt,map:(await stat()).map.frames,state:{location:init.location,quotas:init.quotas,gold:init.resources.gold,abilities:init.abilities},resources:initialStats.map.resources});
   assert.equal(await page.locator('[data-imm-value=story]').textContent(),'100/100');assert.equal(await page.locator('[data-imm-value=contest]').textContent(),'13/13');assert.equal(await page.locator('[data-imm-value=battle]').textContent(),'10/10');
   await btn('隱藏HUD').click();assert(!(await page.locator('.imm-hud').isVisible()));await shot('hud-hidden');
   // Real canvas pointer interaction; move using a visible legal near point; resume HUD.
   const map=await stat(),canvas=page.locator('canvas.city-canvas');const box=await canvas.boundingBox();assert(box.width>=w-1&&box.height>=h-1);
   // Click the existing map entrance through the legal local map from UI after checking HUD hidden map stays interactive.
   const center=await canvas.evaluate(c=>{const r=c.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===c});assert(center);
   const target=await page.evaluate(async()=>{const s=window.p1.stats().map,{Movement}=await import('/src/main-city/movement.mjs'),{getWorldMap}=await import('/src/exploration/world.mjs'),map=getWorldMap(s.mapId),m=new Movement(map),p=s.position,c=s.camera;for(const [dx,dy] of [[0,-64],[-64,-30],[64,-30],[0,64]]){const q={x:p.x+dx,y:p.y+dy},x=(q.x-c.x)*c.scale,y=(q.y-c.y)*c.scale;if(x<25||y<25||x>innerWidth-25||y>innerHeight-90||!m.isLegal(q.x,q.y)||!m._clear(p,q)||map.doors.some(d=>Math.hypot(d.x-q.x,d.y-q.y)<42)||s.worldNpcs.some(n=>Math.hypot(n.x-q.x,n.y-q.y)<48))continue;return {x,y};}return null;});
   if(target){await page.mouse.click(target.x,target.y);await until(async()=>Math.hypot((await stat()).map.position.x-map.map.position.x,(await stat()).map.position.y-map.map.position.y)>10,'HUD hidden move');await until(async()=>!(await stat()).map.path.length,'HUD hidden stop');}else throw Error('No legal visible HUD-hidden movement target');
   if(await page.locator('.imm-overlay').isVisible()){await note('HUD hidden interaction opened panel',{panel:(await stat()).frame.panel});await btn('關閉').click();}await btn('顯示HUD').click();
   await shortcut('role').click();assert(await page.locator('.imm-dialog').isVisible());const body=page.locator('.imm-dialog-body');assert(await page.locator('[data-progression-panel]').isVisible());
   const role=page.locator('[data-progression-panel]');assert(await page.locator('.imm-stage').evaluate(e=>e.inert));if(w>1100){const p0=(await stat()).map.position;await page.mouse.click(4,4);assert(await page.locator('.imm-overlay').isVisible());assert.deepEqual((await stat()).map.position,p0);}for(const key of ['resources','owned']){const b=role.locator('[data-progression-section='+key+']');if(await b.getAttribute('aria-expanded')==='false')await b.click();}
   await shot('role');await verifyGeom('role');const scroll=await body.evaluate(e=>{e.scrollTop=e.scrollHeight;return {top:e.scrollTop,height:e.clientHeight,full:e.scrollHeight}});assert(scroll.top>0,JSON.stringify(scroll));
   await page.locator('[data-imm-switch=tasks]').click();assert(await page.locator('[data-exploration-task-progress]').isVisible());await page.locator('[data-imm-switch=role]').click();assert((await body.evaluate(e=>e.scrollTop))>0);await page.keyboard.press('Escape');assert(!(await page.locator('.imm-overlay').isVisible()));assert(await shortcut('role').evaluate(e=>document.activeElement===e));
   await shortcut('map').click();await shot('local-map');assert(await page.locator('.city-map-image').isVisible());await btn('關閉').click();
   await shortcut('menu').click();await btn('前往研習').click();await until(async()=>!!(await stat())?.map?.path?.length,'study walk started');
   await shortcut('role').click();await until(async()=>!!(await stat()).pausedNavigation,'navigation preserved');const stopped=(await stat()).map.position;const stoppedTime=(await state()).time.wallMs;await page.waitForTimeout(1350);assert.deepEqual((await stat()).map.position,stopped);assert((await state()).time.wallMs>=stoppedTime);
   if(process.env.P1_DEEP==='1'){const before=(await state()).time.wallMs;await until(async()=> (await state()).time.wallMs>before,'real-time checkpoint during modal',13000);assert.deepEqual((await stat()).map.position,stopped);await note('time continued under paused map',{before,after:(await state()).time.wallMs});}
   await btn('關閉').click();await until(async()=>{const s=await stat();return s.screen==='scene'||(s.map?.path?.length>0&&JSON.stringify(s.map.position)!==JSON.stringify(stopped))},'navigation resumed');await note('panel pause/resume',{stopped,intent:initialStats.pausedNavigation});
   await screen('scene');const scene=await state();assert.equal(scene.location.sceneId,'bg-01-02');await shot('scene');await verifyGeom('scene');
   await btn('開始研習').click();await screen('activity');await until(async()=>{const s=await stat();return s.activityView&&!s.activityView.loading},'study assets ready');
   await shot('study');await verifyGeom('activity');const controlFit=await page.locator('.study-panel').evaluate(p=>{const r=p.getBoundingClientRect(),b=[...p.querySelectorAll('button')].filter(x=>x.getClientRects().length).map(x=>({text:x.textContent,top:x.getBoundingClientRect().top,bottom:x.getBoundingClientRect().bottom}));return {panel:[r.top,r.bottom],viewport:innerHeight,buttons:b,fit:b.every(x=>x.top>=r.top-1&&x.bottom<=Math.min(r.bottom,innerHeight)+1)}});assert(controlFit.fit,JSON.stringify(controlFit));await note('study critical controls visible',{controlFit});
   await page.getByLabel('研習次數').selectOption('2');await btn('開始研習').click();await until(async()=>!!(await state()).activity,'actual locked batch');
   const locked=await state(),id=locked.activity.id;assert.equal(locked.quotas.study.points,98);assert.equal(locked.abilities['推理'],40);
   await btn('音量').click();await page.locator('.imm-dialog').getByRole('slider',{name:'音樂音量'}).fill('27');await page.locator('.imm-dialog').getByRole('slider',{name:'音效音量'}).fill('42');await page.locator('.imm-dialog').getByRole('checkbox',{name:'全域靜音'}).check();await btn('關閉').click();
   const pref=await page.evaluate(()=>JSON.parse(localStorage.getItem('wandao.development-center.audio.v1')));assert.equal(pref.music,27);assert.equal(pref.muted,true);await until(async()=>{const a=(await stat()).activityView?.audio;return a?.muted===true&&a.musicVolume===.27&&a.sfxVolume===.42},'shared audio applied to real study engine',8000);
   const beforeResize=await stat();await page.setViewportSize({width:h,height:w});await page.waitForTimeout(250);assert.equal((await state()).activity.id,id);assert((await stat()).activityView.elapsed>=beforeResize.activityView.elapsed);await verifyGeom('rotated activity');await shot('rotated-study');await page.setViewportSize({width:w,height:h});
   if(await btn('全螢幕').isVisible()){await btn('全螢幕').click();await page.waitForTimeout(150);const full=await page.evaluate(()=>!!document.fullscreenElement);if(full){assert.equal((await state()).activity.id,id);await btn('退出全螢幕').click();}await note('fullscreen',{entered:full});}
   await until(async()=>!(await state()).activity&&(await state()).abilities['推理']>=46,'actual study settled',25000);
   const during=await stat();assert.equal(during.map.audio.externalMusicActive,true);assert(!during.map.audio.ambient);assert(!during.map.audio.track||during.map.audio.track.paused||!during.map.audio.track.playing);const settled=await state();assert.equal(settled.quotas.study.points,98);assert.equal(settled.quotas.story.points,100);assert(settled.abilities['推理']>=46&&settled.abilities['推理']<=52);await shot('study-result');await note('actual study settled',{id,reasoningBefore:40,reasoningAfter:settled.abilities['推理'],studyQuota:settled.quotas.study.points,studyView:(await stat()).activityView,retainedMapAudio:during.map.audio,audio:await audio()});
   await btn('返回探索').click();await screen('scene');assert.deepEqual((await state()).location,scene.location);await btn('返回原探索位置').click();await screen('map');const back=await state(),returnMap=(await stat()).map;
   assert.equal(back.location.x,scene.location.x);assert.equal(back.location.y,scene.location.y);assert.equal(back.location.direction,scene.location.direction);await shot('returned');await verifyGeom('returned');
   await page.waitForTimeout(500);assert(!(await audio()).owners.includes('study-workshop'));assert.equal((await stat()).map.audio.externalMusicActive,false);await note('return state',{location:back.location,mapPose:returnMap.position,camera:returnMap.camera,resources:returnMap.resources,frames:returnMap.frames,audio:await audio()});
   // Dispose and remount the same legal scenario (P4 reset UI not included).
   const old=await page.evaluate(()=>window.p1.namespace());
   if(process.env.P1_DEEP==='1'){
    await shortcut('menu').click();await btn('前往研習').click();await screen('scene');
    let requests=0;await page.route('**/assets/study/male/**',async route=>{requests++;await new Promise(r=>setTimeout(r,1800));try{await route.continue()}catch{}});
    await btn('開始研習').click();await until(async()=>requests>0&&!!(await stat())?.frame?.transition,'deferred real study image request');
    const oldGeneration=(await stat()).frame.generation;
    await page.evaluate(()=>window.p1.remount());await screen('map');await page.waitForTimeout(2200);await page.unroute('**/assets/study/male/**');
    assert.equal((await stat()).screen,'map');assert.equal(await page.locator('.immersive-frame').count(),1);assert(!(await audio()).owners.includes('study-workshop'));await note('cancelled delayed real activity mount',{requests,oldGeneration,audio:await audio()});
   }else await page.evaluate(()=>window.p1.remount());
   await screen('map');await verifyGeom('remounted');assert.notEqual(await page.evaluate(()=>window.p1.namespace()),old);assert.equal((await state()).abilities['推理'],40);assert.equal((await state()).quotas.study.points,100);
   const dbNames=await page.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(!dbNames.includes(old)&&!dbNames.includes('wandao.player.formal.v1'));await note('session isolation',{dbNames,audio:await audio()});
   assert.equal(report.errors.length,0,JSON.stringify(report.errors));assert.equal(report.http.length,0,JSON.stringify(report.http));report.success=true;
  }catch(e){report.error=e.stack;try{await shot('failure')}catch{}console.error(name,e.message);save();if(process.env.P1_FAIL_FAST==='1')throw e;}
  finally{try{await page.evaluate(()=>window.p1?.dispose())}catch{}await context.close();save()}
 }}finally{await browser.close();server.close();save()}
 if(summary.cases.some(x=>!x.success))process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
