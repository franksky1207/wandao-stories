const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.S3_A_EVIDENCE||'/tmp/s3-a-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>{res.end()}).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const p=await browser.newPage({viewport:{width:Number(process.env.S12_A_WIDTH||1280),height:Number(process.env.S12_A_HEIGHT||900)}}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')console.error('console',m.text())});const state=()=>p.evaluate(()=>p2.state()?.state),stats=()=>p.evaluate(()=>p2.stats()),btn=n=>p.getByRole('button',{name:n,exact:true}),until=async(fn,msg,ms=50000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(100)}throw Error(msg+' '+JSON.stringify(await stats()))};
try{await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/s3-study-recovery-fixture.html?zero',{waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'map');await p.locator('[data-imm-shortcut=menu]').click();await p.getByRole('button',{name:'前往研習'}).click();await p.locator('.study-planner').waitFor({state:'visible'});await btn('依能力研習').click();
const options=p.locator('.study-planner-option');await options.nth(0).getByRole('button',{name:'加入 1 次'}).click();const count=p.locator('.study-planner-segment input').first();await count.fill('14');await count.press('Tab');
const before=await state(),start=Date.now();await p.getByRole('button',{name:'確認並開始研習（14 次）'}).click();
await until(async()=> (await state()).activity?.type==='study','first lock');
await until(async()=> (await stats())?.activityView?.playing&&(await stats())?.activityView?.audio?.playing,'first BGM playing',30000);
const initial=(await state()).activity.id;await p.evaluate(()=>window.__studyCanvas=document.querySelector('canvas.study-stage'));
const samples=[];let seenSecond=false,latestFirst=null,earliestSecond=null;
while(Date.now()-start<180000){
 const st=await state(),v=await stats(),a=st?.activity;
 if(st?.collections.studySummary?.done===14)break;
 if(a?.type==='study'&&v?.activityView?.playing&&v.activityView.audio?.playing){
  const audio=v.activityView.audio,city=v.map?.audio;
  const sample={ms:Date.now()-start,id:a.id,count:a.payload.count,done:st.collections.studyPlan.done,track:audio.trackId,position:audio.position,duration:audio.duration,musicSources:audio.musicSources,sceneCount:v.activityView.sceneCount,resources:v.activityView.resources,cityExternal:city?.externalMusicActive,cityPaused:city?.track?.paused,cityAmbient:city?.ambient,runtime:audio.audioRuntime};
  assert.equal(sample.cityExternal,true);assert.equal(sample.cityPaused,true);assert.equal(sample.cityAmbient,false);
  if(a.id===initial)latestFirst=sample;
  else{assert.equal(a.payload.count,4);seenSecond=true;if(!earliestSecond)earliestSecond=sample;assert(await p.evaluate(()=>document.querySelector('canvas.study-stage')===window.__studyCanvas));}
  samples.push(sample);
 }
 await p.waitForTimeout(250);
}
const after=await state();assert.equal(after.collections.studySummary?.done,14);assert(seenSecond&&latestFirst&&earliestSecond);assert.equal(latestFirst.track,earliestSecond.track);assert.equal(latestFirst.resources,earliestSecond.resources);assert.equal(latestFirst.sceneCount,earliestSecond.sceneCount);const positionDelta=(earliestSecond.position-latestFirst.position+latestFirst.duration)%latestFirst.duration;const wallDelta=(earliestSecond.ms-latestFirst.ms)/1000;assert(Math.abs(positionDelta-wallDelta)<2,JSON.stringify({positionDelta,wallDelta}));assert(Date.now()-start>=70000);
await p.getByRole('heading',{name:'研習行程完成'}).waitFor();const summary=after.collections.studySummary;assert(summary.newTargets.includes('01A-1'),'expected real new study gate');assert.equal(after.quotas.study.points,before.quotas.study.points-14+(before.quotas.study.points<100?1:0));await p.screenshot({path:dir+'/audio14-summary.png'});const finalAudio=await p.evaluate(()=>p2.audio());assert(!finalAudio.owners.includes('study-workshop'));
await p.keyboard.press('Escape');await until(async()=>!(await state()).collections.studySummary,'explicit summary acknowledgement');assert.deepEqual(errs,[]);
const result={elapsedMs:Date.now()-start,summary,latestFirst,earliestSecond,positionDelta,wallDelta,finalAudio,samples,errors:errs};fs.writeFileSync(dir+'/audio14.json',JSON.stringify(result,null,2));console.log('PASS same-academy 14 batches BGM continuity',JSON.stringify({elapsedMs:result.elapsedMs,track:latestFirst.track,positionDelta,wallDelta,summary,finalAudio}));
}catch(e){console.error(e);console.log('errors',errs);await p.screenshot({path:dir+'/failure.png'});process.exitCode=1}
finally{await browser.close();server.close()}
})()
