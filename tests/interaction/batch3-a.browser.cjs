/** Renderer-level actual browser self-test; M11 used only outside browser to drive normal UI actions. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b3a-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#172329;color:white;font:16px system-ui;margin:0;padding:8px}main{max-width:900px;margin:auto}p{margin:6px 0}summary{cursor:pointer}</style><main><section id="guide"></section><section id="game"></section></main><script type="module">
import {games} from '/src/interaction/challenge/batch3-a.mjs';window.mount=(id,vid,aid)=>{window.running?.dispose();window.results=[];window.sounds=[];window.resetCount=0;const g=games.find(g=>g.id===id),v=g.versions.find(v=>v.id===vid),t=v.themes.find(t=>t.academyId===aid),u=t.playerGuide;document.querySelector('#guide').innerHTML='<p><b>任務：</b>'+u.goal+'</p><p><b>怎麼玩：</b>'+u.controls+'</p><p><b>過關條件：</b>'+u.success+'</p><details><summary>規則與重試說明</summary><p>'+u.failure+'</p><p>'+u.rules.join('；')+'</p><p>'+u.demo.join('；')+'</p></details><details><summary>卡關時，可以這樣想</summary><p>'+u.hint+'</p></details>';window.running=g.mount({container:document.querySelector('#game'),versionId:vid,academyId:aid,onResult:r=>results.push(r),onReset:()=>resetCount++,playSound:k=>sounds.push(k)});};window.state=()=>running.getState();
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
 let browser=null,browserVersion=null;const errors=[],cases=[],{listFixtures,getFixture,matchCard,allowedSecond}=await import('../../src/interaction/challenge/batch3-a.mjs'),{witnessFor}=await import('../../tools/interaction/batch3-a-witness.mjs');
 const viewportList=[['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW);
 try{
  for(const [viewport,w,h,touch] of viewportList){
   browser=await launch();browserVersion=browser.version();const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   for(const key of listFixtures().filter(k=>!process.env.KEY||process.env.KEY.split(',').includes(k))){
    const [version,academy]=key.split(':'),id=version.split('-')[0],f=getFixture(key),witness=witnessFor(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,version,academy]);
    const click=async loc=>touch?loc.tap({timeout:2500}):loc.click({timeout:2500});
    const cell=i=>p.locator('[data-index="'+i+'"]'),action=k=>p.locator('[data-action="'+k+'"]'),mode=k=>p.locator('[data-mode="'+k+'"]'),status=p.locator('.b3a-status'),s=()=>p.evaluate(()=>state());
    const board=p.locator('.b3a-board,.b3a-nboard');assert.equal(await board.count(),1);
    const size=await board.boundingBox();assert.ok(size.width>=235,key+' board width '+size.width);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+viewport+' overflow');
    const shot=viewport==='desktop'||['C06-2:38','C10-2:30','C13-3:33'].includes(key);
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('pause'));assert.equal((await s()).paused,true);assert.ok(await cell(0).isDisabled());
    if(id==='C06')assert.equal(await p.locator('.b3a-card.face').count(),0,'paused preview must hide faces');
    await click(action('resume'));assert.equal((await s()).paused,false);
    let failed=false,refusal=false,partial=false;
    if(id==='C06'){
     await click(cell(0));assert.match(await status.textContent(),/預覽/);assert.equal((await s()).tries,0);refusal=true;
     await click(action('start'));assert.equal(await p.locator('.b3a-card.face').count(),0);
     const i=witness[1].index;await click(cell(i));assert.equal((await s()).first,i);
     const t=await s(),bad=f.cards.findIndex((_,j)=>allowedSecond(f,t,j)&&!matchCard(f,i,j));
     assert.ok(bad>=0);await click(cell(bad));const lost=await s();
     assert.equal(lost.tries,1);assert.equal(lost.phase,'mismatch');assert.deepEqual([lost.first,lost.second],[i,bad]);assert.match(await status.textContent(),/不相配/);assert.equal(await p.locator('.b3a-card.wrong').count(),2);failed=true;
     await click(action('continue'));assert.equal((await s()).first,null);
     await click(action('reset'));assert.equal((await s()).phase,'preview');
     for(const a of witness){if(a.type==='start')await click(action('start'));else await click(cell(a.index));}
    }else if(id==='C10'){
     await click(cell(f.opening[0]));assert.match(await status.textContent(),/亮框/);assert.ok(await p.locator('.b3a-tile.neighbor').count());
     const i=Number(Object.keys(f.hazards)[0]);await click(mode(f.weighted?'flag2':'flag1'));await click(cell(i));assert.ok((await s()).flags[i]);
     await click(mode('reveal'));await click(cell(i));assert.match(await status.textContent(),/先用旗標/);assert.equal((await s()).status,'active');refusal=true;
     await click(mode(f.weighted?'flag2':'flag1'));await click(cell(i));assert.equal((await s()).flags[i],undefined);await click(mode('reveal'));await click(cell(i));
     assert.equal((await s()).result.success,false);assert.equal((await s()).boom,i);assert.match(await status.textContent(),/失敗/);assert.ok(await p.locator('.b3a-tile.mine-boom').count());failed=true;
     await click(action('reset'));for(const a of witness)await click(cell(a.index));
    }else{
     const anchors=Object.keys(f.anchors),i=anchors.length?Number(anchors[0]):f.rows*f.cols-1;
     if(anchors.length){await click(cell(i));assert.match(await status.textContent(),/錨點/);assert.equal((await s()).moves,0);refusal=true;}
     else{await click(mode(0));await click(cell(i));assert.equal((await s()).marks[i],0);await click(mode('erase'));await click(cell(i));assert.equal((await s()).marks[i],null);partial=true;}
     await click(action('reset'));let last=1;
     for(const a of witness){if(a.value!==last){await click(mode(a.value));last=a.value;}await click(cell(a.index));if((await s()).status==='complete')break;}
    }
    assert.equal((await s()).result?.success,true,key+' '+JSON.stringify(await s()).slice(0,400));assert.match(await status.textContent(),/成功/);
    assert.equal(await p.evaluate(()=>results.filter(r=>r.success).length),1);
    assert.ok(await p.evaluate(()=>sounds.includes('interaction')&&sounds.includes('success')));
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-success.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('reset'));assert.equal((await s()).result,null);assert.ok(await p.evaluate(()=>resetCount>=2));await p.evaluate(()=>running.dispose());assert.equal(await p.locator('.b3a').count(),0);
    cases.push({viewport,key,touch,actions:witness.length,success:true,pauseResume:true,refusal,failedOrWrong:failed,continuedEditing:partial,retry:true,dispose:true,boardWidth:size.width});
   }
   await browser.close();browser=null;
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browserVersion,cases,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
