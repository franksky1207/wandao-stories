// Actual local Chromium P5 workshop: feed the exact D03 dry-run bundle,
// normal UI inputs only, with external configuration; no public route.
const fs=require('node:fs'),fsp=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(process.env.WANDAO_ROOT||process.argv[2]||'/tmp/wandao-skill'),dir=path.resolve(process.argv[3]||path.join(__dirname,'evidence'));
const mode=process.env.COLD_BASELINE==='1'?'baseline':'candidate-refined';
const patches=new Map();
function replaceOnce(src,a,b){assert.equal(src.split(a).length,2,'unexpected baseline '+a);return src.replace(a,b)}
let av=fs.readFileSync(path.join(root,'src/exploration/activity-view.mjs'),'utf8'),workshop=fs.readFileSync(path.join(root,'src/exploration/workshop.mjs'),'utf8');
// Observability only: wrap sound engine's original playEffect without substituting or synthesizing any audio.
av=replaceOnce(av,"const unsubscribe=prefs.subscribe?.(v=>apply(audio,v));","if(ownerId==='exploration-challenge'){const play=audio.playEffect;window.__u3AudioTrace??=[];audio.playEffect=async(id,...args)=>{const row={id,phase:service.getSnapshot().state.activity?.type??null,story:service.getSnapshot().state.quotas.story.points,begin:performance.now()};window.__u3AudioTrace.push(row);row.returned=await play(id,...args);row.end=performance.now();row.status=audio.getStatus();return row.returned};window.__u3ChallengeAudio=audio;} const unsubscribe=prefs.subscribe?.(v=>apply(audio,v));");
patches.set('/src/exploration/activity-view.mjs',av);if(mode==='baseline')workshop=require('node:child_process').execFileSync('git',['-C',root,'show','6e381c2:src/exploration/workshop.mjs'],{encoding:'utf8'});patches.set('/src/exploration/workshop.mjs',workshop);
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
let bundle;
const server=http.createServer((req,res)=>{const u=decodeURIComponent(new URL(req.url,'http://local').pathname);
 if(patches.has(u)){const b=Buffer.from(patches.get(u));res.writeHead(200,{'Content-Type':'text/javascript','Content-Length':b.length});return res.end(b);}
 if(u==='/d03-author-bundle.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(bundle));}
 const file=path.resolve(root,'.'+u);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{const n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(range){const a=+range[1],b=range[2]?Math.min(+range[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res);}}catch{res.writeHead(404).end();}
});
const result={phase:'U4-1 production audio D03 player flow; observation only; isolated author bundle',mode,checks:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'entry-timing-'+mode+'.json'),JSON.stringify(result,null,2));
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
   const t=Date.now();await p.goto('http://127.0.0.1:'+server.address().port+'/tests/tasks/author-fixture.html',{waitUntil:'domcontentloaded'});
   const readTiming=async(label)=>{await p.waitForFunction(()=>window.d03?.stats()?.ready,{},{timeout:90000});const timing=await p.evaluate(()=>{const all=performance.getEntriesByType('resource');return {readyMs:performance.now(),resources:all.length,transferBytes:all.reduce((n,r)=>n+r.transferSize,0),activityModule:all.filter(r=>r.name.endsWith('/activity-view.mjs')).map(r=>({start:r.startTime,end:r.responseEnd,transfer:r.transferSize})),audio:window.d03.stats().worldAudio,decodedMap:window.d03.stats().map}});result.checks.push({label,...timing});save();};
   await readTiming('cold');await p.reload({waitUntil:'domcontentloaded'});await readTiming('reload');
   await p.evaluate(()=>window.d03.dispose());result.disposed=await p.evaluate(async()=> (await import('/src/audio/shared-audio-manager.mjs')).sharedAudioManager().getStatus());result.success=true;save();
  }catch(e){result.failure=e.stack;save();await p.screenshot({path:path.join(dir,'audio-failure-'+mode+'.jpg'),type:'jpeg',quality:75}).catch(()=>{});throw e;}finally{await context.close();await browser.close();server.close();}
 }finally{await fsp.rm(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
