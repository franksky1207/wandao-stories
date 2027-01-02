/* U2 E actual local flow, isolated test repository; no direct state mutation.
   Run: WAND_AO=/path/to/main PLAYWRIGHT_MODULE=playwright CHROMIUM_EXECUTABLE=/path/to/chrome node live-flow.cjs
   Local static server serves readonly game; output in evidence/.
   Ordinary actual random results and timings will differ. */
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.WAND_AO||'/tmp/wandao-skill'),dir=path.join(__dirname,'evidence');
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const vps=[[390,844],[320,720],[844,390],[1024,360],[1280,900],[1440,900]];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/web/development-center/index.html';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
const studyCase=process.env.U2_STUDY_CASE||'initial';const onlyStudy=studyCase!=='initial';
const report={browser:browser.version(),contest:[],study:{},errors:[],http:[],scope:'Actual local isolated authority, no forced result; samples not statistics.'};
const save=()=>fs.writeFileSync(path.join(dir,studyCase==='retry'?'study-retry.json':studyCase==='threshold'?'study-threshold.json':'live-flow.json'),JSON.stringify(report,null,2)); 
try {
for(const mode of (onlyStudy?['study']:['contest','loss','study'])){
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true}),p=await context.newPage();
p.on('pageerror',e=>report.errors.push([mode,e.message]));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))report.http.push([mode,r.status(),r.url()])});
const state=()=>p.evaluate(async()=>{const ids=(await indexedDB.databases()).map(x=>x.name).filter(n=>n.startsWith('wandao.player.cdv.test.v1.session.')&&!n.endsWith('00000000-0000-4000-8000-000000000001'));if(ids.length!==1)return null;const {peekPlayerRepository}=await import('/src/player-state/repository.mjs');return (await peekPlayerRepository(ids[0]))?.state;});
const stats=()=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats?.());
const sleep=ms=>p.waitForTimeout(ms),until=async(fn,label,ms=55000)=>{const t=Date.now();while(Date.now()-t<ms){const x=await fn();if(x)return x;await sleep(100)}throw Error(label+' '+JSON.stringify(await stats()))};
const shot=async(name)=>{const f=name+'.jpg';await p.screenshot({path:path.join(dir,f),type:'jpeg',quality:82});return f};
const btn=name=>p.getByRole('button',{name,exact:true});
const measure=()=>p.evaluate(()=>{const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*10)/10)};return {viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],stage:rect('.exploration-contest-canvas,.study-stage'),rail:rect('.contest-scene-rail,.study-presentation-rail'),result:rect('[data-contest-result],.imm-dialog[data-panel=study-result]'),visible:(()=>{const e=document.querySelector('.exploration-activity');return e?Array.from(e.querySelectorAll('button')).filter(b=>b.getBoundingClientRect().width&&b.getBoundingClientRect().height).map(b=>b.textContent.trim()):[]})()}});
try{
if(mode==='study'){
 await p.goto(base+'#study',{waitUntil:'domcontentloaded'});await p.locator('.study-planner').waitFor({state:'visible',timeout:60000});
 if(studyCase==='threshold'){await btn('關閉').click();await p.getByLabel('測試工具',{exact:true}).click();await p.getByLabel('十項初始能力',{exact:true}).fill('38');await p.locator('[data-test-apply]').click();await p.locator('.study-planner').waitFor({state:'visible',timeout:60000});await until(async()=>(await state())?.abilities?.推理===38,'legal threshold fixture');}
 const before=await state();report.study.before={abilities:before.abilities,quota:before.quotas.study.points,location:before.location};const prefix=studyCase==='initial'?'study':'study-'+studyCase;await shot(studyCase==='initial'?'study-plan-initial':prefix+'-initial');await btn('依能力研習').click();
 await p.locator('.study-planner-option').filter({hasText:'數學學院'}).getByRole('button',{name:'加入 1 次'}).click();
 if(studyCase==='initial')await p.locator('.study-planner-option').filter({hasText:'數學學院'}).getByRole('button',{name:'加入 1 次'}).click();
 if(studyCase!=='threshold'){await btn('感知').click();await p.locator('.study-planner-option').filter({hasText:'天文學院'}).getByRole('button',{name:'加入 1 次'}).click();}
 const total=studyCase==='initial'?3:studyCase==='retry'?2:1;
 report.study.draft=await p.locator('.study-planner').innerText();
 await shot(studyCase==='initial'?'study-plan-three':studyCase==='retry'?'study-retry-plan-two':'study-threshold-plan');const started=Date.now();await btn('確認並開始研習（'+total+' 次）').click();
 await until(async()=>{const s=await stats();return s?.activityView?.playing&&s?.activityView?.elapsed>250?'active':null},'study active');
 report.study.active=[];
 for(const [w,h] of (studyCase==='initial'?vps:[[390,844]])){await p.setViewportSize({width:w,height:h});await sleep(100);report.study.active.push({...(await measure()),image:await shot(prefix+'-active-'+w+'x'+h),projection:(await stats())?.activityView?.presentation});}
 const summary=p.locator('.imm-dialog[data-panel=study-result]');await summary.waitFor({state:'visible',timeout:120000});const a=await state();
 report.study.final={elapsedMs:Date.now()-started,summary:a.collections.studySummary,location:a.location,quota:a.quotas.study.points};
 assert.equal(a.collections.studySummary.done,total);assert.equal(a.collections.studyPlan,null);assert(Date.now()-started>=total*5000);if(studyCase==='threshold')report.study.final.displayed=await summary.innerText();
 for(const [w,h] of (studyCase==='initial'?vps:[[390,844],[844,390]])){await p.setViewportSize({width:w,height:h});await sleep(50);if(w===390||w===844||w===1280)await shot(prefix+'-result-'+w+'x'+h);}
 save();
}else{
 await p.goto(base+'#contest',{waitUntil:'domcontentloaded'});await until(async()=>{const s=await stats();return s?.ready&&s.screen==='activity'&&!s.frame.transition&&await p.locator('.exploration-activity').count()},'contest entry');
 if(mode==='loss'){
  await p.getByLabel('測試工具',{exact:true}).click();await p.getByLabel('十項初始能力',{exact:true}).fill('24');await p.locator('[data-test-apply]').click();
  await until(async()=>(await state())?.abilities?.推理===24&&await btn('參加競賽').isVisible(),'legal threshold fixture');
 }
 if(mode==='contest'){
  report.contest.entry=[];
  for(const [w,h] of vps){await p.setViewportSize({width:w,height:h});await sleep(50);report.contest.entry.push({viewport:[w,h],image:await shot('contest-entry-'+w+'x'+h)});}
 }
 for(const id of mode==='contest'?['0','3','7']:['9']){
  await p.setViewportSize({width:390,height:844});
  await p.locator('[data-contest-id="'+id+'"]').click();const before=await state();const start=Date.now();await btn('參加競賽').click();await until(async()=>Boolean((await state())?.activity),'contest lock');const locked=(await state()).activity;
  assert.equal(String(locked.payload.contestId),id);
  // Mutation observer sees actual UI order incl. reveal text, no writes to the game state.
  await p.evaluate(()=>{window._u2Events=[];const o=new MutationObserver(()=>{const e=document.querySelector('.contest-round-line');if(e&&e.textContent!==window._u2Events.at(-1)?.text)window._u2Events.push({at:performance.now(),text:e.textContent})});o.observe(document.querySelector('.exploration-activity'),{subtree:true,characterData:true,childList:true});window._u2Observer=o;});
  await until(async()=>(await stats())?.activityView?.audio?.position>.4,'contest actual audio position');
  const record={mode,id,result:locked.payload.result,active:[],after:null};
  for(const [w,h] of vps){await p.setViewportSize({width:w,height:h});await sleep(70);const m=await measure();record.active.push({...m,image:await shot('contest-'+id+'-'+w+'x'+h),audio:(await stats())?.activityView?.audio?.trackId});}
  await p.locator('[data-contest-result]').waitFor({state:'visible',timeout:55000});
  const a=await state();record.after={elapsedMs:Date.now()-start,used:a.contest.used,rewardDelta:Object.fromEntries(Object.keys(locked.payload.result.rewards).map(k=>[k,a.resources[k]-before.resources[k]])),q:a.contest.q[id],activity:a.activity};
  assert(a.contest.used.includes(id));assert.equal(a.activity,null);
  record.revealTexts=await p.evaluate(()=>{window._u2Observer?.disconnect();return window._u2Events});
  record.resultImage=await shot('contest-'+id+'-result');await p.setViewportSize({width:844,height:390});record.resultLandscape=await shot('contest-'+id+'-result-landscape');
  await btn('確認結果').click();await until(async()=>await p.locator('[data-contest-group="used"] [data-contest-id="'+id+'"]').count()===1,'same hall return');
  record.returnLocation=(await state()).location;report.contest.push(record);save();console.log('contest',id,record.result.place,record.after.elapsedMs,record.revealTexts);
 }
}
assert(!(await p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name))).some(n=>n.includes('player.formal')));
}catch(e){report.errors.push([mode,e.stack]);await shot(mode+'-failure').catch(()=>{});save();throw e}finally{await context.close()}
}
save();assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
