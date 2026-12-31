// Actual Canvas sample and three-viewport isolated quality study, no official save.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs/promises');
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const base=args.base||'http://127.0.0.1:8097/web/development-center/',out=args.out||'/tmp/city-quality-browser';
const ids=['lossless','q95','q90'];const snap=p=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getCity?.());
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const launch={headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors']};if(!base.includes('127.0.0.1')&&process.env.HTTPS_PROXY)launch.proxy={server:process.env.HTTPS_PROXY};
 const browser=await chromium.launch(launch);const result=[];
 try{
 for(const [name,w,h,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!args.profile||x[0]===args.profile)){
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  await ctx.addInitScript(()=>{
   localStorage.setItem('wandao.development-center.city.stage4.v1',JSON.stringify({mapId:'radial',position:{x:768,y:490,direction:'down'},config:{time:'day',weather:'clear',autoDay:false,autoWeather:false}}));
   // Record actual tile sources per Canvas frame, and detect any mixed set.
   window.qualityFrames=[];let last=null;const fill=CanvasRenderingContext2D.prototype.fillRect,draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.classList.contains('city-canvas')&&this.fillStyle==='#172b32'){if(last){window.qualityFrames.push(last);if(qualityFrames.length>1500)qualityFrames.shift()}last={t:performance.now(),sources:[]}}return fill.apply(this,a)};
   CanvasRenderingContext2D.prototype.drawImage=function(img,...a){if(last&&this.canvas.classList.contains('city-canvas')){const u=img?.src??'';if(/\/maps\/(?:quality-study\/q(?:95|90)-|radial-formal-)[0-2]-[0-1]\.webp/.test(u))last.sources.push(u.includes('/q95-')?'q95':u.includes('/q90-')?'q90':'lossless')}return draw.call(this,img,...a)};
  });
  const page=await ctx.newPage(),requests=[],errors=[],http=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!(base.includes('127.0.0.1')&&r.url().endsWith('/release-info.json')))http.push([r.status(),r.url()])});
  const rec={name,checks:[],switch:[],movement:[]};result.push(rec);
  const ready=id=>page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter?.getCity?.();return s?.mapId===id&&s.ready&&s.spriteReady},id,{timeout:60000});
  const bar=page.locator('.city-quality-study'),canvas=page.locator('.city-canvas'),choose=id=>bar.locator('[data-quality="'+id+'"]').click();
  const waitGrade=id=>page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter.getCity();return s.tileQuality?.active===id&&!s.tileQuality.pending&&s.ready},id,{timeout:30000});
  const grade=async id=>{await choose(id);await waitGrade(id);await page.waitForTimeout(180);return (await snap(page)).tileQuality};
  await page.goto(base+'#city',{waitUntil:'domcontentloaded'});await ready('radial');const initial=await snap(page);assert.equal(initial.tileQuality.active,'lossless');assert.equal(initial.speed,135);assert.equal(requests.filter(u=>u.includes('/quality-study/')).length,0);assert.equal(await bar.locator('button').count(),3);rec.checks.push('default lossless, no alternative requests');
  await canvas.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+name+'-lossless.png'});
  for(const id of ['q95','q90','lossless','q95','q90','lossless']){
   const before=await snap(page);const q=await grade(id),after=await snap(page);assert.deepEqual(after.position,before.position);assert.equal(after.direction,before.direction);assert.deepEqual(after.camera,before.camera);assert.equal(after.speed,135);assert.equal(after.config.size,80);assert.equal(after.resources.tiles.errors.length,0);assert.equal(after.tileQuality.error,'');
   rec.switch.push({id,ms:q.switchMs,bytes:q.bytes,reduction:q.reduction,loaded:after.resources.tiles.loaded});
   if(rec.switch.length<=2){await canvas.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+name+'-'+id+'.png'})}
  }
  rec.checks.push('six atomic switches, preserved position/direction/camera');
  // Every grade follows identical real walking route across x=1024 and y=512.
  const controls=page.locator('details.city-controls');if(!await controls.evaluate(e=>e.open))await controls.locator(':scope > summary').click();
  for(const id of ids){
   await page.getByRole('button',{name:'重置測試位置',exact:true}).click();await grade(id);await page.evaluate(()=>{qualityFrames.length=0});
   await page.getByRole('button',{name:'地圖',exact:true}).click();await page.locator('.city-map-legend button[data-door-id=residence]').click();
   await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getCity();return s.moving});
   // Record actual frame intervals over the first ~3s of the same route.
   const start=await snap(page);await sleep(3000);const end=await snap(page);
   await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getCity();return !s.moving&&s.position.x>1024&&s.position.y>512},{},{timeout:25000});
   const frames=await page.evaluate(()=>qualityFrames.slice());assert.ok(frames.length>20);assert.ok(frames.every(f=>new Set(f.sources).size<=1));assert.ok(frames.some(f=>f.sources.includes(id)));assert.ok(frames.every(f=>f.sources.every(x=>x===id)));
   const deltas=frames.slice(1).map((f,j)=>f.t-frames[j].t).filter(x=>x>0).sort((a,b)=>a-b);
   rec.movement.push({id,frames:frames.length,meanMs:deltas.reduce((a,b)=>a+b,0)/deltas.length,p95:deltas[Math.floor(deltas.length*.95)],distance:end.frames.distance-start.frames.distance,final:(await snap(page)).position,emptyFrames:frames.filter(f=>!f.sources.length).length});
   await canvas.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+name+'-'+id+'-boundary.png'});
  }
  rec.checks.push('three grades walked across tile boundaries, only one grade/frame');
  // Rapid replacement and switch during an active route.
  await page.getByRole('button',{name:'重置測試位置',exact:true}).click();await grade('lossless');await page.evaluate(()=>qualityFrames.length=0);
  await page.getByRole('button',{name:'地圖',exact:true}).click();await page.locator('.city-map-legend button[data-door-id=residence]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getCity().moving);
  await choose('q95');await choose('q90');await waitGrade('q90');const moving=await snap(page);assert.ok(moving.moving||moving.position.x>1024);await page.waitForFunction(()=>!window.WandaoDevelopmentCenter.getCity().moving,{}, {timeout:25000});const frames=await page.evaluate(()=>qualityFrames.slice());assert.ok(frames.every(f=>new Set(f.sources).size<=1));assert.ok(frames.every(f=>f.sources.length>0));rec.checks.push('rapid and moving switch no mixed/empty frames');
  await page.locator('[data-city-control=mapId]').selectOption('academy-01');await ready('academy-01');assert.equal((await snap(page)).speed,180);assert.equal(await bar.isVisible(),false);
  await page.locator('[data-city-control=mapId]').selectOption('radial');await ready('radial');assert.equal((await snap(page)).tileQuality.active,'lossless');assert.equal((await snap(page)).speed,135);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.equal(errors.length,0);assert.equal(http.length,0);rec.checks.push('academy unaffected and return default, no errors');
  await ctx.close();console.log(JSON.stringify(rec));await fs.writeFile(out+'/'+name+'.json',JSON.stringify(rec,null,2));
 }
 }finally{await browser.close();await fs.writeFile(out+'/results.json',JSON.stringify(result,null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
