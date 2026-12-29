/** True C61 mount operation with actual public buttons and one-step visitor movement. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b4bc-evidence';
const doc='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{background:#15202a;color:#eee;font:16px system-ui;margin:0;padding:10px}main{max-width:790px;margin:auto}</style><main></main><script type=module>import {games} from "/src/interaction/challenge/batch4b-c.mjs";window.mount=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.sounds=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector("main"),versionId,academyId,onResult:r=>results.push(r),playSound:s=>sounds.push(s)});};window.state=()=>mounted.getState();</script>';
(async()=>{
 fs.mkdirSync(out,{recursive:true});const server=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}if(r.url.startsWith('/favicon')){w.statusCode=204;return w.end();}const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}try{w.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const errors=[],cases=[];const {listFixtures,getFixture}=await import('../../src/interaction/challenge/batch4b-c.mjs');const {witnessFor}=await import('../../tools/interaction/batch4b-c-witness.mjs');
 const viewkeys={portrait:['C61-1:23','C61-2:20'],landscape:['C61-1:05','C61-2:22']};
 try{const p=await browser.newPage({viewport:{width:1366,height:900},hasTouch:true});p.on('pageerror',e=>errors.push(String(e)));
 for(const [view,w,h,mobile] of [['desktop',1366,900,false],['portrait',390,844,true],...(process.env.ALL_VIEWS?[['small',375,667,true]]:[]),['landscape',844,390,true]].filter(v=>!process.env.VIEW_FILTER||v[0]===process.env.VIEW_FILTER)){
  await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');const get=()=>p.evaluate(()=>state()),msg=()=>p.locator('.b61-status').textContent();
  const button=async selector=>{const l=p.locator(selector);if(mobile)await l.tap();else await l.click();};
  const action=async a=>{let selector='[data-b61="'+a.type+'"]';for(const k of ['tool','node'])if(a[k]!==undefined)selector+='[data-'+k+'="'+a[k]+'"]';await button(selector);};
  for(const key of listFixtures().filter(k=>(process.env.ALL_VIEWS||view==='desktop'||viewkeys[view].includes(k))&&(!process.env.CASE_FILTER||k.startsWith(process.env.CASE_FILTER)))){
   const f=getFixture(key),[v,a]=key.split(':');await p.evaluate(([v,a])=>mount('C61',v,a),[v,a]);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);const status=await p.locator('.b61-status').elementHandle();assert.equal(await p.locator('.b61-observation .b61-status').count(),1);await button('[data-action=pause]');assert.equal((await get()).paused,true);await button('[data-action=pause]');assert.equal((await get()).paused,false);
   if(f.mode==='preset'){
    if(key.endsWith('05')){await action({type:'tool',tool:'strong'});await action({type:'place',node:'C'});assert.match(await msg(),/不能安裝/);await action({type:'tool',tool:'normal'});}
    await action({type:'place',node:'X'});await action({type:'place',node:'X'});assert.match(await msg(),/疊放/);assert.equal(await p.evaluate(el=>el===document.querySelector('.b61-status')&&el.closest('.b61-observation')!==null,status),true);await action({type:'launch'});await action({type:'step'});await action({type:'step'});assert.ok((await get()).lastEvents.some(x=>x.kind==='blocked'));await action({type:'resolve'});assert.equal((await get()).result.success,false);assert.match(await msg(),/未通過/);await button('[data-action=reset]');
   }else{
    assert.match(await p.locator('.b61-game').textContent(),/後續來球預告/);await action({type:'tool',tool:'charge'});await action({type:'place',node:'X'});assert.match(await msg(),/原本已滿/);await action({type:'place',node:'G'});assert.match(await msg(),/本輪已做/);await action({type:'launch'});await action({type:'resolve'});
    if(key.endsWith('20')){await action({type:'tool',tool:'strong'});await action({type:'place',node:'G'});await action({type:'launch'});await action({type:'resolve'});}
    await action({type:'tool',tool:'charge'});await action({type:'place',node:key.endsWith('20')?'G':'X'});assert.match(await msg(),/能源不足/);await action({type:'launch'});await action({type:'resolve'});assert.equal((await get()).result.success,false);assert.match(await msg(),/未通過/);await button('[data-action=reset]');
   }
   let screenshot=false;for(const a of witnessFor(key)){
    if(a.type!=='resolve'){await action(a);continue;}
    // Actual repeated single-cell advancement for the legal route; no injected success.
    let limit=0;while((await get()).phase==='running'){await action({type:'step'});const s=await get();if(!screenshot&&(s.tick>=2||s.phase!=='running')){await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});screenshot=true;}assert.ok(++limit<10);}
   }
   const s=await get();assert.equal(s.result?.success,true,key+JSON.stringify(s));assert.equal(s.breaches.length,0);assert.equal(s.blockedTotal,f.waves.flat().length);assert.match(await msg(),/成功/);assert.equal(await p.evaluate(()=>results.at(-1).success),true);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await button('[data-action=reset]');assert.equal((await get()).moves,0);assert.equal((await get()).result,null);cases.push({view,key,feedbackBesideBoard:true,success:true,physicalFailure:true,diagnostics:true,pause:true,retry:true,touch:mobile,intercepts:s.blockedTotal,actualTicks:s.history.map(h=>h.tick),remaining:s.budget});
  }
  await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b61').count(),0);
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:await browser.version(),cases,errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
