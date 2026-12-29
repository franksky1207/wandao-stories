/** Stage 3 targeted browser acceptance; no formal save/transaction writes.
 * NODE_PATH=/tmp/city3-browser/node_modules CHROME_BIN=/tmp/chromium node tests/main-city/stage3-browser.cjs --base=... --out=... [--expected-sha=...] [--natural=true]
 * --natural=true verifies a full real source ending while a feature overlay is open.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const base=(arg('base')||'http://127.0.0.1:8079/web/development-center/').split('#')[0];
const out=arg('out')||'/tmp/city3-browser-results';
const expectedSha=arg('expected-sha'),natural=arg('natural')==='true';
const profiles=arg('profile')?[arg('profile')]:['desktop','portrait','landscape'];
const result={base,expectedSha,natural,scope:'Real Chromium, simulated desktop/mobile viewport and CDP touch; not physical Safari/iPhone. Test-center fixture only.',checks:[],pageErrors:[],failedRequests:[],httpErrors:[]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const stat=p=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getCity?.());
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function must(a,msg){assert.ok(a,msg)}
async function main(){
 await fs.mkdir(out,{recursive:true});let browser;
 const record=(name,ok,detail)=>{result.checks.push({name,ok,detail});console.log(name,ok?'PASS':'FAIL',ok?'':JSON.stringify(detail).slice(0,500));};
 const test=async(name,fn)=>{try{record(name,true,await fn())}catch(e){record(name,false,String(e.stack||e))}};
 try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 result.version=await browser.version();
 for(const cfg of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>profiles.includes(x[0]))){
  const [name,width,height,touch]=cfg,context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});
  await context.addInitScript(()=>{
   // A legacy comparison save must not override the accepted stage-3 rules.
   if(!localStorage.getItem('wandao.development-center.city.stage3.v1'))localStorage.setItem('wandao.development-center.city.stage2.v1',JSON.stringify({mapId:'mixed',position:{x:5000,y:5000,direction:'up'},config:{mapId:'mixed',gender:'male',size:48,density:'fixed',time:'night',weather:'rain',auto:false,audio:'steps',shortcut:'direct',mapMode:'view',returnMode:'origin'}}));
   // Observe actual Canvas draw calls. Only count frame completion when the
   // stage-3 diagnostics say a stable decoded character is active. Never alter rendering.
   const observed={frames:0,withSprite:0,withoutSprite:0,legacyDots:0,paths:{},active:false,current:null};
   window.__city3DrawObservation=observed;
   const isCity=c=>c?.canvas?.classList?.contains('city-canvas');
   const ctx=CanvasRenderingContext2D.prototype,st=ctx.setTransform,draw=ctx.drawImage,arc=ctx.arc;
   function finalize(f){if(!f||!f.enabled)return;observed.frames++;if(f.hero)observed.withSprite++;else observed.withoutSprite++;}
   ctx.setTransform=function(...a){if(isCity(this)){finalize(observed.current);observed.current={enabled:observed.active,hero:false}}return st.apply(this,a)};
   ctx.drawImage=function(img,...a){if(isCity(this)&&observed.current?.enabled){const src=img?.currentSrc||img?.src||'';if(src.includes('/assets/main-city/characters/')&&src.includes('.webp')){observed.current.hero=true;const leaf=src.split('/').pop();observed.paths[leaf]=(observed.paths[leaf]||0)+1;}}return draw.call(this,img,...a)};
   ctx.arc=function(...a){if(isCity(this)&&observed.current?.enabled&&Math.abs(a[2]-8)<.01&&this.fillStyle.toLowerCase()==='#efe7b8')observed.legacyDots++;return arc.apply(this,a)};
   window.__city3ResetDrawing=()=>{observed.frames=observed.withSprite=observed.withoutSprite=observed.legacyDots=0;observed.paths={};observed.current=null;observed.active=true;};
  });
  const page=await context.newPage();
  page.on('pageerror',e=>result.pageErrors.push({name,error:String(e)}));
  page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')result.failedRequests.push({name,url:r.url(),error:r.failure()?.errorText})});
  page.on('response',r=>{if(r.status()>=400)result.httpErrors.push({name,url:r.url(),status:r.status()})});
  const canvas=page.locator('.city-canvas').first(),ui=page.locator('.city-ui'),feature=ui.locator('.city-feature-overlay'),button=t=>ui.getByRole('button',{name:t,exact:true});
  const control=k=>page.locator('[data-city-control="'+k+'"]').first();
  const ready=()=>page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getCity?.();return s?.ready&&s.spriteReady&&s.resources?.sprites?.loaded>=16},null,{timeout:60000});
  const audioReady=()=>page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter?.getCity?.()?.audio;return a?.unlocked&&a.track?.playing&&a.track.position>.12},null,{timeout:60000});
  const controlsOpen=async()=>{const d=ui.locator('details.city-controls');if(!(await d.evaluate(x=>x.open)))await d.locator('summary').click()};
  const change=async(k,v)=>{await controlsOpen();await control(k).selectOption(v)};
  const toggle=async(k,v)=>{await controlsOpen();await control(k).setChecked(v)};
  const reset=async()=>{await controlsOpen();await button('重置測試位置').click();await sleep(100)};
  const shot=label=>page.screenshot({path:path.join(out,name+'-'+label+'.png'),animations:'disabled'});
  const returnDoor=()=>button('返回主城').click();
  const quick=async(id)=>{const door=(await stat(page)).doors.find(x=>x.id===id);must(door,'unknown door '+id);await button('功能').click();const choices=ui.locator('.city-quick-list button');assert.equal(await choices.count(),8);await choices.filter({hasText:door.label}).first().click();return door};
  const nearEntry=async()=>{const near=ui.locator('.city-near');await near.waitFor({state:'visible'});await near.click();await feature.waitFor({state:'visible',timeout:18000})};
  const gesture=async(dx,dy,ms=220)=>{
   await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox(),s=await stat(page);
   const px=box.x+(s.position.x-s.camera.x)*s.camera.scale,py=box.y+(s.position.y-s.camera.y)*s.camera.scale;
   // Gesture can start anywhere within canvas; pick a point visibly within viewport.
   const lowX=Math.max(20,box.x+60),highX=Math.min(width-20,box.x+box.width-60);
   const lowY=Math.max(55,box.y+50),highY=Math.min(height-55,box.y+box.height-50);
   const x=Math.round(Math.max(lowX,Math.min(highX,px))),y=Math.round(Math.max(lowY,Math.min(highY,py)));
   if(touch){const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
   else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await sleep(ms);await page.mouse.up();}
   await sleep(100);return stat(page);
  };
  try{
   await page.goto(base+'#city',{waitUntil:'domcontentloaded',timeout:60000});await ready();
   if(expectedSha&&name==='desktop')await test('public source SHA',async()=>{const info=await page.evaluate(async()=>fetch(new URL('./release-info.json',location.href)).then(r=>r.json()));assert.equal(info.sourceCommit,expectedSha);return info.sourceCommit});
   await test(name+' accepted defaults, legacy ignored and UI simplified',async()=>{
    const s=await stat(page),actual=s.config;assert.equal(s.mapId,'radial');assert.equal(s.speed,135);for(const [k,v] of Object.entries({size:80,density:'rich',autoDay:true,autoWeather:true,bgmMode:'auto',shortcut:'route',mapMode:'route',returnMode:'door',audio:'ambient'}))assert.equal(actual[k],v,k);
    assert.equal(s.doors.length,8);assert.equal(s.resources.sprites.loaded,16);assert.equal(s.resources.sprites.decodedBytes,1048576);
    for(const k of ['mapId','size','density','shortcut','mapMode','returnMode','audio'])assert.equal(await control(k).count(),0,k+' retired choice');
    for(const k of ['gender','time','weather','autoDay','autoWeather','bgmMode','music','sfx','muted'])assert.equal(await control(k).count(),1,k+' retained choice');
    const box=await canvas.boundingBox(),vp=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));must(box.width>=200&&box.height>=100);must(vp.scroll<=vp.w+1,'horizontal overflow');await shot('initial');return {actual,box,vp,position:s.position,speed:s.speed,resources:s.resources};
   });
   await test(name+' four-direction actual drawing, gender switching, movement rate',async()=>{
    await reset();await controlsOpen();await page.evaluate(()=>window.__city3ResetDrawing());
    const observations=[];
    for(const gender of ['male','female','male','female']){
     await change('gender',gender);
     // Rapid subsequent real input may occur while the new gender is decoding.
     for(const [dx,dy,dir] of [[40,0,'right'],[-40,0,'left'],[0,40,'down'],[0,-40,'up']]){
      const a=await stat(page),b=await gesture(dx,dy,210);
      assert.equal(b.direction,dir);assert.equal(b.moving,false);must(distance(a.position,b.position)>4,'did not move '+dir);const moved=b.frames.distance-a.frames.distance,elapsed=b.frames.elapsed-a.frames.elapsed;
      must(elapsed>0&&moved/elapsed<=135.2,'exceeded new speed');observations.push({gender,dir,moved,elapsed,ratio:moved/elapsed,loaded:b.resources.sprites.loaded,fallbacks:b.spriteFallbacks});
     }
     await page.waitForFunction(g=>{const s=window.WandaoDevelopmentCenter.getCity();return s.config.gender===g&&s.spriteReady&&!s.pendingGender},gender,{timeout:30000});
    }
    await sleep(150);const drawing=await page.evaluate(()=>window.__city3DrawObservation),s=await stat(page);
    assert.equal(s.spriteFallbacks,0);assert.equal(drawing.legacyDots,0);assert.equal(drawing.withoutSprite,0);must(drawing.withSprite>50,'actual character images not observed');
    for(const gender of ['male','female'])for(const dir of ['right','left','down','up'])must(Object.keys(drawing.paths).some(k=>k.startsWith(gender+'-'+dir+'-')),'did not draw '+gender+dir);
    assert.equal(s.resources.sprites.loaded,32);assert.equal(s.resources.sprites.decodedBytes,2097152);assert.deepEqual(s.resources.sprites.errors,[]);
    return {observations,drawing:{...drawing,current:null},spriteFallbacks:s.spriteFallbacks,sprites:s.resources.sprites};
   });
   await test(name+' audio starts on gesture, manual weather, mute and volume',async()=>{
    await audioReady();let a=(await stat(page)).audio;assert.equal(a.selection,'auto');assert.equal(a.track.loop,false);assert.equal(a.metrics.engineCreates,1);assert.equal(a.metrics.steps,0);
    await toggle('autoDay',false);await toggle('autoWeather',false);await change('time','night');await change('weather','rain');await sleep(250);let s=await stat(page);
    assert.equal(s.config.time,'night');assert.equal(s.config.weather,'rain');assert.equal(s.config.autoDay,false);assert.equal(s.config.autoWeather,false);assert.ok(s.audio.ambient);
    const before=s.audio.track.position;await toggle('muted',true);await sleep(500);s=await stat(page);must(s.audio.muted);assert.equal(s.audio.ambient,false);assert.equal(s.audio.track.musicVolume,0);must(s.audio.track.position>=before+.2,'muted timeline should advance');
    await toggle('muted',false);await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getCity().audio.ambient);await toggle('autoDay',true);await toggle('autoWeather',true);return {initial:a,after:(await stat(page)).audio};
   });
   await test(name+' map routes to door, approach confirmation and return',async()=>{
    await reset();let start=await stat(page);await button('地圖').click();const panel=ui.locator('.city-map-overlay');await panel.waitFor({state:'visible'});const marks=panel.locator('.city-map-door');assert.equal(await marks.count(),8);for(const b of await marks.all())must(await b.isEnabled());await shot('map');const d=start.doors[0];await marks.filter({hasText:d.label}).first().click();let s=await stat(page);must(distance(start.position,s.position)<120,'map instantly teleported');assert.equal(s.feature,null);
    await page.waitForFunction(id=>{const a=window.WandaoDevelopmentCenter.getCity();return a.near?.id===id&&!a.moving&&a.path.length===0},d.id,{timeout:20000});
    await nearEntry();s=await stat(page);assert.equal(s.feature.id,d.id);assert.ok(s.paused&&!s.audio.ambient&&s.audio.track.playing);await returnDoor();await feature.waitFor({state:'hidden'});s=await stat(page);must(distance(s.position,d)<2);return {start:start.position,door:d,return:s.position,track:s.audio.track};
   });
   await test(name+' route path can be canceled by manual movement',async()=>{
    await reset();const start=await stat(page),d=start.doors.at(-1);await quick(d.id);await sleep(160);let s=await stat(page);assert.equal(s.feature,null);must(s.path.length>0);await gesture(-45,0,200);s=await stat(page);assert.equal(s.path.length,0);assert.equal(s.feature,null);return {door:d.id,position:s.position};
   });
   await test(name+' entry/return audio & scene pause, retained buffers',async()=>{
    await reset();await audioReady();
    // Explicit single-track audition proves eight entries cannot restart/advance the tune.
    const values=await control('bgmMode').locator('option').evaluateAll(x=>x.map(y=>y.value));assert.equal(values[0],'auto');must(values.length>=3);const chosen=values[1];
    await change('bgmMode',chosen);await page.waitForFunction(id=>{const a=window.WandaoDevelopmentCenter.getCity().audio;return a.selection===id&&a.track?.trackId===id&&a.track.playing&&a.track.loop},chosen,{timeout:60000});
    const marks=(await stat(page)).doors,visits=[];const routeOrder=['activity','workshop','contest','arcade','residence','shop','battle','library'];const ids=name==='desktop'?routeOrder:['activity'];
    for(const id of ids){
     const before=await stat(page),door=await quick(id),transit=await stat(page);must(distance(before.position,door)<120||distance(before.position,transit.position)<100,'shortcut jumped to '+id);
     await feature.waitFor({state:'visible',timeout:25000});const active=await stat(page);assert.equal(active.feature.id,id);assert.equal(active.audio.selection,chosen);assert.equal(active.audio.track.trackId,chosen);assert.equal(active.audio.metrics.trackStarts,before.audio.metrics.trackStarts,'track restarted at '+id);assert.equal(active.audio.metrics.engineCreates,1);must(active.audio.track.playing&&!active.audio.ambient&&active.paused);
     const frozenFrames=active.spriteDraws,frozenSamples=active.frames.samples;await sleep(350);const inside=await stat(page);assert.equal(inside.spriteDraws,frozenFrames,'scene still rendering');assert.equal(inside.frames.samples,frozenSamples);must(inside.audio.track.position>active.audio.track.position+.18||active.audio.track.position>active.audio.track.duration-.5,'BGM clock stalled');
     if(id==='shop'){
      await ui.locator('.city-appearance-filter').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 120/);must(await ui.getByRole('button',{name:/已持有.*前往私人住宅更換|購買（第6階段接線）/}).first().isDisabled());
      await ui.getByRole('button',{name:'住宅商品',exact:true}).click();await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 40/);await ui.getByLabel('持有狀態篩選').selectOption('owned');assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 2/);await ui.getByLabel('持有狀態篩選').selectOption('all');await shot(id);
     }
     if(id==='residence'){
      await ui.locator('.city-home-background').waitFor({state:'visible'});await page.waitForFunction(()=>['.city-home-background','.city-home-person'].every(sel=>{const x=document.querySelector(sel);return x?.complete&&x.naturalWidth>0}));assert.equal(await ui.getByRole('button',{name:/購買/}).count(),0);await shot(id);
      await ui.getByRole('button',{name:'我的造型',exact:true}).click();await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 3/);
      await ui.getByRole('button',{name:'下一件',exact:true}).click();await ui.getByRole('button',{name:'試換此造型（僅示意）',exact:true}).click();await ui.getByRole('button',{name:'目前住宅',exact:true}).click();await ui.locator('.city-home-person').waitFor({state:'visible'});must((await ui.locator('.city-home-person').getAttribute('src')).includes('/01/01/'));
      await ui.getByRole('button',{name:'我的住宅',exact:true}).click();await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 2/);await ui.getByRole('button',{name:'下一件',exact:true}).click();await ui.getByRole('button',{name:'試換此住宅（僅示意）',exact:true}).click();await ui.getByRole('button',{name:'目前住宅',exact:true}).click();must((await ui.locator('.city-home-background').getAttribute('src')).endsWith('/21.webp'));assert.equal(await ui.getByRole('button',{name:/購買/}).count(),0)
     }
     await returnDoor();await feature.waitFor({state:'hidden'});const after=await stat(page);must(distance(after.position,door)<2,'not returned to original door');assert.equal(after.audio.track.trackId,chosen);assert.equal(after.audio.metrics.trackStarts,before.audio.metrics.trackStarts);assert.equal(after.audio.metrics.engineCreates,1);assert.equal(after.resources.sprites.decodedBytes,before.resources.sprites.decodedBytes);assert.equal(after.audio.metrics.steps,0);must(after.audio.track.playing&&after.audio.ambient);visits.push({id,before:{position:before.position,track:before.audio.track.position},active:{position:active.position,track:active.audio.track.position,draws:active.spriteDraws},inside:{track:inside.audio.track.position,draws:inside.spriteDraws},after:{position:after.position,track:after.audio.track.position,metrics:after.audio.metrics,sprites:after.resources.sprites}});
    }
    if(name==='desktop')assert.equal(marks.length,visits.length);
    return {chosen,visits};
   });
   await test(name+' audition all tracks then restore auto',async()=>{
    const values=await control('bgmMode').locator('option').evaluateAll(x=>x.map(y=>y.value));const seen=[];
    for(const id of values.filter(x=>x!=='auto')){await change('bgmMode',id);await page.waitForFunction(id=>{const a=window.WandaoDevelopmentCenter.getCity().audio;return a.track?.trackId===id&&a.track.playing&&a.track.loop&&a.selection===id},id,{timeout:60000});const s=await stat(page);assert.equal(s.audio.metrics.engineCreates,1);seen.push({id,duration:s.audio.track.duration,position:s.audio.track.position,cache:s.audio.track.metrics.musicCache})}
    await change('bgmMode','auto');await page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter.getCity().audio;return a.selection==='auto'&&!a.track?.loop&&a.track?.playing},{},{timeout:60000});const s=await stat(page);assert.equal(s.audio.metrics.steps,0);return {seen,auto:s.audio};
   });
   if(natural&&name==='desktop')await test('desktop natural BGM end advances within feature overlay',async()=>{
    await reset();await quick('activity');await feature.waitFor({state:'visible',timeout:25000});const before=await stat(page),a=before.audio;must(a.track.playing&&a.selection==='auto'&&!a.track.loop);const remain=Math.max(0,a.track.duration-a.track.position);
    await page.waitForFunction(prev=>{const s=window.WandaoDevelopmentCenter.getCity();return s.feature&&s.audio.metrics.rotations>prev&&s.audio.track.playing},a.metrics.rotations,{timeout:(remain+20)*1000});
    const after=await stat(page),b=after.audio;assert.notEqual(b.track.trackId,a.track.trackId);assert.equal(b.metrics.engineCreates,1);assert.equal(after.spriteDraws,before.spriteDraws);assert.equal(b.ambient,false);await returnDoor();return {remainingSeconds:remain,before:a,after:b,afterReturn:(await stat(page)).audio};
   });
   await test(name+' immersion and navigation cleanup',async()=>{
    await button('沉浸試玩').click();must(await ui.evaluate(x=>x.classList.contains('city-immersive')));await shot('immersive');await button('退出沉浸').click();
    await page.locator('[data-nav="home"]').first().click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getView?.()==='home'&&!window.WandaoDevelopmentCenter?.getCity?.());assert.equal(await canvas.count(),0);
    for(const key of ['audio','battle','art','contest','effects','interaction'])must(await page.locator('[data-nav="'+key+'"]').count()>0,'missing '+key);
    await page.locator('[data-nav="city"]').first().click();await ready();const s=await stat(page);assert.equal(s.audio.metrics.engineCreates,0);assert.equal(s.spriteFallbacks,0);return {ready:s.ready,existingNav:6,sprites:s.resources.sprites};
   });
  }catch(e){record(name+' fatal',false,String(e.stack||e))}
  finally{await context.close()}
 }
 record('page JS exceptions',result.pageErrors.length===0,result.pageErrors);
 }catch(e){result.error=String(e.stack||e)}
 finally{if(browser)await browser.close();result.ok=!result.error&&result.checks.length>0&&result.checks.every(c=>c.ok);await fs.writeFile(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');console.log('TOTAL',result.checks.filter(c=>c.ok).length,result.checks.length,'error',result.error,'http',result.httpErrors.length,'requestFailures',result.failedRequests.length);if(!result.ok)process.exitCode=1}
}
main();
