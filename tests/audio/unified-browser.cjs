/*
 * Focused, instrumented actual WebAudio test of the isolated workrooms.
 * No large battle simulation, all audio comes from the checked-out authorized
 * resources (or the explicitly supplied Pages build). The injected wrapper
 * changes no normal-mode audio values: it only inserts a unity pass-through
 * analyser immediately before the real destination, then records lifecycle.
 * Fault mode deliberately suppresses native resume until a subsequent trusted
 * gesture; this is a synthetic refusal/pending test, not a Safari claim.
 */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const root=path.resolve(__dirname,'../..');
const MIME={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return}
  try{const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;const n=fs.statSync(file).size;res.setHeader('Content-Type',MIME[path.extname(file)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const r=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(r){const a=+r[1],b=r[2]?Math.min(+r[2],n-1):n-1;if(a>b){res.writeHead(416).end();return}res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(file,{start:a,end:b}).pipe(res)}else{res.setHeader('Content-Length',n);fs.createReadStream(file).pipe(res)}}catch{res.writeHead(404).end()}
});
function install(fault){
  const Native=window.AudioContext||window.webkitAudioContext;
  const nativeState=Object.getOwnPropertyDescriptor(Native.prototype,'state')?.get||Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state').get;
  const nativeResume=Native.prototype.resume, nativeSuspend=Native.prototype.suspend,nativeClose=Native.prototype.close;
  const connect=AudioNode.prototype.connect;
  const baseStart=AudioScheduledSourceNode.prototype.start,bufferStart=AudioBufferSourceNode.prototype.start;
  const states=new Map(),traces=[],attempts=[],events=[];let nextContext=0,nextSource=0;
  const probe={fault,contexts:states,attempts,traces,events};
  const trusted=()=>!!navigator.userActivation?.isActive;
  for(const type of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(type,e=>events.push({type,pointerType:e.pointerType,trust:e.isTrusted,activation:trusted(),wall:performance.now()}),true);
  function monitor(ctx){
    const analyser=ctx.createAnalyser();analyser.fftSize=2048;connect.call(analyser,ctx.destination);
    const rec={id:++nextContext,ctx,analyser,sources:[],connections:0,newTrust:trusted(),createdAt:performance.now()};
    states.set(ctx,rec);ctx.addEventListener('statechange',()=>traces.push({id:rec.id,state:nativeState.call(ctx),wall:performance.now()}));
    if(probe.fault)void nativeSuspend.call(ctx).catch(()=>{});
  }
  // All app connections to the real destination go through one pass-through
  // analyser for that real native context. No duplicated speaker path.
  AudioNode.prototype.connect=function(destination,...rest){
    const rec=states.get(this.context);
    if(rec&&destination===this.context.destination&&this!==rec.analyser){
      rec.connections++;return connect.call(this,rec.analyser,...rest);
    }
    return connect.call(this,destination,...rest);
  };
  const instrumentStart=native=>function(...a){
    const rec=states.get(this.context);let item;
    if(rec){item={id:++nextSource,kind:this.constructor.name,loop:this.loop??false,bufferDuration:this.buffer?.duration??null,at:this.context.currentTime,wall:performance.now(),ended:false};rec.sources.push(item);this.addEventListener('ended',()=>{item.ended=true;item.endedWall=performance.now()},{once:true})}
    try{return native.apply(this,a)}catch(e){if(item)item.ended=true;throw e}
  };
  AudioScheduledSourceNode.prototype.start=instrumentStart(baseStart);
  AudioBufferSourceNode.prototype.start=instrumentStart(bufferStart);
  class Observed extends Native{
    constructor(...a){super(...a);monitor(this)}
    // Only in explicit controlled fault tests: advertise the refusal until a
    // subsequent gesture, and keep the underlying native context suspended.
    get state(){return probe.fault&&nativeState.call(this)!=='closed'?'suspended':nativeState.call(this)}
    resume(...a){
      const rec=states.get(this),row={id:rec?.id,wall:performance.now(),activation:trusted(),realBefore:nativeState.call(this),fault:probe.fault};attempts.push(row);
      if(probe.fault){void nativeSuspend.call(this).catch(()=>{});if(probe.fault==='pending')return new Promise(()=>{});return Promise.reject(new DOMException('controlled denied','NotAllowedError'))}
      return nativeResume.apply(this,a).then(v=>{row.realAfter=nativeState.call(this);return v},e=>{row.error=String(e);throw e});
    }
    close(...a){traces.push({id:states.get(this)?.id,close: true,wall:performance.now()});return nativeClose.apply(this,a)}
  }
  window.AudioContext=Observed;if(window.webkitAudioContext)window.webkitAudioContext=Observed;
  probe.snapshot=()=>({
    count:states.size,attempts:attempts.map(a=>({...a})),events:events.slice(-40),traces:traces.slice(-40),
    contexts:Array.from(states.values(),r=>{const samples=new Float32Array(r.analyser.fftSize);r.analyser.getFloatTimeDomainData(samples);
      const rms=Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length),peak=samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
      return {id:r.id,state:nativeState.call(r.ctx),currentTime:r.ctx.currentTime,rms,peak,connections:r.connections,createdInTrustedGesture:r.newTrust,
        starts:r.sources.length,loopStarts:r.sources.filter(s=>s.loop).length,active:r.sources.filter(s=>!s.ended).length,
        sources:r.sources.slice(-35).map(s=>({...s}))}
    })});
  Object.defineProperty(window,'__wandaudioProbe',{value:probe});
}
(async()=>{
 let browser;
 const evidence={scope:'Actual Chromium WebAudio, final native destination signal via unity analyser, real UI gestures; synthetic pending/rejection and visibility event explicitly labelled, no physical Safari/iPhone, human hearing or full battle simulation.',checks:[],cases:[],errors:[],httpErrors:[]};
 const prove=(name,condition,detail)=>{evidence.checks.push({name,pass:Boolean(condition),detail});if(!condition)throw Error(name+' '+JSON.stringify(detail).slice(0,1600))};
 const routes=['city','audio','contest','effects','interaction','battle'];
 const picked=(args.cases||'all').split(',');
 const includes=n=>picked.includes('all')||picked.includes(n);
 if(!args.base)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=(args.base||'http://127.0.0.1:'+server.address().port+'/web/development-center/').replace(/#.*$/,'');
 const s=async page=>page.evaluate(()=>({...window.__wandaudioProbe.snapshot(),manager:window.WandaoDevelopmentCenter?.getAudioRuntime?.()??null}));
 const summarize=s=>({count:s.count,manager:s.manager,contexts:s.contexts.map(({sources,...r})=>r),attempts:s.attempts,events:s.events,traces:s.traces});
 const maxRms=s=>Math.max(0,...s.contexts.map(x=>x.rms));
 const collect=async(page,ms=750)=>{const start=Date.now(),samples=[];do{const x=await s(page);samples.push(x);await page.waitForTimeout(65)}while(Date.now()-start<ms);return {samples:samples.map(z=>({t:z.contexts.map(c=>c.currentTime),rms:z.contexts.map(c=>c.rms),active:z.contexts.map(c=>c.active)})),maxRms:Math.max(...samples.map(maxRms)),first:summarize(samples[0]),last:summarize(samples.at(-1))}};
 const positive=async(page,name,timeout=13000)=>{
   const start=Date.now();let hit=null;
   do{let x=await s(page);if(maxRms(x)>.0001){hit=x;break}await page.waitForTimeout(60)}while(Date.now()-start<timeout);
   let last=hit||await s(page);prove(name+' 最終數位輸出確有非零樣本',!!hit,summarize(last));return last;
 };
 const quiet=async(page,name)=>{
   await page.waitForTimeout(450);const q=await collect(page,380);prove(name+' 末端無殘留輸出',q.maxRms<.00002,q);return q;
 };
 const home=async page=>{await page.locator('[data-nav=home]').first().click();await page.waitForFunction(()=>document.body.dataset.view==='home')};
 const enter=async(page,route,direct=false)=>{
   if(direct)await page.goto(base+'#'+route);
   else await page.locator('[data-nav='+route+']').first().click();
   if(route==='city')await page.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity()?.ready===true,null,{timeout:60000});
   if(route==='audio')await page.locator('#audio-general-play').waitFor({timeout:30000});
   if(route==='contest')await page.getByRole('button',{name:'參加海選',exact:true}).waitFor({timeout:30000});
   if(route==='effects')await page.locator('#fx-replay').waitFor({timeout:30000});
   if(route==='interaction')await page.getByRole('button',{name:'開始問答',exact:true}).waitFor({timeout:30000});
   if(route==='battle')await page.locator('#battle-begin').waitFor({timeout:60000});
 };
 const audioStatus=(page,route)=>page.evaluate(route=>{
   const d=window.WandaoDevelopmentCenter;
   if(route==='city')return d.getCity()?.audio;
   if(route==='audio')return window.WandaoAudioWorkshop?.getStatus();
   if(route==='contest')return d.getContest()?.audio;
   if(route==='effects')return d.getEffectStudioState()?.audio;
   if(route==='interaction')return d.getInteraction();
   if(route==='battle')return window.WandaoBattleWorkshop?.getStatus()?.audio;
 },route);
 const zeroCitySfx=page=>page.locator('[data-city-control=sfx]').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}))});
 const cityGesture=async page=>{const fallback=page.locator('.city-audio-unlock');if(await fallback.isVisible())await fallback.tap();else await page.locator('.city-canvas').tap({position:{x:55,y:55}})};
 async function play(page,route){
   if(route==='city'){await zeroCitySfx(page);await cityGesture(page)}
   if(route==='audio')await page.locator('#audio-general-play').tap();
   if(route==='contest'){
      await page.getByLabel('競賽項目',{exact:true}).selectOption('01');
      await page.getByLabel('測試情境',{exact:true}).selectOption('champion');
      await page.getByLabel('自動略過演出',{exact:true}).uncheck();
      await page.getByRole('button',{name:'參加海選',exact:true}).tap();
      const begin=page.getByRole('button',{name:'開始本輪',exact:true});await begin.waitFor();await begin.tap({timeout:30000});
   }
   if(route==='effects')await page.locator('#fx-replay').tap();
   if(route==='interaction'){await page.getByRole('button',{name:'開始問答',exact:true}).tap();await page.locator('[data-action=answer-0]').tap()}
   if(route==='battle'){
      await page.locator('#battle-stage-quick-1').tap();
      await page.locator('#battle-begin').tap();
      await page.waitForFunction(()=>window.WandaoBattleWorkshop?.getProgress().running,null,{timeout:60000});
   }
 }
 const withPage=async(name,fault,work)=>{
   const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
   await page.addInitScript(install,fault);
   page.on('pageerror',e=>evidence.errors.push({name,message:String(e)}));
   page.on('response',r=>{if(r.status()>=400&&/\/assets\/(music|sound-effects)\//.test(r.url()))evidence.httpErrors.push({name,status:r.status(),url:r.url()})});
   const row={name,fault};evidence.cases.push(row);
   console.error('RUN '+name);
   try{await work(page,row);row.pass=true;console.error('PASS '+name)}catch(e){row.pass=false;row.error=String(e.stack||e);row.final=await s(page).then(summarize).catch(()=>null);console.error('FAIL '+name+' '+row.error);process.exitCode=1}
   finally{await page.close()}};
 try{
   browser=await chromium.launch({executablePath:process.env.CHROME_BIN||process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=user-gesture-required']});
   evidence.browser=await browser.version();
   for(const route of routes.filter(includes))await withPage('direct-'+route,null,async(page,row)=>{
     await enter(page,route,true);row.before=summarize(await s(page));
     prove(route+' 初入不於手勢前建立Context',row.before.count===0,row.before);
     await play(page,route);
     const first=await positive(page,route,route==='battle'?30000:15000);
     const later=await collect(page,450);
     prove(route+' 只建立一個native Context',first.count===1&&later.last.count===1,{first:summarize(first),later:later.last});
     prove(route+' 原生currentTime前進',later.last.contexts[0].currentTime>first.contexts[0].currentTime+.15,later);
     row.play={audio:await audioStatus(page,route),output:later};
     await home(page);row.quiet=await quiet(page,route+' 離開');prove(route+' 離開後所有來源已停止且owner釋放',row.quiet.last.contexts.every(c=>c.active===0)&&row.quiet.last.manager?.activeOwners===0,row.quiet.last);
   });
   if(includes('switch'))await withPage('switch',null,async(page,row)=>{
     await enter(page,'city',true);await play(page,'city');await positive(page,'city first');
     // In-city entry/exit is a different lifetime from leaving the owner.
     const before=await audioStatus(page,'city');
     await page.getByRole('button',{name:'功能',exact:true}).tap();
     await page.locator('.city-quick-list button').filter({hasText:'活動總廳'}).tap();
     await page.waitForFunction(()=>!!window.WandaoDevelopmentCenter?.getCity()?.feature,null,{timeout:25000});
     const inHall=await audioStatus(page,'city');
     await positive(page,'hall same BGM');
     await page.getByRole('button',{name:'返回主城',exact:true}).tap();
     const after=await audioStatus(page,'city');
     prove('館間同一BGM及進度持續',before.track?.trackId&&before.track.trackId===inHall.track?.trackId&&before.track.trackId===after.track?.trackId&&after.track.position>before.track.position,{before,inHall,after});
     prove('返回主城仍唯一Context',(await s(page)).count===1,await s(page));
     await page.locator('.city-controls').evaluate(e=>{e.open=true});
     await page.locator('[data-city-control=muted]').check();
     await quiet(page,'主城全域靜音');
     await page.locator('[data-city-control=muted]').uncheck();
     await positive(page,'主城解除靜音');
     // Controlled visibility event: use actual native graph, not a claim that
     // simulated phone tab activation equals iOS background life cycle.
     await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
     const hidden=await quiet(page,'受控背景暫停');
     await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});
     await positive(page,'受控背景恢復');
     row.hidden=hidden;
     for(const route of ['audio','effects','interaction','contest','battle','city','audio']){
       await home(page);await quiet(page,'切換前 '+route);
       await enter(page,route);
       if(route==='effects'){
         const inherited=await audioStatus(page,route);prove('主城SFX設0後切工作室仍保持0',inherited?.sfxVolume===0,inherited);
         await page.locator('#fx-sfx').fill('35');
       }
       await play(page,route);await positive(page,'切換後 '+route,route==='battle'?30000:15000);
       prove('跨owner仍唯一native Context '+route,(await s(page)).count===1,await s(page).then(summarize));
     }
     await home(page);const q=await quiet(page,'反覆切換後退出');prove('反覆切換後所有來源停止',q.last.contexts.every(c=>c.active===0),q.last);
     prove('共享解碼cache有界、無存活owner',q.last.manager?.cacheBytes<=64*1024*1024&&q.last.manager?.activeOwners===0,q.last);
     await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
     await page.waitForFunction(()=>window.__wandaudioProbe.snapshot().contexts.every(x=>x.state==='closed'));
     row.final=await s(page).then(summarize);
     prove('受控非bfcache pagehide 真正native context關閉、cache清空',row.final.contexts.every(c=>c.state==='closed')&&row.final.manager?.cacheBytes===0,row.final);
   });
   for(const fault of ['pending','reject'].filter(includes))await withPage('city-'+fault,fault,async(page,row)=>{
      await enter(page,'city',true);await zeroCitySfx(page);await cityGesture(page);
      await page.waitForTimeout(450);const blocked=await collect(page,250);
      prove('受控 '+fault+' 確實進入native resume且無輸出',blocked.last.attempts.length>0&&blocked.maxRms<.00002,blocked);
      await page.evaluate(()=>{window.__wandaudioProbe.fault=null});
      await cityGesture(page);await positive(page,'後續可信手勢 '+fault+' 恢復');
      const recovered=await s(page);
      prove('受控 '+fault+' 不新建Context且resume手勢具activation',recovered.count===1&&recovered.attempts.some(a=>!a.fault&&a.activation),summarize(recovered));
      prove('受控 '+fault+' 音軌只成功開始一次',recovered.contexts[0].starts===1,summarize(recovered));
      row.blocked=blocked;row.recovered=summarize(recovered);
   });
   prove('所有驗收無JS例外及音訊HTTP缺檔',evidence.errors.length===0&&evidence.httpErrors.length===0,{errors:evidence.errors,httpErrors:evidence.httpErrors});
 }catch(e){evidence.failure=String(e.stack||e);process.exitCode=1}
 finally{await browser?.close();if(!args.base)server.close();evidence.pass=process.exitCode!==1&&!evidence.failure;const result=JSON.stringify(evidence,null,2);if(args.out)fs.writeFileSync(args.out,result+'\n');console.log(result)}
})();
