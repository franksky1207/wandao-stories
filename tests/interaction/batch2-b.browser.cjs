/** Real browser/production mount self-check; offline witnesses replayed solely by the test driver. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b2b-browser';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#131e29;color:#fff;font:16px system-ui;padding:10px;margin:0}main{max-width:680px;margin:auto}.guide{padding:8px;margin-bottom:8px;border:1px solid #698598;border-radius:8px}.guide p{margin:4px 0}button{font:inherit}</style><main></main><script type=module>
import {games} from '/src/interaction/challenge/batch2-b.mjs';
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
 const [{fixture,fixtureKeys,compressedBoard},{findWitness}]=await Promise.all([import('../../src/interaction/challenge/batch2-b.mjs'),import('../../tools/interaction/batch2-b-witness.mjs')]);
 const witnesses=new Map(fixtureKeys.map(key=>[key,findWitness(key)])),cases=[],errors=[];
 const url='http://127.0.0.1:'+server.address().port+'/';
 try{
  const ctx=await browser.newContext({viewport:{width:1366,height:900},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
  for(const [name,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   if(process.env.VIEWPORTS&&!process.env.VIEWPORTS.split(',').includes(name))continue;
   await p.setViewportSize({width,height});await p.goto(url);await p.waitForFunction(()=>typeof mount==='function');
   const click=async l=>touch?l.tap():l.click();
   for(const key of fixtureKeys.filter(k=>!process.env.FIXTURES||process.env.FIXTURES.split(',').includes(k))){
    const [v,a]=key.split(':'),id=v.split('-')[0],f=fixture(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,v,a]);const host=p.locator('.b2b');
    const state=()=>p.evaluate(()=>window.state());await host.waitFor();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const box=await p.locator('.b2b-board').boundingBox();assert(box.width<=width);assert(box.width>160);
    const init=await state();assert.equal(init.moves,0);
    if(id==='C16'){
     await click(p.locator('[data-cell="'+f.blocks[0]+'"]'));assert.match(await p.locator('.b2b-feedback').textContent(),/請點選/);assert.equal((await state()).moves,0);
    }else{
     // The preview visibly lists the true upcoming supply. No answer paths appear.
     assert.match(await p.locator('.b2b-supply .next').textContent(),new RegExp('^'+f.supply[0]+'$'));
     if(key==='C21-1:21'){await click(p.locator('[data-dir=left]'));assert.equal((await state()).moves,0);assert.equal((await state()).nextIndex,0);assert.match(await p.locator('.b2b-feedback').textContent(),/不會補新盒/);}
    }
    if(name==='desktop'||['C16-2:27','C16-3:39','C21-2:40','C21-1:21'].includes(key)){
     await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'.png')});
    }
    for(const action of witnesses.get(key).actions){
     if(action.type==='select')await click(p.locator('[data-cell="'+action.cell+'"]'));
     else await click(p.locator('[data-dir="'+action.dir+'"]'));
    }
    const final=await state();assert.equal(final.result.success,true);assert.equal(await p.evaluate(()=>results.length),1);assert.match(await p.locator('.b2b-feedback').textContent(),/成功/);
    assert.equal(final.moves,witnesses.get(key).moves);
    if(name==='desktop')await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'-success.png')});
    await click(p.locator('[data-action=reset]'));assert.equal((await state()).moves,0);assert.equal(await p.evaluate(()=>resets),1);
    if(id==='C16')assert.deepEqual((await state()).positions,init.positions);else assert.deepEqual((await state()).board,init.board);
    const first=witnesses.get(key).actions[0];if(first.type==='select')await click(p.locator('[data-cell="'+first.cell+'"]'));
    const move=witnesses.get(key).actions.find(a=>a.type==='move');await p.locator('[data-dir="'+move.dir+'"]').focus();
    if(!touch){await p.keyboard.press('Arrow'+move.dir[0].toUpperCase()+move.dir.slice(1));}
    else await click(p.locator('[data-dir="'+move.dir+'"]'));
    assert.equal((await state()).moves,1);
    cases.push({viewport:name,key,legalWin:true,moves:final.moves,boardPixels:Math.round(box.width),rejectedObstacle:id==='C16',sameBoardRetry:true,touch,results:1});
   }
   if(name==='desktop'&&!process.env.SKIP_FAILURE){
    await p.evaluate(()=>mount('C21','C21-1','36'));
    const fail=["right","up","left","right","up","left","right","up","up","left","up","up","up","left","up","up","left","down","up","up","right","left","left","right","down","down","left","right","left","left","down"];
    for(const dir of fail)await p.locator('[data-dir="'+dir+'"]').click();
    assert.equal(await p.evaluate(()=>state().result.success),false);assert.match(await p.locator('.b2b-feedback').textContent(),/16格都滿/);
    await p.locator('.b2b').screenshot({path:path.join(out,'C21-1-36-real-failure.png')});
    await p.locator('[data-action=reset]').click();assert.equal(await p.evaluate(()=>state().moves),0);
    cases.push({viewport:name,key:'C21-1:36',actualTerminalFailure:true,sameBoardRetry:true});
   }
   if(name==='desktop'&&process.env.CHECK_EXHAUSTION){
    await p.evaluate(()=>mount('C21','C21-2','25'));
    const seq=["right","right","down","down","down","right","right","up","left","left","right","left","right","right","down","up","left","up","up","right","down","up","up","left","left","down","up","right","up","down","down","up","down","right"];
    for(const dir of seq.slice(0,32))await p.locator('[data-dir="'+dir+'"]').click();
    const before=await p.evaluate(()=>state());assert.equal(before.nextIndex,32);assert.equal(before.moves,32);
    const sum=before.board.reduce((a,b)=>a+b,0);
    for(const dir of seq.slice(32))await p.locator('[data-dir="'+dir+'"]').click();
    const after=await p.evaluate(()=>state());assert.equal(after.moves,34);assert.equal(after.nextIndex,32);assert.equal(after.spawn,-1);assert.equal(after.board.reduce((a,b)=>a+b,0),sum);assert.match(await p.locator('.b2b-feedback').textContent(),/供應已用完/);
    await p.locator('.b2b').screenshot({path:path.join(out,'C21-2-25-exhausted.png')});
    cases.push({viewport:name,key:'C21-2:25',actualFiniteSupplyExhaustion:true,moves:34,consumed:32,postExhaustionConservedMass:true});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b2b').count(),0);
  }
  await ctx.close();
  assert.deepEqual(errors,[]);console.log(JSON.stringify({cases,browser:await browser.version(),errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(err=>{console.error(err);process.exitCode=1;});
