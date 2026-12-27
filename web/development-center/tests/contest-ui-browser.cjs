/* Targeted real-browser competition UI regression. Serve repository root first;
   CONTEST_URL can point to the deployed test workspace without changing test inputs.
   No battle simulations or downloads of outside audio. */
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.CONTEST_URL||'http://127.0.0.1:8861/web/development-center/#contest';
const out=process.env.CONTEST_EVIDENCE||'/tmp/contest-ui-evidence';
fs.mkdirSync(out,{recursive:true});
const errors=[],results=[];let browser;
const names={entry:'參加海選',start:'開始本輪',next:'下一輪',skip:'立即跳過',reset:'重新建立測試樣本',replay:'重播上輪演出'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const btn=(p,n)=>p.getByRole('button',{name:n,exact:true});
const view=p=>p.evaluate(()=>window.WandaoDevelopmentCenter.getContest());
async function ready(p,phase='round-ready'){
 await p.waitForFunction(phase=>{const s=window.WandaoDevelopmentCenter?.getContest?.();return s?.view?.phase===phase&&s?.scene?.pending===0},phase,{timeout:20000});
 await btn(p,names.start).waitFor({state:'visible'});await p.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='開始本輪')?.disabled);
}
async function select(p,id,gender='M',scenario='champion'){
 const reset=btn(p,names.reset);if(await reset.isVisible())await reset.click();
 await p.getByLabel('競賽項目',{exact:true}).selectOption(id);await p.getByLabel('玩家性別',{exact:true}).selectOption(gender);await p.getByLabel('測試情境',{exact:true}).selectOption(scenario);
 await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()?.scene?.pending===0);
}
async function assertAssets(p,context){
 const {scene}=await view(p);assert.equal(scene.failures.length,0,context+' failed resources '+scene.failures.join(','));assert.equal(scene.missing.length,0,context+' missing '+scene.missing.join(','));assert(scene.requested<100,'one contest unexpectedly bulk-loads all school images');return scene;
}
async function screenshot(p,n){await p.locator('.contest-stage').first().screenshot({path:path.join(out,n+'.png')});}
async function finishAuto(p,id,gender,scenario,expected){
 await select(p,id,gender,scenario);await p.getByText('自動略過演出',{exact:true}).click({trial:true});
 const auto=p.getByLabel('自動略過演出');if(!await auto.isChecked())await auto.check();
 await btn(p,names.entry).click();let state=await view(p),seen=0,maxCache=0;
 if(state.view.phase!=='finished')for(let n=0;n<3;n++){
  await ready(p);const before=await view(p);maxCache=Math.max(maxCache,(await assertAssets(p,id+' round '+n)).cache);
  assert.equal(before.view.totalOpponents,n+1);seen++;await btn(p,names.start).click();
  await p.waitForFunction(()=>['round-revealed','finished'].includes(window.WandaoDevelopmentCenter.getContest()?.view?.phase));state=await view(p);
  if(state.view.phase==='finished')break;await btn(p,names.next).click();
 }
 assert.equal(state.view.place,expected,id+' '+scenario);assert.equal(state.view.receipt.applied,true);assert.equal(state.view.totalOpponents,seen);
 const reward=state.view.receipt.reward;assert.equal(reward.cash,Math.max(0,expected-1)*3200);assert.equal(reward.perMaterial,Math.max(0,expected-1)*80);
 assert(!(JSON.stringify(state.view).includes('Multiplier')));
 return {id,gender,scenario,place:state.view.place,opponents:seen,cash:reward.cash,cache:maxCache};
}
async function visual(p,id,gender,orientation,full=false){
 await select(p,id,gender,'champion');const auto=p.getByLabel('自動略過演出');if(await auto.isChecked())await auto.uncheck();
 await btn(p,names.entry).click();await ready(p);await assertAssets(p,id+' before animate');
 await btn(p,names.start).click();await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()?.view?.phase==='round-active');
 await sleep(1250);await screenshot(p,id+'-'+gender+'-'+orientation+'-action');
 if(full)await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()?.view?.phase==='round-revealed',{},{timeout:10000});
 else await btn(p,names.skip).click();
 const st=await view(p);assert.equal(st.view.phase,'round-revealed');assert.equal(st.view.totalOpponents,1);assert.equal(st.audio.metrics.errors,0);assert(st.audio.metrics.played>0,'actual sound cue should have played in real time');
 await screenshot(p,id+'-'+gender+'-'+orientation+'-reveal');
 return {id,gender,orientation,full,cache:st.scene.cache,audio:st.audio.metrics};
}
(async()=>{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1366,height:900}});
 p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(url);await btn(p,names.entry).waitFor({timeout:20000});
 const representative=['01','03','10','12'];
 for(const id of representative)results.push(await visual(p,id,id==='12'?'F':'M','desktop',id==='01'));
 if(process.env.CONTEST_REP_ONLY==='1'){await browser.close();assert.deepEqual(errors,[]);const evidence={browser:'actual headless Chromium',results,errors};fs.writeFileSync(path.join(out,'prototype-result.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence,null,2));return;}
 for(let i=1;i<=13;i++)results.push(await finishAuto(p,String(i).padStart(2,'0'),i%2?'M':'F','champion',5));
 for(const [scenario,expected] of [['qualification',1],['top8',2],['top4',3],['runnerup',4]])results.push(await finishAuto(p,'01','F',scenario,expected));
 await select(p,'02','M','champion');await btn(p,'本屆不參賽').click();const declined=await view(p);assert.equal(declined.view.place,0);assert.equal(declined.view.totalOpponents,0);assert.equal(declined.view.receipt.reward.cash,0);
 // Replay cannot alter an already-issued result receipt.
 await finishAuto(p,'03','F','champion',5);
 const receipt=(await view(p)).view.receipt;await btn(p,names.replay).click();await sleep(4200);assert.deepEqual((await view(p)).view.receipt,receipt);
 // Actual browser image compositing preview, optional approved color if one is present.
 const lab=p.getByText('Q版頭身、姿勢、配件及配色合成試看（不影響競賽）',{exact:true});await lab.click();
 await p.getByLabel('合成試看性別',{exact:true}).selectOption('F');
 const body=p.getByLabel('合成試看衣體姿勢',{exact:true});
 const choices=await body.locator('option').evaluateAll(xs=>xs.map(x=>({v:x.value,t:x.textContent})));
 const cook=choices.find(x=>x.t.includes('競賽 03'));if(cook)await body.selectOption(cook.v);
 await p.getByLabel('合成試看配件',{exact:true}).selectOption('shoulder-badge').catch(()=>{});
 const colors=p.getByLabel('合成試看衣料配色',{exact:true}),palette=await colors.locator('option').evaluateAll(xs=>xs.map(x=>x.value).filter(Boolean));if(palette.length)await colors.selectOption(palette[0]);await sleep(400);
 await p.locator('.contest-module-layout canvas').screenshot({path:path.join(out,'module-composition.png')});await lab.click();
 // Music/SFX independent shared preferences, mute and route teardown.
 const music=p.getByLabel('音樂音量',{exact:true}),sfx=p.getByLabel('音效音量',{exact:true});
 await music.fill('17');await sfx.fill('23');const mute=p.getByLabel('全域靜音',{exact:true});await mute.check();let prefs=(await view(p)).preferences;assert.equal(prefs.music,17);assert.equal(prefs.sfx,23);assert(prefs.muted);
 await p.evaluate(()=>location.hash='#home');await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()===null);
 await p.evaluate(()=>location.hash='#contest');await btn(p,names.entry).waitFor();prefs=(await view(p)).preferences;assert.equal(prefs.music,17);assert.equal(prefs.sfx,23);assert(prefs.muted);
 await btn(p,'恢復預設音量').click();prefs=(await view(p)).preferences;assert.equal(prefs.music,70);assert.equal(prefs.sfx,35);assert(!prefs.muted);
 // Verify phone-size viewports; this is desktop Chromium emulation, not real Safari.
 for(const [width,height,orientation] of [[390,844,'portrait'],[844,390,'landscape']]){
  await p.setViewportSize({width,height});results.push(await visual(p,'12','M',orientation,false));
  const dimensions=await p.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,stage:document.querySelector('.contest-stage').getBoundingClientRect().width}));
  assert(dimensions.document<=dimensions.viewport+1,'horizontal overflow '+JSON.stringify(dimensions));assert(dimensions.stage>180);results.push({orientation,...dimensions});
  await p.screenshot({path:path.join(out,'12-'+orientation+'-full.png'),fullPage:true});
 }
 await browser.close();assert.deepEqual(errors,[]);
 const evidence={browser:'actual headless Chromium; viewport emulation only',results,errors,limits:'No physical iPhone/Safari or human subjective hearing; isolated contest state only.'};
 fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence,null,2));
})().catch(async e=>{console.error(e,errors);try{await browser?.close()}catch{}process.exit(1)});
