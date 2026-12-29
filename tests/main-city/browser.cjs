/** Browser acceptance (source checkout served at repo root OR actual release).
 * node tests/main-city/browser.cjs --base=http://127.0.0.1:8079/web/development-center/ --out=/tmp/city-browser
 * node tests/main-city/browser.cjs --base=https://franksky1207.github.io/wandao-stories/test/web/development-center/ --expected-sha=<source sha> --out=/tmp/city-public
 * Chromium CDP touch events test browser touch input; simulated viewport != physical device/iPhone/Safari.
 */
const assert=require('node:assert/strict'), fs=require('node:fs/promises'), path=require('node:path');
const {chromium,webkit}=require('playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const base=(arg('base')||'http://127.0.0.1:8079/web/development-center/').split('#')[0];
const output=arg('out')||'/tmp/city-browser';
const expectedSha=arg('expected-sha');
const engine=arg('engine')||'chromium';
const limit=arg('quick')==='true';
const targeted=arg('targeted')==='true';
const results={engine,base,expectedSha,scope:'Real browser, emulated mobile viewports/touch; physical mobile/Safari NOT tested. No true gameplay/save writes.',checks:[],pageErrors:[],failedRequests:[],httpErrors:[]};
const city=()=>window.WandaoDevelopmentCenter?.getCity?.();
const stat=p=>p.evaluate(city);
const delta=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function run(){
 await fs.mkdir(output,{recursive:true});
 let browser;
 try{
  browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{headless:true}:{headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
  results.version=await browser.version();
  const contexts=[];
  const check=(name,ok,detail)=>{results.checks.push({name,ok:Boolean(ok),detail});};
  const step=async(name,fn)=>{try{const result=await fn();check(name,true,result);}catch(e){check(name,false,String(e.stack||e));}};
  const profiles=[['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]];
  for(const [name,w,h,touch] of profiles){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch&&engine==='chromium',deviceScaleFactor:1}); contexts.push(ctx);
   const page=await ctx.newPage();page.on('pageerror',e=>results.pageErrors.push({name,error:String(e)}));
   page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')results.failedRequests.push({name,url:r.url(),error:r.failure()?.errorText});});
   page.on('response',r=>{if(r.status()>=400)results.httpErrors.push({name,url:r.url(),status:r.status()});});
   const canvas=page.locator('.city-canvas').first();
   const select=key=>page.locator('[data-city-control="'+key+'"]').first();
   const ui=page.locator('.city-ui');
   const button=text=>ui.getByRole('button',{name:text,exact:true});
   const featureReturn=()=>button('返回主城');
   const waitReady=async()=>{await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getCity?.();return s?.ready&&s?.resources?.sprites?.loaded>0;},null,{timeout:60000});await canvas.waitFor({state:'visible',timeout:15000});};
   const change=async(key,value)=>{const c=select(key); await c.waitFor({state:'visible',timeout:3000});await c.selectOption(value);await page.waitForTimeout(70);};
   const values=async key=>select(key).locator('option').evaluateAll(a=>a.map(x=>x.value));
   const shot=async label=>page.screenshot({path:path.join(output,name+'-'+label+'.png'),animations:'disabled'});
   try{
   await page.goto(base+'#city',{waitUntil:'domcontentloaded',timeout:30000});await waitReady();
   if(name==='desktop'&&expectedSha){await step('source SHA',async()=>{let data=await page.evaluate(async()=>fetch(new URL('./release-info.json',location.href)).then(x=>x.json()));assert.equal(data.sourceCommit,expectedSha);return data.sourceCommit;});}
   await step(name+' route and viewport',async()=>{
    const box=await canvas.boundingBox(),s=await stat(page),dw=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth}));assert.ok(box&&box.width>200&&box.height>120);assert.ok(dw.doc<=dw.width+1);assert.ok(s.ready);await shot('initial');return {box,viewport:dw,mapId:s.mapId,position:s.position,resource:s.resources};});
   await step(name+' warm frame timing',async()=>{await sleep(5000);const s=await stat(page);assert.ok(s.frames.samples>30);return {frames:s.frames,resources:s.resources,viewport:s.viewport};});
   await step(name+' frames and gesture',async()=>{
    let original=(await stat(page)).position, moved=false;
    const box=await canvas.boundingBox(),s=await stat(page),c=s.camera;
    const x=Math.round(box.x+(s.position.x-s.camera.x)*(s.camera.scale||1)),y=Math.round(box.y+(s.position.y-s.camera.y)*(s.camera.scale||1));
    if(engine==='chromium'&&touch){
     const cdp=await ctx.newCDPSession(page);
     for(const [dx,dy] of [[50,0],[-50,0],[0,50],[0,-50]]){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});
      await sleep(550); await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await sleep(100);if(delta(original,(await stat(page)).position)>8){moved=true;break;}
     }
     await cdp.detach();
    }else{
     for(const [dx,dy] of [[50,0],[-50,0],[0,50],[0,-50]]){await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:5});await sleep(550);await page.mouse.up();await sleep(100);if(delta(original,(await stat(page)).position)>8){moved=true;break;}}
    }
    const end=(await stat(page)).position;await sleep(400);const later=(await stat(page));
    assert.ok(moved,'real pointer drag did not move character');assert.ok(delta(end,later.position)<=2,'release should stop movement');assert.equal(later.moving,false);assert.ok(later.frames.samples>0);return {original,end,later:later.position,direction:later.direction,touch};
   });
   if(!targeted&&(!limit||name==='desktop')){
   // Candidate switches, all real selects, no hidden state mutation.
   for(const key of ['mapId','gender','size','density','time','weather','shortcut','mapMode','returnMode']){
    await step(name+' candidate '+key,async()=>{const opts=await values(key);assert.ok(opts.length>=2,key+' requires alternatives');const observations=[];for(const v of opts){await change(key,v);await waitReady();let s=await stat(page);observations.push({value:v,map:s.mapId,config:s.config?.[key],direction:s.direction,resources:s.resources});if(key==='mapId')await shot('map-'+v.replace(/[^a-zA-Z0-9_-]/g,'_'));if(key==='mapId')assert.equal(s.mapId,v);else assert.equal(String(s.config?.[key]),key==='weather'&&v==='cloudy'&&s.config?.weather==='cloud'?'cloud':String(v));}return observations;});
   }
   }
   await step(name+' map read-only, route and true entry',async()=>{
    await change('mapMode','view');await button('地圖').click();const overlay=ui.locator('.city-map-overlay');await overlay.waitFor({state:'visible'});assert.ok(await overlay.locator('.city-map-player').isVisible());const doors=overlay.locator('.city-map-door');assert.ok(await doors.count()>=7);for(const b of await doors.all())assert.ok(await b.isDisabled());
    await shot('map');await button('關閉地圖').click();await change('mapMode','route');await button('地圖').click();await overlay.waitFor({state:'visible'});
    await doors.first().click();await page.waitForTimeout(300);assert.ok(!(await overlay.isVisible()));const routed=await stat(page);assert.ok(routed.moving||routed.path?.length||routed.feature||routed.near,'map route did not request navigation or arrive');
    // reset for deterministic fresh shortcut comparisons
    if(routed.feature){await featureReturn().click();}await button('重置測試位置').click();return {doors:await doors.count(),routed:{position:routed.position,path:routed.path,feature:routed.feature}};
   });
   await step(name+' direct shortcut, feature pause and return policies',async()=>{
    await change('shortcut','direct');await change('returnMode','origin');let before=await stat(page);
    await button('功能').click();const q=ui.locator('.city-quick-list button');assert.ok(await q.count()>=7);
    await q.first().click();await ui.locator('.city-feature-overlay').waitFor({state:'visible'});let active=await stat(page);assert.ok(active.feature);assert.ok(active.paused);const startCount=active.entryCount;
    const tabs=ui.locator('.city-feature-tabs button');assert.ok(await tabs.count()>0);await tabs.last().click();assert.equal((await stat(page)).entryCount,startCount);
    await shot('feature');await featureReturn().click();await ui.locator('.city-feature-overlay').waitFor({state:'hidden'});let after=await stat(page);assert.ok(!after.feature);assert.ok(delta(before.position,after.position)<2,'origin policy must return to original position');assert.ok(after.returnCount>before.returnCount);
    await change('returnMode','door');await button('功能').click();await q.first().click();await featureReturn().click();await ui.locator('.city-feature-overlay').waitFor({state:'hidden'});after=await stat(page);const door=after.doors?.[0];assert.ok(door&&delta(after.position,door)<=15,'door policy should return to selected entrance');
    return {entryCount:after.entryCount,returnCount:after.returnCount,origin:before.position,door:after.position};
   });
   await step(name+' routed shortcut & manual entrance',async()=>{
    await button('重置測試位置').click();await change('shortcut','route');const first=await stat(page);await button('功能').click();await ui.locator('.city-quick-list button').first().click();
    // Observe automatic navigation into feature instead of treating setTimeout as success.
    await ui.locator('.city-feature-overlay').waitFor({state:'visible',timeout:45000});const active=await stat(page);assert.ok(active.feature&&active.entryCount>first.entryCount);await featureReturn().click();const near=ui.locator('.city-near');await near.waitFor({state:'visible',timeout:3000});assert.equal((await stat(page)).feature??null,null);await page.waitForTimeout(200);assert.equal((await stat(page)).feature??null,null,'simply being near door must not re-enter');await near.click();await ui.locator('.city-feature-overlay').waitFor({state:'visible'});await featureReturn().click();return {entryCount:(await stat(page)).entryCount};
   });
   await step(name+' audio and immersive controls',async()=>{
    const audioEvidence=[];await change('audio','music');await page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter?.getCity?.()?.audio;return a?.unlocked&&a.track?.playing&&a.track.position>0.05},null,{timeout:25000});audioEvidence.push((await stat(page)).audio);await change('audio','ambient');await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity?.()?.audio?.ambient);audioEvidence.push((await stat(page)).audio);await change('shortcut','direct');await button('功能').click();await ui.locator('.city-quick-list button').first().click();await ui.locator('.city-feature-overlay').waitFor({state:'visible'});let suspended=(await stat(page)).audio;assert.ok(suspended.paused&&!suspended.ambient&&!suspended.track?.playing);audioEvidence.push(suspended);await featureReturn().click();await page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter?.getCity?.()?.audio;return a?.ambient&&a.track?.playing});audioEvidence.push((await stat(page)).audio);await change('audio','steps');await page.waitForTimeout(120);audioEvidence.push((await stat(page)).audio);await change('audio','silent');await page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter?.getCity?.()?.audio;return !a?.ambient&&!a?.track?.playing});audioEvidence.push((await stat(page)).audio);
    await select('muted').check();assert.ok(await select('muted').isChecked());await select('muted').uncheck();await select('auto').check();assert.equal((await stat(page)).config?.auto,true);await select('auto').uncheck();assert.equal((await stat(page)).config?.auto,false);
    await button('沉浸試玩').click();assert.ok(await ui.evaluate(x=>x.classList.contains('city-immersive')));await shot('immersive');await button('退出沉浸').click();
    // restore controls disclosure if immersive mode collapses them.
    const details=ui.locator('details.city-controls');if(!(await details.evaluate(x=>x.open)))await details.locator('summary').click();
    return {controls:true,audioEvidence};
   });
   await step(name+' ground tap and invalid storage fallback',async()=>{
    await button('重置測試位置').click();await canvas.scrollIntoViewIfNeeded();await page.waitForTimeout(250);let start=await stat(page),success=false;
    for(const [dx,dy] of [[50,35],[-50,35],[50,-35],[-50,-35]]){
      const box=await canvas.boundingBox(),cur=await stat(page);
      const x=box.x+(cur.position.x-cur.camera.x)*(cur.camera.scale||1)+dx,y=box.y+(cur.position.y-cur.camera.y)*(cur.camera.scale||1)+dy;
      if(x<box.x+4||x>box.x+box.width-4||y<box.y+4||y>box.y+box.height-4||x<0||x>w||y<0||y>h)continue;
      if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
      await sleep(650);const after=await stat(page);
      if(after.feature){await featureReturn().click();continue;}
      if(delta(start.position,after.position)>10){success=true;break;}
    }
    assert.ok(success,'tap did not reach any neighboring ground point');
    await button('重置測試位置').click();const safe=(await stat(page)).position;
    // Corrupt only the prototype storage key (isolated failure injection); never write a formal save.
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('wandao.development-center.city.stage2.v1')||'{}'));saved.position={x:-100000,y:-100000,direction:'down'};
    // Separate context ensures active tab visibility/pagehide cannot overwrite malformed test data.
    const faultCtx=await browser.newContext({viewport:{width:w,height:h}});await faultCtx.addInitScript(data=>localStorage.setItem('wandao.development-center.city.stage2.v1',JSON.stringify(data)),saved);
    const other=await faultCtx.newPage();try{await other.goto(base+'#city');await other.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity?.()?.ready,null,{timeout:60000});const fallback=await stat(other);assert.ok(delta(safe,fallback.position)<2);return {safe,fallback:fallback.position};}finally{await faultCtx.close();}
   });
   await step(name+' position state reload',async()=>{const before=await stat(page);await sleep(250);await page.reload({waitUntil:'domcontentloaded'});await waitReady();const after=await stat(page);assert.equal(after.mapId,before.mapId);assert.ok(delta(before.position,after.position)<2,'saved position changed');assert.equal(after.direction,before.direction);return {before:before.position,after:after.position,direction:after.direction};});
   await step(name+' leave route cleanup',async()=>{await page.locator('[data-nav="home"]').first().click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getView?.()==='home'&&!window.WandaoDevelopmentCenter?.getCity?.());assert.equal(await canvas.count(),0);for(const key of ['audio','battle','art','contest','effects','interaction'])assert.ok(await page.locator('[data-nav="'+key+'"]').count()>0,'missing '+key);await page.locator('[data-nav="city"]').first().click();await waitReady();return {ready:(await stat(page)).ready};});
   }catch(e){check(name+' fatal',false,String(e.stack||e));}
   finally{await ctx.close();}
  }
  check('page JS exceptions',results.pageErrors.length===0,results.pageErrors);
 }catch(e){results.error=String(e.stack||e);}
 finally{if(browser)await browser.close();results.ok=!results.error&&results.checks.length>0&&results.checks.every(c=>c.ok);await fs.writeFile(path.join(output,'results.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));if(!results.ok)process.exitCode=1;}
}
run();
