// Browser policy, actual native fullscreen, viewport rotation and app
// manifest. No fake successful fullscreen, no actual installed app claim.
// Uses isolated player repository; never touches user's formal save.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.P5VISUAL_E_EVIDENCE||'/tmp/p5visual-E';fs.mkdirSync(out,{recursive:true});
const prefix='/wandao-stories/test/',mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://local'),name=decodeURIComponent(u.pathname);const file=path.resolve(root,'.'+(name.startsWith(prefix)?'/'+name.slice(prefix.length):name));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();let f=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');if(u.searchParams.has('policy'))res.setHeader('Permissions-Policy','fullscreen=()');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const report={browser:browser.version(),viewport:[],native:{},policy:{},rejection:{},manifest:{},errors:[]};
 const save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
 const fixture='/tests/immersive/p2-fixture.html';
 const screen=async(p,label)=>p.screenshot({path:path.join(out,label+'.jpg'),type:'jpeg',quality:85});
 const ready=async p=>p.waitForFunction(()=>{const s=window.p2?.stats();return s?.ready&&!s.frame.transition},undefined,{timeout:60000});
 const box=async p=>p.evaluate(()=>{const e=document.querySelector('.immersive-frame'),r=e.getBoundingClientRect(),canvas=document.querySelector('.city-canvas'),c=canvas?.getBoundingClientRect(),s=p2.stats();return {window:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollX,scrollY],frame:[r.x,r.y,r.width,r.height],canvas:c?[c.x,c.y,c.width,c.height,canvas.width,canvas.height]:null,location:s.location,owner:document.fullscreenElement?.className??null,safe:[...['--safe-top','--safe-right','--safe-bottom','--safe-left'].map(k=>getComputedStyle(e).getPropertyValue(k))],dvh:CSS.supports('height:100dvh')}});
 const setup=async options=>{const context=await browser.newContext(options),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));return {context,page}};
 try{
  const {context,page:p}=await setup({viewport:{width:1280,height:900},deviceScaleFactor:1,hasTouch:true});
  try{
   await p.goto(base+fixture);await ready(p);
   const initial=await box(p);const stateBefore=await p.evaluate(()=>p2.state().state.location);
   const full=p.getByRole('button',{name:'全螢幕',exact:true});assert(await full.isVisible());
   await full.click();await p.waitForFunction(()=>document.fullscreenElement===document.querySelector('.immersive-frame'));
   report.native.enter=await box(p);assert.equal(report.native.enter.owner,'immersive-frame');
   await screen(p,'native-fullscreen');
   await p.getByRole('button',{name:'音量',exact:true}).click();await p.getByLabel('音樂音量').fill('27');await p.getByRole('button',{name:'關閉',exact:true}).click();
   assert(await p.evaluate(()=>document.fullscreenElement===document.querySelector('.immersive-frame')));
   await p.getByRole('button',{name:'退出全螢幕',exact:true}).click();await p.waitForFunction(()=>document.fullscreenElement===null);
   report.native.exit=await box(p);assert.equal(report.native.exit.owner,null);assert.deepEqual(await p.evaluate(()=>p2.state().state.location),stateBefore);
   for(const [w,h] of [[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);const r=await box(p);assert.deepEqual(r.frame,[0,0,w,h]);assert.deepEqual(r.doc,[w,h,0,0]);assert.deepEqual(r.canvas.slice(0,4),[0,0,w,h]);assert.deepEqual(r.location,stateBefore);assert(r.dvh);report.viewport.push({w,h,...r});await screen(p,'viewport-'+w+'x'+h);
    // Real touch opening/closing and persisted volume on each layout.
    await p.getByRole('button',{name:'音量',exact:true}).tap();assert.equal(await p.getByLabel('音樂音量').inputValue(),'27');await p.getByRole('button',{name:'關閉',exact:true}).tap();
   }
   report.native.success=true;assert.equal(initial.owner,null);
   await p.evaluate(()=>p2.dispose());
  }finally{await context.close();save()}
  const denied=await setup({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1});
  try{const p=denied.page;await p.goto(base+fixture+'?policy=1');await ready(p);
   assert.equal(await p.evaluate(()=>document.fullscreenEnabled),false);assert(!(await p.getByRole('button',{name:'全螢幕',exact:true}).isVisible()));
   await p.getByRole('button',{name:'音量',exact:true}).tap();await p.getByRole('button',{name:'關閉',exact:true}).tap();assert.deepEqual((await box(p)).frame,[0,0,390,844]);await screen(p,'policy-denied');report.policy={success:true,enabled:false,immersive:true};await p.evaluate(()=>p2.dispose());
  }finally{await denied.context.close();save()}
  const rejected=await setup({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1});
  try{const p=rejected.page;await p.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.reject(new DOMException('Simulated per-device rejection','NotAllowedError'));});await p.goto(base+fixture);await ready(p);
   const button=p.getByRole('button',{name:'全螢幕',exact:true});assert(await button.isVisible());await button.tap();await button.waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>document.fullscreenElement),null);assert(await p.getByRole('status').filter({hasText:'無法切換全螢幕'}).isVisible());
   report.rejection={success:true,simulated:true,actualFullscreen:false};await screen(p,'request-rejected');await p.evaluate(()=>p2.dispose());
  }finally{await rejected.context.close();save()}
  const app=await setup({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1});
  try{const p=app.page;await p.goto(base+prefix+'web/development-center/');const link=await p.locator('link[rel=manifest]').getAttribute('href');assert.equal(link,'./manifest.webmanifest');
   const actual=await p.evaluate(async()=>{const url=document.querySelector('link[rel=manifest]').href,r=await fetch(url),m=await r.json(),icons=await Promise.all(m.icons.map(async i=>{const path=new URL(i.src,url),r=await fetch(path),bitmap=await createImageBitmap(await r.blob());const dims=[bitmap.width,bitmap.height];bitmap.close();return {path:path.pathname,status:r.status,dims,type:r.headers.get('content-type')}}));return {url,status:r.status,type:r.headers.get('content-type'),manifest:m,launch:new URL(m.start_url,url).pathname,scope:new URL(m.scope,url).pathname,icons,registrationCount:(await navigator.serviceWorker.getRegistrations()).length};});
   assert.equal(actual.manifest.display,'standalone');assert.equal(actual.launch,prefix+'web/development-center/');assert.equal(actual.scope,actual.launch);assert.equal(actual.registrationCount,0);assert.deepEqual(actual.icons.map(i=>[i.status,i.dims]),[[200,[192,192]],[200,[512,512]]]);
   const cdp=await app.context.newCDPSession(p);const parsed=await cdp.send('Page.getAppManifest');const installability=await cdp.send('Page.getInstallabilityErrors').catch(e=>({unsupported:e.message}));report.manifest={success:true,...actual,cdpErrors:parsed.errors,installability};assert.equal((parsed.errors??[]).filter(e=>e.critical).length,0);
  }finally{await app.context.close();save()}
  assert.deepEqual(report.errors,[]);report.success=true;
 }catch(e){console.error(e.stack);report.failure=e.stack;process.exitCode=1}finally{save();await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
