const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'http://127.0.0.1:8765/web/development-center/',out=process.argv[3]||'/tmp/spatial-1r-browser';
(async()=>{fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const reports=[],errors=[],http=[],quick=process.env.SPATIAL_VISUAL_ONLY==='1';
try{for(const [layout,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('release-info.json')&&!r.url().endsWith('favicon.ico'))http.push([r.status(),r.url()]);});
 await p.goto(base+'#interaction');const pick=sel=>p.locator(sel);const click=async sel=>{const b=pick(sel);if(touch)await b.tap();else await b.click();};
 await pick('[data-kind=challenge]').waitFor({timeout:45000});await click('[data-kind=challenge]');
 const state=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const a=(act,val,panel)=>'.ig-spatial [data-action="'+act+'"]'+(val!==undefined?'[data-value="'+val+'"]':'')+(panel!==undefined?'[data-panel="'+panel+'"]':'');
 const operate=async(act,val,panel)=>{await click(a(act,val,panel));if(act==='fold')await p.waitForFunction(()=>!window.WandaoDevelopmentCenter.getInteraction().game.animationActive);};
 const check=async(v,aid)=>{
  const id=v.split('-')[0];await click('.iw-picker [data-game='+id+']');await click('.iw-picker [data-version='+v+']');await click('.iw-picker [data-academy="'+aid+'"]');await pick('.ig-spatial .igs-stage svg').waitFor();
  assert.equal((await state()).gameId,id);assert.equal((await state()).game.completed,false);assert.equal(await pick('.iw-frame').getAttribute('data-result'),null);
  const dim=await p.evaluate(()=>({w:innerWidth,s:document.documentElement.scrollWidth,stage:document.querySelector('.igs-stage').getBoundingClientRect().width}));assert.ok(dim.s<=dim.w&&dim.stage>100,JSON.stringify(dim));
  if(id==='C42'){await operate('zoomPlan');assert.ok(await pick('.igs-stage svg[aria-label="放大俯視幾何"]').count());await operate('zoomPlan');assert.equal(await pick('.iw-frame').getAttribute('data-result'),null);}
  if(id==='C40'){
   await operate('snapshot',0);await operate('snapshot',1);assert.equal(await pick('.iw-frame').getAttribute('data-result'),'failure');await operate('reset');
   if(aid==='02'||aid==='20'){const dir=aid==='02'?1:-1;await operate('snapshot',0);for(let i=0;i<4;i++)await operate('move',dir);await operate('frame','wide');await operate('snapshot',1);}
   else if(aid==='11'){await operate('move',-1);await operate('snapshot',0);await operate('move',1);await operate('move',1);await operate('maskStation',1);await operate('mask');await operate('snapshot',1);}
   else{await operate('snapshot',0);await operate('move',1);await operate('move',1);await operate('snapshot',1);}
  }else if(v==='C42-1'){await operate('pack','right');assert.equal(await pick('.iw-frame').getAttribute('data-result'),null);for(let i=1;i<(aid==='02'?3:4);i++)await operate('fold',90,i);await operate('pack','right');}
  else{await operate('pack','deep');assert.equal(await pick('.iw-frame').getAttribute('data-result'),null);await operate('fold',180,1);assert.ok((await state()).game.blocked);await operate('fold',90,1);await operate('fold',90,2);await operate('pack','deep');await operate('select',1);await operate('attachment');await operate('fold',-180,2);await operate('fold',180,1);await operate('pack','thin');}
  assert.equal(await pick('.iw-frame').getAttribute('data-result'),'success',JSON.stringify((await state()).game));assert.equal((await state()).game.completed,true);
  await pick('.ig-spatial').screenshot({path:path.join(out,layout+'-'+v+'-'+aid+'.png'),animations:'disabled'});
  await operate('reset');assert.equal(await pick('.iw-frame').getAttribute('data-result'),null);reports.push({layout,v,aid,...dim,success:true,reset:true});
 };
 // All 8 original layouts/subjects on desktop; each mode on both mobile viewports.
 for(const [v,aids] of quick?[['C42-1',['02']],['C42-2',['33']]]:[['C40-1',['02','20']],['C40-2',['11','40']],['C42-1',['02','25']],['C42-2',['33','40']]])for(const aid of layout==='desktop'?aids:aids.slice(0,1))await check(v,aid);
 await click('[data-kind=narrative]');assert.equal(await pick('.ig-spatial').count(),0);
 await ctx.close();
}}finally{await browser.close();}
assert.deepEqual(errors,[]);assert.deepEqual(http,[]);console.log(JSON.stringify({reports,errors,http},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
