// Actual local Chromium interaction; no player state, service, or deployment.
// Use an existing browser executable or CHROME_BIN. The repository must be served at root.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),evidence=process.env.EVIDENCE_DIR||path.join(__dirname,'evidence');fs.mkdirSync(evidence,{recursive:true});
const CHROME_BIN=process.env.CHROME_BIN||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403);res.end();return}fs.readFile(f,(err,bytes)=>{if(err){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':mime[path.extname(f)]??'application/octet-stream'});res.end(bytes)})});
const views=[['desktop1280',1280,900],['desktop1440',1440,900],['portrait390',390,844],['portrait320',320,720],['landscape844',844,390],['short1024',1024,360]];
const report={engine:'local Chromium headless-shell (simulated viewport only)',basis:'f0ab6d65, research prototype',viewports:{}};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:CHROME_BIN,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const [label,width,height] of views){
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<900,deviceScaleFactor:1,locale:'zh-TW'});
   const page=await ctx.newPage(),errors=[],bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+': '+r.url())});
   const r=report.viewports[label]={width,height,checks:0,maxScrollDelta:0,maxAnchorDelta:0,screens:[]};
   const check=(ok,msg)=>{assert.ok(ok,label+': '+msg);r.checks++};
   const get=(id)=>page.locator('[data-card-id="'+id+'"]'),toggle=(id)=>page.locator('[data-card-toggle="'+id+'"]');
   const pos=async loc=>{const v=await loc.boundingBox();return {y:v?.y,x:v?.x}};
   const scroll=()=>page.evaluate(()=>window.scrollY);
   const measure=async(fn,anchor)=>{await anchor.scrollIntoViewIfNeeded();let before=await pos(anchor),s=await scroll();await fn();await page.waitForTimeout(50);const after=await pos(anchor),dy=Math.abs(after.y-before.y),ds=Math.abs(await scroll()-s);r.maxAnchorDelta=Math.max(r.maxAnchorDelta,dy);r.maxScrollDelta=Math.max(r.maxScrollDelta,ds);check(dy<=1&&ds<=1,'anchor moved '+dy+', scroll '+ds)};
   const shot=async name=>{let filename=label+'-'+name+'.png';await page.screenshot({path:path.join(evidence,filename),type:'png'});r.screens.push(filename);};
   const layout=async()=>{let s=await page.evaluate(()=>({viewport:innerWidth,page:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('button,input,select')].filter(n=>n.getClientRects().length).map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height,l:n.getBoundingClientRect().left,r:n.getBoundingClientRect().right}))}));check(s.page<=s.viewport,'page horizontal overflow');check(s.controls.every(x=>x.l>=-1&&x.r<=s.viewport+1),'control clipped horizontally');check(s.controls.filter(x=>x.w>25).every(x=>x.h>=32),'touch controls too short');};
   await page.goto('http://127.0.0.1:'+server.address().port+'/research/skill-presentation-r2/index.html',{waitUntil:'networkidle'});
   check(await page.locator('.card').count()===12,'representative list');check(await page.locator('.card[data-open=true]').count()===0,'default collapsed');
   await layout();await shot('collapsed');
   const a=get('01A'),b=get('01B');
   await measure(()=>toggle('01A').click(),toggle('01A'));
   check(await a.getByText('165%',{exact:true}).count()===1,'owned II default');
   const heldIcon=await a.locator('.card-head img').getAttribute('src');for(let i=1;i<=4;i++){let button=a.locator('[data-rank="'+i+'"]');await measure(()=>button.click(),button);check(await button.getAttribute('aria-pressed')==='true','selected rank');check(await a.locator('.card-head img').getAttribute('src')===heldIcon,'preview does not alter held icon');}
   check(await a.getByText('275%',{exact:true}).count()===1&&await a.getByText('40%',{exact:true}).count()===1,'rank IV values');check(await a.getByText('基礎傷害百分比以攻擊力計',{exact:true}).count()===1,'damage basis appears once');
   await layout();const screenRank=a.locator('[data-rank="4"]');await screenRank.scrollIntoViewIfNeeded();await shot('math-basic');
   const more=a.locator('[data-detail-toggle]');await measure(()=>more.click(),more);check(await a.locator('.detail').isVisible(),'details open');check(await a.getByText('247.5%／222.75%',{exact:true}).count()===1,'decay detail');
   await shot('math-detail');await measure(()=>a.locator('[data-rank="3"]').click(),a.locator('[data-rank="3"]'));check(await a.locator('.detail').isVisible(),'detail remains open across rank change');await measure(()=>a.locator('[data-rank="4"]').click(),a.locator('[data-rank="4"]'));await measure(()=>more.click(),more);check(!(await a.locator('.detail').isVisible()),'details collapse');
   await toggle('01A').scrollIntoViewIfNeeded();await measure(()=>toggle('01A').click(),toggle('01A'));
   check(await a.locator('.body').isHidden(),'collapse row');await toggle('01B').click();check(await b.getByText('686.56%',{exact:true}).count()===1,'four marks total');
   await b.locator('[data-detail-toggle]').click();check(await b.getByText('146.56%',{exact:true}).count()===1,'terminal mark');
   for(const id of ['10A','14A','09A','05N','20N','21N','01D','02D','20D']){
    await toggle(id).click();check(await get(id).locator('.description').isVisible(),id+' basic');await layout();
    if(id==='10A'){check(await get(id).getByText('30%',{exact:true}).count()===1,'pure summon rank I');await get(id).locator('[data-rank="4"]').click();check(await get(id).getByText('75%',{exact:true}).count()===1,'mixed rank IV');await get(id).locator('[data-detail-toggle]').click();check(await get(id).getByText('44%',{exact:true}).count()===1,'direct sweep detail');await shot('summon-detail');}
    if(id==='14A'){await get(id).locator('[data-rank="1"]').click();check(await get(id).getByText('持續',{exact:true}).count()===1,'pure dot');await get(id).locator('[data-rank="4"]').click();check(await get(id).getByText('直擊',{exact:true}).count()===1,'dot plus direct');}
    if(id==='05N')check(await get(id).getByText('40 份',{exact:true}).count()===1,'production actual');
    if(id==='20N'){await get(id).locator('[data-rank="4"]').click();check(await get(id).getByText('3,200 份',{exact:true}).count()===1,'craft actual');}
    if(id==='01D')check(await get(id).getByText('36%',{exact:true}).count()===1,'compass damage');
    if(id==='02D')check(await get(id).getByText('25%',{exact:true}).count()===1,'mixed item noncombat');
    if(id==='20D'){await get(id).locator('[data-detail-toggle]').click();check(await get(id).getByText('二選一',{exact:true}).count()===1,'craft choice');await shot('item-detail');}
    await toggle(id).scrollIntoViewIfNeeded();await toggle(id).click()
   }
   await page.locator('[data-context=task]').click();await page.locator('#query').fill('折線截擊');check(await page.locator('.card').count()===1,'task query');await toggle('01A').click();check(await a.getByText('275%',{exact:true}).count()===1,'same rank preserved role→task');await page.locator('[data-context=battle]').click();await page.locator('#query').fill('折線截擊');check(await a.getByText('275%',{exact:true}).count()===1,'same card content battle');await page.locator('[data-context=gear]').click();await get('typ').locator('.card-head').click();check(await get('typ').getByText('7.5%',{exact:true}).count()===1,'typ fixed direct I sub');await get('typ').locator('[data-rank="4"]').click();check(await get('typ').getByText('18.75%',{exact:true}).count()===1,'typ IV');check((await get('typ').locator('.description').textContent()).includes('不加成召喚、持續或道具'),'fixed direct clause');await shot('affix');
   await page.locator('#samples').uncheck();check(await page.locator('.card').count()===19,'all affix rows');await layout();
   await page.locator('[data-context=role]').click();await page.locator('#query').fill('');await page.locator('#samples').uncheck();check(await page.locator('.card').count()===120,'full list stress');await layout();await toggle('40B').click();check(await get('40B').getByText('保留現行摘要・未做新版精簡').count()===1,'non-sample not claimed rewritten');await get('40B').locator('[data-rank="4"]').click();check(await get('40B').locator('.description').isVisible(),'original preview still usable');await page.locator('#category').selectOption('academy:01');check(await page.locator('.card').count()===3,'academy filter without typing');await page.locator('#category').selectOption('combat');check(await page.locator('.card').count()===64,'combat filter');await page.locator('#category').selectOption('production');check(await page.locator('.card').count()===16,'production filter');await page.locator('#category').selectOption('item');check(await page.locator('.card').count()===40,'item filter');await page.locator('#query').fill('zz無');check(await page.locator('#empty').isVisible(),'empty state');
   check(!errors.length,'page errors '+errors.join(';'));check(!bad.length,'HTTP errors '+bad.join(';'));check(await page.evaluate(()=>localStorage.length===0&&sessionStorage.length===0),'no browser storage');
   await ctx.close();console.log(label,r.checks,'checks anchor max',r.maxAnchorDelta,'scroll max',r.maxScrollDelta);
  }
  fs.writeFileSync(path.join(evidence,'test-results.json'),JSON.stringify(report,null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
