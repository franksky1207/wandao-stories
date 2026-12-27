// Reproducible browser/UI smoke against the actual checkout; no mocked events.
// Set CHROME_BIN or installed Playwright Chromium. Assets can use the local
// source checkout, or --base=https://... pinned published target for readback.
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os'),{chromium}=require('playwright');
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const root=path.resolve(__dirname,'../../..'),out=path.resolve(args.out||path.join(os.tmpdir(),'horde-ui-evidence'));
fs.mkdirSync(out,{recursive:true});
const mime={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.ogg':'audio/ogg','.wav':'audio/wav','.png':'image/png'};
const server=http.createServer((req,res)=>{
 let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){res.writeHead(404).end();return;}
 const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
 const m=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
 if(m){const a=+m[1],b=m[2]?Math.min(n-1,+m[2]):n-1;if(a>b){res.writeHead(416,{'Content-Range':'bytes */'+n}).end();return;}res.writeHead(206,{'Content-Range':`bytes ${a}-${b}/${n}`,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);}
});
(async()=>{
 if(!args.base)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const entry=(args.base||'http://127.0.0.1:'+server.address().port+'/web/development-center/').replace(/#.*$/,'');
 const executablePath=process.env.CHROME_BIN||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
 const browser=await chromium.launch({...(executablePath?{executablePath}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const evidence={browser:await browser.version(),scope:'Real Chromium; software GPU; desktop and synthetic portrait/landscape viewports; not physical phone, human listening or Safari.',entry,checks:[],pageErrors:[],httpErrors:[],failed:[],shots:[],screenshotErrors:[],progress:[]};
 const assert=(label,ok,details)=>{evidence.checks.push({label,ok:Boolean(ok),details});if(!ok)throw Error(label+' '+JSON.stringify(details));};
 const attach=page=>{page.on('pageerror',e=>evidence.pageErrors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('release-info.json')&&!r.url().endsWith('favicon.ico'))evidence.httpErrors.push({url:r.url(),code:r.status()});});page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')evidence.failed.push({url:r.url(),error:r.failure()?.errorText});})};
 const shot=async(page,name)=>{if(args.shots==='essential'&&!/pressure|result/.test(name))return;try{await page.screenshot({path:path.join(out,name+'.png'),timeout:15000});evidence.shots.push(name);}catch(e){evidence.screenshotErrors.push({name,error:String(e)});}};
 const layout=page=>page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,canvas:document.querySelector('#battle-authority-canvas')?.getBoundingClientRect().toJSON(),start:document.querySelector('#battle-begin')?.getBoundingClientRect().toJSON(),advanced:document.querySelector('#battle-advanced')?.hidden}));
 const sample=page=>page.evaluate(()=>{const s=window.WandaoBattleWorkshop.getStatus(),ids=['planned','spawned','killed','remaining','alive'];return {running:s.running,done:s.done,paused:s.paused,pausing:s.pausing,error:s.error,stage:s.stage,quickObservation:s.quickObservation,quickPreset:s.quickPreset,quickInsufficient:s.quickInsufficient,activeQuickMode:s.activeQuickMode,formalVersion:s.formalVersion,actualWallSeconds:s.actualWallSeconds,stats:s.stats,audio:s.audio,costs:s.frameCosts,counts:Object.fromEntries(ids.map(id=>[id,document.querySelector('#battle-count-'+id)?.textContent])),snapshot:s.snapshot?{time:s.snapshot.time,immortal:s.snapshot.visualImmortalPlayer,formal:s.snapshot.formalProgressEligible,counts:s.snapshot.counts}:null,result:s.result?{time:s.result.time,outcome:s.result.outcome,reason:s.result.reason,counts:s.result.counts,immortal:s.result.visualImmortalPlayer,formal:s.result.formalProgressEligible,digest:s.result.authorityDigest}:null};});
 let heartbeat=null,currentPage=null,heartbeatBusy=false;
 const recordProgress=async(page,name)=>{
   if(heartbeatBusy||page.isClosed())return;
   heartbeatBusy=true;
   try{const progress=await page.evaluate(()=>window.WandaoBattleWorkshop?.getProgress());if(progress){let r={label:name,at:new Date().toISOString(),...progress};evidence.progress.push(r);console.log('PROGRESS '+JSON.stringify(r));}}catch{}finally{heartbeatBusy=false;}
 };
 try{
  for(const [name,width,height,mobile] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(([name])=>!args.devices||args.devices.split(',').includes(name))){
   const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});attach(page);currentPage=page;
   await page.goto(entry+'#battle');await page.locator('#battle-begin').waitFor();const initial=await sample(page),set=await layout(page);
   assert(name+' 初始正式來源與預設不死',initial.quickObservation&&initial.quickPreset&&initial.formalVersion.startsWith('off-campus-200-horde-'),initial);
   assert(name+' 主操作區完整無橫向溢出',set.scrollWidth<=set.width&&set.advanced&&set.start.height>0&&(name==='landscape'||set.start.y+set.start.height<=height),set);
   await shot(page,name+'-setup');
   const mt=page.locator('#battle-test-mode');
   await mt.selectOption('quick-authority');await page.locator('#battle-stage-quick-198').click();const normal=await sample(page);
   assert(name+' 快速正常不含不死、不暴露進階',normal.stage===198&&normal.quickPreset&&!normal.quickObservation&&(await layout(page)).advanced,normal);
   const profileText=await page.locator('#battle-profile-info').textContent(),stageText=await page.locator('#battle-stage-info').textContent();
   assert(name+' 同版配置摘要和預定規模', profileText.includes('週')&&stageText.includes('預定敵人')&&!profileText.includes('C均衡型'), {profileText,stageText});
   {
    await page.locator('#battle-quick-insufficient').click();const under=await sample(page);
    assert(name+' 不足養成模式第1關正常死亡',under.stage===1&&under.quickPreset&&!under.quickObservation&&under.quickInsufficient,under);
   }
   await mt.selectOption('authority');await page.locator('#battle-stage').selectOption('2');const advanced=await sample(page);
   assert(name+' 進階可測全部200關，不限代表關',advanced.stage===2&&!advanced.quickPreset&&await page.locator('#battle-stage option').count()===200&&!(await layout(page)).advanced,advanced);
   if(args.full==='true'){
    // Actual engine, real assets, no fabricated outcome or timers.
    const startStage=name==='desktop'?Number(args.stage||1):5;
    await mt.selectOption(name==='desktop'&&args.insufficient==='true'?'insufficient':name==='desktop'&&args.observe!=='true'?'quick-authority':'observe');
    if(await mt.inputValue()!=='insufficient')await page.locator('#battle-stage-quick-'+startStage).click();
    await page.locator('#battle-begin').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().running,null,{timeout:120000});
    await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().time>=1,null,{timeout:120000});
    heartbeat=setInterval(()=>void recordProgress(page,name),20000);
    const during=await sample(page),active=await layout(page);
    assert(name+' 實戰正式素材正方形與無橫向溢出',active.scrollWidth<=active.width&&Math.abs(active.canvas.width-active.canvas.height)<1.1&&active.canvas.width>=180,active);
    for(const k of ['planned','spawned','killed','remaining','alive'])assert(name+' 實際計數 '+k,during.counts[k]!=='—'&&during.counts[k]!=null,during.counts);
    await shot(page,name+'-combat');
    await page.locator('#battle-pause').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().paused&&!window.WandaoBattleWorkshop?.getProgress().pausing);
    const paused=await sample(page);await page.waitForTimeout(200);assert(name+' 暫停權威時間凍結',(await sample(page)).snapshot.time===paused.snapshot.time,paused.snapshot);
    await page.locator('#battle-resume').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().running&&!window.WandaoBattleWorkshop?.getProgress().paused,null,{timeout:120000});
    if(name==='desktop'){
     if(args.peak==='true'){
      const stage=Number(args.stage||1),boss=stage%5===0;
      await page.waitForFunction(({boss})=>{const p=window.WandaoBattleWorkshop?.getProgress();return p&&(p.done||(boss?p.bossAlive:p.time>=40));},{boss},{timeout:Number(args.timeout||480000),polling:200});
      const pressure=await sample(page);assert('代表中後段或魔王同場實際呈現',pressure.snapshot?.time>1,pressure);
      await shot(page,name+'-pressure');
     }
     await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().done,null,{timeout:Number(args.timeout||360000),polling:200});
     const result=await sample(page);assert(name+' 真實權威終局',Boolean(result.result)&&(args.observe==='true'?result.result.immortal===true&&result.result.formal===false:!result.result.immortal&&!result.quickObservation),result);
     const panel=await page.locator('#battle-result').boundingBox(),resultText=await page.locator('#battle-result').innerText();
     assert('結算卡實際可見並有重試操作',panel&&panel.y<height&&panel.y+panel.height>0&&await page.locator('#battle-result-retry').isVisible()&&resultText.includes('實際遊玩時間')&&resultText.includes('玩家有效總傷害'),{panel,resultText});
     if(args.insufficient==='true')assert('不足養成真實敗且殺怪', ['loss','timeout'].includes(result.result.outcome)&&result.result.counts.killed>0,result);
     if(args.observe!=='true'){
      const expected=await page.evaluate(({stage,insufficient})=>{const api=window.WandaoBattleWorkshop,p=insufficient?api.getInsufficientProfile():api.getQuickObservationProfiles()[stage];return {digest:p.authorityDigest,time:p.time,outcome:p.outcome,kills:p.kills};},{stage:startStage,insufficient:args.insufficient==='true'});
      assert('正常權威真實結果與同版研究證據一致',result.result.digest===expected.digest&&result.result.outcome===expected.outcome&&result.result.counts.killed===expected.kills&&Math.abs(result.result.time-expected.time)<1e-8,{actual:result.result,expected});
     }
     await shot(page,name+'-result');
     if(args.retry==='true'){await page.locator('#battle-result-retry').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().running,null,{timeout:120000});assert('重試啟動新隔離場次',!(await sample(page)).result);}
     else if(args.insufficient==='true'){await page.locator('#battle-result-compare-mature').click();await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().running,null,{timeout:120000});const mature=await sample(page);assert('不足養成敗後一鍵正常比較',!mature.quickInsufficient&&!mature.quickObservation&&mature.stage===1,mature);}

    }
    if((await sample(page)).done)await page.locator('#battle-result-setup').click();else await page.locator('#battle-live-exit').click();const afterExit=await sample(page);assert(name+' 退出清除場次，不留正式進度',!afterExit.running&&!afterExit.result,afterExit);
    // Canceled decodes may settle asynchronously, but manual exit must free
    // both GPU/decoded/Blob and WebAudio buffers, unlike automatic retry.
    await page.waitForFunction(()=>{const r=window.WandaoBattleWorkshop?.getStatus(),a=r?.stats?.atlas,s=r?.stats?.spriteBackend,au=r?.audio;return r&&!r.running&&(r.stats?.activeEffects||0)===0&&(!a||a.queuedPages===0&&a.queuedFrames===0&&a.inflightPages===0&&a.inflightFrames===0&&a.decodedBytes===0&&a.compressedBlobBytes===0)&&(!s||s.textureBytes===0)&&(!au||!au.playing&&au.activeVoices===0&&au.metrics.cacheBytes===0);},null,{timeout:15000,polling:500});
    const released=await sample(page);evidence.exitResources??={};evidence.exitResources[name]={atlas:released.stats?.atlas,spriteBackend:released.stats?.spriteBackend,audio:released.audio,activeEffects:released.stats?.activeEffects};assert(name+' 手動返回釋放圖集、GPU、音訊及所有播放',true,evidence.exitResources[name]);
   }
   clearInterval(heartbeat);heartbeat=null;await page.close();currentPage=null;
  }
  assert('無瀏覽器或必要資源錯誤',!evidence.pageErrors.length&&!evidence.httpErrors.length&&!evidence.failed.length,{pageErrors:evidence.pageErrors,httpErrors:evidence.httpErrors,failed:evidence.failed});
 }catch(e){evidence.error=e.stack||String(e);console.error(evidence.error);if(currentPage&&!currentPage.isClosed()){
   // Preserve actual last available product state even when presentation or
   // screenshot timeout interrupts the check; never invent terminal results.
   try{evidence.errorLastSample=await Promise.race([sample(currentPage),new Promise((_,rej)=>setTimeout(()=>rej(Error('last sample blocked')),5000))]);}catch(last){evidence.errorLastSampleError=String(last);}
 }}finally{clearInterval(heartbeat);fs.writeFileSync(path.join(out,'horde-ui-evidence.json'),JSON.stringify(evidence,null,2));await browser.close();if(server.listening)server.close();console.log(JSON.stringify({checks:evidence.checks.map(x=>[x.label,x.ok]),error:evidence.error,httpErrors:evidence.httpErrors,pageErrors:evidence.pageErrors,failed:evidence.failed},null,2));if(evidence.error)process.exitCode=1;}
})();
