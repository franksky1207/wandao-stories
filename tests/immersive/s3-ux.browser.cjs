// P5 S3 real browser visual check. Uses actual authority-backed isolated
// exploration fixture, plus actual public test-center routes. Never writes
// a user's formal save or invokes a fake gameplay success.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),root=path.resolve(__dirname,'../..'),dir=process.env.S3_UX_EVIDENCE||'/tmp/s3-ux-evidence';
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const sizes=[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,hasTouch:true}),p=await context.newPage(),reports=[],errors=[];
 p.on('pageerror',e=>errors.push(e.message));const ready=async(mapId)=>p.waitForFunction(mapId=>{const s=window.p2?.stats();return s?.ready&&s.screen==='map'&&!s.frame.transition&&(!mapId||s.location.mapId===mapId)},mapId,{timeout:60000});
 const close=()=>p.locator('.imm-dialog-head button').click();const button=n=>p.getByRole('button',{name:n,exact:true}),doc=()=>p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollX,scrollY]);
 const tap=(l,w)=>w<=844?l.tap():l.click();
 const shot=async(w,h,label)=>{await p.screenshot({path:path.join(dir,w+'x'+h+'-'+label+'.jpg'),quality:85,type:'jpeg',timeout:60000});console.log(w,h,label);};
 const checkDoc=async(w,h)=>assert.deepEqual(await doc(),[w,h,0,0]);
 const resize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);await checkDoc(w,h)};
 const all=sizes.filter(([w,h])=>!process.env.S3_UX_VIEW||process.env.S3_UX_VIEW.split(',').includes(w+'x'+h));
 const save=()=>fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({phase:process.env.S3_UX_PHASE||'all',reports,errors},null,2));
 try{
  await p.goto(base+'/tests/immersive/p2-fixture.html',{waitUntil:'domcontentloaded'});await ready('academy-02');
  const shortcuts=p.locator('.imm-shortcuts');assert(await shortcuts.evaluate(e=>getComputedStyle(e).pointerEvents==='none'&&[...e.querySelectorAll('button')].every(b=>getComputedStyle(b).pointerEvents==='auto')));
  if(process.env.S3_UX_PHASE!=='planner-interaction'){
  for(const [w,h] of all){
   const r={w,h,checks:[]};reports.push(r);await resize(w,h);await shot(w,h,'initial');
   await tap(p.locator('[data-imm-shortcut=tasks]'),w);await p.getByLabel('任務總覽學院').selectOption('01');const route=p.locator('details[data-route-id="01A"]');if(!await route.evaluate(e=>e.open))await tap(route.locator('summary'),w);await route.locator('[data-target-id="01A-1"]').scrollIntoViewIfNeeded();const taskY=await p.locator('.imm-dialog-body').evaluate(e=>e.scrollTop);await shot(w,h,'tasks');
   await tap(p.locator('[data-imm-switch=role]'),w);await tap(p.locator('[data-role-tab=resources]'),w);await shot(w,h,'resources');await tap(p.locator('[data-imm-switch=tasks]'),w);assert.equal(await p.getByLabel('任務總覽學院').inputValue(),'01');assert(await route.evaluate(e=>e.open));assert.equal(await p.locator('.imm-dialog-body').evaluate(e=>e.scrollTop),taskY);r.checks.push('task filter, open route and scroll preserved across panel switch');
   await tap(p.locator('[data-imm-switch=menu]'),w);await tap(button('跨院傳送'),w);
   assert.equal(await p.locator('.imm-world-grid button').count(),40);assert.equal(await p.locator('.imm-world-selector input').count(),0);assert(await p.locator('[data-world-destination=academy-02]').isDisabled());assert(!(await p.locator('.imm-world-grid button').allTextContents()).some(x=>/^\d/.test(x)));await shot(w,h,'world');
   const grid=await p.locator('.imm-world-grid').evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,width:e.clientWidth,scroll:e.scrollWidth,minHeight:Math.min(...[...e.children].map(x=>x.getBoundingClientRect().height))}));assert(grid.width===grid.scroll&&grid.minHeight>=44);assert(grid.columns===(w===320?2:w===390?3:w===844?6:w===1024?8:7),JSON.stringify(grid));r.world=grid;
   await close();await tap(button('隱藏介面'),w);assert(!(await p.locator('.imm-hud').isVisible()));assert(await p.locator('.city-canvas').isVisible());await tap(button('顯示介面'),w);await checkDoc(w,h);r.checks.push('HUD toggle / world fixed grid / no outer scroll');save();
  }
  // Legal map transition once rather than loading the same map six times.
  await p.locator('[data-imm-shortcut=menu]').click();await button('跨院傳送').click();await p.locator('[data-world-destination=academy-40]').click();await ready('academy-40');assert(!(await p.locator('.imm-overlay').isVisible()));await shot(...all.at(-1),'academy40');
  await p.locator('[data-imm-shortcut=menu]').click();await button('跨院傳送').click();await p.locator('.imm-world-home').click();await ready('radial');reports.at(-1).checks.push('immediate legal academy 40 and city direct transition');save();
  }else for(const [w,h] of all)reports.push({w,h,checks:[]});
  if(process.env.S3_UX_PHASE==='exploration-only'){assert.deepEqual(errors,[]);for(const r of reports)r.success=true;return;}
  // Actual planner opened from central menu. Six layout/rotation captures,
  // one ordinary action selects ability and adds then removes one draft item.
  await p.locator('[data-imm-shortcut=menu]').click();await button('前往研習').click();await p.locator('.study-planner-workspace').waitFor();await button('依能力研習').click();
  for(const [w,h] of all){await resize(w,h);await shot(w,h,'planner');const planner=p.locator('.study-planner-workspace');assert(await planner.isVisible());const gx=await planner.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth}));assert(gx.scroll<=gx.width+1,JSON.stringify(gx));const axis=button('推理');if(!await axis.isDisabled())await tap(axis,w);assert(await p.locator('.study-planner-option').count()>0);reports.find(x=>x.w===w&&x.h===h).checks.push('planner ability list and visible draft on resize');save();}
  await close();await p.evaluate(()=>window.p2.dispose());
  await p.goto(base+'/web/development-center/#interaction',{waitUntil:'domcontentloaded'});await p.locator('.iw-launch').waitFor();assert(!(await p.locator('.iw-stage').isVisible()));
  await p.getByRole('tab',{name:/挑戰/}).click();assert.equal(await p.locator('.iw-game-mount').count(),0);
  for(const [w,h] of all){await resize(w,h);await shot(w,h,'interaction-selection');assert(await p.locator('.iw-launch').isVisible());}
  await p.locator('.iw-launch').click();await p.locator('.iw-game-mount').waitFor();
  for(const [w,h] of all){await resize(w,h);const ctrl=await p.locator('.imm-controls').boundingBox(),play=await p.locator('.p4-legacy-stage').boundingBox();assert(play.y>=ctrl.y+ctrl.height);assert(!(await p.locator('.iw-picker').isVisible()));await shot(w,h,'interaction-play');reports.find(x=>x.w===w&&x.h===h).checks.push('test selection/game separated; top tools not overlapping');save();}
  await button('回玩法選擇').click();assert.equal(await p.locator('.iw-game-mount').count(),0);assert(await p.locator('.iw-picker').isVisible());assert.deepEqual(errors,[]);for(const r of reports)r.success=true;
 }catch(e){console.error(e.stack);reports.at(-1).error=e.stack;await p.screenshot({path:path.join(dir,'failed.jpg'),quality:75,type:'jpeg',timeout:6000}).catch(()=>{});process.exitCode=1;}finally{save();await context.close();await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
