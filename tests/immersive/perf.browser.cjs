// Matched, steady-state renderer measurements. Browser software GPU/emulated
// viewports are not physical-phone performance certification.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const n=fs.statSync(f).size;res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Content-Length':n});fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const report={cases:[],contract:null};
 try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();
 const url='http://127.0.0.1:'+server.address().port+'/tests/immersive/fixture.html';
 for(const [name,w,h,touch] of [['desktop1280',1280,900,false],['portrait',390,844,true]])for(const mode of ['legacy','immersive']){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:touch,hasTouch:touch}),page=await ctx.newPage();
  const start=Date.now();await page.goto(url+(mode==='legacy'?'?legacy=1':''),{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.p1?.stats()?.ready);const bootMs=Date.now()-start;
  await page.waitForTimeout(1400);
  const result=await page.evaluate(async()=>{
   const t=performance.now(),gaps=[];let last=null;
   await new Promise(resolve=>{const frame=ts=>{if(last!==null)gaps.push(ts-last);last=ts;if(ts-t>=4000)resolve();else requestAnimationFrame(frame)};requestAnimationFrame(frame)});
   gaps.sort((a,b)=>a-b);const m=window.p1.stats().map,c=document.querySelector('canvas.city-canvas'),resources=performance.getEntriesByType('resource');
   return {samples:gaps.length,p50:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.min(gaps.length-1,Math.floor(gaps.length*.95))],longFrames:gaps.filter(x=>x>50).length,
     canvas:[c.width,c.height],css:[c.clientWidth,c.clientHeight],cameraScale:m.camera.scale,mapResources:m.resources,requests:resources.length,transferBytes:resources.reduce((sum,r)=>sum+r.transferSize,0)};
  });
  report.cases.push({name,mode,bootMs,...result});
  if(name==='desktop1280'&&mode==='immersive'){
   await page.getByRole('button',{name:'音量',exact:true}).click();
   await page.locator('.imm-dialog').getByRole('slider',{name:'音樂音量'}).fill('31');
   await page.locator('.imm-dialog').getByRole('checkbox',{name:'全域靜音'}).check();
   await page.getByRole('button',{name:'關閉',exact:true}).click();
   const mapAudio=await page.evaluate(()=>window.p1.stats().map.audio);assert(mapAudio.muted);
   if(await page.getByRole('button',{name:'全螢幕',exact:true}).isVisible()){await page.getByRole('button',{name:'全螢幕',exact:true}).click();await page.waitForFunction(()=>!!document.fullscreenElement);await page.getByRole('button',{name:'退出全螢幕',exact:true}).click();}
   // Pure frame contract independent of player commands/results.
   await page.evaluate(()=>window.p1.dispose());
   await page.evaluate(async()=>{const {createImmersiveFrame}=await import('/src/immersive/frame.mjs');window.frameContract=createImmersiveFrame({container:document.querySelector('#progression-workshop')});window.confirmResult=window.frameContract.confirm('只驗證共用確認視窗，不會更改玩家資料。');});
   await page.getByRole('button',{name:'取消',exact:true}).click();assert.equal(await page.evaluate(()=>window.confirmResult),false);
   await page.evaluate(()=>{window.confirmResult=window.frameContract.confirm('驗證確認操作，不會更改玩家資料。');});await page.getByRole('button',{name:'確認',exact:true}).click();assert.equal(await page.evaluate(()=>window.confirmResult),true);
   const contract=await page.evaluate(async()=>{const f=window.frameContract,a=f.beginTransition('activity'),b=f.beginTransition('scene'),stale=a.commit(),aborted=a.signal.aborted,accepted=b.commit();let duplicateRejected=false;try{const {createImmersiveFrame}=await import('/src/immersive/frame.mjs');createImmersiveFrame({container:document.createElement('div')})}catch{duplicateRejected=true}f.dispose();return {stale,aborted,accepted,duplicateRejected,roots:document.querySelectorAll('.immersive-frame').length,overflow:document.documentElement.style.overflow}});
   assert.equal(contract.stale,false);assert.equal(contract.aborted,true);assert.equal(contract.accepted,true);assert.equal(contract.duplicateRejected,true);assert.equal(contract.roots,0);
   report.contract={...contract,mapAudio:{muted:mapAudio.muted,externalMusicActive:mapAudio.externalMusicActive},confirmCancel:true,confirmAccept:true};
  }else await page.evaluate(()=>window.p1.dispose());
  await ctx.close();
 }
 console.log(JSON.stringify(report,null,2));
 }finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
