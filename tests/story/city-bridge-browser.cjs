// Focused real-browser check against the user-facing development center.
// Run with a source server, or --base=<public /test/>. Browser viewport != physical iPhone.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=(process.argv.find(x=>x.startsWith('--base='))?.slice(7)||'http://127.0.0.1:8794/web/development-center/').split('#')[0];
const reviewOnly=process.argv.includes('--review-only');
const opts={headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']};
(async()=>{
 const browser=await chromium.launch(opts);
 const checks=[],errors=[],http=[];
 const run=async(label,fn)=>{await fn();checks.push(label);console.log("PASS "+label)};
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()])});
  const city=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getCity());
  const story=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.progress);
  const activeHall=id=>page.locator(`.city-feature-overlay[data-city-hall="${id}"]`);
  const ready=()=>page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity()?.ready,null,{timeout:45000});
  const open=async id=>{await page.locator('.city-actions').getByRole('button',{name:'功能',exact:true}).click();await page.locator(`.city-quick-list button[data-door-id="${id}"]`).click();await activeHall(id).waitFor({state:'visible',timeout:30000})};
  await page.goto(base+'#city',{waitUntil:'domcontentloaded'});await ready();
  if(!reviewOnly){await run('Standalone city start-week confirmation opens same-page actual story activity',async()=>{
   await open('activity');await activeHall('activity').locator('[data-entry-id="week"]').click();await page.getByRole('button',{name:'確認開始故事週（隔離試玩）',exact:true}).click();
   await page.locator('.story-workshop').waitFor({state:'visible'});await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.progress?.phase==='story');
   assert.equal((await story()).week,1);assert.equal((await story()).daySuccesses,0);
  });
  await run('Narrative legitimate completion increments exactly one story-week quota',async()=>{
   await page.locator('.story-school-grid button').first().click();await page.getByRole('button',{name:/午餐的合理理由/}).click();
   for(let i=0;i<5;i++){const choice=page.locator('.story-view-choice').first();const next=page.locator('.story-view-next');await page.waitForFunction(()=>Array.from(document.querySelectorAll('.story-view-next,.story-view-choice')).some(b=>b.offsetWidth>0&&!b.disabled));if(await choice.count())await choice.click();else await next.click();}
   await page.getByRole('heading',{name:'這一關完成了'}).waitFor({state:'visible'});assert.equal((await story()).weekSuccesses,1);
  });
  await run('Pause returns to Activity Hall entrance and actual locks guard quick/map entries',async()=>{
   await page.locator('.story-header').getByRole('button',{name:'返回主城',exact:true}).click();await ready();const s=await city();
   assert.equal(s.storyBridge.snapshot.paused,true);assert.equal(s.storyBridge.snapshot.weekSuccesses,1);assert.equal(Math.hypot(s.position.x-768,s.position.y-266),0);
   assert.equal(await page.getByLabel('測試週狀態').isDisabled(),true);
   await page.locator('.city-actions').getByRole('button',{name:'功能',exact:true}).click();
   for(const id of ['battle','contest'])assert.equal(await page.locator(`.city-quick-list button[data-door-id="${id}"]`).isDisabled(),true);
   for(const id of ['activity','workshop','library','shop','residence','arcade'])assert.equal(await page.locator(`.city-quick-list button[data-door-id="${id}"]`).isEnabled(),true);
   await page.locator('.city-actions').getByRole('button',{name:'地圖',exact:true}).click();
   for(const id of ['battle','contest'])assert.equal(await page.locator(`.city-map-door[data-door-id="${id}"]`).isDisabled(),true);
   if(process.env.CITY_BRIDGE_SCREENSHOTS)await page.screenshot({path:process.env.CITY_BRIDGE_SCREENSHOTS+'-map.png'});await page.getByRole('button',{name:'關閉地圖',exact:true}).click();
  });
  await run('Data Hall remains open in story pause, completed-story review denied',async()=>{
   await open('library');assert.equal(await activeHall('library').locator('[data-entry-id="replay"]').isDisabled(),true);
   await activeHall('library').getByRole('button',{name:'返回主城',exact:true}).click();
  });
  await run('Activity Hall resumes exact previous week and completed story count',async()=>{
   await open('activity');const entry=activeHall('activity').locator('[data-entry-id="week"]');assert.match(await entry.textContent(),/繼續故事/);await entry.click();await page.getByRole('button',{name:'繼續原故事（隔離試玩）',exact:true}).click();
   await page.locator('.story-workshop').waitFor({state:'visible'});await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.progress?.paused===false);
   const s=await story();assert.equal(s.week,1);assert.equal(s.weekSuccesses,1);assert.equal(s.completed['demo-a'],1);assert.equal(s.day,1);
  });
  }
  await run('Sunday Data Hall review opens from first legal completed story and exits back to Data Hall',async()=>{
   // Explicit diagnostic preset, not an operation in formal story play.
   if(!reviewOnly){await page.locator('.story-diagnostics summary').click();await page.getByRole('button',{name:'正常起始',exact:true}).click();await page.locator('.story-header').getByRole('button',{name:'返回主城',exact:true}).click();await ready();}
   await open('library');await activeHall('library').locator('[data-entry-id="replay"]').click();await page.getByRole('button',{name:'選擇已完成故事（隔離試玩）',exact:true}).click();
   await page.getByRole('heading',{name:'選擇已完成的故事'}).waitFor({state:'visible'});const before=await story();await page.locator('.story-school-grid button').first().click();await page.getByRole('button',{name:/已完成故事的回顧樣本/}).click();
   await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.progress?.mode==='review');let s=await story();assert.equal(s.active.index,0);await page.getByRole('button',{name:'跳過本關',exact:true}).click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.progress?.active?.index===1);
   await page.locator('.story-header').getByRole('button',{name:'返回資料館',exact:true}).click();await activeHall('library').waitFor({state:'visible'});await page.getByRole('button',{name:'選擇已完成故事（隔離試玩）',exact:true}).waitFor({state:'visible'});const after=(await city()).storyBridge.snapshot;
   assert.equal(after.mode,'story');assert.deepEqual(after.completed,before.completed);assert.equal(after.weekSuccesses,before.weekSuccesses);assert.equal(after.week,before.week);assert.equal(Math.hypot((await city()).position.x-382,(await city()).position.y-303),0);if(process.env.CITY_BRIDGE_SCREENSHOTS)await page.screenshot({path:process.env.CITY_BRIDGE_SCREENSHOTS+'-review-return.png'});
  });
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  console.log(JSON.stringify({pass:checks.length,checks,pageErrors:errors,httpErrors:http},null,2));
 }catch(e){console.error(JSON.stringify({checks,errors,http},null,2));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
