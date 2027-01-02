// Run on the very same persistent browser profile as the full-download test.
// Never create six 628 MB duplicate installations. No production state mutation
// hooks are used; all routes are existing isolated player functions.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.U41_URL,profile=process.env.U41_PROFILE,out=process.env.U41_EVIDENCE||'/tmp/u41-routes';
if(!url||!profile)throw Error('U41_URL and existing U41_PROFILE required');
fs.mkdirSync(out,{recursive:true});
const views=[[1280,900],[1440,900],[390,844],[320,720],[844,390],[1024,360]];
const routes=[['exploration','.city-canvas'],['role?scenario=role','[data-immersive-role]'],['role?scenario=progression','[data-exploration-task-progress]'],['role?scenario=workshop','[data-exploration-scene-view="city-hall-workshop"]'],['role?scenario=task-battle','.imm-dialog[data-panel=tasks]'],['study','.study-planner'],['contest','.explore-activity'],['off-campus','.explore-activity'],['save-recovery','.city-canvas'],['interaction','.iw-launch'],['chronicle','.chronicle-reader'],['battle','#battle-begin'],['art','.gallery-grid img'],['audio','#audio-controls']];
(async()=>{
 const ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:1280,height:900}});
 const page=ctx.pages()[0]||await ctx.newPage(),summary={browser:ctx.browser()?.version(),views:[],routes:[],errors:[],http:[],resourceServerRequests:[],workerUrls:[],externalRuntimeRequests:[]};
 page.on('worker',w=>summary.workerUrls.push(w.url()));page.on('pageerror',e=>summary.errors.push(e.message));page.on('response',v=>{if(/raw\.githubusercontent\.com/.test(v.url()))summary.externalRuntimeRequests.push(v.url());if(v.status()>=400&&!/favicon.ico/.test(v.url()))summary.http.push([v.status(),v.url()])});
 const shot=name=>page.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:82});
 const report=()=>fs.writeFileSync(path.join(out,'routes.json'),JSON.stringify(summary,null,2));
 const gate=async()=>{await page.goto(url+'#home',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'進入萬道學園'}).waitFor({timeout:180000});};
 const enter=async()=>{await page.getByRole('button',{name:'進入萬道學園'}).click();await page.locator('.p4-card').first().waitFor({timeout:90000});assert.equal(await page.locator('.p4-card').count(),11)};
 const route=async(id,selector)=>{await page.evaluate(id=>location.hash=id,id);await page.waitForFunction(id=>window.WandaoDevelopmentCenter?.getRoute()?.id===id.split('?')[0],id);await page.locator(selector).first().waitFor({state:'visible',timeout:90000});};
 try{
  await gate();
  for(const [width,height] of views){await page.setViewportSize({width,height});await page.waitForTimeout(180);const g=await page.locator('.wd-resource-panel').evaluate(e=>({w:innerWidth,h:innerHeight,panel:e.getBoundingClientRect().toJSON(),scrollW:e.scrollWidth,clientW:e.clientWidth,buttons:[...e.querySelectorAll('button:not([hidden])')].map(b=>({text:b.textContent,rect:b.getBoundingClientRect().toJSON()}))}));assert(g.scrollW<=g.clientW+1);assert(g.panel.width<=width+1);assert(g.buttons.filter(x=>x.rect.width>0&&x.rect.height>0).every(x=>x.rect.height>=40));summary.views.push({width,height,gate:g});await shot('gate-'+width+'x'+height)}
  await page.setViewportSize({width:1280,height:900});await enter();await shot('home');
  for(const [id,selector] of routes){if(process.env.U41_ROUTE_START&&routes.findIndex(x=>x[0]===id)<routes.findIndex(x=>x[0]===process.env.U41_ROUTE_START))continue;await route(id,selector);await page.waitForTimeout(250);const g=await page.evaluate(()=>{const f=document.querySelector('.immersive-frame')?.getBoundingClientRect();return {view:[innerWidth,innerHeight],scroll:[scrollX,scrollY],frame:f&&[f.x,f.y,f.width,f.height],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]}});
   if(id!=='audio')assert.deepEqual(g.frame,[0,0,1280,900],id);
   if(id==='study'){if(await page.getByRole('button',{name:'推薦研習'}).isEnabled())await page.getByRole('button',{name:'推薦研習'}).click();await page.locator('.study-planner-option').filter({hasText:'最少'}).first().waitFor({timeout:60000});assert(summary.workerUrls.some(u=>u.includes('study-planner-worker.mjs')));await page.getByRole('button',{name:'依能力研習'}).click();await page.locator('.study-planner-option').filter({hasText:'數學學院'}).getByRole('button',{name:'加入 1 次'}).click();await page.getByRole('button',{name:'確認並開始研習（1 次）'}).click();await page.locator('.study-stage').waitFor({timeout:60000});await page.locator('.imm-dialog[data-panel=study-result]').waitFor({timeout:60000});}
   if(id==='role?scenario=workshop'){await page.locator('[data-exploration-action=equipment-workshop]').click();const pane=page.locator('.imm-dialog[data-panel=equipment-workshop]');await pane.locator('[data-eq-action=craft]').click();await pane.getByText('新裝備',{exact:true}).first().waitFor({timeout:30000});}
   if(id==='contest'){await page.getByRole('button',{name:'參加競賽',exact:true}).click();await page.locator('.exploration-contest-canvas').waitFor({timeout:60000});await page.getByRole('button',{name:'確認結果',exact:true}).waitFor({timeout:90000});await page.getByRole('button',{name:'確認結果',exact:true}).click();}
   if(id==='off-campus'){await page.getByRole('button',{name:'開始校外戰鬥',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getExtensionStats()?.activityView?.battle?.time>0.5,null,{timeout:60000});await page.getByRole('button',{name:'返回探索',exact:true}).waitFor({timeout:240000});await shot('actual-battle-result');await page.getByRole('button',{name:'返回探索',exact:true}).click();}
   if(id==='interaction'){await page.getByRole('tab',{name:/挑戰/}).click();await page.locator('.iw-launch').click();await page.locator('.iw-game-mount').waitFor({timeout:60000});}
   if(id==='audio'){await page.locator('#audio-general-play').click();await page.waitForFunction(()=>window.WandaoAudioWorkshop?.getStatus()?.position>0.1,null,{timeout:30000});await page.locator('#audio-stop').click();}
   await shot('route-'+id.replace(/[^a-z-]/g,'-'));summary.routes.push({id,geometry:g});console.log('PASS',id);report();
  }
  await page.evaluate(()=>location.hash='home');await page.locator('.p4-card').first().waitFor();
  for(const [width,height] of views){await page.setViewportSize({width,height});await page.waitForTimeout(180);await shot('home-'+width+'x'+height);}
  assert(!summary.errors.length,JSON.stringify(summary.errors));assert(!summary.http.length,JSON.stringify(summary.http));assert(!summary.externalRuntimeRequests.length,JSON.stringify(summary.externalRuntimeRequests));summary.ok=true;
 }catch(e){summary.error=e.stack;await shot('failure').catch(()=>{});throw e}finally{report();await ctx.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
