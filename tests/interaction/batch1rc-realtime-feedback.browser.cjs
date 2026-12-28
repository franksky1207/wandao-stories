/** Real browser UI failure branches, normal inputs only. Technical regression, not blind play. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/rc-realtime-failures';
const doc=`<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/web/development-center/interaction-realtime.css"><style>body{margin:0;padding:10px;background:#111e24;font:15px system-ui,sans-serif;color:#e9d7b1}main{max-width:900px;margin:auto}</style><main></main><script type=module>
import {games} from '/src/interaction/challenge/batch1-realtime.mjs';
window.mountGame=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector('main'),versionId,academyId,onResult:r=>window.results.push(r)});};window.get=()=>mounted.getState();
</script></html>`;
const mime={'.mjs':'text/javascript','.css':'text/css','.html':'text/html'};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const s=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}
  const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}
  if(p.endsWith('favicon.ico')){w.statusCode=204;return w.end();}
  try{w.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}});
 await new Promise(ok=>s.listen(0,'127.0.0.1',ok));
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const page=await b.newPage({viewport:{width:1366,height:900}}),errors=[],cases=[];
 page.on('pageerror',e=>errors.push(String(e)));
 const {selectBrickWitnessTarget}=await import('../../tools/interaction/realtime-witness.mjs');
 const {brickServe}=await import('../../src/interaction/challenge/batch1-realtime.mjs');
 const mount=async(id,v,a)=>{await page.evaluate(([id,v,a])=>mountGame(id,v,a),[id,v,a]);await page.locator('.igr-board').waitFor();};
 const button=x=>page.locator('[data-control="'+x+'"]'),state=()=>page.evaluate(()=>get()),live=()=>page.locator('.igr-live').textContent();
 const screenshot=(label)=>page.screenshot({path:path.join(out,label+'.png'),fullPage:true});
 const tick=async t=>page.waitForFunction(t=>get().tick>=t||get().outcome,t,{timeout:30000});
 const complete=async (name,regex)=>{await page.waitForFunction(()=>!!get().outcome,undefined,{timeout:30000});const st=await state();assert.equal(st.outcome,'failure');assert.equal(await page.evaluate(()=>results.length),1);const text=await live();assert.match(text,regex);await screenshot(name);await button('reset').click();assert.equal((await state()).outcome,null);cases.push({name,text,terminalTick:st.tick,retry:true});};
 const aim=async x=>{const r=await page.locator('.igr-board').boundingBox();await page.mouse.move(r.x+r.width*x/480,r.y+r.height*.8);};
 try{
  await page.goto('http://127.0.0.1:'+s.address().port+'/');await page.waitForFunction(()=>typeof mountGame==='function');
  // Miss one lane choice naturally, no forced state or fake result.
  await mount('C08','C08-1','15');await button('start').click();await complete('C08-1-hit',/第 2 輪撞到中線.*沒有選新路/);
  await mount('C08','C08-1','15');await page.evaluate(()=>{document.querySelector('[data-control=start]').click();document.querySelector('[data-control=lane0]').click();document.querySelector('[data-control=lane2]').click();});assert.match(await live(),/已經選定/);await tick(250);await button('lane2').click();assert.match(await live(),/不能直接跨/);await button('reset').click();cases.push({name:'C08 input rejection',text:'duplicate and too far'});
  // Survive but purposely take unbalanced quota path; normal input.
  await page.setViewportSize({width:390,height:844});await mount('C08','C08-2','05');await button('start').click();
  const choices=[1,1,2,2,1,1,2];await page.evaluate(choices=>new Promise((resolve,reject)=>{const timer=setInterval(()=>{const s=get();if(s.outcome){clearInterval(timer);return s.outcome==='failure'?resolve():reject(Error('expected quota failure'));}if(!s.accepted)document.querySelector('[data-control=lane'+choices[s.beat]+']').click();},10);setTimeout(()=>{clearInterval(timer);reject(Error('lane timeout'));},25000);}),choices);
  await complete('C08-2-quota',/安全抵達終點.*△ 少 2 枚/);
  // Purposefully miss the intercept of each real served ball. Offline helper is used ONLY by test.
  for(const [v,a] of [['C17-1','17'],['C17-2','12']]){
   await page.setViewportSize({width:v==='C17-1'?1366:844,height:v==='C17-1'?900:390});await mount('C17',v,a);
   for(let i=0;i<4;i++){
    const before=await state();
    const proposed=[];for(let x=58;x<=422;x+=28){const trial=structuredClone(before);trial.paddle=x;trial.target=x;trial.ball.x=x;brickServe(trial);const m=selectBrickWitnessTarget(trial);if(m.pred.x!==null)proposed.push({x,hits:before.bricks.filter(q=>q.alive).length-m.pred.state.bricks.filter(q=>q.alive).length});}
    proposed.sort((a,b)=>a.hits-b.hits);assert(proposed.length);
    await aim(proposed[0].x);await button('start').click();
    const st=await state();const m=selectBrickWitnessTarget(st);assert.ok(m.pred.x!==null,JSON.stringify({v,i,paddle:st.paddle,bricks:st.bricks.filter(q=>q.alive).length}));
    await aim(m.pred.x>240?58:422);
    await page.waitForFunction(n=>get().ballsLeft===n||get().outcome,3-i,{timeout:30000});
    if(i<3){assert.match(await live(),new RegExp('還剩 '+(3-i)+' 球'));assert.equal((await state()).waiting,true);}
   }
   await complete(v+'-empty-balls',/四球已用完，還有 \d+ 塊磚/);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:await b.version(),cases,errors},null,2));
 }finally{await b.close();await new Promise(ok=>s.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1});
