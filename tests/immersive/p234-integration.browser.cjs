// Actual feature-specific test-center route. No force-result or state-write
// helpers; assertions read the isolated IndexedDB snapshot after normal inputs.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.P234_EVIDENCE||'/tmp/p234-integration';
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f,n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const r=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(r){const a=+r[1],b=r[2]?Math.min(+r[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res)}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res)}}catch{res.writeHead(404).end()}});
const result={browser:null,source:process.env.P5_PUBLIC_URL||'local source',cases:[]},save=()=>fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(result,null,2));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=process.env.P5_PUBLIC_URL||'http://127.0.0.1:'+server.address().port+'/web/development-center/#progression';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(process.env.P5_PUBLIC_URL&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});result.browser=browser.version();
 const bank=(await import(path.join(root,'src/interaction/quiz/batch1-quiz.mjs'))).getQuizTheme('01').bank;
 try{for(const [name,w,h,touch] of [['desktop',1280,900,false],['desktop1440',1440,900,false],['portrait',390,844,true],['landscape',844,390,true],['narrow',320,720,true],['short',1024,360,false]]){
  if(process.env.P234_VIEW&&process.env.P234_VIEW!==name)continue;
  const context=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),page=await context.newPage(),report={name,w,h,checks:[],errors:[],http:[]};result.cases.push(report);
  page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))report.http.push([r.status(),r.url()])});
  const R=page.locator('#progression-workshop'),guide=R.locator('[data-exploration-guidance]'),btn=n=>R.getByRole('button',{name:n,exact:true}),shortcut=id=>R.locator('[data-imm-shortcut="'+id+'"]');
  const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter?.getProgression());
  const state=()=>page.evaluate(async()=>{const names=(await indexedDB.databases()).map(x=>x.name).filter(n=>n.startsWith('wandao.player.cdv.test.v1.session.'));if(names.length!==1)throw Error('incorrect namespace count '+names);const {peekPlayerRepository}=await import(new URL('../../src/player-state/repository.mjs',location.href).href);return (await peekPlayerRepository(names[0])).state;});
  const until=async(fn,msg,ms=50000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await page.waitForTimeout(100)}throw Error(msg+' '+JSON.stringify(await stats()))};
  const screen=(kind,id)=>until(async()=>{const s=await stats();return s?.ready&&s.screen===kind&&!s.pending&&!s.frame?.transition&&(!id||s.location.mapId===id)},'screen '+kind+' '+id);
  const note=async(label,shot=false)=>{const s=await state(),geom=await page.evaluate(()=>({viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],scroll:[scrollX,scrollY],frame:document.querySelectorAll('.immersive-frame').length,visibleCanvas:[...document.querySelectorAll('canvas')].filter(c=>c.getClientRects().length).length}));assert.equal(geom.frame,1);assert(geom.doc.every((x,i)=>x<=geom.viewport[i]+1));assert(geom.scroll.every(x=>x===0));assert(geom.visibleCanvas<=1);report.checks.push({label,geom,location:s.location,story:s.quotas.story.points,study:s.quotas.study.points,tracked:s.collections.trackedTask,skills:s.skills,tasks:s.tasks});if(shot)await page.screenshot({path:path.join(dir,name+'-'+label+'.png')});console.log(name,label);save()};
  const go=async label=>guide.locator('[data-guide-action]').filter({hasText:label}).first().click();
  const waitDialog=()=>until(async()=>await R.locator('.explore-dialogue').isVisible()||(await stats())?.screen==='activity','dialogue/activity');
  const walk=async name=>{await go('步行前往 '+name);await waitDialog()};
  const choose=async label=>{if(await R.locator('.explore-dialogue').isVisible())await btn(label).click()};
  const end=async()=>{await btn('返回探索').click();await screen('map')};
  try{
   await page.goto(url,{waitUntil:'domcontentloaded'});await screen('map','academy-02');
   await until(async()=>(await stats())?.frame?.panel==='tasks','initial task panel');
   assert.equal(await R.locator('[data-target-id]').count(),12);await note('01-overview',true);
   const row=R.locator('[data-target-id="01A-1"]');await row.getByRole('button',{name:'追蹤並前往發布人物'}).click();
   await screen('map','academy-01');assert.equal((await state()).collections.trackedTask,'cdv-task-01A-1');assert.equal(Object.keys((await state()).tasks).length,0);
   await waitDialog();await note('02-before-accept',true);if(await btn('失準的觀測紀錄').isVisible())await btn('失準的觀測紀錄').click();await btn('繼續').click();await until(async()=>!!(await state()).tasks['cdv-task-01A-1']?.accepted,'accepted');await screen('map');
   await note('03-accepted',true);assert.equal((await state()).quotas.story.points,100);
   await walk('巡訪導覽員');await choose('核對數量');await screen('activity');await btn('開始問答').click();
   for(let i=0;i<10;i++){const prompt=await R.locator('.exploration-quiz-prompt').innerText(),q=bank.find(q=>q.prompt===prompt);assert(q);await R.locator('.exploration-quiz-options button').filter({hasText:q.options[q.correctIndex]}).first().click();await btn(i===9?'查看結果':'下一題').click();}
   await R.getByRole('heading',{name:'完成！'}).waitFor();await note('04-q-success',true);await end();
   await walk('巡訪導覽員');await choose('聽取調查緣由');await screen('activity');await btn('開始劇情').click();for(let i=0;i<3;i++)await R.locator('.story-view-next').click({timeout:20000});await R.getByRole('heading',{name:'完成！'}).waitFor();await note('05-n-success',true);await end();
   await walk('巡訪導覽員');await btn('領取觀測紀錄紙').click();await screen('map');const range=guide.locator('[data-guide-level="range"]');assert.match(await range.innerText(),/天文學院/);assert.doesNotMatch(await range.innerText(),/星環觀測員|p49/);
   await go('前往 天文學院');await screen('map','academy-02');await shortcut('map').click();await R.locator('[data-exploration-npc="cdv-npc-astro-guide"]').click();await waitDialog();await choose('校正星環燈陣');await screen('activity');await btn('開始挑戰').click();await R.locator('button.ig-cell').nth(0).click();await R.locator('button.ig-cell').nth(8).click();await R.getByRole('heading',{name:'完成！'}).waitFor();await note('06-c-success',true);await end();
   await go('前往 數學學院');await screen('map','academy-01');await waitDialog();await btn('交付觀測紀錄紙').click();await screen('map');
   await walk('巡訪導覽員');await btn('回報：失準的觀測紀錄').click();await until(async()=>(await state()).skills['01A']===1,'skill acquired');await until(async()=>(await stats())?.frame?.panel==='reward','reward window');
   let s=await state();assert.equal(s.quotas.story.points,97);assert.equal(s.collections.trackedTask,null);await note('07-reward',true);await btn('繼續探索').click();assert(!(await guide.isVisible()),'reward is shown once, no second completion tracker');
   await shortcut('role').click();await R.locator('[data-role-tab="skills"]').click();assert(await R.locator('[data-ability-id="01A"]').isVisible());await note('08-learned',true);await R.locator('.imm-dialog-head').getByRole('button',{name:'關閉',exact:true}).click();
   const dbBefore=await page.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));await page.reload();await screen('map','academy-02');s=await state();assert.equal(s.skills['01A'],undefined);assert.equal(s.quotas.story.points,100);const dbAfter=await page.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(!dbAfter.includes(dbBefore[0])&&!dbAfter.includes('wandao.player.formal.v1'));await note('09-isolated-reload',true);
   assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;save();
  }catch(e){report.error=e.stack;await page.screenshot({path:path.join(dir,name+'-error.png')}).catch(()=>{});save();throw e}finally{await context.close()}
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
