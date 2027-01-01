// Targeted integration smoke, no battle simulation or old formal progress mutation.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.AB01_URL||'http://127.0.0.1:8871/web/development-center/';
const profiles=[['desktop',1280,900],['portrait',390,844],['landscape',844,390]];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const all=[];
 for(const [name,width,height] of profiles){
  const page=await browser.newPage({viewport:{width,height}});const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!r.url().endsWith('release-info.json'))requests.push([r.status(),r.url()]);});
  await page.goto(base+'#locations');
  await page.getByLabel('定位點學院',{exact:true}).waitFor();
  await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getExtensionStats()?.pointInspection?.npc>=32);
  const initial=await page.evaluate(()=>window.WandaoDevelopmentCenter.getExtensionStats());
  assert.equal(initial.pointInspection.mapId,'academy-01');
  const options=page.getByLabel('定位點學院',{exact:true});assert.equal(await options.locator('option').count(),40);
  await options.selectOption('academy-09');
  await page.waitForFunction(()=>{const p=window.WandaoDevelopmentCenter?.getExtensionStats()?.pointInspection;return p?.mapId==='academy-09'&&p.npc>=32});
  const data=await page.evaluate(()=>window.WandaoDevelopmentCenter.getExtensionStats().pointInspection);
  await page.getByLabel('顯示定位點',{exact:true}).uncheck();
  assert.equal((await page.evaluate(()=>window.WandaoDevelopmentCenter.getExtensionStats().pointInspection)).show,false);
  await page.getByLabel('顯示定位點',{exact:true}).check();
  // B is intentionally retired from the public site, even for an old saved hash.
  const publicRoutes=['home','effects','audio','battle','art','contest','interaction','panorama','study','city','exploration','locations'];
  assert.deepEqual(await page.locator('.module-nav [data-nav]').evaluateAll(nodes=>nodes.map(x=>x.dataset.nav)),publicRoutes);
  assert.equal(await page.locator('.home-grid .module-card').count(),11);
  assert.equal(await page.locator('[href="#foundation"], #foundation-view, [data-ab01b]').count(),0);
  await page.evaluate(()=>{location.hash='foundation'});
  await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getView()==='home');
  assert.equal(await page.locator('#home-view').isVisible(),true);
  assert.equal(await page.locator('[data-ab01b]').count(),0);
  // This is checked via the request context, not counted as a failed page resource.
  const retiredAsset=await page.request.get(new URL('ab01-b.mjs',base).href);
  assert.equal(retiredAsset.status(),404,'retired workshop could still be loaded');
  await page.evaluate(()=>location.hash='city');
  await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity()?.ready);
  const city=await page.evaluate(()=>window.WandaoDevelopmentCenter.getCity());
  assert.equal(city.mapId,'radial');assert.equal(city.speed,135);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  all.push({name,width,height,academy09:data.npc,points:data.total,foundationRetired:true,retiredAssetStatus:retiredAsset.status(),cityMap:city.mapId,citySpeed:city.speed,errors,requests});
  await page.close();
 }
 await browser.close();console.log(JSON.stringify(all,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
