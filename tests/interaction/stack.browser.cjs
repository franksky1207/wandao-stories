// Actual existing development-center workbench (no stand-alone host).
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.env.STACK_BASE||'http://127.0.0.1:8771/web/development-center/',out=process.env.STACK_OUT||'/tmp/stack-1r-browser';
(async()=>{fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});let checks=[],errors=[],httpErrors=[];
 try{
 for(const [viewport,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
  const desktop=viewport==='desktop',ctx=await browser.newContext({viewport:{width,height},hasTouch:!desktop,isMobile:!desktop}),p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!r.url().endsWith('release-info.json'))httpErrors.push(r.url());});
  await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await p.locator('[data-kind=challenge]').click();
  const scope=p.locator('.ig-stack'),board=scope.locator('.stack-board'),st=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
  const ui=async (sel)=>{const loc=scope.locator(sel);if(desktop)await loc.click();else await loc.tap();};
  const pick=async a=>{await p.locator('[data-game=C44]').click();await p.locator('[data-version=C44-1]').click();await p.locator(`[data-academy="${a}"]`).click();await scope.waitFor();assert.equal((await st()).academyId,a);};
  const pos=async x=>{
   await board.scrollIntoViewIfNeeded();
   const r=await board.boundingBox(),scale=Math.min(r.width/700,r.height/420),coord={x:r.x+(r.width-700*scale)/2+(350+99*x)*scale,y:r.y+(r.height-420*scale)/2+150*scale};
   if(desktop){await p.mouse.move(coord.x-9,coord.y);await p.mouse.down();await p.mouse.move(coord.x,coord.y,{steps:3});await p.mouse.up();}
   else{
    const c=await ctx.newCDPSession(p);
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:coord.x-9,y:coord.y}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:coord.x,y:coord.y}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await c.detach();
   }
   assert.equal((await st()).game.previewX,x);
  };
  const buttonPos=async x=>{for(let i=0;i<30&&Math.abs((await st()).game.previewX-x)>1e-6;i++){const d=(await st()).game.previewX<x?1:-1;await ui(`[data-stack-act=move][data-dir="${d}"]`);}assert.equal((await st()).game.previewX,x);};
  const place=async(id,x,drag=true)=>{if((await st()).game.selected!==id)await ui(`[data-stack-act=select][data-id="${id}"]`);await(drag?pos(x):buttonPos(x));await ui('[data-stack-act=place]');};
  for(const [a,good,wrong] of [
   ['27',[['beam',.25],['collar',1],['gem',1.5]],[['beam',-.25],['collar',-1.25],['gem',-2]]],
   ['23',[['pier',0],['lintel',-.25],['roof',-.25]],[['pier',-.75],['lintel',-1],['roof',-1]]]
  ]){
   await pick(a);
   assert.equal(await scope.locator('[data-stack-act=finish]').count(),0);
   const dimensions=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,board:document.querySelector('.stack-board').getBoundingClientRect().width,clipped:[...document.querySelectorAll('.ig-stack button')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.textContent)}));assert.ok(dimensions.scroll<=width&&dimensions.board>200);
   await scope.screenshot({path:path.join(out,`${viewport}-${a}-initial.png`),animations:'disabled'});
   for(const [id,x] of wrong)await place(id,x,true);
   let game=(await st()).game;assert.equal(game.result.success,false);assert.equal(game.checks[0].stable,false);assert.equal(game.checks[2].stable,true);assert.equal(await p.locator('.iw-frame').getAttribute('data-result'),'failure');
   await board.screenshot({path:path.join(out,`${viewport}-${a}-tilt.png`),animations:'disabled'});
   await ui('[data-stack-act=reset]');assert.equal((await st()).game.stack.length,0);assert.equal(await p.locator('.iw-frame').getAttribute('data-result'),null);
   // Use actual drag plus direct buttons, including retrieval and repeat.
   await place(...good[0],true);await ui('[data-stack-act=retrieve]');assert.equal((await st()).game.stack.length,0);
   await place(...good[0],false);await place(...good[1],true);await place(...good[2],false);
   game=(await st()).game;assert.equal(game.result.success,true);assert.ok(game.checks.every(q=>q.stable));assert.equal(await p.locator('.iw-frame').getAttribute('data-result'),'success');
   await scope.screenshot({path:path.join(out,`${viewport}-${a}-success.png`),animations:'disabled'});
   checks.push({viewport,academy:a,dimensions,drag:desktop?'mouse actual':'CDP touch actual',buttons:true,substackFalse:true,reset:true,retrieve:true,objectiveTrue:true});
  }
  await p.locator('[data-kind=narrative]').click();assert.equal(await scope.count(),0);
  await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
 console.log(JSON.stringify({scope:'real entry, three Chromium viewports; simulated touch, not physical phone/Safari',browser:browser.version(),checks,errors,httpErrors},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
