// Test-driver only. All known witnesses are imported Node-side. Browser calls ordinary
// visible control handlers; timed DOM clicks use RAF to avoid CI RPC latency. No state injection.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'../..'),out=process.env.OUT_DIR||'/tmp/fq-a-browser',mode=process.env.CHECK||'rhythm';
const views=[[1366,900,false],[390,844,true],[375,667,true],[844,390,true]];
const doc=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:8px;background:#142428;color:#eee;font:16px system-ui}main{max-width:920px;margin:auto}</style><main></main><script type=module>
 import {games as rhythm} from '/src/interaction/challenge/batch5a-b.mjs';
 import {games as bubbles} from '/src/interaction/challenge/batch5a-c.mjs';
 import {games as snakes} from '/src/interaction/challenge/batch5a-d.mjs';
 import {games as cover} from '/src/interaction/challenge/batch3-b.mjs';
 window.mount=(key)=>{window.mounted?.dispose();let [v,a]=key.split(':'),g=[...rhythm,...bubbles,...snakes,...cover].find(g=>g.id===v.split('-')[0]);window.results=[];window.mounted=g.mount({container:document.querySelector('main'),versionId:v,academyId:a,playSound:()=>{},onResult:r=>results.push(r),onReset:()=>{}});};window.state=()=>mounted.getState();</script>`;
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const srv=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('content-type','text/html;charset=utf-8');return res.end(doc)}if(req.url==='/favicon.ico'){res.statusCode=204;return res.end()}const p=path.resolve(repo,'.'+new URL(req.url,'http://local').pathname);if(!p.startsWith(repo+path.sep)){res.statusCode=403;return res.end()}try{res.setHeader('content-type',p.endsWith('.mjs')?'text/javascript':'application/octet-stream');res.end(fs.readFileSync(p))}catch{res.statusCode=404;res.end()}});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const errors=[],cases=[],httpErrors=[];
 const get=async p=>p.evaluate(()=>state()),click=async(p,sel,touch)=>touch?p.locator(sel).tap():p.locator(sel).click();
 const wait=async(p,predicate,arg=null)=>p.waitForFunction(predicate,arg,{timeout:35000});
 const record=caseRow=>{cases.push(caseRow);fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify({mode,cases,errors,httpErrors},null,2));console.log(caseRow.key,caseRow.view,'OK')};
 const shot=(p,w,key,tag)=>p.screenshot({path:path.join(out,key.replace(':','-')+'-'+w+'-'+tag+'.jpg'),type:'jpeg',quality:74});
 try{
  const {fixture:rf,fixtureKeys:rk}=await import('../../src/interaction/challenge/batch5a-b.mjs');
  const {getFixture:bf,listFixtures:bk}=await import('../../src/interaction/challenge/batch5a-c.mjs');
  const {fixture:cf,fixtureKeys:ck,checkLinePlacement}=await import('../../src/interaction/challenge/batch3-b.mjs');
  const {witnessFor:bw}=await import('../../tools/interaction/batch5a-c-witness.mjs');
  const {witnessFor:cw}=await import('../../tools/interaction/batch3-b-witness.mjs');
  const {snakeWitness}=await import('../../tools/interaction/batch5a-d-witness.mjs');
  const keys=mode==='rhythm'?rk:mode==='bubble'?bk():mode==='preview'?ck.filter(k=>k.startsWith('C24')||k.startsWith('C26')):['C20-1:22'];
  const list=mode==='rhythm'?keys.map((key,i)=>[key,views[i]]):mode==='snake'?views.map(v=>[keys[0],v]):keys.map((key,i)=>[key,views[i%4]]);
  for(const [key,[w,h,touch]] of list){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)httpErrors.push(r.url())});
   await p.goto('http://127.0.0.1:'+srv.address().port);await wait(p,()=>typeof mount==='function');await p.evaluate(k=>mount(k),key);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));let detail={};
   if(mode==='rhythm'){
    const f=rf(key),idle=await p.locator('.feedback').innerText();assert.match(idle,/先看譜/);await click(p,'[data-control=start]',touch);
    assert.doesNotMatch(await p.locator('.feedback').innerText(),/先看譜面，再按開始/);
    if(f.preRoll)assert.match(await p.locator('.feedback').innerText(),/倒數/);
    await click(p,'[data-control=pause]',touch);const paused=await get(p);assert.match(await p.locator('.feedback').innerText(),/已暫停/);await p.waitForTimeout(250);assert.equal((await get(p)).tick,paused.tick);
    // Each beat remains public; ordinary keyboard/accessibility button activation is
    // timed from the visible authority clock via RAF, not reducer mutation.
    const final=await p.evaluate(({beats})=>new Promise((resolve,reject)=>{
      const next=()=>{let st=state();if(st.outcome)return resolve(st);for(const b of beats){if(b.key&&st.tick>=b.center-10&&st.tick<=b.end&&st.marks[b.index-1]==='pending'){document.querySelector('[data-control=key-'+b.key+']').click();break;}}requestAnimationFrame(next)};
      document.querySelector('[data-control=pause]').click();requestAnimationFrame(next);setTimeout(()=>reject(Error('rhythm timeout')),35000);
    }),{beats:f.beats});
    assert.equal(final.outcome,'success');assert.equal(final.errors,0);assert.equal(final.hits,f.real);assert.match(await p.locator('.feedback').innerText(),/成功/);await shot(p,w,key,'rhythm-win');
    await click(p,'[data-control=reset]',touch);assert.match(await p.locator('.feedback').innerText(),/先看譜/);detail={realWin:true,hits:final.hits,publicKeys:final.perKey,paused:true,phase:true,reset:true};
   }else if(mode==='snake'){
    await click(p,'[data-d20-start]',touch);const final=await p.evaluate(seq=>new Promise((resolve,reject)=>{const loop=()=>{const s=state();if(s.result)return resolve(s);if(s.pending===null&&s.beat<seq.length)document.querySelector('[data-d20-dir='+seq[s.beat]+']').click();requestAnimationFrame(loop)};requestAnimationFrame(loop);setTimeout(()=>reject(Error('snake timeout')),40000)}),snakeWitness[key]);
    assert.equal(final.status,'success');assert.equal(final.eaten,5);assert.equal(final.beat,13);await shot(p,w,key,'snake-win');await click(p,'[data-d20-reset]',touch);assert.equal((await get(p)).status,'ready');detail={realWin:true,eaten:final.eaten,beats:final.beat,reset:true,input:'normal DOM click RAF'};
   }else if(mode==='bubble'){
    const f=bf(key),phases=()=>p.locator('[data-supply-phase]').evaluateAll(es=>es.map(e=>e.dataset.supplyPhase));
    const initial=await phases();assert.equal(initial[0],'當前球');if(f.supply.length>1)assert.equal(initial[1],'下一球');
    const a=bw(key);let history=[];
    for(let i=0;i<a.length;i++){
     // Slider focused and keyboard arrows set an actual accessible range value.
     const l=p.locator('[data-b19=angle]');await l.scrollIntoViewIfNeeded();const box=await l.boundingBox(),x=box.x+8+(box.width-16)*(a[i]+65)/130,y=box.y+box.height/2;if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);for(let n=0;n<10&&(await get(p)).angle!==a[i];n++)await click(p,(await get(p)).angle<a[i]?'[data-b19=plus]':'[data-b19=minus]',touch);assert.equal((await get(p)).angle,a[i]);
     const flying=await p.evaluate(()=>{document.querySelector('[data-b19=shoot]').click();return [...document.querySelectorAll('[data-supply-phase]')].map(e=>e.dataset.supplyPhase)});
     assert.equal(flying[i],'飛行中');await wait(p,()=>!state().flight);const settled=await phases();assert.equal(settled[i],'已用');if(i+1<a.length)assert.equal(settled[i+1],'當前球');history.push({flying,settled});
    }
    assert.equal((await get(p)).result.success,true);await shot(p,w,key,'bubble-win');await click(p,'[data-action=reset]',touch);assert.deepEqual(await phases(),initial);detail={realWin:true,supplyStates:history,reset:true};
   }else{
    const f=cf(key),witness=cw(key),cell=(i,z=0)=>p.locator('[data-cell="'+i+'"][data-zone="'+z+'"]');let preview=null;
    for(const a of witness){if(a.type==='select')await click(p,'[data-piece="'+a.p+'"]',touch);
     else if(a.type==='place'){
      const el=cell(a.i,a.zone??0);
      if(preview===null&&key.startsWith('C24')){
       const before=await get(p);await el.scrollIntoViewIfNeeded();let b=await el.boundingBox();const xy={x:b.x+b.width/2,y:b.y+b.height/2};
       if(touch){const c=await ctx.newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[xy]});const checked=await p.locator('.b3b-cell.preview').count();assert(checked>0);assert.equal((await get(p)).moves,before.moves);await shot(p,w,key,'held-preview');await c.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});assert.equal(await p.locator('.b3b-cell.preview,.b3b-cell.preview-bad').count(),0);assert.equal((await get(p)).moves,before.moves);preview={held:checked,cancelled:true};}
       else{await el.hover();const checked=await p.locator('.b3b-cell.preview').count();assert(checked>0);assert.equal((await get(p)).moves,before.moves);await p.locator('.b3b-title').hover();assert.equal(await p.locator('.b3b-cell.preview,.b3b-cell.preview-bad').count(),0);preview={hover:checked,cleared:true};}
      }
      if(touch)await el.tap();else await el.click();
     }else await click(p,'[data-action="'+a.type+'"]',touch);
    }
    assert.equal((await get(p)).result.success,true);await shot(p,w,key,'piece-win');await click(p,'[data-action=reset]',touch);assert.equal((await get(p)).moves,0);detail={realWin:true,preview,reset:true};
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(errors.length,0);assert.equal(httpErrors.length,0);record({key,view:[w,h],touch,...detail});await p.evaluate(()=>mounted.dispose());await ctx.close();
  }
 }finally{await browser.close();await new Promise(r=>srv.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
