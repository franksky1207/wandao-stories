// Targeted legacy battle presentation. The ordinary test-center #battle
// has one shared fullscreen control; the nonshared historical mount must
// also use actual API capability, keep exit within its fullscreen target.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),root=path.resolve(__dirname,'../..'),dir=process.env.P5VISUAL_E_EVIDENCE||'/tmp/p5visual-E';fs.mkdirSync(dir,{recursive:true});
const html='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel=stylesheet href="/web/development-center/studio.css"><link rel=stylesheet href="/web/development-center/battle-workshop.css"><main id=lab></main><script type=module>import {createBattleWorkshop} from "/web/development-center/battle-workshop.mjs";window.lab=await createBattleWorkshop({container:document.querySelector("#lab"),repoBase:new URL("/",location.href),assetBase:new URL("/",location.href).href,publicScenario:true,sharedControls:false});</script>';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.wav':'audio/wav','.m4a':'audio/mp4','.ogg':'audio/ogg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((q,r)=>{let url=new URL(q.url,'http://local');if(url.searchParams.has('policy'))r.setHeader('Permissions-Policy','fullscreen=()');if(url.pathname==='/__legacy__'){r.setHeader('Content-Type','text/html');return r.end(html)}try{let f=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!f.startsWith(root+path.sep))return r.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');r.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)}catch{r.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const report={errors:[],cases:[]};const save=()=>fs.writeFileSync(path.join(dir,'legacy-battle.json'),JSON.stringify(report,null,2));
try{
 for(const mode of ['shared','legacy','unsupported']){
  const c=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true}),p=await c.newPage(),r={mode};report.cases.push(r);p.on('pageerror',e=>report.errors.push(e.message));
  try{
   if(mode==='shared'){
    await p.goto(base+'/web/development-center/#battle');await p.locator('#battle-begin').waitFor({timeout:60000});assert(await p.locator('#battle-fullscreen').evaluate(e=>e.hidden));const full=p.getByRole('button',{name:'全螢幕',exact:true});assert.equal(await full.count(),1);await full.tap();await p.waitForFunction(()=>document.fullscreenElement===document.querySelector('.immersive-frame'));await p.getByRole('button',{name:'退出全螢幕',exact:true}).tap();await p.waitForFunction(()=>!document.fullscreenElement);r.owner='shared frame';r.innerHidden=true;
   }else{
    await p.goto(base+'/__legacy__'+(mode==='unsupported'?'?policy=1':''));await p.waitForFunction(()=>!!window.lab,{},{timeout:60000});const full=p.locator('#battle-fullscreen');
    if(mode==='unsupported'){assert.equal(await p.evaluate(()=>document.fullscreenEnabled),false);assert(await full.evaluate(e=>e.hidden));r.hidden=true;}
    else{
     assert.equal(await full.evaluate(e=>e.hidden),false);await p.locator('#battle-begin').tap();await p.waitForFunction(()=>window.lab.getStatus().running||window.lab.getStatus().done,undefined,{timeout:60000});
     await full.tap();await p.waitForFunction(()=>document.fullscreenElement===document.querySelector('#lab'));assert(await full.isVisible());assert.equal(await full.textContent(),'退出全螢幕');await p.screenshot({path:path.join(dir,'legacy-battle-fullscreen.jpg'),type:'jpeg',quality:85});await full.tap();await p.waitForFunction(()=>!document.fullscreenElement);assert.equal(await full.textContent(),'全螢幕');r.owner='standalone lab';r.enterExit=true;
    }
    await p.evaluate(()=>window.lab.dispose());assert.equal(await p.evaluate(()=>document.fullscreenElement),null);
   }
   r.success=true;
  }catch(e){r.failure=e.stack;throw e}finally{save();await c.close()}
 }
 assert.deepEqual(report.errors,[]);report.success=true;
}catch(e){console.error(e.stack);process.exitCode=1;}finally{save();await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
