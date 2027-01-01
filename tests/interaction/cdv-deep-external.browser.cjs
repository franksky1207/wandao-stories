// Real player controls for 9 formerly deep-coupled versions, isolated board data only.
// No witness paths imported by the published runtime.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),{createServer}=require('node:http'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const ROOT=path.resolve(__dirname,'../..'),OUT=process.env.CDV_DEEP_EVIDENCE||'/tmp/cdv-deep-evidence.json';
const a=(act,attrs={})=>'button[data-act="'+act+'"]'+Object.entries(attrs).map(([k,v])=>'[data-'+k+'="'+v+'"]').join('');
const b=(act,val,extra='')=>'button[data-action="'+act+'"]'+(val===undefined?'':'[data-value="'+val+'"]')+extra;
const k=(act,id)=>'button[data-stack-act="'+act+'"]'+(id===undefined?'':'[data-id="'+id+'"]');
const repeat=(sel,n)=>Array(n).fill(sel);
const source=(x,y,dir)=>({x,y,dir});
const waterSockets=[[source(2,0,1),source(3,0,1),source(3,4,0),source(2,3,0),source(4,0,1)],[source(0,2,0),source(0,3,0),source(0,4,0)]];
const pose=(x,y)=>({x,y});
const flowMove=(i,dir)=>[a('select',{source:i}),a('move',{dir})];
const flowSlot=(i,j)=>[a('select',{source:i}),a('config',{index:j})];
const flow='batch1-flow',spatial='batch1-spatial',stack='batch1r-stack';
const fixtures=[
 {version:'C37-1',academy:'21',file:flow,config:{sources:[source(1,2,0),source(2,0,1)]},fail:repeat(a('step'),6),win:[...flowMove(0,2),a('step'),a('step'),...flowMove(0,0),...flowMove(1,0),a('step'),...flowMove(0,1),...flowMove(1,1),a('step'),a('step')]},
 {version:'C37-2',academy:'22',file:flow,config:{sources:[source(3,0,1),source(0,2,0)],sockets:waterSockets,particles:[pose(2,2)]},fail:repeat(a('step'),6),win:[...flowSlot(0,0),a('step'),...flowSlot(0,1),...flowSlot(1,1),a('step'),...flowSlot(0,2),...flowSlot(1,2),a('step')]},
 {version:'C38-1',academy:'35',file:flow,config:{lengths:[1,0]},fail:[a('lock')],win:[a('pull',{side:'right',delta:1}),a('pull',{side:'left',delta:1}),a('pull',{side:'right',delta:1}),a('pull',{side:'right',delta:-1}),a('lock')]},
 {version:'C38-2',academy:'23',file:flow,config:{values:[2,2,1,1]},fail:[a('edge',{edge:0,delta:1})],win:[a('edge',{edge:1,delta:-1}),a('edge',{edge:2,delta:-1}),a('edge',{edge:1,delta:-1})]},
 {version:'C40-1',academy:'02',file:spatial,config:{world:{objects:[{id:'fish',x:0,z:1,y:0},{id:'moon',x:0,z:2,y:0,r:.15},{id:'mark',x:2.01,z:2,y:0,r:.10}],step:.5,max:2,travel:2,frames:{narrow:[.6,.84],wide:[1.4,.95]}}},fail:[b('snapshot',0),b('snapshot',1)],win:[b('snapshot',0),...repeat(b('move',1),4),b('frame','wide'),b('snapshot',1)]},
 {version:'C40-2',academy:'11',file:spatial,config:{world:{objects:[{id:'fish1',x:-.99,z:2,y:0,r:.2},{id:'fish2',x:.99,z:2,y:0,r:.2},{id:'shoe',x:0,z:1,y:0,reflect:true}],step:1/3,max:2/3,travel:1,frames:{wide:[1.4,.85]}}},fail:[b('snapshot',0),b('snapshot',1)],win:[b('move',1),b('snapshot',0),b('move',-1),b('move',-1),b('maskStation',-1),b('mask'),b('snapshot',1)]},
 {version:'C42-1',academy:'02',file:spatial,config:{panels:{widths:[[100,110,66]],h:100}},fail:[b('pack','right')],win:[b('fold',90,'[data-panel="1"]'),b('fold',90,'[data-panel="2"]'),b('pack','right')]},
 {version:'C42-2',academy:'33',file:spatial,config:{panels:{widths:[[105,112,65],[117,99,65]],h:122,depth:29,deep:[115,125],thin:[128,14]}},fail:[b('pack','deep')],win:[b('fold',90,'[data-panel="1"]'),b('fold',90,'[data-panel="2"]'),b('pack','deep'),b('select',1),b('attachment'),b('fold',-180,'[data-panel="2"]'),b('fold',180,'[data-panel="1"]'),b('pack','thin')]},
 {version:'C44-1',academy:'27',file:stack,config:{base:[-1,1],items:[{id:'beam',half:1.25,mass:3.9,offset:-.5},{id:'collar',half:.75,mass:2,offset:.25},{id:'gem',half:.35,mass:1,offset:.1}]},fail:[...repeat(k('move')+'[data-dir="-1"]',10),k('place')],win:[k('select','beam'),k('move')+'[data-dir="1"]',k('place'),k('select','collar'),...repeat(k('move')+'[data-dir="1"]',3),k('place'),k('select','gem'),...repeat(k('move')+'[data-dir="1"]',2),k('place')]}
];
const MIME={'.mjs':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://local');if(u.pathname==='/__cdv_deep__'){res.writeHead(200,{'content-type':'text/html'});res.end('<meta charset=utf-8><link rel=stylesheet href=/web/development-center/interaction-flow.css><link rel=stylesheet href=/web/development-center/interaction-spatial.css><link rel=stylesheet href=/web/development-center/interaction-stack.css><main id=board></main>');return}const f=path.resolve(ROOT,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(ROOT+path.sep))throw Error();res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});res.end(await fs.readFile(f))}catch{res.writeHead(404);res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});const results=[];
try{
 const ctx=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});const page=await ctx.newPage();const errors=[],http=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))http.push([r.status(),r.url()])});await page.goto(base+'/__cdv_deep__');
 for(const f of fixtures){try{
  const baseline=await page.evaluate(async f=>{window.resultLog=[];window.boardHandle?.dispose();const m=await import('/src/interaction/challenge/'+f.file+'.mjs'),g=m.games.find(g=>g.id===f.version.split('-')[0]);let invalid=false;try{g.resolveConfig({versionId:f.version,academyId:f.academy,config:{...f.config,illegalField:true}})}catch{invalid=true}if(!invalid)throw Error('unsafe config accepted');const arg={container:document.querySelector('#board'),versionId:f.version,academyId:f.academy,onResult:r=>window.resultLog.push(r)};const original=g.mount(arg);const state0=original.getState();original.dispose();window.boardHandle=g.mount({...arg,config:f.config});return {original:state0,external:window.boardHandle.getState(),invalidRejected:invalid};},f);
  assert.notDeepEqual(baseline.original,baseline.external); const click=async sel=>{const q=page.locator(sel).first();if(await q.isEnabled())await q.click({timeout:5000});else throw Error('disabled '+sel)};
  for(const q of f.fail){try{await click(q)}catch(e){let st=await page.evaluate(()=>window.boardHandle.getState());if(st.result?.success===false||st.status==='complete'||st.status==='failure')break;throw e}}
  const neg=await page.evaluate(()=>({state:window.boardHandle.getState(),results:window.resultLog}));assert(!neg.results.some(x=>x.success===true),'negative succeeded');assert.notDeepEqual(neg.state,baseline.external,'negative control did not affect actual board or feedback');
  const reset=f.file===flow?a('reset'):f.file===spatial?b('reset'):k('reset');await click(reset);
  const afterReset=await page.evaluate(()=>{window.resultLog=[];return window.boardHandle.getState()});assert.deepEqual(afterReset,baseline.external,'retry must restore same external board');
  for(const q of f.win)await click(q);
  const result=await page.evaluate(()=>({state:window.boardHandle.getState(),results:window.resultLog}));assert(result.results.length===1&&result.results[0].success===true,'actual player actions did not attain success: '+JSON.stringify(result.state).slice(0,600));
  await click(reset);assert.deepEqual(await page.evaluate(()=>window.boardHandle.getState()),baseline.external,'post-success retry mismatch');
  const disposed=await page.evaluate(()=>{window.boardHandle.dispose();return document.querySelector('#board').children.length===0});assert(disposed);
  results.push({version:f.version,academy:f.academy,config:f.config,actualPlayerSuccess:true,actualNegative:true,invalidConfig:baseline.invalidRejected,reset:true,disposed,oldInitialDifferent:true,negativeStatus:neg.state.status,negativeFeedback:neg.state.feedback??neg.state.last??neg.state.message??null,negativeBlocked:neg.state.blocked??null,negativeResult:neg.state.result??null,successCallback:result.results[0]});console.log('PASS',f.version)
 }catch(e){console.error('FAIL',f.version,e.message);results.push({version:f.version,error:e.stack});process.exitCode=1}}
 await fs.writeFile(OUT,JSON.stringify({browser:browser.version(),results,errors,http},null,2));assert.deepEqual(errors,[]);assert.deepEqual(http,[]);await ctx.close();
}finally{await browser.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1});
