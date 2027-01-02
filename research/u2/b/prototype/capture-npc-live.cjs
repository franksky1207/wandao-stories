/* Actual legal progression browser flow; no injected state. */
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');const fs=require('fs'),path=require('path');const server=require('./serve.cjs')();const out=path.resolve(__dirname,'../evidence');
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});const rows=[];
try{for(const [w,h] of [[390,844],[844,390]]){ const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:true,isMobile:true}),p=await c.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));const r={viewport:[w,h],errors,steps:[]};rows.push(r);const shot=label=>p.screenshot({path:out+'/live-npc-'+w+'x'+h+'-'+label+'.jpg',type:'jpeg',quality:75});const stats=()=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats());const until=async(fn,msg,ms=40000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(120)}throw Error(msg)};
try{
 await p.goto(base+'/web/development-center/#role?scenario=progression',{waitUntil:'domcontentloaded'});await until(async()=>(await stats())?.ready,'ready');await p.getByLabel('任務總覽學院').selectOption('01');
 const rt=p.locator('details[data-route-id="01A"]');if(!await rt.evaluate(e=>e.open))await rt.locator(':scope>summary').click();
 await p.locator('[data-target-id="01A-1"]').getByRole('button',{name:'前往發布人物'}).click();
 await until(async()=>{const s=await stats();return s?.ready&&s.screen==='map'&&s.location.mapId==='academy-01'&&!s.frame?.transition},'navigate');
 // pause explicitly via manual input, prove continuation and arrival.
 await until(async()=>(await stats())?.map?.moving,'walk');
 const box=await p.locator('.city-canvas').boundingBox();await p.mouse.move(box.x+box.width*.5,box.y+box.height*.64);await p.mouse.down();await p.mouse.move(box.x+box.width*.55,box.y+box.height*.67,{steps:5});await p.mouse.up();
 const row=p.locator('[data-action-id="cdv-task-01A-1"]');await until(()=>row.isVisible(),'pending tracked row');r.steps.push({paused:await row.innerText(),state:(await stats()).pausedNavigation});await shot('paused');
 if(!await p.locator('.explore-dialogue').isVisible()){await row.locator('button').first().click();await until(()=>p.locator('.explore-dialogue').isVisible(),'resume npc')}
 const s=await stats();const person=await p.locator('.explore-dialogue h3').innerText(),dialog=await p.locator('.explore-dialogue').boundingBox();
 r.steps.push({person,dialogueBox:dialog,position:s.map.position,npcs:s.map.worldNpcs,camera:s.map.camera});await shot('arrival');
 await p.getByRole('button',{name:'繼續',exact:true}).click();const accepted=()=>p.evaluate(async()=>{const db=(await indexedDB.databases()).map(d=>d.name).find(n=>n.startsWith('wandao.player.cdv.test.v1.session.'));if(!db)return null;const {peekPlayerRepository}=await import('/src/player-state/repository.mjs');const s=(await peekPlayerRepository(db)).state;return {present:!!s.tasks['cdv-task-01A-1'],storyPoints:s.quotas.story.points}});await until(async()=>!(await stats())?.pending&&(await accepted())?.present,'accept persisted');r.steps.push({accepted:await accepted()});
 }catch(e){r.problem=String(e);await shot('debug').catch(()=>{})}finally{await c.close();console.log(w,h,r.problem||'OK')}
 }}finally{await b.close();server.close();fs.writeFileSync(out+'/actual-npc-browser.json',JSON.stringify(rows,null,2))}})().catch(e=>{console.error(e);server.close();process.exitCode=1})
