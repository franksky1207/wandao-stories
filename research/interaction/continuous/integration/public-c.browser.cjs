/** Public smoke only. User-facing clicks, visible rule feedback and screenshots; no state injection. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const expected=process.env.EXPECT_SHA;if(!expected||expected.length!==40)throw Error('Require exact released main SHA.');
const base='https://franksky1207.github.io/wandao-stories/test/',out=process.env.OUT_DIR||'/tmp/public-c-shots';
const plan=[
 ['C23-1:27',['[data-b2c-axis="c"][data-index="2"][data-dir="-1"]']],
 ['C25-1:04',['[data-b2c-tile="6"]']],
 ['C59-1:20',['[data-b2c-roll="U"]']],
 ['C52-1:27',['[data-b3c="sort"][data-side="0"]']],
 ['C58-1:08',['[data-b3c="mark"][data-id="A"][data-attr="facing"]']],
 ['C70-1:28',['[data-b3c="assign"][data-role="0"][data-object="2"]']],
 ['C22-1:37',['[data-b4c="select"][data-id="梁"]','[data-b4c="allocate"][data-side="0"]']],
 ['C61-1:23',['[data-b61="place"][data-node="X"]','[data-b61="launch"]','[data-b61="step"]','[data-b61="step"]']],
 ['C19-1:06',['[data-b19="shoot"]',{wait:'.b19-status',match:'未通過'}]],
 ['C46-1:01',['[data-b46="launch"]',{wait:'.b46-status',match:'未通過'}]],
 ['C35-1:25',['[data-c="route"][data-from="C"][data-to="X"]','[data-c="send"]','[data-c="step"]']],
 ['C51-1:01',['[data-c="slot"][data-slot="A"]','[data-c="launch"]','[data-c="step"]','[data-c="step"]','[data-c="step"]']],
 ['C64-1:12',['[data-c="select"][data-rope="A"]','[data-c="hook"][data-hook="TMP"]']],
 ['C65-1:36',['[data-c="edge"][data-edge="0,0|1,0"]','[data-c="edge"][data-edge="0,1|1,1"]','[data-c="edge"][data-edge="0,2|1,2"]']],
 ['C60-1:20',['[data-b60="loop"]','[data-b60="add"][data-command="move"]','[data-b60="start"]','[data-b60="step"]']],
 ['C37-3:06',['[data-b9="configure"][data-source="A"][data-dir="right"]','[data-b9="configure"][data-source="B"][data-dir="down"]','[data-b9="release"]']],
 ['C50-1:05',['[data-b9="direction"][data-direction="1"]','[data-b9="run"][data-ticks="120"]',{wait:'.b9c-meta',match:'真運行 1秒'}]]
];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const snap=async p=>{const state=await p.evaluate(()=>{const m=document.querySelector('.iw-game-mount'),f=document.querySelector('.iw-game-frame');return {surface:m.innerText,result:f.getAttribute('data-result'),board:[...m.querySelectorAll('svg,canvas,[class*="board"],[class*="grid"],[class*="status"],[class*="progress"],[class$="-game"]')].map(x=>x.outerHTML).join('\n'),scrollWidth:document.documentElement.scrollWidth,width:innerWidth};});return {surface:state.surface,result:state.result,authoritySurfaceSHA256:hash(state.board),scrollWidth:state.scrollWidth,viewportWidth:state.width};};
(async()=>{fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'},args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--ignore-certificate-errors']});const ctx=await browser.newContext({viewport:{width:1366,height:900},hasTouch:true});const pg=await ctx.newPage();const errors=[],http=[],failed=[],witnessFetch=[],cases=[];let active='startup';
 pg.on('pageerror',e=>errors.push({active,message:String(e)}));
 pg.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))http.push({active,url:r.url(),status:r.status()});if(/\/tools\/interaction\/|witness/i.test(r.url()))witnessFetch.push(r.url());});
 pg.on('requestfailed',r=>{const e=r.failure()?.errorText;if(e!=='net::ERR_ABORTED')failed.push({active,url:r.url(),error:e});});
 try{const rel=await pg.goto(base+'release-info.json?v='+expected,{timeout:30000});assert.equal(rel.ok(),true);const release=JSON.parse(await pg.locator('body').innerText());assert.equal(release.sourceCommit,expected,'Public release source stale');
 await pg.goto(base+'web/development-center/?v='+expected+'#interaction',{waitUntil:'domcontentloaded',timeout:60000});
 await pg.locator('[data-kind=challenge]').click({timeout:30000});
 for(const [key,ops] of plan.filter(([key])=>!process.env.CASES||process.env.CASES.split(',').includes(key.split('-')[0]))){active=key;const [versionId,academyId]=key.split(':'),coreId=versionId.split('-')[0];let before,after,actions=[];try{
 await pg.locator('.iw-picker [data-game="'+coreId+'"]').click();await pg.locator('.iw-picker [data-version="'+versionId+'"]').click();await pg.locator('.iw-picker [data-academy="'+academyId+'"]').click();
 const mount=pg.locator('.iw-game-mount');await mount.waitFor();before=await snap(pg);
 for(const op of ops){if(typeof op==='string'){const x=mount.locator(op).first();const text=await x.innerText();await x.click({timeout:10000});actions.push({selector:op,label:text});}else{await pg.waitForFunction(({wait,match})=>document.querySelector(wait)?.textContent.includes(match),op,{timeout:15000});actions.push(op);}}
 after=await snap(pg);assert.notEqual(after.surface,before.surface,'visible state did not change');assert.notEqual(after.authoritySurfaceSHA256,before.authoritySurfaceSHA256,'rendered authority surface unchanged');assert.ok(after.scrollWidth<=after.viewportWidth,'horizontal overflow');
 const image=await pg.locator('.iw-game-frame').screenshot({path:path.join(out,coreId+'.png'),animations:'disabled',timeout:15000});cases.push({coreId,versionId,academyId,actions,before,after,pass:true,screenshotSHA256:hash(image)});
 }catch(e){cases.push({coreId,versionId,academyId,actions,before,after:after??await snap(pg).catch(()=>null),pass:false,error:String(e)});}}
 const result={sourceCommit:release.sourceCommit,url:base,browser:await browser.version(),cases,errors,httpErrors:http,requestFailures:failed,witnessFetch};console.log(JSON.stringify(result,null,2));if(cases.some(x=>!x.pass)||errors.length||http.length||failed.length||witnessFetch.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
