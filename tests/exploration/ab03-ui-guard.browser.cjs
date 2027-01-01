/** Narrow AB03 presentation regression: delay start transactions in a local
 * isolated harness to prove UI guards cover the interval before persistence,
 * then run one ordinary study through the untouched old public route.
 * No setup or forced-result endpoints are included by the public build. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const html='<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="/web/development-center/study.css"><link rel=stylesheet href="/src/exploration/activity-view.css"></head><body><main></main></body></html>';
const server=http.createServer((req,res)=>{if(req.url==='/__ab03_ui_guard'){res.setHeader('Content-Type','text/html');return res.end(html)}const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f,n=fs.statSync(file).size;res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const r=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(r){const a=+r[1],b=r[2]?Math.min(+r[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res)}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res)}}catch{res.writeHead(404).end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
 const report={browser:browser.version(),checks:[],errors:[],httpErrors:[]};
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();
  p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon')&&!r.url().includes('release-info.json'))report.httpErrors.push([r.status(),r.url()])});
  await p.goto(origin+'/__ab03_ui_guard');
  await p.evaluate(async()=>{
   const {mountActivityView}=await import('/src/exploration/activity-view.mjs');const {freshPlayerState}=await import('/src/player-state/model.mjs');
   const state=freshPlayerState(Date.now()),service={getSnapshot:()=>({state})};
   const test=window.guardTest={view:null,pending:null,exitCount:0};
   const controller={getView:()=>({activity:null}),start:()=>new Promise((resolve,reject)=>test.pending={resolve,reject})};
   test.mount=async type=>{await test.view?.dispose();test.view=await mountActivityView({container:document.querySelector('main'),service,controller,activityType:type,context:{academyId:'01',gender:'male'},repoBase:location.origin+'/',assetBase:location.origin+'/',onExit:()=>test.exitCount++})};
   await test.mount('task-quiz');
  });
  assert.equal(await p.evaluate(()=>guardTest.view.canLeave()),true);
  await p.getByRole('button',{name:'開始問答',exact:true}).click();
  await p.waitForFunction(()=>guardTest.pending);
  assert.equal(await p.evaluate(()=>guardTest.view.canLeave()),false);
  await p.getByRole('button',{name:'返回探索',exact:true}).click();
  assert.equal(await p.evaluate(()=>guardTest.exitCount),0);
  await p.evaluate(()=>guardTest.pending.reject(Error('local injected precommit interruption')));
  await p.waitForFunction(()=>guardTest.view.canLeave());
  report.checks.push({label:'generic begin UI blocks route/back during pending (before persisted activity)',pass:true});
  await p.evaluate(()=>guardTest.mount('study'));
  await p.waitForFunction(()=>{const s=guardTest.view.getStats();return !s.loading&&s.resources>=18});
  await p.getByRole('button',{name:'開始研習',exact:true}).click();
  await p.waitForFunction(()=>!guardTest.view.canLeave());
  assert.equal(await p.getByRole('button',{name:'返回探索',exact:true}).isVisible(),false);
  await p.evaluate(()=>{guardTest.pending.reject(Error('local injected study precommit interruption'))});
  await p.waitForFunction(()=>guardTest.view.canLeave());
  assert.equal(await p.getByRole('button',{name:'返回探索',exact:true}).isVisible(),true);
  report.checks.push({label:'study begin blocks route/back before quota transaction commits, then unlocks after failure',pass:true});
  await p.evaluate(()=>guardTest.view.dispose());
  await p.goto(origin+'/web/development-center/#study');
  await p.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getStudy();return s?.resources>=18&&!s.loading});
  await p.getByLabel('隔離結果').selectOption('normal');
  await p.locator('.study-settings summary').click();
  await p.waitForFunction(()=>{const a=window.WandaoDevelopmentCenter?.getStudy()?.audio;return a?.unlocked&&a.musicSources>0&&a.position>.1});
  const track=await p.evaluate(()=>window.WandaoDevelopmentCenter.getStudy().audio.trackId);
  await p.getByRole('button',{name:'開始研習',exact:true}).click();
  await p.waitForFunction(()=>window.WandaoDevelopmentCenter?.getStudy()?.state.settled===1,null,{timeout:15000});
  const normal=await p.evaluate(()=>window.WandaoDevelopmentCenter.getStudy());
  assert.equal(normal.state.quota,99);assert.equal(normal.audio.trackId,track);assert.equal(normal.state.values['推理'],3);
  await p.evaluate(()=>location.hash='#city');await p.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity()?.ready);
  assert.ok(!(await p.evaluate(()=>window.WandaoDevelopmentCenter.getAudioRuntime().owners)).includes('study-workshop'));
  report.checks.push({label:'original study route normal true audio/settlement + return to original city',pass:true,track,quota:99});
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);
  console.log(JSON.stringify(report,null,2));if(process.env.AB03_UI_GUARD_EVIDENCE)fs.writeFileSync(process.env.AB03_UI_GUARD_EVIDENCE,JSON.stringify(report,null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
