/** Independent E after ten blind trials. Real normal UI, active wall-clock. No time acceleration/injected result. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b5a-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch5a-a.mjs'),AW=await import('../../tools/interaction/batch5a-a-witness.mjs'),B=await import('../../src/interaction/challenge/batch5a-b.mjs'),BW=await import('../../tools/interaction/batch5a-b-witness.mjs');
 const all=[...A.listFixtures(),...Object.keys(BW.lanes),...B.fixtureKeys],P=['C07-2:31','C08-3:28','C18-2:05'],L=['C07-1:20','C08-3:05','C18-1:28'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],errors=[],http=[],leaks=[],targeted=[];
 const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
 for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,P],['landscape',844,390,true,L]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
 const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game,within=sel=>p.locator('.iw-game-mount '+sel),act=k=>within('[data-action="'+k+'"]'),ctrl=k=>within('[data-control="'+k+'"]'),frame=p.locator('.iw-frame');
 const waitTick=async t=>p.waitForFunction(t=>{const g=window.WandaoDevelopmentCenter.getInteraction().game;return g.tick>=t||!!g.outcome},t,{timeout:30000});
 const terminal=()=>p.waitForFunction(()=>!!window.WandaoDevelopmentCenter.getInteraction().game.outcome,null,{timeout:30000});
 async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
 const shot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
 async function position(controls){await controls[0][1].scrollIntoViewIfNeeded();const res={};for(const [k,l] of controls){const r=await l.boundingBox();res[k]=[r.x+r.width/2,r.y+r.height/2];}return res;}
 async function pointer(xy){if(touch)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy);}
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
 for(const key of subset.filter(k=>!process.env.ONLY||process.env.ONLY.split(',').some(n=>k.startsWith(n)))){
 await go(key);const id=key.slice(0,3),initial=await s();assert.equal(await frame.getAttribute('data-result'),null,key);
 for(const c of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+c).isVisible());assert(await p.locator('.iw-guide-hint summary').isVisible());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const startWall=Date.now();let result,details={},box,stopTick,elapsed,preRoll=false;
 if(id==='C07'){
 const f=A.getFixture(key),wit=AW.witnessFor(key),board=within('.b5a7-board');box=await board.boundingBox();await click(act('start'));await p.waitForTimeout(880);assert((await s()).piece.y>=1);await click(act('pause'));const st=await s();await p.waitForTimeout(300);assert.equal((await s()).tick,st.tick);assert.deepEqual((await s()).piece,st.piece);await click(act('resume'));assert.equal((await s()).paused,false);
 if(key==='C07-1:01'&&viewport==='desktop'){for(let i=0;i<6;i++)await click(act('left'));assert.match(await within('.b5a7-status').innerText(),/不能橫移/);await click(act('reset'));await click(act('start'));await click(act('drop'));await click(act('drop'));assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');await shot(key+'-loss','.b5a7');targeted.push({key,actualFailure:true,refusal:true,paused:true});}
 await click(act('reset'));const start=Date.now();for(const a of wit){await click(act(a.type));if(a.type==='start')await p.waitForTimeout(850);}
 const end=await s();assert.equal(end.result?.success,true,key+' '+JSON.stringify(end));assert(end.tick>=16);assert.equal(end.lines,f.target);assert.match(await within('.b5a7-status').innerText(),/成功/);await shot(key,'.b5a7');result=end.result.success;stopTick=end.tick;elapsed=Date.now()-start;details={lines:end.lines,placed:end.placed,wallMs:elapsed,paused:true};await click(act('reset'));assert.equal((await s()).started,false);
 }else if(id==='C08'){
 box=await within('.igr-board').boundingBox();const f=BW.lanes[key];await click(ctrl('start'));const begin=Date.now();await waitTick(20);await click(ctrl('pause'));let st=await s();await p.waitForTimeout(350);assert.equal((await s()).tick,st.tick);await click(ctrl('pause'));assert.equal((await s()).paused,false);
 for(let i=0;i<f.length;i++){if(i)await waitTick(i*216+3);await click(ctrl('lane'+f[i]));if(i===0){await click(ctrl('lane'+((f[i]+1)%3)));assert.match(await within('.igr-lane').innerText(),/已經選定|只能選一次/);}}
 await terminal();const end=await s();assert.equal(end.outcome,'success',key+JSON.stringify(end));assert.equal(end.beat,8);assert.equal(end.tick,1728);await shot(key,'.igr-lane');result=end.outcome==='success';stopTick=end.tick;details={waves:end.beat,events:end.resolved,wallMs:Date.now()-begin,paused:true};await click(ctrl('reset'));assert.equal((await s()).tick,0);
 }else{
 const f=B.fixture(key),root=within('.rhythm');box=await within('.rhythm .stage').boundingBox();
 // Keep actual pointer controls in view; collect actual post-start coordinates and wait on real clock.
 await click(ctrl('start'));const begin=Date.now();await ctrl('key-'+f.keys[0]).scrollIntoViewIfNeeded();let pos=await position(f.keys.map(k=>[k,ctrl('key-'+k)]));
 if(f.preRoll){const before=await s();assert(before.tick<0);await pointer(pos[f.keys[0]]);const after=await s();assert.equal(after.errors,0);assert.equal(after.hits,0);preRoll=true;}
 if(key==='C18-1:37'&&viewport==='desktop'||f.preRoll){await waitTick(30);await click(ctrl('pause'));const st=await s();await p.waitForTimeout(350);assert.equal((await s()).tick,st.tick);await click(ctrl('pause'));assert.equal((await s()).paused,false);pos=await position(f.keys.map(k=>[k,ctrl('key-'+k)]));}
 for(const beat of f.beats){if(!beat.key)continue;await waitTick(beat.center-8);await pointer(pos[beat.key]);}
 await terminal();const end=await s();if(end.outcome!=='success'){console.error('timing failure',key,JSON.stringify(end));await shot(key+'-timing-failure','.rhythm');targeted.push({key,viewport,timingFailure:true,events:end.events});save(false);}
 assert.equal(end.outcome,'success',key);assert(end.hits>=f.min&&end.errors<=f.errors);assert.equal(end.tick,f.end);assert(end.events.filter(e=>e.type==='hit').every(e=>{const b=f.beats[e.beat-1];return e.key===b.key&&e.tick>=b.start&&e.tick<=b.end;}));for(const i of f.required)assert.equal(end.marks[i-1],'hit');if(f.each)assert(f.keys.every(k=>end.perKey[k]>=f.each));await shot(key,'.rhythm');result=true;stopTick=end.tick;details={hits:end.hits,errors:end.errors,perKey:end.perKey,events:end.events,wallMs:Date.now()-begin,preRollChecked:preRoll};await click(ctrl('reset'));assert.equal((await s()).started,false);
 }
 assert(result);assert.equal(await frame.getAttribute('data-result'),null,key+' reset');
 cases.push({key,viewport,touch,width:Math.round(box.width),height:Math.round(box.height),legalWin:true,stopTick,wallWhole:Date.now()-startWall,...details});console.log('PASS',viewport,key,stopTick);save(false);
 }
 // Existing real-time owners: necessary start/pause/reset point only (not redundant complete reruns).
 if(viewport==='desktop'&&!process.env.SKIP_OLD&&!process.env.ONLY){for(const key of ['C08-1:15','C08-2:05','C17-1:17','C17-2:12']){await go(key);await click(ctrl('start'));await p.waitForTimeout(300);await click(ctrl('pause'));const st=await s();assert(st.paused);await p.waitForTimeout(200);assert.equal((await s()).tick,st.tick);await click(ctrl('reset'));assert.equal((await s()).tick,0);targeted.push({key,retainedOwner:true,startPauseReset:true});} }
 await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
