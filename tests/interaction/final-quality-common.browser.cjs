/** Common selection, completion, reset, navigation; witness stays Node-side, ordinary clicks only. */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.env.TEST_BASE||'http://127.0.0.1:8765/web/development-center/';
(async()=>{
 const engine=process.env.BROWSER==='webkit'?'webkit':'chromium';
 const b=await (engine==='webkit'?webkit.launch():chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']}));
 const {witnessFor}=await import('../../tools/interaction/batch3-a-witness.mjs'),rows=[];
 try{for(const [w,h] of [[390,844],[375,667],[844,390],[1366,900]]){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').click();await p.locator('[data-game=C52]').click();await p.locator('[data-version=C52-2]').click();
  const selected=()=>p.evaluate(()=>{let s=window.WandaoDevelopmentCenter.getInteraction();return [s.gameId,s.versionId,s.academyId]});
  const before=await selected();assert.equal(await p.locator('.iw-round-status').innerText(),'遊玩中');
  await p.locator('[data-kind=quiz]').click();await p.locator('[data-kind=challenge]').click();assert.deepEqual(await selected(),before);
  const tag=await p.locator('.iw-game-frame .iw-tags').innerText();assert(tag.includes('C52'));
  await p.locator('.iw-game-back').click();const scroll=await p.evaluate(()=>{const selected=document.querySelector('.iw-choice[data-game=C52]'),list=selected.parentElement,b=selected.getBoundingClientRect(),l=list.getBoundingClientRect();return {focus:document.activeElement===selected,visible:b.top>=l.top-1&&b.bottom<=l.bottom+1,overflow:document.documentElement.scrollWidth>innerWidth}});
  assert(scroll.focus&&scroll.visible&&!scroll.overflow);
  await p.locator('[data-game=C10]').click();await p.locator('[data-version=C10-1]').click();await p.locator('.iw-picker [data-academy="34"]').click();
  const mount=p.locator('.iw-game-mount');
  await mount.locator('[data-index="2"]').click();assert.equal(await p.locator('.iw-round-status').innerText(),'○ 未通關');assert.equal(await p.locator('.iw-game-frame').getAttribute('data-result'),'failure');
  await mount.locator('[data-action="reset"]').click();assert.equal(await p.locator('.iw-round-status').innerText(),'遊玩中');
  for(const a of witnessFor('C10-1:34'))await mount.locator('[data-index="'+a.index+'"]').click();
  assert.equal(await p.locator('.iw-round-status').innerText(),'✓ 通關');assert.equal(await p.locator('.iw-game-frame').getAttribute('data-result'),'success');
  if(process.env.SHOT_DIR)await p.screenshot({path:process.env.SHOT_DIR+'/success-'+engine+'-'+w+'.jpg',type:'jpeg',quality:65});
  await mount.locator('[data-action="reset"]').click();assert.equal(await p.locator('.iw-round-status').innerText(),'遊玩中');
  await p.locator('[data-kind=narrative]').click();await p.locator('[data-action=next]').click();assert.equal(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction().session.index),1);
  await p.locator('[data-kind=quiz]').click();await p.locator('[data-action=start]').click();await p.locator('[data-action=answer-0]').click();assert(await p.evaluate(()=>!!window.WandaoDevelopmentCenter.getInteraction().session.review));
  await p.locator('[data-nav=home]').click();await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction()===null);
  assert.deepEqual(errors,[]);rows.push({w,h,selection:before,tag,scroll,realFailure:true,realSuccess:true,retry:true,quiz:true,narrative:true,dispose:true,errors});await p.close();
 }}finally{await b.close()}
 const data={engine,rows};if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
