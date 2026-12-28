/** Actual DOM operation and diagnostics for 14 batch2-C pairs. No success injection. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b2c-evidence';
const doc='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{background:#15202a;color:#eee;font:16px system-ui;margin:0;padding:10px}main{max-width:750px;margin:auto}</style><main></main><script type=module>import {games} from "/src/interaction/challenge/batch2-c.mjs";window.mount=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.sounds=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector("main"),versionId,academyId,onResult:r=>results.push(r),playSound:s=>sounds.push(s)});};window.state=()=>mounted.getState();</script>';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((r,w)=>{
   if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}
   if(r.url.startsWith('/favicon')){w.statusCode=204;return w.end();}
   const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);
   if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}
   try{w.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const errors=[],cases=[];
 const {listFixtures,getFixture}=await import('../../src/interaction/challenge/batch2-c.mjs');
 const {witnessFor,diceSearch}=await import('../../tools/interaction/batch2-c-witness.mjs');
 try{
  const p=await browser.newPage({viewport:{width:1366,height:900},hasTouch:true});p.on('pageerror',e=>errors.push(String(e)));
  for(const [viewport,w,h,mobile] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   const button=async selector=>{const l=p.locator(selector);if(mobile){await l.tap({force:true});}else await l.click({force:true});};
   const action=async a=>button(a.type==='axis'?'[data-b2c-axis="'+a.axis+'"][data-index="'+a.index+'"][data-dir="'+a.dir+'"]':a.type==='roll'?'[data-b2c-roll="'+a.dir+'"]':'[data-b2c-tile="'+a.index+'"]');
   for(const key of listFixtures().filter(k=>!process.env.CASE_FILTER||k.startsWith(process.env.CASE_FILTER))){
    const f=getFixture(key),[v,a]=key.split(':'),id=v.split('-')[0];await p.evaluate(([id,v,a])=>mount(id,v,a),[id,v,a]);
    assert.ok(await p.locator('.b2c-progress').textContent());assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const minSize=await p.locator('.b2c-board button').evaluateAll(bs=>Math.min(...bs.map(b=>b.getBoundingClientRect().width)));assert.ok(minSize>=27,key+' touch width '+minSize);
    const initial=await p.evaluate(()=>state());assert.equal(initial.status,'active');assert.equal(initial.moves,0);
    await button('[data-action=pause]');assert.equal(await p.evaluate(()=>state().paused),true);await button('[data-action=pause]');assert.equal(await p.evaluate(()=>state().paused),false);
    if(f.mode==='axis'&&f.lockedRows.length){await action({type:'axis',axis:'r',index:f.lockedRows[0],dir:1});assert.match(await p.locator('.b2c-status').textContent(),/鎖/);assert.equal(await p.evaluate(()=>state().moves),0);}
    if(f.mode==='slide'){await action({type:'tile',index:initial.board.indexOf('_')});assert.match(await p.locator('.b2c-status').textContent(),/空位/);assert.equal(await p.evaluate(()=>state().moves),0);if(initial.board.includes('#')){await action({type:'tile',index:initial.board.indexOf('#')});assert.match(await p.locator('.b2c-status').textContent(),/固定/);}}
    if(f.mode==='die'){
      await action({type:'tile',index:f.start});assert.match(await p.locator('.b2c-status').textContent(),/請點/);assert.equal(await p.evaluate(()=>state().moves),0);
      if(viewport==='desktop'){for(const a of diceSearch(key,{target:'wrongGoal'}).actions)await action(a);assert.equal(await p.evaluate(()=>state().status),'active');assert.match(await p.locator('.b2c-status').textContent(),/已到終點/);await button('[data-action=reset]');
       if(Object.keys(f.gates).length){for(const a of diceSearch(key,{target:'gateReject'}).actions)await action(a);assert.match(await p.locator('.b2c-status').textContent(),/翻後底面/);await button('[data-action=reset]');}}
    }
    const witness=witnessFor(key);await action(witness[0]);assert.equal(await p.evaluate(()=>state().moves),1,key+' first move');assert.equal(await p.evaluate(()=>state().error),false);await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.png'),fullPage:true});
    for(const a of witness.slice(1)){if(await p.evaluate(()=>state().status)==='complete')break;await action(a);}
    assert.equal(await p.evaluate(()=>state().result?.success),true,key+' win');assert.equal(await p.evaluate(()=>results.length),1);assert.match(await p.locator('.b2c-status').textContent(),/成功/);
    await button('[data-action=reset]');assert.equal(await p.evaluate(()=>state().moves),0);assert.equal(await p.evaluate(()=>state().result),null);assert.equal(await p.evaluate(()=>state().rejected),0);
    cases.push({viewport,key,success:true,diagnostics:true,retry:true,pause:true,minimumButtonWidth:minSize,actions:witness.length,touch:mobile});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b2c').count(),0);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:await browser.version(),cases,errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
