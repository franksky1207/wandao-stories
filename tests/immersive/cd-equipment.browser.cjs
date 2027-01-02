// Real C2 workshop and equipment panel under an isolated pre-earned fixture.
// Browser click operations only; no injected roll/ownership/settlement results.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.CD_EQUIP_EVIDENCE||'/tmp/cd-equipment-ui';fs.mkdirSync(dir,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();try{if(!fs.statSync(f).isFile())throw Error();res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const sizes=process.env.CD_EQUIP_VIEW?JSON.parse(process.env.CD_EQUIP_VIEW):[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]];
const report=[];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
try{for(const [w,h] of sizes){
 const variant=process.env.CD_EQUIP_VARIANT??'advanced',ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<900,hasTouch:w<900}),p=await ctx.newPage(),errors=[],httpErrors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpErrors.push([r.status(),r.url()])});
 const results={variant,size:[w,h],cases:[],errors,httpErrors};report.push(results);const save=()=>fs.writeFileSync(dir+'/results-'+variant+'.json',JSON.stringify(report,null,2));
 const shot=async label=>{const m=await p.evaluate(()=>{const frame=document.querySelector('.immersive-frame'),dialog=document.querySelector('.imm-dialog:not([hidden])'),body=document.querySelector('.imm-dialog-body'),visible=[...document.querySelectorAll('.equipment-ui button,.equipment-ui select,.equipment-ui .eq-card,.equipment-ui .eq-affix')].filter(e=>e.getClientRects().length&&e.closest('[hidden]')===null&&e.offsetWidth>0);return {viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],frame:frame&&[frame.clientWidth,frame.clientHeight],dialog:dialog&&[dialog.clientWidth,dialog.clientHeight],body:body&&[body.clientWidth,body.scrollWidth],overflows:visible.filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.textContent.slice(0,80),e.clientWidth,e.scrollWidth])}});assert.deepEqual(m.doc,[w,h]);assert(m.body[1]<=m.body[0]+1,JSON.stringify(m));assert.equal(m.overflows.length,0,JSON.stringify(m));results.cases.push({label,metrics:m});await p.screenshot({path:dir+'/'+variant+'-'+w+'x'+h+'-'+label+'.png'});save();};
 const state=()=>p.evaluate(()=>cdEquip.state()),wait=fn=>p.waitForFunction(fn,undefined,{timeout:45000}),
 dialog=p.locator('.imm-dialog'),pane=()=>p.locator('.imm-dialog-body > :not([hidden]) .equipment-ui'),roleTab=p.locator('[data-role-tab=gear]'),select=(key,v)=>pane().locator('[data-eq-key="'+key+'"]').selectOption(String(v)),act=name=>pane().locator('[data-eq-action="'+name+'"]');
 const close=()=>p.locator('.imm-dialog-head button').click(),returnWorkshop=async()=>{await p.locator('[data-exploration-action=equipment-workshop]').click();await dialog.locator('.eq-tabs').waitFor()};
 const initial=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/tests/immersive/cd-equipment-fixture.html?variant='+variant,{waitUntil:'domcontentloaded'});await wait(()=>window.cdEquip?.stats()?.ready===true)};
 const assertGuard=async()=>{assert(await p.locator('.imm-dialog-head button').isDisabled());await p.keyboard.press('Escape');assert.equal(await dialog.getAttribute('data-panel'),'equipment-workshop');assert((await state()).gear.pending);};
 const expectPending=kind=>p.waitForFunction(k=>cdEquip.state().gear.pending?.kind===k,kind,{timeout:30000});
 const assertCost=(before,after,cost)=>{
  for(const [k,amount] of Object.entries(cost)){
   const t=after.time.wallMs-before.time.wallMs,rate=before.production.rates[k],q=k==='gold'?1:4;
   // Use exact numerator ledger to allow real background production between clicks.
   const gain=(rate*q*t+before.production.remainder[k]-after.production.remainder[k])/3600000/q;
   assert(Math.abs((before.resources[k]+gain-amount)-after.resources[k])<1e-5,JSON.stringify({k,amount,gain,before:before.resources[k],after:after.resources[k],t}));
  }
 };
 try{await initial();await p.locator('[data-imm-shortcut=role]').click();await roleTab.click();await shot('role-empty');
 await pane().getByRole('button',{name:'前往工坊',exact:true}).click();
 await p.locator('.imm-dialog[data-panel=equipment-workshop] .eq-tabs').waitFor({timeout:45000});
 assert.equal((await state()).location.sceneId,'city-hall-workshop');await shot('craft-quote');
 if(['empty','low-materials'].includes(variant)){assert(await act('craft').isDisabled());assert.match(await pane().locator('.eq-reason').textContent(),variant==='empty'?/尚未習得/:/材料不足/);assert.match(await pane().locator('.eq-materials').textContent(),/不足/);await close();await p.evaluate(()=>cdEquip.cleanup());save();continue;}
 if(variant==='single'){
  const before=await state();await act('craft').click();await wait(()=>Object.keys(cdEquip.state().gear.inventory).length===1);const after=await state();assert.equal(after.gear.pending,null);assertCost(before,after,{岩芯鋼:400,韌藤絲:400,隕晶砂:400});results.cases.push({label:'single craft committed directly',gear:after.gear});await shot('direct-craft');
  await pane().locator('[data-eq-mode=wash]').click();await act('wash').click();await expectPending('wash');await assertGuard();assert.equal((await state()).gear.pending.candidates.length,2);await shot('two-wash');await pane().locator('[data-candidate-index="0"]').click();await wait(()=>cdEquip.state().gear.pending===null);await close();await p.evaluate(()=>cdEquip.cleanup());save();continue;
 }
 if(variant==='max'){
  await select('craft-tier',4);assert(await act('craft').isEnabled());let before=await state();await act('craft').click();await expectPending('craft');let paid=await state();assert(paid.gear.pending.candidates.every(g=>g.tier===4&&g.lines.length===5));assertCost(before,paid,paid.gear.pending.cost);await assertGuard();await shot('iv-five-affixes');
  const weapon=paid.gear.pending.candidates[0];await pane().locator('[data-candidate-index="0"]').click();await wait(()=>cdEquip.state().gear.pending===null);
  await pane().locator('[data-eq-mode=wash]').click();const locks=pane().locator('[data-wash-lock]');for(let i=0;i<5;i++)await locks.nth(i).check();assert(await act('wash').isDisabled());await locks.nth(4).uncheck();await shot('iv-four-locks');
  before=await state();await act('wash').click();await expectPending('wash');paid=await state();assert.deepEqual(paid.gear.pending.cost,{定相砂:120,映靈露:160});assertCost(before,paid,paid.gear.pending.cost);assert(paid.gear.pending.candidates.every(g=>g.lines.slice(0,4).every((l,i)=>l.value===before.gear.inventory[weapon.id].lines[i].value)));await shot('iv-three-candidates');await pane().locator('[data-candidate-index="1"]').click();await wait(()=>cdEquip.state().gear.pending===null);
  await pane().locator('[data-eq-mode=craft]').click();await select('craft-tier',1);await select('craft-kind','armor');await act('craft').click();await wait(()=>Object.keys(cdEquip.state().gear.inventory).length===2);
  await pane().locator('[data-eq-mode=craft]').click();await select('craft-kind','accessory');await select('craft-base','qty');await act('craft').click();await wait(()=>Object.keys(cdEquip.state().gear.inventory).length===3);
  await pane().locator('[data-eq-mode=inventory]').click();for(const item of Object.values((await state()).gear.inventory)){const c=pane().locator('[data-equipment-id="'+item.id+'"]');await c.locator('summary').first().click();await c.locator('[data-eq-action=equip]').click();await p.waitForFunction(([k,id])=>cdEquip.state().gear.equipped[k]===id,[item.kind,item.id])}
  await shot('all-three-slots');const end=await state();assert(Object.values(end.gear.equipped).every(Boolean));assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);results.final=end;await close();await p.evaluate(()=>cdEquip.cleanup());save();continue;
 }
 // Show true unavailable tier and insufficient learned skills without
 // creating invented lock or currency; then choose a legal configuration.
 await select('craft-tier',4);assert(await act('craft').isDisabled());assert.match(await pane().locator('.eq-reason').textContent(),/尚未習得/);
 await select('craft-tier',1);await select('craft-kind','armor');assert(await act('craft').isDisabled());await select('craft-kind','weapon');
 let before=await state();const craftRect=await act('craft').boundingBox();await p.mouse.dblclick(craftRect.x+craftRect.width/2,craftRect.y+craftRect.height/2);await expectPending('craft');await assertGuard();let paid=await state();assert.equal(paid.gear.pending.candidates.length,2);assert.equal(Object.keys(paid.gear.inventory).length,0);assertCost(before,paid,paid.gear.pending.cost);await shot('craft-two-candidates');
 const selected=paid.gear.pending.candidates[1];await pane().locator('[data-candidate-index="1"]').click();await wait(()=>cdEquip.state().gear.pending===null);let after=await state();assert.deepEqual(after.gear.inventory[selected.id],selected);assert.equal(Object.keys(after.gear.inventory).length,1);
 results.cases.push({label:'craft selected second',cost:paid.gear.pending.cost,id:selected.id});await pane().locator('[data-eq-mode=inventory]').click();let card=pane().locator('[data-equipment-id="'+selected.id+'"]');await card.locator('summary').first().click();await card.locator('[data-eq-action=equip]').click();await wait(()=>cdEquip.state().gear.equipped.weapon!==null);assert.equal((await state()).gear.equipped.weapon,selected.id);assert(await card.locator('[data-eq-action=single-salvage]').isDisabled());
 await card.locator('[data-eq-action=collection-lock]').click();await p.waitForFunction(id=>cdEquip.state().gear.inventory[id].locked,selected.id);assert(await act('batch-salvage').isDisabled());await shot('inventory-equipped-locked');
 // Verify distinct wash locks and original/A/B alternatives.
 await pane().locator('[data-eq-mode=wash]').click();
 const locks=pane().locator('[data-wash-lock]');await locks.nth(0).check();await locks.nth(1).check();assert(await act('wash').isDisabled());assert.match(await pane().locator('.eq-reason').textContent(),/全部鎖定/);await locks.nth(1).uncheck();
 await shot('wash-one-lock');
 before=await state();await act('wash').click();await expectPending('wash');await assertGuard();paid=await state();assert.equal(paid.gear.pending.candidates.length,3);assert.deepEqual(paid.gear.pending.candidates[0],before.gear.inventory[selected.id]);assert.equal(paid.gear.pending.cost.定相砂,15);assert.equal(paid.gear.pending.cost.映靈露,20);assertCost(before,paid,paid.gear.pending.cost);
 assert(paid.gear.pending.candidates.every(i=>i.lines[0].value===before.gear.inventory[selected.id].lines[0].value));await shot('wash-three-candidates');
 const changed=paid.gear.pending.candidates[2];await pane().locator('[data-candidate-index="2"]').click();await wait(()=>cdEquip.state().gear.pending===null);after=await state();assert.deepEqual(after.gear.inventory[selected.id],changed);assert.equal(after.gear.equipped.weapon,selected.id);
 results.cases.push({label:'wash selected B, collection lock independent',cost:paid.gear.pending.cost,id:selected.id});
 // Interrupted paid wash keeps original. Reload must not show previous
 // choice screen; material cost remains reflected and no re-roll.
 before=await state();await act('wash').click();await expectPending('wash');paid=await state();assert.equal(paid.gear.pending.cost.定相砂,3.75);assert.equal(paid.gear.pending.cost.映靈露,5);assertCost(before,paid,paid.gear.pending.cost);
 await p.reload({waitUntil:'domcontentloaded'});await wait(()=>window.cdEquip?.stats()?.ready===true);after=await state();assert.equal(after.gear.pending,null);assert.deepEqual(after.gear.inventory[selected.id],before.gear.inventory[selected.id]);assertCost(before,after,paid.gear.pending.cost);await returnWorkshop();await shot('wash-interrupted-no-candidates');
 results.cases.push({label:'interrupted wash kept original',cost:paid.gear.pending.cost});
 // Interrupted paid craft gives first candidate only.
 before=await state();await act('craft').click();await expectPending('craft');paid=await state();const first=paid.gear.pending.candidates[0];await p.reload({waitUntil:'domcontentloaded'});await wait(()=>window.cdEquip?.stats()?.ready===true);after=await state();assert.equal(after.gear.pending,null);assert.deepEqual(after.gear.inventory[first.id],first);assert.equal(Object.keys(after.gear.inventory).length,2);assertCost(before,after,paid.gear.pending.cost);await returnWorkshop();results.cases.push({label:'interrupted craft granted first',id:first.id,cost:paid.gear.pending.cost});
 // Add a third owned item and check filtered batch disassembly never consumes
 // equipped or collection locked items. Both legitimate unequipped items go.
 await act('craft').click();await expectPending('craft');await pane().locator('[data-candidate-index="0"]').click();await wait(()=>cdEquip.state().gear.pending===null);
 await pane().locator('[data-eq-mode=inventory]').click();const compared=pane().locator('[data-equipment-id="'+first.id+'"]');await compared.locator('summary').first().click();await compared.locator('[data-eq-comparison]').waitFor();assert.equal(await compared.locator('[data-eq-compare-column]').count(),2);assert.match(await compared.locator('[data-eq-comparison]').textContent(),/目前穿戴/);assert.equal(await compared.locator('.eq-compare-toggle').count(),0);await shot('inventory-comparison');await select('filter-type','armor');assert(await act('batch-salvage').isDisabled());await select('filter-type','weapon');await act('batch-salvage').click();assert.match(await pane().locator('[data-salvage-confirm]').textContent(),/2 件/);await shot('batch-disassembly-confirm');
 if(process.env.CD_EQUIP_STALE==='1'){
  const beforeRevision=(await state()).gear.inventory[first.id].revision;
  await pane().locator('[data-eq-mode=wash]').click();await select('wash-item',first.id);await act('wash').click();await expectPending('wash');await pane().locator('[data-candidate-index="1"]').click();await wait(()=>cdEquip.state().gear.pending===null);assert.equal((await state()).gear.inventory[first.id].revision,beforeRevision+1);
  await pane().locator('[data-eq-mode=inventory]').click();assert(await act('confirm-salvage').isDisabled());assert.match(await pane().locator('[data-salvage-confirm]').textContent(),/重新確認/);await shot('batch-stale-rejected');
  await pane().getByRole('button',{name:'取消',exact:true}).click();await act('batch-salvage').click();assert(await act('confirm-salvage').isEnabled());results.cases.push({label:'stale salvage revision rejected and new confirmation available'});
 }
 before=await state();await act('confirm-salvage').click();await wait(()=>Object.keys(cdEquip.state().gear.inventory).length===1);after=await state();assert.deepEqual(Object.keys(after.gear.inventory),[selected.id]);assert(after.gear.inventory[selected.id].locked);assert.equal(after.gear.equipped.weapon,selected.id);assertCost(before,after,{岩芯鋼:-320,韌藤絲:-320,隕晶砂:-320});await shot('batch-disassembly-result');
 // Single salvage guard after unlock and unequip; role page shares inventory.
 card=pane().locator('[data-equipment-id="'+selected.id+'"]');if(!await card.locator('[data-eq-action=collection-lock]').isVisible())await card.locator('summary').first().click();
 await card.locator('[data-eq-action=collection-lock]').click();await p.waitForFunction(id=>!cdEquip.state().gear.inventory[id].locked,selected.id);
 assert(await card.locator('[data-eq-action=single-salvage]').isDisabled());await card.locator('[data-eq-action=equip]').click();await wait(()=>cdEquip.state().gear.equipped.weapon===null);
 await card.locator('[data-eq-action=single-salvage]').click();await pane().getByRole('button',{name:'取消',exact:true}).click();assert.equal(Object.keys((await state()).gear.inventory).length,1);
 await close();await p.keyboard.press('Escape'); // scene return may require real return control
 if((await state()).location.sceneId)await p.locator('[data-exploration-return]').click();
 await wait(()=>cdEquip.state().location.sceneId===null);await p.locator('[data-imm-shortcut=role]').click();await roleTab.click();card=pane().locator('[data-equipment-id="'+selected.id+'"]');await card.locator('summary').first().click();await card.locator('[data-eq-action=equip]').click();await p.waitForFunction(id=>cdEquip.state().gear.equipped.weapon===id,selected.id);await shot('role-owned-equipped');
 await card.locator('[data-eq-action=equip]').click();await wait(()=>cdEquip.state().gear.equipped.weapon===null);await pane().getByRole('button',{name:'前往工坊',exact:true}).click();await dialog.locator('.eq-tabs').waitFor({timeout:45000});await pane().locator('[data-eq-mode=inventory]').click();card=pane().locator('[data-equipment-id="'+selected.id+'"]');await card.locator('summary').first().click();await card.locator('[data-eq-action=single-salvage]').click();before=await state();await act('confirm-salvage').click();await wait(()=>Object.keys(cdEquip.state().gear.inventory).length===0);after=await state();assertCost(before,after,{岩芯鋼:-160,韌藤絲:-160,隕晶砂:-160});await shot('single-disassembly-result');
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);results.final=await state();await p.evaluate(()=>cdEquip.cleanup());save();
 }catch(e){await p.screenshot({path:dir+'/'+variant+'-'+w+'x'+h+'-error.png'}).catch(()=>{});results.failure=String(e);save();throw e}
 finally{await ctx.close();}
 console.log(variant,w,h,results.cases.length,'checks');
}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
