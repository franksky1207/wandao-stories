/** Independent E after 16 blind trials. Official workbench, real active wall-clock and pointer/tap. No state/time injection. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b5b-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch5b-a.mjs'),AW=await import('../../tools/interaction/batch5b-a-witness.mjs'),B=await import('../../src/interaction/challenge/batch5b-b.mjs'),BW=await import('../../tools/interaction/batch5b-b-witness.mjs');
 const all=[...A.listFixtures(),...B.fixtureKeys],P=['C43-2:20','C69-2:27','C45-2:20','C48-1:37'],L=['C43-1:37','C69-1:08','C45-1:05','C48-2:07'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],errors=[],http=[],leaks=[],targeted=[];
 const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
 for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,P],['landscape',844,390,true,L]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
 const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game,within=sel=>p.locator('.iw-game-mount '+sel),act=(k,id)=>within('[data-action="'+k+'"]'+(id===undefined?'':'[data-id="'+id+'"]')),bact=(k,v)=>within('[data-action="'+k+'"]'+(v===undefined?'':'[data-value="'+v+'"]')),point=a=>within('[data-point="'+a.join(',')+'"]'),frame=p.locator('.iw-frame');
 const get=()=>window.WandaoDevelopmentCenter.getInteraction().game;
 async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
 const shot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
 async function runA(key,win=true){
 const id=key.slice(0,3),f=A.getFixture(key),wit=AW.witnessFor(key),status=within('.b5b-status');let pause=false;
 if(!win){
  if(id==='C43'){await click(act('speed','2'));await click(act('jump'));await click(act('jump'));assert.match(await status.textContent(),/還在空中/);}
  else{await click(act('direction','down'));assert.match(await status.textContent(),/先選/);await click(point([3,0]));await click(act('direction','down'));}
  await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction().game.result!==null,null,{timeout:8000});return {end:await s(),refusal:true};
 }
 for(const a of wit){
  if(a.type==='speed')await click(act('speed',String(a.value)));if(a.type==='jump')await click(act('jump'));if(a.type==='select')await click(point(a.point));if(a.type==='direction')await click(act('direction',a.dir));
  if(a.ticks){
   if(!pause){await p.waitForTimeout(130);await click(act('pause'));const t=await s();assert(t.paused);await p.waitForTimeout(220);assert.equal((await s()).tick,t.tick);await click(act('resume'));assert.equal((await s()).paused,false);pause=true;}
   if(id==='C43')await p.waitForFunction(()=>{const t=window.WandaoDevelopmentCenter.getInteraction().game;return t.status==='complete'||t.support!==null&&t.tick>=t.stableUntil;},null,{timeout:8000});
   else await p.waitForFunction(()=>{const t=window.WandaoDevelopmentCenter.getInteraction().game;return t.status==='complete'||!t.drawing;},null,{timeout:6500});
  }
 }
 return {end:await s(),pause};
 }
 async function runB(key,win=true){
 const f=B.fixture(key),wit=BW.witnessFor(key,win);let gate=false,pause=false,refusal=false;
 for(const [a,v] of wit.actions){
  if(a==='wait'){await p.waitForFunction(v=>{const s=window.WandaoDevelopmentCenter.getInteraction().game;return s.phase===v||!!s.outcome;},v,{timeout:20000});assert.equal((await s()).phase,v);const t=await s();await p.waitForTimeout(220);const u=await s();assert.equal(u.tick,t.tick);assert.deepEqual(u.x,t.x);if(f.r)assert.equal(u.v,t.v);gate=true;continue;}
  await click(bact(a,v));
  if(a==='go'&&f.a){assert(await bact('power').first().isDisabled());assert(await bact('go').isDisabled());refusal=true;}
  if(a==='go'&&f.drift!==undefined){assert(await bact('force').first().isDisabled());refusal=true;}
  if(a==='go'&&!pause&&win&&(f.a||f.r)){await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getInteraction().game.tick>=12);await click(bact('pause'));const t=await s();await p.waitForTimeout(220);assert.equal((await s()).tick,t.tick);assert.deepEqual((await s()).x,t.x);await click(bact('pause'));pause=true;}
 }
 await p.waitForFunction(()=>!!window.WandaoDevelopmentCenter.getInteraction().game.outcome,null,{timeout:20000});const end=await s();assert.equal(end.outcome,win?'success':'failure');assert.equal(end.phase,'complete');
 if(f.a){assert.equal(end.contacts.length,wit.state.contacts.length);end.x.forEach((x,i)=>assert(Math.abs(x-wit.state.x[i])<1e-6));}
 if(f.r)assert.deepEqual(end.gates,wit.state.gates);
 if(f.drift!==undefined){assert(Math.abs(end.y-wit.state.y)<1e-6);assert(Math.abs(end.w-wit.state.w)<1e-6);}
 return {end,pause,gate,refusal};
 }
 for(const key of subset.filter(k=>!process.env.ONLY||process.env.ONLY.split(',').some(n=>k.startsWith(n)))){
 await go(key);const isA=A.listFixtures().includes(key),id=key.slice(0,3),sel=isA?'.b5b':'.b5bb',board=within(isA?'.b5b-board':'.b5bb .board'),box=await board.boundingBox();assert(box.width>=170);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 for(const c of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+c).isVisible());assert(await p.locator('.iw-guide-hint summary').isVisible());assert.equal(await frame.getAttribute('data-result'),null);
 if(viewport==='desktop'&&['C43-1:04','C69-1:33'].includes(key)&&!process.env.SKIP_FAILURE){
  const fail=await runA(key,false);assert.equal(fail.end.result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');if(id==='C43')assert.match(await within('.b5b-info').innerText(),/本局已結束/);await shot(key+'-loss',sel);await click(act('reset'));targeted.push({key,actualLoss:true,refusal:true});
 }
 const begin=Date.now(),r=isA?await runA(key):await runB(key);const end=r.end;assert(isA?end.result.success:end.outcome==='success',key+JSON.stringify(end));assert.equal(await frame.getAttribute('data-result'),'success');
 if(id==='C43')assert.match(await within('.b5b-info').innerText(),/已完成終臺/);
 if(isA)assert.match(await within('.b5b-status').innerText(),/成功/);
 await shot(key,sel);await click(isA?act('reset'):bact('reset'));assert.equal(await frame.getAttribute('data-result'),null);assert.equal((await s()).tick,0);
 cases.push({key,viewport,touch,width:Math.round(box.width),height:Math.round(box.height),legalWin:true,wallMs:Date.now()-begin,tick:end.tick,pause:r.pause,gate:r.gate,refusal:r.refusal,landings:end.landings,closures:end.closures,contacts:end.contacts,positions:end.x,gates:end.gates,lateral:end.y,sideSpeed:end.w});console.log('PASS',viewport,key,end.tick);save(false);
 }
 if(viewport==='desktop'&&!process.env.ONLY&&!process.env.SKIP_FAILURE){
  for(const key of ['C45-1:05','C45-2:20','C48-1:20','C48-2:06']){await go(key);const r=await runB(key,false);assert.equal(await frame.getAttribute('data-result'),'failure');await shot(key+'-loss','.b5bb');await click(bact('reset'));assert.equal((await s()).tick,0);targeted.push({key,actualLoss:true,refusal:r.refusal,feedback:r.end.feedback});}
 }
 await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
