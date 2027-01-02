// Real test-center workshop scenario; read-only IndexedDB inspection, no
// fixture imports into a player save, injected ranks, forced outcome or clock.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',dir=process.env.CD_FINAL_FLOW_EVIDENCE||'/tmp/u2-f/working/library';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const ra=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(ra){const a=+ra[1],b=ra[2]?Math.min(+ra[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);}}catch{res.writeHead(404).end()}});
const report={checks:[],errors:[],http:[]},save=()=>fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(report,null,2));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage();
p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)});p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info\.json/.test(r.url()))report.http.push([r.status(),r.url()]);});
const names=()=>p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name)),db=async()=>{const ids=(await names()).filter(x=>x.startsWith('wandao.player.cdv.test.v1.session.')&&!x.endsWith('00000000-0000-4000-8000-000000000001'));return ids.length===1?ids[0]:null;};
const state=async()=>{const ns=await db();if(!ns)return null;return p.evaluate(async n=>{const {peekPlayerRepository}=await import('/src/player-state/repository.mjs');return (await peekPlayerRepository(n))?.state;},ns);};
const stats=()=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats?.()),btn=n=>p.getByRole('button',{name:n,exact:true});
const wait=async(fn,msg,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(150)}throw Error(msg+' '+JSON.stringify(await stats())+' '+(await p.locator('body').innerText()).slice(0,1200));};
const map=()=>wait(async()=>{const s=await stats();return s?.ready&&s.screen==='map'&&!s.pending&&!s.frame?.transition;},'map');
const note=async(label,extra={})=>{const s=await state();report.checks.push({label,...extra,state:s?{location:s.location,skills:s.skills,fragments:s.fragments,resources:s.resources,gear:s.gear,appearance:s.appearance,quotas:s.quotas,battle:s.battle}:null});save();await p.screenshot({path:path.join(dir,label+'.png')});console.log(label);};
const close=async()=>{if(await btn('關閉').last().isVisible())await btn('關閉').last().click();};
const leave=async()=>{if((await stats()).screen==='scene'){await p.locator('[data-exploration-return]').click();await map();}};
const travel=async(label,id)=>{await leave();await map();if((await state()).location.mapId===id)return;await p.locator('[data-imm-shortcut=menu]').click();await btn('跨院傳送').click();await btn(label).click();await wait(async()=> (await stats())?.location.mapId===id,'travel '+id);await map();};
const hall=async(id)=>{await travel('返回主城','radial');await p.locator('[data-imm-shortcut=map]').click();await p.locator('[data-exploration-entrance='+id+']').last().click();await p.locator('[data-exploration-scene-view="city-hall-'+id+'"]').waitFor({timeout:45000});};
const npc=async(id)=>{await map();await p.locator('[data-imm-shortcut=map]').click();await p.locator('[data-exploration-npc="'+id+'"]').click();await wait(async()=>await p.locator('.explore-dialogue').isVisible()||(await stats())?.screen==='activity','NPC '+id);};
const choose=async n=>{if(await p.locator('.explore-dialogue').isVisible()&&await btn(n).isVisible())await btn(n).click();};
try{
 await p.goto('http://127.0.0.1:'+server.address().port+'/web/development-center/index.html#role?scenario=workshop',{waitUntil:'domcontentloaded'});await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:45000});await wait(async()=>!!(await state())?.skills['20N'],'workshop legal qualification');

 await leave();await hall('library');await note('library-interior');
 const visible=await p.locator('[data-exploration-scene-view="city-hall-library"]').innerText();
 report.libraryActions=visible;await btn('閱讀紀事錄').click();await p.locator('.chronicle-reader').waitFor({timeout:45000});await p.waitForTimeout(300);report.readerText=(await p.locator('.chronicle-reader').innerText()).slice(0,1200);await p.screenshot({path:path.join(dir,'book.jpg'),type:'jpeg',quality:82});
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);
 report.success=true;save();
}catch(e){report.failure=e.stack;console.error(e);save();await p.screenshot({path:path.join(dir,'failure.png')}).catch(()=>{});process.exitCode=1;}finally{await context.close();await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
