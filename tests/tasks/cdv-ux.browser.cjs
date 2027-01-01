// Player-facing entry and normal controls only. Read-only IDB inspection verifies
// the effects of actual UI actions; no state injection or success hooks.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const root=path.resolve(__dirname,'../..');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f,n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const r=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(r){const a=+r[1],b=r[2]?Math.min(+r[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res)}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res)}}catch{res.writeHead(404).end()}});
const dir=process.env.CDV_UX_EVIDENCE||'/tmp/cdv-ux-browser';fs.mkdirSync(dir,{recursive:true});
const result={browser:null,source:process.env.CDV_UX_URL||'local source',cases:[]};
const bankPromise=import(path.join(root,'src/interaction/quiz/batch1-quiz.mjs')).then(m=>m.getQuizTheme('01').bank);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.CDV_UX_URL||'http://127.0.0.1:'+server.address().port+'/web/development-center/#progression';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(process.env.CDV_UX_URL&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});result.browser=browser.version();
 try {
 for(const [name,w,h,touch] of [['desktop',1280,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
  if(process.env.CDV_UX_VIEW&&name!==process.env.CDV_UX_VIEW)continue;
  const context=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,acceptDownloads:true});const page=await context.newPage(),report={name,w,h,touch,checks:[],errors:[],http:[]};result.cases.push(report);
  page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))report.http.push([r.status(),r.url()])});
  const R=page.locator('#progression-workshop'),quick=R.locator('.explore-quick-actions'),guide=R.locator('[data-exploration-guidance]'),overview=R.locator('[data-exploration-task-progress]'),panel=R.locator('[data-progression-panel]'),btn=n=>R.getByRole('button',{name:n,exact:true});
  const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter?.getProgression());
  const state=()=>page.evaluate(async()=>{const db=await new Promise((yes,no)=>{let r=indexedDB.open('wandao.player.cdv.test.v1');r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)});try{return await new Promise((yes,no)=>{const r=db.transaction('snapshot','readonly').objectStore('snapshot').get('single');r.onsuccess=()=>yes(r.result.current.body.state);r.onerror=()=>no(r.error)})}finally{db.close()}});
  const until=async(fn,msg,ms=85000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await page.waitForTimeout(120)}throw Error(msg)};
  const ready=()=>until(async()=>!!(await stats())?.ready,'not ready');
  const mapReady=id=>until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'&&(!id||s.location.mapId===id)},'not on map '+id);
  const save=()=>fs.writeFileSync(path.join(dir,'evidence.json'),JSON.stringify(result,null,2));
  const screenshot=async label=>{await page.screenshot({path:path.join(dir,name+'-'+label+'.png')});const over=await page.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth}));assert(over.scroll<=over.viewport+3,'horizontal overflow '+name+' '+label+' '+JSON.stringify(over));};
  const note=async(label,shot=false)=>{const s=await state();report.checks.push({label,story:s.quotas.story.points,study:s.quotas.study.points,reasoning:s.abilities['推理'],skills:s.skills,tracked:s.collections.trackedTask,location:s.location,contestUsed:s.contest.used.length});console.log(name,label);if(shot)await screenshot(label);save()};
  const travel=async id=>{await R.locator('[data-exploration-map]').selectOption(id);await R.locator('[data-exploration-travel]').click();await mapReady(id)};
  const activateQuick=async label=>{await quick.getByRole('button',{name:label,exact:true}).click()};
  const go=async label=>{const b=guide.locator('[data-guide-action]').filter({hasText:label}).first();await b.click()};
  const waitDialog=()=>until(async()=>await R.locator('.explore-dialogue').isVisible()||(await stats())?.screen==='activity','no dialogue/activity');
  const walkGuide=async name=>{await go('步行前往 '+name);await waitDialog()};
  const choose=async(label)=>{if(await R.locator('.explore-dialogue').isVisible())await btn(label).click()};
  const end=async()=>{await btn('返回探索').click();await mapReady()};
  const chooseActivity=async(label,kind,name='巡訪導覽員')=>{await walkGuide(name);await choose(label);await btn('開始'+kind).click();await until(async()=>!!(await stats()).activity,'activity '+kind)};
  try {
   await page.goto(url,{waitUntil:'domcontentloaded'});await ready();await mapReady('radial');assert.equal((await state()).abilities['推理'],40);assert.deepEqual((await state()).skills,{});await page.waitForTimeout(300);assert((await page.evaluate(()=>scrollY))<5,'fresh visitor must see first-screen navigation');await screenshot('01-start');
   await activateQuick('前往研習');await travel('academy-01');await activateQuick('前往研習');await until(async()=>{const s=await stats();return s?.screen==='scene'&&s.location.sceneId==='bg-01-02'},'study scene');await btn('開始研習').click();await R.getByLabel('研習次數').selectOption('1');await btn('開始研習').click();await until(async()=>!(await state()).activity&&(await state()).abilities['推理']>=43,'real study',30000);await note('02-study',true);
   await btn('返回探索').click();await btn('返回原探索位置').click();await mapReady();await travel('academy-02');
   await activateQuick('任務總覽');await page.getByLabel('任務總覽學院').selectOption('01');assert.equal(await R.locator('[data-target-id]').count(),12);const row=R.locator('[data-target-id="01A-1"]'),locked=R.locator('[data-target-id="01A-2"]');assert.equal(await row.getAttribute('data-task-status'),'available');assert.equal(await locked.getAttribute('data-task-status'),'locked');assert.match(await locked.innerText(),/120|未達/);await overview.scrollIntoViewIfNeeded();await screenshot('03-overview');
   await row.getByRole('button',{name:'追蹤',exact:true}).click();await guide.waitFor();assert.match(await guide.innerText(),/尚未承接/);assert.equal(Object.keys((await state()).tasks).length,0);assert.equal((await state()).collections.trackedTask,'cdv-task-01A-1');assert.equal(await overview.evaluate(e=>e.open),false);await note('04-track-unaccepted',true);
   await go('前往 數學學院');await mapReady('academy-01');await walkGuide('巡訪導覽員');assert.match(await R.locator('.explore-dialogue').innerText(),/兩份|觀測|導覽員/);if(await btn('失準的觀測紀錄').isVisible())await btn('失準的觀測紀錄').click();await btn('繼續').click();await mapReady();await until(async()=>!!(await state()).tasks['cdv-task-01A-1']?.accepted,'not accepted');
   assert.match(await guide.innerText(),/核對數量/);assert.match(await guide.innerText(),/聽取調查緣由/);assert.equal((await state()).quotas.story.points,100);await note('05-accepted-parallel',true);
   // Full path in all three viewports unless explicitly requested as a smoke.
   if(process.env.CDV_UX_SMOKE==='1'&&name!=='desktop'){report.success=true;save();continue;}
   const bank=await bankPromise;
   await chooseActivity('核對數量','問答');await screenshot('06-quiz');for(let i=0;i<10;i++){const prompt=await R.locator('.exploration-quiz-prompt').innerText();const q=bank.find(q=>q.prompt===prompt);assert(q);await R.locator('.exploration-quiz-options button').filter({hasText:q.options[q.correctIndex]}).first().click();await btn(i===9?'查看結果':'下一題').click()}await R.getByRole('heading',{name:'完成！'}).waitFor();await end();
   assert.match(await guide.innerText(),/校正星環燈陣/);assert.match(await guide.innerText(),/聽取調查緣由/);await note('07-quiz-success-guide',true);
   await chooseActivity('聽取調查緣由','劇情');for(let i=0;i<3;i++)await R.locator('.story-view-next').click({timeout:20000});await R.getByRole('heading',{name:'完成！'}).waitFor();await end();
   await walkGuide('巡訪導覽員');await btn('領取觀測紀錄紙').click();await mapReady();
   const range=guide.locator('[data-guide-level="range"]');assert.match(await range.innerText(),/天文學院/);assert.doesNotMatch(await range.innerText(),/星環觀測員|p49/);await go('前往 天文學院');await mapReady('academy-02');await screenshot('08-range-arrived');
   // Range intentionally reveals only academy; normal map NPC list is used to explore.
   await R.locator('[data-exploration-npc="cdv-npc-astro-guide"]').click();await waitDialog();await choose('校正星環燈陣');await btn('開始挑戰').click();await R.locator('button.ig-cell').nth(0).click();await R.locator('button.ig-cell').nth(8).click();await R.getByRole('heading',{name:'完成！'}).waitFor({timeout:30000});await end();await note('09-challenge-success',true);
   await go('前往 數學學院');await mapReady('academy-01');await walkGuide('巡訪導覽員');await btn('交付觀測紀錄紙').click();await mapReady();
   await walkGuide('巡訪導覽員');await btn('回報：失準的觀測紀錄').click();await mapReady();await until(async()=>(await state()).skills['01A']===1,'skill missing');assert.equal((await state()).collections.trackedTask,null);assert.match(await guide.innerText(),/任務已完成|已取得/);assert.match(await guide.innerText(),/下一階|120/);assert.equal((await state()).quotas.story.points,97);await page.waitForTimeout(650);const completedRect=await guide.boundingBox();assert(completedRect&&completedRect.y>=0&&completedRect.y< h-70,'completion card must be brought into the viewport');await note('10-acquired',true);
   await panel.locator(':scope > summary').click();await panel.locator('[data-progression-section=owned]').click();assert.match(await panel.innerText(),/折線截擊/);await screenshot('11-skill-panel');await panel.locator(':scope > summary').click();
   const acquired=(await state()).skills['01A'];await page.reload();await ready();await mapReady('academy-01');assert.equal((await state()).skills['01A'],acquired);await note('12-reload');if(process.env.CDV_UX_TASK_ONLY==='1'){assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;save();continue;}
   // Competition normal individual attendance, real outcome/reward.
   await activateQuick('競賽館');await mapReady('radial');await activateQuick('競賽館');await until(async()=>{const s=await stats();return s?.screen==='scene'&&s.location.sceneId},'contest hall');await btn('參加校內競賽').click();const select=R.getByLabel('選擇競賽');await select.waitFor();assert.equal(await select.locator('option').count(),13);await screenshot('13-contest-choice');await btn('參加競賽').click();await until(async()=>!!(await state()).activity,'contest lock');const lockedContest=(await state()).activity.payload.result;await until(async()=>!(await state()).activity,'competition finish',120000);assert.equal((await state()).contest.used.length,1);await screenshot('14-contest-result');report.contest={place:lockedContest.place,rewards:lockedContest.rewards};
   await btn('返回探索').click();await btn('返回原探索位置').click();await mapReady();await note('15-contest-return',true);
   assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;save();
  }catch(e){report.error=e.stack;await page.screenshot({path:path.join(dir,name+'-failure.png')}).catch(()=>{});save();throw e}finally{await context.close()}
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
