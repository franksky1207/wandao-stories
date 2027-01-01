const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.S12_A_EVIDENCE||'/tmp/s3-b-evidence';fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>{res.end()}).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const p=await browser.newPage({viewport:{width:Number(process.env.S12_A_WIDTH||1280),height:Number(process.env.S12_A_HEIGHT||900)}}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')console.error('console',m.text())});const state=()=>p.evaluate(()=>p2.state()?.state),stats=()=>p.evaluate(()=>p2.stats()),btn=n=>p.getByRole('button',{name:n,exact:true}),until=async(fn,msg,ms=50000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await p.waitForTimeout(100)}throw Error(msg+' '+JSON.stringify(await stats()))};
try{await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/p2-fixture.html',{waitUntil:'domcontentloaded'});await until(async()=> (await stats())?.ready,'map');const rows=()=>p.locator('.explore-action-list [data-action-id]').evaluateAll(es=>es.map(e=>e.dataset.actionId));
async function accept(academy,target,ability,id){
 await p.locator('[data-imm-shortcut=tasks]').click();await p.getByLabel('任務總覽學院').selectOption(academy);
 const route=p.locator('details[data-route-id="'+ability+'"]');if(!await route.evaluate(e=>e.open))await route.locator('summary').click();
 await p.locator('[data-target-id="'+target+'"]').getByRole('button',{name:'前往發布人物'}).click();
 await until(async()=> (await stats())?.location.mapId==='academy-'+academy,'cross '+academy);
 await until(async()=>p.locator('.explore-dialogue').isVisible(),'opening '+id);
 assert(!(await state()).tasks[id]);await btn('繼續').click();await until(async()=>!!(await state()).tasks[id],'accepted '+id);
}
const a='cdv-task-02D-1',m='cdv-task-01A-1',b='cdv-task-01D-1';
await accept('02','02D-1','02D',a);
await accept('01','01A-1','01A',m);
await accept('01','01D-1','01D',b);
assert.deepEqual((await state()).collections.actions.ordered.map(x=>x.id),[a,m,b]);
assert.deepEqual(await rows(),[b,a,m]);
const clue=p.locator('[data-action-id="'+a+'"]');await p.locator('.imm-track-toggle').click();await p.locator('.imm-track-expanded').waitFor();assert.match(await clue.innerText(),/調查聯絡員知道/);assert.doesNotMatch(await clue.innerText(),/p46|\(\d+,\d+\)/);assert.deepEqual(await rows(),[b,a,m]);await p.screenshot({path:dir+'/s3-multiple-actions.png'});await p.locator('.imm-dialog-head button').click();
const row=p.locator('[data-action-id="'+m+'"]');assert.equal(await row.locator('[data-action-key]').count(),2);
await row.locator('.explore-action-compact-multiple').click();await row.locator('[data-action-key]').filter({hasText:'核對數量'}).click();await until(async()=> (await stats())?.screen==='activity','Q entry');await btn('開始問答').waitFor();assert.equal((await state()).activity,null);await btn('開始問答').click();await until(async()=> (await state()).activity?.payload.taskPointId==='q','Q selected');
const bank=(await import(path.join(root,'src/interaction/quiz/batch1-quiz.mjs'))).getQuizTheme('01').bank;
for(let i=0;i<10;i++){const prompt=await p.locator('.exploration-quiz-prompt').innerText();const q=bank.find(q=>q.prompt===prompt);assert(q,prompt);await p.locator('.exploration-quiz-options button').filter({hasText:q.options[q.correctIndex]}).first().click();await btn(i===9?'查看結果':'下一題').click()}
await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,87);assert.equal((await state()).tasks[m].points.q.status,'completed');assert.equal((await state()).tasks[m].points.n.status,'available');
await p.screenshot({path:dir+'/s3-q-result.png'});await btn('前往：聽取調查緣由').click();
await until(async()=> (await state()).activity?.payload.taskPointId==='n','N immediately via Q result');for(let i=0;i<3;i++)await p.locator('.story-view-next').click({timeout:25000});
await p.getByRole('heading',{name:'完成！'}).waitFor();assert.equal((await state()).quotas.story.points,86);assert.equal((await state()).tasks[m].points.n.status,'completed');
await p.screenshot({path:dir+'/s3-n-result.png'});await btn('前往：領取觀測紀錄紙').click();await until(()=>p.locator('.explore-dialogue').isVisible(),'exact item');await btn('領取觀測紀錄紙').click();await until(async()=> (await state()).tasks[m].items['observation-sheet'].held===1,'item receipt');assert.deepEqual(await rows(),[m,a,b]);assert.equal((await state()).quotas.story.points,86);assert.equal(Object.keys((await state()).tasks).length,3);
const final=await state();assert.deepEqual(errs,[]);await p.screenshot({path:dir+'/s3-pickup.png'});fs.writeFileSync(path.join(dir,'s3-multi-action.json'),JSON.stringify({accepted:Object.keys(final.tasks),joinOrder:final.collections.actions.ordered,selected:final.collections.actions.selected,story:final.quotas.story.points,points:final.tasks[m].points,item:final.tasks[m].items['observation-sheet'],errors:errs},null,2));console.log('PASS 3 accepted action ordering + hidden clue + Q two-step confirmation + Q→N→pickup legal result routes',errs);
}catch(e){console.error(e);console.log('errors',errs);await p.screenshot({path:dir+'/s3-multi-failure.png'});process.exitCode=1}
finally{await browser.close();server.close()}
})()
