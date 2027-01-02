// Independent real Chromium IndexedDB fallback witness; no Web Locks, no
// game save or full asset cache touched. Clock offset simulates lease expiry,
// rather than waiting 120 seconds or manipulating another browser's clock.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../../src/resources');
const server=http.createServer((q,r)=>{
 const rel=new URL(q.url,'http://localhost').pathname;
 if(rel==='/'){r.setHeader('content-type','text/html');r.end('<h1>lease witness</h1>');return}
 if(!['/store.mjs','/contract.mjs'].includes(rel)){r.statusCode=404;r.end();return}
 r.setHeader('content-type','text/javascript');r.end(fs.readFileSync(path.join(root,rel.slice(1))));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox']});
  const context=await browser.newContext(),firstPage=await context.newPage(),secondPage=await context.newPage(),url='http://localhost:'+server.address().port;
  for(const page of [firstPage,secondPage]){
   await page.goto(url);
   await page.evaluate(async()=>{Object.defineProperty(navigator,'locks',{value:undefined});window.store=await import('/store.mjs');});
  }
  await firstPage.evaluate(()=>{
   window.wait=new Promise(resolve=>window.release=resolve);
   window.first=store.withWriter(async fence=>{window.firstFence=fence;await wait;try{await fence();return 'BAD'}catch(error){return error.message}});
  });
  await firstPage.waitForFunction(()=>window.firstFence);
  // Second tab acquires expired lease and releases it. First tab must not
  // renew or silently reacquire its stale lease even after successor exits.
  await secondPage.evaluate(()=>{const native=Date.now;Date.now=()=>native()+180000});
  const second=await secondPage.evaluate(()=>store.withWriter(async fence=>{await fence();return 'second committed'}));
  assert.equal(second,'second committed');
  const first=await firstPage.evaluate(async()=>{window.release();return await window.first});
  assert.match(first,/轉移/);
  console.log(JSON.stringify({fallback:'actual IndexedDB no Web Locks',clockOffsetMs:180000,second,first,result:'PASS'}));
  await context.close();
 }finally{await browser?.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1;server.close()});
