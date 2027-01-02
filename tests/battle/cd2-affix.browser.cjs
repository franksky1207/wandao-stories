// Actual isolated battle-workshop UI; no deployed page or formal save.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!p.startsWith(root+'/'))return res.writeHead(403).end();try{const file=fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const checks=[];
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
   const context=await browser.newContext({viewport,hasTouch:viewport.width<500}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    const base='http://127.0.0.1:'+server.address().port+'/web/development-center/';
    await page.goto(base+'#battle',{waitUntil:'domcontentloaded'});await page.locator('#battle-test-mode').waitFor({timeout:60000});await page.locator('#battle-test-mode').selectOption('authority');
    const expand=async loc=>{if(!await loc.evaluate(n=>n.open))await loc.locator('summary').first().click();};
    await expand(page.locator('#battle-advanced'));await expand(page.locator('#battle-custom'));await page.locator('#battle-use-custom').check();
    const spec=page.locator('#battle-spec');assert.match(await spec.locator('..').textContent(),/研究傷害類型（僅本次測試）/);assert.match(await page.locator('#battle-custom-controls').textContent(),/正式玩家的直擊傷害詞綴固定只加成直擊/);
    await expand(page.locator('#battle-custom-gear').locator('..'));await page.locator('#battle-gear-tier-W').selectOption('1');
    const opt=page.locator('#battle-gear-W-1 option[value=typ]');
    const names={};
    for(const kind of ['直擊','召喚','持續']){
     await spec.selectOption(kind);const name=await opt.textContent();names[kind]=name;
     assert.equal(name,kind==='直擊'?'直擊傷害':'直擊傷害（研究改測'+kind+'）');
    }
    assert.deepEqual(errors,[]);
    checks.push({viewport,names,explicitResearch:true,errors});
   }finally{await context.close();}
  }
  console.log(JSON.stringify(checks,null,2));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
