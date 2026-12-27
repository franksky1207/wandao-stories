const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),out=path.resolve(process.argv[2]||path.join(require('os').tmpdir(),'wandao-av4-ui-evidence'));fs.mkdirSync(out,{recursive:true});const mime={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.ogg':'audio/ogg','.wav':'audio/wav','.png':'image/png'};
const server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){res.writeHead(404).end();return;}const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const m=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(m){const a=+m[1],b=m[2]?Math.min(n-1,+m[2]):n-1;res.writeHead(206,{'Content-Range':`bytes ${a}-${b}/${n}`,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(res)}else{res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,entry=base+'/web/development-center/';
 const browser=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const evidence={browser:await browser.version(),scope:'Chrome Headless Shell, SwiftShader software GPU, synthetic viewport, no physical iOS/Safari or human listening',checks:[],pageErrors:[],httpErrors:[],failed:[],shots:[]};
 const assert=(label,ok,details)=>{evidence.checks.push({label,ok:Boolean(ok),details});if(!ok)throw Error(label+' '+JSON.stringify(details));};
 const attach=page=>{page.on('pageerror',e=>evidence.pageErrors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('release-info.json'))evidence.httpErrors.push({url:r.url().replace(base,''),code:r.status()});});page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')evidence.failed.push({url:r.url().replace(base,''),error:r.failure()?.errorText});})};
 const shot=async(page,name)=>{await page.screenshot({path:path.join(out,name+'.png')});evidence.shots.push(name);};
 const layout=page=>page.evaluate(()=>({view:[...document.querySelectorAll('.view')].find(x=>!x.hidden)?.id,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight,canvas:[...document.querySelectorAll('canvas')].find(x=>x.getBoundingClientRect().width>0)?.getBoundingClientRect().toJSON(),advanced:document.querySelector('#battle-advanced')?.hidden}));
 const bs=page=>page.evaluate(()=>{const s=window.WandaoBattleWorkshop.getStatus();return {running:s.running,done:s.done,error:s.error,paused:s.paused,pausing:s.pausing,stage:s.stage,quick:s.quickObservation,visualMode:s.visualMode,stats:s.stats,audio:s.audio,snapshot:{time:s.snapshot?.time,immortal:s.snapshot?.visualImmortalPlayer,formal:s.snapshot?.formalProgressEligible,hp:s.snapshot?.actors?.find(a=>a.kind==='player')?.hp},result:s.result?{time:s.result.time,outcome:s.result.outcome,counts:s.result.counts,immortal:s.result.visualImmortalPlayer,formal:s.result.formalProgressEligible}:null};});
 try{
 const desktop=await browser.newPage({viewport:{width:1440,height:900}});attach(desktop);
 await desktop.goto(entry+'#battle');await desktop.locator('#battle-stage-quick-25').waitFor();
 await desktop.locator('#battle-stage-quick-25').click();await desktop.locator('#battle-begin').click();
 await desktop.waitForFunction(()=>window.WandaoBattleWorkshop?.getStatus().running||window.WandaoBattleWorkshop?.getStatus().error,{},{timeout:60000});
 if((await bs(desktop)).error)throw Error((await bs(desktop)).error);
 const timings=[];
 const seen=new Set();
 for(let n=0;n<20;n++){
  const v=await bs(desktop);timings.push({t:v.snapshot.time,assets:v.stats?.cachedImages,assetFailures:v.stats?.assetFailures,sceneImages:v.stats?.sceneImages});
  if(v.snapshot.time>=.35&&!seen.has('first')){seen.add('first');await shot(desktop,'stage25-start-final');}
  if(v.snapshot.time>=1.2&&!seen.has('second')){seen.add('second');await shot(desktop,'stage25-early-final');}
  if(v.snapshot.time>=2.1)break;await desktop.waitForTimeout(100);
 }
 evidence.stage25=timings;
 assert('第25關早期真主圖已載入、不死觀察合法',(await bs(desktop)).running&&!(await bs(desktop)).error&&(await bs(desktop)).snapshot.immortal===true&&timings.every(x=>!x.assetFailures),timings);
 await desktop.locator('#battle-live-exit').click();
 await desktop.getByRole('link',{name:/戰鬥特效工作室/}).first().click();await desktop.locator('#quick-school').waitFor();await desktop.waitForFunction(()=>window.WandaoDevelopmentCenter?.getFixture()&&document.querySelector('#battle-loading').hidden,{},{timeout:60000});
 assert('296全正式配置由主索引及正式映射核驗',await desktop.locator('#prototype-count').innerText()==='296／296 項正式效果配置',await desktop.locator('#prototype-count').innerText());
 await desktop.locator('#quick-school').selectOption('40');await desktop.locator('#quick-tier').selectOption('IV');await desktop.locator('#replay').click();await desktop.waitForTimeout(1500);await shot(desktop,'desktop-effect-final');
 const f=await desktop.evaluate(()=>window.WandaoDevelopmentCenter.getStats());evidence.effectStats=f;assert('正式視覺接線實際繪製（非全文戰鬥驗收）',f.formalVisual&&f.spriteRendered>0&&f.legacyRendered===0,f);
 await desktop.close();
 assert('頁面執行及必要資源無錯誤',!evidence.pageErrors.length&&!evidence.httpErrors.length&&!evidence.failed.length,{pageErrors:evidence.pageErrors,httpErrors:evidence.httpErrors,failed:evidence.failed});
 }catch(e){evidence.error=e.stack||String(e);console.error(evidence.error)}finally{fs.writeFileSync(path.join(out,'final-mapping-preload.json'),JSON.stringify(evidence,null,2));await browser.close();server.close();console.log(JSON.stringify({checks:evidence.checks.map(x=>[x.label,x.ok]),error:evidence.error,httpErrors:evidence.httpErrors,pageErrors:evidence.pageErrors,failed:evidence.failed},null,2));if(evidence.error)process.exitCode=1;}
})();
