// Permanent targeted regression: a genuine quick inventory activation clears
// the New flags of the selected pieces, not unopened gear. Ordinary test
// commands create the equipment; a retained isolated fixture tests reload.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.EQUIPMENT_READ_EVIDENCE||'/tmp/equipment-ux-read';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));try{if(!f.startsWith(root+'/')||!fs.statSync(f).isFile())throw Error();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[];
p.on('pageerror',e=>errors.push(e.message));const state=()=>p.evaluate(()=>cdEquip.state()),ready=()=>p.waitForFunction(()=>window.cdEquip?.stats()?.ready);
const pane=p.locator('.imm-dialog[data-panel=equipment-workshop] .imm-dialog-body > :not([hidden]) .equipment-ui');
const act=k=>pane.locator('[data-eq-action="'+k+'"]');
const mode=k=>pane.locator('[data-eq-mode="'+k+'"]');
const openWorkshop=async()=>{await p.locator('[data-imm-shortcut=role]').click();await p.locator('[data-role-tab=gear]').click();await p.getByRole('button',{name:'前往工坊',exact:true}).click();await pane.locator('.eq-tabs').waitFor();};
const report={steps:[],errors};try{
 await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/cd-equipment-fixture.html?variant=single',{waitUntil:'domcontentloaded'});await ready();await openWorkshop();
 const ids=[];
 for(let i=0;i<3;i++){
  await act('craft').click();const result=pane.locator('[data-eq-result]');await result.waitFor();const id=await result.getAttribute('data-eq-result');ids.push(id);assert((await state()).gear.inventory[id]?.newUnread);
  await act('continue-craft').click();
 }
 assert.equal(new Set(ids).size,3);
 await mode('inventory').click();assert.equal(await pane.locator('[data-eq-new]').count(),3);assert.equal(await pane.locator('details[data-equipment-id][open]').count(),0);
 // Dispatch two legitimate summary activation events in the same browser
 // turn. This is a read-only UI event stress case, not a state injection.
 await pane.evaluate((e,ids)=>{for(const id of ids)e.querySelector('[data-equipment-id="'+id+'"]>summary').click();},ids.slice(0,2));
 await p.waitForFunction(ids=>ids.slice(0,2).every(id=>cdEquip.state().gear.inventory[id].newUnread===false),ids);
 assert((await state()).gear.inventory[ids[2]].newUnread);assert.equal(await pane.locator('[data-eq-new]').count(),1);
 await p.screenshot({path:out+'/rapid-read.png'});
 report.steps.push('same-turn two actual summary activations mark only those two UUIDs');
 await mode('craft').click();await mode('inventory').click();assert.equal(await pane.locator('[data-eq-new]').count(),1);assert((await state()).gear.inventory[ids[2]].newUnread);
 await p.locator('.imm-dialog-head button').click();await p.reload({waitUntil:'domcontentloaded'});await ready();
 const s=await state();assert.deepEqual(ids.map(id=>s.gear.inventory[id].newUnread),[false,false,true]);assert.deepEqual(errors,[]);report.steps.push('tab switch and actual isolated reload preserve independent read flags');report.ok=true;
}finally{fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await ctx.close();await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
