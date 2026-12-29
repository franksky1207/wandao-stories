/** Actual Chromium production mounts. Offline witnesses are only test-driver inputs. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b3b-browser';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>body{background:#131e29;color:#fff;font:16px system-ui;padding:10px;margin:0}main{max-width:680px;margin:auto}.guide{padding:8px;margin-bottom:8px;border:1px solid #698598;border-radius:8px}.guide p{margin:4px 0}button{font:inherit}</style><main></main><script type=module>
import {games} from '/src/interaction/challenge/batch3-b.mjs';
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
 const [{fixture,fixtureKeys,checkLinePlacement,checkCoverPlacement,legalSwaps,resolveSwap},{witnessFor}]=await Promise.all([import('../../src/interaction/challenge/batch3-b.mjs'),import('../../tools/interaction/batch3-b-witness.mjs')]);
 const cases=[],errors=[],url='http://127.0.0.1:'+server.address().port+'/';
 const representatives=['C03-1:07','C03-2:21','C24-1:05','C24-2:39','C26-1:33','C26-2:28'];
 const ctx=await browser.newContext({viewport:{width:1366,height:900},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
 try{
  for(const [name,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   if(process.env.VIEWPORTS&&!process.env.VIEWPORTS.split(',').includes(name))continue;
   await p.setViewportSize({width,height});await p.goto(url);await p.waitForFunction(()=>typeof mount==='function');
   const click=async l=>touch?l.tap():l.click();
   const cell=(i,zone=0)=>p.locator('[data-cell="'+i+'"][data-zone="'+zone+'"]');
   const button=a=>p.locator('[data-action="'+a+'"]');
   const act=async a=>{if(a.type==='select')await click(p.locator('[data-piece="'+a.p+'"]'));else if(a.type==='place'||a.type==='cell')await click(cell(a.i,a.zone??0));else await click(button(a.type));};
   for(const key of fixtureKeys.filter(k=>process.env.FIXTURES?process.env.FIXTURES.split(',').includes(k):name==='desktop'||representatives.includes(k))){
    const [v,a]=key.split(':'),id=v.split('-')[0],f=fixture(key);
    await p.evaluate(([id,v,a])=>mount(id,v,a),[id,v,a]);const host=p.locator('.b3b'),state=()=>p.evaluate(()=>window.state());
    await host.waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const boxes=await p.locator('.b3b-board').evaluateAll(nodes=>nodes.map(n=>({width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height})));assert(boxes.every(b=>b.width<=width&&b.width>=100));
    const init=await state();assert.equal(init.moves,0);
    if(id==='C03'){
     await click(cell(0));await click(cell(f.cols*f.rows-1));assert.match(await p.locator('.b3b-feedback').textContent(),/不相鄰/);assert.equal((await state()).moves,0);await click(cell(f.cols*f.rows-1));
     // Choose real nonmatch-adjacent pair.
     let bad=null;
     for(let i=0;i<f.initial.length&&!bad;i++)for(const j of [i+1,i+f.cols])if(j<f.initial.length&&Math.abs(Math.floor(i/f.cols)-Math.floor(j/f.cols))+Math.abs(i%f.cols-j%f.cols)===1&&!resolveSwap(f,f.initial,f.queues,i,j)){bad=[i,j];break;}
     if(bad){await click(cell(bad[0]));await click(cell(bad[1]));assert.match(await p.locator('.b3b-feedback').textContent(),/不消耗交換額/);assert.equal((await state()).moves,0);}
    }else if(id==='C24'){
     const bad=Array.from({length:init.board.length},(_,i)=>i).find(i=>!checkLinePlacement(f,init,0,i).ok);assert.notEqual(bad,undefined);
     await click(cell(bad));assert.match(await p.locator('.b3b-feedback').textContent(),/超出|壓到/);assert.equal((await state()).moves,0);
    }else{
     const bad=Array.from({length:f.regions[0].cols*f.regions[0].rows},(_,i)=>i).find(i=>!checkCoverPlacement(f,init,0,0,i).ok);assert.notEqual(bad,undefined);
     await click(cell(bad,0));assert.match(await p.locator('.b3b-feedback').textContent(),/超出|禁區|跨橋|重疊/);assert.equal((await state()).moves,0);
     for(let i=0;i<4;i++)await click(button('rotate'));assert.equal((await state()).turns[0],0);
     const actions=witnessFor(key);for(const a of actions.slice(0,2))await act(a);
     assert.notEqual((await state()).placements[0],null);await act({type:'select',p:0});await act({type:'take'});assert.equal((await state()).placements[0],null);await click(button('reset'));
    }
    if(id!=='C03'&&!touch){const first=witnessFor(key).find(a=>a.type==='place');await cell(first.i,first.zone??0).hover();assert(await p.locator('.b3b-cell.preview').count()>0);assert.equal((await state()).moves,0);}
    if(name==='desktop'||representatives.includes(key))await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'.png')});
    for(const action of witnessFor(key))await act(action);
    const final=await state();assert.equal(final.result.success,true);assert.equal(await p.evaluate(()=>results.length),1);assert.match(await p.locator('.b3b-feedback').textContent(),/成功/);
    if(name==='desktop'&&['C03-1:07','C03-2:21','C24-2:39','C26-1:33','C26-2:28'].includes(key))await host.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'-success.png')});
    if(id==='C03')assert((await p.locator('.b3b-round').count())>=1);
    await click(button('reset'));assert.equal((await state()).moves,0);
    if(id==='C26')assert.deepEqual((await state()).placements,init.placements);else assert.deepEqual((await state()).board,init.board);
    cases.push({viewport:name,key,legalWin:true,moves:final.moves,boards:boxes,actualRejected:true,touch,sameBoardRetry:true});
   }
   if(name==='desktop'&&!process.env.SKIP_FAILURE){
    await p.evaluate(()=>mount('C03','C03-2','21'));const f=fixture('C03-2:21');while((await p.evaluate(()=>window.state())).status==='active'){const s=await p.evaluate(()=>window.state());const wrong=legalSwaps(f,s.board).find(([i,j])=>!resolveSwap(f,s.board,s.queues,i,j).achieved);assert(wrong);await click(cell(wrong[0]));await click(cell(wrong[1]));}assert.equal(await p.evaluate(()=>state().result.success),false);assert.match(await p.locator('.b3b-feedback').textContent(),/交換額已用完|沒有相鄰交換/);await p.locator('.b3b').screenshot({path:path.join(out,'C03-real-failure.png')});await click(button('reset'));cases.push({viewport:name,key:'C03-2:21',actualTerminalFailure:true});
    await p.evaluate(()=>mount('C24','C24-2','04'));for(const a of witnessFor('C24-2:04').slice(0,4))await act(a);await act({type:'select',p:2});await act({type:'place',i:0});assert.equal(await p.evaluate(()=>state().result.success),false);assert.match(await p.locator('.b3b-feedback').textContent(),/指定清線條件/);await p.locator('.b3b').screenshot({path:path.join(out,'C24-real-failure.png')});await click(button('reset'));cases.push({viewport:name,key:'C24-2:04',actualTerminalFailure:true});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b3b').count(),0);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({cases,browser:await browser.version(),errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(err=>{console.error(err);process.exitCode=1;});
