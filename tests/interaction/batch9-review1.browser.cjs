/** Independent integrated browser stage E, after genuine blind play. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b9-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch9-a.mjs'),AW=await import('../../tools/interaction/batch9-a-witness.mjs'),D=await import('../../src/interaction/challenge/batch9-d.mjs');
 const all=[...A.listFixtures(),'C66-2:35','C66-2:08'],P=['C33-1:10','C68-2:20','C66-2:35'],L=['C33-2:11','C68-1:05','C66-2:08'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const prior=process.env.RESUME?JSON.parse(fs.readFileSync(path.join(out,'first-attempt.json'))):null;const cases=prior?.cases||[],errors=prior?.errors||[],http=prior?.http||[],leaks=prior?.leaks||[],targeted=prior?.targeted||[];const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
 for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,P],['landscape',844,390,true,L]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
 const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game,within=sel=>p.locator('.iw-game-mount '+sel),act=(k,id)=>within('[data-action="'+k+'"]'+(id===undefined?'':'[data-id="'+id+'"]')),frame=p.locator('.iw-frame');
 async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
 const shot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
 for(const key of subset.filter(k=>!cases.some(c=>c.key===k&&c.viewport===viewport))){
 await go(key);const isD=key.startsWith('C66'),initial=await s(),sel=isD?'.d662':'.b9a',box=await within(isD?'.d662-board':'.b9a-grid').boundingBox();assert(box.width>=160);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));for(const c of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+c).isVisible());assert.equal(await frame.getAttribute('data-result'),null);
 let detail={},loss=false,refusal=false,steps=0;
 if(!isD){
 const f=A.getFixture(key),w=AW.witnessFor(key),status=within('.b9a-status');await click(act('pause'));assert((await s()).paused);assert(await within('.b9a-dynamic button').first().isDisabled());await click(act('resume'));assert(!(await s()).paused);
 if(viewport==='desktop'){
  if(f.gameId==='C33'&&f.mode===1){await click(act('move',f.axis));const pre=await s();await click(act('move',f.axis));let st=await s();assert.equal(st.last.accepted,false);assert.deepEqual(st.members,pre.members);refusal=true;await click(act('submit'));}
  else if(f.gameId==='C33'&&f.mode===2){await click(act('gate',key.endsWith(':06')?'lower':'upper'));for(let i=0;i<40&&!(await s()).result;i++)await click(act('step'));assert.match(await status.innerText(),/不相容|已滿/);}
  else {await click(act('collect'));assert.match(await status.innerText(),/不能盲猜/);assert.deepEqual((await s()).collected,[]);const pre=await s();await click(act('move',Object.values(f.candidates).find(q=>Math.abs(q[0]-pre.p[0])+Math.abs(q[1]-pre.p[1])>1).join(',')));assert.equal((await s()).steps,initial.steps);assert.deepEqual((await s()).p,initial.p);assert.match(await status.innerText(),/不能穿牆或跳格/);refusal=true;await click(act('submit'));}
  assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');loss=true;await shot(key+'-loss',sel);await click(act('reset'));assert.equal((await s()).result,null);
 }
 for(const a of w){await click(act(a.type,a.id));steps++;}
 const end=await s();assert.equal(end.result.success,true,key);assert.equal(end.status,'complete');assert.equal(await frame.getAttribute('data-result'),'success');
 if(f.gameId==='C33'&&f.mode===1){assert(A.formationGoal(f,end));assert.equal(end.shape,'wide');assert.equal(new Set(end.members.map(x=>x.join(','))).size,3);for(const e of end.trace)if(e.type==='shape')for(const t of e.steps)assert.equal(Math.abs(t.from[0]-t.to[0])+Math.abs(t.from[1]-t.to[1]),1);detail={members:end.members,trace:end.trace};}
 else if(f.gameId==='C33'&&f.mode===2){assert(end.agents.every(a=>a.status==='received'&&(a.type==='both'||a.type===a.route)));assert.equal(end.agents.filter(a=>a.route==='upper').length,f.upperCap);assert.equal(end.agents.filter(a=>a.route==='lower').length,f.lowerCap);assert.equal(new Set(end.agents.map(a=>a.p.join(','))).size,4);detail={agents:end.agents,trace:end.trace};}
 else {assert(end.unique);assert.equal(A.compatibleWorlds(f,end.logs).length,1);assert.deepEqual([...end.collected].sort(),[...A.compatibleWorlds(f,end.logs)[0]].sort());assert(!('hiddenIndex' in end)&&!('world' in end));for(let i=1;i<end.moves.length;i++)assert.equal(Math.abs(end.moves[i][0]-end.moves[i-1][0])+Math.abs(end.moves[i][1]-end.moves[i-1][1]),1);assert(end.steps>=0);detail={logs:end.logs,collected:end.collected,moves:end.moves,steps:end.steps,possibleWorlds:AW.allWorlds(key).length};}
 await shot(key,sel);await click(act('reset'));assert.equal((await s()).result,null);
 }else{
 const id=key.slice(-2),f=D.getShadowFixture(id),start=()=>click(within('[data-d662-start]')),reset=()=>click(within('[data-d662-reset]')),pause=()=>click(within('[data-d662-pause]')),stop=()=>click(within('[data-d662-stop]')),waitTick=n=>p.waitForFunction(n=>window.WandaoDevelopmentCenter.getInteraction().game.tick>=n,n),awaitResult=()=>p.waitForFunction(()=>!!window.WandaoDevelopmentCenter.getInteraction().game.result);
 const aim=async q=>{const board=within('.d662-board');await board.scrollIntoViewIfNeeded();const [x,y]=await board.evaluate((svg,q)=>{const v=new DOMPoint(q[0]*100,q[1]*100).matrixTransform(svg.getScreenCTM());return [v.x,v.y];},q);if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);};
 if(viewport==='desktop'){
  await start();await aim(f.exit);await awaitResult();const st=await s();assert.equal(st.status,'failure');assert.equal(st.exposure,f.limit);assert(!st.collision);assert.equal(await frame.getAttribute('data-result'),'failure');loss=true;await shot(key+'-loss',sel);await reset();assert.equal((await s()).tick,0);assert.equal((await s()).exposure,0);
 }
 await start();await waitTick(10);await stop();const st=await s();await p.waitForTimeout(150);assert((await s()).tick>st.tick);assert.deepEqual((await s()).p,st.p);await pause();const frozen=await s();await p.waitForTimeout(250);assert.equal((await s()).tick,frozen.tick);await pause();
 // Use true in-game clock, aim at actual drawn exit with ordinary pointer.
 await waitTick(f.on+10);const t0=Date.now();await aim(f.exit);await awaitResult();const end=await s();assert.equal(end.status,'success');assert(end.exposure<f.limit&&!end.collision);assert(Math.hypot(end.p[0]-f.exit[0],end.p[1]-f.exit[1])<=.23+1e-8);assert(end.travel<=end.tick*2/120+1e-6);assert.equal(await frame.getAttribute('data-result'),'success');detail={tick:end.tick,exposure:end.exposure,limit:f.limit,travel:end.travel,normalWallMs:Date.now()-t0,p:end.p,paused:true,collision:end.collision};await shot(key,sel);await reset();assert.equal((await s()).tick,0);assert.equal((await s()).exposure,0);assert.deepEqual((await s()).p,f.start);
 }
 assert.equal(await frame.getAttribute('data-result'),null);cases.push({key,viewport,touch,width:Math.round(box.width),height:Math.round(box.height),legalWin:true,loss,refusal,steps,...detail});console.log('PASS',viewport,key,steps);save(false);
 }
 if(viewport==='desktop'){await click(p.locator('.iw-picker [data-game=C66]'));await click(p.locator('.iw-picker [data-version=C66-1]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,'C66-1');assert.equal(await within('.d662').count(),0);assert(await within('button').count()>0);targeted.push({ver:'C66-1',retainedOwner:true,academy:st.academyId});}
 await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
