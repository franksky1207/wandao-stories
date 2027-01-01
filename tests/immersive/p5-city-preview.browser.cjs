// Verify the former mock hall pages through the actual map and venue entrances.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.P5_CITY_EVIDENCE||'/tmp/p5-city';
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/web/development-center/#city';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const report={browser:browser.version(),cases:[]};
 try{for(const [name,w,h,touch] of [['desktop',1280,900,false],['portrait',390,844,true]]){
  if(process.env.P5_CITY_VIEW&&process.env.P5_CITY_VIEW!==name)continue;
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1}),p=await ctx.newPage(),r={name,checks:[],errors:[]};report.cases.push(r);p.on('pageerror',e=>r.errors.push(e.message));p.on('response',v=>{if(v.status()>=400&&!/favicon.ico|release-info.json/.test(v.url()))r.errors.push(v.status()+' '+v.url())});
  const scope=p.locator('#city-view'),feature=scope.locator('.city-feature-overlay'),detail=scope.locator('.city-feature-detail');
  const btn=s=>scope.getByRole('button',{name:s,exact:true});
  const enter=async id=>{await btn('地圖').click();await scope.locator('.city-map-legend [data-door-id="'+id+'"]').click();await p.waitForFunction(id=>{const s=window.WandaoDevelopmentCenter?.getCity();return s?.near?.id===id&&!s.moving&&s.path?.length===0},id,{timeout:40000});const near=scope.locator('.city-near');await near.waitFor({state:'visible',timeout:10000});await near.click();await feature.waitFor({state:'visible',timeout:20000});await p.waitForFunction(id=>document.querySelector('.city-feature-overlay')?.dataset.cityHall===id,id,{timeout:40000})};
  const inspect=async(id,pageName,links)=>{await feature.locator('[data-entry-id="'+id+'"]').click();await detail.locator('.city-fixture-content').waitFor();const text=await detail.innerText();assert(!/第5階段|待裁決|示意持有|示意每次消耗|待接線|工程|正式接線/.test(text),text);assert.equal(await detail.locator('button:disabled').count(),0);for(const target of links)assert.equal(await detail.locator('a[href="#'+target+'"]').count(),1);const geom=await p.evaluate(()=>({doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY]}));assert(geom.doc.every((v,i)=>v<=geom.viewport[i]+1));assert(geom.scroll.every(v=>v===0));r.checks.push({id,pageName,text,links,geom});await p.screenshot({path:path.join(out,name+'-'+id+'.png')});await btn('返回館內').click()};
  try{
   await p.goto(url);await p.waitForFunction(()=>window.WandaoDevelopmentCenter?.getCity()?.ready,undefined,{timeout:45000});
   await enter('workshop');await inspect('craft','製作裝備',['role']);if(process.env.P5_CITY_CRAFT_ONLY==='1'){assert.deepEqual(r.errors,[]);r.success=true;continue;}await inspect('wash','洗煉',['role']);await inspect('gear','裝備管理',['role','battle']);await inspect('materials','材料清冊',['role']);
   await btn('返回主城').click();await enter('battle');await inspect('battle','校外挑戰',['off-campus','battle']);
   await btn('返回主城').click();assert.deepEqual(r.errors,[]);r.success=true;
  }catch(e){r.error=e.stack;await p.screenshot({path:path.join(out,name+'-failure.png')}).catch(()=>{});throw e}finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));await ctx.close()}
 }}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
