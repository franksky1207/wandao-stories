/** Real Chromium production mount self-check; M11 only in Node test driver. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b4ab-browser';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#131e29;color:#fff;font:16px system-ui;padding:10px;margin:0}main{max-width:680px;margin:auto}.guide{padding:8px;margin-bottom:8px;border:1px solid #698598;border-radius:8px}.guide p{margin:4px 0}button{font:inherit}</style><main></main><script type=module>
import {games} from '/src/interaction/challenge/batch4a-b.mjs';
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
 const [{fixture,fixtureKeys,makePrototype,othelloLegal,connectLegal},{witnessFor,referenceScores}]=await Promise.all([import('../../src/interaction/challenge/batch4a-b.mjs'),import('../../tools/interaction/batch4a-b-witness.mjs')]);
 const cases=[],errors=[],url='http://127.0.0.1:'+server.address().port+'/';
 const representatives=['C09-1:20','C09-2:25','C15-1:17','C15-2:26','C15-3:22'];
 const witnesses=new Map(fixtureKeys.map(k=>[k,witnessFor(k)]));
 function fromFirst(key,first){
  const p=makePrototype(key),o=key.startsWith('C09'),a=[o?{type:'place',i:first}:{type:'drop',col:first}];let s=p.reduce(p.initial(),a[0]);
  for(let count=0;count<64&&s.status==='active';count++){const scores=referenceScores(key,s.board,s.player);let action;if(o&&!scores.length)action={type:'pass'};else{const best=scores.find(x=>x.score===Math.max(...scores.map(y=>y.score)));action=o?{type:'place',i:best.action}:{type:'drop',col:best.action};}a.push(action);s=p.reduce(s,action);}
  return {s,a};
 }
 const ctx=await browser.newContext({viewport:{width:1366,height:900},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
 try{
  for(const [name,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   if(process.env.VIEWPORTS&&!process.env.VIEWPORTS.split(',').includes(name))continue;
   await p.setViewportSize({width,height});await p.goto(url);await p.waitForFunction(()=>typeof mount==='function');
   const click=async l=>touch?l.tap():l.click(),cell=i=>p.locator('[data-cell="'+i+'"]'),col=i=>p.locator('[data-col="'+i+'"]'),button=a=>p.locator('[data-action="'+a+'"]');
   const act=async a=>{if(a.type==='place')await click(cell(a.i));else if(a.type==='drop')await click(col(a.col));else await click(button('pass'));};
   const mount=async key=>{const [v,a]=key.split(':'),id=v.split('-')[0];await p.evaluate(([id,v,a])=>window.mount(id,v,a),[id,v,a]);await p.locator('.b4ab').waitFor();};
   const state=()=>p.evaluate(()=>window.state());
   for(const key of fixtureKeys.filter(k=>process.env.FIXTURES?process.env.FIXTURES.split(',').includes(k):name==='desktop'||representatives.includes(k))){
    const f=fixture(key),o=key.startsWith('C09'),w=witnesses.get(key);
    await mount(key);const host=p.locator('.b4ab');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const box=await p.locator('.b4ab .board').boundingBox();assert(box.width<=width&&box.width>220);
    const init=await state();assert.equal(init.moves,0);let denied=false;
    if(o){
     await click(cell(f.start.findIndex(v=>v!=='.')));assert.match(await p.locator('.b4ab .feedback').textContent(),/已經有棋子/);assert.equal((await state()).moves,0);
     await click(button('pass'));assert.match(await p.locator('.b4ab .feedback').textContent(),/不能略過/);assert.deepEqual((await state()).board,init.board);denied=true;
     assert.equal(await p.locator('.b4ab .board .legal').count(),othelloLegal(init.board,init.player).length);
    }else{
     const full=Array.from({length:7},(_,i)=>i).find(i=>!connectLegal(init.board).includes(i));
     if(full!==undefined){await click(col(full));assert.match(await p.locator('.b4ab .feedback').textContent(),/已經填滿/);assert.equal((await state()).moves,0);denied=true;}
    }
    if(name==='desktop'||representatives.includes(key))await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'.png')});
    for(const a of w.actions)await act(a);
    const final=await state();assert.equal(final.result.success,true);assert.equal(await p.evaluate(()=>results.length),1);assert.match(await p.locator('.b4ab .feedback').textContent(),/成功/);assert.deepEqual(final.board,w.final.board);
    if(!o)assert((await p.locator('.b4ab .board .win').count())>=4);
    if(name==='desktop')await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'-success.png')});
    await click(button('reset'));assert.equal((await state()).moves,0);assert.deepEqual((await state()).board,init.board);
    cases.push({viewport:name,key,legalWin:true,moves:final.moves,boardPixels:Math.round(box.width),denied,touch,sameBoardRetry:true,opponentActualTurns:w.opponentChecks.length});
   }
   if(name==='desktop'&&!process.env.SKIP_FAILURE){
    for(const [key,first,kind] of [['C09-2:01',7,'loss'],['C09-1:20',3,'draw'],['C15-1:17',0,'loss'],['C15-2:17',1,'draw']]){
     const fail=fromFirst(key,first);await mount(key);for(const a of fail.a)await act(a);const final=await state();assert.equal(final.result.success,false);assert.equal(final.result.draw,kind==='draw');assert.deepEqual(final.board,fail.s.board);
     await p.locator('.b4ab').screenshot({path:path.join(out,key.replace(':','-')+'-real-'+kind+'.png')});await click(button('reset'));assert.equal((await state()).moves,0);cases.push({viewport:name,key,actualTerminal:kind,moves:final.moves,sameBoardRetry:true});
    }
    await mount('C09-1:20');for(const i of [3,7,24])await act({type:'place',i});assert.equal(othelloLegal((await state()).board,(await state()).player).length,0);
    await p.locator('.b4ab').screenshot({path:path.join(out,'C09-actual-player-pass.png')});await act({type:'pass'});const passed=await state();assert(passed.history.some(e=>e.type==='pass'&&e.side===passed.player));
    cases.push({viewport:name,key:'C09-1:20',actualPlayerPass:true});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b4ab').count(),0);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({cases,browser:await browser.version(),errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(err=>{console.error(err);process.exitCode=1;});
