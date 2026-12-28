const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('fs'),http=require('http'),path=require('path');
const root=path.resolve(__dirname,'../../../..');const evidence=root+'/research/interaction/batch1/evidence';const mime={'.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
const html=`<!doctype html><html lang="zh-Hant"><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="/web/development-center/studio.css"><link rel=stylesheet href="/web/development-center/interaction-workshop.css"><link rel=stylesheet href="/web/development-center/interaction-grid.css"><style>html,body{margin:0;background:#0e1526;min-height:100%;color:#e6e6df;font-family:system-ui,sans-serif}#mount{width:min(100% - 24px,880px);margin:12px auto;min-width:0} @media(max-width:640px){#mount{width:calc(100% - 12px);margin:6px auto}}</style></head><body><main id="mount"></main><script type="module">import {games} from '/src/interaction/challenge/batch1-grid.mjs';window.mount=(gameId,versionId,academyId)=>{window.active?.dispose();window.results=[];window.sounds=[];window.active=games.find(g=>g.id===gameId).mount({container:document.querySelector('#mount'),versionId,academyId,onResult:r=>results.push(r),playSound:s=>sounds.push(s)});};window.ready=true;</script></body></html>`;
const server=http.createServer((req,res)=>{
 if(req.url==='/harness'){res.setHeader('Content-Type','text/html');res.end(html);return;}
 let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;res.end();return}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const {listFixtures}=await import('file://'+root+'/src/interaction/challenge/batch1-grid.mjs');
 const {witnessFor}=await import('file://'+root+'/tools/interaction/grid-witness.mjs');
 const report=[];
 const fixtures=listFixtures();
 for(const viewport of [{width:1366,height:900},{width:390,height:844},{width:844,height:390}]){
  const mobile=viewport.width===390;
  const context=await browser.newContext({viewport,hasTouch:mobile||viewport.width===844,isMobile:mobile||viewport.width===844,deviceScaleFactor:1});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/harness'); await page.waitForFunction(()=>window.ready);
  const keys=viewport.width===1366?fixtures:['C14-2:24','C05-2:31'];
  for(const key of keys){
   const [versionId,academyId]=key.split(':'),gameId=versionId.split('-')[0];
   await page.evaluate(([g,v,a])=>window.mount(g,v,a),[gameId,versionId,academyId]);
   const stats=await page.evaluate(()=>{const b=document.querySelector('.ig-board').getBoundingClientRect(),cell=document.querySelector('.ig-cell:not(.void)').getBoundingClientRect(),el=document.querySelector('.ig-grid').getBoundingClientRect();return{board:[Math.round(b.width),Math.round(b.height)],cell:[Math.round(cell.width),Math.round(cell.height)],rootWidth:Math.round(el.width),overflow:document.documentElement.scrollWidth>innerWidth,viewport:[innerWidth,innerHeight],moves:active.getState().moves};});
   if(stats.overflow||stats.cell[0]<36)throw Error('layout '+key+JSON.stringify(stats));
   await page.locator('.ig-grid').screenshot({path:evidence+'/grid-'+key.replace(':','-')+'-'+viewport.width+'.jpg',type:'jpeg',quality:82});
   // Real click / touch via Playwright, then reset preserves puzzle. Ensure pause refuses input.
   const move=witnessFor(key)[0];
   const click=async selector=>{const loc=page.locator(selector);if(mobile||viewport.width===844)await loc.tap();else await loc.click();};
   await click('.ig-grid [data-action="pause"]');
   if(!await page.locator('.ig-overlay').isVisible())throw Error('no pause veil');
   await page.evaluate(i=>document.querySelector('.ig-cell[data-index="'+i+'"]').click(),move);
   if(await page.evaluate(()=>active.getState().moves)!==0)throw Error('paused moves');
   await click('.ig-grid [data-action="resume"]');
   await click('.ig-cell[data-index="'+move+'"]');
   if(await page.evaluate(()=>active.getState().moves)!==1)throw Error('real click failed');
   await click('.ig-grid [data-action="reset"]');
   if(await page.evaluate(()=>active.getState().moves)!==0)throw Error('reset failed');
   if(viewport.width===1366&&key==='C14-2:24'){
    const before=await page.evaluate(()=>active.getState().cells);
    await page.locator('.ig-cell[data-index="4"]').click({force:true});
    const after=await page.evaluate(()=>active.getState().cells);
    if(JSON.stringify(before)!==JSON.stringify(after))throw Error('lock accepted');
   }
   for(const index of witnessFor(key)){
    // Symmetrical pieces may result in success earlier than a constructive long witness.
    if(await page.evaluate(()=>active.getState().status)==='complete')break;
    await click('.ig-cell[data-index="'+index+'"]');
   }
   const final=await page.evaluate(()=>({status:active.getState().status,moves:active.getState().moves,results:results.length,success:results[0]?.success,sounds:sounds.length}));
   if(final.status!=='complete'||final.results!==1||!final.success||!final.sounds)throw Error('result '+key+JSON.stringify(final));
   if(viewport.width===1366&&['C14-2:24','C05-2:31'].includes(key))await page.locator('.ig-grid').screenshot({path:evidence+'/grid-'+key.replace(':','-')+'-success.jpg',type:'jpeg',quality:82});
   await click('.ig-grid [data-action="reset"]');
   if(await page.evaluate(()=>active.getState().status)!=='active')throw Error('retry after win');
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   if(!await page.locator('.ig-overlay').isVisible())throw Error('background pause missing');
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
   if(await page.locator('.ig-overlay').isVisible())throw Error('focus resume missing');
   await page.evaluate(()=>active.dispose());
   if(await page.locator('.ig-grid').count())throw Error('dispose leaked root');
   report.push({key,viewport,stats,final,manualPause:true,focusHook:true,dispose:true,errors:[...errors]});
  }
  await context.close();
 }
 fs.writeFileSync(evidence+'/grid-browser.json',JSON.stringify(report,null,2));
 await browser.close();server.close();
 console.log(report.map(r=>[r.key,r.viewport.width,r.stats.board,r.stats.cell,r.final.moves,r.errors.length])); 
})().catch(e=>{console.error(e);server.close();process.exit(1)});
