// Targeted real-browser harness for the exact production mount API; not a deployed site.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const out=process.env.OUT_DIR||'/tmp/realtime-evidence';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><link rel=stylesheet href="/web/development-center/interaction-realtime.css"><style>body{margin:0;padding:10px;background:#111e24;font:15px system-ui,sans-serif;color:#e9d7b1}main{max-width:900px;margin:auto}button{font:inherit}[hidden]{display:none}</style><main id=host></main><script type=module>
import {games} from '/src/interaction/challenge/batch1-realtime.mjs';
window.mountGame=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.sound=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector('main'),versionId,academyId,onResult:r=>window.results.push(r),playSound:s=>window.sound.push(s)});};
window.get=()=>window.mounted?.getState();
</script></html>`;
const mime={'.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
function serve(){return new Promise(ok=>{const s=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}
 const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}
 if(p.endsWith('favicon.ico')){w.statusCode=204;return w.end();}
 try{const b=fs.readFileSync(p);w.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');w.end(b);}catch(e){w.statusCode=404;w.end('not found');}});
 s.listen(0,'127.0.0.1',()=>ok(s));});}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const s=await serve(),browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const page=await browser.newPage({viewport:{width:1366,height:900}});const errors=[],checks=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url())});
 const core=await import('../../tools/interaction/realtime-witness.mjs');
 const state=()=>page.evaluate(()=>window.get());
 const control=x=>page.locator('[data-control='+x+']');
 const rect=()=>page.locator('.igr-board').boundingBox();
 const mount=async(id,v,a)=>{await page.evaluate(([id,v,a])=>mountGame(id,v,a),[id,v,a]);await page.locator('.igr-board').waitFor();};
 const record=(name,value)=>{checks.push({name,...value});console.log(name,value)};
 const waitTick=async tick=>page.waitForFunction(t=>get().tick>=t||get().outcome,tick,{timeout:30000});
 const cdp=await page.context().newCDPSession(page);
 let touch=false;
 async function pressCanvas(x,y=250){
  const b=await rect(),px=b.x+b.width*x/480,py=b.y+b.height*y/390;
  if(touch){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:px,y:py}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else await page.mouse.move(px,py);
 }
 async function dragCanvas(from,to){const b=await rect();const a={x:b.x+b.width*from/480,y:b.y+b.height*.74},z={x:b.x+b.width*to/480,y:a.y};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[z]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 async function tapControl(n){
  if(!touch)return control(n).click();
  const r=await control(n).boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function setViewport(w,h,isTouch){
  await page.setViewportSize({width:w,height:h});touch=isTouch;await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:isTouch,maxTouchPoints:1});}
 async function geometry(name){const g=await page.evaluate(()=>{const r=document.querySelector('.igr-board').getBoundingClientRect();return {width:r.width,height:r.height,overflow:document.documentElement.scrollWidth>innerWidth,canvasRight:r.right,view:innerWidth};});
 assert.equal(g.overflow,false);assert.ok(g.width>240);assert.ok(g.canvasRight<=g.view+1);record(name,g);}
 async function lane(v,a,choices,name){
  await mount('C08',v,a);await geometry(name+' geometry');await tapControl('start');
  for(let i=0;i<choices.length;i++){await waitTick(i*240+40);assert.ok(!(await state()).outcome);await tapControl('lane'+choices[i]);
   if(i===1){await tapControl('pause');const before=(await state()).tick;await page.waitForTimeout(450);const after=(await state()).tick;assert.equal(after,before);assert.ok(await page.locator('.igr-veil').isVisible());assert.match(await page.locator('.igr-preview').textContent(),/繼續後顯示/);await page.screenshot({path:path.join(out,'realtime-'+name+'-paused.png'),type:'png'});await tapControl('pause');}
   if(i===2)await page.screenshot({path:path.join(out,'realtime-'+name+'.png')});
  }
  await page.waitForFunction(()=>!!get().outcome,undefined,{timeout:15000});
  const st=await state();assert.equal(st.outcome,'success');assert.equal(await page.evaluate(()=>window.results.length),1);
  record(name,{outcome:st.outcome,tick:st.tick,counts:st.collected,resolved:st.resolved});
  await tapControl('reset');assert.equal((await state()).tick,0);assert.equal((await state()).started,false);
 }
 async function brick(v,a,name){
  await mount('C17',v,a);await geometry(name+' geometry');if(touch){await dragCanvas(100,180);const d=await state();assert.ok(Math.abs(d.target-180)<3);record(name+' single finger drag',{target:d.target});await tapControl('reset');await page.waitForFunction(()=>get().paddle===240,undefined,{timeout:2000});assert.equal((await state()).paddle,240);}
  const initial=core.selectBrickWitnessServe(await state());await pressCanvas(initial.x);
  let st=await state();assert.ok(Math.abs(st.paddle-initial.x)<3);
  await tapControl('start');
  let choices=0;
  while(!(st=await state()).outcome&&choices<10){
   if(st.waiting){const q=core.selectBrickWitnessServe(st);await pressCanvas(q.x);await tapControl('start');await page.waitForTimeout(40);st=await state();}
   const select=core.selectBrickWitnessTarget(st);
   await pressCanvas(select.center);
   let afterAim=await state();assert.ok(Math.abs(afterAim.target-select.center)<3);
   if(choices===0){await page.waitForTimeout(400);await page.screenshot({path:path.join(out,'realtime-'+name+'.png')});}
   let previous=afterAim.contactCount;let targetTick=select.pred?.tick??st.tick+900;
   await page.waitForFunction(({previous,targetTick})=>get().outcome||get().waiting||get().events.some(e=>e.type==='paddle'&&e.tick>targetTick-3)||get().tick>targetTick+20,{previous,targetTick},{timeout:30000});
   choices++;
  }
  st=await state();record(name,{outcome:st.outcome,tick:st.tick,remaining:st.bricks.filter(x=>x.alive).length,balls:st.ballsLeft,choices,events:st.events.filter(e=>e.type==='paddle'||e.type==='brick')});
  assert.equal(st.outcome,'success');assert.equal(st.bricks.filter(x=>x.alive).length,0);
  assert.equal(await page.evaluate(()=>window.results.length),1);await tapControl('reset');assert.ok((await state()).waiting);assert.equal((await state()).tick,0);
 }
 try{
  await page.goto('http://127.0.0.1:'+s.address().port+'/');await page.waitForFunction(()=>typeof mountGame==='function');
  if(process.env.PART==='visual'){await setViewport(1366,900,false);await mount('C08','C08-1','15');await tapControl('start');await waitTick(70);await tapControl('lane1');await page.screenshot({path:path.join(out,'realtime-desktop-lane-memory.png')});await tapControl('pause');await page.screenshot({path:path.join(out,'realtime-desktop-lane-memory-paused.png')});await mount('C17','C17-1','17');await pressCanvas(123);await tapControl('start');await waitTick(100);await page.screenshot({path:path.join(out,'realtime-desktop-brick-harbor.png')});record('visual capture',{viewport:[1366,900],rulesUnchanged:true});return;}
  if(!['portrait','drag'].includes(process.env.PART)){await setViewport(1366,900,false);
  await lane('C08-1','15',[1,0,1,2,2,2],'desktop-lane-memory');
  await brick('C17-1','17','desktop-brick-harbor');
  // A real miss in-browser: steer away from the forecast interception, not a fake result.
  await mount('C17','C17-1','17');await pressCanvas(123);await tapControl('start');
  const m=core.selectBrickWitnessTarget(await state());assert.ok(m.pred.x!==null);
  await pressCanvas(m.pred.x>240?58:422);
  await page.waitForFunction(()=>get().waiting&&get().ballsLeft===3,{}, {timeout:20000});
  record('desktop-brick actual miss',{ballsLeft:(await state()).ballsLeft});
  await tapControl('reset');assert.equal((await state()).ballsLeft,4);assert.equal((await state()).waiting,true);}
  await setViewport(390,844,true);
  if(process.env.PART!=='drag')await lane('C08-2','05',[1,2,2,0,1,0,2],'portrait-lane-earth');
  await brick('C17-2','12','portrait-brick-market');
  await setViewport(844,390,true);
  await mount('C08','C08-1','15');await geometry('landscape-lane');await tapControl('start');await waitTick(35);await page.screenshot({path:path.join(out,'realtime-landscape-lane.png')});
  // Test paused background contract with actual visibility event; set document.hidden for this deterministic test.
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
  let p=await state();await page.waitForTimeout(300);assert.equal((await state()).tick,p.tick);assert.equal((await state()).paused,true);assert.ok(await page.locator('.igr-veil').isVisible());
  await page.evaluate(()=>{delete document.hidden;});await tapControl('pause');
  await waitTick(p.tick+20);await tapControl('reset');assert.equal((await state()).tick,0);record('landscape background/frozen/reset',{tick:p.tick});
  await mount('C17','C17-2','12');await geometry('landscape-brick');await pressCanvas(200);await tapControl('start');await waitTick(50);
  await page.screenshot({path:path.join(out,'realtime-landscape-brick.png')});await tapControl('pause');const tick=(await state()).tick;await page.waitForTimeout(350);assert.equal((await state()).tick,tick);await tapControl('reset');assert.equal((await state()).tick,0);
  await page.evaluate(()=>mounted.dispose());assert.equal(await page.locator('.ig-realtime').count(),0);record('dispose',{rootCount:0});
  assert.deepEqual(errors,[]);record('runtime errors',{errors});
 }finally{fs.writeFileSync(path.join(out,'realtime-browser.json'),JSON.stringify({engine:'Chromium '+await browser.version(),checks,errors},null,2));await browser.close();await new Promise(ok=>s.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1});
