// Real ordinary study rolls; no fast-forward, forced outcome or direct award.
// A legal 23-study plan includes 14 contiguous math rolls (10+4 authority
// batches), a cross-academy segment and noncontiguous return. Reload uses the
// existing mandatory replay contract and confirms the preview is never durable.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.P5FINAL_STUDY_EVIDENCE||'/tmp/p5final-study';
fs.mkdirSync(dir,{recursive:true});const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const sum=(x,y)=>Object.fromEntries(Object.keys(x).map(k=>[k,x[k]+y[k]]));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
try{for(const kind of ['plan','recovery','cross-recovery','legacy']){
 if(process.env.P5FINAL_STUDY_CASE&&process.env.P5FINAL_STUDY_CASE!==kind)continue;
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await context.newPage(),errors=[],httpErrors=[],records=[],proof={kind,records,images:[],errors,httpErrors};
 const save=()=>fs.writeFileSync(path.join(dir,kind+'.json'),JSON.stringify(proof,null,2));
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))httpErrors.push([r.status(),r.url()])});
 const btn=n=>p.getByRole('button',{name:n,exact:true}),state=()=>p.evaluate(()=>p2.state()?.state),stats=()=>p.evaluate(()=>p2.stats());
 const until=async(fn,label,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){const value=await fn();if(value)return value;await p.waitForTimeout(100)}throw Error(label+' '+JSON.stringify(await stats()))};
 const observe=()=>p.evaluate(()=>{const s=p2.state()?.state,a=p2.stats()?.activityView,view=a?.presentation;return {s,elapsed:a?.elapsed,playing:a?.playing,view,progress:document.querySelector('.study-progress')?.textContent??'',visible:[...document.querySelectorAll('.study-gains:not([hidden]) .study-gain')].map(n=>n.textContent),sceneCount:a?.sceneCount,audio:a?.audio?.trackId,viewport:[innerWidth,innerHeight],art:(()=>{const d=document.querySelector('.study-stage')?.getBoundingClientRect();return d?[d.x,d.y,d.width,d.height]:null})(),doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollX,scrollY]}});
 const shot=async(name)=>{const f=kind+'-'+name+'.jpg';await p.screenshot({path:path.join(dir,f),type:'jpeg',quality:83});proof.images.push(f);save()};
 const check=(o)=>{const a=o.s?.activity,p=o.s?.collections.studyPlan,v=o.view;if(!o.playing||!a||a.id!==v?.batchId||p?.activeBatchId!==a.id)return false;
  const expected={...p.gains};for(const great of a.payload.results.slice(0,v.completedBatch))a.payload.axes.forEach((axis,i)=>expected[axis]+=(i?1:3)*(great?2:1));
  assert.equal(v.completedBatch,Math.min(a.payload.count,Math.floor(o.elapsed/5000)));
  assert.deepEqual(v.gains,expected);assert.equal(v.overallDone,p.done+v.completedBatch);assert.deepEqual(o.s.abilities,sum(p.beforeAbilities,p.gains)); // no transient result reaches the authoritative abilities.
  assert.deepEqual(o.visible,Object.entries(expected).filter(([,n])=>n>0).map(([k,n])=>k+' +'+n));assert.match(o.progress,new RegExp('第 '+v.academyNumber+'／'+v.academyTotal+' 次'));
  assert.deepEqual(o.doc,[...o.viewport,0,0]);return true;
 };
 try{
 if(kind==='legacy'){
  const url='http://127.0.0.1:'+server.address().port+'/tests/immersive/p5study-legacy-fixture.html';
  await p.goto(url+'?seed');await p.waitForFunction(()=>window.study?.getStats()?.state?.pending&&document.querySelector('.study-recover[open]'));
  assert.equal(await p.locator('.study-axes').isVisible(),false);const other=await context.newPage();await other.goto(url);await other.locator('.study-recover[open]').getByRole('button',{name:'繼續研習'}).click();await other.getByText('本次研習完成。',{exact:true}).waitFor({timeout:20000});
  await p.waitForFunction(()=>window.study?.getStats()?.state?.pending===null&&window.study.getStats().presentation===null&&!document.querySelector('.study-recover[open]'));
  assert(await p.locator('.study-axes').isVisible());assert(!await p.locator('.study-gains').isVisible());assert.match(await p.locator('.study-progress').innerText(),/另一視窗完成結算/);proof.final=await p.evaluate(()=>study.getStats());await shot('other-tab-settled');
  await other.evaluate(()=>study.dispose());await other.close();await p.evaluate(()=>study.dispose());assert.deepEqual(errors,[]);proof.pass=true;save();console.log('PASS legacy tab clears waiting recovery preview');continue;
 }
 const fixture=kind==='cross-recovery'?'p5study-cross-recovery-fixture.html?committed-prefix&zero':kind==='recovery'?'s3-study-recovery-fixture.html':'p2-fixture.html';await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/'+fixture,{waitUntil:'domcontentloaded'});
 await until(async()=> (await stats())?.ready,'map ready');
 if(kind==='cross-recovery'){
  const takeover=btn('接管遊戲進度'),recover=p.locator('.study-recover[open]');if(await takeover.isVisible())await takeover.click();
  await until(async()=> (await stats())?.writer&&await recover.isVisible(),'initial second locked batch recovery');
  const initial=await observe(),committed=initial.s.collections.studyPlan;assert.equal(committed.done,10);assert.equal(initial.s.activity.payload.count,4);assert.equal(initial.view.academyNumber,11);assert.equal(initial.view.academyTotal,14);assert.equal(initial.view.completedBatch,0);assert.deepEqual(initial.view.gains,committed.gains);
  proof.fixture='First ten settled via formal authority during isolated initial state creation; second four use actual animation/replay.';proof.prefix={gains:committed.gains,visible:initial.visible,progress:initial.progress,quota:initial.s.quotas.study.points};await shot('prefix-modal');
  await recover.getByRole('button',{name:'繼續研習'}).click();const before=await until(async()=>{const o=await observe();return check(o)&&o.elapsed>=3700&&o.elapsed<5000?o:null},'second batch first celebration');assert.equal(before.view.completedBatch,0);assert.deepEqual(before.view.gains,committed.gains);await shot('before-first');
  const first=await until(async()=>{const o=await observe();return check(o)&&o.view.completedBatch===1?o:null},'eleventh full roll');assert.equal(first.view.overallDone,11);assert.equal(first.view.academyNumber,12);assert.equal(first.s.collections.studyPlan.done,10);assert.deepEqual(first.art,before.art);proof.first={elapsed:first.elapsed,visible:first.visible,progress:first.progress,actualAbilities:first.s.abilities};await shot('after-first');
  const locked=first.s.activity,quota=first.s.quotas.study.points;await p.reload({waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'cross batch reload');if(await takeover.isVisible())await takeover.click();await until(async()=> (await stats())?.writer&&await recover.isVisible(),'mandatory second-batch recovery');
  const restored=await observe();assert.deepEqual(restored.s.activity,locked);assert.equal(restored.s.quotas.study.points,quota);assert.equal(restored.s.collections.studyPlan.done,10);assert.deepEqual(restored.s.abilities,initial.s.abilities);assert.deepEqual(restored.view.gains,committed.gains);assert.equal(restored.view.academyNumber,11);assert.equal(restored.view.completedBatch,0);proof.reload={progress:restored.progress,visible:restored.visible,payloadSame:true,quota};await shot('reloaded-prefix');
  const replayAt=Date.now();await recover.getByRole('button',{name:'繼續研習'}).click();const replay=await until(async()=>{const o=await observe();return check(o)&&o.view.completedBatch===1?o:null},'first replayed roll');assert.deepEqual(replay.view.gains,first.view.gains);proof.replay={progress:replay.progress,visible:replay.visible};await shot('replayed-first');
  for(const [w,h] of [[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]]){await p.setViewportSize({width:w,height:h});const o=await observe();assert(check(o));assert.equal(o.view.academyTotal,14);assert(o.art&&o.art[1]>=0&&o.art[1]+o.art[3]<=h+1);await shot('active-'+w+'x'+h);}
  await until(async()=> (await state()).collections.studySummary?.done===14,'second batch replay settled',90000);assert(Date.now()-replayAt>=20000);const final=await state(),summary=final.collections.studySummary;assert.equal(final.quotas.study.points,quota);assert.deepEqual(final.abilities,sum(committed.beforeAbilities,summary.gains));assert.equal(summary.total,14);assert.equal(final.collections.studyPlan,null);
  await p.getByRole('heading',{name:'研習行程完成'}).waitFor();const displayed=await p.locator('.imm-dialog[data-panel=study-result] .study-axis-grid span').allTextContents();assert.deepEqual(displayed,Object.entries(summary.gains).filter(([,n])=>n>0).map(([k,n])=>k+' +'+n));assert.doesNotMatch(await p.locator('.imm-dialog[data-panel=study-result]').innerText(),/大成功\s*\d+\s*次|\+0(?:\D|$)/);proof.summary=summary;proof.displayed=displayed;proof.replayMs=Date.now()-replayAt;await shot('summary');await btn('繼續探索').click();await until(async()=> !(await state()).collections.studySummary,'summary acknowledged');assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);proof.pass=true;save();console.log('PASS cross-recovery',proof.replayMs,displayed);continue;
 }
 await p.locator('[data-imm-shortcut=menu]').click();await btn('前往研習').click();await p.locator('.study-planner').waitFor({state:'visible'});await btn('依能力研習').click();
 const option=name=>p.locator('.study-planner-option').filter({hasText:name}).getByRole('button',{name:'加入 1 次'});await option('數學學院').click();
 if(kind==='plan'){await btn('感知').click();await option('天文學院').click();await btn('推理').click();await option('數學學院').click();}
 const inputs=p.locator('.study-planner-segment input');const counts=kind==='plan'?[14,8,1]:[2];for(let i=0;i<counts.length;i++){await inputs.nth(i).fill(String(counts[i]));await inputs.nth(i).press('Tab')}
 const total=counts.reduce((n,c)=>n+c,0),before=await state();proof.before={abilities:before.abilities,quota:before.quotas.study};
 const started=Date.now();await btn('確認並開始研習（'+total+' 次）').click();
 const early=await until(async()=>{const o=await observe();return check(o)&&o.elapsed>=3700&&o.elapsed<5000?o:null},'celebration begun, no full roll yet');assert.equal(early.view.completedBatch,0);assert.deepEqual(early.visible,[]);assert.equal(early.view.academyNumber,1);proof.beforeFirst={elapsed:early.elapsed,visible:early.visible,progress:early.progress};await shot('before-first');
 const first=await until(async()=>{const o=await observe();return check(o)&&o.view.completedBatch===1?o:null},'first completed animation roll');assert.equal(first.view.overallDone,1);assert.equal(first.s.collections.studyPlan.done,0);proof.first={elapsed:first.elapsed,visible:first.visible,progress:first.progress,actualAbilities:first.s.abilities};await shot('after-first');
 if(kind==='recovery'){
  const locked=first.s.activity,quota=first.s.quotas.study.points;await p.reload({waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'reloaded');
  const takeover=btn('接管遊戲進度');if(await takeover.isVisible())await takeover.click();
  await until(async()=> (await stats())?.writer&&await p.locator('.study-recover[open]').isVisible(),'mandatory recovery');
  const reloaded=await observe();assert.equal(reloaded.s.activity.id,locked.id);assert.deepEqual(reloaded.s.activity.payload,locked.payload);assert.equal(reloaded.s.quotas.study.points,quota);assert.deepEqual(reloaded.s.abilities,before.abilities);assert.equal(reloaded.view.completedBatch,0);assert.deepEqual(reloaded.visible,[]);proof.reload={visible:reloaded.visible,progress:reloaded.progress,payloadSame:true,quota};await shot('reloaded-zero');
  const replayStarted=Date.now();await p.locator('.study-recover[open]').getByRole('button',{name:'繼續研習'}).click();const replay=await until(async()=>{const o=await observe();return check(o)&&o.view.completedBatch===1?o:null},'first replayed roll');assert.deepEqual(replay.view.gains,first.view.gains);proof.replay={visible:replay.visible,progress:replay.progress,gains:replay.view.gains};await shot('replayed-first');
  await until(async()=> (await state()).collections.studySummary?.done===2,'recovered settlement',90000);assert(Date.now()-replayStarted>=10000);
 }else{
  const seen=new Set(),locks=new Map(),milestones=new Set();let previous='';
  while(Date.now()-started<240000){
   const o=await observe();if(o.s?.collections.studySummary?.done===total)break;if(!check(o)){await p.waitForTimeout(120);continue}
   const v=o.view,a=o.s.activity;locks.set(a.id,{id:a.id,academyId:a.payload.academyId,count:a.payload.count,results:a.payload.results});seen.add(v.overallDone);
   const key=[v.batchId,v.completedBatch].join(':');if(key!==previous){previous=key;records.push({at:Date.now()-started,elapsed:o.elapsed,academyId:a.payload.academyId,progress:o.progress,view:v,visible:o.visible,durableDone:o.s.collections.studyPlan.done,authorityAbilities:o.s.abilities,sceneCount:o.sceneCount,audio:o.audio});save();}
   const name=v.overallDone===9?'math-tenth':a.payload.academyId==='01'&&o.s.collections.studyPlan.done===10&&v.completedBatch===0?'math-batch-seam':a.payload.academyId==='02'&&v.completedBatch===0?'cross-academy':a.payload.academyId==='01'&&o.s.collections.studyPlan.done===22&&v.completedBatch===0?'revisit':null;
   if(name&&!milestones.has(name)){milestones.add(name);await shot(name);}
   await p.waitForTimeout(100);
  }
  proof.milestones=[...milestones];proof.locks=[...locks.values()];proof.observedDone=[...seen].sort((a,b)=>a-b);
  assert.deepEqual(proof.locks.map(x=>[x.academyId,x.count]),[['01',10],['01',4],['02',8],['01',1]]);
  for(const name of ['math-tenth','math-batch-seam','cross-academy','revisit'])assert(milestones.has(name),name);
  assert(Date.now()-started>=total*5000);
 }
 await until(async()=> (await state()).collections.studySummary?.done===total,'summary committed');await p.getByRole('heading',{name:'研習行程完成'}).waitFor({state:'visible',timeout:60000});
 const after=await state(),summary=after.collections.studySummary;assert.equal(summary.total,total);assert.deepEqual(after.abilities,sum(before.abilities,summary.gains));assert.equal(after.collections.studyPlan,null);assert.equal(Object.values(summary.gains).reduce((n,x)=>n+x,0),5*(total+summary.greatCount));
 const displayed=await p.locator('.imm-dialog[data-panel=study-result] .study-axis-grid span').allTextContents();assert.deepEqual(displayed,Object.entries(summary.gains).filter(([,n])=>n>0).map(([k,n])=>k+' +'+n));assert.doesNotMatch(await p.locator('.imm-dialog[data-panel=study-result]').innerText(),/大成功\s*\d+\s*次|\+0(?:\D|$)/);
 proof.summary=summary;proof.displayed=displayed;proof.elapsedMs=Date.now()-started;await shot('summary');await btn('繼續探索').click();await until(async()=> !(await state()).collections.studySummary,'summary acknowledged');assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);proof.pass=true;save();console.log('PASS',kind,total,proof.elapsedMs,displayed);
 }catch(e){proof.error=e.stack;save();await p.screenshot({path:path.join(dir,kind+'-failure.jpg'),type:'jpeg'}).catch(()=>{});throw e}finally{await context.close()}
}}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
