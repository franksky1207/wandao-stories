const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.env.STEALTH_BASE||'http://127.0.0.1:8781/web/development-center/';
const out=process.env.STEALTH_OUT||'/tmp/stealth-1r-browser';
const paths={'23':[[2,2],[2,3],[3,3],[3,4],[4,4],[5,4],[5,3],[5,2]],'35':[[2,4],null,null,[3,4],[3,3],[4,3],[5,3],[5,4],[6,4],[6,3],[6,2],[6,1]]};
(async()=>{fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const checks=[],errors=[],httpErrors=[];
try{for(const [viewport,width,height]of[['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:viewport!=='desktop',isMobile:viewport!=='desktop'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!r.url().endsWith('release-info.json'))httpErrors.push(r.url());});
 await page.goto(base+'#interaction');await page.locator('[data-kind=challenge]').waitFor({timeout:30000});await page.locator('[data-kind=challenge]').click();
 const scope=page.locator('.ig-stealth'),ui=async(sel)=>{const loc=scope.locator(sel);if(viewport==='desktop')await loc.click();else await loc.tap();};
 const step=p=>ui(p?'[data-pos="'+p.join(',')+'"]':'[data-act=wait]');
 const get=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction().game);
 for(const a of ['23','35']){
  await page.locator('[data-game=C66]').click();await page.locator('[data-version=C66-1]').click();await page.locator('[data-academy="'+a+'"]').click();await scope.waitFor();
  const dims=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,board:document.querySelector('.st-board').getBoundingClientRect().width,smallestButton:Math.min(...[...document.querySelectorAll('.st-buttons button')].map(x=>x.getBoundingClientRect().height)),overflows:[...document.querySelectorAll('.st-buttons button')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.textContent)}));assert.ok(dims.scroll<=width&&dims.board>160&&dims.smallestButton>=44,JSON.stringify(dims));
  await scope.screenshot({path:path.join(out,viewport+'-'+a+'-initial.png'),animations:'disabled'});
  const negative=a==='23'?[[2,2],[3,2]]:[[2,4],[3,4],null];
  for(const p of negative)await step(p);assert.equal((await get()).result.reason,'exposed');assert.equal(await scope.getAttribute('data-result'),'failure');assert.equal(await page.locator('.iw-frame').getAttribute('data-result'),'failure');
  await ui('[data-act=reset]');assert.equal(await page.locator('.iw-frame').getAttribute('data-result'),null);assert.equal((await get()).turn,0);
  for(const p of paths[a])await step(p);assert.equal((await get()).result.success,true);assert.equal(await scope.getAttribute('data-result'),'success');assert.equal(await page.locator('.iw-frame').getAttribute('data-result'),'success');
  await scope.screenshot({path:path.join(out,viewport+'-'+a+'-success.png'),animations:'disabled'});
  checks.push({viewport,academy:a,realInput:viewport==='desktop'?'mouse':'touch emulation',dims,exposureFailed:true,reset:true,legalWin:true});
 }
 await page.locator('[data-kind=narrative]').click();assert.equal(await scope.count(),0);await context.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);console.log(JSON.stringify({browser:browser.version(),checks,errors,httpErrors,scope:'real workshop; desktop + emulated touch portrait / landscape, not physical device or Safari'},null,2));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
