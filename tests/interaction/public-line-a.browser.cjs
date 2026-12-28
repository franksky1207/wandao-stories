// Final deployment smoke: one meaningful normal user action sequence per A-line new core.
// Run only after Pages release source is known: SOURCE_SHA=<sha> PUBLIC_BASE=https://.../test/ node ...
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const base=process.env.PUBLIC_BASE,expected=process.env.SOURCE_SHA,out=process.env.OUT_DIR||'/tmp/wandao-public-line-a';
if(!base||!expected||!/^https?:/.test(base))throw Error('Specify PUBLIC_BASE and SOURCE_SHA');
const btn=(type,id,delta)=>'[data-action="'+type+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')+(delta!==undefined?'[data-delta="'+delta+'"]':'');
const ix=i=>'[data-index="'+i+'"]',d=x=>'[data-dir="'+x+'"]';
const plans=[
 ['C02-1:06',[d('up')]],['C12-1:20',['[data-vehicle="T"]',d('right')]],
 ['C06-1:34',[btn('start'),ix(0),ix(6)]],['C10-1:34',[ix(0)]],['C13-1:07',[ix(7)]],
 ['C04-1:37',['button[data-edge=AB]']],['C11-1:14',['[data-pair=A]',ix(1)]],
 ['C53-1:31',[btn('trade','A')]],['C62-1:30',[btn('toggle','L'),btn('toggle','B'),btn('submit')]],
 ['C07-1:01',[btn('start'),{wait:850},btn('rotate'),btn('right'),btn('right'),btn('right'),btn('right'),btn('drop')]],
 ['C43-1:04',[btn('speed','1.5'),btn('jump'),{waitFor:{selector:'.b5b-status',text:'已站穩'}}]],
 ['C69-1:33',['[data-point="2,0"]',btn('direction','down'),{waitFor:{selector:'.b5b-status',text:'成功'}}]],
 ['C28-1:21',[btn('slot','A'),btn('slot','T')]],
 ['C30-1:04',[btn('adjust','top',.5)]],['C39-1:08',[btn('adjust','top',.5),btn('adjust','bottom',.5)]],
 ['C29-1:12',[btn('cell','0,2'),btn('cell','1,2')]],
 ['C33-1:06',[btn('shape','file'),btn('move','right')]],['C68-1:04',[btn('probe'),btn('move','0,1'),btn('probe')]]
];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
async function snap(page){
 const v=await page.evaluate(()=>{const s=window.WandaoDevelopmentCenter.getInteraction(),m=document.querySelector('.iw-game-mount'),f=document.querySelector('.iw-game-frame');
  const game=s.game||{};delete game.elapsedMs;
  return {identity:[s.gameId,s.versionId,s.academyId],text:m.innerText,guide:f.querySelector('.iw-player-guide')?.innerText??'',result:f.getAttribute('data-result'),game,svg:[...m.querySelectorAll('svg')].map(x=>x.innerHTML).join(''),board:m.getBoundingClientRect().width,scrollWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth};});
 return {identity:v.identity,text:v.text,guide:v.guide,result:v.result,board:v.board,scrollWidth:v.scrollWidth,viewportWidth:v.viewportWidth,stateSHA:hash(JSON.stringify(v.game)),svgSHA:hash(v.svg)};
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--ignore-certificate-errors']});
 const errors=[],httpErrors=[],failed=[],unexpected=[],cases=[];let active='startup';
 try{
  const context=await browser.newContext({viewport:{width:1366,height:900},ignoreHTTPSErrors:true}),page=await context.newPage();
  page.on('pageerror',e=>errors.push({key:active,error:String(e)}));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))httpErrors.push({key:active,status:r.status(),url:r.url()});if(/\/tools\/interaction|witness\.mjs/i.test(r.url()))unexpected.push(r.url());});
  page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')failed.push({key:active,url:r.url(),error:r.failure()?.errorText});});
  const release=JSON.parse(execFileSync('curl',['-fsSL',new URL('release-info.json?check='+Date.now(),base).href],{encoding:'utf8'}));assert.equal(release.sourceCommit,expected,'Pages release not expected SHA');
  await page.goto(new URL('web/development-center/#interaction',base).href,{waitUntil:'domcontentloaded',timeout:30000});await page.locator('[data-kind=challenge]').click({timeout:30000});const liveRelease=await page.evaluate(async()=>{const r=await fetch('release-info.json?check='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('release-info '+r.status);return r.json();});assert.equal(liveRelease.sourceCommit,expected);
  for(const [key,actions]of plans){
   active=key;const [version,academy]=key.split(':'),id=version.split('-')[0],history=[];let before=null;
   try{
    await page.locator('.iw-picker [data-game="'+id+'"]').click({timeout:15000});
    await page.locator('.iw-picker [data-version="'+version+'"]').click();
    await page.locator('.iw-picker [data-academy="'+academy+'"]').click();
    const mount=page.locator('.iw-game-mount');await mount.waitFor();
    before=await snap(page);assert.deepEqual(before.identity,[id,version,academy]);assert.ok(before.guide.includes('')&&before.guide.length>0);assert.ok(before.scrollWidth<=before.viewportWidth+1);
    for(const a of actions){
     if(a.wait)await page.waitForTimeout(a.wait);
     else if(a.waitFor)await page.waitForFunction(({selector,text})=>document.querySelector(selector)?.textContent.includes(text),a.waitFor,{timeout:10000});
     else{const control=mount.locator(a).first();await control.scrollIntoViewIfNeeded();const label=await control.evaluate(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),disabled:e.disabled}));assert.equal(label.disabled!==true,true,key+' disabled '+a);await control.click({timeout:4000});history.push({selector:a,...label,afterText:await mount.innerText()});}
    }
    const after=await snap(page);assert.deepEqual(after.identity,[id,version,academy]);assert.notEqual(after.stateSHA,before.stateSHA,key+' no normal state change');assert.ok(after.text!==before.text||after.svgSHA!==before.svgSHA,key+' no visible state change');
    const shot=key.replace(':','-')+'.jpg';await page.locator('.iw-game-frame').screenshot({path:path.join(out,shot),type:'jpeg',quality:72,animations:'disabled'});
    cases.push({key,before,history,after,shot,normalInput:true});
   }catch(e){cases.push({key,error:String(e),before,history,after:await snap(page).catch(()=>null)});}
  }
  await page.locator('[data-nav=home]').click();await page.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction()===null);
  const finalRelease=await page.evaluate(async()=>{const r=await fetch('release-info.json?check='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('release-info '+r.status);return r.json();});
  assert.equal(finalRelease.sourceCommit,expected);
  const result={base,sourceCommit:release.sourceCommit,finalSource:finalRelease.sourceCommit,browser:browser.version(),viewport:[1366,900],cases,errors,httpErrors,failed,unexpected,disposed:true};
  fs.writeFileSync(path.join(out,'public-browser.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({sourceCommit:expected,pass:cases.filter(x=>!x.error).length,total:cases.length,errors,httpErrors,failed,unexpected,failures:cases.filter(x=>x.error).map(x=>({key:x.key,error:x.error}))}));
  if(errors.length||httpErrors.length||failed.length||unexpected.length||cases.some(x=>x.error))process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
