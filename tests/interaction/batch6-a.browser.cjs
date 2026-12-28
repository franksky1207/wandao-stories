/** Renderer-level actual browser self-evidence. M11 lives outside the browser; uses normal UI. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b6aa-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{color:#f0ebdc;background:#15242b;font:16px system-ui;margin:0;padding:8px}main{max-width:900px;margin:auto}p{margin:6px 0}summary{cursor:pointer}</style><main><section id="guide"></section><section id="game"></section></main><script type="module">
import {games} from '/src/interaction/challenge/batch6-a.mjs';window.mount=(id,vid,aid)=>{window.running?.dispose();window.results=[];window.sounds=[];window.resetCount=0;const g=games.find(g=>g.id===id),v=g.versions.find(v=>v.id===vid),t=v.themes.find(t=>t.academyId===aid),u=t.playerGuide;document.querySelector('#guide').innerHTML='<p><b>任務：</b>'+u.goal+'</p><p><b>怎麼玩：</b>'+u.controls+'</p><p><b>過關條件：</b>'+u.success+'</p><details><summary>規則與重試說明</summary><p>'+u.failure+'</p><p>'+u.rules.join('；')+'</p><p>'+u.demo.join('；')+'</p></details><details><summary>卡關時，可以這樣想</summary><p>'+u.hint+'</p></details>';window.running=g.mount({container:document.querySelector('#game'),versionId:vid,academyId:aid,onResult:r=>results.push(r),onReset:()=>resetCount++,playSound:k=>sounds.push(k)});};window.state=()=>running.getState();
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
 let browser=null,browserVersion=null;const errors=[],cases=[],{listFixtures,getFixture}=await import('../../src/interaction/challenge/batch6-a.mjs'),{witnessFor}=await import('../../tools/interaction/batch6-a-witness.mjs');
 const reps=['C28-1:33','C28-2:36','C28-3:20'];
 try{
  for(const [viewport,w,h,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   browser=await launch();browserVersion=browser.version();const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   for(const key of listFixtures().filter(k=>process.env.KEY?process.env.KEY.split(',').includes(k):viewport==='desktop'||reps.includes(k))){
    const [version,academy]=key.split(':'),id=version.split('-')[0],f=getFixture(key),witness=witnessFor(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,version,academy]);
    const click=async loc=>touch?loc.tap({timeout:2500}):loc.click({timeout:2500});
    const action=(k,id)=>p.locator('[data-action="'+k+'"]'+(id?'[data-id="'+id+'"]':'')),status=p.locator('.b6a-status'),s=()=>p.evaluate(()=>state());
    const board=p.locator('.b6a-body'),size=await board.boundingBox();assert.ok(size.width>=260);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+viewport+' overflow');
    const shot=viewport==='desktop'||reps.includes(key);
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('pause'));assert.equal((await s()).paused,true);assert.ok(await action(f.mode===1?'slot':f.mode===2?'add':'process').first().isDisabled());await click(action('resume'));assert.equal((await s()).paused,false);
    let refusal=false,failure=false,reversible=false;
    if(f.mode===1){
      await click(action('slot','A'));await click(action('slot','B'));assert.match(await status.textContent(),/已有性質/);refusal=true;
      await click(action('slot','T'));assert.equal((await s()).held.A,null);assert.match(await status.textContent(),/原位置立即失去/);await click(action('slot','T'));await click(action('slot','A'));assert.deepEqual((await s()).held,Object.fromEntries(f.slots.map(x=>[x.id,x.initial])));reversible=true;await click(action('reset'));
    }else if(f.mode===2){
      await click(action('add',f.conflict[0][0]));const before=await s();await click(action('add',f.conflict[0][1]));assert.match(await status.textContent(),/不相容/);assert.deepEqual((await s()).stock,before.stock);refusal=true;await click(action('reset'));
      if(key==='C28-2:21'){for(const id of ['h','h','h','t'])await click(action('add',id));assert.equal((await s()).result.success,false);assert.match(await status.textContent(),/餘量不足/);failure=true;await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-failure.jpg'),type:'jpeg',quality:67,fullPage:true});await click(action('reset'));}
    }else{
      const bad=key.endsWith(':20')?'punch':'boil';await click(action('process',bad));assert.match(await status.textContent(),/前提尚未成立/);refusal=true;
      if(key.endsWith(':20')){for(const id of ['heat','punch','cool','seal','polish'])await click(action('process',id));assert.equal((await s()).state.sealed,false);assert.match(await status.textContent(),/無封膜/);await click(action('submit'));assert.equal((await s()).result.success,false);failure=true;}
      else{for(const id of ['slice','boil','sauce','drain'])await click(action('process',id));assert.equal((await s()).state.flavor,false);assert.match(await status.textContent(),/無醬味/);await click(action('submit'));assert.equal((await s()).result.success,false);failure=true;}
      await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-failure.jpg'),type:'jpeg',quality:67,fullPage:true});await click(action('reset'));
    }
    for(const a of witness){await click(action(a.type,a.id));const st=await s();if(a.type!=='submit')assert.equal(st.last.accepted,true,key+' '+JSON.stringify(a)+' '+st.last.text);}
    assert.equal((await s()).result.success,true);assert.match(await status.textContent(),/成功/);assert.equal(await p.evaluate(()=>results.filter(r=>r.success).length),1);assert.ok(await p.evaluate(()=>sounds.includes('interaction')&&sounds.includes('success')));
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-success.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('reset'));assert.equal((await s()).result,null);assert.ok(await p.evaluate(()=>resetCount>=1));await p.evaluate(()=>running.dispose());assert.equal(await p.locator('.b6a').count(),0);
    cases.push({viewport,key,touch,actions:witness.length,success:true,pauseResume:true,refusal,failure,reversible,retry:true,dispose:true,boardWidth:size.width});
   }
   await browser.close();browser=null;
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browserVersion,cases,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
