/** Actual browser mounted production grid API: meaningful operation, diagnostic and legal success for all eight themes. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/rc-grid-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/web/development-center/interaction-grid.css"><style>body{background:#141e29;color:white;font:16px system-ui;padding:10px;margin:0}main{max-width:900px;margin:auto}</style><main></main><script type=module>
import {games} from '/src/interaction/challenge/batch1-grid.mjs';window.mount=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector('main'),versionId,academyId,onResult:r=>window.results.push(r)});};window.state=()=>mounted.getState();
</script></html>`;
const mime={'.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((r,w)=>{
  if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}
  const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);
  if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}
  if(p.endsWith('favicon.ico')){w.statusCode=204;return w.end();}
  try{w.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const p=await browser.newPage(),errors=[],cases=[];
 p.on('pageerror',e=>errors.push(String(e)));
 const [{listFixtures,getFixture},{witnessFor}]=await Promise.all([import('../../src/interaction/challenge/batch1-grid.mjs'),import('../../tools/interaction/grid-witness.mjs')]);
 const clickPhysical=async el=>{const box=await el.boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);};
 try{
  for(const [viewport,w,h] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
   await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   for(const key of listFixtures()){
    const [v,a]=key.split(':'),id=v.split('-')[0],fixture=getFixture(key),lamp=id==='C14';await p.evaluate(([id,v,a])=>mount(id,v,a),[id,v,a]);
    const cell=i=>p.locator('[data-index="'+i+'"]'),feedback=p.locator('.ig-feedback'),status=p.locator('.ig-status');
    await p.locator('.ig-cell').first().waitFor();
    assert.ok(await feedback.textContent());assert.ok(await p.locator('.ig-mark').count());assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const fixed=lamp?fixture.locked[0]:fixture.tiles.findIndex(x=>x?.fixed);
    if(fixed!==undefined&&fixed>=0){await clickPhysical(cell(fixed));assert.match(await status.textContent(),/不能直接按|不能轉/);}
    const hole=(lamp?fixture.initial:fixture.tiles).indexOf(null);
    if(hole>=0){await clickPhysical(cell(hole));assert.match(await status.textContent(),/空格/);}
    assert.equal(await p.evaluate(()=>state().moves),0);
    // One meaningful legal attempt, and its actual operation/status and board state.
    const witness=witnessFor(key);await cell(witness[0]).click();assert.equal(await p.evaluate(()=>state().moves),1);
    assert.ok(await p.locator('.ig-affected').count());assert.match(await status.textContent(),lamp?/已切換|成功/:/已將|成功/);
    if(viewport==='desktop'||(viewport==='portrait'&&['C05-2:31','C14-2:24'].includes(key)))await p.screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.png'),fullPage:true});
    for(const i of witness.slice(1)){if(await p.evaluate(()=>state().status==='complete'))break;await cell(i).click();}
    assert.equal(await p.evaluate(()=>state().result.success),true);assert.equal(await p.evaluate(()=>results.length),1);assert.match(await status.textContent(),/成功/);
    await p.locator('[data-action=reset]').click();assert.equal(await p.evaluate(()=>state().moves),0);assert.equal(await p.evaluate(()=>state().result),null);
    cases.push({viewport,key,success:true,diagnostics:true,retry:true,fixed:fixed!==undefined&&fixed>=0,hole:hole>=0});
   }
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:await browser.version(),cases,errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1});
