/** Actual workbench UI; original baseline optional via BASELINE_MODULE, no state injection. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const deps='/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules',pw=require(deps+'/playwright'),PNG=require(deps+'/pngjs').PNG;
const out=process.env.OUT_DIR||'/tmp/c07-evidence',base=process.env.BASE||'http://127.0.0.1:8877/web/development-center/';
const root=process.env.REPO||'/tmp/wandao',baseline=process.env.BASELINE_MODULE,browserName=process.env.BROWSER||'chromium';
const fill={I:[71,127,145],O:[172,119,67],T:[121,85,152],L:[75,134,102]};
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await pw[browserName].launch(browserName==='chromium'?{executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']}:{});
const {getFixture,listFixtures}=await import(root+'/src/interaction/challenge/batch5a-a.mjs'),{witnessFor}=await import(root+'/tools/interaction/batch5a-a-witness.mjs');
const results=[],errors=[];
try{for(const [name,width,height,touch] of [['desktop',1366,900,false],['portrait',390,844,true],['small',375,667,true],['landscape',844,390,true]].filter(v=>!process.env.VIEW||process.env.VIEW===v[0])){
 const ctx=await b.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
 if(baseline)await p.route('**/batch5a-a.mjs',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(baseline,'utf8')}));
 await p.goto(base+'#interaction');await p.locator('[data-kind=challenge]').click({timeout:60000});
 const state=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction().game),scope=p.locator('.iw-game-mount'),panel=scope.locator('.b5a7-next');
 const act=id=>scope.locator('[data-action="'+id+'"]'),click=async l=>process.env.DOM_ACTIONS?l.evaluate(n=>{if(n.disabled)throw Error('disabled: '+n.dataset.action);n.click()}):touch?l.tap():l.click();
 for(const key of listFixtures().filter(k=>!process.env.KEY||process.env.KEY===k)){
 const [v,a]=key.split(':'),f=getFixture(key);await p.getByRole('searchbox',{name:'搜尋可玩玩法'}).fill('C07');await p.locator('.iw-picker [data-game=C07]').click();await p.locator('.iw-picker [data-version="'+v+'"]').click();await p.locator('.iw-picker [data-academy="'+a+'"]').click();
 const samples=[];
 async function check(stage){
  const s=await state();const expected=s.status==='complete'?[]:f.pieces.slice(s.piece.index+1);
  const box=await panel.boundingBox(),svg=await panel.locator('svg').evaluateAll(a=>a.map(n=>({kind:n.getAttribute('aria-label')?.[0],index:n.closest('[data-supply-index]')?.getAttribute('data-supply-index'),w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height,x:n.getBoundingClientRect().left-n.closest('.b5a7-next').getBoundingClientRect().left,y:n.getBoundingClientRect().top-n.closest('.b5a7-next').getBoundingClientRect().top,css:[getComputedStyle(n).width,getComputedStyle(n).height]})));
  const raw=await panel.screenshot(),png=PNG.sync.read(raw);let j=0;
  for(const g of svg){const rgb=fill[g.kind];let visiblePixels=0;for(let y=Math.max(0,Math.ceil(g.y));y<Math.min(png.height,Math.floor(g.y+g.h));y++)for(let x=Math.max(0,Math.ceil(g.x));x<Math.min(png.width,Math.floor(g.x+g.w));x++){const i=(y*png.width+x)*4;if(rgb&&png.data[i]===rgb[0]&&png.data[i+1]===rgb[1]&&png.data[i+2]===rgb[2])visiblePixels++;}g.visiblePixels=visiblePixels;if(!baseline){assert.equal(g.kind,expected[j]);assert.equal(+g.index,s.piece.index+j+1);assert(svg.every(x=>x.w>0&&x.h>0));assert(visiblePixels>12,key+' '+stage+' '+JSON.stringify(g));}j++;}
  if(!baseline){assert.deepEqual(svg.map(g=>g.kind),expected);if(s.status!=='complete'){assert((await panel.innerText()).includes('剩 '+expected.length+' 塊'));assert.equal(s.piece.kind,f.pieces[s.placed]);const board=scope.locator('.b5a7-board');assert.equal(await board.locator('rect[stroke="#fff5bb"]').count(),4);}}
  samples.push({stage,placed:s.placed,current:s.piece?.kind??null,expected,svg,panelSize:[box.width,box.height],panelText:await panel.innerText()});
  if(stage==='initial'||stage==='last'||stage==='terminal'||stage==='after-reset')fs.writeFileSync(path.join(out,name+'-'+key.replace(':','-')+'-'+stage+'.png'),raw);
 }
 await check('initial');if(baseline||process.env.INITIAL_ONLY){results.push({name,key,samples});continue;}
 if(process.env.DOM_GROUP){
  const path=witnessFor(key);let chunk=[];
  for(const a of path){
   chunk.push(a.type);
   if(a.type!=='drop')continue;
   const trace=await p.evaluate(ids=>{
     const mount=document.querySelector('.iw-game-mount'),state=()=>window.WandaoDevelopmentCenter.getInteraction().game;
     const click=id=>{const n=mount.querySelector('[data-action="'+id+'"]');if(n.disabled)throw Error('disabled '+id);n.click()};
     if(state().paused)click('resume');
     const events=[];
     for(const id of ids){click(id);const s=state();events.push({id,tick:s.tick,placed:s.placed,result:s.result?.reason??null});}
     if(state().status!=='complete')click('pause');
     return events;
    },chunk);
   chunk=[];const s=await state();console.log(name,key,trace);await check(s.status==='complete'?'terminal':s.placed===f.pieces.length-1?'last':'drop-'+s.placed);
  }
  const end=await state();assert(end.result?.success);await click(act('reset'));await check('after-reset');results.push({name,key,samples,success:true,method:'DOM button clicks in one browser task per drop, no direct authority action'});continue;
 }
 await click(act('start'));await check('start');await click(act('pause'));let stopped=await state();await check('pause');await p.waitForTimeout(200);assert.equal((await state()).tick,stopped.tick);await click(act('resume'));await p.evaluate(()=>window.dispatchEvent(new Event('blur')));assert((await state()).paused);await check('background');await p.evaluate(()=>window.dispatchEvent(new Event('focus')));assert(!(await state()).paused);
 // Fast normal UI clicks keep elapsed gravity below planning sequence; begin a clean retry.
 await click(act('reset'));await check('after-reset');
 for(const a of witnessFor(key)){const pre=await state();if(pre.status==='complete')throw Error('ended before witness action '+a.type+' '+JSON.stringify(pre));if(pre.paused&&a.type!=='start')await click(act('resume'));await click(act(a.type));const post=await state();console.log('action',name,key,a.type,'placed',post.placed,'tick',post.tick,'paused',post.paused,'result',post.result?.reason??'-');if(a.type==='drop'){const s=await state();if(s.status!=='complete')await click(act('pause'));await check(s.status==='complete'?'terminal':s.placed===f.pieces.length-1?'last':'drop-'+s.placed);if(s.status!=='complete')await click(act('resume'));}}
 const end=await state();assert(end.result?.success,key+' '+JSON.stringify(end));assert.equal(await panel.locator('svg').count(),0);
 // Core loop physical span after reset/start; verify the game panel and playable controls fit viewport without repeated scrolling.
 await click(act('reset'));await check('final-retry');await click(act('start'));const bounds=await scope.evaluate(el=>{const boxes=['.b5a7-board','.b5a7-next','.b5a7-actions','.b5a7-status'].map(sel=>{const r=el.querySelector(sel).getBoundingClientRect();return {sel,x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,top:r.top}});return {boxes,span:Math.max(...boxes.map(b=>b.bottom))-Math.min(...boxes.map(b=>b.top)),viewport:[innerWidth,innerHeight],horizontalOverflow:document.documentElement.scrollWidth>innerWidth};});
 await click(act('pause'));assert(!bounds.horizontalOverflow);await scope.screenshot({path:path.join(out,name+'-'+key.replace(':','-')+'-layout.jpg'),type:'jpeg',quality:65});
 results.push({name,key,samples,success:true,bounds});console.log(name,key,'success',bounds.span);
 }
 await ctx.close();}}
finally{await b.close();fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({browser:browserName,baseline:!!baseline,results,errors},null,2))}
assert.deepEqual(errors,[]);})().catch(e=>{console.error(e);process.exitCode=1});
