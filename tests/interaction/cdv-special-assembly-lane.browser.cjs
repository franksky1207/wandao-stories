// Normal player control events on independent external configurations.
const fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),rows=JSON.parse(fs.readFileSync(path.join(__dirname,'cdv-special-assembly-lane-fixtures.json'))),evidence=[];
const server=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('content-type','text/html');return w.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main id="game"></main>')}const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end()}try{w.setHeader('content-type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.css')?'text/css':p.endsWith('.webp')?'image/webp':'application/octet-stream');w.end(fs.readFileSync(p))}catch{w.statusCode=404;w.end()}});
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:'+server.address().port);await p.clock.install();
const click=sel=>p.evaluate(sel=>{const e=document.querySelector('#game '+sel);if(!e||e.disabled)throw Error('invalid UI selector '+sel);if(e.click)e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true}));},sel),state=()=>p.evaluate(()=>handle.getState()),attr=(k,v)=>'[data-'+k+'='+JSON.stringify(String(v))+']';
const tick=async target=>{for(let n=0;n<1000;n++){const s=await state();if(s.tick>=target||s.outcome)return s;await p.clock.runFor(50);}throw Error('clock bound exceeded')};
const reset=async()=>p.evaluate(()=>{handle.reset();results=[]});
const done=s=>s.result?.success===true||s.outcome==='success'||s.status==='success';
for(const row of rows){if(process.env.ONLY&&!process.env.ONLY.split(',').includes(row.versionId))continue;
try{
const initial=await p.evaluate(async row=>{const m=await import('/src/interaction/challenge/'+row.module+'.mjs'),g=m.games.find(g=>g.id===row.versionId.split('-')[0]);window.results=[];window.resets=0;window.handle?.dispose();window.handle=g.mount({container:document.querySelector('#game'),versionId:row.versionId,academyId:row.academyId,config:row.config,configId:'isolated-'+row.versionId,revision:1,assetURL:q=>'/'+q,onResult:r=>results.push(r),onReset:()=>resets++,playSound:()=>{}});return handle.getState()},row);
assert.ok(!done(initial),'no initial success');
let negative;
if(row.versionId.startsWith('C08')){
 await click('[data-control=start]');await tick(40);await click(attr('control','lane'+row.config.obstacles[0][0]));await tick(row.config.period+1);negative=await state();assert.equal(negative.outcome,'failure');
}else if(row.versionId==='C32-1'){
 await click(attr('route','S-A'));negative=await state();assert.equal(negative.location,initial.location);assert.equal(await p.locator('.ia-feedback').getAttribute('data-type'),'failure');negative.feedback=await p.locator('.ia-feedback').innerText(); // selected route fails due to missing ability
}else{
 await click('[data-complete]');negative=await state();assert.equal(negative.result?.success,false);
}
const badResults=await p.evaluate(()=>results.slice());assert.ok(!badResults.some(r=>r.success),'no negative success');
await reset();assert.ok(!done(await state()),'retry clears outcome');
if(row.versionId.startsWith('C08')){
 await click('[data-control=start]');for(let i=0;i<row.choices.length;i++){await tick(i*row.config.period+40);await click(attr('control','lane'+row.choices[i]));}await tick(row.choices.length*row.config.period+5);
}else if(row.versionId==='C32-1'){
 for(const a of row.actions){for(const [slot,id] of Object.entries(a))if(slot!=='edge')await click(attr('slot',slot)+attr('part',id));await click(attr('route',a.edge));}
}else if(row.versionId==='C32-2'){
 for(const [i,a] of row.actions.entries()){await click(attr('machine',i));for(const [slot,id] of Object.entries(a.parts))await click(attr('slot',slot)+attr('part',id));await p.locator('#game [data-control]').fill(String(a.control));}await click('[data-complete]');
}else{
 for(const [beat,actions] of row.actions.entries())for(const [track,id] of actions.entries())if(id){await click(attr('beat',beat)+attr('track',track));await click(attr('action',id));}
 await click('[data-complete]');
}
const win=await state();assert.ok(done(win),'real UI success '+JSON.stringify(win.result??win.outcome));assert.equal(await p.evaluate(()=>results.filter(r=>r.success).length),1);
await reset();const retried=await state();assert.ok(!done(retried));const disposed=await p.evaluate(()=>{handle.dispose();return document.querySelector('#game').childElementCount===0});assert.ok(disposed);
evidence.push({versionId:row.versionId,academyId:row.academyId,actualPlayerSuccess:true,actualNegative:true,negativeOutcome:negative.result??negative.outcome??negative.last,negativeCallbacks:badResults,successOutcome:win.result??win.outcome,reset:true,disposed});console.log(row.versionId,'PASS');
}catch(e){evidence.push({versionId:row.versionId,error:String(e.message)});console.log(row.versionId,'FAIL',e.message);await p.evaluate(()=>{window.handle?.dispose();document.querySelector('#game').replaceChildren()});}
}
const report={browser:b.version(),results:evidence,errors};fs.writeFileSync(process.env.OUT_JSON||'/tmp/cdv-special-assembly-lane.json',JSON.stringify(report,null,2));assert.equal(evidence.filter(e=>e.actualPlayerSuccess&&e.actualNegative&&e.reset&&e.disposed).length,evidence.length);assert.deepEqual(errors,[]);
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
