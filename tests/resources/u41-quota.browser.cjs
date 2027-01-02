// Independent fault injection: real built full resource manifest, actual
// Chromium Cache.put, simulated quota exception after two hash writes.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const base=process.env.U41_URL||'http://127.0.0.1:18748/wandao-stories/',out=process.env.U41_QUOTA_EVIDENCE||'/tmp/u41-review/quota';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 await page.addInitScript(()=>{
  const original=Cache.prototype.put;window.quotaWrites=0;window.quotaFails=0;
  Cache.prototype.put=async function(request,response){
   if((typeof request==='string'?request:request.url??String(request)).includes('__resource-store__/sha/')){
    if(window.quotaWrites>=2){window.quotaFails++;throw new DOMException('simulated quota exhaustion','QuotaExceededError')}
    window.quotaWrites++;
   }
   return original.call(this,request,response);
  };
 });
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'test/#battle');await page.getByRole('button',{name:'開始下載'}).waitFor({timeout:30000});
 await page.evaluate(()=>localStorage.setItem('quota-save-sentinel','keep'));
 await page.getByRole('button',{name:'開始下載'}).click();
 await page.getByRole('alert').filter({hasText:'儲存空間不足'}).waitFor({timeout:30000});
 const before=await page.evaluate(async()=>{const c=await caches.open('wandao-stories:resources:v1');return {count:(await c.keys()).filter(x=>x.url.includes('__resource-store__/sha/')).length,active:!!(await c.match(new URL('__resource-store__/active',location.origin+'/wandao-stories/'))),writes:window.quotaWrites,fails:window.quotaFails,sentinel:localStorage.getItem('quota-save-sentinel'),shellHidden:document.querySelector('#game-shell').hidden,error:document.querySelector('.wd-resource-error').innerText}});
 assert.equal(before.count,2); assert.equal(before.active,false);assert.equal(before.writes,2);assert(before.fails>=1);assert.equal(before.sentinel,'keep');assert.equal(before.shellHidden,true);assert.match(before.error,/儲存空間不足/);assert.equal(await page.locator('.p4-card').count(),0);assert.equal(await page.getByRole('button',{name:'進入萬道學園'}).count(),0);
 await page.screenshot({path:out+'/quota.jpg',type:'jpeg',quality:82});assert.deepEqual(errors,[]);
 const result={scope:'actual final build + full manifest; isolated Cache.put quota injection; not real OS/iPhone exhaustion',...before,errors,network:await (await fetch(base+'__control__?details=1')).json()};
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/result.json',JSON.stringify(result,null,2));await context.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
