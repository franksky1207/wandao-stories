// Real workbench pointer/touch controls only; offline witness used by test harness, not runtime.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const out=arg('out')||'/tmp/batch3-d-browser',base=arg('base')||'http://127.0.0.1:8793/web/development-center/';
(async()=>{
 const {placements,probeWitness}=await import('../../tools/interaction/batch3-d-witness.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const checks=[],errors=[],bad=[],leaks=[];fs.mkdirSync(out,{recursive:true});let page,touch,view;
 const check=(name,ok,detail=null)=>{checks.push({name,ok:!!ok,detail});assert(ok,name+' '+JSON.stringify(detail));};
 const st=async()=>(await page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction())).game;
 const press=async s=>{const q=page.locator(s);if(touch)await q.tap({timeout:15000});else await q.click({timeout:15000});};
 const mount=async key=>{const [v,a]=key.split(':');await press('.iw-picker [data-game="'+v.split('-')[0]+'"]');await press('.iw-picker [data-version="'+v+'"]');await press('.iw-picker [data-academy="'+a+'"]');const z=await page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());check(view+' '+key+' exact descriptor',z.versionId===v&&z.academyId===a);};
 const svgPos=async(x,y)=>{const q=page.locator('.d3-tangram-stage');await q.scrollIntoViewIfNeeded();return q.evaluate((s,[x,y])=>{let p=s.createSVGPoint();p.x=x;p.y=y;const o=p.matrixTransform(s.getScreenCTM());return [o.x,o.y]},[x,y]);};
 const boardTap=async(x,y)=>{const p=await svgPos(x,y);if(touch)await page.touchscreen.tap(...p);else await page.mouse.click(...p);};
 const tg=async sel=>press('[data-tangram] '+sel);
 const pb=async sel=>press('[data-probed] '+sel);
 const snap=async(name,sel)=>{await page.locator(sel).scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});};
 const geom=async sel=>page.locator(sel).evaluate(q=>{const b=q.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],w:b.width,h:b.height,docW:document.documentElement.scrollWidth}});
 const choice=v=>Array.isArray(v)?v.join(''):String(v);
 async function drawWanted(seq,who){
  for(const [id,x,y,rot,flip]of seq){await tg('[data-tangram-pick="'+id+'"]');let s=await st();const d=s.draft[id];
    for(let i=0;i<(rot-d.rot+8)%8;i++)await tg('[data-tangram-rotate]');
    if((await st()).draft[id].flip!==flip)await tg('[data-tangram-flip]');
    await boardTap(x,y);s=await st();
    check(who+' actual place '+id,JSON.stringify(s.placed[id])===JSON.stringify({id,x,y,rot,flip}),s);
  }
 }
 async function query(input,who){
  for(let i=0;i<input.length;i++)for(let n=0;(await st()).draft[i]!==input[i]&&n<4;n++)await pb('[data-d3-edit="'+i+'"]');
  check(who+' configured real draft',JSON.stringify((await st()).draft)===JSON.stringify(input));
  await pb('[data-d3-probe]');
 }
 try{
  async function lifecycle(key,ctx,who){
    await mount(key);await tg('[data-tangram-pick="S1"]');await boardTap(1,1);
    let e=await st();check(who+' setup real placed small piece',e.placed.S1?.x===1&&e.placed.S1?.y===1);
    const a=await svgPos(1.22,1.22),b=await svgPos(1.72,1.22);
    let cdp=null; if(touch)cdp=await ctx.newCDPSession(page);
    const begin=async p=>{if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p[0],y:p[1],id:1}]});else{await page.mouse.move(...p);await page.mouse.down();}};
    const move=async p=>{if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p[0],y:p[1],id:1}]});else await page.mouse.move(...p,{steps:3});};
    const finish=async()=>{if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.mouse.up();};
    await begin(a);check(who+' pointer captured',!!(await st()).dragging);await move(b);check(who+' drag geometry ghost visible before actual drop',await page.locator('[data-d3-ghost] polygon').count()===1);await finish();
    e=await st();check(who+' real drag changes position',e.placed.S1?.x===1.5&&e.placed.S1?.y===1&&!e.dragging,e);
    const c=await svgPos(1.72,1.22),d=await svgPos(2.22,1.22);
    await begin(c);await move(d);const prior=JSON.stringify((await st()).placed);
    if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    else await page.locator('.d3-tangram-stage').evaluate(svg=>svg.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true})));
    e=await st();check(who+' pointercancel retains original placement and releases drag',!e.dragging&&JSON.stringify(e.placed)===prior,e);
    if(!touch)await page.mouse.up();
    await begin(c);check(who+' can capture after cancel',(await st()).dragging);
    const bgBefore=JSON.stringify((await st()).placed);
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
    check(who+' simulated hidden event cancels actual pointer without moving',!(await st()).dragging&&JSON.stringify((await st()).placed)===bgBefore);
    await finish();await begin(c);check(who+' fresh pointer works after background cancellation',(await st()).dragging);
    await page.locator('[data-tangram-reset]').evaluate(b=>b.click());
    e=await st();check(who+' reset during capture clears scene',!e.dragging&&!Object.keys(e.placed).length&&!e.result,e);
    await finish();
    await tg('[data-tangram-pick="S1"]');await boardTap(1,1);const pos=await svgPos(1.22,1.22);
    await page.locator('.d3-tangram-stage').evaluate(svg=>{window.__d3LastStage=svg;svg.addEventListener('pointerdown',e=>{window.__d3PointerId=e.pointerId},{once:true})});
    await begin(pos);check(who+' pending gesture before leave',(await st()).dragging);
    await page.locator('.iw-picker [data-game="C14"]').evaluate(b=>b.click());
    check(who+' leave disposes pending drag and releases capture',await page.evaluate(()=>!window.__d3LastStage.isConnected&&!window.__d3LastStage.hasPointerCapture(window.__d3PointerId))&&await page.locator('.d3-shell').count()===0);
    await finish();if(cdp)await cdp.detach();await mount(key);check(who+' reenter fresh no residual drag',!(await st()).dragging&&!(await st()).result);
  }
  const suites=[['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]];
  for(const [label,w,h,t]of suites){
   if(arg('view')&&arg('view')!==label)continue;view=label;touch=t;
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});
   page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))bad.push([r.status(),r.url()]);if(/tools\/interaction|batch3-d-witness|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   await page.goto(base+'#interaction');await page.locator('[data-action=start]').waitFor({timeout:45000});await press('[data-kind=challenge]');
   const tangramKeys=Object.keys(placements),probeKeys=Object.keys(probeWitness);
   if(arg('mode')==='lifecycle'){await lifecycle('C01-1:04',ctx,view+' lifecycle');await ctx.close();continue;}
   for(const key of (arg('family')==='C57'?[]:view==='desktop'?tangramKeys:[tangramKeys[0],tangramKeys[2]])){
    if(arg('key')&&arg('key')!==key)continue;const who=view+' '+key;await mount(key);const g=await geom('.d3-tangram-stage');check(who+' real usable board',g.w>=220&&g.docW<=w+1,g);
    const seq=placements[key],first=seq[0][0];
    await tg('[data-tangram-pick="'+first+'"]');const before=JSON.stringify((await st()).placed);
    check(who+' anchor preview and explicit white dot',await page.locator('.d3-selected-preview').isVisible()&&(await page.locator('.d3-selected-preview').innerText()).includes('不是拼片中心')&&await page.locator('.d3-selected-preview circle').count()===1);
    if(!touch){const xy=await svgPos(1,1);await page.mouse.move(...xy);check(who+' pointer-only public geometry preview',await page.locator('[data-d3-ghost] circle').count()===1&&JSON.stringify((await st()).placed)===before);if(view==='desktop'&&key.endsWith(':04'))await snap('desktop-anchor-preview','.d3-tangram-stage');}
    // Place at empty margin in the board, preserving actual authority on denial.
    await boardTap(0,0);let s=await st();check(who+' outside real reject',s.error&&JSON.stringify(s.placed)===before,s.last);
    if(key.includes('C01-2')){await tg('[data-tangram-pick="L1"]');await tg('[data-tangram-remove]');s=await st();check(who+' anchor immovable actual',s.error&&JSON.stringify(s.placed)===before);}
    await tg('[data-tangram-reset]');await drawWanted(seq,who);s=await st();check(who+' true terminal success',s.status==='success'&&s.result?.success&&Object.keys(s.placed).length===7&&await page.locator('.iw-frame').getAttribute('data-result')==='success');
    if(view==='desktop'||key.endsWith(':01'))await snap(who.replace(/[: ]/g,'-')+'-success','.d3-tangram-stage');
    await tg('[data-tangram-reset]');s=await st();check(who+' retry exact initial anchors',s.status==='active'&&Object.keys(s.placed).length===(key.includes('C01-2')?3:0)&&!s.result);
   }
   for(const key of (arg('family')==='C01'?[]:view==='desktop'?probeKeys:[probeKeys[0],probeKeys[2]])){
    if(arg('key')&&arg('key')!==key)continue;const who=view+' '+key,wit=probeWitness[key];await mount(key);const g=await geom('.d3-shell[data-probed]');check(who+' responsive',g.w>220&&g.docW<=w+1,g);
    await pb('[data-d3-choice="'+choice(wit.truth)+'"]');await pb('[data-d3-submit]');let s=await st();check(who+' correct guess without evidence rejected',s.status==='active'&&s.error&&!s.result,s.last);
    if(view==='desktop'){
     for(const q of wit.bad)await query(q,who+' uninformative');
     check(who+' insufficient exhausted budget clearly directs retry',(await page.locator('.d3-shell[data-probed] .d3-probe-controls .d3-hinttext').allTextContents()).some(t=>t.includes('本局不能成功，請重新挑戰')));
     await pb('[data-d3-submit]');s=await st();check(who+' real insufficient-evidence failure',(s.status==='failure'&&!s.result?.success)&&await page.locator('.iw-frame').getAttribute('data-result')==='failure');
     await pb('[data-d3-reset]');check(who+' retry restores finite budget',(await st()).status==='active'&&(await st()).used===0);
    }
    for(const q of wit.queries){await query(q,who+' informative');if(key.includes('C57-2')){const last=(await st()).records.at(-1).output,tilt=Number(await page.locator('.d3-beam').getAttribute('data-tilt'));check(who+' physical beam direction agrees with actual result',tilt===(last==='L'?-8:last==='R'?8:0));}}
    await pb('[data-d3-choice="'+choice(wit.truth)+'"]');await pb('[data-d3-submit]');s=await st();check(who+' true evidence and answer success',s.status==='success'&&s.result?.success&&await page.locator('.iw-frame').getAttribute('data-result')==='success');
    if(view==='desktop'||key.endsWith(':21'))await snap(who.replace(/[: ]/g,'-')+'-success','.d3-shell[data-probed]');
    await pb('[data-d3-reset]');check(who+' reset no terminal',(await st()).status==='active'&&!(await st()).result);
   }
   await press('.iw-picker [data-game="C14"]');check(view+' exit clears old game',await page.locator('.d3-shell').count()===0);
   await ctx.close();
  }
  check('all JS/HTTP/leak checks clear',!errors.length&&!bad.length&&!leaks.length,{errors,bad,leaks});
 } finally {await browser.close();fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks,errors,bad,leaks},null,2));}
 console.log(JSON.stringify({checks:checks.length,errors,bad,leaks}));
})().catch(e=>{console.error(e);process.exit(1)});
