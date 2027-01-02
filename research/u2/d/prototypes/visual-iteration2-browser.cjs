// Real isolated Chromium: original assets, no gameplay or saves, static samples and camera projection.
const fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require('playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=process.env.U2_D_OUT||path.resolve(__dirname,'../evidence');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{try {const pn=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const base=pn.startsWith('/proto/')?__dirname:pn.startsWith('/evidence/')?out:root;const rel=pn.startsWith('/proto/')?pn.slice(7):pn.startsWith('/evidence/')?pn.slice(10):pn.slice(1);const f=path.resolve(base,rel);if(!f.startsWith(base+path.sep))return res.writeHead(403).end();const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res)}catch(e){res.writeHead(404).end()}});
const report={scope:'UI prototype screenshots rendered in actual Chromium; same true read-only snapshot and sprites but static neutral poses, authority not running, no audio; renderer timings not FPS/real-device evidence',browser:null,errors:[],http:[],checks:[]};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});report.browser=browser.version();
try{const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)report.http.push([r.status(),r.url().replace(base,'')])});
await page.goto(base+'/proto/visual-prototype.html?round=2');await page.waitForFunction(()=>window.u2d?.().fieldSize>100,{},{timeout:30000});
const wait=async pred=>{await page.waitForFunction(()=>window.u2d?.().fieldSize>100||window.u2d?.().error,{},{timeout:15000});for(let i=0;i<30;i++){const s=await page.evaluate(()=>window.u2d());if(s.error)throw Error(s.error);if(pred(s))return s;await page.waitForTimeout(100)}throw Error('prototype state transition failed')};
const shot=async(name,pred,store=true)=>{const s=await wait(pred);await page.waitForTimeout(100);const file='proto-'+name+'.jpg';if(store)await page.screenshot({type:'jpeg',quality:90,path:path.join(out,file)});report.checks.push({name,...s,file:store?file:null,viewport:page.viewportSize()});console.log(name,s.mode,s.arena,s.fieldSize,s.scrollHeight,s.clientHeight,s.tray)};
for(const [w,h] of [[390,844],[320,720],[844,390],[1024,360],[1280,900],[1440,900]]){
 await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);
 await page.locator('#roster-mode').click();await page.locator('#compact').click();await shot('v2-'+w+'x'+h+'-roster',x=>x.mode==='roster'&&x.compact);
 await page.locator('#compact').click();await wait(x=>!x.compact);
}
// Only DOM capacity probe: four extra placeholder cards are explicitly hypothetical,
 // not counted as actual authority summons. Restore by changing controls.
 await page.setViewportSize({width:320,height:720});await page.waitForTimeout(220);await page.locator('#roster-mode').click();await page.locator('#compact').click();await wait(x=>x.compact&&x.mode==='roster');
 report.capacity17=await page.evaluate(()=>{const roster=document.querySelector('#roster'),rail=document.querySelector('#rail');for(let i=0;i<4;i++){const f=roster.children[i].cloneNode(true);f.querySelector('figcaption').textContent='容量樣本 '+(i+14);roster.append(f)}document.querySelector('#pending').textContent='17格容量壓測（13真實＋4假設卡）';return {cards:roster.children.length,scroll:rail.scrollHeight,client:rail.clientHeight,field:document.querySelector('#field').getBoundingClientRect().width};});await page.screenshot({path:path.join(out,'proto-v2-320-capacity17.jpg'),type:'jpeg',quality:90});await page.locator('#compact').click();await wait(x=>!x.compact);
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(220);await page.locator('#sample').selectOption('normal-stage25');await page.locator('#base').click();await page.locator('#arena').selectOption('shell');await page.locator('#compact').click();await shot('v2-shell-390',x=>x.compact&&x.arena==='shell');
await page.setViewportSize({width:844,height:390});await page.waitForTimeout(240);await shot('v2-shell-landscape',x=>x.compact&&x.arena==='shell');
await page.close();
}finally{await browser.close();server.close();fs.writeFileSync(path.join(out,'visual-iteration2.json'),JSON.stringify(report,null,2));}})().catch(e=>{report.exception=e.stack;fs.writeFileSync(path.join(out,'visual-iteration2.json'),JSON.stringify(report,null,2));console.error(e);server.close();process.exitCode=1});
