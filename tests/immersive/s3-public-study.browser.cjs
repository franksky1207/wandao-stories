// Actual published designated test scenario: no state write or forced outcomes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.P5_PUBLIC_URL;
if(!url)throw Error('P5_PUBLIC_URL must be the published #study URL');
const dir=process.env.S3_PUBLIC_STUDY_EVIDENCE||'/tmp/s3-public-study';fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage(),errors=[],http=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico/.test(r.url()))http.push([r.status(),r.url()])});
 const state=()=>p.evaluate(async()=>{const names=(await indexedDB.databases()).map(d=>d.name).filter(n=>n.startsWith('wandao.player.cdv.test.v1.session.')&&!n.endsWith('00000000-0000-4000-8000-000000000001'));if(names.length!==1)throw Error('unexpected test DB count '+names.length);const {peekPlayerRepository}=await import(new URL(location.pathname.includes('/web/development-center/')?'../../src/player-state/repository.mjs':'./src/player-state/repository.mjs',location.href));return (await peekPlayerRepository(names[0])).state});
 try{
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('.study-planner').waitFor({state:'visible',timeout:60000});
  const version=await p.evaluate(async()=>await (await fetch('release-info.json',{cache:'no-store'})).json());if(process.env.P5_EXPECT_SHA)assert.equal(version.sourceCommit,process.env.P5_EXPECT_SHA);
  const before=await state();assert.equal(before.location.sceneId,'bg-01-02');assert.equal(before.abilities['推理'],0);assert(before.quotas.study.points>=20);
  await p.getByRole('button',{name:'依能力研習',exact:true}).click();await p.locator('.study-planner-option').filter({hasText:'數學學院'}).getByRole('button',{name:'加入 1 次'}).click();
  await p.getByRole('button',{name:'感知',exact:true}).click();await p.locator('.study-planner-option').filter({hasText:'天文學院'}).getByRole('button',{name:'加入 1 次'}).click();
  await p.screenshot({path:path.join(dir,'public-draft.png')});const t=Date.now();await p.getByRole('button',{name:'確認並開始研習（2 次）',exact:true}).click();
  const summary=p.locator('.imm-dialog[data-panel=study-result]');await summary.waitFor({state:'visible',timeout:150000});
  const after=await state(),s=after.collections.studySummary;assert.equal(s.done,2);assert.equal(s.total,2);assert.equal(s.status,'completed');assert.equal(after.location.sceneId,'bg-02-01');assert.equal(Object.values(s.gains).reduce((a,b)=>a+b,0),5*(2+s.greatCount));assert(Date.now()-t>=10000);assert.equal(after.collections.studyPlan,null);assert(after.quotas.study.points>=before.quotas.study.points-2&&after.quotas.study.points<=before.quotas.study.points-1);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  await p.screenshot({path:path.join(dir,'public-summary.png')});const dbs=await p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));assert(!dbs.some(n=>n.includes('player.formal')));
  fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({sourceCommit:version.sourceCommit,before:before.quotas.study,after:after.quotas.study,location:after.location,summary:s,elapsedMs:Date.now()-t,dbs,errors,http},null,2));
  console.log('PASS actual published 2-study route',version.sourceCommit,s.done,after.location.sceneId);
 }catch(e){await p.screenshot({path:path.join(dir,'failure.png')}).catch(()=>{});throw e}
 finally{await context.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
