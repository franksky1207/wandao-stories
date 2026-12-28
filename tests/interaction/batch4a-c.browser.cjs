/** Actual C22 mount UI per pair, plus representative portrait/landscape physical pointer/touch. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b4ac-evidence';
const doc='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{background:#15202a;color:#eee;font:16px system-ui;margin:0;padding:10px}main{max-width:790px;margin:auto}</style><main></main><script type=module>import {games} from "/src/interaction/challenge/batch4a-c.mjs";window.mount=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.sounds=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector("main"),versionId,academyId,onResult:r=>results.push(r),playSound:s=>sounds.push(s)});};window.state=()=>mounted.getState();</script>';
(async()=>{
 fs.mkdirSync(out,{recursive:true});const server=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}if(r.url.startsWith('/favicon')){w.statusCode=204;return w.end();}const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}try{w.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const errors=[],cases=[];
 const {listFixtures,getFixture,flowMass}=await import('../../src/interaction/challenge/batch4a-c.mjs');
 const {witnessFor}=await import('../../tools/interaction/batch4a-c-witness.mjs');
 const viewkeys={portrait:['C22-1:37','C22-2:09','C22-3:05','C22-4:16'],landscape:['C22-1:06','C22-2:07','C22-3:40','C22-4:40']};
 try{
  const p=await browser.newPage({viewport:{width:1366,height:900},hasTouch:true});p.on('pageerror',e=>errors.push(String(e)));
  for(const [view,w,h,mobile] of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]].filter(x=>!process.env.VIEW_FILTER||x[0]===process.env.VIEW_FILTER)){
   await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   const button=async selector=>{const b=p.locator(selector);if(mobile)await b.tap();else await b.click();};
   const action=async a=>{let sel='[data-b4c="'+a.type+'"]';for(const field of ['side','id','gate','value','from','slot','service'])if(a[field]!==undefined)sel+='[data-'+field+'="'+(a[field]===null?'none':a[field])+'"]';await button(sel);};
   const get=()=>p.evaluate(()=>state()),msg=()=>p.locator('.b4c-msg').textContent();
   for(const key of listFixtures().filter(k=>(view==='desktop'||viewkeys[view].includes(k))&&(!process.env.CASE_FILTER||k.startsWith(process.env.CASE_FILTER)))){
    const f=getFixture(key),[v,a]=key.split(':');await p.evaluate(([v,a])=>mount('C22',v,a),[v,a]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await button('[data-action=pause]');assert.equal((await get()).paused,true);await button('[data-action=pause]');assert.equal((await get()).paused,false);
    const extra={};if(f.mode==='rounds'){
     if(key.endsWith('37')){await action({type:'select',id:'梁'});await action({type:'allocate',side:1});assert.match(await msg(),/不可拆/);}
     else{await action({type:'select',id:'箱乙'});await action({type:'allocate',side:1});assert.match(await msg(),/相容/);}
     assert.deepEqual((await get()).counts,[0,0]);await button('[data-action=reset]');
    }else if(f.prefix==='consume'){
     for(let i=0;i<3;i++)await action({type:'batch',side:0});assert.equal((await get()).result.success,false);assert.match(await msg(),/差/);extra.prefixFailure=true;await button('[data-action=reset]');
    }else if(f.prefix==='clear'){
     await action({type:'select',id:'普通甲'});await action({type:'allocate',side:0});await action({type:'select',id:'普通乙'});await action({type:'allocate',side:0});assert.equal((await get()).result.success,false);assert.match(await msg(),/前綴/);extra.prefixFailure=true;await button('[data-action=reset]');
    }else if(f.mode==='flow'){
     const mass=flowMass(await get());await action({type:'gate',gate:'A',value:'stop'});for(let i=0;i<=f.bufferCap[0];i++)await action({type:'pulse'});assert.match(await msg(),/關閉/);assert.deepEqual(flowMass(await get()),mass);await action({type:'feed'});await action({type:'return',from:'a'});assert.deepEqual(flowMass(await get()),mass);extra.conservation=true;await button('[data-action=reset]');
     if(key.endsWith('40')){await action({type:'gate',gate:'A',value:'B'});await action({type:'pulse'});await action({type:'pulse'});await action({type:'pulse'});assert.match(await msg(),/不收/);assert.deepEqual(flowMass(await get()),mass);extra.compatBlocked=true;await button('[data-action=reset]');}
    }else if(f.mode==='demand'){
     const wrong=key.endsWith('16')?['fish','shade']:['flat','slim'];for(let i=0;i<wrong.length;i++)await action({type:'place',slot:i,service:wrong[i]});await action({type:'start'});for(const x of f.visitors)await action({type:'visit'});assert.equal((await get()).result.success,false);assert.match(await msg(),/必要訪客/);extra.autonomyFailure=true;await button('[data-action=reset]');
    }
    const witness=witnessFor(key),snapshotAt=f.mode==='flow'?Math.min(9,witness.length-1):f.mode==='demand'?Math.min(3,witness.length-1):Math.min(1,witness.length-1);
    for(const [i,a] of witness.entries()){
     await action(a);if(i===snapshotAt)await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});
     if(f.mode==='flow')assert.deepEqual(flowMass(await get()),f.source.map(x=>x.id).sort());
    }
    const s=await get();assert.equal(s.result?.success,true,key+' '+JSON.stringify(s));assert.match(await msg(),/成功/);assert.equal(await p.evaluate(()=>results.length>=1&&results.at(-1).success),true);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await button('[data-action=reset]');assert.equal((await get()).moves,0);assert.equal((await get()).result,null);
    cases.push({view,key,success:true,retry:true,pause:true,diagnostics:true,touch:mobile,steps:witness.length,...extra});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b4c').count(),0);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:await browser.version(),cases,errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1;});
