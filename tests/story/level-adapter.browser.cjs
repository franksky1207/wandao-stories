// Mount compatibility and real keyboard/pointer-independent answer/board operations.
// Start a local HTTP server at repo root and pass BASE if not the default.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8721/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',
  headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const errors=[],http=[],mountErrors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);});
  await page.goto(base+'README.md');
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/web/development-center/interaction-workshop.css"><main id="fixture"></main>');
  await page.evaluate(async()=>{
   window.adapter=await import('/src/story/level-adapter.mjs');window.registry=await import('/src/interaction/registry.mjs');
   window.results=[];window.retries=[];
   window.attach=level=>{window.current?.dispose();window.results=[];window.retries=[];
    window.current=window.adapter.mountLevel({container:document.querySelector('#fixture'),level,assetURL:p=>'/'+p,
     onRetry:r=>window.retries.push(r),onResult:r=>window.results.push(r)});};
  });
  // All registered pairs actually mount through the adapter, with no unsolicited
  // result/retry callbacks or leftover DOM. This is compatibility, not a replay
  // of the prior 310-game success suite.
  const mount=await page.evaluate(()=>{
   const errs=[];let count=0;
   for(const g of registry.games)for(const v of g.versions)for(const t of v.themes){
    try{
     attach({kind:'challenge',versionId:v.id,academyId:t.academyId});
     if(!current.getState().state||!document.querySelector('.iw-guide-goal')||results.length||retries.length)throw Error('invalid initial mount');
     current.dispose();
     if(document.querySelector('#fixture').children.length)throw Error('dispose left DOM');
     count++;
    }catch(e){errs.push({pair:v.id+':'+t.academyId,error:String(e)});window.current?.dispose();}
   }
   return {count,errs};
  });
  mountErrors.push(...mount.errs);assert.equal(mount.count,310);assert.deepEqual(mountErrors,[]);
  const state=()=>page.evaluate(()=>current.getState());
  const click=selector=>page.locator(selector).first().tap();
  const callbacks=()=>page.evaluate(()=>({results,retries}));
  await page.evaluate(()=>attach({kind:'quiz',academyId:'01'}));
  assert.equal(await page.evaluate(()=>current.retry()),false);
  await click('[data-action=start]');assert.equal(await page.evaluate(()=>current.retry()),false);
  // First real timer expiry; late clicks cannot win or double-settle.
  await page.waitForFunction(()=>current.getState().state.review?.timeout===true,{timeout:12000});
  assert.equal((await state()).state.answers.length,1);
  assert.equal(await page.locator('.iw-option:not([disabled])').count(),0);
  await click('[data-action=next]');
  const answer=async(good)=>{
   const s=(await state()).state;
   await click('[data-action=answer-'+((s.question.correctIndex+(good?0:1))%4)+']');
   const r=(await state()).state;
   assert.equal(r.review.correct,good);assert.equal(r.answers.length,s.index+1);
   await click('[data-action=next]');
  };
  for(let i=1;i<10;i++)await answer(false);
  assert.equal((await state()).terminal.success,false);assert.equal(await page.locator('.iw-distribution span').count(),10);
  assert.equal((await callbacks()).results.length,1);await click('[data-action=retry]');
  assert.equal((await callbacks()).retries.length,1);
  assert.equal((await state()).state.index,0);assert.equal((await state()).state.review,null);
  for(let i=0;i<10;i++)await answer(i<6);
  assert.equal((await state()).terminal.success,true);assert.equal((await state()).terminal.correct,6);
  assert.equal((await callbacks()).results.length,2);assert.equal(await page.evaluate(()=>current.retry()),false);
  assert.equal(await page.locator('.iw-distribution span').count(),10);
  await page.evaluate(()=>attach({kind:'challenge',academyId:'01',versionId:'C63-1'}));
  await click('[data-amount="2"]');
  while(!(await state()).terminal)await click('[data-amount="1"]');
  assert.equal((await state()).terminal.success,false);assert.equal((await callbacks()).results.length,1);
  await click('.b4bb [data-action="reset"]');
  assert.equal((await callbacks()).retries.length,1);assert.equal((await state()).state.piles[0],7);
  await click('[data-amount="1"]');await click('[data-amount="2"]');await click('[data-amount="2"]');
  assert.equal((await state()).terminal.success,true);assert.equal((await callbacks()).results.length,2);
  assert.equal(await page.locator('.iw-game-mount').evaluate(el=>el.inert),true);
  assert.equal(await page.evaluate(()=>current.retry()),false);
  await page.evaluate(()=>current.dispose());assert.equal(await page.locator('#fixture>*').count(),0);
  // The asset HTTP checks are relevant to the actually played examples; mount
  // compatibility intentionally did not await every representative's assets.
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  console.log(JSON.stringify({mountPairs:mount.count,mountErrors,quiz:['timeout','10 wrong','free redraw','6/10 success'],challenge:'C63 actual loss/reset/win',errors,http}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
