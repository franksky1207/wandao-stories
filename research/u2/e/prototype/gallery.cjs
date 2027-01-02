/* Standalone comparison; serves production assets readonly via /game/,
   prototype from this directory; no persistence nor production writes. */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.WAND_AO||'/tmp/wandao-skill'),here=__dirname,evidence=path.join(here,'../evidence');
const mime={'.html':'text/html;charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const s=http.createServer((req,res)=>{try{const p=decodeURIComponent(new URL(req.url,'http://x').pathname),base=p.startsWith('/game/')?root:p.startsWith('/evidence/')?evidence:here;
let f=path.resolve(base,'.'+(p.startsWith('/game/')?p.slice(5):p.startsWith('/evidence/')?p.slice(9):p));if(!f.startsWith(base+path.sep))return res.writeHead(403).end();
if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});

(async()=>{await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1}),p=await ctx.newPage(),report={rows:[],errors:[]};const temp=path.join(evidence,'gallery-frames');fs.mkdirSync(temp,{recursive:true});p.on('pageerror',e=>report.errors.push(e.message));
try{await p.goto('http://127.0.0.1:'+s.address().port+'/index.html');await p.locator('[data-event="7"]').waitFor();
const index=[['0','01'],['1','02'],['3','03'],['6','04'],['4','05'],['2','06'],['9','07'],['5','08'],['10','09'],['12','10'],['8','11'],['7','12'],['11','13']];
for(const [id,art] of index){const start=Date.now();await p.evaluate(id=>setPreview('contest',id),id);await p.waitForFunction(()=>window.proof?.kind==='contest');const info=await p.evaluate(()=>proof.get());assert.deepEqual(info.scene.missing,[]);assert.deepEqual(info.scene.failures,[]);assert.deepEqual(info.scene.colorErrors,[]);const images=[];for(const t of [.15,.55,.95]){const image=await p.evaluate(t=>proof.capture(t),t);const f=art+'-'+t+'.jpg';fs.writeFileSync(path.join(temp,f),Buffer.from(image.split(',')[1],'base64'));images.push(f)}report.rows.push({id,art,prepareAndCaptureMs:Date.now()-start,cache:info.scene.cache,requested:info.scene.requested,images});console.log(art,report.rows.at(-1).prepareAndCaptureMs);fs.writeFileSync(path.join(evidence,'gallery-results.json'),JSON.stringify(report,null,2));}
assert.deepEqual(report.errors,[]);assert.equal(report.rows.length,13);
}finally{await ctx.close();await b.close();s.close()}
})().catch(e=>{console.error(e);s.close();process.exitCode=1});
