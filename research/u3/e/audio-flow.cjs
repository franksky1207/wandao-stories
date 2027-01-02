// Actual local Chromium P5 workshop: feed the exact D03 dry-run bundle,
// normal UI inputs only, with external configuration; no public route.
const fs=require('node:fs'),fsp=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(process.env.WANDAO_ROOT||process.argv[2]||'/tmp/wandao-skill'),dir=path.resolve(process.argv[3]||path.join(__dirname,'evidence'));
const mode=process.env.U3_AUDIO_VARIANT||'baseline';
const patches=new Map();
function replaceOnce(src,a,b){assert.equal(src.split(a).length,2,'unexpected baseline '+a);return src.replace(a,b)}
let av=fs.readFileSync(path.join(root,'src/exploration/activity-view.mjs'),'utf8'),workshop=fs.readFileSync(path.join(root,'src/exploration/workshop.mjs'),'utf8');
// Observability only: wrap sound engine's original playEffect without substituting or synthesizing any audio.
av=replaceOnce(av,"const unsubscribe=prefs.subscribe?.(v=>apply(audio,v));","if(ownerId==='exploration-challenge'){const play=audio.playEffect;window.__u3AudioTrace??=[];audio.playEffect=async(id,...args)=>{const row={id,phase:service.getSnapshot().state.activity?.type??null,story:service.getSnapshot().state.quotas.story.points,begin:performance.now()};window.__u3AudioTrace.push(row);row.returned=await play(id,...args);row.end=performance.now();row.status=audio.getStatus();return row.returned};window.__u3ChallengeAudio=audio;} const unsubscribe=prefs.subscribe?.(v=>apply(audio,v));");
if(mode.startsWith('candidate')){
workshop=replaceOnce(workshop,"worldMusicSuppressed=type==='activity'||type==='notice';","worldMusicSuppressed=type==='notice';");
workshop=replaceOnce(workshop,"screenShow('activity');setMapSuspended(true,{music:true});","screenShow('activity');worldMusicSuppressed=type==='study'||Boolean(state()?.activity&&['contest','off-campus','task-battle'].includes(type));worldAudio.setExternalMusicActive(worldMusicSuppressed);setMapSuspended(true,{music:worldMusicSuppressed});");
av=replaceOnce(av,"if(!disposed)onWorldMusicSuppressed(true);await draw();","if(!disposed)onWorldMusicSuppressed(['contest','off-campus','task-battle'].includes(type));await draw();");
av=replaceOnce(av,"playSound:cue=>{const id={success:'sfx-shared-success-01',failure:'sfx-shared-failure-01',interaction:'sfx-ui-click-01',error:'sfx-ui-error-01'}[cue];if(id)void au.audio.playEffect(id);},","playSound:cue=>{const id={interaction:'AV-WOOD-CLICK',error:'P-S14-a'}[cue];if(id)void au.audio.playEffect(id);},");
av=replaceOnce(av,"const release=formalChallengeAudio;formalChallengeAudio=null;await release?.dispose();showResult(controller.getView());","void au.audio.playEffect(result.success?'G04':'G05');showResult(controller.getView());");
av=replaceOnce(av,"async function startAndDraw(params=ctx){localResult=null;","async function startAndDraw(params=ctx){const prev=formalChallengeAudio;formalChallengeAudio=null;await prev?.dispose();localResult=null;");
}
if(mode==='candidate-refined'){
workshop=replaceOnce(workshop,"function screenShow(type){","function screenShow(type,{music=type==='notice'}={}){");
workshop=replaceOnce(workshop,"worldMusicSuppressed=type==='notice';","worldMusicSuppressed=music;");
workshop=replaceOnce(workshop,"screenShow('activity');worldMusicSuppressed=type==='study'||Boolean(state()?.activity&&['contest','off-campus','task-battle'].includes(type));worldAudio.setExternalMusicActive(worldMusicSuppressed);setMapSuspended(true,{music:worldMusicSuppressed});","screenShow('activity',{music:type==='study'||Boolean(state()?.activity&&['contest','off-campus','task-battle'].includes(type))});setMapSuspended(true,{music:worldMusicSuppressed});");
av=replaceOnce(av,"interaction:'AV-WOOD-CLICK',error:'P-S14-a'","interaction:'AV-WOOD-CLICK',click:'AV-WOOD-CLICK',hit:'P-S04-a',error:'P-S14-a',miss:'P-S14-a'");
av=replaceOnce(av,"onResult:result=>void run(async()=>{await controller.finishAuthorityChallenge(sessionId,result);if(disposed)return;","onResult:result=>void run(async()=>{const settled=await controller.finishAuthorityChallenge(sessionId,result);if(disposed||settled.activity?.id===sessionId||settled.lastResult?.activity?.id!==sessionId)return;");
av=replaceOnce(av,"for(const audio of [contestAudio,battleAudio])","for(const audio of [contestAudio,battleAudio,formalChallengeAudio?.audio])");
}
patches.set('/src/exploration/activity-view.mjs',av);patches.set('/src/exploration/workshop.mjs',workshop);
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
let bundle;
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://local').pathname);
 if(patches.has(u)){const b=Buffer.from(patches.get(u));res.writeHead(200,{'Content-Type':'text/javascript','Content-Length':b.length});return res.end(b);}
 if(u==='/d03-author-bundle.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(bundle));}
 const file=path.resolve(root,'.'+u);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{const n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const a=+range[1],b=range[2]?Math.min(+range[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res);}}catch{res.writeHead(404).end();}
});
const result={phase:'U3 audio actual D03 player flow; baseline observed or candidate response only; no formal content or publication',mode,checks:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'audio-flow-'+mode+'.json'),JSON.stringify(result,null,2));
(async()=>{
 const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'d03-browser-'));
 try{
  const {prepareSamplePackage}=await import(path.join(root,'tests/tasks/author-sample.mjs'));
  const {readAuthorBundle,dryRunAuthorBundle}=await import(path.join(root,'tools/tasks/authoring.mjs'));
  bundle=await readAuthorBundle(await prepareSamplePackage(tmp));if(mode==='candidate-refined'){const c=bundle.tasks[0].points.find(p=>p.kind==='challenge');c.npcId='cdv-npc-math-guide';c.label='隔離驗證奪尾棋';c.guidance='exact';c.config={kind:'challenge',versionId:'C63-1',academyId:'01',configId:'u3-existing-seven-bead',revision:1,config:{piles:[7],max:2,label:'數學學院｜七珠奪尾',context:'七枚籌珠，兩人輪流只能取1或2，最後拿走珠子的人勝。',style:'math'}};}const {report}=await dryRunAuthorBundle(bundle,{isolated:true});assert.equal(report.blockers.length,0);result.authorDryRun=report;save();
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});result.browser=browser.version();
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage();
  p.on('pageerror',e=>result.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))result.http.push([r.status(),r.url()]);});
  const stats=()=>p.evaluate(()=>window.d03?.stats()),state=()=>p.evaluate(()=>window.d03?.snapshot()?.state),btn=name=>p.getByRole('button',{name,exact:true});
  const until=async(fn,msg,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(150);}throw Error(msg+' '+JSON.stringify(await stats()));};
  const map=()=>until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'&&!s.pending&&!s.frame?.transition;},'map return');
  const note=async(label,shot=false)=>{const s=await state();const geom=await p.evaluate(()=>({viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],frame:document.querySelectorAll('.immersive-frame').length}));
   assert.equal(geom.frame,1);assert(geom.doc.every((x,i)=>x<=geom.viewport[i]+1));result.checks.push({label,geom,location:s.location,story:s.quotas.story.points,study:s.quotas.study.points,skill:s.skills['01A']??0,fragments:s.fragments,tasks:s.tasks,worldAudio:(await stats()).worldAudio,audioTrace:await p.evaluate(()=>window.__u3AudioTrace??[]),challengeAudioNow:await p.evaluate(()=>window.__u3ChallengeAudio?.getStatus()??null)});if(shot)await p.screenshot({path:path.join(dir,label+'.png')});save();console.log(label);};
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
   if(await btn(bundle.tasks[0].title).isVisible())await btn(bundle.tasks[0].title).click();await btn('繼續').click();await until(async()=>!!(await state()).tasks[id]?.accepted,'accepted');await map();assert.equal((await state()).quotas.story.points,100);await until(async()=> (await stats())?.worldAudio?.track?.musicSources>0,'world BGM');await note('03-accepted');
   const row=p.locator('[data-action-id="'+id+'"]');await row.locator('.explore-action-compact-multiple').click();await row.locator('[data-action-key]').filter({hasText:'核對數量'}).click();await btn('開始問答').click();await until(async()=> (await state()).activity?.type==='task-quiz','quiz started');const first=(await state()).activity.id;await note('quiz-playing-start');await p.waitForTimeout(900);await note('quiz-playing-later');
   for(let pass=mode==='candidate-refined'?1:0;pass<2;pass++){
    for(let i=0;i<10;i++){const prompt=await p.locator('.exploration-quiz-prompt').innerText();const q=bank.find(q=>q.prompt===prompt);assert(q);await p.locator('.exploration-quiz-options button').nth(pass?q.correctIndex:(q.correctIndex+1)%4).click();await btn(i===9?'查看結果':'下一題').click();}
    if(pass===0){await p.getByRole('heading',{name:'本次未通過'}).waitFor();assert.equal((await state()).quotas.story.points,100);await note('04-quiz-failed-free');await btn('重新挑戰').click();await until(async()=> (await state()).activity?.type==='task-quiz','retry');assert.notEqual((await state()).activity.id,first);}
   }
   await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,99);await note('quiz-result');await resultBack();await note('quiz-return');
   // Independent narrative does not ask for an extra start confirmation.
   await npc(guide);if(await p.locator('.explore-dialogue').isVisible())await btn('聽取調查緣由').click();await p.locator('.story-view-next').waitFor({timeout:30000});await note('narrative-playing-start');await p.waitForTimeout(900);await note('narrative-playing-later');for(let i=0;i<3;i++)await p.locator('.story-view-next').click();await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,98);await note('05-narrative-author');await resultBack();await note('narrative-return');
   await npc(guide,async()=> (await state()).tasks[id].items['observation-sheet'].held===1);if(await p.locator('.explore-dialogue').isVisible())await btn('領取觀測紀錄紙').click();await until(async()=> (await state()).tasks[id].items['observation-sheet'].held===1,'pickup');await map();assert.equal((await state()).quotas.story.points,98);
   if(mode==='candidate-refined'){
    await npc(guide);if(await p.locator('.explore-dialogue').isVisible())await btn('隔離驗證奪尾棋').click();await btn('開始挑戰').click();const amount=n=>p.locator('button[data-amount="'+n+'"]').click();
    await amount(2);for(let i=0;i<4&&!(await p.getByRole('heading',{name:'本次未通過'}).isVisible());i++){if(await p.locator('button[data-amount="1"]').isVisible())await amount(1);else break;}
    await p.getByRole('heading',{name:'本次未通過'}).waitFor();assert.equal((await state()).quotas.story.points,98);await note('challenge-failure-result');await p.waitForTimeout(350);await note('challenge-failure-tail-350ms');await p.waitForTimeout(2000);await note('challenge-failure-tail-complete');
    await btn('重新挑戰').click();await p.locator('button[data-amount="1"]').waitFor();await amount(1);await p.waitForTimeout(350);await note('challenge-interaction-playing');for(let i=0;i<4&&!(await p.getByRole('heading',{name:'完成！'}).isVisible());i++){if(await p.locator('button[data-amount="1"]').isVisible()){const n=Number(await p.locator('[data-pile="0"] .pit-number').innerText());await amount(n%3||1)}else break;}
   }else {await travel('天文學院','academy-02');await npc(astro);if(await p.locator('.explore-dialogue').isVisible())await btn('校正星環燈陣').click();await btn('開始挑戰').click();await p.locator('button.ig-cell').nth(0).click();await p.waitForTimeout(350);await p.locator('button.ig-cell').nth(0).click();await p.waitForTimeout(350);await note('challenge-interaction-playing');await p.locator('button.ig-cell').nth(4).click();}
   await p.getByRole('heading',{name:'完成！'}).waitFor({timeout:30000});assert.equal((await state()).quotas.story.points,97);await note('06-new-external-board-success');await p.waitForTimeout(350);await note('challenge-result-tail-350ms');await p.waitForTimeout(2000);await note('challenge-result-tail-complete');await resultBack();await note('challenge-return');
   if(mode!=='candidate-refined')await travel('數學學院','academy-01');await npc(guide,async()=> (await state()).tasks[id].items['observation-sheet'].delivered===1);if(await p.locator('.explore-dialogue').isVisible())await btn('交付觀測紀錄紙').click();await until(async()=> (await state()).tasks[id].items['observation-sheet'].delivered===1,'delivery');await map();await npc(guide,async()=> (await state()).skills['01A']===1);if(await p.locator('.explore-dialogue').isVisible())await btn('回報：'+bundle.tasks[0].title).click();await until(async()=> (await state()).skills['01A']===1,'grant');await note('07-legal-skill-acquisition');assert.equal((await state()).quotas.story.points,97);
   // Same disposable database reload proves authored definition revision and
   // acquisition receipt persist; no repeated reward or fake fixture grant.
   const namespace=await p.evaluate(()=>window.d03.namespace);await p.reload({waitUntil:'domcontentloaded'});await until(async()=>windowCheck(), 'reload');async function windowCheck(){return (await state())?.skills['01A']===1;}
   assert.equal(await p.evaluate(()=>window.d03.namespace),namespace);const reloaded=await state();assert.equal(reloaded.skills['01A'],1);assert.equal(reloaded.quotas.story.points,97);assert.equal(reloaded.tasks[id].completed,true);await note('08-persisted');
   await p.evaluate(()=>window.d03.dispose());await p.waitForTimeout(300);result.disposed=await p.evaluate(async()=> (await import('/src/audio/shared-audio-manager.mjs')).sharedAudioManager().getStatus());
   const namespaces=await p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(namespaces.every(n=>n.startsWith('wandao.player.cdv.test.v1.session.')),'formal namespace contamination');
   result.namespace=namespace;result.success=true;assert.deepEqual(result.errors,[]);assert.deepEqual(result.http,[]);save();
  }catch(e){result.failure=e.stack;save();await p.screenshot({path:path.join(dir,'audio-failure-'+mode+'.jpg'),type:'jpeg',quality:75}).catch(()=>{});throw e;}finally{await context.close();await browser.close();server.close();}
 }finally{await fsp.rm(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
