// Independent browser acceptance in the full development center; player input only.
// Run: CHROME_BIN=/path/to/chromium node tests/interaction/batch5B-review2.browser.cjs plan=/path/to/plan.json out=/tmp/shot-dir
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../..');
const opts=Object.fromEntries(process.argv.slice(2).map(x=>x.split('=')));
const planPath=opts.plan||'/tmp/b5breview2-plan.json',out=opts.out||'/tmp/b5breview2-play';
const mime={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.aac':'audio/aac','.m4a':'audio/mp4'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();if(p.endsWith('/favicon.ico'))return res.writeHead(204).end();try{if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');const s=fs.statSync(p);res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.setHeader('Content-Length',s.size);fs.createReadStream(p).pipe(res);}catch{res.writeHead(404).end();}});
const snap=async (page,full=true)=>page.evaluate(full=>{const m=document.querySelector('.iw-game-mount'),f=document.querySelector('.iw-game-frame');
const buttons=[...m.querySelectorAll('button')].map((b,i)=>({i,t:b.innerText,aria:b.getAttribute('aria-label'),disabled:b.disabled,visible:!!b.getBoundingClientRect().width&&!!b.getBoundingClientRect().height}));
return {...(full?{guide:f.querySelector('.iw-player-guide').innerText,buttons}:{}),text:m.innerText,result:f.getAttribute('data-result'),scrollWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,boardWidth:m.getBoundingClientRect().width};},full);
(async()=>{const plan=JSON.parse(fs.readFileSync(planPath));fs.mkdirSync(out,{recursive:true});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
const errors=[],httpErrors=[],network=[],results=[];
const context=await browser.newContext({viewport:{width:1366,height:900},hasTouch:true,isMobile:false});const page=await context.newPage();let activeKey='';
page.on('pageerror',e=>errors.push({key:activeKey,error:String(e)}));
page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico')&&!r.url().endsWith('/release-info.json'))httpErrors.push([r.status(),r.url()]);if(r.url().includes('/tools/interaction')||/witness/i.test(r.url()))network.push(r.url());});
try{
await page.goto('http://127.0.0.1:'+server.address().port+'/web/development-center/#interaction');
await page.locator('[data-kind=challenge]').click();
for(const challenge of plan){
const [version,academy]=challenge.key.split(':'),id=version.split('-')[0],viewport=challenge.viewport||'desktop';
const vp={desktop:[1366,900],portrait:[390,844],landscape:[844,390]}[viewport];
activeKey=challenge.key;await page.setViewportSize({width:vp[0],height:vp[1]});
let before=null,history=[];
try{await page.locator('.iw-picker [data-game="'+id+'"]').click();await page.locator('.iw-picker [data-version="'+version+'"]').click();await page.locator('.iw-picker [data-academy="'+academy+'"]').click();
const mount=page.locator('.iw-game-mount');await mount.waitFor();before=await snap(page);
for(const act of challenge.actions){
if(act==='help'){await page.locator('.iw-guide-more summary').click();await page.locator('.iw-guide-hint summary').click();history.push({act,guide:await page.locator('.iw-player-guide').innerText()});continue;}
if(act.boardTap){const c=mount.locator(act.boardTap.selector).first();await c.scrollIntoViewIfNeeded();const b=await c.boundingBox();const x=b.x+b.width*act.boardTap.x,y=b.y+b.height*act.boardTap.y;if(viewport==='desktop')await page.mouse.click(x,y);else await page.touchscreen.tap(x,y);history.push({act,snapshot:await snap(page,false)});continue;}
if(act.svgState){const html=await mount.locator(act.svgState).evaluate(x=>x.innerHTML);history.push({act,svgSHA:require('node:crypto').createHash('sha256').update(html).digest('hex'),snapshot:await snap(page,false)});continue;}
if(act.visibleSvg){const svg=await mount.locator(act.visibleSvg).evaluate(x=>[...x.querySelectorAll('g[transform]')].map(g=>g.getAttribute('transform')));history.push({act,svg,snapshot:await snap(page,false)});continue;}
if(act.meter){const value=await mount.locator('progress').evaluate(p=>({value:p.value,max:p.max}));history.push({act,value,snapshot:await snap(page,false)});continue;}
if(act.key){await page.keyboard.press(act.key);history.push({act,snapshot:await snap(page,false)});continue;}
if(act.guardPair){ // Two normal visible player taps, no slow actionability retries while clock runs.
 const boxes=await page.evaluate(({center,aim})=>{const c=document.querySelector('[data-d49-center="'+center+'"]'),a=document.querySelector('[data-d49-aim="'+aim+'"]');
 const visible=el=>{const r=el.getBoundingClientRect();return r.top>80&&r.bottom<innerHeight&&r.left>=0&&r.right<=innerWidth;};
 if(!visible(c)||!visible(a))a.scrollIntoView({block:'center',behavior:'instant'});return [c,a].map(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
 },act.guardPair);
 for(const b of boxes){if(viewport==='desktop')await page.mouse.click(b.x,b.y);else await page.touchscreen.tap(b.x,b.y);}
 history.push({act,snapshot:await snap(page,false),boxes});continue;
}
if(act.motionRelease){ // Read only the public motion HUD, then physically press release at normal real time.
 const b=mount.locator('[data-b46=release]');await b.scrollIntoViewIfNeeded();const box=await b.boundingBox();
 await page.waitForFunction(({direction,min})=>{const text=document.querySelector('.b46-motion')?.textContent||'';const h=text.match(/水平\s*(向右|向左)\s*([0-9.]+)/);return !!h&&h[1]===direction&&Number(h[2])>=min;},act.motionRelease,{timeout:10000});
 const before=await mount.locator('.b46-motion').innerText();if(viewport==='desktop')await page.mouse.click(box.x+box.width/2,box.y+box.height/2);else await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 history.push({act,before,snapshot:await snap(page,false)});continue;
}
if(act.waitClock!==undefined){ // Wait on the publicly displayed real clock, never advance time artificially.
 await page.waitForFunction(t=>{const m=document.querySelector('.iw-game-mount'),f=document.querySelector('.iw-game-frame');const hit=m?.innerText.match(/時間\s*([0-9.]+)秒/);return !!f?.getAttribute('data-result')||!!hit&&Number(hit[1])>=t;},act.waitClock,{timeout:10000});
 history.push({act,snapshot:await snap(page,false)});continue;
}
if(act.waitMs){await page.waitForTimeout(act.waitMs);history.push({act,snapshot:await snap(page,false)});continue;}
if(act.waitFor){await page.waitForFunction(({selector,text})=>document.querySelector(selector)?.textContent.includes(text),act.waitFor,{timeout:15000});history.push({act,snapshot:await snap(page,false)});continue;}
if(act.drag){const from=mount.locator(act.drag.from).first(),to=mount.locator(act.drag.to).first();await from.scrollIntoViewIfNeeded();await to.scrollIntoViewIfNeeded();const b1=await from.boundingBox(),b2=await to.boundingBox();const x=b1.x+b1.width/2,y=b1.y+b1.height/2,u=b2.x+b2.width/2,v=b2.y+b2.height/2;if(viewport==='desktop'){await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(u,v,{steps:6});await page.mouse.up();}else {const cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(u-x)*i/6,y:y+(v-y)*i/6}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}history.push({act,snapshot:await snap(page,false)});continue;}
if(act.fill){await mount.locator(act.fill.selector).fill(String(act.fill.value));history.push({act,snapshot:await snap(page,false)});continue;}
let control=typeof act==='number'||Number.isInteger(act.index)?mount.locator('button').nth(typeof act==='number'?act:act.index):mount.locator(act.selector??act).first();
await control.scrollIntoViewIfNeeded({timeout:2500});const box=await control.boundingBox();const label=await control.evaluate(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),disabled:e.disabled}));
if(act.physical){if(viewport==='desktop')await page.mouse.click(box.x+box.width/2,box.y+box.height/2);else await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);}
else if(viewport==='desktop')await control.click({timeout:2500});else await control.tap({timeout:2500});
history.push({act,label,snapshot:await snap(page,false)});
}
const after=await snap(page);if(opts.shots!=='off')await page.locator('.iw-game-frame').screenshot({path:path.join(out,viewport+'-'+version+'-'+academy+'.png'),animations:'disabled'});
results.push({key:challenge.key,viewport,before,history,after});
}catch(e){results.push({key:challenge.key,viewport,error:String(e),before,history,after:await snap(page).catch(()=>null),current:await page.locator('#interaction-workshop').innerText().catch(()=>null)});}

}
console.log(JSON.stringify({browser:await browser.version(),results,errors,httpErrors,network},null,2));
if(errors.length||httpErrors.length||network.length||results.some(r=>r.error))process.exitCode=1;
if(opts.expect==='success'&&results.some(r=>r.after?.result!=='success'))process.exitCode=1;
}finally{await browser.close();await new Promise(ok=>server.close(ok));}})().catch(e=>{console.error(e);process.exitCode=1});
