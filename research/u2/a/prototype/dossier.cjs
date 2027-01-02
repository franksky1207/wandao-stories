const fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT || '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=process.env.U2_DOSSIER_OUT||'/tmp/u2-a/dossier-shots';fs.mkdirSync(out,{recursive:true});
const css=fs.readFileSync(path.join(__dirname,'research.css'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'dossier-r2.css'),'utf8');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const results=[];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/web/development-center/';
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
for(const [w,h,m] of [[1440,900,false],[1280,900,false],[844,390,true],[390,844,true],[320,720,true],[1024,360,true]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:1});
 const p=await ctx.newPage(),r={w,h,errors:[],http:[],samples:[]};results.push(r);p.on('pageerror',e=>r.errors.push(e.message));p.on('response',x=>{if(x.status()>=400&&!/favicon|release-info/.test(x.url()))r.http.push([x.status(),x.url()])});
 try{
  await p.goto(base+'#role?scenario=role',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>{const s=window.WandaoDevelopmentCenter?.getExtensionStats();return s?.ready&&!s.pending&&!s.frame?.transition});await p.locator('[data-immersive-role]').waitFor();await p.addStyleTag({content:css});
  // read-only authority snapshot; no fake portrait or new owner field
  const result=await p.evaluate(async()=>{
   const db=(await indexedDB.databases()).map(d=>d.name).find(n=>n.startsWith('wandao.player.cdv.test.v1.session.'));
   if(!db)throw Error('isolated DB unavailable');
   const {peekPlayerRepository}=await import('/src/player-state/repository.mjs'),{appearancePortraitPath}=await import('/src/main-city/appearance-authority.mjs');
   const s=(await peekPlayerRepository(db)).state;const assetPath=appearancePortraitPath(s);
   const axes=document.querySelector('.imm-role-abilities');const art=document.createElement('figure');art.className='u2-role-portrait';
   const img=document.createElement('img');img.alt='';img.src='/'+assetPath;
   const caption=document.createElement('figcaption');caption.textContent='目前使用造型';art.append(img,caption);axes.prepend(art);
   await img.decode();
   return {assetPath,outfitId:s.appearance.outfitId,gender:s.settings.exploreGender,dimensions:[img.naturalWidth,img.naturalHeight]}
  });r.authority=result;
  for(const [mode,portrait,label] of [['base',false,'base'],['inkrail',false,'ink-r2'],['inkrail',true,'dossier-ink'],['folio',true,'dossier-folio']]){
   await p.locator('.immersive-frame').evaluate((el,v)=>{el.dataset.u2Art=v[0];el.dataset.u2Portrait=String(v[1]);if(v[0]==='base')el.querySelector('.u2-role-portrait').style.display='none';else el.querySelector('.u2-role-portrait').style.display=''},[mode,portrait]);
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100);
   const metrics=await p.evaluate(()=>{
    const gs=s=>getComputedStyle(document.querySelector(s));const rect=s=>{const e=document.querySelector(s),a=e.getBoundingClientRect();return {w:a.width,h:a.height,x:a.x,y:a.y,font:getComputedStyle(e).fontSize}};
    const active=gs('.imm-panel-switcher [aria-pressed=true]'),body=document.querySelector('.imm-dialog-body'),v=body.getBoundingClientRect();
    return {active:{fg:active.color,bg:active.backgroundColor,opacity:active.opacity},img:rect('.u2-role-portrait img'),axes:rect('.imm-role-grid'),tools:rect('.imm-role-abilities .imm-role-tools'),body:rect('.imm-dialog-body'),bodyOverflow:body.scrollWidth-body.clientWidth,allAxes:document.querySelector('.imm-role-grid').innerText,controlsInBody:[...document.querySelectorAll('.imm-role-abilities .imm-role-tools button')].every(e=>{let x=e.getBoundingClientRect();return x.top>=v.top&&x.bottom<=v.bottom}),portraitVisible:getComputedStyle(document.querySelector('.u2-role-portrait')).display!=='none'}
   });
   r.samples.push({label,metrics});
   await p.screenshot({path:path.join(out,`${w}x${h}-${label}.jpg`),type:'jpeg',quality:89});
  }
  // Actual role tab switches still work after injection and preserve accurate values.
  await p.locator('[data-role-tab=items]').click();r.itemTab=await p.locator('[data-role-tab=items]').getAttribute('aria-selected');
  await p.locator('[data-role-tab=abilities]').click();r.axesTab=await p.locator('[data-role-tab=abilities]').getAttribute('aria-selected');
  r.axesRestored=await p.locator('.imm-role-grid').innerText();
  r.complete=true;
 }catch(e){r.failure=String(e);console.error(w,h,e)}finally{await ctx.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));}
 console.log(w,h,r.complete)
}
await b.close();server.close();
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
