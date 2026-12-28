const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const repo='/tmp/wandao',output=process.env.EVIDENCE||'/tmp/effect-final-review/local';
const publicBase=process.env.PUBLIC_BASE,expected=process.env.EXPECTED_SHA;const remote=!!publicBase;
fs.mkdirSync(output,{recursive:true});
const report={scope:'Targeted P1-P3 and required continuation, no full prior audit',browser:null,remote,expected,checks:[],errors:[],visuals:[]};
const check=(name,details=true)=>{report.checks.push({name,details});console.log('PASS '+name,JSON.stringify(details).slice(0,200));};
const save=()=>fs.writeFileSync(path.join(output,'targeted.json'),JSON.stringify(report,null,2));
const mime={'.mjs':'text/javascript','.js':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.svg':'image/svg+xml'};
async function main(){
let server,base=publicBase,browser;
try{
 if(!remote){
  server=http.createServer((req,res)=>{let p;try{p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=path.resolve(repo,'.'+p);if(!file.startsWith(repo+'/')){res.writeHead(400);return res.end()}if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');let b=fs.readFileSync(file);res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','access-control-allow-origin':'*'});res.end(b)}catch(e){if(p==='/release-info.json'){res.writeHead(200,{'content-type':'application/json'});res.end('{}')}else{res.writeHead(404);res.end('missing '+p)}}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/web/development-center/';
 }
 let args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'];
 if(remote&&process.env.HTTPS_PROXY)args.push('--proxy-server='+process.env.HTTPS_PROXY);
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args});
 report.browser=browser.version();
 const context=await browser.newContext({viewport:{width:1366,height:900},ignoreHTTPSErrors:true});
 const page=await context.newPage();
 page.on('pageerror',e=>report.errors.push({type:'JS',error:String(e)}));
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))report.errors.push({type:'HTTP',status:r.status(),url:r.url()})});
 page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')report.errors.push({type:'request',error:r.failure()?.errorText,url:r.url()})});
 const state=()=>page.evaluate(()=>WandaoDevelopmentCenter.getEffectStudioState());
 const stats=()=>page.evaluate(()=>WandaoDevelopmentCenter.getStats());
 const title=()=>page.locator('#fx-current-title').innerText();
 const sub=()=>page.locator('#fx-current-school').innerText();
 const click=sel=>page.locator(sel).click();
 const waitReady=()=>page.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getEffectStudioState();return s?.clipReady&&s.transport.status==='playing'},null,{timeout:45000});
 const waitState=fn=>page.waitForFunction(fn,null,{timeout:45000});
 const open=async()=>{await page.goto(base+'#effects',{waitUntil:'domcontentloaded',timeout:50000});await page.locator('.fx-workshop').waitFor({timeout:45000});await waitReady();};
 await open();
 if(remote){let rel=await page.evaluate(()=>WandaoDevelopmentCenter.getRelease());assert.equal(rel.sourceCommit,expected);check('公開來源SHA一致',rel.sourceCommit);}
 const profiles=await page.evaluate(()=>WandaoDevelopmentCenter.getProfiles());
 const formal=profiles.filter(p=>p.category!=='system');
 assert.equal(formal.length,296);assert.equal(new Set(formal.map(p=>p.id)).size,296);
 const allowed=new Set(formal.map(p=>p.id));
 const validateCombo=async n=>{const s=await state();assert.equal(s.combo.length,n);assert.equal(new Set(s.combo).size,n);assert(s.combo.every(x=>allowed.has(x)));assert.equal(s.randomCount,n);assert.match(await title(),new RegExp('組合特效.*'+n+'項'));return s.combo};
 assert.match(await title(),/折線截擊.*一階/);assert.match(await sub(),/數學學院/);
 check('單一模式標題與學院正確',await title());
 await click('[data-mode=combo]');let s=await state();assert.equal(s.mode,'combo');assert.equal(s.randomCount,8);assert.equal(s.combo.length,0);assert(!/折線截擊/.test(await title()));assert.match((await title())+' '+(await sub()),/尚未選|0項/);check('空組合不保留舊技能標題；預設隨機8項');
 await click('#fx-random');const first=await validateCombo(8);await click('#fx-random');let second=await validateCombo(8);assert.notDeepEqual(first,second);assert(await page.locator('#fx-add').isDisabled());check('首次及重抽維持8項，無第九項');
 for(let n=2;n<=8;n++){
  await click('[data-random-count="'+n+'"]');await click('#fx-random');const a=await validateCombo(n);await click('#fx-random');const b=await validateCombo(n);assert.notDeepEqual(a,b);
 }check('2～8數量均可重抽；每次合法、不重複');
 await click('[data-random-count="6"]');await click('#fx-random');await validateCombo(6);
 // manual remove, add, clear. Current active may be in the randomized pool, pick an available one.
 await page.locator('#fx-combo-list .fx-remove').first().click();assert.equal((await state()).combo.length,5);assert.match(await title(),/5項/);
 const c=await state();if(c.combo.includes(c.active)){await click('#fx-next-school');}
 if(!await page.locator('#fx-add').isEnabled()){await click('#fx-next-school');}
 assert(await page.locator('#fx-add').isEnabled());await click('#fx-add');assert.equal((await state()).combo.length,6);assert.match(await title(),/6項/);
 await click('#fx-clear');assert.equal((await state()).combo.length,0);assert.match((await title())+' '+(await sub()),/尚未選|0項/);assert.equal((await state()).randomCount,6);check('手動加入、移除、清空同步標題');
 await click('#fx-random');await validateCombo(6);
 if(!remote){
 // Reduce test load; use 2 representative effects for playback.
 await click('[data-random-count="2"]');await click('#fx-random');await validateCombo(2);
 for(const mode of ['simultaneous','sequential','random']){
  await click('[data-style="'+mode+'"]');await validateCombo(2);assert.equal(await sub(),{simultaneous:'同時發動',sequential:'依序發動',random:'隨機交錯'}[mode]);
  await click('#fx-play');await waitReady();let t=await state();assert.equal(t.style,mode);assert.equal(t.transport.step.mode,mode);assert.equal(t.transport.step.ids.length,2);
  assert.match(await title(),/組合特效.*2項/);await click('#fx-pause');let paused=await stats();await page.waitForTimeout(250);assert.equal((await state()).transport.status,'paused');assert.equal((await stats()).time,paused.time);
  await click('#fx-pause');await waitReady();await click('#fx-loop');assert.equal((await state()).transport.loop,true);await click('#fx-replay');await waitReady();assert.equal((await state()).randomCount,2);
  await click('#fx-loop');await click('#fx-stop');assert.equal((await state()).transport.status,'idle');assert.equal((await state()).audio.activeVoices,0);
  check('組合'+mode+'暫停、繼續、重播、循環、停止同步',await title());
 }
  await click('#fx-play');await waitReady();await click('[data-style="simultaneous"]');assert.equal((await state()).transport.status,'idle');assert.equal((await state()).audio.activeVoices,0);assert.match(await title(),/組合特效.*2項/);assert.equal(await sub(),'同時發動');check('播放途中切換模式取消舊排程並更新標題狀態');
 }
 await click('[data-random-count="5"]');await click('#fx-random');await validateCombo(5);
 await click('[data-mode=single]');await waitReady();s=await state();assert.equal(s.mode,'single');assert(!/組合特效/.test(await title()));check('切回單一恢復正式名稱',await title());
 await click('[data-mode=combo]');assert.equal((await state()).randomCount,5);await click('#fx-random');await validateCombo(5);
 await click('[data-nav=home]');await page.waitForFunction(()=>WandaoDevelopmentCenter.getView()==='home');await click('[data-nav=effects]');await waitReady();assert.equal((await state()).randomCount,5);
 await page.reload({waitUntil:'domcontentloaded'});await waitReady();assert.equal((await state()).randomCount,5);await click('[data-mode=combo]');await click('#fx-random');await validateCombo(5);check('跨模式、離開重入、重新整理保持上次5項');
 // Restored single first school; validate direct queue without waiting every effect.
 await click('[data-mode=single]');await waitReady();await click('#fx-school-button');await click('[data-school="01"]');await waitReady();assert.equal((await state()).active,'01A-I');
 await click('#fx-tier-sequence');await waitReady();let q=(await state()).transport.queue.flatMap(x=>x.ids);assert.deepEqual(q,['01A-I','01A-II','01A-III','01A-IV']);await click('#fx-stop');check('四階連播佇列正確');
 await click('#fx-school-sequence');await waitReady();q=(await state()).transport.queue.flatMap(x=>x.ids);assert.equal(q.length,9);assert(q.every(x=>x.startsWith('01')));await click('#fx-stop');check('全院連播01院9項正確');
 await click('#fx-all-sequence');await waitReady();q=(await state()).transport.queue.flatMap(x=>x.ids);assert.equal(q.length,296);assert.equal(new Set(q).size,296);assert(q.every(x=>allowed.has(x)));const ranked=[...formal].sort((a,b)=>{let ak=a.id.split('-'),bk=b.id.split('-');return ak[0].localeCompare(bk[0])||['I','II','III','IV'].indexOf(ak[1])-['I','II','III','IV'].indexOf(bk[1])}).map(x=>x.id);assert.deepEqual(q,ranked);check('全校296正式佇列完整且順序一致');
 if(remote){let start=Date.now();await page.waitForFunction(()=>{let s=WandaoDevelopmentCenter.getEffectStudioState();return s?.school==='02'&&s.active==='02A-I'&&s.transport.index===9&&s.clipReady},null,{timeout:120000});const ss=await state();assert.equal(ss.transport.index,9);assert.match(await sub(),/天文/);assert(ss.played.includes('01D'));check('公開全校實際播完01院跨入02院',{elapsedSeconds:(Date.now()-start)/1000,played:ss.played.slice(-10),title:await title(),school:await sub()});await page.screenshot({path:path.join(output,'public-cross-academy.png')});}
 await click('#fx-stop');assert.equal((await state()).audio.activeVoices,0);
 // browser geometry: three viewports, both modes. Actual first-screen plus scroll to target.
 if(!process.env.SKIP_GEOMETRY)for(const [label,width,height] of [['desktop',1366,900],['portrait',390,844],['landscape',844,390]]){
   await page.setViewportSize({width,height});
   for(const mode of ['single','combo']){
    if((await state()).mode!==mode)await click('[data-mode="'+mode+'"]');
    if(mode==='combo'&&!(await state()).combo.length)await click('#fx-random');
    await page.waitForTimeout(250);await page.evaluate(()=>window.scrollTo(0,0));
    const m=await page.evaluate(()=>{const r=document.querySelector('#battle-canvas').getBoundingClientRect(),stage=document.querySelector('.fx-stage').getBoundingClientRect(),control=document.querySelector('.fx-control').getBoundingClientRect(),field=document.querySelector('.fx-field').getBoundingClientRect(),scroll=document.documentElement.scrollWidth;return {canvas:{w:r.width,h:r.height,x:r.x,y:r.y,bottom:r.bottom},stage:{w:stage.width,h:stage.height,x:stage.x,y:stage.y},field:{w:field.width,h:field.height},control:{x:control.x,y:control.y,w:control.width},scroll,viewport:[innerWidth,innerHeight],horizontalOverflow:scroll>innerWidth}});
    assert(Math.abs(m.canvas.w-m.canvas.h)<2);assert(!m.horizontalOverflow);
    if(label==='portrait')assert(m.canvas.w/m.stage.w>.91);
    report.visuals.push({label,mode,...m});await page.screenshot({path:path.join(output,label+'-'+mode+'.png')});
    check(label+' '+mode+'方場與無橫溢',{stage:m.stage.w,canvas:m.canvas.w,ratio:m.canvas.w/m.stage.w});
   }
 }
 // actual audio controls shared data, no need large battle. 
 if((await state()).mode!=='single')await click('[data-mode=single]');else await click('#fx-play');await waitReady();
 await page.locator('#fx-sfx').focus();await page.locator('#fx-sfx').press('Home');for(let i=0;i<25;i++)await page.locator('#fx-sfx').press('ArrowRight');await page.locator('#fx-mute').click();assert.equal((await state()).audio.muted,true);assert.equal((await state()).audio.sfxVolume,.25);await page.locator('#fx-mute').click();assert.equal((await state()).audio.muted,false);await click('#fx-stop');check('共用音效音量與靜音操作');
 if(remote)for(const [route,selector] of [['audio','#bgm-library'],['battle','#live-battle-workshop'],['art','#school-gallery'],['contest','#contest-workshop']]){
  await click('[data-nav="'+route+'"]');await page.waitForFunction(route=>window.WandaoDevelopmentCenter.getView()===route,route);
  await page.waitForFunction(selector=>{const e=document.querySelector(selector);return e&&e.children.length>0&&!/^正在載入/.test(e.textContent.trim())&&!/載入失敗/.test(e.textContent.trim().slice(0,80))},selector,{timeout:40000});
  const txt=await page.locator(selector).innerText();assert(!/載入失敗/.test(txt.slice(0,80)));check('其他工作室入口 '+route,txt.slice(0,120));assert.equal(await state(),null);
 }
 assert(!report.errors.length,JSON.stringify(report.errors.slice(0,10)));
 check('無JavaScript／資產請求失敗');report.ok=true;
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1}
finally{save();await browser?.close();if(server)server.close();}
}
main();
