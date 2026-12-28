/** Renderer-level actual browser self-evidence. M11 lives outside the browser; uses normal UI. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b5ba-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{color:#f0ebdc;background:#15242b;font:16px system-ui;margin:0;padding:8px}main{max-width:900px;margin:auto}p{margin:6px 0}summary{cursor:pointer}</style><main><section id="guide"></section><section id="game"></section></main><script type="module">
import {games} from '/src/interaction/challenge/batch5b-a.mjs';window.mount=(id,vid,aid)=>{window.running?.dispose();window.results=[];window.sounds=[];window.resetCount=0;const g=games.find(g=>g.id===id),v=g.versions.find(v=>v.id===vid),t=v.themes.find(t=>t.academyId===aid),u=t.playerGuide;document.querySelector('#guide').innerHTML='<p><b>任務：</b>'+u.goal+'</p><p><b>怎麼玩：</b>'+u.controls+'</p><p><b>過關條件：</b>'+u.success+'</p><details><summary>規則與重試說明</summary><p>'+u.failure+'</p><p>'+u.rules.join('；')+'</p><p>'+u.demo.join('；')+'</p></details><details><summary>卡關時，可以這樣想</summary><p>'+u.hint+'</p></details>';window.running=g.mount({container:document.querySelector('#game'),versionId:vid,academyId:aid,onResult:r=>results.push(r),onReset:()=>resetCount++,playSound:k=>sounds.push(k)});};window.state=()=>running.getState();
</script>`;
const mime={'.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((r,w)=>{
  if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}
  const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}
  if(p.endsWith('favicon.ico')){w.statusCode=204;return w.end();}
  try{w.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const launch=()=>chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 let browser=null,browserVersion=null;const errors=[],cases=[],{listFixtures,getFixture}=await import('../../src/interaction/challenge/batch5b-a.mjs'),{witnessFor}=await import('../../tools/interaction/batch5b-a-witness.mjs');
 const reps=['C43-1:04','C43-2:20','C69-1:33','C69-2:20'];
 try{
  for(const [viewport,w,h,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   browser=await launch();browserVersion=browser.version();const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   for(const key of listFixtures().filter(k=>process.env.KEY?process.env.KEY.split(',').includes(k):viewport==='desktop'||reps.includes(k))){
    const [version,academy]=key.split(':'),id=version.split('-')[0],f=getFixture(key),witness=witnessFor(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,version,academy]);
    const click=async loc=>touch?loc.tap({timeout:2500}):loc.click({timeout:2500});
    const action=(k,id)=>p.locator('[data-action="'+k+'"]'+(id?'[data-id="'+id+'"]':'')),status=p.locator('.b5b-status'),s=()=>p.evaluate(()=>state()),point=a=>p.locator('[data-point="'+a.join(',')+'"]');
    const board=p.locator('.b5b-board'),size=await board.boundingBox();assert.ok(size.width>=170,key+' '+viewport+' '+size.width);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+viewport+' overflow');
    const shot=viewport==='desktop'||reps.includes(key);
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:69,fullPage:true});
    let failure=false,refusal=false,pauseResume=false,backgroundFreeze=false;
    if(viewport==='desktop'&&key==='C43-1:04'){
      await click(action('speed','2'));await click(action('jump'));await click(action('jump'));assert.match(await status.textContent(),/還在空中/);refusal=true;
      await p.waitForFunction(()=>state().result!==null,{},{timeout:8000});assert.equal((await s()).result.success,false);assert.match(await p.locator('.b5b-info').textContent(),/本局已結束/);failure=true;await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-failure.jpg'),type:'jpeg',quality:69,fullPage:true});await click(action('reset'));
    }
    if(viewport==='desktop'&&key==='C69-1:33'){
      await click(action('direction','down'));assert.match(await status.textContent(),/先選/);refusal=true;await click(point([3,0]));await click(action('direction','down'));await p.waitForFunction(()=>state().result!==null,{},{timeout:4500});assert.equal((await s()).result.success,false);assert.match(await status.textContent(),/碰到未閉/);failure=true;await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-failure.jpg'),type:'jpeg',quality:69,fullPage:true});await click(action('reset'));
    }
    const started=Date.now();
    for(const a of witness){
      if(a.type==='speed')await click(action('speed',String(a.value)));
      if(a.type==='jump')await click(action('jump'));
      if(a.type==='select')await click(point(a.point));
      if(a.type==='direction')await click(action('direction',a.dir));
      if(a.ticks){
        if(!pauseResume){
          await p.waitForTimeout(130);await click(action('pause'));const stopped=await s();assert.equal(stopped.paused,true);await p.waitForTimeout(220);assert.equal((await s()).tick,stopped.tick);await click(action('resume'));assert.equal((await s()).paused,false);pauseResume=true;
          await p.evaluate(()=>window.dispatchEvent(new Event('blur')));const blurred=await s();assert.equal(blurred.paused,true);await p.waitForTimeout(180);assert.equal((await s()).tick,blurred.tick);await p.evaluate(()=>window.dispatchEvent(new Event('focus')));assert.equal((await s()).paused,false);backgroundFreeze=true;
        }
        if(id==='C43')await p.waitForFunction(()=>{const t=state();return t.status==='complete'||t.support!==null&&t.tick>=t.stableUntil;},{},{timeout:8000});
        else await p.waitForFunction(()=>{const t=state();return t.status==='complete'||!t.drawing;},{},{timeout:6500});
      }
    }
    const end=await s();assert.equal(end.result.success,true,key+' '+JSON.stringify(end));if(id==='C43')assert.match(await p.locator('.b5b-info').textContent(),/已完成終臺/);assert.match(await status.textContent(),/成功/);assert.equal(await p.evaluate(()=>results.filter(r=>r.success).length),1);assert.ok(await p.evaluate(()=>sounds.includes('interaction')&&sounds.includes('success')));
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-success.jpg'),type:'jpeg',quality:69,fullPage:true});
    await click(action('reset'));assert.equal((await s()).result,null);assert.ok(await p.evaluate(()=>resetCount>=1));await p.evaluate(()=>running.dispose());assert.equal(await p.locator('.b5b').count(),0);
    cases.push({viewport,key,touch,actions:witness.length,success:true,pauseResume,backgroundFreeze,refusal,failure,retry:true,dispose:true,boardWidth:size.width,boardHeight:size.height,elapsedTicks:end.tick,wallMs:Date.now()-started,landings:end.landings,closures:end.closures,spirits:end.spirits});
   }
   await browser.close();browser=null;
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browserVersion,cases,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
