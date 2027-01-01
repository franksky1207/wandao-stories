// Actual local Chromium P5 workshop: feed the exact D03 dry-run bundle,
// normal UI inputs only, with external configuration; no public route.
const fs=require('node:fs'),fsp=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.D03_AUTHOR_EVIDENCE||'/tmp/d03-author-browser';
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
let bundle;
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://local').pathname);
 if(u==='/d03-author-bundle.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(bundle));}
 const file=path.resolve(root,'.'+u);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{const n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const a=+range[1],b=range[2]?Math.min(+range[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res);}}catch{res.writeHead(404).end();}
});
const result={phase:'D03 author input-only fixture, no formal content or publication',checks:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(result,null,2));
(async()=>{
 const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'d03-browser-'));
 try{
  const {prepareSamplePackage}=await import(path.join(root,'tests/tasks/author-sample.mjs'));
  const {readAuthorBundle,dryRunAuthorBundle}=await import(path.join(root,'tools/tasks/authoring.mjs'));
  bundle=await readAuthorBundle(await prepareSamplePackage(tmp));const {report}=await dryRunAuthorBundle(bundle,{isolated:true});assert.equal(report.blockers.length,0);result.authorDryRun=report;save();
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});result.browser=browser.version();
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage();
  p.on('pageerror',e=>result.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))result.http.push([r.status(),r.url()]);});
  const stats=()=>p.evaluate(()=>window.d03?.stats()),state=()=>p.evaluate(()=>window.d03?.snapshot()?.state),btn=name=>p.getByRole('button',{name,exact:true});
  const until=async(fn,msg,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(150);}throw Error(msg+' '+JSON.stringify(await stats()));};
  const map=()=>until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'&&!s.pending&&!s.frame?.transition;},'map return');
  const note=async(label,shot=true)=>{const s=await state();const geom=await p.evaluate(()=>({viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],frame:document.querySelectorAll('.immersive-frame').length}));
   assert.equal(geom.frame,1);assert(geom.doc.every((x,i)=>x<=geom.viewport[i]+1));result.checks.push({label,geom,location:s.location,story:s.quotas.story.points,study:s.quotas.study.points,skill:s.skills['01A']??0,fragments:s.fragments,tasks:s.tasks});if(shot)await p.screenshot({path:path.join(dir,label+'.png')});save();console.log(label);};
  const npc=async (id,done=async()=>false)=>{await map();await p.locator('[data-imm-shortcut=map]').click();await p.locator('[data-exploration-npc="'+id+'"]').click();await until(async()=>await p.locator('.explore-dialogue').isVisible()||(await stats())?.screen==='activity'||await done(),'NPC '+id);};
  const travel=async(label,id)=>{await map();await p.locator('[data-imm-shortcut=menu]').click();await btn('跨院傳送').click();await btn(label).click();await until(async()=> (await stats())?.location.mapId===id,'travel '+id);await map();};
  const resultBack=async()=>{await btn('返回探索').click();await map();};
  const guide='cdv-npc-math-guide',astro='cdv-npc-astro-guide',contact='cdv-npc-math-contact',id=bundle.tasks[0].id,bank=bundle.tasks[0].points[0].config.questions;
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/tests/tasks/author-fixture.html',{waitUntil:'domcontentloaded'});
   await p.locator('[data-exploration-task-progress]').waitFor({state:'visible',timeout:90000});await note('01-author-start');
   const target=p.locator('[data-target-id="01A-1"]'),route=p.locator('details[data-route-id="01A"]');if(!await route.evaluate(e=>e.open))await route.locator('summary').click();
   await target.getByRole('button',{name:'前往發布人物'}).click();await until(async()=> (await stats())?.location.mapId==='academy-01','cross academy');await until(async()=>p.locator('.explore-dialogue').isVisible(),'accept');
   assert(!Object.keys((await state()).tasks).length);await note('02-before-autoaccept');
   if(await btn(bundle.tasks[0].title).isVisible())await btn(bundle.tasks[0].title).click();await btn('繼續').click();await until(async()=>!!(await state()).tasks[id]?.accepted,'accepted');await map();assert.equal((await state()).quotas.story.points,100);await note('03-accepted');
   const row=p.locator('[data-action-id="'+id+'"]');await row.locator('.explore-action-compact-multiple').click();await row.locator('[data-action-key]').filter({hasText:'核對數量'}).click();await btn('開始問答').click();await until(async()=> (await state()).activity?.type==='task-quiz','quiz started');const first=(await state()).activity.id;
   for(let pass=0;pass<2;pass++){
    for(let i=0;i<10;i++){const prompt=await p.locator('.exploration-quiz-prompt').innerText();const q=bank.find(q=>q.prompt===prompt);assert(q);await p.locator('.exploration-quiz-options button').nth(pass?q.correctIndex:(q.correctIndex+1)%4).click();await btn(i===9?'查看結果':'下一題').click();}
    if(pass===0){await p.getByRole('heading',{name:'本次未通過'}).waitFor();assert.equal((await state()).quotas.story.points,100);await note('04-quiz-failed-free');await btn('重新挑戰').click();await until(async()=> (await state()).activity?.type==='task-quiz','retry');assert.notEqual((await state()).activity.id,first);}
   }
   await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,99);await resultBack();
   // Independent narrative does not ask for an extra start confirmation.
   await npc(guide);if(await p.locator('.explore-dialogue').isVisible())await btn('聽取調查緣由').click();await p.locator('.story-view-next').waitFor({timeout:30000});for(let i=0;i<3;i++)await p.locator('.story-view-next').click();await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,98);await note('05-narrative-author');await resultBack();
   await npc(guide,async()=> (await state()).tasks[id].items['observation-sheet'].held===1);if(await p.locator('.explore-dialogue').isVisible())await btn('領取觀測紀錄紙').click();await until(async()=> (await state()).tasks[id].items['observation-sheet'].held===1,'pickup');await map();assert.equal((await state()).quotas.story.points,98);
   await travel('天文學院','academy-02');await npc(astro);if(await p.locator('.explore-dialogue').isVisible())await btn('校正星環燈陣').click();await btn('開始挑戰').click();await p.locator('button.ig-cell').nth(4).click();await p.getByRole('heading',{name:'完成！'}).waitFor({timeout:30000});assert.equal((await state()).quotas.story.points,97);await note('06-new-external-board-success');await resultBack();
   await travel('數學學院','academy-01');await npc(guide,async()=> (await state()).tasks[id].items['observation-sheet'].delivered===1);if(await p.locator('.explore-dialogue').isVisible())await btn('交付觀測紀錄紙').click();await until(async()=> (await state()).tasks[id].items['observation-sheet'].delivered===1,'delivery');await map();await npc(guide,async()=> (await state()).skills['01A']===1);if(await p.locator('.explore-dialogue').isVisible())await btn('回報：'+bundle.tasks[0].title).click();await until(async()=> (await state()).skills['01A']===1,'grant');await note('07-legal-skill-acquisition');assert.equal((await state()).quotas.story.points,97);
   // Same disposable database reload proves authored definition revision and
   // acquisition receipt persist; no repeated reward or fake fixture grant.
   const namespace=await p.evaluate(()=>window.d03.namespace);await p.reload({waitUntil:'domcontentloaded'});await until(async()=>windowCheck(), 'reload');async function windowCheck(){return (await state())?.skills['01A']===1;}
   assert.equal(await p.evaluate(()=>window.d03.namespace),namespace);const reloaded=await state();assert.equal(reloaded.skills['01A'],1);assert.equal(reloaded.quotas.story.points,97);assert.equal(reloaded.tasks[id].completed,true);await note('08-persisted');
   for(const [w,h] of [[844,390],[1280,900]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(500);await note('09-after-reload-'+w+'x'+h);}
   const namespaces=await p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(namespaces.every(n=>n.startsWith('wandao.player.cdv.test.v1.session.')),'formal namespace contamination');
   result.namespace=namespace;result.success=true;assert.deepEqual(result.errors,[]);assert.deepEqual(result.http,[]);save();
  }catch(e){result.failure=e.stack;save();await p.screenshot({path:path.join(dir,'failure.png')}).catch(()=>{});throw e;}finally{await context.close();await browser.close();server.close();}
 }finally{await fsp.rm(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
