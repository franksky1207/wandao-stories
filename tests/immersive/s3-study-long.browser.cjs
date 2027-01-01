const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.S3_A_EVIDENCE||'/tmp/s3-a-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>{res.end()}).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const p=await browser.newPage({viewport:{width:Number(process.env.S12_A_WIDTH||1280),height:Number(process.env.S12_A_HEIGHT||900)}}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')console.error('console',m.text())});const state=()=>p.evaluate(()=>p2.state()?.state),stats=()=>p.evaluate(()=>p2.stats()),btn=n=>p.getByRole('button',{name:n,exact:true}),until=async(fn,msg,ms=50000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(100)}throw Error(msg+' '+JSON.stringify(await stats()))};
try{await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/p2-fixture.html',{waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'map');await p.locator('[data-imm-shortcut=menu]').click();await p.getByRole('button',{name:'前往研習'}).click();await p.locator('.study-planner').waitFor({state:'visible'});await btn('依能力研習').click();
const options=p.locator('.study-planner-option');const names=await options.locator('strong').allTextContents();assert(names.length>=2);
await options.nth(0).getByRole('button',{name:'加入 1 次'}).click();
await options.nth(1).getByRole('button',{name:'加入 1 次'}).click();
await btn('感知').click();
await options.nth(0).getByRole('button',{name:'加入 1 次'}).click();
assert.equal(await p.locator('.study-planner-segment').count(),3);
const inputs=p.locator('.study-planner-segment input');
for(let i=0;i<3;i++){await inputs.nth(i).fill('15');await inputs.nth(i).press('Tab');}
assert.equal(await p.getByRole('button',{name:'確認並開始研習（45 次）'}).count(),1);
await p.screenshot({path:dir+'/plan45.png'});
const before=await state(),started=Date.now(),records=[];let lastKey='',lastProgress=0;
await p.getByRole('button',{name:'確認並開始研習（45 次）'}).click();
const untilDone=started+480000;
while(Date.now()<untilDone){
 const s=await state(),a=s?.activity,plan=s?.collections?.studyPlan,m=s?.collections?.studySummary;if(m?.done===45)break;
 const key=JSON.stringify([plan?.done,a?.id,s?.quotas?.study?.points,s?.location?.sceneId]);
 if(key!==lastKey){lastKey=key;const audio=await p.evaluate(()=>p2.audio());records.push({at:Date.now()-started,done:plan?.done??null,location:s?.location,quota:s?.quotas?.study,lock:a?.type==='study'?{id:a.id,count:a.payload.count,academyId:a.payload.academyId,great:a.payload.results.filter(Boolean).length}:null,audio,abilities:s?.abilities});fs.writeFileSync(dir+'/live-progress.json',JSON.stringify(records,null,2));if(plan?.done!==lastProgress){lastProgress=plan?.done;console.log('progress',lastProgress,Date.now()-started);}}
 await p.waitForTimeout(350);
}
const after=await state();const summary=after.collections.studySummary;assert(summary&&summary.done===45,JSON.stringify(after.collections));assert.equal(after.collections.studyPlan,null);assert(!after.collections.actions.ordered.some(x=>x.kind==='study'));assert.equal(summary.total,45);
assert(Date.now()-started>=225000);const deltas=Object.fromEntries(Object.entries(after.abilities).map(([k,v])=>[k,v-before.abilities[k]]));assert.deepEqual(deltas,summary.gains);assert.equal(Object.values(deltas).reduce((n,x)=>n+x,0),5*(45+summary.greatCount));
const locks=[...new Map(records.filter(x=>x.lock).map(x=>[x.lock.id,x.lock])).values()];assert.equal(locks.reduce((n,x)=>n+x.count,0),45);assert.equal(locks.reduce((n,x)=>n+x.great,0),summary.greatCount);assert(locks.every(x=>x.count<=10));assert.equal(new Set(locks.map(x=>x.academyId)).size,3);assert(after.location.sceneId.startsWith('bg-'+locks.at(-1).academyId));
await until(async()=>p.getByRole('heading',{name:'研習行程完成'}).isVisible(),'summary visible',30000);await p.screenshot({path:dir+'/summary45.png'});
const display=await p.getByRole('heading',{name:'研習行程完成'}).locator('..').innerText();assert.deepEqual(errs,[]);
const data={elapsedMs:Date.now()-started,before,after,summary,locks,records,display,errors:errs};fs.writeFileSync(dir+'/study45.json',JSON.stringify(data,null,2));console.log('PASS 45 actual studies',JSON.stringify({elapsedMs:data.elapsedMs,quota:after.quotas.study,summary,locks,location:after.location}));
}catch(e){console.error(e);console.log('errors',errs);await p.screenshot({path:dir+'/failure.png'});process.exitCode=1}
finally{await browser.close();server.close()}
})()
