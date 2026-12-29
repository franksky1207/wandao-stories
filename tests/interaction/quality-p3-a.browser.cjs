/** P3 Q024/Q026 actual workshop operations, explicit multi-solutions and same difficulty reset. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const out=process.env.OUT_DIR||'/tmp/p3a-evidence',base=process.env.BASE||'http://127.0.0.1:8793/web/development-center/';
const recipes=[['slice','boil','drain','sauce'],['tender','steam','drain','sauce'],['tender','steam','sauce','reduce'],['tender','marinade','steam','reduce']];
(async()=>{
 fs.mkdirSync(out,{recursive:true});const cases=[],errors=[],browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {for(const [view,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').click();
  const press=async s=>{const q=p.locator(s).first();await (touch?q.tap({timeout:10000}):q.click({timeout:10000}));};
  const state=async()=> (await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game;
  const pick=async(v,a)=>{await press('.iw-picker [data-game="'+v.slice(0,3)+'"]');await press('.iw-picker [data-version="'+v+'"]');await press('.iw-picker [data-academy="'+a+'"]');await p.waitForFunction(([v,a])=>{const z=window.WandaoDevelopmentCenter.getInteraction();return z.versionId===v&&z.academyId===a;},[v,a]);};
  const shot=async(root,tag)=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));const name=view+'-'+tag+'.jpg';await p.locator(root).screenshot({path:path.join(out,name),type:'jpeg',quality:65,animations:'disabled'});return name;};
  await pick('C28-3','36');const process=async id=>press('.b6a [data-action=process][data-id="'+id+'"]');const reset=async()=>press('.b6a [data-action=reset]');const submit=async()=>press('.b6a [data-action=submit]');
  await process('steam');const refused=await state();assert.equal(refused.last.accepted,false);assert.equal(refused.resources.heat,2);
  for(const recipe of (view==='desktop'?recipes:view==='portrait'?[recipes[3]]:[recipes[0]])){await reset();for(const id of recipe){await process(id);assert.equal((await state()).last.accepted,true);}await submit();const s=await state();assert.ok(s.result.success&&s.midSeen);cases.push({view,theme:'C28-3:36',recipe,success:true,resources:s.resources,screenshot:await shot('.b6a','recipe-'+recipe.join('-'))});}
  await reset();for(const id of ['tender','marinade','steam','drain'])await process(id);await submit();let s=await state();assert.equal(s.result.success,false);assert.equal(s.resources.sauce,0);assert.equal(s.state.flavor,false);cases.push({view,theme:'C28-3:36',recipe:['tender','marinade','steam','drain'],success:false,actualReason:s.result.reason,screenshot:await shot('.b6a','recipe-fail')});
  for(const [a,targets] of [['27',view==='desktop'?[[3.5,6.5],[4,6]]:[[4,6]]],['04',[[6.5,3.5]]]]){
   await pick('C30-1',a);const geoReset=async()=>press('.b7a [data-action=reset]'),geoSubmit=async()=>press('.b7a [data-action=submit]');
   await geoSubmit();s=await state();assert.equal(s.result.success,false);cases.push({view,theme:'C30-1:'+a,startFailure:true,actualReason:s.result.reason});
   for(const [t,b] of targets){await geoReset();s=await state();while(s.top!==t||s.bottom!==b){if(s.top!==t)await press('.b7a [data-id=top][data-delta="'+(s.top<t?.5:-.5)+'"]');s=await state();if(s.bottom!==b)await press('.b7a [data-id=bottom][data-delta="'+(s.bottom<b?.5:-.5)+'"]');s=await state();}
   assert.equal(await p.locator('[data-aperture-corner][data-fits=false]').count(),0);await geoSubmit();s=await state();assert.equal(s.result.success,true);cases.push({view,theme:'C30-1:'+a,solution:[s.top,s.bottom],success:true,screenshot:await shot('.b7a','geometry-'+a+'-'+t+'-'+b)});}
  }
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({browser:browser.version(),cases,errors},null,2));console.log('OK',view);await context.close();
 }assert.deepEqual(errors,[]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
