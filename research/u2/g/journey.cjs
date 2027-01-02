const fs=require('fs'),http=require('http'),path=require('path'),{performance}=require('perf_hooks');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(process.argv[2]||'/tmp/wandao-skill'),out=path.resolve(process.argv[3]||__dirname+'/evidence');fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);res.setHeader('Cache-Control','max-age=3600');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const report={environment:'local HTTP Chromium, synthetic viewport and automation, no actual user timing; initially fresh browser contexts',runs:[]};
function save(){fs.writeFileSync(out+'/journey.json',JSON.stringify(report,null,2));}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});report.browser=browser.version();
for(const [w,h,mobile] of [[390,844,true],[844,390,true],[1280,900,false],[320,720,true],[1024,360,false],[1440,900,false]]){
const r={viewport:[w,h],mobile,steps:[],errors:[],http:[]};report.runs.push(r);
const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});const p=await ctx.newPage();
p.on('pageerror',e=>r.errors.push(e.message));p.on('response',x=>{if(x.status()>=400&&!/favicon|release-info/.test(x.url()))r.http.push([x.status(),x.url().replace(base,'')])});
const btn=(s)=>p.getByRole('button',{name:s,exact:true});
const shortcut=id=>p.locator('[data-imm-shortcut="'+id+'"]');
const shot=async(name)=>p.screenshot({path:out+'/'+w+'x'+h+'-'+name+'.jpg',type:'jpeg',quality:79});
const visible=async()=>p.evaluate(()=>Array.from(document.querySelectorAll('button')).filter(x=>{let r=x.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(x).visibility!=='hidden'&&!x.closest('[hidden]')}).map(x=>({text:x.textContent.trim().slice(0,45),disabled:x.disabled})).slice(0,90));
const state=()=>p.evaluate(async()=>{const m=await import('/src/player-state/repository.mjs');const x=await m.peekPlayerRepository(m.FORMAL_NAMESPACE);return x?.state?{location:x.state.location,gender:x.state.settings.exploreGender,abilities:x.state.progression?.abilities,tasks:Object.keys(x.state.tasks??{}).length,quota:x.state.quotas,resources:x.state.resources}:null});
const metrics=()=>p.evaluate(()=>{const e=performance.getEntriesByType('resource');const groups={};for(const x of e){const path=new URL(x.name).pathname;let kind=path.split('.').pop();if(!['mjs','css','json','webp','png','jpg','m4a','svg','ogg','wav'].includes(kind))kind='other';let g=groups[kind]??={requests:0,decodedBodySize:0,transferSize:0,servedCache:0};g.requests++;g.decodedBodySize+=x.decodedBodySize;g.transferSize+=x.transferSize;if(x.transferSize===0&&x.decodedBodySize>0)g.servedCache++;}return {groups,entryCount:e.length,viewport:[innerWidth,innerHeight],canvases:[...document.querySelectorAll('canvas')].filter(x=>x.getBoundingClientRect().width).map(x=>[x.width,x.height]),notice:document.querySelector('.imm-notice')?.textContent,body:document.body.scrollHeight}});
const note=async(name,extra={})=>{r.steps.push({name,...extra});save();console.log(w,h,name)};
const action=async(name,fn,check)=>{const t=performance.now();await fn();if(check)await check();await note(name,{elapsedMs:Math.round(performance.now()-t)});};
const mapReady=async()=>{await p.locator('[data-screen="map"] canvas').first().waitFor({state:'visible',timeout:45000});await p.waitForFunction(()=>document.querySelector('canvas')?.width>0);};
try{
await p.goto(base+'/web/game/',{waitUntil:'domcontentloaded'});await btn('開始新遊戲').waitFor();if(w===390||w===1280||w===844)await shot('title');await note('true-no-save-title',{buttons:await visible(),state:await state()});
await action('new-character',()=>btn('開始新遊戲').click(),()=>btn('女主角').waitFor());if(w===390||w===1280)await shot('character');
await action('choose-character',()=>btn('女主角').click(),mapReady);await p.waitForTimeout(600);await note('new-plaza',{state:await state(),buttons:await visible(),network:await metrics()});await shot('plaza');
await action('role',()=>shortcut('role').click(),()=>p.locator('[data-panel="role"]').waitFor({state:'visible'}));await note('role-controls',{buttons:await visible()});if(w===390||w===844)await shot('role');
await p.locator('.imm-dialog-head button').first().click();
await action('tasks',()=>shortcut('tasks').click(),()=>p.locator('[data-panel="tasks"]').waitFor({state:'visible'}));await note('task-controls',{buttons:await visible(),text:(await p.locator('.imm-dialog-body').innerText()).slice(0,850)});if(w===390||w===844)await shot('task');
await p.locator('.imm-dialog-head button').first().click();
await shortcut('menu').click();await note('menu',{buttons:await visible()});
await action('world-select',()=>btn('跨院傳送').click(),()=>p.locator('[data-world-destination="academy-01"]').waitFor({state:'visible'}));await action('transfer-academy01',()=>p.locator('[data-world-destination="academy-01"]').click(),async()=>{await mapReady();await p.waitForFunction(()=>document.body.innerText.includes('數學學院'));});
await p.waitForTimeout(600);await note('academy01',{state:await state(),network:await metrics()});if(w===390||w===844)await shot('academy');
await action('reload-formal-resume',()=>p.reload({waitUntil:'domcontentloaded'}),mapReady);await p.waitForTimeout(600);await note('resume',{state:await state(),network:await metrics(),buttons:await visible()});if(w===390)await shot('resume');
r.ok=true;
}catch(e){r.failure=String(e);console.error(w,h,r.failure);try{await shot('failed');await note('failure-state',{buttons:await visible(),body:(await p.locator('body').innerText()).slice(0,500),state:await state()});}catch{}}
finally{await ctx.close();save()}
}
await browser.close();server.close();
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
