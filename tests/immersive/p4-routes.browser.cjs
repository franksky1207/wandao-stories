// Small same-frame and old URL checks; not a repeat of all accepted engine/
// art/200-stage/158-version validations. Source-local build projection for
// gallery is produced in memory by the ordinary official gallery builder.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),directory=process.env.P4_EVIDENCE||'/tmp/p4-routes-evidence';fs.mkdirSync(directory,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
(async()=>{
 const {buildSchoolGallery}=await import('../../tools/build-school-gallery.mjs');
 const json=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const projection=JSON.stringify(await buildSchoolGallery({root,manifest:json('assets/manifest.json'),trackedAssets:new Set(execFileSync('git',['ls-files','assets'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).trim().split('\n')),contest:json('assets/contest/index.json')}));
 const server=http.createServer((req,res)=>{
  let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
  if(file===path.join(root,'assets/gallery-index.json')){res.setHeader('Content-Type','application/json');return res.end(projection)}
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
  try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(file).size);fs.createReadStream(file).pipe(res)}catch{res.writeHead(404).end()}
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 const summary={browser:browser.version(),cases:[]};
 const config=[['desktop',1280,900,false],['portrait',390,844,true],['landscape',844,390,true]];
 const all=[
  ['exploration','.city-canvas'],['progression','.imm-dialog[data-panel=tasks]'],['role','.imm-dialog[data-panel=role]'],['task-battle','.imm-dialog[data-panel=tasks]'],
  ['city','.city-canvas'],['locations','select[aria-label="定位點學院"]'],['panorama','.pano-stage,canvas'],['interaction','.iw-stage'],
  ['contest','.explore-activity'],['off-campus','.explore-activity'],['contest-visual','.contest-workshop'],['battle','#battle-begin'],['effects','.fx-workshop'],['visual-prototype','.visual-prototype'],['chronicle','.chronicle-reader'],
  ['art','.gallery-grid img'],['audio','#audio-controls']
 ];
 try{for(const [view,width,height,touch] of config){
  if(process.env.P4_ROUTE_VIEW&&!process.env.P4_ROUTE_VIEW.split(',').includes(view))continue;
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await context.newPage(),r={view,routes:[],errors:[],http:[]};summary.cases.push(r);
  page.on('pageerror',e=>r.errors.push(e.message));page.on('response',v=>{if(v.status()>=400&&!/release-info\.json|favicon.ico/.test(v.url()))r.http.push([v.status(),v.url()])});
  const url='http://127.0.0.1:'+server.address().port+'/web/development-center/';
  const goto=async id=>{await page.evaluate(id=>location.hash=id,id);await page.waitForFunction(id=>window.WandaoDevelopmentCenter?.getView()===id,id,{timeout:30000})};
  const geometry=()=>page.evaluate(()=>{const f=document.querySelector('.immersive-frame')?.getBoundingClientRect(),d=document.documentElement;return {frames:document.querySelectorAll('.immersive-frame').length,viewport:[innerWidth,innerHeight],doc:[d.scrollWidth,d.scrollHeight],scroll:[scrollX,scrollY],frame:f&&[f.x,f.y,f.width,f.height]}});
  try{
   await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('.p4-card').first().waitFor();
   const routes=view==='desktop'?all:all.filter(([id])=>['city','interaction','contest','battle','chronicle','art'].includes(id));
   for(const [id,selector] of routes){
    if(process.env.P4_ROUTE&&!process.env.P4_ROUTE.split(',').includes(id))continue;
    await goto(id);let pageScope=page.locator('#'+id+'-view');
    await pageScope.locator(selector).first().waitFor({state:'visible',timeout:60000});
    if(!['art','audio'].includes(id)){await page.locator('.imm-transition').waitFor({state:'hidden',timeout:60000});const g=await geometry();assert.equal(g.frames,1,JSON.stringify(g));assert.deepEqual(g.frame,[0,0,width,height]);assert(g.doc[0]<=width+1&&g.doc[1]<=height+1&&g.scroll[0]===0&&g.scroll[1]===0,JSON.stringify(g));}
    else assert.equal((await geometry()).frames,0);
    if(id==='city'){assert(await pageScope.locator('.city-actions').isVisible());assert(await pageScope.locator('.city-hud').isVisible())}
    if(id==='chronicle'){await pageScope.getByRole('button',{name:'長篇分頁練習'}).click();await pageScope.getByRole('button',{name:'下一頁'}).waitFor({state:'visible'});await page.waitForTimeout(800);await pageScope.getByRole('button',{name:'下一頁'}).click();await page.waitForTimeout(800)}
    if(id==='interaction'){
      await page.waitForTimeout(250);const challenge=pageScope.getByRole('tab',{name:/挑戰/});assert(await challenge.isVisible());await challenge.click();await pageScope.locator('.iw-game-mount').waitFor({state:'visible'});
      const chosen=await page.evaluate(()=>{const x=window.WandaoDevelopmentCenter.getInteraction();return [x.kind,x.gameId,x.versionId,x.academyId]});
      await page.locator('[data-test-tools]').click();await page.locator('[data-test-reset]').click();await page.waitForFunction(w=>{const x=window.WandaoDevelopmentCenter.getInteraction();return x&&JSON.stringify([x.kind,x.gameId,x.versionId,x.academyId])===JSON.stringify(w)},chosen);
    }
    if(id==='battle'){assert.equal(await pageScope.locator('#battle-speed').inputValue(),'1');assert(!await pageScope.locator('#battle-enemy-debug').isVisible());assert(!await pageScope.locator('#battle-precision').isVisible());assert(!await pageScope.locator('#battle-debug').isVisible());
      await pageScope.locator('#battle-stage-quick-5').click();await page.locator('[data-test-tools]').click();await page.locator('[data-test-reset]').click();await page.waitForFunction(()=>document.querySelector('#battle-stage')?.value==='5');
    }
    if(id==='audio'){
      await pageScope.locator('#audio-general-play').click();await page.waitForFunction(()=>window.WandaoAudioWorkshop?.getStatus().playing===true,{},{timeout:20000});await pageScope.locator('#audio-stop').click();await page.waitForFunction(()=>!window.WandaoAudioWorkshop?.getStatus().playing);
    }
    await page.screenshot({path:path.join(directory,view+'-'+id+'.png')});
    r.routes.push({id,geometry:await geometry()});console.log(view,id);
   }
   await goto('home');await page.waitForFunction(()=>!document.querySelector('.immersive-frame'));
   const db=await page.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(!db.some(n=>n.includes('player.formal')||n.includes('.session.')));
   assert.equal(r.errors.length,0,JSON.stringify(r.errors));assert.equal(r.http.length,0,JSON.stringify(r.http));r.success=true;
  }catch(e){r.error=e.stack;console.error(view,e.message);try{await page.screenshot({path:path.join(directory,view+'-failure.png')})}catch{}}
  finally{await context.close();fs.writeFileSync(path.join(directory,'results.json'),JSON.stringify(summary,null,2))}
 }}finally{await browser.close();server.close()}
 if(summary.cases.some(x=>!x.success))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
