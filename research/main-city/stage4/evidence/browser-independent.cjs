/** Stage 4 independent targeted browser acceptance.
 * NODE_PATH=/tmp/city4-browser/node_modules CHROME_BIN=/tmp/chromium node /tmp/city4-browser-accept.cjs --base=... --out=...
 * Supports --expected-sha=... after publication; --profile=... targeted rerun. Real Chromium, simulated mobile.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const base=(arg('base')||'http://127.0.0.1:8079/web/development-center/').split('#')[0];
const out=arg('out')||'/tmp/city4-browser-results';
const expectedSha=arg('expected-sha'),only=arg('profile');
const result={base,expectedSha,scope:'Real Chromium; emulated desktop/mobile viewport and CDP touch; not physical Safari/iPhone. Test fixture only.',checks:[],pageErrors:[],failedRequests:[],httpErrors:[]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), stat=p=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getCity?.()), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const must=(v,msg)=>assert.ok(v,msg);
const profiles=[['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]];
const hallIds=['activity','workshop','contest','arcade','residence','shop','battle','library'];
const test=async(name,fn)=>{try{result.checks.push({name,ok:true,detail:await fn()});console.log(name,'PASS');}catch(e){result.checks.push({name,ok:false,detail:String(e.stack||e)});console.log(name,'FAIL',String(e.stack||e));}};
async function main(){
 await fs.mkdir(out,{recursive:true});let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 result.version=await browser.version();
 for(const [name,width,height,touch] of profiles.filter(x=>!only||x[0]===only)){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});
 await context.addInitScript(()=>{
  if(!sessionStorage.getItem('city4-legacy-seeded')){localStorage.setItem('wandao.development-center.city.stage3.v1',JSON.stringify({mapId:'mixed',position:{x:-99,y:-99,direction:'up'},config:{gender:'male',size:30,density:'sparse',autoDay:false,autoWeather:false}}));sessionStorage.setItem('city4-legacy-seeded','1')}
  // Read-only instrumentation of renderer semantics. No mutation of game state or clock.
  const obs=window.__city4Draws={enabled:false,completed:0,hero:0,missing:0,legacyDots:0,paths:{},curr:null};
  const isCity=c=>c?.canvas?.classList?.contains('city-canvas');
  const ctx=CanvasRenderingContext2D.prototype,st=ctx.setTransform,draw=ctx.drawImage,arc=ctx.arc;
  ctx.setTransform=function(...a){if(isCity(this)){if(obs.curr?.enabled){obs.completed++;obs.curr.hero?obs.hero++:obs.missing++}obs.curr={enabled:obs.enabled,hero:false}}return st.apply(this,a)};
  ctx.drawImage=function(img,...a){if(isCity(this)&&obs.curr?.enabled){const s=img?.src||'';if(s.includes('/assets/main-city/characters/')&&s.includes('.webp')){obs.curr.hero=true;const f=s.split('/').pop();obs.paths[f]=(obs.paths[f]||0)+1;}}return draw.call(this,img,...a)};
  ctx.arc=function(...a){if(isCity(this)&&obs.curr?.enabled&&Math.abs(a[2]-8)<.01&&this.fillStyle.toLowerCase()==='#efe7b8')obs.legacyDots++;return arc.apply(this,a)};
  window.__city4StartDrawing=()=>{obs.enabled=true;obs.curr=null;obs.completed=obs.hero=obs.missing=obs.legacyDots=0;obs.paths={}};
 });
 const page=await context.newPage();
 page.on('pageerror',e=>result.pageErrors.push({name,error:String(e)}));page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')result.failedRequests.push({name,url:r.url(),error:r.failure()?.errorText})});page.on('response',r=>{if(r.status()>=400)result.httpErrors.push({name,url:r.url(),status:r.status()})});
 const ui=page.locator('.city-ui'),canvas=ui.locator('.city-canvas'),feature=ui.locator('.city-feature-overlay'),button=t=>ui.getByRole('button',{name:t,exact:true}),control=k=>ui.locator('[data-city-control="'+k+'"]');
 const ready=()=>page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getCity?.();return s?.ready&&s.spriteReady&&s.resources?.sprites?.loaded>=16},null,{timeout:60000});
 const controlsOpen=async()=>{const d=ui.locator('details.city-controls');if(!(await d.evaluate(x=>x.open)))await d.locator('summary').click()};
 const change=async(k,v)=>{await controlsOpen();await control(k).selectOption(v)},toggle=async(k,v)=>{await controlsOpen();await control(k).setChecked(v)};
 const reset=async()=>{await controlsOpen();await button('重置測試位置').click();await sleep(110)};
 const shot=label=>page.screenshot({path:path.join(out,name+'-'+label+'.png'),animations:'disabled'});
 const imageReady=async (sel,expected='')=>{const img=ui.locator(sel).first();await img.waitFor({state:'visible'});await page.waitForFunction(({sel,expected})=>{const im=document.querySelector(sel);return im?.complete&&im.naturalWidth>0&&im.currentSrc.includes(expected)},{sel,expected},{timeout:30000});return img.evaluate(x=>({src:x.currentSrc,w:x.naturalWidth,h:x.naturalHeight,box:x.getBoundingClientRect().toJSON()}))};
 const quick=async id=>{const d=(await stat(page)).doors.find(x=>x.id===id);must(d,'missing door '+id);await button('功能').click();const choices=ui.locator('.city-quick-list button');assert.equal(await choices.count(),8);await choices.filter({hasText:d.label}).first().click();return d};
 const returnDoor=async()=>{await button('返回主城').click();await feature.waitFor({state:'hidden'});};
 const child=async label=>{await feature.locator('.city-feature-tabs').getByRole('button',{name:label,exact:true}).click();await button('返回館內').waitFor({state:'visible'})};
 const hallBack=async()=>{await button('返回館內').click();await feature.locator('.city-feature-tabs').waitFor({state:'visible'})};
 const gesture=async(dx,dy,ms=250)=>{
  await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox(),s=await stat(page);const px=box.x+(s.position.x-s.camera.x)*s.camera.scale,py=box.y+(s.position.y-s.camera.y)*s.camera.scale;
  const x=Math.round(Math.max(Math.max(20,box.x+60),Math.min(Math.min(width-20,box.x+box.width-60),px))),y=Math.round(Math.max(Math.max(55,box.y+50),Math.min(Math.min(height-55,box.y+box.height-50),py)));
  if(touch){const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy,id:1}]});await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
  else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await sleep(ms);await page.mouse.up()}
  await sleep(110);return stat(page);
 };
 const audioReady=()=>page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter?.getCity?.()?.audio;return a?.unlocked&&a.track?.playing&&a.track.position>.12},null,{timeout:60000});
 try{
 const started=Date.now();await page.goto(base+'#city',{waitUntil:'domcontentloaded',timeout:60000});await ready();
 if(expectedSha&&name==='desktop')await test('public source SHA',async()=>{const info=await page.evaluate(async()=>fetch(new URL('./release-info.json',location.href)).then(r=>r.json()));assert.equal(info.sourceCommit,expectedSha);return info.sourceCommit});
 await test(name+' formal map initial load and viewport',async()=>{
  const s=await stat(page),v=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth})),box=await canvas.boundingBox();
  assert.equal(s.speed,135);assert.equal(s.config.size,80);assert.equal(s.config.density,'rich');assert.equal(s.config.autoDay,true);assert.equal(s.config.autoWeather,true);assert.equal(s.doors.length,8);must(s.position.x>=0&&s.position.y>=0);must(s.ready);must(box.width>=200&&box.height>=100);must(v.scroll<=v.w+1);
  await shot('city-initial');return {elapsedMs:Date.now()-started,canvas:box,profile:v,config:s.config,resources:s.resources,position:s.position,camera:s.camera};
 });
 await test(name+' actual four-direction character draw and 135u/s',async()=>{
  await reset();await page.evaluate(()=>window.__city4StartDrawing());const vectors=[];
  for(const gender of ['male','female']){
   await change('gender',gender);await page.waitForFunction(g=>{const s=window.WandaoDevelopmentCenter.getCity();return s?.config.gender===g&&s.spriteReady&&!s.pendingGender},gender,{timeout:30000});
   for(const [dx,dy,dir] of [[42,0,'right'],[-42,0,'left'],[0,42,'down'],[0,-42,'up']]){const a=await stat(page),b=await gesture(dx,dy);assert.equal(b.direction,dir);assert.equal(b.moving,false);must(dist(a.position,b.position)>4);const d=b.frames.distance-a.frames.distance,t=b.frames.elapsed-a.frames.elapsed;must(t>0&&d/t<=135.2);vectors.push({gender,dir,dist:d,time:t,speed:d/t});}
  }
  const s=await stat(page),draw=await page.evaluate(()=>window.__city4Draws);assert.equal(s.spriteFallbacks,0);assert.equal(draw.legacyDots,0);assert.equal(draw.missing,0);must(draw.hero>50);assert.equal(s.resources.sprites.loaded,32);assert.equal(s.resources.sprites.decodedBytes,2097152);for(const g of ['male','female'])for(const d of ['up','down','left','right'])must(Object.keys(draw.paths).some(k=>k.startsWith(g+'-'+d+'-')));
  return {vectors,drawing:{...draw,curr:null},resources:s.resources};
 });
 await test(name+' manual weather/time, environmental shots and music owner',async()=>{
  await audioReady();await toggle('autoDay',false);await toggle('autoWeather',false);await change('time','night');await change('weather','rain');await sleep(350);
  let s=await stat(page);assert.equal(s.config.time,'night');assert.equal(s.config.weather,'rain');must(s.audio.ambient);assert.equal(s.audio.metrics.steps,0);await shot('night-rain');
  await change('time','dawn');await change('weather','clear');await sleep(350);await shot('dawn-clear');await change('time','day');await change('weather','clear');
  await toggle('muted',true);await sleep(300);s=await stat(page);assert.equal(s.audio.ambient,false);assert.equal(s.audio.track.musicVolume,0);await toggle('muted',false);
  const opts=await control('bgmMode').locator('option').evaluateAll(xs=>xs.map(x=>x.value));assert.equal(opts[0],'auto');must(opts.length>=3);await change('bgmMode',opts[1]);await page.waitForFunction(id=>{const a=window.WandaoDevelopmentCenter.getCity().audio;return a.selection===id&&a.track?.trackId===id&&a.track.playing&&a.track.loop},opts[1],{timeout:60000});
  return {opts,status:(await stat(page)).audio};
 });
 await test(name+' complete map and approach/return',async()=>{
  await reset();await button('地圖').click();const panel=ui.locator('.city-map-overlay');await panel.waitFor({state:'visible'});const marks=panel.locator('.city-map-door');assert.equal(await marks.count(),8);const map=await imageReady('.city-map-image');await shot('map');const start=await stat(page),d=start.doors[0];await marks.filter({hasText:d.label}).first().click();let s=await stat(page);must(dist(start.position,s.position)<120);assert.equal(s.feature,null);await page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter.getCity();return s.near?.id===id&&!s.moving&&!s.path.length},d.id,{timeout:30000});await ui.locator('.city-near').click();await feature.waitFor({state:'visible',timeout:10000});assert.equal((await stat(page)).feature.id,d.id);await returnDoor();must(dist((await stat(page)).position,d)<2);return {map,start:start.position,door:d};
 });
 if(name==='desktop')await test(name+' direct canvas building click goes to entrance and opens',async()=>{
  await reset();let s=await stat(page),cb=await canvas.boundingBox();const candidates=s.doors.map(d=>({d,x:(d.x-s.camera.x)*s.camera.scale,y:(d.y-s.camera.y)*s.camera.scale-23})).filter(p=>p.x>38&&p.x<cb.width-38&&p.y>90&&p.y<cb.height-38).sort((a,b)=>dist(s.position,a.d)-dist(s.position,b.d));must(candidates.length>0,'No visible entrance marker');const {d,x,y}=candidates[0];await canvas.click({position:{x,y}});await feature.waitFor({state:'visible',timeout:35000});assert.equal((await stat(page)).feature.id,d.id);await returnDoor();must(dist((await stat(page)).position,d)<2);return {door:d.id,x,y};
 });
 await test(name+' shortcut manual takeover, no teleport',async()=>{
  await reset();const s=await stat(page),d=s.doors.at(-1);await quick(d.id);await sleep(140);const b=await stat(page);assert.equal(b.feature,null);must(b.path.length>0);await gesture(-45,0,210);const after=await stat(page);assert.equal(after.feature,null);assert.equal(after.path.length,0);return {door:d.id,after:after.position};
 });
 await test(name+' hall first layers, child back, proper doors and audio continuity',async()=>{
  await reset();await audioReady();const visits=[];const ids=name==='desktop'?hallIds:['activity','residence'];
  for(const id of ids){
   const before=await stat(page),d=await quick(id),transit=await stat(page);must(dist(before.position,d)<120||dist(before.position,transit.position)<100);await feature.waitFor({state:'visible',timeout:35000});
   let s=await stat(page);assert.equal(s.feature.id,id);assert.equal(s.audio.track.trackId,before.audio.track.trackId);assert.equal(s.audio.metrics.trackStarts,before.audio.metrics.trackStarts);assert.equal(s.audio.metrics.engineCreates,1);must(s.paused&&s.audio.track.playing&&!s.audio.ambient);
   let img;
   if(id==='residence'){img=await imageReady('.city-home-background');assert.match(img.src,/\/00\.webp(?:\?|$)/);const person=await imageReady('.city-home-person');must(person.src.includes('/assets/outfits/00/'))}
   else{img=await imageReady('.city-hall-background');must(img.src.includes('/'+id+'.webp'));assert.equal(img.w,1254);assert.equal(img.h,1254)}
   const title=await feature.locator('.city-dialog-header strong').innerText(),entries=await feature.locator('.city-feature-tabs button').allTextContents();must(entries.length>=1);await shot(id+'-first');
   const frame=s.spriteDraws,samples=s.frames.samples,position=s.audio.track.position;await sleep(400);s=await stat(page);assert.equal(s.spriteDraws,frame);assert.equal(s.frames.samples,samples);must(s.audio.track.position>position+.2||position>s.audio.track.duration-.4);
   if(id==='contest'){await child('本週競賽');await imageReady('.city-hall-background','/assets/contest/backgrounds/01.webp');await shot('contest-week');await hallBack()}
   else if(id!=='residence'&&id!=='shop'){await child(entries[0]);await shot(id+'-child');await hallBack()}
   if(id==='shop'){await child('造型商品');await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 120/);await hallBack();await child('住宅商品');await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 40/);await hallBack()}
   await returnDoor();const after=await stat(page);must(dist(after.position,d)<2);assert.equal(after.audio.metrics.trackStarts,before.audio.metrics.trackStarts);assert.equal(after.audio.metrics.engineCreates,1);assert.equal(after.resources.sprites.decodedBytes,before.resources.sprites.decodedBytes);assert.equal(after.audio.metrics.steps,0);must(after.audio.track.playing&&after.audio.ambient);visits.push({id,title,img,entries,frame,position:after.position,track:after.audio.track.position,resources:after.resources});
  }
  return {visits};
 });
 await test(name+' private residence 41/121 unrestricted instant mix and session retention',async()=>{
  await change('gender','male');await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getCity().config.gender==='male'&&!window.WandaoDevelopmentCenter.getCity().pendingGender);await quick('residence');await feature.waitFor({state:'visible',timeout:35000});const initial={home:await imageReady('.city-home-background'),person:await imageReady('.city-home-person')};must(initial.home.src.includes('/00.webp'));must(initial.person.src.includes('/00/male-front.webp'));
  // Test 3 representative residence choices via navigation/search (all41 count), not the 9,922 combinations.
  await child('我的住宅');await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 41/);await ui.getByRole('button',{name:'下一件',exact:true}).click();await ui.getByRole('button',{name:/試換此住宅/}).click();let chosenHome=await imageReady('.city-home-background','/01.webp');must(chosenHome.src.includes('/01.webp'));await shot('residence-home-live');await hallBack();
  await child('我的造型');await ui.locator('.city-appearance-view').waitFor({state:'visible'});assert.match(await ui.locator('.city-preview-nav').innerText(),/1 \/ 121/);await ui.getByRole('button',{name:'下一件',exact:true}).click();await ui.getByRole('button',{name:/試換此造型/}).click();let chosenMale=await imageReady('.city-home-person','/01/01/male-front.webp');must(chosenMale.src.includes('/01/01/male-front.webp'));await shot('residence-male-live');await hallBack();await returnDoor();
  await change('gender','female');await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getCity().config.gender==='female'&&!window.WandaoDevelopmentCenter.getCity().pendingGender);await quick('residence');await feature.waitFor({state:'visible',timeout:35000});const femaleHome=await imageReady('.city-home-background','/01.webp'),femalePerson=await imageReady('.city-home-person','/01/01/female-front.webp');must(femaleHome.src.includes('/01.webp'));must(femalePerson.src.includes('/01/01/female-front.webp'));await shot('residence-female-retained');assert.equal(await feature.getByRole('button',{name:/購買/}).count(),0);const appearance=(await stat(page)).appearance;assert.equal(appearance.residences,41);assert.equal(appearance.paidResidences,40);assert.deepEqual(appearance.outfits,{male:121,female:121});must(appearance.images.entries<=6);await feature.getByRole('button',{name:'男生',exact:true}).click();await imageReady('.city-home-person','/01/01/male-front.webp');await feature.getByRole('button',{name:'女生',exact:true}).click();await imageReady('.city-home-person','/01/01/female-front.webp');await returnDoor();
  return {initial,chosenHome,chosenMale,femaleHome,femalePerson,totalCombos:9922,appearance};
 });
 await test(name+' actual scene FPS, re-entry bounded and cleanup',async()=>{
  await reset();await sleep(1000);const measured=await page.evaluate(async()=>{const t0=performance.now(),times=[];await new Promise(r=>{let last;function tick(ts){if(last!==undefined)times.push(ts-last);last=ts;if(performance.now()-t0>3000)r();else requestAnimationFrame(tick)}requestAnimationFrame(tick)});const sorted=times.slice().sort((a,b)=>a-b);return {frames:times.length,p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],memory:performance.memory?.usedJSHeapSize??null}});const before=await stat(page);
  const loop=[];for(let i=0;i<3;i++){await quick('activity');await feature.waitFor({state:'visible',timeout:35000});await returnDoor();const s=await stat(page);assert.equal(s.audio.metrics.engineCreates,1);assert.equal(s.resources.sprites.decodedBytes,before.resources.sprites.decodedBytes);loop.push(s.resources)}
  await change('bgmMode','auto');await page.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter.getCity().audio;return a.selection==='auto'&&!a.track?.loop&&a.track?.playing},null,{timeout:20000});await button('沉浸試玩').click();must(await ui.evaluate(x=>x.classList.contains('city-immersive')));await shot('immersive');await button('退出沉浸').click();await page.locator('[data-nav="home"]').first().click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getView?.()==='home'&&!window.WandaoDevelopmentCenter?.getCity?.());assert.equal(await canvas.count(),0);for(const key of ['audio','battle','art','contest','effects','interaction'])must(await page.locator('[data-nav="'+key+'"]').count()>0);await page.locator('[data-nav="city"]').first().click();await ready();const after=await stat(page);assert.equal(after.audio.metrics.engineCreates,0);return {measured,before:before.resources,cycles:loop,after:after.resources};
 });
 }catch(e){result.checks.push({name:name+' fatal',ok:false,detail:String(e.stack||e)});console.log(name,'FATAL',String(e.stack||e))}
 finally{await context.close()}
 }
 await test('page JS errors or failed requests',async()=>{assert.equal(result.pageErrors.length,0);assert.equal(result.failedRequests.length,0);const errors=result.httpErrors.filter(x=>!x.url.endsWith('/release-info.json')||!base.startsWith('http://127.0.0.1'));assert.deepEqual(errors,[]);return {pageErrors:result.pageErrors.length,failed:result.failedRequests.length,http:result.httpErrors}});
 }catch(e){result.error=String(e.stack||e)}
 finally{if(browser)await browser.close();result.ok=!result.error&&result.checks.length>0&&result.checks.every(x=>x.ok);await fs.writeFile(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');console.log('TOTAL',result.checks.filter(x=>x.ok).length,result.checks.length,'error',result.error,'http',result.httpErrors.length,'requestFailures',result.failedRequests.length);if(!result.ok)process.exitCode=1;}
}
main();
