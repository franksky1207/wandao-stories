/* Standalone comparison; serves production assets readonly via /game/,
   prototype from this directory; no persistence nor production writes. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=process.env.SERVE_ONLY==='1'?{}:require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.WAND_AO||'/tmp/wandao-skill'),here=__dirname,evidence=path.join(here,'../evidence');
const mime={'.html':'text/html;charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const s=http.createServer((req,res)=>{try{const p=decodeURIComponent(new URL(req.url,'http://x').pathname),base=p.startsWith('/game/')?root:p.startsWith('/evidence/')?evidence:here;
let f=path.resolve(base,'.'+(p.startsWith('/game/')?p.slice(5):p.startsWith('/evidence/')?p.slice(9):p));if(!f.startsWith(base+path.sep))return res.writeHead(403).end();
if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const vps=[[390,844],[320,720],[844,390],[1024,360],[1280,900],[1440,900]];
(async()=>{await new Promise(r=>s.listen(0,'127.0.0.1',r));if(process.env.SERVE_ONLY==='1'){console.log('Local isolated preview: http://127.0.0.1:'+s.address().port+'/index.html');return}const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true}),p=await ctx.newPage();const report={browser:b.version(),rows:[],motion:[],js:[],http:[]};
p.on('pageerror',e=>report.js.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))report.http.push([r.status(),r.url()])});
const shot=async name=>{const f=name+'.jpg';await p.screenshot({path:path.join(evidence,f),type:'jpeg',quality:82});return f};
const m=()=>p.evaluate(()=>{const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*10)/10)};const ons=e=>{const r=e.getBoundingClientRect();if(!(r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth))return false;for(let a=e.parentElement;a;a=a.parentElement){const css=getComputedStyle(a),q=a.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(css.overflowY)&&(r.top<q.top||r.bottom>q.bottom))return false;if(/auto|scroll|hidden|clip/.test(css.overflowX)&&(r.left<q.left||r.right>q.right))return false}return true};const buttons=Array.from(document.querySelectorAll('[data-event]'));
return {viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],events:buttons.length,eventsAboveFold:buttons.filter(ons).length,minButtonHeight:buttons.length?Math.min(...buttons.map(e=>e.getBoundingClientRect().height)):null,ariaPressed:buttons.filter(e=>e.getAttribute('aria-pressed')==='true').length,cta:rect(document.querySelector('[data-cta]')),ctaOnscreen:document.querySelector('[data-cta]')?ons(document.querySelector('[data-cta]')):null,stage:rect(document.querySelector('canvas')),images:[...document.querySelectorAll('img')].map(x=>({loaded:x.complete&&x.naturalWidth>0,size:x.naturalWidth})),scroll:[scrollX,scrollY],focus:document.activeElement?.dataset.event??null}});
try{await p.goto('http://127.0.0.1:'+s.address().port+'/index.html');await p.locator('[data-event="7"]').waitFor();
 for(const type of ['compact','hero']){
  for(const [w,h] of vps){await p.setViewportSize({width:w,height:h});await p.evaluate(t=>setPreview(t,'7'),type);await p.waitForTimeout(120);const geo=await m();assert.equal(geo.events,13);assert.equal(geo.ariaPressed,1);assert(geo.minButtonHeight>=44);assert.equal(geo.doc[0],w);
   // Interaction via real DOM buttons: selecting a different item and retaining focus.
   await p.locator('[data-event="3"]').click();assert.equal(await p.locator('[data-event="3"]').getAttribute('aria-pressed'),'true');const focus=await p.evaluate(()=>document.activeElement?.dataset.event);assert.equal(focus,'3');assert.match(await p.locator('.detail h2').innerText(),/料理/);
   await p.evaluate(t=>setPreview(t,'7'),type);await p.evaluate(()=>scrollTo(0,0));const image=[390,844,1280].includes(w)?await shot(type+'-'+w+'x'+h):null;report.rows.push({type,...geo,image,focus});
  }
 }
 // Mixed sample: choose locked and used, compare without changing any authority.
 await p.evaluate(()=>setPreview('compact','0'));await p.locator('[data-test-fixture]').click();await p.locator('[data-event="7"]').click();assert.match(await p.locator('.detail .status').innerText(),/能力未達/);assert.match(await p.locator('[data-cta]').innerText(),/規劃研習/);
 await p.locator('[data-event="0"]').click();assert(await p.locator('[data-cta]').isDisabled());report.mixed=await shot('compact-mixed');
 if(process.env.MENU_ONLY==='1'){assert.deepEqual(report.js,[]);assert.deepEqual(report.http,[]);return}
 // actual renderer from existing modules, display-only playback.
 for(const id of ['0','3','7','9']){
  await p.setViewportSize({width:844,height:390});await p.evaluate(id=>setPreview('contest',id),id);await p.waitForFunction(()=>window.proof?.kind==='contest');await p.waitForTimeout(150);
  const stage=await p.evaluate(()=>proof.get());assert.deepEqual(stage.scene.failures,[]);assert.deepEqual(stage.scene.missing,[]);assert.deepEqual(stage.scene.colorErrors,[]);
  const proof={id,start:stage,frames:[]};
  for(const [w,h] of (id==='0'?vps:[[390,844],[844,390],[1280,900]])){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100);const geo=await m();assert.equal(geo.doc[0],w);proof.frames.push({...geo,image:[390,844,1280].includes(w)?await shot('demo-contest-'+id+'-'+w+'x'+h):null});}
  // Skip calls only local presentation; no authority write. Reveal and advance until display completed.
  for(let i=0;i<8;i++){const st=await p.evaluate(()=>window.proof.get());if(st.done)break;await p.getByRole('button',{name:'略過本輪（原型）'}).click();await p.waitForTimeout(130)}
  const end=await p.evaluate(()=>window.proof.get());assert(end.done);proof.end=end;proof.result=await shot('demo-contest-'+id+'-result');report.motion.push(proof);
 }
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>setPreview('study'));await p.waitForFunction(()=>window.proof?.kind==='study');await p.waitForTimeout(100);
 report.study={before:await p.evaluate(()=>proof.get()),frames:[]};assert.equal(report.study.before.done,0);
 for(const [w,h] of vps){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(50);const geo=await m();assert.equal(geo.doc[0],w);report.study.frames.push({...geo,image:[390,844,1280].includes(w)?await shot('demo-study-'+w+'x'+h):null})}
 await p.waitForFunction(()=>proof.get().done>=1,{},{timeout:20000});report.study.first=await p.evaluate(()=>proof.get());assert.equal(report.study.first.gains.推理,3);
 await p.setViewportSize({width:390,height:844});report.study.firstImage=await shot('demo-study-first');
 await p.waitForFunction(()=>proof.get().done>=2,{},{timeout:20000});report.study.second=await p.evaluate(()=>proof.get());assert.equal(report.study.second.gains.推理,9);
 report.study.secondImage=await shot('demo-study-second');
 await p.waitForFunction(()=>proof.get().done===3,{},{timeout:20000});report.study.final=await p.evaluate(()=>proof.get());assert.equal(report.study.final.gains.推理,12);
 report.study.finalImage=await shot('demo-study-final');
 report.noDatabases=(await p.evaluate(async()=>await indexedDB.databases())).length===0;assert(report.noDatabases);assert.deepEqual(report.js,[]);assert.deepEqual(report.http,[]);
 }finally{fs.writeFileSync(path.join(evidence,process.env.MENU_ONLY==='1'?'menu-final-results.json':'prototype-results.json'),JSON.stringify(report,null,2));await ctx.close();await b.close();s.close()}})().catch(e=>{console.error(e);s.close();process.exitCode=1});
