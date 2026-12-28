/** Independent stage E after blind: actual integrated workbench, real pointer and touch. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b7-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch7-a.mjs'),W=await import('../../tools/interaction/batch7-a-witness.mjs');
 const all=A.listFixtures(),P=['C30-2:10','C39-1:21','C39-3:33'],L=['C30-1:27','C30-3:21','C39-2:12'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],errors=[],http=[],leaks=[],targeted=[];
 const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
 for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,P],['landscape',844,390,true,L]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
 const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game,within=sel=>p.locator('.iw-game-mount '+sel),act=(k,id,delta)=>within('[data-action="'+k+'"]'+(id===undefined?'':'[data-id="'+id+'"]')+(delta===undefined?'':'[data-delta="'+delta+'"]')),frame=p.locator('.iw-frame'),status=within('.b7a-status');
 async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
 const shot=async(key)=>within('.b7a').screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
 for(const key of subset){
 await go(key);const f=A.getFixture(key),witness=W.witnessFor(key);assert(witness.length);
 const initial=await s(),box=await within('.b7a-board').boundingBox();assert(box.width>=160);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));for(const c of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+c).isVisible());assert.equal(await frame.getAttribute('data-result'),null);
 await click(act('pause'));assert((await s()).paused);assert(await within('.b7a-dynamic button').first().isDisabled());await click(act('resume'));assert(!(await s()).paused);
 let refusal=false,loss=false,reversible=false;const attempt=async a=>click(act(a.type,a.id,a.delta));
 // All six versions get a genuine failed setup + free same seed reset in desk view.
 if(viewport==='desktop'){
 if(f.gameId==='C30'&&f.mode===3)await click(act('press',String(f.start===1?0:f.rest.length-1)));
 else await click(act('submit'));
 assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');assert.match(await status.innerText(),/未通過|滑落|失去承托/);await shot(key+'-loss');loss=true;await click(act('reset'));const reset=await s();assert.equal(reset.result,null);assert.equal(await frame.getAttribute('data-result'),null);
 if(f.gameId==='C30'&&f.mode===2){
  assert.match(await within('.b7a-state').innerText(),/空載預估接點高度/);assert.match(await within('.b7a-state').innerText(),/試件尚未放上/);assert(!((await p.locator('.iw-guide-success').innerText()).includes('高さ')));
  await click(act('pin','2'));await click(act('pin','4'));const b=(await s()).pins;await click(act('pin','6'));assert.deepEqual((await s()).pins,b);assert.equal((await s()).last.accepted,false);refusal=true;
  const geometry=await within('.b7a-board').innerHTML();await click(act('load'));assert((await s()).loaded);assert.notEqual(await within('.b7a-board').innerHTML(),geometry);await click(act('load'));assert(!(await s()).loaded);assert.equal(await within('.b7a-board').innerHTML(),geometry);reversible=true;await click(act('reset'));
 }else if(f.gameId==='C39'&&f.mode===2){
  for(let i=0;i<7;i++){const pre=await s();await click(act('adjust','bound',-.5));const after=await s();if(!after.last.accepted){assert.equal(after.bound,pre.bound);assert.deepEqual(after.objects,pre.objects);refusal=true;break;}}
  const before=await s();await click(act('adjust','bound',.5));const after=await s();assert.deepEqual(after.objects.filter(o=>o.side==='left'),before.objects.filter(o=>o.side==='left'));reversible=true;await click(act('reset'));
 }else if(f.gameId==='C30'&&f.mode===1||f.gameId==='C39'&&f.mode===1){
  for(let i=0;i<10;i++){const pre=await s();await click(act('adjust','top',.5));const after=await s();if(!after.last.accepted){assert.equal(after.top,pre.top);assert.equal(after.bottom,pre.bottom);refusal=true;break;}}
  assert(refusal);await click(act('reset'));
 }
 }
 for(const a of witness)await attempt(a);
 const end=await s();assert.equal(end.result.success,true,key);assert.equal(end.status,'complete');assert.equal(await frame.getAttribute('data-result'),'success');assert.match(await status.innerText(),/成功/);
 let detail={};
 if(f.gameId==='C30'&&f.mode===1){for(const [piece,sign] of [[f.left,1],[f.right,-1]])for(const x of [piece.x,piece.x+piece.w])for(const y of [piece.y,piece.y+piece.h])assert(sign*(x-(end.top+(end.bottom-end.top)*y/f.h))<=1e-8);detail={top:end.top,bottom:end.bottom};}
 else if(f.gameId==='C30'&&f.mode===2){assert(end.loaded&&end.pins.length<=2);const v=A.supportState(f,end);assert(v.stable&&v.clear);detail=v;}
 else if(f.gameId==='C30'&&f.mode===3){assert.equal(end.pressed,null);assert.equal(end.at,f.target);assert(end.history.some(x=>x.path.length>1));detail={at:end.at,history:end.history};}
 else if(f.gameId==='C39'&&f.mode===1){const v=A.areaState(f,end);assert(v.every(x=>x.met));detail={top:end.top,bottom:end.bottom,coverage:v};}
 else if(f.gameId==='C39'&&f.mode===2){assert(end.bound>=4.5&&end.bound<=5.5);for(const o of end.objects){assert(o.x>=o.range[0]-1e-8&&o.x<=o.range[1]+1e-8);assert(o.side==='left'?o.x+o.r<=end.bound+1e-8:o.x-o.r>=end.bound-1e-8);for(const q of end.objects)if(o.id!==q.id)assert(Math.abs(o.x-q.x)+1e-8>=o.r+q.r);}detail={bound:end.bound,objects:end.objects};}
 else{const v=A.frameState(f,end);assert.equal(v.count,f.quota);assert(v.targets&&v.protected&&v.center);detail=v;}
 await shot(key);await click(act('reset'));assert.equal((await s()).result,null);assert.equal(await frame.getAttribute('data-result'),null);cases.push({key,viewport,touch,boardWidth:Math.round(box.width),boardHeight:Math.round(box.height),legalWin:true,loss,refusal,reversible,steps:witness.length,detail});console.log('PASS',viewport,key,witness.length);save(false);
 }
 if(viewport==='desktop'){
 // Old version owner only: ensure prior C38/C40/C42 still resolve to the preexisting presentation.
 for(const id of ['C38','C40','C42']){await click(p.locator('.iw-picker [data-game="'+id+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.gameId,id);assert.equal(await within('.b7a').count(),0);assert(await p.locator('.iw-game-mount button').count()>0);targeted.push({id,retainedOwner:true,version:st.versionId,academy:st.academyId});}
 }
 await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
