// Targeted integration smoke, no battle simulation or old formal progress mutation.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.AB01_URL||'http://127.0.0.1:8871/web/development-center/';
const profiles=[['desktop',1280,900],['portrait',390,844],['landscape',844,390]];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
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
  await page.evaluate(()=>{location.hash='foundation'});
  await page.getByRole('heading',{name:'AB-01B｜存檔與現實時間隔離檢視'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('[data-ab01b] pre')?.textContent.includes('故事'));
  await page.getByRole('button',{name:'開始問答測試',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('[data-ab01b] pre')?.textContent.includes('活動：task-quiz'));
  await page.getByRole('button',{name:'完成活動（問答6正解）',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('[data-ab01b] pre')?.textContent.includes('ab-quiz:completed'));
  assert.ok((await page.locator('[data-ab01b] pre').textContent()).includes('故事 99/100'));
  await page.evaluate(()=>location.hash='city');
  await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity()?.ready);
  const city=await page.evaluate(()=>window.WandaoDevelopmentCenter.getCity());
  assert.equal(city.mapId,'radial');assert.equal(city.speed,135);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  all.push({name,width,height,academy09:data.npc,points:data.total,quizAtomicSuccess:true,cityMap:city.mapId,citySpeed:city.speed,errors,requests});
  await page.close();
 }
 await browser.close();console.log(JSON.stringify(all,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
