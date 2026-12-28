// Actual workbench UI; checks specifically that the player receives public reasons.
const assert=require('node:assert/strict'),fs=require('fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=process.env.RC_AF_BASE||'http://127.0.0.1:8780/web/development-center/',out=process.env.RC_AF_OUT||'/tmp/rc-af-ui';
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const results=[],errors=[];let page;
 const click=s=>page.locator(s).click();
 const text=s=>page.locator(s).innerText();
 const pick=async(v,a)=>{await click('[data-game='+v.slice(0,3)+']');await click('[data-version='+v+']');await click('[data-academy="'+a+'"]');};
 const act=(root,s)=>click(root+' '+s);
 const result=(name,cond)=>{assert(cond,name);results.push(name);};
 const screen=async(name,root)=>await page.locator(root).screenshot({path:out+'/'+name+'.png',animations:'disabled'});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#interaction');await page.locator('[data-kind=challenge]').waitFor({timeout:40000});await click('[data-kind=challenge]');
 const ar='.ig-assembly',fr='.ig-flow';
 await pick('C32-1','20');
 await act(ar,'[data-slot=drive][data-part=wheel]');
 result('vase missing stem visible, no false capability check',await page.locator(ar+' .ia-route-button [data-met=false]').filter({hasText:'需要低瓶梗（尚未裝瓶梗）'}).count()>0);
 result('vase actual power pending text',/尚未裝瓶梗/.test(await text(ar+' .ia-board-note')));
 await act(ar,'[data-route=S-A]');result('vase missing stem refusal remains visible',/還缺瓶梗.*未扣電/.test(await text(ar+' .ia-feedback')));await screen('vase-refusal',ar);
 await pick('C32-2','40');await act(ar,'[data-slot=hood][data-part=square]');result('camera incompatible ring cause',/方罩.*圓轉方環/.test(await text(ar+' .ia-feedback')));
 const scene=await page.locator(ar+' .ia-stage svg').textContent();result('all 6 light ray labels visible',Array.from({length:6},(_,i)=>i+1).every(n=>scene.includes(n+' 亮')));
 await screen('camera-refusal',ar);
 await pick('C31-1','01');await act(ar,'[data-beat="1"][data-track="0"]');await act(ar,'[data-action="confetti:1"]');
 result('wrong time and crown cell marked in plan',await page.locator(ar+' [data-beat="1"][data-track="0"][data-issue=true]').count()===1);
 await act(ar,'[data-beat="1"][data-track="0"]');
 result('selected wrong beat explains exact errors',/冠章.*第一場只可以鞠躬/.test(await text(ar+' .irc-local-issue')));
 await act(ar,'[data-complete]');result('failed stage preserves explicit beat reason',/第2拍.*冠章/.test(await text(ar+' .ia-feedback')));await screen('stage-failure',ar);
 await pick('C37-1','21');for(let i=0;i<3;i++)await act(fr,'[data-act=step]');
 result('deposit overfill exact place & height',/第 3 拍.*第3列、第3欄.*已有 3 層/.test(await text(fr+' [data-feedback]')));await screen('flow-overfill',fr);
 await pick('C38-2','09');await act(fr,'[data-act=edge][data-edge="2"][data-delta="1"]');
 result('paper hand limit identifies which end',/第3端已到伸出的上限1.*第3與第4端都沒有動/.test(await text(fr+' [data-feedback]')));
 await screen('link-limit',fr);
 assert.deepEqual(errors,[]);fs.writeFileSync(out+'/results.json',JSON.stringify({browser:browser.version?await browser.version():null,viewport:[390,844],results,errors},null,2));console.log(JSON.stringify({checks:results.length,errors,out}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
