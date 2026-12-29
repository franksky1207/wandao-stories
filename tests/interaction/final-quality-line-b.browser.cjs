/** C26 stale preview, C45 actual safety trade-off; ordinary buttons and pointer/focus only. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium,webkit}=require('playwright'),root=path.resolve(__dirname,'../..');
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));try{if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.html')?'text/html':p.endsWith('.json')?'application/json':p.endsWith('.css')?'text/css':p.endsWith('.webp')?'image/webp':'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
const out=process.env.OUT||'/tmp/final-quality-line-b';fs.mkdirSync(out,{recursive:true});const cases=[],errors=[],httpErrors=[];
const {witnessFor}=await import('../../tools/interaction/batch3-b-witness.mjs');
try{for(const [view,width,height] of [['small',375,667],['portrait',390,844],['landscape',844,390],['desktop',1366,900]].filter(v=>!process.env.VIEW||v[0]===process.env.VIEW)){
 const p=await browser.newPage({viewport:{width,height},hasTouch:view!=='desktop'});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))httpErrors.push([r.status(),r.url()]);});
 await p.goto('http://127.0.0.1:'+server.address().port+'/web/development-center/#interaction');await p.locator('[data-kind=challenge]').click();
 const select=async key=>{const[v,a]=key.split(':'),g=v.split('-')[0];await p.getByRole('searchbox',{name:'搜尋可玩玩法'}).fill(g);await p.locator('.iw-picker [data-game="'+g+'"]').click();await p.locator('.iw-picker [data-version="'+v+'"]').click();await p.locator('.iw-picker [data-academy="'+a+'"]').click();};
 const scope=()=>p.locator('.iw-game-mount'),state=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction().game);
 for(const key of (process.env.KEYS||'C26-1:05,C26-2:05').split(',')){
  await select(key);let s=scope(),cell=s.locator('[data-cell]').first(),tray=s.locator('[data-piece]').first();await p.mouse.move(0,0);await cell.focus();assert(await s.locator('.preview,.preview-bad').count()>0);const before=await state();await tray.evaluate(e=>e.focus({preventScroll:true}));assert.equal(await s.locator('.preview,.preview-bad').count(),0,JSON.stringify(await p.evaluate(()=>({active:document.activeElement?.outerHTML.slice(0,100),focus:document.hasFocus()}))));assert.deepEqual((await state()).moves,before.moves);
  if(view==='desktop'){await cell.hover();assert(await s.locator('.preview,.preview-bad').count()>0);await tray.hover();assert.equal(await s.locator('.preview,.preview-bad').count(),0);}
  const w=witnessFor(key);const actions=w.actions??w;for(const a of actions){if(a.type==='select')await s.locator('[data-piece="'+a.p+'"]').click();else if(a.type==='place')await s.locator('[data-zone="'+a.zone+'"][data-cell="'+a.i+'"]').click();else await s.locator('[data-action="'+a.type+'"]').click();}
  assert((await state()).result?.success,key+' witness');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await s.screenshot({path:out+'/'+view+'-'+key.replace(':','-')+'.jpg',type:'jpeg'});await s.locator('[data-action=reset]').click();cases.push({view,key,staleCleared:true,win:true});
 }
 if(!process.env.ONLY_C26){await select('C45-1:20');const s=scope();
 for(const [surface,power,success] of [['late',3.05,false],['near',3.05,true],['smooth',2.7,true]]){
  await s.locator('[data-action=surface][data-value='+surface+']').click();await s.locator('[data-action=power][data-value="'+power+'"]').click();await s.locator('[data-action=go]').click();
  await p.waitForFunction(()=>!!window.WandaoDevelopmentCenter.getInteraction().game.outcome,{timeout:20000});const st=await state();assert.equal(st.outcome,success?'success':'failure');assert(await s.locator('.hud').textContent().then(t=>t.includes('安全線')));await s.screenshot({path:out+'/'+view+'-C45-'+surface+'.jpg',type:'jpeg'});cases.push({view,key:'C45-1:20',surface,power,success,stop:st.x[0],speed:st.safetyCross.v});await s.locator('[data-action=reset]').click();
 }
 }
 await p.close();fs.writeFileSync(out+'/report.json',JSON.stringify({cases,errors,httpErrors},null,2));
}
assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exit(1);});
