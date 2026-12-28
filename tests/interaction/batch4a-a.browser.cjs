/** Renderer-level actual browser self-evidence. M11 lives outside the browser; uses normal UI. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b4aa-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{color:#f0ebdc;background:#15242b;font:16px system-ui;margin:0;padding:8px}main{max-width:900px;margin:auto}p{margin:6px 0}summary{cursor:pointer}</style><main><section id="guide"></section><section id="game"></section></main><script type="module">
import {games} from '/src/interaction/challenge/batch4a-a.mjs';window.mount=(id,vid,aid)=>{window.running?.dispose();window.results=[];window.sounds=[];window.resetCount=0;const g=games.find(g=>g.id===id),v=g.versions.find(v=>v.id===vid),t=v.themes.find(t=>t.academyId===aid),u=t.playerGuide;document.querySelector('#guide').innerHTML='<p><b>任務：</b>'+u.goal+'</p><p><b>怎麼玩：</b>'+u.controls+'</p><p><b>過關條件：</b>'+u.success+'</p><details><summary>規則與重試說明</summary><p>'+u.failure+'</p><p>'+u.rules.join('；')+'</p><p>'+u.demo.join('；')+'</p></details><details><summary>卡關時，可以這樣想</summary><p>'+u.hint+'</p></details>';window.running=g.mount({container:document.querySelector('#game'),versionId:vid,academyId:aid,onResult:r=>results.push(r),onReset:()=>resetCount++,playSound:k=>sounds.push(k)});};window.state=()=>running.getState();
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
 let browser=null,browserVersion=null;const errors=[],cases=[],{listFixtures,getFixture,endpointAt,physical}=await import('../../src/interaction/challenge/batch4a-a.mjs'),{witnessFor}=await import('../../tools/interaction/batch4a-a-witness.mjs');
 const reps=['C04-1:37','C04-2:37','C11-1:34','C11-2:03'];
 try{
  for(const [viewport,w,h,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   browser=await launch();browserVersion=browser.version();const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   for(const key of listFixtures().filter(k=>process.env.KEY?process.env.KEY.split(',').includes(k):viewport==='desktop'||reps.includes(k))){
    const [version,academy]=key.split(':'),id=version.split('-')[0],f=getFixture(key),witness=witnessFor(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,version,academy]);
    const click=async loc=>touch?loc.tap({timeout:2500}):loc.click({timeout:2500});
    const cell=i=>p.locator('[data-index="'+i+'"]'),action=k=>p.locator('[data-action="'+k+'"]'),pair=k=>p.locator('[data-pair="'+k+'"]'),edge=k=>p.locator('button[data-edge="'+k+'"]'),status=p.locator('.b4a-status'),s=()=>p.evaluate(()=>state());
    const board=p.locator('.b4a-diagram,.b4a-grid');assert.equal(await board.count(),1);if(id==='C04'){assert.ok(await p.locator('.b4a-undo-row').isHidden());assert.ok(await p.locator('.b4a-pairbar').isHidden());}
    const size=await board.boundingBox();assert.ok(size.width>=260,key+' board too small '+size.width);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+viewport+' overflow');
    const shot=viewport==='desktop'||['C04-2:37','C11-2:03'].includes(key);
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('pause'));assert.equal((await s()).paused,true);assert.ok(id==='C04'?await edge(f.edges[0].id).isDisabled():await cell(0).isDisabled());
    await click(action('resume'));assert.equal((await s()).paused,false);
    let failure=false,refusal=false,bridgeTurn=false,svgAction=false;
    if(id==='C04'){
     const wrong=f.edges.find(e=>e.a!==f.start&&e.b!==f.start);await click(edge(wrong.id));assert.match(await status.textContent(),/不接/);assert.equal((await s()).used.length,0);refusal=true;
     // Exercise real early-bridge death, not artificial status injection.
     if(key==='C04-1:37'){
      for(const name of ['BD','DE','EG','GH','HI','IG'])await click(edge(name));
      assert.equal((await s()).result.success,false);assert.match(await status.textContent(),/沒有未走過/);failure=true;await click(action('reset'));
     }
     for(const [i,a]of witness.entries()){
      if(i===0){
       // Real SVG stroke operation at a point along the visible route, away from endpoints.
       const loc=p.locator('path[data-edge="'+a.id+'"]');await loc.scrollIntoViewIfNeeded();
       const xy=await loc.evaluate(n=>{const q=n.getPointAtLength(n.getTotalLength()*.33);const t=q.matrixTransform(n.getScreenCTM());return [t.x,t.y];});
       // DOM position can change on scroll, ensure the real selected edge was used.
       if(touch)await p.touchscreen.tap(xy[0],xy[1]);else await p.mouse.click(xy[0],xy[1]);
       assert.equal((await s()).used[0],a.id,key+' SVG stroke action');svgAction=true;
       const count=(await s()).used.length;await click(edge(a.id));assert.equal((await s()).used.length,count);assert.match(await status.textContent(),/已走過/);
      }else await click(edge(a.id));
     }
    }else{
     const start=witness[0].index;await click(cell(start));assert.equal((await s()).paths.A.length,1);
     const bad=Array.from({length:f.rows*f.cols},(_,i)=>i).find(i=>!endpointAt(f,i)&&Math.abs(Math.floor(i/f.cols)-Math.floor(start/f.cols))+Math.abs(i%f.cols-start%f.cols)>1);
     await click(cell(bad));assert.match(await status.textContent(),/不能跳格/);refusal=true;assert.equal((await s()).paths.A.length,1);
     await click(action('clear'));assert.equal((await s()).paths.A.length,0);
     await click(cell(start));await click(cell(witness[1].index));assert.equal((await s()).paths.A.length,2);await click(action('undo'));assert.equal((await s()).paths.A.length,1);
     await click(action('reset'));
     for(const a of witness){
      if(a.select){const ep=endpointAt(f,a.index);await click(pair(ep.id));}
      else await click(cell(a.index));
      const st=await s();assert.equal(st.last.accepted,true,key+' '+JSON.stringify(a)+' '+st.last.text);
      if(!bridgeTurn&&f.bridges.includes(a.index)&&st.status==='active'){
       const pth=st.paths[st.selected],last=pth.at(-1),layer=String(last).split(':')[1],from=physical(last),candidate=Array.from({length:f.rows*f.cols},(_,i)=>i).find(i=>{
        const dr=Math.floor(i/f.cols)-Math.floor(from/f.cols),dc=i%f.cols-from%f.cols;
        return !endpointAt(f,i)&&Math.abs(dr)+Math.abs(dc)===1&&(layer==='h'?dr!==0:dc!==0);
       });
       if(candidate!==undefined){await click(cell(candidate));assert.equal((await s()).last.accepted,false);assert.match(await status.textContent(),/不能在橋內轉彎/);bridgeTurn=true;}
      }
     }
     if(f.bridges.length){assert.equal(bridgeTurn,true);assert.equal(await p.locator('.b4a-cell.bridge.both').count(),f.bridges.length);}
    }
    assert.equal((await s()).result.success,true);assert.match(await status.textContent(),/成功/);assert.equal(await p.evaluate(()=>results.filter(r=>r.success).length),1);assert.ok(await p.evaluate(()=>sounds.includes('interaction')&&sounds.includes('success')));
    if(shot)await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-success.jpg'),type:'jpeg',quality:67,fullPage:true});
    await click(action('reset'));assert.equal((await s()).result,null);assert.ok(await p.evaluate(()=>resetCount>=1));await p.evaluate(()=>running.dispose());assert.equal(await p.locator('.b4a').count(),0);
    cases.push({viewport,key,touch,actions:witness.length,success:true,pauseResume:true,refusal,failure,bridgeTurn,svgAction,retry:true,dispose:true,boardWidth:size.width});
   }
   await browser.close();browser=null;
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:browserVersion,cases,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
