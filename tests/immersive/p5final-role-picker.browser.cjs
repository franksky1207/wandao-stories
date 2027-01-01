// Actual chooser, legal variants, unique disposable DB and legacy link compatibility.
// Keep same proof portable; no engineering injection or formal storage.
const fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.P4_EVIDENCE||'/tmp/p5final-role-picker';fs.mkdirSync(out,{recursive:true});
const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!p.startsWith(root+'/'))return res.writeHead(403).end();try{if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(p).size);fs.createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const result=[];
try{for(const [width,height,isMobile] of [[1280,900,false],[390,844,true],[844,390,true]]){const ctx=await browser.newContext({viewport:{width,height},isMobile,hasTouch:isMobile,deviceScaleFactor:1}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
const r={viewport:[width,height],cases:[],errors};result.push(r);const url='http://127.0.0.1:'+server.address().port+'/web/development-center/';
await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('#home-view [data-nav=role]').click();await p.locator('.p4-role-picker').waitFor();
const dbs=()=>p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name).sort());
assert.equal(await p.locator('.imm-stage').count(),0);assert.deepEqual(await dbs(),[]);assert.equal(await p.locator('[data-scenario-variant]').count(),3);await p.screenshot({path:out+'/role-picker-'+width+'x'+height+'.png'});
for(const [variant,panel] of [['role','role'],['progression','tasks'],['task-battle','tasks']]){
await p.locator('[data-scenario-variant="'+variant+'"]').click();await p.locator('.imm-dialog[data-panel="'+panel+'"]').waitFor({timeout:60000});await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.ready===true,undefined,{timeout:60000});
assert.equal(await p.evaluate(()=>window.WandaoDevelopmentCenter.getView()),'role');assert.equal(await p.evaluate(()=>window.WandaoDevelopmentCenter.getVariant()),variant);assert.equal(await p.locator('.immersive-frame').count(),1);
const names=await dbs();assert.equal(names.length,1);assert(names[0].includes('.session.'));r.cases.push({variant,panel,db:names[0],href:p.url()});
await p.locator('.imm-dialog-head button').click();await p.locator('[data-test-tools]').click();if(variant==='role'){const f=p.locator('input[name=ability]');await f.fill('141');await p.locator('[data-test-apply]').click();await p.locator('.imm-dialog[data-panel=role]').waitFor({timeout:60000});await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getExtensionStats()?.ready===true,undefined,{timeout:60000});const newDb=await dbs();assert.equal(newDb.length,1);assert.notEqual(newDb[0],names[0]);await p.locator('.imm-dialog-head button').click();await p.locator('[data-test-tools]').click();assert.equal(await p.locator('input[name=ability]').inputValue(),'141');}
if(variant==='progression')assert.equal(await p.locator('input[name=ability]').inputValue(),'40');
await p.getByRole('button',{name:'切換測試起點',exact:true}).click();await p.locator('.p4-role-picker').waitFor();assert.equal(await p.locator('.immersive-frame').count(),0);assert.deepEqual(await dbs(),[]);
}
await p.evaluate(()=>location.hash='progression');await p.locator('.imm-dialog[data-panel=tasks]').waitFor({timeout:60000});assert.equal(await p.evaluate(()=>window.WandaoDevelopmentCenter.getVariant()),'progression');assert(p.url().endsWith('#role?scenario=progression'));assert.equal(await p.locator('.immersive-frame').count(),1);
await p.evaluate(()=>location.hash='home');await p.locator('#home-view').waitFor();assert.deepEqual(await dbs(),[]);assert.deepEqual(errors,[]);
await ctx.close();console.log(JSON.stringify(r));}
fs.writeFileSync(out+'/role-picker-results.json',JSON.stringify(result,null,2));}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
