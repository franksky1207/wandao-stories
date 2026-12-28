const assert=require('node:assert/strict'), fs=require('node:fs'), {chromium}=require('playwright');
const arg=n=>process.argv.find(x=>x.startsWith('--'+n+'='))?.split('=').slice(1).join('=');
const base=arg('base')||'http://127.0.0.1:8765/web/development-center/';
const expected=arg('sha'),out=arg('out')||'/tmp/public-smoke.json';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true}); const errors=[],http=[],results=[],ops=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()])});
 const state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const choose=(attr,value)=>page.locator('.iw-picker [data-'+attr+'='+JSON.stringify(value)+']').click({timeout:10000});
 try{
  await page.goto(base+'#interaction');await page.locator('[data-action=start]').waitFor({timeout:60000});
  const release=await page.evaluate(()=>window.WandaoDevelopmentCenter.getRelease());if(expected)assert.equal(release.sourceCommit,expected);
  const allPairs=(await state()).implemented.versionPairs;const first=Number(arg("start")||0);const pairs=allPairs.slice(first,arg("limit")?first+Number(arg("limit")):undefined);
  const quiz=(await state()).implemented.quizAcademies;
  if(arg("skip-common")!=="true")for(const a of quiz){await choose('academy',a);await page.locator('[data-action=start]').click();await page.locator('[data-action=answer-0]').click();assert((await state()).session.review);}
  await page.locator('[data-kind=challenge]').click();
  let lastGame=null,lastVersion=null;
  const normalized=s=>JSON.stringify(s,(key,value)=>['elapsedMs','sessionId','remainingMs','time','elapsed','stepTime','frame','clock','now','lastTick','wallClock'].includes(key)?undefined:value);
  for(const key of pairs){
   const [version,academy]=key.split(':'), id=version.split('-')[0];
   if(id!==lastGame){if((await state()).gameId!==id)await choose('game',id);lastGame=id;lastVersion=null;}
   if(lastVersion!==version){if((await state()).versionId!==version)await choose('version',version);lastVersion=version;}
   if((await state()).academyId!==academy)await choose('academy',academy);
   const s=await state();assert.equal(s.gameId,id);assert.equal(s.versionId,version);assert.equal(s.academyId,academy);assert(s.game);assert(await page.locator('.iw-guide-goal').isVisible());assert(await page.locator('.iw-guide-controls').isVisible());
   results.push({key,reachable:true,gameStatus:s.game.status,goal:await page.locator('.iw-guide-goal').innerText(),controls:await page.locator('.iw-guide-controls').innerText(),success:await page.locator('.iw-guide-success').innerText(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});
   if(results.length%20===0){console.log(`已達 ${results.length}/${pairs.length}`);fs.writeFileSync(out+'.partial',JSON.stringify({pairs:results,coreOperations:ops,errors,http},null,2));}
   if(arg("reach-only")!=="true"&&!ops.some(o=>o.id===id)){
    // Only ordinary visible in-game controls. No direct mutation and no injected success.
    const mount=page.locator('.iw-game-mount'); const candidates=mount.locator('button:not([disabled]), [role=button]:not([aria-disabled=true]), input[type=range]');
    let action=null;
    for(let i=0;i<Math.min(await candidates.count(),30);i++){
     const b=candidates.nth(i);if(!(await b.isVisible()))continue;
     const label=(await b.getAttribute('aria-label')||await b.innerText().catch(()=>'' )||await b.getAttribute('data-action')||'').trim();
     if(/重試|重置|重新|暫停|恢復|復原|離開|返回|說明|教學|規則|提示|音量|reset|retry|pause|resume/i.test(label))continue;
     const before=await state();try {await b.click({timeout:2500});}catch{continue;}
     const after=await state();if(before?.game&&after?.game&&normalized(before.game)!==normalized(after.game)){action={label,mode:'actual control',stateChanged:true};break;}
     // Selection-only control may change local UI rather than authoritative state. Do not count.
    }
    ops.push({id,key,action});
   }
  }
  if(arg("skip-common")!=="true"){await page.locator('[data-kind=narrative]').click();await page.locator('[data-action=next]').click();assert.equal((await state()).session.index,1);}
  if(arg('skip-other')!=='true')for(const [route,sel] of [['effects','#effect-workshop button'],['audio','#bgm-library button'],['battle','#live-battle-workshop button'],['art','#school-gallery .gallery-card'],['contest','#contest-workshop canvas']]){await page.locator('[data-nav='+route+']').click();await page.locator(sel).first().waitFor({timeout:60000});}
  await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction()===null,{timeout:30000});
  const result={ok:errors.length===0&&http.length===0&&results.every(x=>!x.overflow),release,pairs:results,coreOperations:ops,unresolvedOperations:ops.filter(x=>!x.action),quiz,errors,http};
  fs.writeFileSync(out,JSON.stringify(result,null,2));console.log({total:results.length,ops:ops.filter(x=>x.action).length,unresolved:result.unresolvedOperations,errors,http});
  assert(result.ok);
  if(fs.existsSync(out+'.partial'))fs.unlinkSync(out+'.partial');
 }catch(e){fs.writeFileSync(out+'.partial',JSON.stringify({pairs:results,coreOperations:ops,errors,http,failure:String(e)},null,2));throw e;}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
