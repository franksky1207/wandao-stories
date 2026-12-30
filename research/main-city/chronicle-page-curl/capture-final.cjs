const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'/tmp/chromium',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
for(const [w,h] of [[390,844],[844,390],[1366,900]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='warning')console.log('warn',m.text())});
 await p.goto('http://127.0.0.1:8798/');await p.locator('.chronicle-art').evaluate(e=>e.decode());await p.getByRole('button',{name:'長篇分頁練習'}).click();await p.waitForFunction(()=>!window.reader.getStats().busy);
 for(const mode of ['webgl','canvas','css']){
  await p.locator('#mode').selectOption(mode);
  for(const [dir,btn] of [['next','下一頁'],['prev','上一頁']]){
    const before=await p.locator('.chronicle-status').textContent();await p.evaluate(()=>{window.__curlHold=true;window.__realSetTimeout=window.setTimeout;window.setTimeout=(f,ms,...args)=>window.__realSetTimeout(f,ms===710?20000:ms,...args)});
    await p.getByRole('button',{name:btn}).click();await p.waitForFunction(()=>window.__curlDebug?.mode===window.__curlMode);await p.evaluate(()=>{window.__curlDebug.hold=true});for(const t of [.18,.43,.72]){await p.evaluate(t=>window.__curlDebug.frame(t),t);await p.locator('.chronicle-book').screenshot({path:'frames-final/'+w+'-'+mode+'-'+dir+'-'+t+'.png'});assert.equal(await p.locator('.chronicle-status').textContent(),before)}
    await p.evaluate(()=>{window.__curlHold=false;window.setTimeout=window.__realSetTimeout;window.__curlDebug.hold=false});await p.waitForFunction(()=>!window.reader.getStats().busy);assert.notEqual(await p.locator('.chronicle-status').textContent(),before);
   }
 }
 for(const mode of ['webgl','canvas','css']){await p.locator('#mode').selectOption(mode);const t=Date.now();await p.getByRole('button',{name:'下一頁'}).click();await p.waitForFunction(()=>!window.reader.getStats().busy);const metrics=await p.evaluate(()=>window.__curlDebug.frames);console.log(JSON.stringify({w,mode,elapsed:Date.now()-t,frames:metrics.length,avg:metrics.reduce((a,b)=>a+b,0)/Math.max(1,metrics.length),max:Math.max(...metrics),errors}));await p.getByRole('button',{name:'上一頁'}).click();await p.waitForFunction(()=>!window.reader.getStats().busy);}
 await p.close();
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
