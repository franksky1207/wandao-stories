// Actual local Chromium P5 workshop: feed the exact D03 dry-run bundle,
// normal UI inputs only, with external configuration; no public route.
const fs=require('node:fs'),fsp=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',dir=process.env.U2_C_EVIDENCE||path.join(__dirname,'evidence');
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
let bundle;
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://local').pathname);
 if(u==='/d03-author-bundle.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(bundle));}
 const file=path.resolve(root,'.'+u);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{const n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const a=+range[1],b=range[2]?Math.min(+range[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res);}}catch{res.writeHead(404).end();}
});
const result={phase:'U2 C targeted actual D03 input-only test: quiz/narrative only; no formal content or publication',checks:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'live-quiz.json'),JSON.stringify(result,null,2));
(async()=>{
 const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'d03-browser-'));
 try{
  const {prepareSamplePackage}=await import(path.join(root,'tests/tasks/author-sample.mjs'));
  const {readAuthorBundle,dryRunAuthorBundle}=await import(path.join(root,'tools/tasks/authoring.mjs'));
  bundle=await readAuthorBundle(await prepareSamplePackage(tmp));const {report}=await dryRunAuthorBundle(bundle,{isolated:true});assert.equal(report.blockers.length,0);result.authorDryRun=report;save();
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});result.browser=browser.version();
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
   const viewports=[[320,720],[844,390],[1024,360],[390,844],[1280,900],[1440,900]];
   let qRun=0;
   for(let i=0;i<10;i++){
      const prompt=await p.locator('.exploration-quiz-prompt').innerText();const q=bank.find(q=>q.prompt===prompt);assert(q);
      const vp=viewports[i%viewports.length];await p.setViewportSize({width:vp[0],height:vp[1]});
      const geometry=await p.evaluate(()=>{
       const clip=document.querySelector('.exploration-activity-main');const rect=clip.getBoundingClientRect(); 
       const get=(x)=>{const r=x.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),r.bottom<=rect.bottom+1&&r.top>=rect.top-1&&r.bottom<=innerHeight+1&&r.top>=0]};
       return {viewport:[innerWidth,innerHeight],clip:get(clip),scroll:[clip.scrollHeight,clip.clientHeight],question:get(document.querySelector('.exploration-quiz-prompt')),diagram:document.querySelector('.exploration-quiz-diagram svg')?get(document.querySelector('.exploration-quiz-diagram svg')):null,options:[...document.querySelectorAll('.exploration-quiz-options button')].map(get),timer:document.querySelector('.exploration-quiz-seconds').innerText};
      });
      const timeout=i===8;
      if(q.diagram||i<3)await p.screenshot({path:path.join(dir,'live-quiz-'+i+'-'+vp.join('x')+'.webp.png')});
      if(timeout){
        const t=performance.now();await p.locator('.exploration-review').waitFor({timeout:15000});qRun=performance.now()-t;
      }else await p.locator('.exploration-quiz-options button').nth(q.correctIndex).click();
      const review=await p.locator('.exploration-review').innerText();
      result.checks.push({label:'live-question',qId:q.id,geometry,timeout,review,elapsedWaitTimeout:timeout?qRun:null});
      await btn(i===9?'查看結果':'下一題').click();save();
   }
   await p.getByRole('heading',{name:'完成！'}).waitFor();
   assert.equal((await state()).quotas.story.points,99);await note('quiz-author-success',false);await resultBack();
   await npc(guide);if(await p.locator('.explore-dialogue').isVisible())await btn('聽取調查緣由').click();
   await p.locator('.story-view-next').waitFor({timeout:30000});
   for(let i=0;i<3;i++){
    await p.setViewportSize({width:390,height:844});
    await p.screenshot({path:path.join(dir,'live-avg-'+i+'.png')});
    const stats=await p.evaluate(()=>({actors:document.querySelectorAll('.story-view-npc').length,caption:document.querySelector('.story-view-dialog-text')?.textContent}));
    result.checks.push({label:'live-narrative',step:i,...stats});await p.locator('.story-view-next').click();
   }
   await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,98);await resultBack();
   result.success=true;assert.deepEqual(result.errors,[]);assert.deepEqual(result.http,[]);save();
  }catch(e){result.failure=e.stack;save();await p.screenshot({path:path.join(dir,'failure.png')}).catch(()=>{});throw e;}finally{await context.close();await browser.close();server.close();}
 }finally{await fsp.rm(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
