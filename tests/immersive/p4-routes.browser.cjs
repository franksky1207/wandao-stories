// Small same-frame and old URL checks; not a repeat of all accepted engine/
// art/200-stage/158-version validations. Source-local build projection for
// gallery is produced in memory by the ordinary official gallery builder.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),directory=process.env.P4_EVIDENCE||'/tmp/p4-routes-evidence';fs.mkdirSync(directory,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
(async()=>{
 const {categories,catalogueGroups,scenarios}=await import('../../web/development-center/scenarios.mjs');
 let server;let url=process.env.P5_PUBLIC_URL;
 const buildRoot=process.env.P5_BUILD_ROOT;
 if(!url){
 const {buildSchoolGallery}=await import('../../tools/build-school-gallery.mjs');
 const json=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const projection=JSON.stringify(await buildSchoolGallery({root,manifest:json('assets/manifest.json'),trackedAssets:new Set(execFileSync('git',['ls-files','assets'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).trim().split('\n')),contest:json('assets/contest/index.json')}));
 server=http.createServer((req,res)=>{
  let file=path.resolve(buildRoot||root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
  if(!buildRoot&&file===path.join(root,'assets/gallery-index.json')){res.setHeader('Content-Type','application/json');return res.end(projection)}
  if(!file.startsWith((buildRoot||root)+path.sep))return res.writeHead(403).end();
  try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(file).size);fs.createReadStream(file).pipe(res)}catch{res.writeHead(404).end()}
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+(buildRoot?'/test/':'/web/development-center/');
 }
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage',...((process.env.P5_PUBLIC_URL||buildRoot)?['--ignore-certificate-errors']:[])],...((process.env.P5_PUBLIC_URL||buildRoot)&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}}:{})});
 const summary={browser:browser.version(),cases:[]};
 const config=[['desktop',1280,900,false],['portrait',390,844,true],['landscape',844,390,true]];
 const all=[
  ['exploration','.city-canvas'],['progression','.imm-dialog[data-panel=tasks]'],['role','.imm-dialog[data-panel=role]'],['task-battle','.imm-dialog[data-panel=tasks]'],
  ['city','.city-canvas'],['locations','select[aria-label="定位點學院"]'],['panorama','.pano-stage,canvas'],['interaction','.iw-launch'],
  ['contest','.explore-activity'],['off-campus','.explore-activity'],['contest-visual','.contest-workshop'],['battle','#battle-begin'],['effects','.fx-workshop'],['visual-prototype','.visual-prototype'],['chronicle','.chronicle-reader'],
  ['art','.gallery-grid img'],['audio','#audio-controls'],['study','.study-planner'],['save-recovery','.city-canvas']
 ];
 try{for(const [view,width,height,touch] of config){
  if(process.env.P4_ROUTE_VIEW&&!process.env.P4_ROUTE_VIEW.split(',').includes(view))continue;
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await context.newPage(),r={view,routes:[],errors:[],http:[]};summary.cases.push(r);
  page.on('pageerror',e=>r.errors.push(e.message));page.on('response',v=>{if(v.status()>=400&&!/release-info\.json|favicon.ico/.test(v.url()))r.http.push([v.status(),v.url()])});
  const goto=async id=>{await page.evaluate(id=>location.hash=id,id);await page.waitForFunction(id=>window.WandaoDevelopmentCenter?.getView()===id,id,{timeout:30000})};
  const geometry=()=>page.evaluate(()=>{const f=document.querySelector('.immersive-frame')?.getBoundingClientRect(),d=document.documentElement;return {frames:document.querySelectorAll('.immersive-frame').length,viewport:[innerWidth,innerHeight],doc:[d.scrollWidth,d.scrollHeight],scroll:[scrollX,scrollY],frame:f&&[f.x,f.y,f.width,f.height]}});
  try{
   await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('.p4-card').first().waitFor();assert.equal(await page.locator('.p4-card').count(),scenarios.length);assert.equal(await page.locator('.p4-category').count(),categories.length);assert.equal(await page.locator('.p4-feature').count(),catalogueGroups.length);assert.deepEqual((await page.locator('.p4-card').evaluateAll(xs=>xs.map(x=>x.dataset.nav))).sort(),scenarios.map(x=>x.id).sort());await page.screenshot({path:path.join(directory,view+'-home.png')});
   if(process.env.P5_EXPECT_SHA){const actual=await page.evaluate(async()=>{const r=await fetch('release-info.json');return r.ok?await r.json():null});assert.equal(actual?.sourceCommit,process.env.P5_EXPECT_SHA,JSON.stringify(actual));}
   const routes=view==='desktop'?all:all.filter(([id])=>['city','interaction','contest','battle','chronicle','art','study','save-recovery'].includes(id));
   for(const [id,selector] of routes){
    if(process.env.P4_ROUTE&&!process.env.P4_ROUTE.split(',').includes(id))continue;
    if(process.env.P4_HOME_LINKS==='1'){await goto('home');await page.locator('#home-view [data-nav='+id+']').click();await page.waitForFunction(id=>window.WandaoDevelopmentCenter?.getView()===id,id,{timeout:30000});}else await goto(id);let pageScope=page.locator('#'+id+'-view');
    await pageScope.locator(selector).first().waitFor({state:'visible',timeout:60000});
    if(!['art','audio'].includes(id)){await page.locator('.imm-transition').waitFor({state:'hidden',timeout:60000});const g=await geometry();assert.equal(g.frames,1,JSON.stringify(g));assert.deepEqual(g.frame,[0,0,width,height]);assert(g.doc[0]<=width+1&&g.doc[1]<=height+1&&g.scroll[0]===0&&g.scroll[1]===0,JSON.stringify(g));}
    else assert.equal((await geometry()).frames,0);
    if(id==='city'){assert(await pageScope.locator('.city-actions').isVisible());assert(await pageScope.locator('.city-hud').isVisible());
      if(process.env.P5_CITY_HALL==='1'&&view==='desktop'){
       await pageScope.getByRole('button',{name:'地圖',exact:true}).click();await pageScope.locator('.city-map-legend [data-door-id=activity]').click();
       await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getCity();return s?.near?.id==='activity'&&!s.moving&&s.path?.length===0},undefined,{timeout:40000});await pageScope.locator('.city-near').click();
       const feature=pageScope.locator('.city-feature-overlay[data-city-hall=activity]');await feature.waitFor({state:'visible',timeout:60000});
       await feature.locator('[data-entry-id=week]').click();
       assert(await feature.locator('a[href="#study"]').isVisible());assert(await feature.locator('a[href="#contest"]').isVisible());assert(await feature.locator('a[href="#off-campus"]').isVisible());assert(await feature.locator('a[href="#progression"]').isVisible());
       await page.screenshot({path:path.join(directory,view+'-city-activity-hall.png')});await feature.getByRole('button',{name:'返回主城'}).click();
      }
    }
    if(id==='chronicle'){await pageScope.getByRole('button',{name:'長篇分頁練習'}).click();await pageScope.getByRole('button',{name:'下一頁'}).waitFor({state:'visible'});await page.waitForTimeout(800);await pageScope.getByRole('button',{name:'下一頁'}).click();await page.waitForTimeout(800)}
    if(id==='interaction'){
      await page.waitForTimeout(250);const challenge=pageScope.getByRole('tab',{name:/挑戰/});assert(await challenge.isVisible());await challenge.click();assert(!await pageScope.locator('.iw-game-mount').count());await pageScope.locator('.iw-launch').click();await pageScope.locator('.iw-game-mount').waitFor({state:'visible'});
      const chosen=await page.evaluate(()=>{const x=window.WandaoDevelopmentCenter.getInteraction();return [x.kind,x.gameId,x.versionId,x.academyId]});
      await page.locator('[data-test-tools]').click();await page.locator('[data-test-reset]').click();await page.waitForFunction(w=>{const x=window.WandaoDevelopmentCenter.getInteraction();return x&&JSON.stringify([x.kind,x.gameId,x.versionId,x.academyId])===JSON.stringify(w)},chosen);
    }
    if(id==='battle'){assert.equal(await pageScope.locator('#battle-speed').inputValue(),'1');assert(!await pageScope.locator('#battle-enemy-debug').isVisible());assert(!await pageScope.locator('#battle-precision').isVisible());assert(!await pageScope.locator('#battle-debug').isVisible());
      await pageScope.locator('#battle-stage-quick-5').click();await page.locator('[data-test-tools]').click();await page.locator('[data-test-reset]').click();await page.waitForFunction(()=>document.querySelector('#battle-stage')?.value==='5');
    }
    // Catalogue audit: retain a utility only when its distinctive existing
    // operation is still usable. No formal results or new fixture are created.
    if(process.env.P4_AUDIT_TOOLS==='1'){
      if(id==='locations'){
       const point=pageScope.getByLabel('選擇定位點');await page.waitForFunction(()=>document.querySelector('[aria-label="選擇定位點"]')?.options.length>1);const id=await point.locator('option').nth(1).getAttribute('value');await point.selectOption(id);
       const walk=pageScope.getByRole('button',{name:'走到此點',exact:true});await walk.click();await page.waitForFunction(()=>/原始座標抵達成功/.test(window.WandaoDevelopmentCenter.getExtensionStats()?.pointInspection?.status??''),null,{timeout:45000});
      }
      if(id==='panorama'){
       await pageScope.getByRole('button',{name:'住宅環景・41間',exact:true}).click();await pageScope.getByRole('button',{name:'女生',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama()?.category==='residence');
       await pageScope.getByRole('button',{name:'主城七館環景',exact:true}).click();await pageScope.getByLabel('選擇館別').selectOption('1');await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getPanorama()?.category==='hall');
      }
      if(id==='contest-visual'){
       await pageScope.getByLabel('競賽項目').selectOption({index:1});await pageScope.getByLabel('玩家性別').selectOption('F');await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()?.appearance?.player?.sex==='F',null,{timeout:30000});
      }
      if(id==='effects'){
       const old=await page.evaluate(()=>window.WandaoDevelopmentCenter.getEffectStudioState()?.active);await pageScope.locator('#fx-next-effect').click();await page.waitForFunction(old=>window.WandaoDevelopmentCenter.getEffectStudioState()?.active!==old,old);
       await pageScope.locator('#fx-play').click();await page.waitForFunction(()=>!!window.WandaoDevelopmentCenter.getFixture(),null,{timeout:30000});
      }
      if(id==='visual-prototype'){
       const toggle=pageScope.locator('[data-visual-toggle=occlusion]'),old=await toggle.getAttribute('aria-pressed');await toggle.click();assert.notEqual(await toggle.getAttribute('aria-pressed'),old);
       await pageScope.locator('[data-visual-tab=battle]').click();await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getVisualPrototype();return s?.tab==='battle'&&s.loaded},null,{timeout:30000});
      }
      if(id==='art'){
       await pageScope.getByRole('button',{name:/研習動畫/}).click();await pageScope.locator('.gallery-card').first().click();await pageScope.locator('.gallery-dialog[open]').waitFor();await pageScope.getByRole('button',{name:'關閉 ×'}).click();assert(!await pageScope.locator('.gallery-dialog').isVisible());
      }
    }
    if(id==='audio'){
      assert.equal(await pageScope.getByRole('button',{name:/自動.*驗收|自動.*檢測|瀏覽器.*驗收/}).count(),0);
      await pageScope.locator('#audio-general-play').click();await page.waitForFunction(()=>(()=>{const state=window.WandaoAudioWorkshop?.getStatus();return state?.playing===true&&state.position>0.1})(),{},{timeout:20000});await pageScope.locator('#audio-stop').click();await page.waitForFunction(()=>!window.WandaoAudioWorkshop?.getStatus().playing);await page.waitForTimeout(300);assert(!await pageScope.locator('#audio-status.error').isVisible());
    }
    await page.screenshot({path:path.join(directory,view+'-'+id+'.png')});
    const visible=(await pageScope.innerText()).replace(/\s+/g,' ');assert(!/固定[一1]倍|固定\s*1\s*[×倍]|正式1倍|權威運算|待使用者驗收/.test(visible),visible.match(/.{0,20}(?:固定[一1]倍|固定\s*1\s*[×倍]|正式1倍|權威運算|待使用者驗收).{0,20}/)?.[0]);r.routes.push({id,geometry:await geometry()});console.log(view,id);
   }
   await goto('home');await page.waitForFunction(()=>!document.querySelector('.immersive-frame'));
   const db=await page.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(!db.some(n=>n.includes('player.formal')||(n.includes('.session.')&&!n.endsWith('00000000-0000-4000-8000-000000000001'))),JSON.stringify(db));
   assert.equal(r.errors.length,0,JSON.stringify(r.errors));assert.equal(r.http.length,0,JSON.stringify(r.http));r.success=true;
  }catch(e){r.error=e.stack;console.error(view,e.message);try{await page.screenshot({path:path.join(directory,view+'-failure.png')})}catch{}}
  finally{await context.close();fs.writeFileSync(path.join(directory,'results.json'),JSON.stringify(summary,null,2))}
 }}finally{await browser.close();server?.close()}
 if(summary.cases.some(x=>!x.success))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
