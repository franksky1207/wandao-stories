// C3 B1 actual hall, single immersive frame and isolated player service.
// Synthetic prior ownership/resources are explicit fixture, never formal game.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.CD_APPEARANCE_EVIDENCE||'/tmp/cd-b-appearance';
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/tests/immersive/cd-stage1-fixture.html?door=shop';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 const evidence={browser:browser.version(),cases:[]};
 try{
 for(const [name,w,h,touch] of [['desktop',1280,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
 if(process.env.CD_APPEARANCE_VIEW&&process.env.CD_APPEARANCE_VIEW!==name)continue;
 const c=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),p=await c.newPage();const errors=[],httpErrors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpErrors.push([r.status(),r.url()]);});
 const check={name,viewport:[w,h],errors,httpErrors,steps:[]};evidence.cases.push(check);
 const get=()=>p.evaluate(()=>window.cdStage.state());
 const waitState=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:30000});
 const panel=p.locator('[data-formal-appearance]'),action=()=>panel.locator('[data-appearance-action]');
 const select=id=>panel.getByLabel('選擇商品',{exact:true}).selectOption(id);
 const open=async label=>{await p.getByRole('button',{name:label,exact:true}).click();await panel.waitFor({state:'visible',timeout:30000});};
 const close=async()=>{await p.getByRole('button',{name:'關閉',exact:true}).click();await panel.waitFor({state:'detached',timeout:30000});};
 const shot=async label=>{await p.screenshot({path:path.join(out,name+'-'+label+'.png'),type:'png'});const g=await p.evaluate(()=>({w:document.documentElement.scrollWidth,c:document.documentElement.clientWidth,body:document.body.scrollWidth,panel:document.querySelector('[data-formal-appearance]')?.getBoundingClientRect().width}));assert(g.w<=g.c+1);check.steps.push([label,g]);};
 try{
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.cdStage,null,{timeout:30000});await p.locator('[data-exploration-scene-view="city-hall-shop"]').waitFor({state:'visible',timeout:30000});
 assert.equal((await get()).appearance.outfitId,'initial');
 if(process.env.CD_APPEARANCE_GENDER_ONLY){
  await open('變更性別');await panel.getByRole('button',{name:'預覽女性',exact:true}).click();await p.waitForFunction(()=>{const i=document.querySelector('.formal-gender-preview');return i?.src.includes('/female-front.webp')&&i.complete&&i.naturalWidth>0},null,{timeout:30000});await shot('gender');
  await panel.locator('[data-appearance-gender-change]').click();await waitState(()=>window.cdStage.state().settings.exploreGender==='female');assert.equal((await get()).resources.gold,210000);await close();check.passed=true;assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);await p.evaluate(()=>window.cdStage.dispose());continue;
 }
 await open('購買造型');await panel.getByLabel('選擇商品',{exact:true}).locator('option[value="outfit-01-03"]').waitFor({state:'attached',timeout:30000});
 await select('outfit-01-03');assert(await action().isDisabled());assert.match(await panel.innerText(),/先購入/);
 await select('outfit-01-01');await action().click();await waitState(()=>window.cdStage.state().appearance.outfits.includes('outfit-01-01'));
 assert.equal((await get()).appearance.outfitId,'initial');await select('outfit-01-02');await action().click();await waitState(()=>window.cdStage.state().appearance.outfits.includes('outfit-01-02'));
 await select('outfit-01-03');await action().click();await waitState(()=>window.cdStage.state().appearance.outfits.includes('outfit-01-03'));
 await panel.locator('.formal-appearance-art img').waitFor({state:'visible',timeout:30000});await shot('shop-owned');
 await panel.getByRole('button',{name:'住宅',exact:true}).click();await panel.getByLabel('選擇商品',{exact:true}).locator('option[value="residence-01"]').waitFor({state:'attached',timeout:30000});await select('residence-01');
 assert.match(await panel.innerText(),/20,000/);await action().click();await waitState(()=>window.cdStage.state().appearance.residences.includes('residence-01'));assert.equal((await get()).appearance.residenceId,'residence-00');
 await close();
 await open('變更性別');await panel.getByRole('button',{name:'預覽女性',exact:true}).click();await p.waitForFunction(()=>{const i=document.querySelector('.formal-gender-preview');return i?.src.includes('/female-front.webp')&&i.complete&&i.naturalWidth>0},null,{timeout:30000});assert.equal((await get()).settings.exploreGender??'male','male');await shot('gender');
 await panel.locator('[data-appearance-gender-change]').click();await waitState(()=>window.cdStage.state().settings.exploreGender==='female');
 assert.equal((await get()).appearance.outfitId,'initial');await close();
 await p.locator('[data-exploration-return="true"]').click();await p.locator('[data-imm-shortcut=map]').waitFor({state:'visible',timeout:30000});await p.waitForFunction(()=>window.cdStage.stats().map?.config?.gender==='female'&&window.cdStage.stats().map?.spriteReady,null,{timeout:30000});
 await p.locator('[data-imm-shortcut=map]').click();await p.locator('[data-exploration-entrance=residence]').filter({visible:true}).last().click();
 await p.locator('[data-exploration-scene-view="city-hall-residence"]').waitFor({state:'visible',timeout:45000});
 const firstPose=(await get()).location;
 await p.locator('img.formal-residence-portrait').waitFor({state:'visible',timeout:30000});assert.match(await p.locator('img.formal-residence-portrait').getAttribute('src'),/00\/female-front\.webp/);
 await open('更換住宅');await panel.getByLabel('選擇商品',{exact:true}).locator('option[value="residence-01"]').waitFor({state:'attached',timeout:30000});
 assert.equal(await panel.getByLabel('選擇商品',{exact:true}).locator('option').count(),2);
 const goldBeforeUse=(await get()).resources.gold;await select('residence-01');await action().click();await waitState(()=>window.cdStage.state().appearance.residenceId==='residence-01');
 await panel.getByRole('button',{name:'造型',exact:true}).click();assert.equal(await panel.getByLabel('選擇商品',{exact:true}).locator('option').count(),4);
 await select('outfit-01-03');await action().click();await waitState(()=>window.cdStage.state().appearance.outfitId==='outfit-01-03');
 const after=await get();assert.deepEqual(after.location,firstPose);assert(after.resources.gold>=goldBeforeUse);await close();
 await p.waitForFunction(()=>document.querySelector('.formal-residence-portrait')?.complete&&document.querySelector('.formal-residence-portrait')?.naturalWidth>0,null,{timeout:30000});
 assert.match(await p.locator('.formal-residence-portrait').getAttribute('src'),/01\/03\/female-front\.webp/);
 await p.waitForFunction(()=>document.querySelector('.explore-scene-image')?.src.includes('/01.webp')&&['sphere','static'].includes(document.querySelector('.explore-scene-visual')?.dataset.sceneDisplay),null,{timeout:30000});
 await shot('residence-used');check.appearance=after.appearance;check.gender=after.settings.exploreGender;check.gold=after.resources.gold;check.pose=after.location;check.frameCount=await p.locator('.immersive-frame').count();assert.equal(check.frameCount,1);assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
 await p.evaluate(()=>window.cdStage.dispose());check.passed=true;
 }catch(e){check.error=String(e.stack??e);await p.screenshot({path:path.join(out,name+'-failure.png')}).catch(()=>{});console.error(check,p.url());throw e;}finally{await c.close()}
 }
 }finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(evidence,null,2));await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
