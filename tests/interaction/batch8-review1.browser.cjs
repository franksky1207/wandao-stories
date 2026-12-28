/** Independent integrated browser stage E. M11 read only by Node after all blind trials. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b8-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch8-a.mjs'),AW=await import('../../tools/interaction/batch8-a-witness.mjs'),B=await import('../../src/interaction/challenge/batch8-b.mjs'),BW=await import('../../tools/interaction/batch8-b-witness.mjs');
 const all=[...A.listFixtures(),...B.fixtureKeys],P=['C29-1:12','C29-3:21','C31-3:34'],L=['C29-2:11','C31-3:02'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],errors=[],http=[],leaks=[],targeted=[];const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
 for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,P],['landscape',844,390,true,L]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
 const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game,within=sel=>p.locator('.iw-game-mount '+sel),act=(k,id)=>within('[data-action="'+k+'"]'+(id===undefined?'':'[data-id="'+id+'"]')),bact=(k,v)=>within('[data-action="'+k+'"]'+(v===undefined?'':'[data-value="'+v+'"]')),frame=p.locator('.iw-frame');
 async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
 const shot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
 for(const key of subset){
 await go(key);const isA=key.startsWith('C29'),initial=await s(),sel=isA?'.b8a':'.b8b',box=await within(isA?'.b8a-grid,.b8a-phase':'.b8b .board').boundingBox();assert(box.width>=170);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));for(const c of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+c).isVisible());assert.equal(await frame.getAttribute('data-result'),null);
 let detail={},loss=false,refusal=false,steps=0;
 if(isA){
 const f=A.getFixture(key),w=AW.witnessFor(key),status=within('.b8a-status');await click(act('pause'));assert((await s()).paused);assert(await within('.b8a-grid button,.b8a-phase button').first().isDisabled());await click(act('resume'));assert(!(await s()).paused);
 if(viewport==='desktop'){
  if(f.mode===1){await click(act('cell',f.root.join(',')));await click(act('cell',f.targets[0].join(',')));assert.deepEqual((await s()).parents,initial.parents);assert.equal((await s()).supply,initial.supply);assert.match(await status.innerText(),/不可跳格/);refusal=true;await click(act('submit'));}
  else if(f.mode===2){await click(act('wave'));assert.equal((await s()).supply,initial.supply);assert.equal((await s()).steps,0);refusal=true;await click(act('cell',f.seeds[0].join(',')));await click(act('wave'));assert.match(await status.innerText(),/保護用途格/);}
  else {await click(act('advance','B'));assert.deepEqual((await s()).stages,initial.stages);assert.equal((await s()).supply,initial.supply);assert.match(await status.innerText(),/本次沒有扣料/);refusal=true;await click(act('submit'));}
  assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');loss=true;await shot(key+'-loss',sel);await click(act('reset'));assert.equal((await s()).supply,initial.supply);assert.equal((await s()).result,null);
 }
 for(const a of w){await click(act(a.type,a.id));steps++;}
 const end=await s();assert.equal(end.result.success,true,key);assert.equal(end.status,'complete');assert.equal(await frame.getAttribute('data-result'),'success');assert(end.supply>=f.reserve);
 if(f.mode===1){assert(Object.values(A.branchStatus(f,end)).every(x=>Array.isArray(x)?x.every(Boolean):x));assert.equal(Object.keys(end.parents).length-1,f.supply-end.supply);detail={parents:end.parents,supply:end.supply};}
 else if(f.mode===2){assert(Object.values(A.waveStatus(f,end)).every(x=>Array.isArray(x)?x.every(Boolean):x));assert.deepEqual(end.feed,[]);assert.deepEqual(end.isolate,[]);assert.equal(new Set(end.grown).size,end.grown.length);assert.equal(end.grown.length-f.seeds.length,f.supply-end.supply);detail={history:end.history,supply:end.supply,grown:end.grown};}
 else{assert.deepEqual(end.stages,f.goal);assert.equal(end.rolls,0);detail={stages:end.stages,history:end.history,supply:end.supply};}
 await shot(key,sel);await click(act('reset'));assert.equal((await s()).result,null);assert.equal((await s()).supply,initial.supply);
 }else{
 const f=B.fixture(key),plan=BW.plans[key],enumResult=BW.enumerate(key);assert(enumResult.match);const checks=[];
 async function choose(phases){for(const [id,v] of Object.entries(phases))await click(bact('phase',id+':'+v));assert.deepEqual((await s()).phases,phases);const e=BW.reference(f,phases);const rendered=await within('.event').evaluateAll(es=>es.map(x=>[Number(x.dataset.beat),x.dataset.track,x.dataset.start==='true',x.dataset.active==='true',x.classList.contains('conflict')]));assert.equal(rendered.length,72);for(const [beat,id,start,active,conflict] of rendered){const ev=e.timeline[beat-1];assert.equal(start,ev.tracks[id].start);assert.equal(active,ev.tracks[id].active);assert.equal(conflict,e.conflicts.includes(beat)&&['B','C'].includes(id));}return e;}
 if(viewport==='desktop'){for(const mode of ['conflict','miss']){const e=await choose(plan[mode]);assert(!e.success);await click(bact('check'));const st=await s();assert.equal(st.result,undefined);assert.match(st.feedback,mode==='conflict'?/衝突/:/未完成/);checks.push({mode,phases:plan[mode],feedback:st.feedback,conflicts:e.conflicts,hits:e.hits});await shot(key+'-'+mode,sel);}}
 const e=await choose(plan.win);assert(e.success);await click(bact('preview'));assert.equal((await s()).previewBeat,1);assert.equal((await s()).result,undefined);assert.equal(await within('.beat.highlight').count(),1);await click(bact('check'));const end=await s();assert.equal(end.result.success,true);assert.equal(end.verified.success,true);assert.equal(await frame.getAttribute('data-result'),'success');await shot(key,sel);await click(bact('reset'));assert.deepEqual((await s()).phases,{A:1,B:1,C:1});assert.equal((await s()).result,undefined);steps=3;detail={checks,hits:e.hits,conflicts:e.conflicts,all72Rendered:true,enumerated:enumResult.tested,match:enumResult.match};
 }
 assert.equal(await frame.getAttribute('data-result'),null);cases.push({key,viewport,touch,width:Math.round(box.width),height:Math.round(box.height),legalWin:true,loss,refusal,steps,...detail});console.log('PASS',viewport,key,steps);save(false);
 }
 if(viewport==='desktop'){for(const ver of ['C31-1','C31-2']){await click(p.locator('.iw-picker [data-game=C31]'));await click(p.locator('.iw-picker [data-version="'+ver+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,ver);assert.equal(await within('.b8b').count(),0);assert(await within('button').count()>0);targeted.push({ver,retainedOwner:true,academy:st.academyId});}}
 await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
