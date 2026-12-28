const assert=require('node:assert/strict'), fs=require('node:fs'),{chromium}=require('playwright');
const out=process.argv[2]||'/tmp/continuous-workshop.json';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const checks=[],errors=[];try{
 for(const [name,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
  const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/web/development-center/#interaction');await page.locator('[data-action=start]').waitFor({timeout:30000});
  await page.locator('[data-kind=challenge]').click();
  const search=page.getByRole('searchbox',{name:'搜尋可玩玩法'});await search.fill('主動探碼');
  assert.equal(await page.locator('.iw-picker [data-game]').count(),1);
  await page.locator('.iw-picker [data-game=C57]').click();
  assert.equal(await page.locator('.iw-picker [data-version]').count(),3);
  const state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
  for (let i=1;i<=3;i++){await page.locator('[data-version=C57-'+i+']').click();assert.equal((await state()).versionId,'C57-'+i);assert((await state()).game);assert(await page.locator('.iw-guide-goal').isVisible());}
  await page.getByRole('searchbox',{name:'搜尋可玩玩法'}).fill('不存在的玩法x');
  assert.equal(await page.locator('.iw-picker [data-game]').count(),0);
  await page.getByRole('button',{name:'清除搜尋',exact:true}).click();
  const actual=await page.locator('.iw-picker [data-game]').count();assert.equal(actual,(await state()).implemented.coreCount);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction()===null);checks.push({name,threeC57Versions:true,searchFilter:true,clearCount:actual,noOverflow:true,dispose:true});
  await page.close();
 }
 assert.equal(errors.length,0);fs.writeFileSync(out,JSON.stringify({browser:await browser.version(),checks,errors},null,2));console.log(checks);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
