const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.S12_UI_EVIDENCE||'/tmp/s12-ui-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']}),records=[];
try{for(const [w,h] of [[1280,900],[1440,900],[390,844],[320,720],[844,390],[1024,360]]){
 if(process.env.S12_UI_VIEW&&process.env.S12_UI_VIEW!==w+'x'+h)continue;
 const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<=844&&w!==1280,deviceScaleFactor:1});const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));const shot=label=>page.screenshot({path:path.join(dir,`${w}x${h}-${label}.png`)});
 const checkDoc=async()=>assert.deepEqual(await page.evaluate(()=>[scrollX,scrollY,document.documentElement.scrollWidth,document.documentElement.scrollHeight]),[0,0,w,h]);
 try{
  await page.goto(base+'/tests/immersive/s12-ui-fixture.html');await page.waitForFunction(()=>window.fixture);await page.locator('.imm-track-toggle').click();assert(await page.locator('.imm-dialog[data-panel=actions]').isVisible());assert.equal(await page.locator('.imm-track-content').count(),1);assert.equal(await page.locator('.imm-track-expanded button').count(),10);
  await shot('expanded');await page.locator('.imm-dialog-head button').click();
  assert(await page.locator('.imm-track .imm-track-content').isVisible());
  assert.equal(await page.locator('.imm-track-toggle').textContent(),'展開');
  await page.locator('[data-imm-shortcut=world]').click();assert.equal(await page.locator('.imm-world-grid button').count(),40);assert.equal(await page.locator('.imm-world-selector input').count(),0);
  assert(await page.locator('.imm-world-home').isDisabled());const geometry=await page.locator('.imm-world-grid').evaluate(e=>[getComputedStyle(e).gridTemplateColumns,e.scrollWidth,e.clientWidth]);assert(geometry[1]<=geometry[2]);await shot('world');await page.locator('[data-world-destination=academy-40]').click();assert.deepEqual(await page.evaluate(()=>fixture.picked),['academy-40']);
  await page.locator('[data-imm-shortcut=world]').click();assert(await page.locator('[data-world-destination=academy-40]').isDisabled());await page.locator('.imm-world-home').click();assert.deepEqual(await page.evaluate(()=>fixture.picked),['academy-40','radial']);
  assert.match(await page.locator('.quota-block-reason').textContent(),/01:\d\d/);await checkDoc();const transitions=await page.evaluate(()=>{const f=fixture.frame,manual=f.beginTransition('scene'),stale=f.beginTransition('activity',{fast:true});const oldRejected=!manual.commit(),fastOverlay=getComputedStyle(f.root.querySelector('.imm-transition')).animationName==='none';const committed=stale.commit(),fastEnter=!f.stage.classList.contains('imm-enter');const fresh=f.beginTransition('map'),normalOverlay=getComputedStyle(f.root.querySelector('.imm-transition')).animationName==='imm-fade',normal=fresh.commit(),normalEnter=f.stage.classList.contains('imm-enter');return {oldRejected,fastOverlay,committed,fastEnter,normalOverlay,normal,normalEnter}});assert(Object.values(transitions).every(Boolean),JSON.stringify(transitions));await page.evaluate(()=>fixture.dispose());
  await page.goto(base+'/web/development-center/#interaction',{waitUntil:'domcontentloaded'});
  await page.locator('.iw-launch').waitFor();assert(!await page.locator('.iw-stage').isVisible());
  await page.getByRole('tab',{name:/挑戰/}).click();assert(!await page.locator('.iw-game-mount').count());await shot('interaction-select');await page.locator('.iw-launch').click();await page.locator('.iw-game-mount').waitFor();
  assert(!await page.locator('.iw-tabs').isVisible());assert(!await page.locator('.iw-picker').isVisible());assert(!await page.locator('.iw-catalogue').isVisible());const controls=await page.locator('.imm-controls').boundingBox(),scrollArea=await page.locator('.p4-legacy-stage').boundingBox();assert(scrollArea.y>=controls.y+controls.height,'play area must begin below controls');await shot('interaction-play');
  await page.getByRole('button',{name:'回玩法選擇'}).click();assert(!await page.locator('.iw-game-mount').count());assert(await page.locator('.iw-picker').isVisible());await checkDoc();assert.deepEqual(errors,[]);
  records.push({w,h,geometry,success:true,errors});console.log(w,h,geometry[0],'PASS');
 }catch(e){records.push({w,h,errors,error:e.stack});console.error(w,h,e.message);await shot('failed').catch(()=>{});}finally{await context.close()}
}}finally{await browser.close();server.close();fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(records,null,2));}if(records.some(r=>!r.success))process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
