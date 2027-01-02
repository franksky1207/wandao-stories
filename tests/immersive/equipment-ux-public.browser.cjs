// Published test-center smoke. Genuine UI operations, read-only IDB inspection.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EQUIPMENT_PUBLIC_URL,source=process.env.EQUIPMENT_PUBLIC_SOURCE,dir=process.env.EQUIPMENT_PUBLIC_EVIDENCE||'/tmp/equipment-ux-public';
if(!base||!source)throw Error('published URL and source required');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 const report={source,browser:browser.version(),results:[]};
 try{
 for(const [width,height] of [[1280,900],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
  const p=await ctx.newPage(),r={width,height,checks:[],errors:[],http:[]};report.results.push(r);
  p.on('pageerror',e=>r.errors.push(e.message));p.on('response',x=>{if(x.status()>=400&&!/favicon.ico/.test(x.url()))r.http.push([x.status(),x.url()]);});
  const shot=async name=>p.screenshot({path:path.join(dir,width+'-'+name+'.jpg'),type:'jpeg',quality:85});
  const read=()=>p.evaluate(async()=>{const db=(await indexedDB.databases()).filter(x=>x.name.startsWith('wandao.player.cdv.test.v1.session.')&&!x.name.endsWith('00000000-0000-4000-8000-000000000001'));if(db.length!==1)return null;const {peekPlayerRepository}=await import(new URL('./src/player-state/repository.mjs',new URL('../../',location.href)));return (await peekPlayerRepository(db[0].name))?.state;});
  const wait=async(fn,name,ms=90000)=>{const start=Date.now();while(Date.now()-start<ms){try{if(await fn())return}catch{}await p.waitForTimeout(175)}throw Error(name+' '+(await p.locator('body').innerText()).slice(0,1000));};
  try{
   await p.goto(base+'#role?scenario=workshop',{waitUntil:'domcontentloaded'});
   await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:120000});
   const release=await p.evaluate(async()=>await(await fetch('release-info.json',{cache:'no-store'})).json());assert.equal(release.sourceCommit,source);assert.equal(release.immersive.routes.length,11);assert.equal(release.immersive.formalEntryPublished,false);
   if(width<500){
    await p.locator('[data-test-tools]').click();
    await p.getByLabel('工坊試玩配置').selectOption('advanced');
    await p.locator('[data-test-apply]').click();
    await wait(async()=> (await read())?.skills?.['20N']===4,'advanced start');
    await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:120000});
   }
   let s=await read();assert.equal(Object.keys(s.gear.inventory).length,0);assert.equal(s.skills['20N'],width<500?4:1);
   await p.locator('[data-exploration-action=equipment-workshop]').click();
   const pane=p.locator('.imm-dialog[data-panel=equipment-workshop]'),act=k=>pane.locator('[data-eq-action="'+k+'"]'),button=name=>pane.getByRole('button',{name,exact:true});
   if(width<500)await pane.locator('[data-eq-key=craft-tier]').selectOption('4');
   const before=await read();await act('craft').click();
   if(width<500){await wait(async()=> (await read())?.gear.pending?.kind==='craft','dual craft');await shot('dual-craft');const pending=(await read()).gear.pending,selected=pending.candidates[1].id;await button('取得裝備 2').click();await wait(async()=>!!(await read())?.gear.inventory[selected],'selection');s=await read();assert(!s.gear.inventory[pending.candidates[0].id]);assert(s.gear.inventory[selected].newUnread);r.checks.push('dual craft exact selected ID; unselected absent');}
   else await wait(async()=>Object.keys((await read())?.gear.inventory??{}).length===1,'single craft');
   const after=await read(),id=Object.keys(after.gear.inventory)[0];assert(after.gear.inventory[id].newUnread);assert.equal(after.gear.equipped.weapon,null);assert(after.resources.岩芯鋼<before.resources.岩芯鋼);await button('立即穿戴').waitFor();await shot('craft-result');r.checks.push('actual result with new unread and no automatic equip');
   await button('立即穿戴').click();await wait(async()=> (await read())?.gear.equipped.weapon===id,'wear exact ID');
   await button('洗煉此裝備').click();await act('wash').click();await wait(async()=> (await read())?.gear.pending?.kind==='wash','wash choice');
   await shot('wash-comparison');assert.equal((await read()).gear.pending.candidates.length,width<500?3:2);
   await button('保留原裝備').click();await wait(async()=> !(await read())?.gear.pending,'wash settled');
   assert((await read()).gear.inventory[id].newUnread);r.checks.push('immediate equip/wash exact ID; original kept, unread preserved');
   await pane.locator('[data-eq-mode=inventory]').click();const card=pane.locator('[data-equipment-id="'+id+'"]');await card.locator(':scope>summary').waitFor();assert.match(await card.locator(':scope>summary').innerText(),/New/);await shot('new-label');await card.locator(':scope>summary').click();await wait(async()=> (await read())?.gear.inventory[id].newUnread===false,'view read');assert(!/New/.test(await card.locator(':scope>summary').innerText()));await shot('equipment-view');
   assert(!await p.evaluate(async()=> (await indexedDB.databases()).some(x=>x.name==='wandao.player.formal.v1')));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);r.checks.push('New clears only on inventory open; isolation and no horizontal overflow');
   assert.deepEqual(r.errors,[]);assert.deepEqual(r.http,[]);r.ok=true;
  }catch(error){r.failure=error.stack;await shot('failure').catch(()=>{});throw error}finally{await ctx.close();fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(report,null,2));}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
