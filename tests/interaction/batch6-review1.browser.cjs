/** Independent E after 12 blind trials: actual official workbench, normal pointer/tap, no state injection, M11 only in Node. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b6-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch6-a.mjs'),AW=await import('../../tools/interaction/batch6-a-witness.mjs'),B=await import('../../src/interaction/challenge/batch6-b.mjs'),BW=await import('../../tools/interaction/batch6-b-witness.mjs');
 const all=[...A.listFixtures(),...B.fixtureKeys],P=['C28-3:36','C32-3:05','C34-2:40'],L=['C28-2:21','C32-3:39','C34-1:32'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],errors=[],http=[],leaks=[],targeted=[];
 const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
 for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,P],['landscape',844,390,true,L]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
 const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game,within=sel=>p.locator('.iw-game-mount '+sel),act=(k,id)=>within('[data-action="'+k+'"]'+(id===undefined?'':'[data-id="'+id+'"]')),bact=(k,v)=>within('[data-action="'+k+'"]'+(v===undefined?'':'[data-value="'+v+'"]')),frame=p.locator('.iw-frame');
 async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
 const shot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
 for(const key of subset.filter(k=>!process.env.ONLY||process.env.ONLY.split(',').some(n=>k.startsWith(n)))){
 await go(key);const isA=A.listFixtures().includes(key),id=key.slice(0,3),sel=isA?'.b6a':'.b6b',board=within(isA?'.b6a-body':'.b6b .board'),box=await board.boundingBox();assert(box.width>=240);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const initial=await s();for(const c of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+c).isVisible());assert(await p.locator('.iw-guide-hint summary').isVisible());assert.equal(await frame.getAttribute('data-result'),null);
 let refuse=false,actualLoss=false,steps=0,reversible=false,details={};
 if(isA){
 const f=A.getFixture(key),w=AW.witnessFor(key),status=within('.b6a-status');
 await click(act('pause'));assert((await s()).paused);assert(await act(f.mode===1?'slot':f.mode===2?'add':'process').first().isDisabled());await click(act('resume'));assert.equal((await s()).paused,false);
 if(f.mode===1){await click(act('slot','A'));await click(act('slot','B'));assert.match(await status.innerText(),/已有性質/);assert.deepEqual((await s()).held,initial.held);refuse=true;await click(act('slot','T'));assert.equal((await s()).held.A,null);assert.match(await status.innerText(),/原位置立即失去/);await click(act('slot','T'));await click(act('slot','A'));assert.deepEqual((await s()).held,initial.held);reversible=true;await click(act('reset'));}
 else if(f.mode===2){await click(act('add',f.conflict[0][0]));const before=await s();await click(act('add',f.conflict[0][1]));assert.match(await status.innerText(),/不相容/);assert.deepEqual((await s()).stock,before.stock);refuse=true;await click(act('reset'));
 if(key==='C28-2:21'&&viewport==='desktop'){for(const a of ['h','h','h','t'])await click(act('add',a));assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');assert.match(await status.innerText(),/餘量不足/);actualLoss=true;await shot(key+'-loss',sel);await click(act('reset'));}}
 else{const bad=key.endsWith(':20')?'punch':'boil';await click(act('process',bad));assert.match(await status.innerText(),/前提尚未成立/);assert.deepEqual((await s()).resources,initial.resources);refuse=true;
 if(viewport==='desktop'){const seq=key.endsWith(':20')?['heat','punch','cool','seal','polish']:['slice','boil','sauce','drain'];for(const a of seq)await click(act('process',a));const st=await s();assert.equal(key.endsWith(':20')?st.state.sealed:st.state.flavor,false);await click(act('submit'));assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');actualLoss=true;await shot(key+'-loss',sel);await click(act('reset'));}}
 for(const a of w){await click(act(a.type,a.id));steps++;if(a.type!=='submit')assert.equal((await s()).last.accepted,true);}
 const end=await s();assert.equal(end.result.success,true);assert.match(await status.innerText(),/成功/);details={held:end.held,stock:end.stock,values:end.values,state:end.state,resources:end.resources,mid:end.midSeen};await shot(key,sel);await click(act('reset'));assert.equal((await s()).result,null);
 }else{
 const f=B.fixture(key),w=BW.witnessFor(key,true);
 if(key==='C32-3:39'){await click(bact('port','A2'));assert.equal((await s()).assign.X,null);refuse=true;}
 if(key==='C32-3:05'){await click(bact('port','C'));assert.equal((await s()).assign.X,null);refuse=true;}
 if(key==='C34-1:01'||key==='C34-1:32'){await click(bact('touch','B'));assert.equal((await s()).tools.X,1);refuse=true;}
 if(key==='C34-2:40'){await click(bact('place',2));assert.equal((await s()).anchor,null);refuse=true;}
 for(const a of w.actions){await click(bact(a.type,a.id));steps++;}
 const end=await s();assert.equal(end.result.success,true,key);assert.equal(end.status,'complete');if(f.loads)assert.deepEqual(end.assign,w.state.assign);if(f.pieces)assert.deepEqual(end.active,w.state.active);if(f.target)assert.deepEqual(end.marks,w.state.marks);details={assign:end.assign,beamRoot:end.beamRoot,active:end.active,tools:end.tools,marks:end.marks,history:end.history};await shot(key,sel);await click(bact('reset'));assert.equal((await s()).moves,0);
 }
 assert.equal(await frame.getAttribute('data-result'),null);cases.push({key,viewport,touch,width:Math.round(box.width),height:Math.round(box.height),legalWin:true,refuse,actualLoss,reversible,steps,...details});console.log('PASS',viewport,key,steps);save(false);
 }
 if(viewport==='desktop'&&!process.env.ONLY){
 for(const key of B.fixtureKeys){await go(key);const w=BW.witnessFor(key,false);for(const a of w.actions)await click(bact(a.type,a.id));const st=await s();assert.equal(st.result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');await shot(key+'-loss','.b6b');await click(bact('reset'));assert.equal((await s()).moves,0);targeted.push({key,actualLoss:true,feedback:st.feedback,sameRetry:true});}
 // Retained two C32 owners: real prior UI refusal and route remains, not another full old solve.
 await go('C32-1:20');assert.equal(await within('.b6b').count(),0);await click(within('.ig-assembly [data-slot=drive][data-part=wheel]'));await click(within('.ig-assembly [data-route=S-A]'));assert.match(await within('.ig-assembly .ia-feedback').innerText(),/還缺瓶梗.*未扣電/);targeted.push({key:'C32-1:20',retainedOwner:true,actualRefusal:true});
 await go('C32-2:40');assert.equal(await within('.b6b').count(),0);await click(within('.ig-assembly [data-slot=hood][data-part=square]'));assert.match(await within('.ig-assembly .ia-feedback').innerText(),/方罩.*圓轉方環/);targeted.push({key:'C32-2:40',retainedOwner:true,actualRefusal:true});
 }
 await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
