/* actual app, readonly source; isolated Chromium contexts */
const fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.REPO||'/tmp/wandao-skill',out=path.resolve(__dirname,'../evidence');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/web/development-center/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
 const result={browser:browser.version(),runs:[]};
 for(const [w,h] of (process.env.VIEWPORTS?JSON.parse(process.env.VIEWPORTS):[[390,844],[844,390],[1280,900],[320,720],[1024,360],[1440,900]])){
   const context=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500||h<500,hasTouch:w<500||h<500,deviceScaleFactor:1}),p=await context.newPage();
   const r={viewport:[w,h],errors:[],http:[],steps:[]};result.runs.push(r);
   p.on('pageerror',e=>r.errors.push(e.message));
   p.on('response',x=>{if(x.status()>=400&&!/favicon|release-info/.test(x.url()))r.http.push([x.status(),x.url().replace(base,'')])});
   const stats=()=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats());
   async function until(fn,msg,ms=22000){const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(180)}throw Error(msg+' '+JSON.stringify(await stats()).slice(0,1200))}
   const ready=async(screen,id)=>until(async()=>{const s=await stats();return s?.ready&&!s.pending&&!s.frame?.transition&&(!screen||s.screen===screen)&&(!id||s.location.mapId===id)},'ready '+screen+' '+id);
   const shot=async(label)=>{await p.screenshot({path:out+'/current-'+w+'x'+h+'-'+label+'.jpg',type:'jpeg',quality:76});};
   try{
    await p.goto(base+'#exploration',{waitUntil:'domcontentloaded'}); await ready('map'); await shot('plaza');
    await p.locator('[data-imm-shortcut="menu"]').click();await p.getByRole('button',{name:'跨院傳送',exact:true}).click();
    const geom=await p.evaluate(()=>{const a=[...document.querySelectorAll('[data-world-destination]')],d=document.querySelector('.imm-dialog-body')?.getBoundingClientRect();return {all:a.length,visible:a.filter(e=>{const b=e.getBoundingClientRect();return b.bottom<=Math.min(d?.bottom??innerHeight,innerHeight)&&b.top>=(d?.top??0)}).length,cell:a[1]?.getBoundingClientRect().toJSON(),body:d?.toJSON()}});
    await shot('transfer'); r.steps.push({transferGrid:geom});
    const target=w===844||w===1024?'academy-06':w===1280||w===320?'academy-40':'academy-01';
    await p.locator('[data-world-destination="'+target+'"]').click(); await ready('map',target);
    await shot('arrival'); const s=await stats(); r.steps.push({actualMap:s.location,config:s.map.config,camera:s.map.camera,doors:s.map.doors,tiles:s.map.resources.tiles});
    if(w===390||w===1280||w===844){
      await p.locator('[data-imm-shortcut="map"]').click();
      const marker=await p.locator('.city-map-legend button').count();r.steps.push({legendDoors:marker});
      await shot('local-map');
      // select first scene in list, via actual accessible button.
      const door=s.map.doors.find(d=>d.kind==='scene');
      const button=p.locator('.city-map-legend button').filter({hasText:door.label}).first();
      if(await button.count()){
       await button.click();await ready('scene'); const q=await stats();r.steps.push({scene:q.scene,location:q.location});await shot('scene');
       const back=p.locator('[data-exploration-return]');
       if(await back.count()){await back.click();await ready('map',target);r.steps.push({return:(await stats()).location});}
      }else {r.steps.push({note:'scene label not matched in map legend'});}
    }
   }catch(e){r.problem=String(e);await shot('debug').catch(()=>{})}finally{await context.close();fs.writeFileSync(out+'/'+(process.env.REPORT||'current-browser.json'),JSON.stringify(result,null,2));console.log(w,h,r.problem||'OK');}
 }
 await browser.close();server.close();
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
