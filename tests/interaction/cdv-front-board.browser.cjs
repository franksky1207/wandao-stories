// Real browser player actions against externally supplied isolated boards.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),{createServer}=require('node:http'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const ROOT=path.resolve(__dirname,'../..'),OUT=process.env.CDV_BOARD_EVIDENCE||'/tmp/cdv-board-evidence.json',FIXTURES=process.env.CDV_BOARD_FIXTURES||path.join(__dirname,'cdv-front-board-fixtures.json');
const pred=x=>Object.entries(x).map(([k,v])=>'[data-'+k+'="'+v+'"]').join('');
function selector(r,a){if(r.module==='batch4a-b')return 'button'+pred(a.type==='place'?{cell:a.i}:a.type==='drop'?{col:a.col}:{action:a.type});
 if(r.module==='batch4a-c'){const d={b4c:a.type};for(const k of ['id','side','gate','value','from','slot','service'])if(a[k]!==undefined)d[k]=a[k]===null?'none':a[k];return 'button'+pred(d)}
 if(r.module==='batch3-c'){const d={b3c:a.type};for(const k of ['side','queue','frame','id','attr','role','object','head'])if(a[k]!==undefined)d[k]=a[k];return 'button'+pred(d)}
 if(r.module==='batch4a-a')return a.type==='edge'?'button'+pred({edge:a.id}):a.select?'button'+pred({pair:r.config.pairs.find(p=>p.a===a.index||p.b===a.index)?.id}):'button'+pred({index:a.index});
 if(r.module==='batch4b-c'){const d={b61:a.type};for(const k of ['tool','node'])if(a[k]!==undefined)d[k]=a[k];return 'button'+pred(d)}
 if(r.module==='batch4b-a')return 'button'+pred({action:a.type,...(a.id?{id:a.id}:{})});
 return 'button'+pred(a.type==='pit'?{pit:a.i}:a.type==='select'?{pile:a.pile}:a.type==='take'?{amount:a.amount}:{card:a.card});}
const action=(type,props={})=>({type,...props});
const stable=s=>{const {elapsedMs,sessionId,startedAt,updatedAt,now,...v}=s;return v};
function negatives(r){
 const k=r.versionId,c=r.config;
 if(k.startsWith('C09'))return [action('place',{i:c.start.findIndex(x=>x!=='.')})];
 if(k.startsWith('C15'))return [action('drop',{col:c.start.slice(0,7).findIndex(x=>x!=='.')})];
 if(k==='C22-2')return Array(5).fill(action('batch',{side:0}));
 if(k==='C22-4')return [action('start'),...Array(7).fill(action('visit'))];
 if(k==='C22-1')return [action('select',{id:'梁'}),action('allocate',{side:0})];
 if(k==='C22-3')return [action('return',{from:'a'})];
 if(k==='C53-1')return [action('trade',{id:'C'})];
 if(k==='C53-2')return [action('trade',{id:'B'})];
 if(k.startsWith('C62')||k.startsWith('C58')||k.startsWith('C70'))return [action('submit')];
 if(k==='C52-1')return [action('sort',{side:1})];
 if(k==='C52-2')return [action('start'),action('dispatch',{queue:1,side:0})];
 if(k.startsWith('C04'))return [r.actions[0],r.actions[0]];
 if(k.startsWith('C11'))return [action('cell',{index:Array.from({length:r.config.rows*r.config.cols},(_,i)=>i).find(i=>!r.config.pairs.some(p=>p.a===i||p.b===i))})];
 if(k==='C55-1')return [action('card',{card:'B2'}),action('card',{card:'R1'}),action('card',{card:'R4'})];
 if(k==='C55-2')return [action('card',{card:'G1'}),action('card',{card:'R2'}),action('card',{card:'R4'})];
 if(k.startsWith('C61'))return [action('launch'),action('resolve'),action('launch'),action('resolve')];
 if(k.startsWith('C56'))return [action('pit',{i:c.slot})];
 if(k==='C63-1')return Array(8).fill(action('take',{amount:1}));
 if(k==='C63-2')return [action('select',{pile:3}),action('take',{amount:1}),action('select',{pile:3})];
 throw Error('missing negative path '+k)}
const MIME={'.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://local');if(u.pathname==='/'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><main id=board></main>');return}const f=path.resolve(ROOT,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(ROOT+path.sep))throw Error();const body=await fs.readFile(f);res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});res.end(body)}catch{res.writeHead(404);res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const results=[],errors=[],http=[];
try {
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))http.push([r.status(),r.url()])});await page.goto(base);
 const rows=JSON.parse(await fs.readFile(FIXTURES,'utf8')).filter(r=>!process.env.CDV_ONLY||process.env.CDV_ONLY.split(',').includes(r.versionId));
 for(const r of rows){try{
 const initial=await page.evaluate(async r=>{window.boardHandle?.dispose();window.rs=[];const m=await import('/src/interaction/challenge/'+r.module+'.mjs'),g=m.games.find(g=>g.versions.some(v=>v.id===r.versionId));const o={container:document.querySelector('#board'),academyId:r.academyId,versionId:r.versionId,assetURL:p=>'/'+p,onResult:x=>rs.push(x)};let invalid=false;try{g.resolveConfig({...o,config:{...r.config,invalidField:'x'}})}catch{invalid=true}const cfgOld=g.resolveConfig({versionId:r.versionId,academyId:r.academyId}),cfgNew=g.resolveConfig({versionId:r.versionId,academyId:r.academyId,config:r.config});const old=g.mount(o);const oldS=old.getState(),oldText=document.querySelector('#board').innerText;old.dispose();window.boardHandle=g.mount({...o,config:r.config});return {old:oldS,ext:boardHandle.getState(),oldText,extText:document.querySelector('#board').innerText,cfgOld,cfgNew,invalid};},r);
 assert.notDeepEqual(initial.cfgOld,initial.cfgNew,'no external board configuration difference');assert(initial.invalid);
 const click=async(a,negative=false)=>{if(r.versionId==='C58-2'&&a.type==='seek'){const q=page.locator('input[data-b3c-range]');await q.fill(String(Math.round(a.head*100)));return true}let q=page.locator(selector(r,a)).first();if(await q.count()===0||!await q.isEnabled()){if(negative)return false;throw Error('unavailable '+JSON.stringify(a))}await q.click({timeout:4000});return true};
 const read=()=>page.evaluate(()=>({state:boardHandle.getState(),rs}));let negActions=0;
 for(const a of negatives(r)){const st=await read();if(st.rs.length||st.state.status==='complete')break;if(!await click(a,true))break;negActions++;}
 const neg=await read();assert(!neg.rs.some(x=>x.success));assert(negActions>0);assert.notDeepEqual(stable(neg.state),stable(initial.ext));
 await page.locator('button[data-action=reset]').first().click();await page.evaluate(()=>{window.rs=[]});assert.deepEqual(stable((await read()).state),stable(initial.ext));
 for(const a of r.actions){await click(a);if(r.versionId==='C52-2'&&a.type==='dispatch')await page.waitForTimeout(r.config.slotMs+120);}
 const final=await read();assert(final.rs.length===1&&final.rs[0].success===true,'not real success '+JSON.stringify(final.state).slice(0,200));
 await page.locator('button[data-action=reset]').first().click();assert.deepEqual(stable((await read()).state),stable(initial.ext));const disposed=await page.evaluate(()=>{boardHandle.dispose();return document.querySelector('#board').children.length===0});assert(disposed);
 results.push({version:r.versionId,academy:r.academyId,config:r.config,actualPlayerSuccess:true,actualNegative:true,negativeActions:negActions,negativeStatus:neg.state.status,negativeFeedback:neg.state.feedback??neg.state.last?.text??null,reset:true,disposed,invalidRejected:true,actualStateDifferent:true});console.log('PASS',r.versionId);
 }catch(e){console.error('FAIL',r.versionId,e.message);results.push({version:r.versionId,error:e.stack});process.exitCode=1}}
 await fs.writeFile(OUT,JSON.stringify({browser:browser.version(),results,errors,http},null,2));assert.deepEqual(errors,[]);assert.deepEqual(http,[]);await page.close();
}finally{await browser.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1});
