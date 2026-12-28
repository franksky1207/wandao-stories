/** Real Chromium production mounts. All solutions are offline test-driver actions. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b4bb-browser';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#131e29;color:#fff;font:16px system-ui;padding:10px;margin:0}main{max-width:680px;margin:auto}.guide{padding:8px;margin-bottom:8px;border:1px solid #698598;border-radius:8px}.guide p{margin:4px 0}button{font:inherit}</style><main></main><script type=module>
import {games} from '/src/interaction/challenge/batch4b-b.mjs';
window.mount=(id,versionId,academyId)=>{
 window.mounted?.dispose();window.results=[];window.cues=[];window.resets=0;const g=games.find(g=>g.id===id);
 const theme=g.versions.find(v=>v.id===versionId).themes.find(t=>t.academyId===academyId);
 const main=document.querySelector('main');main.replaceChildren();const guide=document.createElement('div');guide.className='guide';
 for(const k of ['goal','controls','success']){const p=document.createElement('p');p.textContent=theme.playerGuide[k];guide.append(p);} main.append(guide);
 window.mounted=g.mount({container:main,versionId,academyId,playSound:c=>cues.push(c),onResult:r=>results.push(r),onReset:()=>resets++});
};window.state=()=>mounted.getState();
</script></html>`;
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(doc);}
  const p=path.resolve(base,'.'+new URL(req.url,'http://localhost').pathname);
  if(!p.startsWith(base+path.sep)){res.statusCode=403;return res.end();}
  if(p.endsWith('favicon.ico')){res.statusCode=204;return res.end();}
  try{res.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.statusCode=404;res.end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const [{fixture,fixtureKeys,makePrototype,legalFollow},{witnessFor}]=await Promise.all([import('../../src/interaction/challenge/batch4b-b.mjs'),import('../../tools/interaction/batch4b-b-witness.mjs')]);
 const cases=[],errors=[],url='http://127.0.0.1:'+server.address().port+'/';
 const representatives=['C55-1:37','C55-2:37','C56-1:12','C56-2:12','C63-1:37','C63-2:37'];
 const witnesses=new Map(fixtureKeys.map(k=>[k,witnessFor(k,true)]));
 function denialCard(key){
  const p=makePrototype(key),q=[{s:p.initial(),a:[]}];for(let i=0;i<q.length;i++){const {s,a}=q[i];if(s.status!=='active')continue;
   const legal=s.leader==='enemy'?legalFollow(s.own,s.lead):s.own,bad=s.own.find(x=>!legal.includes(x));if(bad)return {prefix:a,bad};
   for(const c of legal)q.push({s:p.reduce(s,{type:'card',card:c}),a:[...a,c]});
  }return null;
 }
 const ctx=await browser.newContext({viewport:{width:1366,height:900},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
 try{
  for(const [name,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   if(process.env.VIEWPORTS&&!process.env.VIEWPORTS.split(',').includes(name))continue;
   await p.setViewportSize({width,height});await p.goto(url);await p.waitForFunction(()=>typeof mount==='function');
   const click=async l=>touch?l.tap():l.click(),button=a=>p.locator('[data-action="'+a+'"]');
   const act=async a=>{if(a.type==='card')await click(p.locator('[data-card="'+a.card+'"]'));else if(a.type==='pit')await click(p.locator('[data-pit="'+a.i+'"]'));else if(a.type==='select')await click(p.locator('[data-pile="'+a.pile+'"]'));else await click(p.locator('[data-amount="'+a.amount+'"]'));};
   const mount=async key=>{const [v,a]=key.split(':'),id=v.split('-')[0];await p.evaluate(([id,v,a])=>window.mount(id,v,a),[id,v,a]);await p.locator('.b4bb').waitFor();};
   const state=()=>p.evaluate(()=>window.state());
   for(const key of fixtureKeys.filter(k=>process.env.FIXTURES?process.env.FIXTURES.split(',').includes(k):name==='desktop'||representatives.includes(k))){
    const f=fixture(key),id=key.slice(0,3),w=witnesses.get(key);await mount(key);const host=p.locator('.b4bb'),box=await p.locator('.b4bb .stage').boundingBox();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert(box.width<=width&&box.width>220);
    const init=await state();assert.equal(init.moves,0);let denied=false;
    if(id==='C55'){
     if(process.env.CHECK_GUIDE){const guide=await p.locator('.guide').textContent();assert.match(guide,/同色點數大者贏/);if(f.trump)assert.match(guide,/金色是王牌.*仍要優先跟色/);await p.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'-visible-guide.png'),fullPage:true});}
     const d=denialCard(key);
     if(d){for(const card of d.prefix)await act({type:'card',card});let before=await state();await act({type:'card',card:d.bad});assert.match(await p.locator('.b4bb .feedback').textContent(),/必須先跟/);const after=await state();assert.deepEqual(before.own,after.own);assert.equal(before.moves,after.moves);denied=true;await click(button('reset'));}
    }else if(id==='C56'){
     await act({type:'pit',i:f.slot});assert.match(await p.locator('.b4bb .feedback').textContent(),/不能再次/);assert.equal((await state()).moves,0);denied=true;
     if(f.capture){await act({type:'pit',i:4});assert.match(await p.locator('.b4bb .feedback').textContent(),/對面坑/);assert.equal((await state()).moves,0);}
    }
    if(name==='desktop'||representatives.includes(key))await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'.png')});
    for(const a of w.actions)await act(a);
    const final=await state();assert.equal(final.result.success,true);assert.equal(await p.evaluate(()=>results.length),1);assert.match(await p.locator('.b4bb .feedback').textContent(),/成功/);
    if(id==='C55'){assert.deepEqual(final.tricks,w.final.tricks);assert.match(await p.locator('.b4bb .summary').textContent(),/全部已結算/);assert.doesNotMatch(await p.locator('.b4bb .summary').textContent(),/本墩.*先出/);}else if(id==='C56')assert.deepEqual(final.counts,w.final.counts);else {assert.deepEqual(final.history,w.final.history);assert.match(await p.locator('.b4bb .summary').textContent(),/已結束/);assert.doesNotMatch(await p.locator('.b4bb .summary').textContent(),/目前選擇|回合/);}
    if(name==='desktop')await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'-success.png')});
    await click(button('reset'));assert.equal((await state()).moves,0);
    assert.deepEqual(id==='C55'?(await state()).own:id==='C56'?(await state()).counts:(await state()).piles,id==='C55'?init.own:id==='C56'?init.counts:init.piles);
    cases.push({viewport:name,key,legalWin:true,moves:final.moves,stagePixels:Math.round(box.width),denied,touch,sameBoardRetry:true});
   }
   if(name==='desktop'&&!process.env.SKIP_FAILURE){
    for(const key of ['C55-1:37','C55-2:37','C56-1:12','C56-2:12','C63-1:37','C63-2:37']){
     const loss=witnessFor(key,false);await mount(key);for(const a of loss.actions)await act(a);const final=await state();assert.equal(final.result.success,false);assert.match(await p.locator('.b4bb .feedback').textContent(),/失敗/);
     await p.locator('.b4bb').screenshot({path:path.join(out,key.replace(':','-')+'-real-loss.png')});await click(button('reset'));assert.equal((await state()).moves,0);cases.push({viewport:name,key,actualTerminalFailure:true,moves:final.moves,sameBoardRetry:true});
    }
    await mount('C63-2:01');await act({type:'select',pile:0});await act({type:'take',amount:1});const before=await state();assert.equal(before.piles[0],0);await act({type:'select',pile:0});assert.match(await p.locator('.b4bb .feedback').textContent(),/沒有可拿/);assert.deepEqual((await state()).piles,before.piles);cases.push({viewport:name,key:'C63-2:01',actualEmptyPileRejection:true});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b4bb').count(),0);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({cases,browser:await browser.version(),errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(err=>{console.error(err);process.exitCode=1;});
