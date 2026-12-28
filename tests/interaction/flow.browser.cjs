// Playwright through the existing development-center entry, not a private host demo.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.env.FLOW_BASE||'http://127.0.0.1:8769/web/development-center/';
const out=process.env.FLOW_OUT||'/tmp/flow-1r-browser';
(async()=>{fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
let checks=[],errors=[],httpErrors=[];
try{
 for(const [viewport,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:viewport!=='desktop',isMobile:viewport!=='desktop'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!r.url().endsWith('release-info.json'))httpErrors.push(r.url());});
  await page.goto(base+'#interaction');await page.locator('[data-kind=challenge]').waitFor({timeout:30000});
  await page.locator('[data-kind=challenge]').click();
  const scope=page.locator('.ig-flow'),state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
  const ui=async (sel)=>{const l=scope.locator(sel);if(viewport==='desktop')await l.click();else await l.tap();};
  const select=i=>ui(`[data-act=select][data-source="${i}"]`),step=()=>ui('[data-act=step]'),move=d=>ui(`[data-act=move][data-dir="${d}"]`),config=j=>ui(`[data-act=config][data-index="${j}"]`),turn=d=>ui(`[data-act=turn][data-dir="${d}"]`),pull=(side,d)=>ui(`[data-act=pull][data-side="${side}"][data-delta="${d}"]`),edge=(i,d)=>ui(`[data-act=edge][data-edge="${i}"][data-delta="${d}"]`),lock=()=>ui('[data-act=lock]');
  const pick=async (id,v,a)=>{await page.locator(`[data-game=${id}]`).click();await page.locator(`[data-version=${v}]`).click();await page.locator(`[data-academy="${a}"]`).click();await scope.waitFor();assert.equal((await state()).academyId,a);};
  const cases=[
   ['C37','C37-1','21',async()=>{await step();await step();await select(0);await move(0);await select(1);await move(0);await step();await select(0);await move(1);await select(1);await move(1);await step();await step();},async()=>{await step();await step();await step();},true],
   ['C37','C37-2','22',async()=>{await step();await select(0);await config(1);await select(1);await config(1);await step();await select(0);await config(2);await select(1);await config(2);await step();},async()=>{await step();await step();await step();await step();await step();await step();},true],
   ['C37','C37-2','07',async()=>{await step();await step();await select(0);await config(6);await turn(3);await select(1);await config(4);await turn(3);await step();await step();},async()=>{await select(0);await turn(0);await select(1);await turn(2);await step();await step();await step();await step();},true],
   ['C38','C38-1','35',async()=>{await pull('left',1);await pull('right',1);await pull('left',1);await pull('right',1);await pull('right',-1);await lock();},async()=>{await lock();},false],
   ['C38','C38-2','23',async()=>{await edge(0,1);await edge(1,-1);await edge(2,-1);await edge(1,-1);},async()=>{await edge(0,1);await edge(0,1);},false],
   ['C38','C38-2','09',async()=>{await edge(1,1);await edge(0,-1);await edge(2,1);await edge(1,1);},async()=>{await edge(2,1);},false]
  ];
  for(const [id,v,a,win,lose,terminal] of cases){
   await pick(id,v,a);assert.equal(await scope.locator('[data-act=finish]').count(),0);
   const dim=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,board:document.querySelector('.ig-flow-board').getBoundingClientRect().width,clipped:[...document.querySelectorAll('.ig-flow button')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.textContent)}));
   assert.ok(dim.scroll<=width&&dim.board>160, JSON.stringify(dim));
   await lose();
   assert.equal(await scope.getAttribute('data-result'),terminal?'failure':'active',a+' wrong plan');
   assert.equal(await page.locator('.iw-frame').getAttribute('data-result'),terminal?'failure':null);
   await ui('[data-act=reset]');assert.equal(await scope.getAttribute('data-result'),'active');assert.equal(await page.locator('.iw-frame').getAttribute('data-result'),null);
   await scope.locator('.ig-flow-board').screenshot({path:path.join(out,`${viewport}-${a}-initial.png`),animations:'disabled'});
   if(a==='21'){await scope.screenshot({path:path.join(out,`${viewport}-workbench.png`),animations:'disabled'});}
   await win();
   assert.equal(await scope.getAttribute('data-result'),'success',a+' win');
   assert.equal(await page.locator('.iw-frame').getAttribute('data-result'),'success');
   await scope.locator('.ig-flow-board').screenshot({path:path.join(out,`${viewport}-${a}-win.png`),animations:'disabled'});
   checks.push({viewport,academy:a,game:id,version:v,realInput:viewport==='desktop'?'mouse':'touch emulation',dimensions:dim,wrongPlan:terminal?'terminal failure':'remain active',win:true,reset:true});
  }
  await page.locator('[data-kind=narrative]').click();assert.equal(await scope.count(),0);
  await context.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
 console.log(JSON.stringify({browser:browser.version(),checks,errors,httpErrors,scope:'Chromium real workbench with three viewports; touch emulation, no Safari/physical phone'},null,2));
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
