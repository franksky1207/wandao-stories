// Published test-center smoke. Genuine UI operations, read-only IDB inspection.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
let base; const source='local main da65e455',dir=process.env.EQUIPMENT_PUBLIC_EVIDENCE||'/tmp/u2-f/working';
const http=require('http'),root=process.env.WANDAO_ROOT||'/tmp/wandao-skill';
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const ra=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(ra){const a=+ra[1],b=ra[2]?Math.min(+ra[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);}}catch{res.writeHead(404).end()}});

fs.mkdirSync(dir,{recursive:true});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/web/development-center/index.html';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors'],});
 const report={source,browser:browser.version(),results:[]};
 try{
 for(const [width,height] of [[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const p=await ctx.newPage(),r={width,height,checks:[],errors:[],http:[]};report.results.push(r);
  p.on('pageerror',e=>r.errors.push(e.message));p.on('response',x=>{if(x.status()>=400&&!/favicon.ico/.test(x.url()))r.http.push([x.status(),x.url()]);});
  const shot=async name=>p.screenshot({path:path.join(dir,width+'-'+name+'.jpg'),type:'jpeg',quality:85});
  const read=()=>p.evaluate(async()=>{const db=(await indexedDB.databases()).filter(x=>x.name.startsWith('wandao.player.cdv.test.v1.session.')&&!x.name.endsWith('00000000-0000-4000-8000-000000000001'));if(db.length!==1)return null;const {peekPlayerRepository}=await import(new URL('./src/player-state/repository.mjs',new URL('../../',location.href)));return (await peekPlayerRepository(db[0].name))?.state;});
  const wait=async(fn,name,ms=90000)=>{const start=Date.now();while(Date.now()-start<ms){try{if(await fn())return}catch{}await p.waitForTimeout(175)}throw Error(name+' '+(await p.locator('body').innerText()).slice(0,1000));};
  try{
   await p.goto(base+'#role?scenario=workshop',{waitUntil:'domcontentloaded'});
   await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:120000});
   
   if(true){
    await p.locator('[data-test-tools]').click();
    await p.getByLabel('工坊試玩配置').selectOption('advanced');
    await p.locator('[data-test-apply]').click();
    await wait(async()=> (await read())?.skills?.['20N']===4,'advanced start');
    await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:120000});
   }
   let s=await read();assert.equal(Object.keys(s.gear.inventory).length,0);assert.equal(s.skills['20N'],true?4:1);
   await p.locator('[data-exploration-action=equipment-workshop]').click();
   const pane=p.locator('.imm-dialog[data-panel=equipment-workshop]'),act=k=>pane.locator('[data-eq-action="'+k+'"]'),button=name=>pane.getByRole('button',{name,exact:true});
   if(true)await pane.locator('[data-eq-key=craft-tier]').selectOption('4');
   const before=await read();await act('craft').click();
   if(true){await wait(async()=> (await read())?.gear.pending?.kind==='craft','dual craft');await shot('dual-craft');const pending=(await read()).gear.pending,selected=pending.candidates[1].id;await button('取得裝備 2').click();await wait(async()=>!!(await read())?.gear.inventory[selected],'selection');s=await read();assert(!s.gear.inventory[pending.candidates[0].id]);assert(s.gear.inventory[selected].newUnread);r.checks.push('dual craft exact selected ID; unselected absent');}
   else await wait(async()=>Object.keys((await read())?.gear.inventory??{}).length===1,'single craft');
   const after=await read(),id=Object.keys(after.gear.inventory)[0];assert(after.gear.inventory[id].newUnread);assert.equal(after.gear.equipped.weapon,null);assert(after.resources.岩芯鋼<before.resources.岩芯鋼);await button('立即穿戴').waitFor();await shot('craft-result');r.checks.push('actual result with new unread and no automatic equip');
   await button('立即穿戴').click();await wait(async()=> (await read())?.gear.equipped.weapon===id,'wear exact ID');
   await button('洗煉此裝備').click();await act('wash').click();await wait(async()=> (await read())?.gear.pending?.kind==='wash','wash choice');
   await shot('wash-comparison');fs.writeFileSync(path.join(dir,'wash-state.json'),JSON.stringify({gear:(await read()).gear},null,2));assert.equal((await read()).gear.pending.candidates.length,true?3:2);
   await button('保留原裝備').click();await wait(async()=> !(await read())?.gear.pending,'wash settled');
   assert((await read()).gear.inventory[id].newUnread);r.checks.push('immediate equip/wash exact ID; original kept, unread preserved');
   await pane.locator('[data-eq-mode=inventory]').click();const card=pane.locator('[data-equipment-id="'+id+'"]');await card.locator(':scope>summary').waitFor();assert.match(await card.locator(':scope>summary').innerText(),/New/);await shot('new-label');await card.locator(':scope>summary').click();await wait(async()=> (await read())?.gear.inventory[id].newUnread===false,'view read');assert(!/New/.test(await card.locator(':scope>summary').innerText()));await shot('equipment-view');

   await pane.locator('[data-eq-mode=craft]').click();
   await pane.locator('[data-eq-key=craft-tier]').selectOption('1');
   await act('craft').click();await wait(async()=> (await read())?.gear.pending?.kind==='craft','comparison pending');
   const gs=(await read()).gear;fs.writeFileSync(path.join(dir,'craft-state.json'),JSON.stringify({gear:gs},null,2));
   const geometry=async()=>{
      return p.evaluate(()=>{
       const table=document.querySelector('.eq-compare-table'),h=table.querySelector('thead').getBoundingClientRect(),
         a=table.querySelector('tfoot').getBoundingClientRect(), rows=[...table.querySelectorAll('tbody tr:not([hidden])')].map(x=>({kind:x.className,y:x.getBoundingClientRect().top,h:x.getBoundingClientRect().height})),
         clip=[];let cur=table;while(cur){if(/auto|scroll/.test(getComputedStyle(cur).overflowY))clip.push({name:cur.className,top:cur.getBoundingClientRect().top,bottom:cur.getBoundingClientRect().bottom,height:cur.clientHeight,scrollHeight:cur.scrollHeight,scrollTop:cur.scrollTop});cur=cur.parentElement;}
       const bottom=Math.min(innerHeight,...clip.map(x=>x.bottom)),top=Math.max(0,...clip.map(x=>x.top));
       return {size:[innerWidth,innerHeight],table:{top:h.y,total:table.getBoundingClientRect().height,head:h.height,foot:a.height,footBottom:a.bottom},clip,top,bottom,visibleRows:rows.filter(x=>x.y>=top&&x.y+x.h<=bottom).length,rows:rows.length,actionsVisible:a.bottom<=bottom&&a.y>=top,horizontalOverflow:document.documentElement.scrollWidth>innerWidth};
      });
   };
   r.baseline=[];
   for(const [w,h] of [[1280,900],[1440,900],[390,844],[320,720],[844,390],[1024,360]]){
      await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200);
      await pane.locator('.eq-compare-table').evaluate(e=>{const a=[];while(e){e.scrollTop=0;e=e.parentElement}});
      r.baseline.push(await geometry());await p.screenshot({path:path.join(dir,'baseline-'+w+'x'+h+'.jpg'),type:'jpeg',quality:82});
   }
   await button('取得裝備 1').click();await wait(async()=> !(await read())?.gear.pending,'craft selected');
   assert(!await p.evaluate(async()=> (await indexedDB.databases()).some(x=>x.name==='wandao.player.formal.v1')));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);r.checks.push('New clears only on inventory open; isolation and no horizontal overflow');
   assert.deepEqual(r.errors,[]);assert.deepEqual(r.http.filter(x=>!String(x[1]).includes('release-info.json')),[]);r.ok=true;
  }catch(error){r.failure=error.stack;await shot('failure').catch(()=>{});throw error}finally{await ctx.close();fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(report,null,2));}
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
