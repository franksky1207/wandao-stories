// Public build only: observe real user-facing route and execute a new legal
// isolated crafting transaction. No clock injection, artificial player state,
// guaranteed outcome, or formal namespace.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.CD_FINAL_PUBLIC_URL,expected=process.env.CD_FINAL_SOURCE,out=process.env.CD_FINAL_PUBLIC_EVIDENCE||'/tmp/cd-final-public';
if(!base||!expected)throw Error('public URL and exact source SHA required');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage();
 const result={source:expected,browser:browser.version(),checks:[],errors:[],http:[]};
 p.on('pageerror',e=>result.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico/.test(r.url()))result.http.push([r.status(),r.url()]);});
 const save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));
 const shot=async(name)=>p.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:83});
 try{
  await p.goto(base+'#role?scenario=role',{waitUntil:'domcontentloaded'});
  const role=p.locator('[data-immersive-role]');await role.waitFor({timeout:90000});
  const release=await p.evaluate(async()=>await(await fetch('release-info.json',{cache:'no-store'})).json());
  assert.equal(release.sourceCommit,expected);assert.equal(release.immersive.routes.length,11);assert.equal(release.immersive.formalEntryPublished,false);
  await role.locator('[data-role-tab=skills]').click();assert.equal(await role.locator('[data-ability-id]').count(),80);
  const skill=role.locator('[data-ability-id="01A"]');
  await skill.locator(':scope>summary').click();await skill.locator('[data-ability-rank="4"]').click();
  const desc=skill.locator('[data-ability-presentation="01A"]');assert.match(await desc.innerText(),/275%/);
  const icon=skill.locator(':scope>summary img');await icon.scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('[data-ability-id="01A"]>summary img')?.naturalWidth===256);
  assert.match(await icon.getAttribute('src'),new RegExp(expected));
  await desc.locator('[data-ability-detail]>summary').click();assert.match(await desc.innerText(),/247\.5%/);
  await shot('skill-IV');result.checks.push('公開技能 I 持有／IV 預覽，實際圖示正確解碼、詳細效果');
  // Production icons used to be omitted from the public icon index.
  const prod=role.locator('[data-ability-id="05N"]');await prod.locator(':scope>summary').click();
  await prod.locator('[data-ability-rank="3"]').click();assert.match(await prod.locator('[data-ability-presentation="05N"]').innerText(),/80 份/);
  await prod.locator(':scope>summary img').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('[data-ability-id="05N"]>summary img')?.naturalWidth===256);
  result.checks.push('生產技能圖示及 III 階產量');
  await role.locator('[data-role-tab=items]').click();const item=role.locator('[data-ability-id="01D"]');
  await item.locator(':scope>summary').click();assert.match(await item.locator('[data-ability-presentation="01D"]').innerText(),/36%/);
  await shot('item');result.checks.push('公開特殊道具收合／碎片獨立於完整效果');
  await role.locator('[data-role-tab=gear]').click();const guide=role.locator('[data-affix-guide]');
  await guide.locator(':scope>summary').click();await guide.locator('[data-eq-key=affix-guide-id]').selectOption('typ');
  assert.match(await guide.locator('[data-ability-presentation=typ]').innerText(),/不加成召喚、持續或道具附加傷害/);
  await shot('affix');result.checks.push('19詞綴的直擊說明與裝備基準');
  await p.goto(base+'#role?scenario=workshop',{waitUntil:'domcontentloaded'});
  await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:90000});
  const read=()=>p.evaluate(async()=>{const db=(await indexedDB.databases()).filter(x=>x.name.startsWith('wandao.player.cdv.test.v1.session.')&&!x.name.endsWith('00000000-0000-4000-8000-000000000001'));if(db.length!==1)throw Error('unexpected DBs '+JSON.stringify(db));const {peekPlayerRepository}=await import(new URL('./src/player-state/repository.mjs',new URL('../../',location.href)));return (await peekPlayerRepository(db[0].name)).state});
  let before=await read();assert.equal(before.skills['20N'],1);assert.deepEqual(before.gear.inventory,{});
  await p.locator('[data-exploration-action=equipment-workshop]').click();
  const pane=p.locator('.imm-dialog[data-panel=equipment-workshop]');await pane.locator('[data-eq-action=craft]').click();
  for(let i=0;i<80;i++){const s=await read();if(Object.keys(s.gear.inventory).length===1)break;await p.waitForTimeout(125)}
  const after=await read();assert.equal(Object.keys(after.gear.inventory).length,1);assert(after.resources.岩芯鋼<=before.resources.岩芯鋼-399);await shot('craft');
  result.checks.push('公開工坊隔離起點實際製作扣除材料');
  const dbnames=await p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(!dbnames.some(x=>x==='wandao.player.formal.v1'));
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.http,[]);result.ok=true;
 }catch(e){result.error=e.stack;await shot('failure').catch(()=>{});throw e}finally{save();await context.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
