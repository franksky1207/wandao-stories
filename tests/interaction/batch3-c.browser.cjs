/** Real mount DOM/browser operation; no state injection. Timed queue uses deterministic logical slots, with no idle wait. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/b3c-evidence';
const doc='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{background:#15202a;color:#eee;font:16px system-ui;margin:0;padding:10px}main{max-width:790px;margin:auto}</style><main></main><script type=module>import {games} from "/src/interaction/challenge/batch3-c.mjs";window.mount=(id,versionId,academyId)=>{window.mounted?.dispose();window.results=[];window.sounds=[];window.mounted=games.find(g=>g.id===id).mount({container:document.querySelector("main"),versionId,academyId,onResult:r=>results.push(r),playSound:s=>sounds.push(s)});};window.state=()=>mounted.getState();</script>';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((r,w)=>{if(r.url==='/'){w.setHeader('Content-Type','text/html; charset=utf-8');return w.end(doc);}
 if(r.url.startsWith('/favicon')){w.statusCode=204;return w.end();}
 const p=path.resolve(root,'.'+new URL(r.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep)){w.statusCode=403;return w.end();}
 try{w.setHeader('Content-Type',p.endsWith('.mjs')?'text/javascript':'application/octet-stream');w.end(fs.readFileSync(p));}catch{w.statusCode=404;w.end();}});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
 const errors=[],cases=[];
 const {listFixtures,getFixture,diffSet}=await import('../../src/interaction/challenge/batch3-c.mjs');
 const {witnessFor,enumeration}=await import('../../tools/interaction/batch3-c-witness.mjs');
 try{
  const p=await browser.newPage({viewport:{width:1366,height:900},hasTouch:true});p.on('pageerror',e=>errors.push(String(e)));
  for(const [view,w,h,mobile] of [['desktop',1366,900,false],['portrait',390,844,true],...(process.env.ALL_VIEWS?[['small',375,667,true]]:[]),['landscape',844,390,true]].filter(v=>!process.env.VIEW_FILTER||v[0]===process.env.VIEW_FILTER)){
   await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>typeof mount==='function');
   const button=async selector=>{const l=p.locator(selector);if(mobile)await l.tap();else await l.click();};
   const click=async(action,attrs='')=>button('[data-b3c="'+action+'"]'+attrs);
   const action=async a=>{if(a.type==='sort')await click('sort','[data-side="'+a.side+'"]');else if(a.type==='mark')await click('mark','[data-id="'+a.id+'"][data-attr="'+a.attr+'"]');else if(a.type==='assign')await click('assign','[data-role="'+a.role+'"][data-object="'+a.object+'"]');else if(a.type==='dispatch')await click('dispatch','[data-queue="'+a.queue+'"][data-side="'+a.side+'"]');else if(a.type==='seek')await p.locator('[data-b3c-range]').press(a.head===1?'End':'Home');else if(a.type!=='tick')await click(a.type);};
   const get=()=>p.evaluate(()=>state());const feedback=()=>p.locator('.b3c-msg').textContent();
   for(const key of listFixtures().filter(k=>!process.env.CASE_FILTER||k.startsWith(process.env.CASE_FILTER))){
    const f=getFixture(key),[v,a]=key.split(':'),id=v.split('-')[0];await p.evaluate(([id,v,a])=>mount(id,v,a),[id,v,a]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,key);
    await button('[data-action=pause]');assert.equal((await get()).paused,true);await button('[data-action=pause]');assert.equal((await get()).paused,false);
    let extra={};
    if(f.mode==='sort'){
     await click('switch');assert.match(await feedback(),/第一件/);await action({type:'sort',side:1});assert.match(await feedback(),/只能送/);assert.equal((await get()).index,0);
     await action({type:'sort',side:0});await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});
     for(const a of witnessFor(key).slice(1))await action(a);
    }else if(f.mode==='timed'){
     if(view==='desktop'){
      await click('start');const it=f.items.find(x=>x.queue===0);await action({type:'dispatch',queue:0,side:it.a});await action({type:'dispatch',queue:1,side:0});assert.equal((await get()).result.success,false);assert.equal((await get()).now,8001);assert.match(await feedback(),/截止/);assert.match(await feedback(),/最晚須於 3.0 秒/);extra.wrongOrderFailure=true;await button('[data-action=reset]');
     }
     await click('start');const actions=witnessFor(key).filter(a=>a.type==='dispatch'),wallStart=Date.now();
     for(let i=0;i<actions.length;i++){assert.equal((await get()).status,'active',key+' premature deadline');await action(actions[i]);
      const st=await get();assert.equal(st.now,(i+1)*f.slotMs);assert.equal(st.records.length,i+1);assert.equal(st.pending,null);
      if(i===0){await button('[data-action=pause]');const t=(await get()).now;await p.waitForTimeout(250);assert.equal((await get()).now,t);await button('[data-action=pause]');await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});}
     }
     extra.wallTimeMs=Date.now()-wallStart;assert.equal((await get()).status,'complete');extra.gameTimeMs=(await get()).now;extra.actualRecords=(await get()).records;const stopped=(await get()).now;await p.waitForTimeout(250);assert.equal((await get()).now,stopped);
    }else if(f.mode==='diff'){
     await click('submit');assert.match(await feedback(),/目前標記 0/);if(key==='C58-1:20'){assert.match(await p.locator('.b3c-record-frame').last().innerText(),/遮板/);assert.doesNotMatch(await p.locator('.b3c-record-frame').last().innerText(),/F 展簧/);}await click('side');if(key==='C58-1:20'){assert.match(await p.locator('.b3c-record-frame').last().innerText(),/F 展簧/);extra.actualHiddenDifference=true;}assert.match(await feedback(),/側記錄/);assert.ok(await p.locator('.b3c-record-frame').count());
     if(view==='desktop'){const correct=diffSet(f),falseKey=f.before.flatMap(x=>['pos','facing','material'].map(k=>x.id+':'+k)).find(k=>!correct.includes(k));for(const k of [...correct.slice(1),falseKey]){const [id,attr]=k.split(':');await action({type:'mark',id,attr});}await click('submit');assert.equal((await get()).result.success,false);assert.match(await feedback(),/1 項不符合/);extra.wrongDiffFailure=true;await button('[data-action=reset]');await click('side');}
     const witness=witnessFor(key);await action(witness[0]);await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});for(const a of witness.slice(1))await action(a);
    }else if(f.mode==='track'){
     await click('submit');assert.match(await feedback(),/未配/);const x=await p.locator('[data-token]').first().getAttribute('transform');await click('play');await p.waitForTimeout(500);await click('stop');const s=await get(),y=await p.locator('[data-token]').first().getAttribute('transform');assert.ok(s.playhead>0&&s.playhead<1);assert.notEqual(x,y);extra.continuousSample=s.playhead;if(s.playhead<=.08)await click('step','[data-d="0.08"]');const svg=await p.locator('.b3c-track').innerHTML();assert.ok(!/甲|乙|丙/.test(svg),'identity absent from rendered SVG beyond initial frame');await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});
     await p.locator('[data-b3c-range]').press('End');assert.equal((await get()).playhead,1);
     if(view==='desktop'){for(let i=0;i<f.tracks.length;i++)await action({type:'assign',role:i,object:i});await click('submit');assert.equal((await get()).result.success,false);assert.match(await feedback(),/身份/);extra.wrongIdentityFailure=true;await button('[data-action=reset]');await p.locator('[data-b3c-range]').press('End');}
     for(const a of witnessFor(key).slice(1))await action(a);
    }else{
     await click('submit');assert.match(await feedback(),/未配/);await action({type:'assign',role:0,object:0});await action({type:'assign',role:1,object:0});assert.match(await feedback(),/重複/);
     if(view==='desktop'){for(let i=1;i<f.people.length;i++)await action({type:'assign',role:i,object:i});await click('submit');assert.equal((await get()).result.success,false);assert.match(await feedback(),/未通過/);extra.wrongProofFailure=true;await button('[data-action=reset]');}else await action({type:'assign',role:0,object:0});
     const actions=witnessFor(key);await action(actions[0]);await p.screenshot({path:path.join(out,view+'-'+key.replace(':','-')+'.png'),fullPage:true});for(const a of actions.slice(1))await action(a);
    }
    const result=await get();assert.equal(result.result?.success,true,key+' '+JSON.stringify(result));assert.equal(await p.evaluate(()=>results.at(-1).success),true);assert.match(await feedback(),/成功/);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await button('[data-action=reset]');assert.equal((await get()).moves,0);assert.equal((await get()).result,null);
    cases.push({view,key,success:true,diagnostics:true,pause:true,retry:true,touch:mobile,...extra});
   }
   await p.evaluate(()=>mounted.dispose());assert.equal(await p.locator('.b3c').count(),0);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:await browser.version(),cases,errors},null,2));
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
})().catch(e=>{console.error(e);process.exitCode=1});
