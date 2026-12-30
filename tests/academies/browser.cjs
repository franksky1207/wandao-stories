// Isolated map workshop, actual trusted Chromium mouse/CDP touch. No official save.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs/promises');
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const base=args.base||'http://127.0.0.1:8097/web/development-center/';
const out=args.out||'/tmp/academy-browser';const stat=p=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getCity?.());
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
(async()=>{await fs.mkdir(out,{recursive:true});const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const results=[];
 const profiles=[['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(a=>!args.profile||args.profile===a[0]);
 await Promise.all(profiles.map(async([name,w,h,touch])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
  const page=await ctx.newPage(),errors=[],http=[],detail={name,w,h,checks:[],errors,http,arena:null};results.push(detail);
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico')&&!(base.includes('127.0.0.1')&&r.url().endsWith('/release-info.json')))http.push([r.status(),r.url()])});
  const check=async(n,fn)=>{try{detail.checks.push({n,ok:true,result:await fn()});console.log(name,n,'PASS')}catch(e){detail.checks.push({n,ok:false,error:String(e.stack||e)});console.error(name,n,'FAIL',e.message);throw e}};
  const ui=page.locator('.city-ui'),canvas=ui.locator('.city-canvas'),feature=ui.locator('.city-feature-overlay'),mapOverlay=ui.locator('.city-map-overlay');
  const button=t=>ui.getByRole('button',{name:t,exact:true});const choose=ui.locator('[data-city-control="mapId"]');
  const ready=async(id)=>{await page.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter?.getCity?.();return s?.mapId===id&&s.ready&&s.spriteReady},id,{timeout:60000});};
  const route=async(id,academy=true)=>{const s=await stat(page);const d=s.doors.find(d=>d.id===id);assert.ok(d);await button(academy?'入口':'功能').click();await ui.locator('.city-quick-list button[data-door-id="'+id+'"]').click();await feature.waitFor({state:'visible',timeout:25000});const now=await stat(page);assert.equal(now.feature.id,id);assert.ok(dist(now.position,d)<=9);assert.ok(now.paused);return now;};
  const leave=async(academy=true)=>{await button(academy?'返回學院地圖':'返回主城').click();await feature.waitFor({state:'hidden'});};
  try{
   await page.goto(base+'#city',{waitUntil:'domcontentloaded'});await ready('radial');
   await check('existing city defaults',async()=>{assert.equal((await stat(page)).doors.length,8);assert.equal((await stat(page)).speed,135);assert.equal((await stat(page)).camera.scale,.78);assert.equal(await choose.locator('option').count(),2);return {doors:8}});
   await check('academy selector and actual loaded tile/sprite',async()=>{await choose.selectOption('academy-01');await ready('academy-01');const s=await stat(page);assert.equal(s.doors.length,4);assert.equal(s.speed,135);assert.equal(s.config.size,80);assert.equal(s.camera.scale,.78);assert.equal(s.resources.sprites.loaded,16);assert.ok(s.resources.tiles.total<=9);await canvas.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+name+'-academy.png'});return {position:s.position,viewport:s.viewport,resources:s.resources}});
   await check('whole map and four legal markers',async()=>{await button('地圖').click();await mapOverlay.waitFor({state:'visible'});assert.equal(await mapOverlay.locator('.city-map-door').count(),4);await mapOverlay.locator('img').evaluate(im=>im.decode());assert.equal(await mapOverlay.locator('img').evaluate(im=>im.naturalWidth),1536);const overview=await mapOverlay.locator('.city-map-body').boundingBox();assert.ok(Math.abs(overview.width-overview.height)<3,'square map must not distort '+JSON.stringify(overview));await page.screenshot({path:out+'/'+name+'-map.png'});await button('關閉地圖').click();return {count:4}});
   await check('manual movement and gender',async()=>{
    await canvas.scrollIntoViewIfNeeded();const before=await stat(page),box=await canvas.boundingBox();const x=Math.round(box.x+box.width*.48),y=Math.round(Math.min(h-65,Math.max(80,box.y+box.height*.53)));
    if(touch){const c=await ctx.newCDPSession(page);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-60,id:1}]});await sleep(450);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
    else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y-60,{steps:3});await sleep(450);await page.mouse.up()}
    await sleep(150);const after=await stat(page);assert.ok(dist(before.position,after.position)>10);assert.equal(after.moving,false);
    const controls=ui.locator('details.city-controls');if(!await controls.evaluate(x=>x.open))await controls.locator(':scope > summary').click();
    await ui.locator('[data-city-control=gender]').selectOption('female');await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getCity().config.gender==='female'&&window.WandaoDevelopmentCenter.getCity().spriteReady);assert.equal((await stat(page)).spriteFallbacks,0);
    return {distance:dist(before.position,after.position),gender:'female'};
   });
   await check('actual scene previews and return',async()=>{const ids=name==='desktop'?['math-plaza','math-proof','math-meadow']:['math-proof'];for(const id of ids){const now=await route(id);await feature.locator('.city-hall-background').waitFor({state:'visible',timeout:20000});await feature.locator('.city-hall-background').evaluate(im=>im.decode());const p=now.position;await page.screenshot({path:out+'/'+name+'-'+id+'.png'});await leave();assert.ok(dist(p,(await stat(page)).position)<=2)}return ids});
   await check('actual shared external gate and city return',async()=>{await route('academy-exit');assert.ok(await feature.getByText('共同對外出入口',{exact:true}).isVisible());await button('返回主城（測試）').click();await ready('radial');assert.equal((await stat(page)).doors.length,8);return {city:true}});
   await check('city eight hall entries via actual shared engine',async()=>{const ids=name==='desktop'?['activity','library','workshop','contest','battle','arcade','shop','residence']:['residence'];for(const id of ids){const s=await route(id,false);assert.equal(s.mapId,'radial');assert.ok(await feature.locator('[data-entry-id]').count()>0);await leave(false)}return ids;});
   await check('switch again, cache bounded; UI no overflow and existing routes',async()=>{await choose.selectOption('academy-01');await ready('academy-01');let s=await stat(page);assert.ok(s.resources.tiles.total<=9&&s.resources.tiles.decodedBytes<=9*1024**2&&s.resources.sprites.decodedBytes<=2*1024**2);const vp=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(vp.scroll<=vp.width+1);for(const key of ['home','audio','battle','contest','interaction','panorama','story','art','city'])assert.ok(await page.locator('[data-nav="'+key+'"]').count());assert.equal(errors.length,0);assert.equal(http.length,0);return {resources:s.resources,viewport:vp}});
  }catch(e){detail.blocker=String(e)}finally{await ctx.close();await fs.writeFile(out+'/'+name+'.json',JSON.stringify(detail,null,2))}
 }));
 await browser.close();await fs.writeFile(out+'/results.json',JSON.stringify(results,null,2));const pass=results.flatMap(x=>x.checks).filter(x=>x.ok).length;console.log('PASS',pass,'/',results.flatMap(x=>x.checks).length);if(results.some(x=>x.blocker))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
