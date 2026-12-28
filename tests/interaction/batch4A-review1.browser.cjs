/** Independent stage E after 18 player-visible blind trials. Official workbench, normal pointer/touch; offline witness in Node only. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b4a-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch4a-a.mjs'),Aw=await import('../../tools/interaction/batch4a-a-witness.mjs'),B=await import('../../src/interaction/challenge/batch4a-b.mjs'),Bw=await import('../../tools/interaction/batch4a-b-witness.mjs');
 const all=[...A.listFixtures(),...B.fixtureKeys],repP=['C04-2:37','C11-2:31','C09-1:01','C15-3:22'],repL=['C04-1:02','C11-1:34','C09-2:25','C15-2:26'];
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let cases=[],errors=[],http=[],leaks=[],targeted=[];
 const save=(ok,fail)=>fs.writeFileSync(path.join(out,ok?'technical.json':'technical-partial.json'),JSON.stringify({ok,browser:browser.version(),cases,targeted,errors,http,leaks,fail},null,2));
 try{
  for(const [viewport,w,h,touch,subset] of [['desktop',1366,900,false,all],['portrait',390,844,true,repP],['landscape',844,390,true,repL]].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   const click=l=>touch?l.tap({timeout:6000}):l.click({timeout:6000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game;
   await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
   async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
   const within=sel=>p.locator('.iw-game-mount '+sel),act=k=>within('[data-action="'+k+'"]'),cell=i=>within('[data-index="'+i+'"]'),edge=k=>within('button[data-edge="'+k+'"]'),pair=k=>within('[data-pair="'+k+'"]'),bcell=i=>within('[data-cell="'+i+'"]'),col=i=>within('[data-col="'+i+'"]'),frame=p.locator('.iw-frame');
   const screenshot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
   const bAct=async a=>{if(a.type==='place')await click(bcell(a.i));else if(a.type==='drop')await click(col(a.col));else await click(act('pass'));};
   for(const key of subset.filter(k=>(!process.env.ONLY||process.env.ONLY.split(',').some(n=>k.startsWith(n)))&&!(process.env.RESUME&&viewport==='desktop'&&A.listFixtures().includes(k)))){
    await go(key);const kind=key.slice(0,3),isA=A.listFixtures().includes(key),initial=await s();assert.equal(initial.result??null,null,key);assert.equal(await frame.getAttribute('data-result'),null,key);
    for(const cls of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+cls).isVisible(),key+' H1 '+cls);
    assert(await p.locator('.iw-guide-hint summary').isVisible(),key+' H5');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' overflow');
    let size,refusal=false,actualFailure=false,steps=0,bridgeTurn=false,realSVG=false,opponentChecks=0;
    if(isA){
     const f=A.getFixture(key),witness=Aw.witnessFor(key),board=within('.b4a-diagram,.b4a-grid'),status=within('.b4a-status');size=await board.boundingBox();assert(size.width>220,key+' board');
     await click(act('pause'));assert.equal((await s()).paused,true);await click(act('resume'));assert.equal((await s()).paused,false);
     if(kind==='C04'){
      const wrong=f.edges.find(e=>e.a!==f.start&&e.b!==f.start);await click(edge(wrong.id));assert.match(await status.textContent(),/不接/);assert.equal((await s()).used.length,0);refusal=true;
      if(key==='C04-1:02'&&viewport==='desktop'){for(const id of ['BE','EF','FG','GE'])await click(edge(id));assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');assert.match(await status.textContent(),/還有 4 條路沒走/);actualFailure=true;await click(act('reset'));}
      for(const [i,a]of witness.entries()){
       if(i===0){const l=within('path[data-edge="'+a.id+'"]');await l.scrollIntoViewIfNeeded();const xy=await l.evaluate(n=>{const q=n.getPointAtLength(n.getTotalLength()*.33);const t=q.matrixTransform(n.getScreenCTM());return [t.x,t.y];});if(touch)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy);assert.equal((await s()).used[0],a.id);realSVG=true;await click(edge(a.id));assert.equal((await s()).used.length,1);assert.match(await status.textContent(),/已走過/);}
       else await click(edge(a.id));steps++;
      }
      assert.equal((await s()).used.length,f.edges.length);assert.equal((await s()).node??(await s()).current??(await s()).at,f.end);
     }else{
      const start=witness[0].index;await click(cell(start));const pre=JSON.stringify((await s()).paths);const wrong=Array.from({length:f.rows*f.cols},(_,i)=>i).find(i=>!A.endpointAt(f,i)&&Math.abs(Math.floor(i/f.cols)-Math.floor(start/f.cols))+Math.abs(i%f.cols-start%f.cols)>1);await click(cell(wrong));assert.match(await status.textContent(),/不能跳格/);assert.equal(JSON.stringify((await s()).paths),pre);refusal=true;await click(act('reset'));
      for(const a of witness){
       if(a.select)await click(pair(A.endpointAt(f,a.index).id));else await click(cell(a.index));steps++;const st=await s();assert.equal(st.last.accepted,true,key+JSON.stringify(a));
       if(!bridgeTurn&&f.bridges.includes(a.index)&&st.status==='active'){const token=st.paths[st.selected].at(-1),layer=String(token).split(':')[1],from=A.physical(token),wrong=Array.from({length:f.rows*f.cols},(_,i)=>i).find(i=>{const dr=Math.floor(i/f.cols)-Math.floor(from/f.cols),dc=i%f.cols-from%f.cols;return !A.endpointAt(f,i)&&Math.abs(dr)+Math.abs(dc)===1&&(layer==='h'?dr!==0:dc!==0);});if(wrong!==undefined){await click(cell(wrong));assert.equal((await s()).last.accepted,false);assert.match(await status.textContent(),/不能在橋內轉彎/);bridgeTurn=true;}}
      }
      if(f.bridges.length){assert.equal(bridgeTurn,true);assert.equal(await within('.b4a-cell.bridge.both').count(),f.bridges.length);}
     }
     assert.equal((await s()).result.success,true,key);assert.match(await status.textContent(),/成功/);assert.equal(await frame.getAttribute('data-result'),'success');await screenshot(key,'.b4a');await click(act('reset'));
    }else{
     const f=B.fixture(key),wit=Bw.witnessFor(key);Bw.setupFor(key);const o=kind==='C09',feedback=within('.b4ab .feedback'),board=within('.b4ab .board');size=await board.boundingBox();assert(size.width>220,key+' board');
     if(o){await click(bcell(f.start.findIndex(v=>v!=='.')));assert.match(await feedback.textContent(),/已經有棋子/);assert.equal((await s()).moves,0);if(await act('pass').isEnabled()){await click(act('pass'));assert.match(await feedback.textContent(),/不能略過/);}assert.deepEqual((await s()).board,initial.board);refusal=true;assert.equal(await within('.b4ab .board .legal').count(),B.othelloLegal(initial.board,initial.player).length);}
     else{const full=Array.from({length:7},(_,i)=>i).find(i=>!B.connectLegal(initial.board).includes(i));if(full!==undefined){if(await col(full).isEnabled()){await click(col(full));assert.match(await feedback.textContent(),/已經填滿/);}else assert(await col(full).isDisabled());assert.equal((await s()).moves,0);refusal=true;}}
     for(const a of wit.actions){
      const before=await s();await bAct(a);steps++;const after=await s();
      for(const event of after.events.filter(e=>e.side!==before.player)){if(event.type==='pass')opponentChecks++;else opponentChecks++;}
     }
     const final=await s();assert.equal(final.result.success,true,key);assert.deepEqual(final.board,wit.final.board);assert.match(await feedback.textContent(),/成功/);assert.equal(await frame.getAttribute('data-result'),'success');if(!o)assert((await within('.b4ab .board .win').count())>=4);assert.equal(opponentChecks,wit.opponentChecks.length);
     await screenshot(key,'.b4ab');await click(act('reset'));assert.deepEqual((await s()).board,initial.board);
    }
    assert.equal((await s()).result??null,null,key+' reset');assert.equal(await frame.getAttribute('data-result'),null,key+' frame reset');
    cases.push({key,viewport,touch,board:Math.round(size.width),legalWin:true,steps,refusal,actualFailure,bridgeTurn,realSVG,opponentChecks,sameDifficultyRetry:true});console.log('PASS',viewport,key,steps);save(false);
   }
   if(viewport==='desktop'&&!process.env.SKIP_TARGET&&!process.env.ONLY){
    // Independent true terminal loss / draw and pass with normal UI; not an injected result.
    for(const [key,first,type] of [['C09-2:01',7,'loss'],['C09-1:20',3,'draw'],['C15-1:17',2,'loss'],['C15-2:17',1,'draw']]){
     await go(key);const o=key.startsWith('C09');let a=o?{type:'place',i:first}:{type:'drop',col:first};await bAct(a);
     for(let n=0;n<64&&(await s()).status==='active';n++){const st=await s(),scores=Bw.referenceScores(key,st.board,st.player);if(o&&!scores.length)a={type:'pass'};else{const best=scores.find(x=>x.score===Math.max(...scores.map(y=>y.score)));a=o?{type:'place',i:best.action}:{type:'drop',col:best.action};}await bAct(a);}
     const st=await s();assert.equal(st.result.success,false);assert.equal(st.result.draw,type==='draw');assert.equal(await frame.getAttribute('data-result'),'failure');await screenshot(key+'-'+type,'.b4ab');await click(act('reset'));targeted.push({key,terminal:type,actualUI:true,retry:true});
    }
    await go('C09-1:20');for(const i of [3,7,24])await bAct({type:'place',i});assert.equal(B.othelloLegal((await s()).board,(await s()).player).length,0);await bAct({type:'pass'});const passed=await s();assert(passed.history.some(e=>e.type==='pass'&&e.side===passed.player));targeted.push({key:'C09-1:20',actualPlayerPass:true});
   }
   await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);save(true);console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){save(false,String(e));throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
