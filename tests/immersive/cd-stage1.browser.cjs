// First-stage integrated route/guard smoke, not public, no forced results.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.CD_STAGE_EVIDENCE||'/tmp/cd-stage1-integration';fs.mkdirSync(dir,{recursive:true});
const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{let p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!p.startsWith(root+'/'))return res.writeHead(403).end();try{if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(p).size);fs.createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const results=[];
try{for(const [width,height,isMobile] of [[1280,900,false],[390,844,true],[844,390,true]]){
 if(process.env.CD_VIEW&&process.env.CD_VIEW!==width+'x'+height)continue;
 const ctx=await browser.newContext({viewport:{width,height},isMobile,hasTouch:isMobile,deviceScaleFactor:1}),p=await ctx.newPage(),errors=[],httpErrors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpErrors.push([r.status(),new URL(r.url()).pathname])});
 const url='http://127.0.0.1:'+server.address().port+'/tests/immersive/cd-stage1-fixture.html';const tag=width+'x'+height;
 const state=()=>p.evaluate(()=>cdStage.state()),wait=fn=>p.waitForFunction(fn,undefined,{timeout:45000}),take=n=>p.screenshot({path:dir+'/'+tag+'-'+n+'.png'});
 const r={viewport:[width,height],errors,httpErrors};results.push(r);
 await p.goto(url+'?door=workshop');await wait(()=>window.cdStage?.stats().ready&&!cdStage.frameState().transition);
 await p.locator('[data-exploration-action=equipment-workshop]').click();await p.locator('[data-eq-action=craft]').click();await wait(()=>Object.keys(cdStage.state().gear.inventory).length===1);
 const crafted=await state();const item=Object.values(crafted.gear.inventory)[0];assert.equal(crafted.resources['岩芯鋼'],3600);assert.equal(crafted.resources['韌藤絲'],3600);assert.equal(crafted.resources['隕晶砂'],3600);
 await p.locator('[data-eq-mode=wash]').click();await p.locator('[data-eq-action=wash]').click();await wait(()=>!!cdStage.state().gear.pending);const paid=await state();
 const guard=await p.evaluate(()=>({canLeave:cdStage.canLeave(),close:cdStage.normalClose(),switch:cdStage.trySwitch(),state:cdStage.frameState()}));assert.equal(guard.canLeave,false);assert.equal(guard.close,false);assert.equal(guard.switch,false);assert.equal(guard.state.panel,'equipment-workshop');await p.keyboard.press('Escape');assert.equal((await p.evaluate(()=>cdStage.frameState())).panel,'equipment-workshop');assert.equal(await p.locator('.imm-dialog-head button').isDisabled(),true);
 await take('locked-selection');await p.locator('[data-eq-action=choose][data-candidate-index="0"]').click();await wait(()=>!cdStage.state().gear.pending);const chosen=await state();
 assert.equal(chosen.resources['定相砂'],3995);assert.equal(chosen.resources['映靈露'],3995);assert.deepEqual(chosen.gear.inventory[item.id],item);assert.equal(paid.resources['定相砂'],chosen.resources['定相砂']);await p.locator('.imm-dialog-head button').click();assert.equal(await p.locator('.imm-overlay').isVisible(),false);
 r.equipment={crafted:item.id,cost:400,paid:5,guard,originalRetained:true};
 await p.evaluate(()=>cdStage.dispose());
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);assert.equal((await p.evaluate(async()=> (await indexedDB.databases()).filter(x=>x.name?.startsWith('wandao.player.formal')).length)),0);await ctx.close();console.log(JSON.stringify(r));
 }fs.writeFileSync(dir+'/integration.json',JSON.stringify(results,null,2));}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
