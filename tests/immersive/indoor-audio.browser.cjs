// Real Chromium test-center routes: existing BGM files/AudioContext, actual
// user gestures. No replacing, generating, or copying audio.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.INDOOR_AUDIO_EVIDENCE||'/tmp/indoor-audio-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res);}catch{res.writeHead(404).end()}});
const url=process.env.INDOOR_AUDIO_PUBLIC_URL;
const report={source:url||'source-local',checks:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(report,null,2));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=url||'http://127.0.0.1:'+server.address().port+'/web/development-center/index.html';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(url&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 report.browser=browser.version();
 async function withPage(size,run){
  const c=await browser.newContext({viewport:{width:size[0],height:size[1]},isMobile:size[0]<500,hasTouch:size[0]<500,deviceScaleFactor:1}),p=await c.newPage();
  p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info\.json/.test(r.url()))report.http.push([r.status(),r.url()]);});
  const stats=()=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats?.()),btn=n=>p.getByRole('button',{name:n,exact:true});
  const until=async(fn,name,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){const v=await fn();if(v)return v;await p.waitForTimeout(150)}throw Error(name+' '+JSON.stringify(await stats())+' '+(await p.locator('body').innerText()).slice(0,700));};
  const open=async hash=>{await p.goto(base+'#'+hash,{waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'scenario ready');};
  const map=()=>until(async()=>{const s=await stats();return s?.screen==='map'&&s.ready&&!s.pending&&!s.frame?.transition},'map');
  const scene=id=>until(async()=>{const s=await stats();return s?.screen==='scene'&&s.location?.sceneId===id&&!s.frame?.transition},'scene '+id);
  const city=async(label,{ambient,track,starts}={})=>{
   const a=await until(async()=>{const x=(await stats())?.worldAudio;return x?.track?.musicSources===1&&x.track.position>.05?x:null},label+' actual decoded music');
   await p.waitForTimeout(450);const b=(await stats()).worldAudio;
   assert.equal(b.track.trackId,a.track.trackId);assert(b.track.position>a.track.position,label+' actual audio clock failed to advance');assert.equal(b.track.musicSources,1);assert.equal(b.track.audioRuntime.owners.filter(x=>x==='city-bgm').length,1);assert.equal(b.track.audioRuntime.contextCreates,1);assert.equal(b.metrics.engineCreates,1);assert.equal(b.externalMusicActive,false);
   if(ambient!==undefined)assert.equal(b.ambient,ambient);if(track)assert.equal(b.track.trackId,track);if(starts!==undefined)assert.equal(b.metrics.trackStarts,starts);
   report.checks.push({label,viewport:size,track:b.track.trackId,a:a.track.position,b:b.track.position,sources:b.track.musicSources,metrics:b.metrics,ambient:b.ambient,owners:b.track.audioRuntime.owners});save();console.log(label,b.track.trackId,a.track.position,b.track.position);return b;
  };
  const special=async(label,matcher)=>{
   const a=await until(async()=>{const s=await stats(),a=s?.activityView?.audio;return a?.musicSources>0&&a.position>.05?s:null},label+' actual dedicated BGM');
   await p.waitForTimeout(400);const b=await stats(),audio=b?.activityView?.audio;
   assert.match(audio.trackId,matcher);assert.equal(audio.trackId,a.activityView.audio.trackId);assert(audio.position>a.activityView.audio.position);assert.equal(b.worldAudio.externalMusicActive,true);assert.equal(b.worldAudio.track?.musicSources??0,0);assert.equal(b.worldAudio.ambient,false);assert.equal(audio.audioRuntime.contextCreates,1);
   report.checks.push({label,viewport:size,track:audio.trackId,a:a.activityView.audio.position,b:audio.position,cityPaused:b.worldAudio.track?.paused??null,citySources:b.worldAudio.track?.musicSources??0,owners:audio.audioRuntime.owners});save();console.log(label,audio.trackId);return b;
  };
  const leave=async()=>{await p.locator('[data-exploration-return]').click();await map()};
  const hall=async id=>{await p.locator('[data-imm-shortcut=map]').click();await p.locator('[data-exploration-entrance='+id+']').last().click();await scene('city-hall-'+id);};
  const close=()=>btn('關閉').last().click();
  const teardown=async()=>{await p.locator('[data-test-tools]').click();await p.locator('[data-test-home]').click();await p.locator('#home-view .p4-card').first().waitFor();const owners=await p.evaluate(async()=>{const m=await import(new URL('./src/audio/shared-audio-manager.mjs',new URL('../../',location.href)));return m.sharedAudioManager().getStatus().owners});assert(!owners.some(x=>x==='city-bgm'||x==='city-ambience'));report.checks.push({label:'route cleanup',viewport:size,owners});save()};
  try{await run({p,stats,btn,until,open,map,scene,city,special,leave,hall,close,teardown})}catch(e){await p.screenshot({path:path.join(dir,'failure-'+size.join('x')+'.jpg'),type:'jpeg'}).catch(()=>{});throw e}finally{await c.close()}
 }
 try{
 if(process.env.INDOOR_AUDIO_SCOPE!=='normal')for(const size of [[1280,900],[390,844]])await withPage(size,async({p,stats,btn,until,open,map,scene,city,leave,hall,close,teardown})=>{
  await open('role?scenario=workshop');await scene('city-hall-workshop');assert.equal((await stats()).map,null,'no hidden-map hack');
  const workshop=p.locator('[data-exploration-action=equipment-workshop]');if(size[0]<500)await workshop.tap();else await workshop.click();
  const first=await city('direct workshop + open panel',{ambient:false});assert.equal((await stats()).map,null);
  await close();await leave();await p.waitForTimeout(300);const second=await city('workshop → map (same owner)',{ambient:true,track:first.track.trackId,starts:first.metrics.trackStarts});assert(second.track.position>first.track.position);
  await hall('shop');const third=await city('map → shop',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});assert(third.track.position>second.track.position);
  await btn('購買造型').click();await city('appearance panel',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});await close();
  if(!url&&size[0]===1280){await leave();await hall('residence');await btn('更換住宅').click();await city('residence and appearance',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});await close();await leave();await hall('library');await btn('閱讀紀事錄').click();await city('chronicle reader',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});await btn('返回探索').click();await scene('city-hall-library');}
  await btn('音量').click();await p.getByLabel('音樂音量').fill('20');await until(async()=>Math.abs((await stats())?.worldAudio?.track?.musicVolume-.13)<1e-6,'volume applied');await p.getByLabel(/靜音/).check();await until(async()=> (await stats())?.worldAudio?.track?.musicVolume===0,'mute applied');const zero=await city('mute keeps clock',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});assert.equal(zero.track.musicVolume,0);await p.getByLabel(/靜音/).uncheck();await close();await city('unmute resumes actual music',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});
  // Explicit lifecycle simulation only; audio playback remains real.
  if(!url){await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});await until(async()=> (await stats())?.worldAudio?.track?.paused,'simulated hidden pause');const a=(await stats()).worldAudio.track.position;await p.waitForTimeout(450);const b=(await stats()).worldAudio.track.position;assert(Math.abs(b-a)<.05);await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await city('simulated visibility resume same timeline',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});}
  await teardown();
 });
 if(!url&&process.env.INDOOR_AUDIO_SCOPE!=='workshop')await withPage([390,844],async({p,stats,btn,until,open,map,city,hall,leave,teardown})=>{
  await open('exploration');await map();await p.locator('[data-imm-shortcut=menu]').tap();await btn('關閉').last().click();const first=await city('normal map first touch activation',{ambient:true});
  await hall('workshop');await city('normal exploration → workshop',{ambient:false,track:first.track.trackId,starts:first.metrics.trackStarts});await leave();
  await p.locator('[data-imm-shortcut=menu]').click();await btn('跨院傳送').click();await btn('數學學院').click();await until(async()=> (await stats())?.location?.mapId==='academy-01','arrive math');await map();await city('cross-academy map same owner',{ambient:true,track:first.track.trackId,starts:first.metrics.trackStarts});await teardown();
 });
 if(!url&&!process.env.INDOOR_AUDIO_SCOPE) {
 await withPage([390,844],async({p,stats,btn,until,open,city,special,scene,teardown})=>{
  await open('study');await p.locator('.study-planner').waitFor();await btn('依能力研習').click();const before=await city('direct academy study room planner',{ambient:false});await p.locator('.study-planner-option').first().getByRole('button',{name:'加入 1 次'}).click();await btn('確認並開始研習（1 次）').click();await special('real study animation',/^bgm-contest-light-0[23]$/);await p.getByRole('heading',{name:'研習行程完成'}).waitFor({timeout:40000});await btn('繼續探索').click();await city('study ends → scene same city track',{ambient:false,track:before.track.trackId,starts:before.metrics.trackStarts});await teardown();
 });
 await withPage([1280,900],async({p,stats,btn,until,open,city,special,scene,teardown})=>{
  await open('contest');await btn('參加競賽').waitFor();await p.locator('[data-contest-group=available] [data-contest-id]').first().click();const before=await city('direct contest selection',{ambient:false});await btn('參加競賽').click();await special('real contest performance',/^bgm-contest-/);await btn('確認結果').waitFor({timeout:60000});await btn('確認結果').click();await city('contest result → selection',{ambient:false,track:before.track.trackId,starts:before.metrics.trackStarts});await btn('返回探索').click();await scene('city-hall-contest');await city('contest → hall',{ambient:false,track:before.track.trackId,starts:before.metrics.trackStarts});await teardown();
 });
 await withPage([1280,900],async({p,stats,btn,until,open,city,special,scene,teardown})=>{
  await open('off-campus');await btn('開始校外戰鬥').waitFor();await btn('音量').click();await btn('關閉').last().click();const before=await city('direct off-campus selection',{ambient:false});await btn('開始校外戰鬥').click();await special('real first off-campus battle',/^bgm-battle-general-/);await btn('返回探索').waitFor({timeout:150000});await city('battle result after audio release',{ambient:false,track:before.track.trackId,starts:before.metrics.trackStarts});await btn('返回探索').click();await scene('city-hall-battle');await city('battle → hall',{ambient:false,track:before.track.trackId,starts:before.metrics.trackStarts});await teardown();
 });
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;
 }catch(e){report.failure=e.stack;throw e}finally{save();await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
