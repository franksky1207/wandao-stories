const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const PORT=+(process.env.CONTEST_PORT||8879),OUT=process.env.RACE_EVIDENCE||'/tmp/race-evidence',URL='http://127.0.0.1:'+PORT+'/web/development-center/#contest';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const btn=(p,name)=>p.getByRole('button',{name,exact:true});
const view=p=>p.evaluate(()=>window.WandaoDevelopmentCenter.getContest());
const errors=[];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:1366,height:900}});p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(URL);await btn(p,'參加海選').waitFor({timeout:20000});
 const out=[];
 // All six modes are rendered using the same actual production ContestScene.
 // This diagnostic is not exposed as a result override in the workshop.
 for(const [i,mode] of ['lead-win','comeback-win','close-win','close-loss','reversed-loss','sustained-loss'].entries()){
  const size=i%2?340:650;
  const r=await p.evaluate(async({mode,i,size})=>{
   const {ContestScene}=await import('/src/contest/scene.mjs');
   const {normalizeContestIndex,makeAppearance}=await import('/src/contest/presentation.mjs');
   const {OFFICIAL_CONTESTS}=await import('/src/contest/authority.mjs');
   const {racePlanForMode,raceFrameAt}=await import('/src/contest/race.mjs');
   const index=normalizeContestIndex(await fetch('/assets/contest/index.json').then(r=>r.json()));
   const event=OFFICIAL_CONTESTS[11];
   const canvas=document.createElement('canvas');document.body.append(canvas);
   const scene=new ContestScene({canvas,index,assetURL:path=>new URL('/'+path,location.href).href});
   const player=makeAppearance({index,event,player:true,sex:i%2?'F':'M',seed:37}),opponent=makeAppearance({index,event,player:false,seed:53+i*133});
   const ready=await scene.prepare({event,player,opponent});if(!ready||scene.status.failures.length||scene.status.missing.length)throw Error(JSON.stringify(scene.status));
   const plan=racePlanForMode(mode,'diagnostic-'+i);scene.setRacePlan(plan);
   const times=[0,.25,.5,.68,.78,plan.lanes[plan.winner].finish,.94,1].sort((a,b)=>a-b);const images=[],points=[];let frames=0,j=0,start;
   const output=document.createElement('canvas');output.width=size;output.height=size;const ctx=output.getContext('2d');
   await new Promise(resolve=>{function tick(now){
    if(start==null)start=now;const t=Math.min(1,(now-start)/4000);
    scene.render(t,t===1?plan.winner:null);frames++;
    while(j<times.length&&t>=times[j]){
     const q=times[j++];scene.render(q,q===1?plan.winner:null);ctx.clearRect(0,0,size,size);ctx.drawImage(canvas,0,0,size,size);images.push(output.toDataURL('image/jpeg',.86));points.push({t:q,lanes:raceFrameAt(plan,q)});
    }
    if(t<1)requestAnimationFrame(tick);else resolve();
   }requestAnimationFrame(tick)});
   const assets=scene.status;
   scene.dispose();canvas.remove();
   return {mode,size,plan,frames,assets,points,images,sex:player.sex,opponentSex:opponent.sex};
  },{mode,i,size});
  r.images.forEach((data,k)=>fs.writeFileSync(path.join(OUT,mode+'-'+k+'.jpg'),Buffer.from(data.split(',')[1],'base64')));
  delete r.images;out.push(r);console.log('actual renderer',mode,'frames',r.frames);
 }
 // Real workshop normal play, skip and replay using authority-selected fixtures.
 const ui=[];
 async function prep(scenario,sex){
  if(await btn(p,'重新建立測試樣本').isVisible())await btn(p,'重新建立測試樣本').click();
  await p.getByLabel('競賽項目',{exact:true}).selectOption('12');
  await p.getByLabel('玩家性別',{exact:true}).selectOption(sex);
  await p.getByLabel('測試情境',{exact:true}).selectOption(scenario);
  const auto=p.getByLabel('自動略過演出');if(await auto.isChecked())await auto.uncheck();
  await btn(p,'參加海選').click();
  await p.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter.getContest();return s?.view?.phase==='round-ready'&&s?.scene?.pending===0});
  await btn(p,'開始本輪').waitFor();
 }
 for(const [scenario,sex,skip,width,height] of [['champion','M',false,1366,900],['top8','F',true,390,844]]){
  await p.setViewportSize({width,height});await prep(scenario,sex);
  const before=await view(p);
  await btn(p,'開始本輪').click();await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getContest()?.view?.phase==='round-active');
  const active=await view(p);assert(!Object.hasOwn(active.view,'won')&&!Object.hasOwn(active.scene,'racePlan'));
  if(skip){await delay(250);await btn(p,'立即跳過').click();}
  else {await delay(1400);await p.locator('.contest-stage').first().screenshot({path:path.join(OUT,'ui-'+scenario+'-running.jpg'),type:'jpeg',quality:85});}
  await p.waitForFunction(()=>['round-revealed','finished'].includes(window.WandaoDevelopmentCenter.getContest()?.view?.phase));
  const fin=await view(p);assert.equal(fin.view.lastRound.won,scenario==='champion');
  const finalCanvas=await p.locator('.contest-stage canvas').first().evaluate(c=>c.toDataURL());
  await p.locator('.contest-stage').first().screenshot({path:path.join(OUT,'ui-'+scenario+'-reveal.jpg'),type:'jpeg',quality:85});
  await btn(p,'重播上輪演出').click();await delay(4200);
  const re=await view(p);assert.deepEqual(re.view,fin.view);assert.deepEqual(re.appearance,fin.appearance);
  const replayCanvas=await p.locator('.contest-stage canvas').first().evaluate(c=>c.toDataURL());assert.equal(replayCanvas,finalCanvas);
  assert.equal(fin.scene.failures.length,0);assert.equal(fin.scene.missing.length,0);
  ui.push({scenario,sex,skip,viewport:[width,height],firstWon:fin.view.lastRound.won,phase:fin.view.phase,opponents:fin.view.totalOpponents,replayReceiptIdentical:true,replayFinalImageIdentical:true,readyAssets:before.scene.requested});
 }
 await browser.close();assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(OUT,'browser-result.json'),JSON.stringify({browser:'actual Chromium',renderer:out,ui,errors},null,2));
 console.log('UI PASS',ui);
})().catch(e=>{console.error(e,errors);process.exit(1)});
