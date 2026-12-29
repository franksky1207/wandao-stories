/** Renderer-level actual browser self-evidence. M11 lives outside the browser; uses normal UI. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b5aa-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{color:#f0ebdc;background:#15242b;font:16px system-ui;margin:0;padding:8px}main{max-width:900px;margin:auto}p{margin:6px 0}summary{cursor:pointer}</style><main><section id="guide"></section><section id="game"></section></main><script type="module">
import {games} from '/src/interaction/challenge/batch5a-a.mjs';window.mount=(id,vid,aid)=>{window.running?.dispose();window.results=[];window.sounds=[];window.resetCount=0;const g=games.find(g=>g.id===id),v=g.versions.find(v=>v.id===vid),t=v.themes.find(t=>t.academyId===aid),u=t.playerGuide;document.querySelector('#guide').innerHTML='<p><b>任務：</b>'+u.goal+'</p><p><b>怎麼玩：</b>'+u.controls+'</p><p><b>過關條件：</b>'+u.success+'</p><details><summary>規則與重試說明</summary><p>'+u.failure+'</p><p>'+u.rules.join('；')+'</p><p>'+u.demo.join('；')+'</p></details><details><summary>卡關時，可以這樣想</summary><p>'+u.hint+'</p></details>';window.running=g.mount({container:document.querySelector('#game'),versionId:vid,academyId:aid,onResult:r=>results.push(r),onReset:()=>resetCount++,playSound:k=>sounds.push(k)});};window.state=()=>running.getState();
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
 let browser=null,browserVersion=null;const errors=[],cases=[],{listFixtures,getFixture}=await import('../../src/interaction/challenge/batch5a-a.mjs'),{witnessFor}=await import('../../tools/interaction/batch5a-a-witness.mjs');
 const reps=['C07-1:20','C07-2:31'];
 try{
  for(const [viewport,w,h,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   browser=await launch();browserVersion=browser.version();const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   for(const key of listFixtures().filter(k=>process.env.KEY?process.env.KEY.split(',').includes(k):viewport==='desktop'||reps.includes(k))){
    const [version,academy]=key.split(':'),id=version.split('-')[0],f=getFixture(key),witness=witnessFor(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,version,academy]);
    const click=async loc=>touch?loc.tap({timeout:2500}):loc.click({timeout:2500});
    const action=k=>p.locator('[data-action="'+k+'"]'),status=p.locator('.b5a7-status'),s=()=>p.evaluate(()=>state());
    const board=p.locator('.b5a7-board'),size=await board.boundingBox();assert.ok(size.width>=130);assert.ok(size.height>=200);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+viewport+' overflow');
    const shot=viewport==='desktop'||reps.includes(key);
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:67,fullPage:true});
    assert.equal((await s()).started,false);await click(action('start'));await p.waitForTimeout(900);assert.ok((await s()).piece.y>=1);
    await click(action('pause'));const stopped=await s();assert.equal(stopped.paused,true);await p.waitForTimeout(900);assert.equal((await s()).tick,stopped.tick);assert.deepEqual((await s()).piece,stopped.piece);
    await click(action('resume'));assert.equal((await s()).paused,false);
    // Real DOM window blur/focus events exercise actual lifecycle without changing authoritative state.
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));const blurred=await s();assert.equal(blurred.paused,true);await p.waitForTimeout(200);assert.equal((await s()).tick,blurred.tick);await p.evaluate(()=>window.dispatchEvent(new Event('focus')));assert.equal((await s()).paused,false);
    let failure=false,refusal=false;
    if(key==='C07-1:01'){for(let i=0;i<6;i++)await click(action('left'));assert.match(await status.textContent(),/不能橫移/);refusal=true;await click(action('reset'));await click(action('start'));while((await s()).status==='active')await click(action('drop'));assert.equal((await s()).result.success,false);assert.match(await status.textContent(),/供件已用完|出生位置被/);failure=true;await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-failure.jpg'),type:'jpeg',quality:67,fullPage:true});await click(action('reset'));}
    else if(key==='C07-2:31'&&process.env.TOPOUT==='1'){
      await click(action('reset'));await click(action('start'));
      while((await s()).status==='active'){if((await s()).piece.kind==='I'){await click(action('rotate'));await click(action('right'));}await click(action('drop'));}
      assert.equal((await s()).result.success,false);assert.match(await status.textContent(),/出生位置被/);failure=true;await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-failure.jpg'),type:'jpeg',quality:67,fullPage:true});await click(action('reset'));
    }else await click(action('reset'));
    const started=Date.now();
    for(const a of witness){
      if(!touch&&process.env.KEYBOARD==='1'&&a.type!=='start'){await board.focus();await p.keyboard.press({left:'ArrowLeft',right:'ArrowRight',rotate:'ArrowUp',drop:'Space',down:'ArrowDown'}[a.type]);}
      else await click(action(a.type));
      if(a.type==='start')await p.waitForTimeout(850);
    }
    const end=await s();assert.equal(end.result.success,true,key+' '+JSON.stringify(end));assert.ok(end.tick>=16);
    assert.match(await status.textContent(),/成功/);assert.equal(await p.evaluate(()=>results.filter(r=>r.success).length),1);assert.ok(await p.evaluate(()=>sounds.includes('interaction')&&sounds.includes('success')));
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-success.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('reset'));assert.equal((await s()).started,false);assert.equal((await s()).result,null);await p.evaluate(()=>running.dispose());assert.equal(await p.locator('.b5a7').count(),0);
    cases.push({viewport,key,touch,actions:witness.length,success:true,pauseResume:true,backgroundFreeze:true,refusal,failure,retry:true,dispose:true,boardWidth:size.width,boardHeight:size.height,elapsedTick:end.tick,wallMs:Date.now()-started});
   }
   await browser.close();browser=null;
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browserVersion,cases,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
