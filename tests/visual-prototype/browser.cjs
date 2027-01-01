/* V-04 independent real Chromium comparison. Use the actual #visual-prototype
 * menu, controls and child stats; never mutate production world or battle state.
 * CHROMIUM_EXECUTABLE=/path/chrome PLAYWRIGHT_MODULE=playwright node tests/visual-prototype/browser.cjs
 * VISUAL_BASE can target the deployed development centre; VISUAL_PROFILE chooses a viewport.
 */
const assert=require('node:assert/strict'),{createServer}=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),{createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const ROOT=path.resolve(__dirname,'../..'),OUT=process.env.VISUAL_EVIDENCE||'/tmp/v04-independent';
const MIME={'.mjs':'text/javascript;charset=utf-8','.js':'text/javascript;charset=utf-8','.json':'application/json;charset=utf-8','.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2'};
function serve(root){return createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');let filename=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!filename.startsWith(root+path.sep)&&filename!==root)throw Error('bad path');if((await fs.stat(filename)).isDirectory())filename=path.join(filename,'index.html');const data=await fs.readFile(filename);res.writeHead(200,{'Content-Type':MIME[path.extname(filename)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end('not found')}})}
const PROFILES=[{name:'desktop',width:1280,height:900,touch:false},{name:'portrait',width:390,height:844,touch:true},{name:'landscape',width:844,height:390,touch:true}];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function fail(e){return String(e.stack||e)}
async function runProfile(browser,base,p){
 const context=await browser.newContext({viewport:{width:p.width,height:p.height},hasTouch:p.touch,isMobile:p.touch,deviceScaleFactor:1});
 const page=await context.newPage(),errors=[],http=[],steps=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico')&&!(base.startsWith('http://127.0.0.1:')&&r.url().endsWith('/release-info.json')))http.push([r.status(),r.url()])});
 const root=page.locator('#visual-prototype-workshop'),stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter?.getVisualPrototype()),audio=()=>page.evaluate(()=>window.WandaoDevelopmentCenter?.getAudioRuntime());
 const poll=async pred=>{for(let i=0;i<400;i++){const s=await stats();if(s?.error)throw Error(s.error);if(s&&pred(s))return s;await page.waitForTimeout(120)}throw Error('prototype readiness timeout')};
 const check=async(name,fn)=>{const value=await fn();steps.push({name,value});console.log(p.name,name,'PASS');return value};
 const sha=buf=>createHash('sha256').update(buf).digest('hex');
 async function snap(name,locator){const target=path.join(OUT,p.name+'-'+name+'.png');const buf=locator?await locator.screenshot({path:target}):await page.screenshot({path:target});return {path:target,sha256:sha(buf),bytes:buf.length};}
 async function frames(ms=1800){return page.evaluate(async ms=>{const times=[],begin=performance.now();let last=begin;await new Promise(resolve=>{const paint=t=>{times.push(t-last);last=t;if(t-begin>=ms)resolve();else requestAnimationFrame(paint)};requestAnimationFrame(paint)});times.sort((a,b)=>a-b);const sum=times.reduce((a,b)=>a+b,0);return {samples:times.length,p50:times[Math.floor(times.length*.5)],p95:times[Math.min(times.length-1,Math.floor(times.length*.95))],over50:times.filter(x=>x>50).length,fps:1000*times.length/sum};},ms)}
 async function drag(canvas,dx,dy,hold=700){await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();assert(b&&b.width>64&&b.height>64,'map canvas not visible');const x=Math.max(65,Math.min(p.width-65,b.x+b.width*.45));const y=Math.max(100,Math.min(p.height-70,b.y+b.height*.43));if(p.touch){const cd=await context.newCDPSession(page);await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*50,y:y+dy*50,id:0}]});await page.waitForTimeout(hold);await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cd.detach()}else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx*50,y+dy*50,{steps:3});await page.waitForTimeout(hold);await page.mouse.up()}await page.waitForTimeout(150)}
 const tab=async name=>{await root.locator('[data-visual-tab='+name+']').click();return poll(s=>s.tab===name&&s.loaded&&s.prototype!=null)};
 const storage=()=>page.evaluate(async()=>({local:Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])),session:Object.fromEntries(Object.keys(sessionStorage).sort().map(k=>[k,sessionStorage.getItem(k)])),db:(await indexedDB.databases()).map(x=>x.name).sort()}));
 const hide=async hidden=>page.evaluate(hidden=>{if(hidden){Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'})}else{delete document.hidden;delete document.visibilityState}document.dispatchEvent(new Event('visibilitychange'));return {hidden:document.hidden,state:document.visibilityState};},hidden);
 const env=await page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl'),ex=gl?.getExtension('WEBGL_debug_renderer_info');const info={webgl:!!gl,renderer:ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):null,cores:navigator.hardwareConcurrency,dpr:devicePixelRatio};gl?.getExtension('WEBGL_lose_context')?.loseContext();return info});
 try{
  if(process.env.VISUAL_EXPECT_SHA){const release=await page.request.get(new URL('release-info.json',base).href);assert(release.ok(),'release-info HTTP '+release.status());const info=await release.json();assert.equal(info.sourceCommit,process.env.VISUAL_EXPECT_SHA,'public build source mismatch');steps.push({name:'public exact release source',value:{sourceCommit:info.sourceCommit,scope:info.scope,publicBase:info.publicBase}});}
  await page.goto(base+'#home');await page.locator('a[data-nav=visual-prototype]').first().waitFor({timeout:30000});const initialStorage=await storage();
  await page.locator('a[data-nav=visual-prototype]').click();await poll(s=>s.tab==='map'&&s.loaded);
  await check('actual single public prototype route',async()=>{assert.equal(await page.locator('a[data-nav=visual-prototype]').count(),1);assert.equal(await root.locator('[data-visual-tab]').count(),2);return {route:new URL(page.url()).hash,stats:await stats(),screen:await snap('route')};});
  const mapPanel=root.locator('.vm-prototype'),mapCanvas=mapPanel.locator('canvas.city-canvas'),mapStage=mapPanel.locator('.city-stage');
  const battlePanel=root.locator('.vb-workshop'),battleField=battlePanel.locator('.vb-field');
  const mapState=async()=> (await stats()).prototype;
  const battleState=async()=> (await stats()).prototype;
  if(process.env.VISUAL_CITY_CHECK==='1'){
   await poll(s=>s.prototype?.ready);
   await page.locator('a[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home'&&window.WandaoDevelopmentCenter.getVisualPrototype()===null);
   await check('normal existing city workshop still uses original controls and movement',async()=>{
    await page.locator('a[data-nav=city]').click();const end=Date.now()+45000;let normal;
    do{normal=await page.evaluate(()=>window.WandaoDevelopmentCenter.getCity?.());if(normal?.ready)break;await page.waitForTimeout(120)}while(Date.now()<end);
    assert(normal?.ready,'old city not ready');assert.equal(normal.mapId,'radial');assert.equal(normal.speed,135);assert.equal(await page.locator('.vm-prototype').count(),0);
    const canvas=page.locator('#main-city-workshop canvas.city-canvas');await canvas.waitFor();const before=normal.position;await drag(canvas,0,-1,620);const after=await page.evaluate(()=>window.WandaoDevelopmentCenter.getCity?.());
    assert(distance(before,after.position)>20,'ordinary city drag no longer works');assert.equal(after.speed,135);assert.equal(after.feature,null);return {before,after:after.position,speed:after.speed,view:await page.evaluate(()=>window.WandaoDevelopmentCenter.getView()),snap:await snap('legacy-city')};
   });
   assert.deepEqual(errors,[]);assert.deepEqual(http,[]);return {profile:p,env,steps,errors,http,initialStorage,finalStorage:await storage()};
  }
  const mapReady=async caseId=> (await poll(s=>s.tab==='map'&&s.loaded&&s.prototype?.ready&&s.prototype.caseId===caseId)).prototype;
  const mapSelect=async caseId=>{await mapPanel.locator('[data-visual-case]').selectOption(caseId);return mapReady(caseId)};
  const setFlag=async(k,v)=>{const from=await mapState();if(from.flags[k]!==v){await mapPanel.locator('[data-visual-toggle='+k+']').click();await poll(s=>s.prototype?.flags?.[k]===v)}await page.waitForTimeout(180);return mapState()};
  const pose=async name=>{await mapPanel.locator('[data-visual-pose='+name+']').click();await page.waitForTimeout(150);return mapState()};
  const position=(s)=>({x:s.map.position.x,y:s.map.position.y,direction:s.map.direction});
  const samePose=(a,b,msg)=>{assert.deepEqual(position(a),position(b),msg);assert.deepEqual(a.map.camera,b.map.camera,msg+' (camera)')};
  if(process.env.VISUAL_BATTLE_ONLY!=='1'){
  const mapCases=p.name==='desktop'&&process.env.VISUAL_PUBLIC_SMOKE!=='1'?['gate13','tree17']:['gate13'];
  for(const id of mapCases)await check(id+' fixed front/back same-pose depth comparison and actual path',async()=>{
   await mapSelect(id);await mapCanvas.waitFor();await setFlag('ambient',false);
   const sample=[];
   for(const wing of ['front','back']){
    await setFlag('occlusion',false);const off=await pose(wing);assert.equal(off.metrics.masks,0);assert.deepEqual(off.metrics.potential,[]);
    const offImage=await snap(id+'-'+wing+'-baseline',mapStage);
    const on=await setFlag('occlusion',true);samePose(off,on,id+' toggle moved player');
    const onImage=await snap(id+'-'+wing+'-candidate',mapStage);
    assert.equal(on.metrics.potential.includes('player'),wing==='back','front/back depth classification '+id+' '+wing);
    if(wing==='back'){assert(on.metrics.masks>=1,'missing mask for back player');assert.notEqual(onImage.sha256,offImage.sha256,'no visible render change');}
    sample.push({wing,pose:position(on),off:off.metrics,on:on.metrics,offImage,onImage});
   }
   const back=await mapState();await mapPanel.locator('[data-visual-walk]').click();
   const target=sample[0].pose;const reached=(await poll(s=>s.prototype?.ready&&distance(s.prototype.map.position,target)<.1&&!s.prototype.map.moving)).prototype;
   assert.equal(reached.map.feature,null);assert.equal(reached.metrics.potential.includes('player'),false);assert(distance(back.map.position,reached.map.position)>15);
   // Real user pointer or touch, not calling Movement from the page.
   const before=position(reached);await drag(mapCanvas,0,-1,p.name==='desktop'?620:520);const moved=await mapState();
   assert(distance(moved.map.position,before)>15,'real drag did not move '+id);assert(!moved.map.moving);assert.equal(moved.map.feature,null);await snap(id+'-actual-move',mapStage);
   return {sample,walk:{from:position(back),to:position(reached)},drag:{from:before,to:position(moved)},resources:moved.map.resources,frameStats:moved.map.frames};
  });
  const envCases=p.name==='desktop'&&process.env.VISUAL_PUBLIC_SMOKE!=='1'?['water06','kiln13']:['water06'];
  for(const id of envCases)await check(id+' localized environment original/candidate same pose and short comparative timing',async()=>{
   await mapSelect(id);const off=await setFlag('ambient',false);assert.equal(off.metrics.effects,0);
   const offImage=await snap(id+'-baseline',mapStage),baseline=await frames(1300),baselineStats=await mapState();
   const on=await setFlag('ambient',true);samePose(off,on,id+' environment changed pose');assert(on.metrics.effects>0,'no visible local environmental animation in '+id);
   const onImage=await snap(id+'-candidate',mapStage);assert.notEqual(offImage.sha256,onImage.sha256,id+' no visible difference');
   const candidate=await frames(1300),candidateStats=await mapState();await page.waitForTimeout(350);const laterImage=await snap(id+'-candidate-later',mapStage);assert.notEqual(onImage.sha256,laterImage.sha256,id+' candidate was static');
   return {position:position(on),off:off.metrics,on:on.metrics,baseline,candidate,baselineStats:baselineStats.metrics,candidateStats:candidateStats.metrics,resources:candidateStats.map.resources,offImage,onImage,laterImage};
  });
  await check('map lifecycle reacts to synthetic visibility in actual Chromium',async()=>{
   const before=await mapState();await hide(true);const atHide=await mapState();await page.waitForTimeout(400);const hidden=await mapState();assert(hidden.map.paused,'map did not pause when visibility contract became hidden');assert.equal(hidden.map.spriteDraws,atHide.map.spriteDraws,'hidden map kept drawing actors');
   await hide(false);await poll(s=>s.prototype?.map?.spriteDraws>hidden.map.spriteDraws);const resumed=await mapState();assert(!resumed.map.paused);assert.deepEqual(position(resumed),position(before));
   return {method:'synthetic document.hidden/visibilitychange in Chromium (not physical OS background)',before:before.map.spriteDraws,hidden:hidden.map.spriteDraws,resumed:resumed.map.spriteDraws};
  });
  }
  await check('actual tab transition releases map effect and audio owners',async()=>{
   const map=await mapState();const prior=await audio();await tab('battle');await poll(s=>s.prototype?.ready);await page.waitForTimeout(350);const after=await audio();
   assert.equal(await root.locator('[data-visual-panel]').count(),1);assert.equal(await mapPanel.count(),0);assert(!(after?.owners??[]).some(x=>String(x).startsWith('city-')),'old city audio owner not disposed after battle mount');
   return {mapCase:map.caseId,mapAudioBefore:prior,after};
  });
  const chooseBattle=async id=>{await battlePanel.getByLabel('特效情境').selectOption(id);return(await poll(s=>s.tab==='battle'&&s.loaded&&s.prototype?.ready&&s.prototype.scenario===id)).prototype};
  const battleMode=async name=>{await battlePanel.getByRole('button',{name:name==='baseline'?'原版':'程序化候選',exact:true}).click();return(await poll(s=>s.prototype?.mode===name)).prototype};
  const playing=async desired=>{const s=await battleState();if(s.playing!==desired){await battlePanel.getByRole('button',{name:desired?'繼續':'暫停',exact:true}).click();await poll(s=>s.prototype?.playing===desired)}return battleState()};
  const replay=async()=>{await battlePanel.getByRole('button',{name:'重新播放',exact:true}).click();await poll(s=>s.prototype?.playing)};
  const scenarios=p.name==='desktop'&&process.env.VISUAL_PUBLIC_SMOKE!=='1'?['trail','ground','dense']:['dense'];
  for(const id of scenarios)await check(id+' exact authoritative event and paused A/B visual comparison with bounded render effects',async()=>{
   const selected=await chooseBattle(id);assert(selected.authority.count>0);assert(selected.formalAssets>0);await battleField.waitFor();
   await battleMode('candidate');await replay();
   // At a genuinely active rAF, press the same exposed Pause control in that
   // animation frame, preventing click-stability delay from missing the 0.23s effect.
   await page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getVisualPrototype()?.prototype;if(s?.playing&&s.mode==='candidate'&&Object.values(s.renderer?.visualCounts??{}).some(v=>v>0)){const button=[...document.querySelectorAll('.vb-workshop button')].find(b=>b.textContent==='暫停'&&!b.disabled);if(button){button.click();return true;}}return false;},null,{polling:'raf',timeout:20000});
   const paused=(await poll(s=>!s.prototype?.playing)).prototype;assert(Object.values(paused.renderer.visualCounts).some(v=>v>0),'paused active frame already expired');assert.equal(paused.renderer.speed,1);const candidateImage=await snap(id+'-candidate',battleField);
   const original=await battleMode('baseline');assert.deepEqual(original.authority,paused.authority);assert.equal(original.renderer.time,paused.renderer.time);assert.equal(original.renderer.eventsRendered,paused.renderer.eventsRendered);assert.equal(original.renderer.activeEffects,paused.renderer.activeEffects);const originalImage=await snap(id+'-baseline',battleField);
   assert(Object.values(original.renderer.visualCounts).every(v=>v===0));assert.notEqual(originalImage.sha256,candidateImage.sha256,'candidate render no different pixels');
   for(const k of ['trails','contacts','areas'])assert(paused.renderer.visualPeaks[k]<=paused.caps[k],'candidate hard cap exceeded '+k);
   await replay();const baselineFrames=await frames(1600),baseline=await battleState();
   await battleMode('candidate');await replay();const candidateFrames=await frames(1600),candidate=await battleState();
   assert.deepEqual(candidate.authority,selected.authority,'A/B altered formal event data');assert.equal(candidate.seed,selected.seed);assert.equal(candidate.renderer.speed,1);assert.equal(candidate.renderer.assetFailures,0,'battle assets failed');for(const k of ['trails','contacts','areas'])assert(candidate.renderer.visualPeaks[k]<=candidate.caps[k]);
   return {seed:candidate.seed,authority:candidate.authority,formalAssets:candidate.formalAssets,pausedTime:paused.renderer.time,pausedEvents:paused.renderer.eventsRendered,pausedVisual:paused.renderer.visualCounts,peaks:candidate.renderer.visualPeaks,caps:candidate.caps,originalImage,candidateImage,baselineFrames,candidateFrames,baselinePerformance:baseline.performance,candidatePerformance:candidate.performance,cosmeticCpuP95:candidate.cosmeticCpuP95,resources:{cachedImages:candidate.renderer.cachedImages,atlas:candidate.renderer.atlas,sprites:candidate.renderer.spriteBackend}};
  });
  await check('battle lifecycle pauses on synthetic visibility and resumes without catch-up',async()=>{
   await replay();await page.waitForTimeout(200);const before=await battleState();await hide(true);const atHide=await battleState();await page.waitForTimeout(450);const hidden=await battleState();assert.equal(hidden.renderer.time,atHide.renderer.time,'hidden battle time advanced');assert.equal(hidden.renderer.eventsRendered,atHide.renderer.eventsRendered);
   await hide(false);await poll(s=>s.prototype?.renderer?.time>hidden.renderer.time);const resumed=await battleState();assert(resumed.renderer.time-hidden.renderer.time<.35,'resumed battle caught up hidden elapsed time');
   return {method:'synthetic document.hidden/visibilitychange in Chromium',before:before.renderer.time,hidden:hidden.renderer.time,resumed:resumed.renderer.time};
  });
  await check('rapid real tab switches and leaving the public route dispose child scenes without state bleed',async()=>{
   await root.locator('[data-visual-tab=map]').click();await root.locator('[data-visual-tab=battle]').click();await root.locator('[data-visual-tab=map]').click();
   await poll(s=>s.tab==='map'&&s.loaded&&s.prototype?.ready);assert.equal(await root.locator('[data-visual-panel]').count(),1);assert.equal(await battlePanel.count(),0);assert.equal(await root.locator('[data-visual-tab][aria-pressed=true]').count(),1);
   const overflow=await page.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth}));assert(overflow.scroll<=overflow.viewport+2,'horizontal overflow on '+p.name);
   await page.locator('a[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home'&&window.WandaoDevelopmentCenter.getVisualPrototype()===null);await page.waitForTimeout(350);
   assert.equal(await root.locator('.visual-prototype').count(),0);const owners=await audio();assert(!(owners?.owners??[]).some(x=>String(x).startsWith('city-')||String(x).startsWith('exploration-')),'visual prototype audio owners remained after leaving route');
   const finalStorage=await storage();assert.deepEqual(finalStorage.db,initialStorage.db,'prototype opened a player database');
   const stateKey=k=>/wandao.*(?:city\.stage|player|study.*test|exploration)/i.test(k);
   const stateDiff=[...new Set([...Object.keys(initialStorage.local),...Object.keys(finalStorage.local)])].filter(k=>stateKey(k)&&initialStorage.local[k]!==finalStorage.local[k]);assert.deepEqual(stateDiff,[],'prototype touched existing gameplay localStorage');assert.deepEqual(finalStorage.local,initialStorage.local,'prototype touched global preferences/localStorage');assert.deepEqual(finalStorage.session,initialStorage.session,'prototype touched session storage');
   return {overflow,ownerStatus:owners,before:initialStorage,after:finalStorage};
  });
  assert.deepEqual(errors,[],'JavaScript errors');assert.deepEqual(http,[],'HTTP errors');
  return {profile:p,env,steps,errors,http,initialStorage,finalStorage:await storage()};
 }catch(e){try{await snap('failure');await fs.writeFile(path.join(OUT,p.name+'-failure.json'),JSON.stringify({error:fail(e),steps,errors,http,stats:await stats(),body:(await page.locator('body').innerText()).slice(0,8000)},null,2))}catch{}throw e}finally{await context.close()}
}
(async()=>{await fs.mkdir(OUT,{recursive:true});const server=serve(ROOT);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.VISUAL_BASE||'http://127.0.0.1:'+server.address().port+'/web/development-center/';const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});const result={base,browser:browser.version(),profiles:[]};try{for(const p of PROFILES.filter(p=>!process.env.VISUAL_PROFILE||p.name===process.env.VISUAL_PROFILE)){try{result.profiles.push(await runProfile(browser,base,p))}catch(e){result.profiles.push({profile:p,error:fail(e)});console.error(p.name,e.message);process.exitCode=1}}}finally{await fs.writeFile(path.join(OUT,'result.json'),JSON.stringify(result,null,2));await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
