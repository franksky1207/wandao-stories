/** Real browser interactions through rendered mount; M11 witness used only by this offline test. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b2a-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#151e26;color:white;font:16px system-ui;margin:0;padding:8px}main{max-width:900px;margin:auto}p{margin:7px 0}summary{cursor:pointer}</style><main><section id="guide"></section><section id="game"></section></main><script type="module">
 import {games} from '/src/interaction/challenge/batch2-a.mjs';window.mount=(id,versionId,academyId)=>{window.running?.dispose();window.results=[];window.resetCount=0;window.sounds=[];const g=games.find(g=>g.id===id),guide=g.versions.find(v=>v.id===versionId).themes.find(t=>t.academyId===academyId).playerGuide;document.getElementById('guide').innerHTML='<p><b>任務：</b>'+guide.goal+'</p><p><b>怎麼玩：</b>'+guide.controls+'</p><p><b>過關條件：</b>'+guide.success+'</p><details><summary>規則與重試說明</summary><p>'+guide.failure+'</p><p>'+guide.rules.join('；')+'</p><p>'+guide.demo.join('；')+'</p></details><details><summary>卡關時，可以這樣想</summary><p>'+guide.hint+'</p></details>';window.running=g.mount({container:document.querySelector('#game'),versionId,academyId,onResult:r=>results.push(r),onReset:()=>resetCount++,playSound:k=>sounds.push(k)});};window.state=()=>running.getState();
 </script>`;
const mime={'.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(doc);}
  const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!p.startsWith(root+path.sep)){res.statusCode=403;return res.end();}
  if(p.endsWith('favicon.ico')){res.statusCode=204;return res.end();}
  try{res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.statusCode=404;res.end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const launch=()=>chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 let browser=null,browserVersion=null;const errors=[],cases=[],{listFixtures,getFixture}=await import('../../src/interaction/challenge/batch2-a.mjs'),{witnessFor}=await import('../../tools/interaction/batch2-a-witness.mjs');
 try{
 for(const [viewport,w,h,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
  browser=await launch();browserVersion=browser.version();const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));
  await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
  for(const key of listFixtures()){
   const [version,academy]=key.split(':'),id=version.split('-')[0],f=getFixture(key),witness=witnessFor(key);await p.evaluate(([id,v,a])=>mount(id,v,a),[id,version,academy]);
   const click=async l=>touch?l.tap({timeout:2000}):l.click({timeout:2000}),direction=d=>p.locator('[data-dir="'+d+'"]'),select=id=>p.locator('[data-vehicle="'+id+'"]'),feedback=p.locator('.b2a-feedback');
   const s=async()=>p.evaluate(()=>state());let selected=null;
   assert.ok(await p.locator('.b2a-board').isVisible());
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+viewport+' overflow');
   const box=await p.locator('.b2a-board').boundingBox();assert.ok(box.width>=240,'play board too small');
   if(id==='C02'){
    // Real UI non-adjacent point cannot move; law's first attempted push visibly blocks heavy stone.
    if(key==='C02-2:30')await click(direction('left'));
    else await click(p.locator('[data-index="0"]'));
    assert.match(await feedback.textContent(),/不能通過|一次只能走|相鄰格/);
    assert.equal((await s()).moves,0);
   }else{
    const t=f.vehicles.find(v=>v.type==='target');await click(select(t.id));selected=t.id;await click(direction(t.axis==='h'?'up':'left'));
    assert.match(await feedback.textContent(),/只能左右|只能上下/);assert.equal((await s()).moves,0);
   }
   // Preserve the state while paused, then resume. First valid action on desktop can also be clicked on adjacent tile.
   await click(p.locator('[data-action="pause"]'));assert.equal((await s()).paused,true);assert.ok(await direction('up').isDisabled());await click(p.locator('[data-action="resume"]'));assert.equal((await s()).paused,false);
   let partial=false,first=true;
   for(const a of witness){
    if(id==='C12'&&selected!==a.id){await click(select(a.id));selected=a.id;}
    if(id==='C02'&&first&&viewport==='desktop'){
     const v=(await s()).player,delta={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]}[a.dir],i=(v[0]+delta[0])*f.cols+v[1]+delta[1];
     await click(p.locator('[data-index="'+i+'"]'));first=false;
    }else await click(direction(a.dir));
    const now=await s();assert.equal(now.last.accepted,true,key+' '+JSON.stringify(a)+' '+now.last.reason);
    if(id==='C12'&&f.vehicles.length===now.vehicles.length&&now.last.reason.includes('尚未完整離場'))partial=true;
   }
   assert.equal((await s()).result.success,true);assert.equal(await p.evaluate(()=>results.length),1);assert.match(await feedback.textContent(),/成功/);if(id==='C12')assert.equal(partial,true);
   assert.ok(await p.evaluate(()=>sounds.includes('interaction')&&sounds.includes('success')));
   if(viewport==='desktop'||['C02-2:30','C12-2:33'].includes(key))await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-success.jpg'),type:'jpeg',quality:68,fullPage:true});
   await click(p.locator('[data-action="reset"]'));assert.equal((await s()).moves,0);assert.equal((await s()).result,null);assert.equal(await p.evaluate(()=>resetCount),1);
   if(viewport==='desktop'||['C02-2:30','C12-2:33'].includes(key))await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:68,fullPage:true});
   await p.evaluate(()=>running.dispose());assert.equal(await p.locator('.b2a').count(),0);
   cases.push({viewport,key,touch,moves:witness.length,success:true,reject:true,pauseResume:true,retry:true,partialExit:id==='C12'?partial:null,dispose:true,board:box.width});
  }
  await browser.close();browser=null;
 }
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({browser:browserVersion,cases,errors},null,2));
 }finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
