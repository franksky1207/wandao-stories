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
await page.goto(base+'/proto/motion-preview.html');await page.waitForFunction(()=>window.motionInfo?.().skill==='10A');
const sample=async (skill,t,name)=>{await page.locator('#skill').selectOption(skill);const status=await page.evaluate(t=>window.motionSample(t),t);if(name){await page.waitForTimeout(120);await page.screenshot({path:path.join(out,'motion-'+name+'.jpg'),type:'jpeg',quality:90})}report.checks.push(status);return status};
for(const [skill,t] of [['10A',3.8],['35A',2.825]]){
 const before=await sample(skill,t-.002,null),at=await sample(skill,t+.07,skill+'-attack');if(at.frame===1)throw Error('expected candidate committed action frame: '+JSON.stringify(at));
 await sample(skill,t+.3,skill+'-return');
}
await page.setViewportSize({width:844,height:390});await sample('10A',3.87,'10A-landscape');
await page.setViewportSize({width:320,height:720});await sample('35A',2.895,'35A-narrow');
await page.close();
}finally{await browser.close();server.close();fs.writeFileSync(path.join(out,'motion-prototype.json'),JSON.stringify(report,null,2));}})().catch(e=>{report.exception=e.stack;fs.writeFileSync(path.join(out,'motion-prototype.json'),JSON.stringify(report,null,2));console.error(e);server.close();process.exitCode=1});
