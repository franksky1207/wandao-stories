// Run against a built/public release, not a source checkout lacking projection.
// No battle starts, no player state writes, no music is fetched.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.argv.find(x=>x.startsWith('--base='))?.slice(7)||'http://127.0.0.1:8079/web/development-center/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 const page=await browser.newPage({viewport:{width:1366,height:900}});const errors=[],checks=[];page.on('pageerror',e=>errors.push(String(e)));
 const check=(name,ok,detail)=>{checks.push({name,ok:!!ok,detail});assert.ok(ok,name)};
 const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getExtensionStats());
 const scope=page.locator('#art-view');
 try{
   await page.goto(base+'#art');await scope.locator('.gallery-card').first().waitFor({timeout:60000});
   const summary=await stats();check('全校來源索引與分頁',summary.total>=1590&&summary.files>=3034&&summary.rendered<=24,summary);
   await page.waitForFunction(()=>document.querySelector('.gallery-grid img')?.naturalWidth>0,{}, {timeout:45000});
   const initial=await page.locator('.gallery-grid img').first().evaluate(x=>({url:x.src,width:x.naturalWidth}));check('真實正式院景載圖',initial.width>0,initial);
   await scope.getByRole('combobox',{name:'素材分類',exact:true}).selectOption('scene');await scope.getByRole('combobox',{name:'學院',exact:true}).selectOption('01');
   check('依學院篩選，三張數學院景',(await stats()).filtered===3,await stats());
   await scope.locator('.gallery-card').first().click();
   await page.waitForFunction(()=>document.querySelector('.gallery-large-preview img')?.naturalWidth>0,{}, {timeout:45000});
   check('放大原圖，模態檢閱',await scope.locator('dialog').evaluate(x=>x.open),await scope.locator('.gallery-modal-info').textContent());
   await scope.getByRole('button',{name:'淺色',exact:true}).click();
   check('透明素材檢閱底色可切換',await scope.locator('.gallery-large-preview').evaluate(x=>x.classList.contains('light')));
   await page.keyboard.press('Escape');check('關閉釋放原圖來源',await scope.locator('dialog img').getAttribute('src')===null);
   await scope.getByRole('button',{name:/校外對戰 \d+/}).click();
   await scope.getByRole('combobox',{name:'素材分類',exact:true}).selectOption('battle-effect');await scope.getByLabel('搜尋素材').fill('fx-01');
   const fx=await stats();check('特效群組／編號搜尋',fx.filtered>0&&fx.filtered<402,fx);
   await scope.locator('.gallery-card').filter({has:page.locator('.gallery-frames-badge')}).first().click();
   const range=scope.locator('dialog input[type=range]');const old=await scope.locator('dialog img').getAttribute('src');await page.waitForFunction(()=>document.querySelector('dialog img')?.naturalWidth>0,{}, {timeout:45000});await range.evaluate(x=>{x.value='2';x.dispatchEvent(new Event('input',{bubbles:true}))});
   const now=await scope.locator('dialog img').getAttribute('src');await page.waitForFunction(()=>document.querySelector('dialog img')?.complete&&document.querySelector('dialog img')?.naturalWidth>0,{}, {timeout:45000});check('逐影格載圖',old!==now,{old,now});
   await scope.getByRole('button',{name:'關閉 ×'}).click();
   await scope.getByRole('button',{name:/玩家造型 \d+/}).click();await scope.getByLabel('搜尋素材').fill('');
   await scope.getByRole('combobox',{name:'素材分類',exact:true}).selectOption('outfit');await scope.getByRole('combobox',{name:'性別',exact:true}).selectOption('female');
   check('女性收藏造型120套，分頁24張',(await stats()).filtered===120&&(await stats()).rendered===24,await stats());
   await scope.getByRole('button',{name:'下一頁 →'}).click();check('換頁真實移除舊預覽',(await stats()).page===1&&(await stats()).rendered===24,await stats());
   for(const [name,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
     await page.setViewportSize({width,height});const d=await page.evaluate(()=>({window:innerWidth,document:document.documentElement.scrollWidth,grid:document.querySelector('.gallery-grid').getBoundingClientRect().width}));
     check(name+'無橫向溢出',d.document<=d.window&&d.grid>100,d);
   }
   const contest=scope.getByRole('button',{name:/校內競賽 \d+/});
   if(await contest.count()){await contest.click();const st=await stats();check('競賽清冊可瀏覽',st.filtered>0&&st.files>3034,st);await scope.getByRole('combobox',{name:'素材分類',exact:true}).selectOption('contest-background');check('13張競賽背景索引完整',(await stats()).filtered===13,await stats());await scope.locator('.gallery-card').first().click();await page.waitForFunction(()=>document.querySelector('dialog img')?.complete&&document.querySelector('dialog img')?.naturalWidth>0,{}, {timeout:45000});check('競賽正式背景實際解碼',await scope.locator('dialog img').evaluate(x=>x.naturalWidth===1254));await scope.getByRole('button',{name:'關閉 ×'}).click();await scope.getByRole('combobox',{name:'素材分類',exact:true}).selectOption('contest-mask');check('派生遮罩獨立分類',(await stats()).filtered>0,await stats());}
   await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getView()==='home'&&!document.querySelector('#art-view img'));check('離開工作室釋放素材DOM',await scope.locator('img').count()===0);
   await page.locator('[data-nav=art]').click();await scope.locator('.gallery-card').first().waitFor();check('返回資料館可重新載入',(await stats()).rendered<=24);
   check('既有戰鬥與音訊入口保留',await page.locator('[data-nav=battle]').count()===1&&await page.locator('[data-nav=audio]').count()===1&&await page.locator('[data-nav=effects]').count()===1);
   check('無頁面 JS 例外',errors.length===0,errors);
   console.log(JSON.stringify({ok:true,browser:await browser.version(),scope:'Chromium desktop and simulated portrait/landscape viewport; no full battle, physical iPhone or Safari NOT tested.',checks},null,2));
 }catch(error){console.error(JSON.stringify({ok:false,checks,errors,error:String(error.stack||error)},null,2));process.exitCode=1}
 finally{await browser.close()}
})();
