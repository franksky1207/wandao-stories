/** Independent E after 12 blind trials. Official workbench, normal pointer/touch, offline witness only in Node. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b4b-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const B=await import('../../src/interaction/challenge/batch4b-b.mjs'),W=await import('../../tools/interaction/batch4b-b-witness.mjs'),all=B.fixtureKeys;
 const repsP=['C55-2:37','C56-2:12','C63-2:37'],repsL=['C55-1:01','C56-1:12','C63-1:37'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[],errors=[],http=[],leaks=[],targeted=[];
 const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 const sum=a=>a.reduce((x,y)=>x+y,0);
 function denialCard(key){const f=B.fixture(key),proto=B.makePrototype(key),q=[{s:proto.initial(),a:[]}];for(let i=0;i<q.length;i++){const {s,a}=q[i];if(s.status!=='active')continue;const legal=s.leader==='enemy'?B.legalFollow(s.own,s.lead):s.own,bad=s.own.find(x=>!legal.includes(x));if(bad)return {prefix:a,bad};for(const card of legal)q.push({s:proto.reduce(s,{type:'card',card}),a:[...a,card]});}return null;}
 try{
  for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,repsP],['landscape',844,390,true,repsL]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   const click=l=>touch?l.tap({timeout:5000}):l.click({timeout:5000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game;
   const within=sel=>p.locator('.iw-game-mount '+sel),act=k=>within('[data-action="'+k+'"]'),frame=p.locator('.iw-frame'),feedback=within('.b4bb .feedback');
   await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
   async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
   async function op(a){let sel;if(a.type==='card')sel='[data-card="'+a.card+'"]';else if(a.type==='pit')sel='[data-pit="'+a.i+'"]';else if(a.type==='select')sel='[data-pile="'+a.pile+'"]';else sel='[data-amount="'+a.amount+'"]';await click(within(sel));}
   const screenshot=async(key,sel='.b4bb')=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
   for(const key of subset.filter(k=>!process.env.ONLY||process.env.ONLY.split(',').some(n=>k.startsWith(n)))){
    await go(key);const id=key.slice(0,3),f=B.fixture(key),wit=W.witnessFor(key,true),proto=B.makePrototype(key),initial=await s();
    assert.equal(initial.moves,0,key);assert.equal(await frame.getAttribute('data-result'),null,key);
    for(const cls of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+cls).isVisible(),key+' H1 '+cls);
    assert(await p.locator('.iw-guide-hint summary').isVisible(),key+' H5');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' overflow');
    const size=await within('.b4bb .stage').boundingBox();assert(size.width>220&&size.width<=w,key+' stage');
    let refusal=false,opp=0,steps=0,checks=0,firstGuide=false;
    if(id==='C55'){
     const guidance=await p.locator('.iw-guide-controls').innerText();assert.match(guidance,/同色點數大者贏/);if(f.trump)assert.match(guidance,/金色是王牌.*仍要優先跟色/);else assert.match(guidance,/異色.*先出牌/);firstGuide=true;
     if(viewport==='desktop'&&key==='C55-2:01')await p.locator('.iw-game-frame').screenshot({path:path.join(out,'C55-H1-final.jpg'),type:'jpeg',quality:64});
     const d=denialCard(key);if(d){for(const card of d.prefix)await op({type:'card',card});const before=await s();await op({type:'card',card:d.bad});assert.match(await feedback.textContent(),/必須先跟/);assert.deepEqual((await s()).own,before.own);assert.equal((await s()).moves,before.moves);refusal=true;await click(act('reset'));}
    }else if(id==='C56'){
     await op({type:'pit',i:f.slot});assert.match(await feedback.textContent(),/不能再次/);assert.equal((await s()).moves,0);refusal=true;
     if(f.capture){const q=f.counts.findIndex((n,i)=>n>0&&i!==f.slot&&!f.allowed.includes(i));await op({type:'pit',i:q});assert.match(await feedback.textContent(),/對面坑/);assert.deepEqual((await s()).counts,initial.counts);}
    }
    for(const a of wit.actions){
     const before=await s(),expect=proto.reduce(before,a);await op(a);steps++;const after=await s();
     if(id==='C55'){assert.deepEqual(after.tricks,expect.tricks);assert.deepEqual(after.enemy,expect.enemy);assert.deepEqual(after.own,expect.own);opp+=after.tricks.length-before.tricks.length;checks++;}
     else if(id==='C56'){const ref=W.referenceSow(f,before.counts,a.i);assert.deepEqual(after.counts,ref.counts);assert.deepEqual(after.path,ref.path);assert.equal(after.last,ref.last);assert.equal(after.capture?.amount??0,ref.cap);assert.equal(sum(after.counts),sum(initial.counts));checks++;}
     else if(a.type==='select')assert.equal(after.selected,a.pile);
     else{const tmp=before.piles.map((n,i)=>i===before.selected?n-a.amount:n);if(sum(tmp)){const ref=W.refTakeOpponent(f,tmp);assert.deepEqual(after.piles,tmp.map((n,i)=>i===ref.pile?n-ref.amount:n));assert.equal(after.events.at(-1).side,'enemy');assert.equal(after.events.at(-1).pile,ref.pile);assert.equal(after.events.at(-1).amount,ref.amount);opp++;}else assert.deepEqual(after.piles,tmp);checks++;}
    }
    const final=await s();assert.equal(final.result.success,true,key);assert.match(await feedback.textContent(),/成功/);assert.equal(await frame.getAttribute('data-result'),'success');
    if(id==='C55'){assert.deepEqual(final.tricks,wit.final.tricks);assert.equal(final.tricks.length,f.own.length);assert.equal(opp,f.own.length);assert.match(await within('.b4bb').innerText(),/全部已結算/);}
    else if(id==='C56'){assert.deepEqual(final.counts,wit.final.counts);assert.equal(sum(final.counts),sum(initial.counts));if(f.capture)assert(final.capturedTotal>0);}
    else{assert.deepEqual(final.history,wit.final.history);assert.equal(opp,wit.opponentChecks.length);assert.equal(sum(final.piles),0);assert.match(await within('.b4bb').innerText(),/已結束｜你取.*手/);}
    await screenshot(key);await click(act('reset'));
    const retried=await s();assert.equal(retried.moves,0);assert.deepEqual(id==='C55'?retried.own:id==='C56'?retried.counts:retried.piles,id==='C55'?initial.own:id==='C56'?initial.counts:initial.piles);assert.equal(await frame.getAttribute('data-result'),null);
    cases.push({key,viewport,touch,stage:Math.round(size.width),legalWin:true,steps,checks,opp,refusal,firstGuide,sameDifficultyRetry:true,independentCounts: id==='C63'?null:{wins:wit.allPathSuccess,losses:wit.allPathFailure}});console.log('PASS',viewport,key,steps);save(false);
   }
   if(viewport==='desktop'&&!process.env.ONLY){
    for(const key of ['C55-1:37','C55-2:37','C56-1:12','C56-2:12','C63-1:37','C63-2:37']){
     await go(key);let loss=W.witnessFor(key,false);for(const a of loss.actions)await op(a);assert.equal((await s()).result.success,false);assert.match(await feedback.textContent(),/失敗/);assert.equal(await frame.getAttribute('data-result'),'failure');await screenshot(key+'-loss');await click(act('reset'));assert.equal((await s()).moves,0);targeted.push({key,terminal:'loss',actualUI:true,retry:true});
    }
    await go('C63-2:01');for(const a of [{type:'select',pile:0},{type:'take',amount:1}])await op(a);const old=await s();await op({type:'select',pile:0});assert.match(await feedback.textContent(),/沒有可拿/);assert.deepEqual((await s()).piles,old.piles);assert.equal((await s()).moves,old.moves);targeted.push({key:'C63-2:01',emptyPileRejection:true});
   }
   await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
