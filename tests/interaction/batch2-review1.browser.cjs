/** Stage E, independent reviewer: actual integrated workbench, normal UI actions only.
 * Stage D blind records are separate; witness modules imported solely into test process here.
 */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b2-review1-tech',base=process.env.BASE||'http://127.0.0.1:8778/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch2-a.mjs'),Aw=await import('../../tools/interaction/batch2-a-witness.mjs');
 const B=await import('../../src/interaction/challenge/batch2-b.mjs'),Bw=await import('../../tools/interaction/batch2-b-witness.mjs');
 const all=[...A.listFixtures(),...B.fixtureKeys],witnesses=new Map(all.map(key=>[key,key.startsWith('C02')||key.startsWith('C12')?Aw.witnessFor(key):Bw.findWitness(key).actions]));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let cases=[],errors=[],http=[],targeted=[];
 try{
  for(const [viewport,w,h,touch,subset] of [
   ['desktop',1366,900,false,all],
   ['portrait',390,844,true,['C02-2:30','C12-2:33','C16-2:27','C21-2:40']],
   ['landscape',844,390,true,['C02-1:06','C12-1:32','C16-3:39','C21-1:36']]
  ].filter(x=>!process.env.VIEWPORTS||process.env.VIEWPORTS.split(',').includes(x[0]))){
   const selectedSubset=subset.filter(key=>!process.env.ONLY||process.env.ONLY.split(',').some(k=>key.startsWith(k)));
   if(!selectedSubset.length)continue;
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()])});
   const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000});
   await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
   const state=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
   const s=async()=>(await state()).game;
   const go=async key=>{let [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();};
   const dir=d=>p.locator('.iw-game-mount [data-dir="'+d+'"]'),reset=()=>click(p.locator('.iw-game-mount [data-action=reset]'));
   const frame=p.locator('.iw-frame');
   for(const key of selectedSubset){
    await go(key);const isA=key.startsWith('C02')||key.startsWith('C12'),kind=key.slice(0,3),fixture=isA?A.getFixture(key):B.fixture(key),host=p.locator(isA?'.b2a':'.b2b'),feedback=p.locator(isA?'.b2a-feedback':'.b2b-feedback');
    const before=await s();assert.equal(before.moves,0,key);assert.equal(await frame.getAttribute('data-result'),null,key);
    assert.equal(await p.locator('.iw-guide-goal').isVisible(),true,key);assert.equal(await p.locator('.iw-guide-controls').isVisible(),true,key);assert.equal(await p.locator('.iw-guide-success').isVisible(),true,key);assert.equal(await p.locator('.iw-guide-hint summary').isVisible(),true,key);
    const box=await p.locator(isA?'.b2a-board':'.b2b-board').boundingBox();assert.ok(box.width>=160,key+' board width '+box.width);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' overflow');
    const dims=await p.locator('.iw-game-mount [data-dir]').evaluateAll(es=>es.map(e=>{let r=e.getBoundingClientRect();return {w:r.width,h:r.height}}));
    let refusal=false,partial=false;
    if(kind==='C21'&&process.env.ONLY==='C21')assert.match(await p.locator('.b2b-note').textContent(),/32|剩/);
    if(kind==='C02'){
     if(key==='C02-2:30'){await click(dir('left'));assert.match(await feedback.textContent(),/不能通過.*泥地/);}
     else {await click(p.locator('.b2a-board [data-index="0"]'));assert.match(await feedback.textContent(),/一次只能走|相鄰格/);}
     assert.equal((await s()).moves,0);refusal=true;
    }else if(kind==='C12'){
     const t=fixture.vehicles.find(v=>v.type==='target');await click(p.locator('.b2a-vehicle[data-vehicle="'+t.id+'"]'));await click(dir(t.axis==='h'?'up':'left'));assert.match(await feedback.textContent(),/只能左右|只能上下/);assert.equal((await s()).moves,0);refusal=true;
    }else if(kind==='C16'){
     await click(p.locator('.b2b-board [data-cell="'+fixture.blocks[0]+'"]'));assert.match(await feedback.textContent(),/請點選/);assert.equal((await s()).moves,0);refusal=true;
     if(key==='C16-1:20'||key==='C16-3:39'){await click(dir(key==='C16-1:20'?'down':'up'));assert.match(await feedback.textContent(),/原地無法滑動/);assert.doesNotMatch(await feedback.textContent(),/另一個滑件/);}
     if(key.startsWith('C16-2'))assert.match(await p.locator('.iw-guide-success').textContent(),/A座、B座/);
    }else if(key==='C21-1:21'){
     await click(dir('left'));assert.equal((await s()).moves,0);assert.equal((await s()).nextIndex,0);assert.match(await feedback.textContent(),/不會補新盒/);refusal=true;
    }
    if(isA){await click(p.locator('.b2a [data-action=pause]'));assert.equal((await s()).paused,true);assert.ok(await dir('up').isDisabled());await click(p.locator('.b2a [data-action=resume]'));assert.equal((await s()).paused,false);}
    if(viewport!=='desktop'&&(key==='C16-2:27'||key==='C21-1:36')){await p.locator('.iw-game-mount').scrollIntoViewIfNeeded();await host.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-initial.jpg'),type:'jpeg',quality:67});}
    let moves=0,selected=null;
    for(const a of witnesses.get(key)){
     if(a.type==='select'){await click(p.locator('.b2b-board [data-cell="'+a.cell+'"]'));continue;}
     if(a.type==='slide'&&selected!==a.id){await click(p.locator('.b2a-vehicle[data-vehicle="'+a.id+'"]'));selected=a.id;}
     await click(dir(a.dir));moves++;
     const now=await s();assert.equal(now.moves,moves,key+' move '+moves+' : '+(now.last?.reason||now.feedback));
     if(kind==='C12'&&now.last?.reason.includes('尚未完整離場')){partial=true;assert.notEqual(await frame.getAttribute('data-result'),'success',key+' partial exit false success');}
    }
    const final=await s();assert.equal(final.status,'complete',key);assert.equal(final.result.success,true,key);assert.equal(await frame.getAttribute('data-result'),'success',key);assert.match(await feedback.textContent(),/成功/,key);
    if(kind==='C12')assert.ok(partial,key+' no partial exit verification');
    if(viewport==='desktop'||touch){await host.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'-win.jpg'),type:'jpeg',quality:65});}
    await reset();const retry=await s();assert.equal(retry.moves,0,key);assert.equal(retry.status,'active',key);assert.equal(await frame.getAttribute('data-result'),null,key);
    for(const fld of ['player','boxes','vehicles','positions','visited','board','nextIndex'])if(Object.hasOwn(before,fld))assert.deepEqual(retry[fld],before[fld],key+' retry '+fld);
    cases.push({key,viewport,touch,boardWidth:Math.round(box.width),minControls:Math.round(Math.min(...dims.map(q=>Math.min(q.w,q.h)))),successfulMoves:moves,legalWin:true,refusalChecked:refusal,partialExit:kind==='C12'?partial:null,sameDifficultyRetry:true});
   }
   if(viewport==='desktop'){
    // Actual terminal failure in C21 and preserved final board before same-difficulty retry.
    await go('C21-1:36');const fail=["right","up","left","right","up","left","right","up","up","left","up","up","up","left","up","up","left","down","up","up","right","left","left","right","down","down","left","right","left","left","down"];
    for(const d of fail)await click(dir(d));
    const final=await s();assert.equal(final.status,'complete');assert.equal(final.result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');assert.equal(final.board.filter(Boolean).length,16);assert.match(await p.locator('.b2b-feedback').textContent(),/16格都滿/);assert.ok(await dir('up').isDisabled());await p.locator('.b2b').screenshot({path:path.join(out,'C21-1-36-real-failure.jpg'),type:'jpeg',quality:70});await reset();assert.deepEqual((await s()).board,B.fixture('C21-1:36').initial);targeted.push({key:'C21-1:36',actualFailure:true,preservedFinalBoard:true,retry:true});
    if(!process.env.ONLY||process.env.ONLY==='C21'){
     // Finite supply must not loop. This is an offline driver path, never a player hint.
     await go('C21-2:25');const exhausted=['right','right','down','down','down','right','right','up','left','left','right','left','right','right','down','up','left','up','up','right','down','up','up','left','left','down','up','right','up','down','down','up'];
     for(const d of exhausted)await click(dir(d));
     const atLimit=await s();assert.equal(atLimit.nextIndex,32);assert.match(await p.locator('.b2b-note').textContent(),/用完|已用完|剩餘.*0/);
     for(const d of ['down','right'])await click(dir(d));
     const after=await s();assert.equal(after.nextIndex,32);assert.equal(after.spawn,-1);assert.equal(after.moves,atLimit.moves+2);assert.equal(after.board.reduce((a,b)=>a+b,0),atLimit.board.reduce((a,b)=>a+b,0));
     assert.match(await p.locator('.b2b-feedback').textContent(),/用完/);await p.locator('.b2b').screenshot({path:path.join(out,'C21-finite-exhausted.jpg'),type:'jpeg',quality:68});targeted.push({key:'C21-2:25',supplyExhausted:true,validMovesAfterExhaustion:2,massConserved:true});
    }
    if(process.env.ONLY!=='C21'){
     // Normal focus events invoke the documented shared lifecycle; automation simulates browser blur/focus, not a physical phone.
     await go('C16-1:20');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));assert.equal((await s()).paused,true);assert.ok(await dir('up').isDisabled());await p.evaluate(()=>window.dispatchEvent(new Event('focus')));assert.equal((await s()).paused,false);targeted.push({key:'C16-1:20',simulatedFocusLifecycle:true});
    }
   }
   // Workbench exit, lifecycle disposal. No artificial success injection.
   await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');
   assert.equal(await p.locator('.iw-game-mount').count(),0);assert.equal(await state(),null);targeted.push({viewport,dispose:true});
   await ctx.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  fs.writeFileSync(path.join(out,'technical.json'),JSON.stringify({ok:true,browser:browser.version(),cases,targeted,errors,http},null,2));
  console.log(JSON.stringify({ok:true,browser:browser.version(),rounds:cases.length,cases,targeted},null,2));
 }catch(e){
  fs.writeFileSync(path.join(out,'technical-partial.json'),JSON.stringify({ok:false,cases,targeted,errors,http,failure:String(e)},null,2));
  throw e;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
