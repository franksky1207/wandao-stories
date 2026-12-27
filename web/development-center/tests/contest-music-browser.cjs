// Test the actual candidate audition route, two user-authorized CC0 files.
// Browser playback timing/cleanup only, not a subjective listening review.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.argv.find(x=>x.startsWith('--base='))?.slice(7)||'http://127.0.0.1:8079/web/development-center/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 const page=await browser.newPage({viewport:{width:1366,height:900}});const errors=[],checks=[],audioRequests=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/\/contest-candidates\/(?:light|heat)\/\d+\.m4a/.test(r.url()))audioRequests.push(r.url())});
 const check=(name,ok,detail)=>{checks.push({name,ok:!!ok,detail});assert.ok(ok,name)};
 try{
  await page.goto(base+'#contest-music');
  const shell=page.locator('.contest-music-shell');await shell.locator('.music-row').first().waitFor();
  check('12候選曲目與授權連結集中展示',await shell.locator('.music-row').count()===12&&await shell.locator('a[href*="creativecommons.org/publicdomain/zero"]').count()===12);
  check('未試聽前不下載音訊',audioRequests.length===0,audioRequests.slice());
  const first=shell.locator('[data-music-id=CL01]'),second=shell.locator('[data-music-id=CH01]');
  for(const [id,row] of [['CL01',first],['CH01',second]]){
   await row.getByRole('button',{name:'▶ 試聽'}).click();
   await page.waitForFunction(id=>document.querySelector('[data-music-id="'+id+'"]')?.dataset.playing==='true',id,{timeout:25000});
   await page.waitForFunction(()=>Number(document.querySelector('input[aria-label="試聽進度"]')?.value)>0.15,{}, {timeout:10000});
   check(id+'真實WebAudio開始且播放位置前進',await row.getAttribute('data-playing')==='true'&&await shell.locator('.music-row[data-playing=true]').count()===1&&audioRequests.length=== (id==='CL01'?1:2),audioRequests.slice());
  }
  await shell.getByRole('button',{name:'暫停',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('.music-row[data-playing=true]'));
  check('暫停後無仍播放候選',await shell.locator('.music-row[data-playing=true]').count()===0);
  await shell.getByRole('button',{name:'播放／繼續'}).click();await page.waitForFunction(()=>document.querySelector('[data-music-id=CH01]')?.dataset.playing==='true');
  check('繼續仍為同一首候選',await second.getAttribute('data-playing')==='true');
  await shell.getByRole('button',{name:'停止',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('.music-row[data-playing=true]'));
  check('停止清除目前播放',await shell.locator('.music-row[data-playing=true]').count()===0);
  await shell.locator('[data-music-id=CL02]').getByRole('button',{name:'設為測試偏好'}).click();
  check('設定本裝置候選偏好',await shell.locator('[data-music-id=CL02]').getAttribute('data-picked')==='true');
  for(const [name,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
   await page.setViewportSize({width,height});const r=await page.evaluate(()=>({width:innerWidth,document:document.documentElement.scrollWidth}));check(name+'候選試聽無橫向溢出',r.document<=r.width,r);
  }
  await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getView()==='home'&&!document.querySelector('.contest-music-shell'));
  check('離開清除試聽工作室及音訊生命週期',await page.locator('.contest-music-shell').count()===0);
  await page.locator('[data-nav=contest-music]').click();await page.locator('[data-music-id=CL02]').waitFor();check('返回仍保留本地測試偏好',await page.locator('[data-music-id=CL02]').getAttribute('data-picked')==='true');
  check('無頁面JS例外',errors.length===0,errors);
  console.log(JSON.stringify({ok:true,browser:await browser.version(),scope:'Actual Chromium WebAudio playback via real user-authorized CC0 assets; no subjective listening or physical Safari/phone test.',checks},null,2));
 }catch(e){console.error(JSON.stringify({ok:false,browser:await browser.version(),checks,errors,audioRequests,status:await page.locator('.music-status').allTextContents(),error:String(e.stack||e)},null,2));process.exitCode=1}
 finally{await browser.close()}
})();
