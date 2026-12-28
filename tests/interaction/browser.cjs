// Targeted real-browser acceptance. No production progression, full battles or formal questions.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const arg=n=>process.argv.find(x=>x.startsWith('--'+n+'='))?.split('=').slice(1).join('=');
const base=arg('base')||'http://127.0.0.1:8765/web/development-center/';
const out=arg('out')||'/tmp/interaction-browser';
const publicMode=arg('public')==='true';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_SINGLE==='1'?['--no-zygote','--single-process']:[])],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 const page=await browser.newPage(),checks=[],errors=[],failed=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))failed.push([r.status(),r.url()])});
 const check=(name,ok,detail)=>{checks.push({name,ok:!!ok,detail});assert.ok(ok,name+' '+JSON.stringify(detail??''))};
 const state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const tab=k=>page.locator('[data-kind="'+k+'"]').click();
 const click=a=>page.locator('[data-action="'+a+'"]').click();
 const screenshot=async n=>{await page.locator('#interaction-workshop img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));await page.waitForTimeout(150);return page.screenshot({path:path.join(out,n+'.png'),animations:'disabled'});};
 try{
  for(const [name,w,h] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
   await page.setViewportSize({width:w,height:h});
   await page.goto(base+'#interaction');await page.reload();
   await page.locator('[data-action=start]').waitFor({timeout:30000});
   check(name+' roster',(await state()).rosterCount===71&&(await state()).versionCount===158);
   await click('start');
   let s=(await state()).session;check(name+' quiz init',s.questions.length===10&&new Set(s.questions.map(q=>q.id)).size===10&&s.remainingMs>8000);
   await page.waitForFunction(()=>document.querySelector('.iw-quiz-thumb')?.naturalWidth>0);
   const geometry=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,options:[...document.querySelectorAll('.iw-option')].map(e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom}})}));
   check(name+' all options visible/no overflow',geometry.scrollWidth<=w&&geometry.options.length===4&&geometry.options.every(b=>b.x>=0&&b.x+b.w<=w+1&&b.y>=0&&b.bottom<=h+1),geometry);
   check(name+' correct option arrangement',name==='portrait'?geometry.options.every(b=>b.x===geometry.options[0].x):geometry.options[0].y===geometry.options[1].y,geometry.options);
   await screenshot(name+'-quiz');
   if(name==='desktop'){
    // One actual wall-clock expiry, then 6 correct and remaining wrong answers.
    await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction()?.session?.review?.timeout,{},{timeout:13000});
    s=(await state()).session;check('Q true 10-second timeout',s.answers[0].timeout&&s.remainingMs===0);
    await click('next');let seen=new Set([s.question.id]);
    for(let i=1;i<10;i++){
     s=(await state()).session;seen.add(s.question.id);await click('answer-'+(i<=6?s.question.correctIndex:(s.question.correctIndex+1)%4));
     let r=(await state()).session;check('Q review '+i,r.index===i&&r.review&&r.answers.length===i+1&&r.status==='active');
     await click('next');
    }
    s=(await state()).session;check('Q all 10 exactly 6 true pass',s.status==='complete'&&s.result.correct===6&&s.result.success&&seen.size===10);
    await screenshot(name+'-quiz-result');
    await click('retry');check('Q free new draw',(await state()).session.answers.length===0);
   }
   check(name+' three types only',await page.locator('.iw-tab').count()===3&&await page.locator('[data-kind=participation]').count()===0);
   await tab('challenge');await page.locator('.iw-picker [data-game=C14]').click();
   await page.locator('.iw-picker [data-version=C14-2]').click();
   await page.locator('.iw-picker [data-academy="24"]').click();
   let initial=(await state()).game;
   check(name+' initial challenge not success',initial.status==='active'&&await page.locator('.iw-frame').getAttribute('data-result')===null);
   await page.locator('.ig-controls [data-action=pause]').click();
   check(name+' C pause',await page.locator('.ig-overlay').isVisible()&&(await state()).game.paused);
   await page.locator('.ig-overlay [data-action=resume]').click();
   await page.locator('.ig-cell[data-index="1"]').click();
   check(name+' C partial move not success',(await state()).game.status==='active');
   await page.locator('.ig-controls [data-action=reset]').click();
   check(name+' C same board retry',JSON.stringify((await state()).game.cells)===JSON.stringify(initial.cells));
   for(const i of [1,5])await page.locator('.ig-cell[data-index="'+i+'"]').click();
   await screenshot(name+'-challenge');check(name+' C real success',(await state()).game.result.success&&await page.locator('.iw-frame').getAttribute('data-result')==='success');
   await tab('narrative');await page.waitForFunction(()=>document.querySelector('.iw-scene-bg')?.naturalWidth>0);
   check(name+' N zero NPC',await page.locator('.iw-npc').count()===0);
   await click('next');check(name+' N one NPC',await page.locator('.iw-npc').count()===1);
   await click('next');await page.waitForFunction(()=>[...document.querySelectorAll('.iw-npc')].every(x=>x.naturalWidth>0));check(name+' N two NPC speakers',await page.locator('.iw-npc').count()===2&&await page.locator('.iw-npc.speaking').count()===1);
   const scene=await page.locator('.iw-scene').evaluate(e=>{const b=e.getBoundingClientRect();return {w:b.width,h:b.height}});
   check(name+' square scene',Math.abs(scene.w-scene.h)<1.5,scene);
   await screenshot(name+'-narrative');
   await click('next');check(name+' N completes one per click',(await state()).session.status==='complete');
   await page.locator('[aria-label="音樂音量"]').fill('51');await page.locator('[aria-label="音效音量"]').fill('22');check(name+' shared preferences',(await state()).preferences.music===51&&(await state()).preferences.sfx===22);
   await page.locator('.iw-mute input').check();check(name+' mute keeps values',(await state()).preferences.muted&&(await state()).preferences.sfx===22);
   await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');check(name+' dispose removes UI',await page.locator('#interaction-workshop .iw-frame').count()===0&&await state()===null);
   await page.locator('[data-nav=interaction]').click();await page.locator('[data-action=start]').waitFor();check(name+' prefs persist on reentry',(await state()).preferences.music===51&&(await state()).preferences.muted);
   await page.getByRole('button',{name:'恢復預設',exact:true}).click();check(name+' restore defaults',(await state()).preferences.music===70&&(await state()).preferences.sfx===35&&!(await state()).preferences.muted);
  }
  if(publicMode){
   for(const [route,sel] of [['effects','#effect-workshop button'],['audio','#bgm-library button'],['battle','#live-battle-workshop button'],['art','#school-gallery .gallery-card'],['contest','#contest-workshop canvas']]){
    await page.locator('[data-nav='+route+']').click();await page.locator(sel).first().waitFor({timeout:45000});check('existing route '+route,true);
   }
   await page.locator('[data-nav=interaction]').click();await page.locator('[data-action=start]').waitFor();
   check('public release SHA',/^[0-9a-f]{40}$/.test((await page.evaluate(()=>window.WandaoDevelopmentCenter.getRelease())).sourceCommit));
  }
  check('no runtime JS exceptions',errors.length===0,errors);
  check('no unexpected HTTP failures',failed.length===0,failed);
  console.log(JSON.stringify({ok:true,browser:await browser.version(),base,scope:'Desktop/phone-size Chromium; no true phone/Safari. No full battle.',checks},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
