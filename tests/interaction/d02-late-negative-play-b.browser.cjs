// Isolated browser evidence; never included in player release.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),rows=JSON.parse(fs.readFileSync(path.join(root,'tests/interaction/d02-late-configs.json')));
const doc='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><main id=game></main>';
const server=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc)}const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end()}try{w.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.webp')?'image/webp':'application/octet-stream');w.end(fs.readFileSync(p))}catch{w.statusCode=404;w.end()}});
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let browser;const evidence=[], negatives=JSON.parse(fs.readFileSync(path.join(__dirname,'d02-late-negative-b.json'))), traces=Object.fromEntries(JSON.parse(fs.readFileSync(process.env.CORE_JSON||'/tmp/d02late-results.json')).map(r=>[r.key,r.ops]));try{
browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port);await page.clock.install();
for(const row of rows){if(!Object.hasOwn(negatives,row.versionId+':'+row.academyId))continue;if(process.env.ONLY&&!process.env.ONLY.split(',').includes(row.versionId))continue;let played=false,playError=null;
const result=await page.evaluate(async row=>{
 const {games}=await import('/src/interaction/challenge/'+row.module),g=games.find(x=>x.versions.some(v=>v.id===row.versionId)),container=document.querySelector('#game');let resets=0,results=0;
 const mounted=g.mount({container,versionId:row.versionId,academyId:row.academyId,config:row.config,configId:'late-isolated-'+row.versionId,revision:1,assetURL:p=>'/'+p,playSound:()=>{},onReset:()=>resets++,onResult:()=>results++});
 const body=container.innerText;
 if(!body.includes(row.config.label))throw Error('external display identity missing '+row.versionId+' '+body.slice(0,200));
 const initial=mounted.getState();window.game=mounted;window.resultCount=()=>results;window.resetCount=()=>resets;
 const hidden=JSON.stringify(initial).includes('hiddenWorldIndex');
 return {hidden,initialStatus:initial.status??initial.phase??null};
},row);
const get=()=>page.evaluate(()=>game.getState()), click=async(sel)=>page.evaluate(sel=>{const e=document.querySelector('#game '+sel);if(!e||e.disabled)throw Error('unavailable action '+sel);if(typeof e.click==='function')e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true}));},sel),advance=ms=>page.clock.runFor(Math.ceil(ms)),wait=async(pred,max=15000)=>{for(let t=0;t<max;t+=50){const st=await get();if(pred(st))return st;await advance(50)}throw Error('timed operation did not finish')}, attr=(k,v)=>v===undefined||v===null?'':'[data-'+k+'='+JSON.stringify(String(v))+']',act=(a,k='action',field='id')=>click(attr(k,a.type)+attr(field,a.id??a.value??a.dir)+attr('delta',a.delta)), multi=(a,k,fields)=>click(attr(k,a.type)+fields.map(x=>attr(x,a[x])).join(''));
 const code=row.versionId.split('-')[0],key=row.versionId+':'+row.academyId,f=row.config;let counterexample=null,negativeError=null;
 const done=s=>s?.result||s?.outcome;
 async function runTrace(ops){
 switch(code){
 case'C07': for(const a of ops)await act(a);break;
 case'C18':await click('[data-control=start]');for(const [t,k] of ops){let n=await get();await advance(Math.max(0,t*1000-n.tick*1000/120));if(k)await click(attr('control','key-'+k));}await wait(done,5000);break;
 case'C19':for(const angle of ops){await page.evaluate(a=>{const e=document.querySelector('[data-b19=angle]');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}));},angle);await click('[data-b19=shoot]');await wait(s=>!s.flight);}break;
 case'C20':await click('[data-d20-start]');for(const d of ops){const old=await get();await click(attr('d20-dir',d));await wait(s=>s.beat>old.beat||s.result,6000)}break;
 case'C43':case'C69':for(const a of ops){if(a.ticks){const start=(await get()).tick;await wait(s=>s.tick>=start+a.ticks||s.result,5000)}else if(a.point)await click(attr('point',a.point.join(',')));else await act(a);}break;
 case'C45':case'C48':case'C36':case'C47':for(const [a,v] of ops){if(a==='wait')await wait(s=>s.phase===v||s.outcome);else {await click(attr('action',a)+attr('value',v));if(a==='go'&&['C36','C47'].includes(code))await wait(s=>s.phase!=='running');}}await wait(done);break;
 case'C46':if(f.mode==='arc'){await click('[data-b46=vx]'+attr('value',ops.vx));await click('[data-b46=vy]'+attr('value',ops.vy));await click('[data-b46=launch]')}else{await click('[data-b46=start]');await advance(ops.tick*1000/120);await click('[data-b46=release]')}await wait(done);break;
 case'C49':await click('[data-d49-start]');for(const [i,[t,c,a]] of ops.entries()){if(i>0){const prev=ops[i-1][0];await wait(s=>s.tick>=prev+12);if(c!==(await get()).center)await click(attr('d49-center',c));await click(attr('d49-aim',a));}await wait(s=>s.tick>=t||s.result)}await wait(done);break;
 case'C28':case'C29':case'C30':case'C39':case'C33':case'C68':for(const a of ops){if(done(await get()))break;await act(a)}break;
 case'C32':case'C34':case'C41':for(const a of ops)await act(a,'action','value');break;
 case'C35':case'C51':for(const a of ops){if(a.type==='resolve'){for(let i=0;i<150&&(await get()).phase==='running';i++)await click('[data-c=step]')}else await multi(a,'c',['from','to','slot','part','delta'])}break;
 case'C44':await click(attr('d44m-counter',ops));await click('[data-d44m-start]');await wait(done,25000);break;
 case'C64':case'C65':for(const a of ops)await multi(a,'c',['rope','hook','point','edge','leaf','axis','at']);break;
 case'C67':for(const v of ops){const [x,y,z]=v.split(',').map(Number);await click(attr('d67-layer',z));await click('.d67-grid-cell'+attr('x',x)+attr('y',y));}await click('[data-d67-submit]');break;
 case'C31':if(row.versionId==='C31-3'){for(const [id,v] of Object.entries(ops))await click('[data-action=phase]'+attr('value',id+':'+v));await click('[data-action=check]');}else{await click(attr('d314-p',ops.p));await click(attr('d314-r',ops.r));if(ops.reverse)await click('[data-d314-order="1"]');await click('[data-d314-start]');for(let i=0;i<30&&!(await get()).result;i++)await click('[data-d314-next]');}break;
 case'C60':for(const a of ops){if(a.type==='all'){for(let i=0;i<200&&!(await get()).result;i++)await click(attr('b60',(await get()).phase==='between'?'next':'step'));}else await multi(a,'b60',['command','index','delta']);}break;
 case'C37':case'C50':for(const a of ops){if(done(await get()))break;await multi(a,'b9',['source','dir','direction','ticks']);if(a.type==='run')await wait(s=>!s.pending||s.result);}break;
 case'C66':await click('[data-d662-start]');if(ops.delay>0)await advance(ops.delay*1000/120);const xy=await page.locator('.d662-board').evaluate((svg,p)=>{const v=new DOMPoint(p[0]*100,p[1]*100).matrixTransform(svg.getScreenCTM());return [v.x,v.y]},f.exit);await page.mouse.click(...xy);await wait(done);break;
 }
 }
 try{
 await runTrace(negatives[key]);const negative=await get();const failed=negative.result?.success===false||negative.outcome==='failure'||negative.status==='failure'||negative.type==='error'||negative.error===true;
 if(!failed)throw Error('negative state '+JSON.stringify({status:negative.status,result:negative.result,outcome:negative.outcome,feedback:negative.feedback,error:negative.error,type:negative.type}));
 counterexample={passed:true,result:negative.result??negative.outcome??null,feedback:negative.feedback??negative.last??null,callbacks:await page.evaluate(()=>resultCount())};
 await page.evaluate(()=>game.reset());let resetState=await get();if(resetState.result||resetState.outcome)throw Error('negative reset did not clear');
 const countAfterNegative=await page.evaluate(()=>resultCount());
 await runTrace(traces[key]);const s=await get();played=s.result?.success===true||s.outcome==='success';if(!played)throw Error('UI result '+JSON.stringify(s.result||s.outcome||s.status));if(await page.evaluate(()=>resultCount())!==countAfterNegative+1)throw Error('not one new reported result');
 }catch(e){playError=String(e.message);console.log('PLAY ERROR',row.versionId,playError);}
 const cleanup=await page.evaluate(()=>{const a=game.getState();game.reset();const b=game.getState();const reset=resetCount();game.dispose();return {domCleared:document.querySelector('#game').childElementCount===0,resets:reset,afterResult:b.result??b.outcome??null,beforeResult:a.result??a.outcome??null}});
 assert.equal(cleanup.domCleared,true);assert.equal(result.hidden,false);assert.ok(cleanup.resets>=1);assert.equal(cleanup.afterResult,null);
 evidence.push({versionId:row.versionId,academyId:row.academyId,...result,...cleanup,counterexample,played,playError});console.log(row.versionId,JSON.stringify({counterexample,played,...cleanup}));
}
fs.writeFileSync(process.env.OUT_JSON||'/tmp/d02-late-browser-play.json',JSON.stringify({browser:browser.version(),validated:evidence.length,played:evidence.filter(e=>e.played).length,negative:evidence.filter(e=>e.counterexample?.passed).length,errors,evidence},null,2));assert.deepEqual(errors,[]);assert.ok(evidence.every(e=>e.played&&e.counterexample?.passed),'all selected actual UI cases must pass');
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
