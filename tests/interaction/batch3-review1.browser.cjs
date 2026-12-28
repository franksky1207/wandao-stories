/** Independent stage E after 24 blind trials. Normal workbench UI only; M11 in Node. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.OUT_DIR||'/tmp/b3-review1-tech',base=process.env.BASE||'http://127.0.0.1:8782/web/development-center/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const A=await import('../../src/interaction/challenge/batch3-a.mjs'),Aw=await import('../../tools/interaction/batch3-a-witness.mjs'),Dw=await import('../../tools/interaction/batch3-d-witness.mjs'),Old=await import('../../tools/interaction/probe-witness.mjs');
 const all=[...A.listFixtures(),...Object.keys(Dw.placements),...Object.keys(Dw.probeWitness)];
 const aw=new Map(A.listFixtures().map(k=>[k,Aw.witnessFor(k)]));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let cases=[],errors=[],http=[],leaks=[],targeted=[];
 try{
  for(const [viewport,w,h,touch,subset] of [
   ['desktop',1366,900,false,all],
   ['portrait',390,844,true,['C06-2:38','C10-2:30','C13-3:33','C01-2:36','C57-2:21']],
   ['landscape',844,390,true,['C06-1:34','C10-1:30','C13-2:33','C01-1:04','C57-1:25']]
  ].filter(x=>!process.env.VIEW||x[0]===process.env.VIEW)){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/release-info.json')&&!r.url().endsWith('/favicon.ico'))http.push([r.status(),r.url()]);if(/tools\/interaction|witness\.mjs|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   const click=l=>touch?l.tap({timeout:10000}):l.click({timeout:10000}),s=async()=>(await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game;
   await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').waitFor({timeout:30000});await click(p.locator('[data-kind=challenge]'));
   async function go(key){const [v,a]=key.split(':');await click(p.locator('.iw-picker [data-game="'+v.slice(0,3)+'"]'));await click(p.locator('.iw-picker [data-version="'+v+'"]'));await click(p.locator('.iw-picker [data-academy="'+a+'"]'));await p.locator('.iw-game-frame').waitFor();const st=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());assert.equal(st.versionId,v,key);assert.equal(st.academyId,a,key);}
   const within=sel=>p.locator('.iw-game-mount '+sel),act=k=>within('[data-action="'+k+'"]'),cell=i=>within('[data-index="'+i+'"]'),mode=k=>within('[data-mode="'+k+'"]'),frame=p.locator('.iw-frame'),tg=sel=>within('[data-tangram] '+sel),pb=sel=>within('[data-probed] '+sel);
   const screenshot=async(key,sel)=>within(sel).screenshot({path:path.join(out,viewport+'-'+key.replace(':','-')+'.jpg'),type:'jpeg',quality:64,animations:'disabled'});
   const boardTap=async(x,y)=>{const q=within('.d3-tangram-stage');await q.scrollIntoViewIfNeeded();const pos=await q.evaluate((svg,[x,y])=>{let p=svg.createSVGPoint();p.x=x;p.y=y;let t=p.matrixTransform(svg.getScreenCTM());return [t.x,t.y];},[x,y]);if(touch)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos);};
   const configure=async input=>{for(let i=0;i<input.length;i++){for(let n=0;(await s()).draft[i]!==input[i]&&n<4;n++)await click(pb('[data-d3-edit="'+i+'"]'));}assert.deepEqual((await s()).draft,input);};
   for(const key of subset.filter(k=>(!process.env.ONLY||process.env.ONLY.split(',').some(n=>k.startsWith(n)))&&!(process.env.SKIP_A_DESKTOP&&viewport==='desktop'&&A.listFixtures().includes(k)))){
    await go(key);const kind=key.slice(0,3),isA=A.listFixtures().includes(key),initial=await s();assert.equal(initial.result,null,key);assert.equal(await frame.getAttribute('data-result'),null,key);
    for(const cls of ['goal','controls','success'])assert(await p.locator('.iw-guide-'+cls).isVisible(),key+' H1 '+cls);
    assert(await p.locator('.iw-guide-hint summary').isVisible(),key+' H5');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' overflow');
    let size,refusal=false,actualFailure=false,steps=0;
    if(isA){
     const f=A.getFixture(key),witness=aw.get(key),status=within('.b3a-status'),board=within('.b3a-board,.b3a-nboard');size=await board.boundingBox();assert(size.width>=210,key+' board');
     await click(act('pause'));assert.equal((await s()).paused,true);assert.ok(await cell(0).isDisabled());if(kind==='C06')assert.equal(await within('.b3a-card.face').count(),0);await click(act('resume'));assert.equal((await s()).paused,false);
     if(kind==='C06'){
      await click(cell(0));assert.equal((await s()).tries,0);assert.match(await status.textContent(),/預覽/);refusal=true;
      await click(act('start'));assert.equal(await within('.b3a-card.face').count(),0,key+' hidden faces actually removed');
      const i=witness[1].index;await click(cell(i));assert.equal((await s()).first,i);const t=await s(),bad=f.cards.findIndex((_,j)=>A.allowedSecond(f,t,j)&&!A.matchCard(f,i,j));assert.ok(bad>=0);
      await click(cell(bad));assert.equal((await s()).phase,'mismatch');assert.equal((await s()).tries,1);assert.match(await status.textContent(),/不相配/);assert.equal(await within('.b3a-card.wrong').count(),2);await click(act('continue'));assert.equal((await s()).first,null);
      await click(act('reset'));assert.equal((await s()).phase,'preview');if(key==='C06-2:38'){assert.match(await p.locator('.iw-guide-goal').textContent(),/上下左右相鄰格/);assert.doesNotMatch(await p.locator('.iw-guide-goal').textContent(),/正交/);}
      for(const a of witness){if(a.type==='start')await click(act('start'));else await click(cell(a.index));steps++;}
     }else if(kind==='C10'){
      await click(cell(f.opening[0]));assert.match(await status.textContent(),/亮框/);assert(await within('.b3a-tile.neighbor').count());const i=Number(Object.keys(f.hazards)[0]);await click(mode(f.weighted?'flag2':'flag1'));await click(cell(i));assert((await s()).flags[i]);await click(mode('reveal'));await click(cell(i));assert.match(await status.textContent(),/先用旗標/);refusal=true;
      await click(mode(f.weighted?'flag2':'flag1'));await click(cell(i));await click(mode('reveal'));await click(cell(i));assert.equal((await s()).result.success,false);assert.equal((await s()).boom,i);assert.equal(await frame.getAttribute('data-result'),'failure');assert.match(await status.textContent(),/失敗/);actualFailure=true;
      await click(act('reset'));assert.deepEqual((await s()).revealed,initial.revealed);for(const a of witness){await click(cell(a.index));steps++;}
     }else{
      assert.match(await p.locator('.iw-guide-controls').textContent(),/上方.*色票|盤面上方/);
      const anchors=Object.keys(f.anchors),i=anchors.length?Number(anchors[0]):f.rows*f.cols-1;
      if(anchors.length){await click(cell(i));assert.equal((await s()).moves,0);assert.match(await status.textContent(),/錨點|固定/);refusal=true;}
      else{await click(mode(0));await click(cell(i));assert.equal((await s()).marks[i],0);await click(mode('erase'));await click(cell(i));assert.equal((await s()).marks[i],null);}
      await click(act('reset'));let last=1;for(const a of witness){if(a.value!==last){await click(mode(a.value));last=a.value;}await click(cell(a.index));steps++;if((await s()).status==='complete')break;}
     }
     assert.equal((await s()).result?.success,true,key);assert.match(await status.textContent(),/成功/);
     await screenshot(key,'.b3a');await click(act('reset'));assert.equal((await s()).result,null,key+' reset');
    }else if(kind==='C01'){
     size=await within('.d3-tangram-stage').boundingBox();
     const seq=Dw.placements[key];await click(tg('[data-tangram-pick="'+seq[0][0]+'"]'));
     assert.match(await p.locator('.iw-guide-controls').textContent(),/白色圓點/);assert(await within('.d3-selected-preview').isVisible());assert.equal(await within('.d3-selected-preview circle').count(),1);
     const old=JSON.stringify((await s()).placed);await boardTap(0,0);assert((await s()).error);assert.equal(JSON.stringify((await s()).placed),old);refusal=true;
     if(key.includes('C01-2')){await click(tg('[data-tangram-pick="L1"]'));await click(tg('[data-tangram-remove]'));assert((await s()).error);assert.equal(JSON.stringify((await s()).placed),old);}
     await click(tg('[data-tangram-reset]'));
     for(const [id,x,y,rot,flip]of seq){
      await click(tg('[data-tangram-pick="'+id+'"]'));const d=(await s()).draft[id];for(let i=0;i<(rot-d.rot+8)%8;i++)await click(tg('[data-tangram-rotate]'));if((await s()).draft[id].flip!==flip)await click(tg('[data-tangram-flip]'));
      await boardTap(x,y);assert.equal(JSON.stringify((await s()).placed[id]),JSON.stringify({id,x,y,rot,flip}));steps++;
     }
     const final=await s();assert(final.result?.success);assert.equal(Object.keys(final.placed).length,7);await screenshot(key,'.d3-shell');await click(tg('[data-tangram-reset]'));assert.equal((await s()).result,null);assert.deepEqual((await s()).placed,initial.placed);
    }else{
     size=await within('[data-probed]').boundingBox();const wit=Dw.probeWitness[key],choice=Array.isArray(wit.truth)?wit.truth.join(''):String(wit.truth);
     await click(pb('[data-d3-choice="'+choice+'"]'));await click(pb('[data-d3-submit]'));assert.equal((await s()).status,'active');assert.equal((await s()).result,null);refusal=true;
     if(viewport==='desktop'){
      for(const q of wit.bad){await configure(q);await click(pb('[data-d3-probe]'));}
      assert.match(await within('[data-probed]').innerText(),/探測已用完|本局不能成功/);
      await click(pb('[data-d3-submit]'));assert.equal((await s()).result.success,false);assert.equal(await frame.getAttribute('data-result'),'failure');actualFailure=true;
      await click(pb('[data-d3-reset]'));assert.equal((await s()).used,0);
     }
     for(const q of wit.queries){await configure(q);await click(pb('[data-d3-probe]'));steps++;}
     await click(pb('[data-d3-choice="'+choice+'"]'));await click(pb('[data-d3-submit]'));assert.equal((await s()).result.success,true);
     await screenshot(key,'.d3-shell');await click(pb('[data-d3-reset]'));assert.equal((await s()).result,null);assert.equal((await s()).used,0);
    }
    assert.equal(await frame.getAttribute('data-result'),null,key+' clear terminal after retry');
    cases.push({key,viewport,touch,board:Math.round(size.width),legalWin:true,steps,refusal,actualFailure,sameDifficultyRetry:true});
    console.log('PASS',viewport,key,steps);
   }
   if(viewport==='desktop'&&!process.env.ONLY){
    // Retained C57-3 ownership and real action, not another full old validation.
    for(const aid of ['25','29']){
     await go('C57-3:'+aid);const e=Old.examples[aid];assert.equal(await within('.ig-probe').count(),1);assert.equal(await within('.d3-shell').count(),0);
     const op=sel=>click(within('.ig-probe '+sel));
     for(const q of e.queries){for(let i=0;i<3;i++)if((await s()).input[i]!==q[i])await op('[data-probe-slot="'+i+'"]');await op('[data-probe-send]');}
     await op('[data-probe-rule="'+e.hiddenId+'"]');await op('[data-probe-submit]');assert.equal((await s()).result.success,true);assert.equal(await frame.getAttribute('data-result'),'success');
     targeted.push({key:'C57-3:'+aid,retainedOwner:true,actualWin:true});
    }
    // C52 new H3 latest-send deadline: independent point inspection only; no schedule/authority/witness import for C52.
    for(const aid of ['06','21']){await go('C52-2:'+aid);const text=await p.locator('.iw-game-frame').innerText();assert.match(text,/最晚送入/);assert.match(text,/截止 8.0 秒/);assert.match(text,/最晚送入 3.0 秒/);await p.locator('.iw-game-mount').screenshot({path:path.join(out,'C52-2-'+aid+'-latest.jpg'),type:'jpeg',quality:64});targeted.push({key:'C52-2:'+aid,publicLatestStart:true});}
   }
   await click(p.locator('[data-nav=home]'));await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');assert.equal(await p.locator('.iw-game-mount').count(),0);targeted.push({viewport,dispose:true});await ctx.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(leaks,[]);
  fs.writeFileSync(path.join(out,'technical.json'),JSON.stringify({ok:true,browser:browser.version(),cases,targeted,errors,http,leaks},null,2));console.log(JSON.stringify({ok:true,rounds:cases.length,targeted}));
 }catch(e){fs.writeFileSync(path.join(out,'technical-partial.json'),JSON.stringify({ok:false,cases,targeted,errors,http,leaks,failure:String(e)},null,2));throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
