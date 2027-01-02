// Independent equipment UX review, actual test-center entry. This script uses
// only public test tools and ordinary player actions to obtain gear. IndexedDB
// is inspected read-only after committed transactions, never populated by the test.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.EQUIPMENT_UX_INDEPENDENT_EVIDENCE||'/tmp/equipment-ux-independent';
fs.mkdirSync(dir,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const ra=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(ra){const a=+ra[1],b=ra[2]?Math.min(+ra[2],n-1):n-1;if(a>b)return res.writeHead(416).end();res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);}}catch{res.writeHead(404).end()}});
const scope=process.env.EQUIPMENT_UX_REVIEW_SCOPE||'all';
const report={scope,checks:[],geometry:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(report,null,2));
const viewports=[[1280,900],[1440,900],[390,844],[320,720],[844,390],[1024,360]];
const meanQuality=(piece,catalog)=>piece.lines.reduce((sum,line)=>{const a=catalog.find(x=>x.id===line.id),tier=[1,1.5,2,2.5][piece.tier-1],mult=line.main&&line.id!=='hp'?2:1;return sum+line.value/(a.base*tier*mult)},0)/piece.lines.length;
const rawAffixes=piece=>{const raw={};for(const l of piece?.lines??[])raw[l.id]=(raw[l.id]??0)+l.value;return raw};
const diffAffixes=(a,b)=>{const x=rawAffixes(a),y=rawAffixes(b);return Object.fromEntries([...new Set([...Object.keys(x),...Object.keys(y)])].map(id=>[id,{before:x[id]??0,after:y[id]??0,delta:(y[id]??0)-(x[id]??0),added:!Object.hasOwn(x,id),removed:!Object.hasOwn(y,id)}]))};
const eq=(a,b,msg)=>assert.equal(a,b,msg);
const bound=(v,a,b,msg)=>assert(v>=a&&v<=b,msg+': '+v);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const endpoint='http://127.0.0.1:'+server.address().port+'/web/development-center/index.html#role?scenario=workshop';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 report.browser=browser.version();
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const p=await context.newPage();
 p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info\.json/.test(r.url()))report.http.push([r.status(),r.url()])});
 const names=()=>p.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));
 const db=async()=>{const ids=(await names()).filter(x=>x.startsWith('wandao.player.cdv.test.v1.session.')&&!x.endsWith('00000000-0000-4000-8000-000000000001'));return ids.length===1?ids[0]:null;};
 const state=async()=>{const ns=await db();return ns?p.evaluate(async n=>(await (await import('/src/player-state/repository.mjs')).peekPlayerRepository(n))?.state,ns):null;};
 const stats=()=>p.evaluate(()=>window.WandaoDevelopmentCenter?.getExtensionStats?.());
 const btn=name=>p.getByRole('button',{name,exact:true});
 const pane=p.locator('.imm-dialog[data-panel="equipment-workshop"]');
 const act=k=>pane.locator('[data-eq-action="'+k+'"]');
 const mode=k=>pane.locator('[data-eq-mode="'+k+'"]');
 const select=(k,v)=>pane.locator('[data-eq-key="'+k+'"]').selectOption(String(v));
 const wait=async(fn,msg,ms=45000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await delay(100)}throw Error(msg+' '+JSON.stringify(await stats())+' '+(await p.locator('body').innerText()).slice(0,1200))};
 const shot=async name=>{await p.screenshot({path:path.join(dir,name+'.png')});};
 const record=async(label,extra={})=>{const s=await state();report.checks.push({label,...extra,gear:s?.gear});save();console.log(label)};
 const openWorkshop=async()=>{await p.locator('[data-exploration-action=equipment-workshop]').click();await pane.waitFor({state:'visible'})};
 const close=async()=>{if(await pane.isVisible())await pane.locator('.imm-dialog-head').getByRole('button',{name:'關閉',exact:true}).click()};
 const owned=async()=>Object.values((await state()).gear.inventory);
 const get=id=>pane.locator('[data-equipment-id="'+id+'"]');
 const labelText=async loc=>(await loc.innerText()).replace(/\s+/g,' ').trim();
 const expectState=async(fn,msg)=>wait(async()=>{const s=await state();return !!s&&fn(s)},msg);
 let affixCatalog;
 // The UI uses a table of baseline/new values; actual selector/checking body
 // is deliberately independent from domain's own comparison projection.
 async function compareScreen(key,columnLabels,baseline,pieces,{six=false}={}){
  // Implementation-specific semantic locator declared below after UI finalized.
  const table=pane.locator('[data-eq-comparison]').first();
  await table.waitFor({state:'visible'});
  const text=await labelText(table);
  for(const title of columnLabels)assert(text.replace(/\s/g,'').includes(title.replace(/\s/g,'')),key+' missing '+title);
  const ids=pieces.flatMap(x=>x?x.lines.map(l=>l.id):[]);
  if(baseline)ids.push(...baseline.lines.map(l=>l.id));
  recordComparisonNumbers(key,baseline,pieces);
  await validateTable(key,table,baseline,pieces,columnLabels,ids,text);
  for(const [w,h] of six?viewports:[[390,844]]){
   await p.setViewportSize({width:w,height:h});
   await table.evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));await delay(120);
   const geometry=await table.evaluate(e=>{const r=e.getBoundingClientRect(),d=e.closest('.imm-dialog-body'),headers=[...e.querySelectorAll('[data-eq-compare-column]')].map(n=>{const r=n.getBoundingClientRect();return {label:n.innerText, x:r.x,w:r.width,font:getComputedStyle(n).fontSize}});return {w:innerWidth,h:innerHeight,x:r.x,width:r.width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,dialogScrollWidth:d?.scrollWidth,dialogClientWidth:d?.clientWidth,headers,cellOverflow:[...e.querySelectorAll('th,td')].filter(n=>n.getBoundingClientRect().width>0&&n.scrollWidth>n.clientWidth+1).map(n=>({label:n.innerText,width:n.clientWidth,scrollWidth:n.scrollWidth}))}});
   assert(geometry.scrollWidth<=geometry.clientWidth+1,key+' table overflows '+w);
   assert(geometry.dialogScrollWidth<=geometry.dialogClientWidth+1,key+' dialog overflows '+w);
   assert.deepEqual(geometry.cellOverflow,[],key+' comparison text clipped '+w);
   assert.equal(geometry.headers.length,columnLabels.length,key+' must show all columns '+w);
   for(let i=1;i<geometry.headers.length;i++)assert(geometry.headers[i].x>geometry.headers[i-1].x,key+' columns stack or overlap at '+w);
   for(const n of geometry.headers){bound(n.x,geometry.x-1,geometry.x+geometry.width-1,key+' header outside');assert(n.x+n.w<=geometry.x+geometry.width+1,key+' header right clipped');assert(parseFloat(n.font)>=10,key+' text excessively reduced');}
   const controls=table.locator('[data-candidate-index]');if(await controls.count()){
    await controls.first().evaluate(e=>e.scrollIntoView({block:'end',inline:'nearest'}));await delay(80);
    const actionGeometry=await controls.evaluateAll(xs=>xs.map(n=>{const r=n.getBoundingClientRect(),parent=n.closest('.imm-dialog-body').getBoundingClientRect();return {text:n.innerText,top:r.y,bottom:r.bottom,width:r.width,height:r.height,parentTop:parent.y,parentBottom:parent.bottom}}));
    for(const a of actionGeometry){assert(a.top>=a.parentTop-1&&a.bottom<=a.parentBottom+1,key+' all choices reachable via vertical scrolling '+w);assert(a.width>=44&&a.height>=38,key+' choice touch target '+w);}
    geometry.actions=actionGeometry;
    if(six&&(w===320||h===360))await shot(key+'-actions-'+w+'x'+h);
    await table.evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));await delay(60);
   }
   report.geometry.push({key,columns:columnLabels,...geometry});await shot(key+'-'+w+'x'+h);
  }
  await p.setViewportSize({width:390,height:844});
 }
 function recordComparisonNumbers(key,baseline,pieces){const values=pieces.map(x=>x&&{id:x.id,tier:x.tier,quality:meanQuality(x,affixCatalog),actual:rawAffixes(x),delta:diffAffixes(baseline,x)});report.checks.push({label:key,reference:baseline?.id??null,values});save()}
 function visibleNumber(text){const m=text.replace(/,/g,'').match(/[−+\-]?\d+(?:\.\d+)?/);return m?Number(m[0].replace('−','-')):null}
 function compareNumeric(text,value,factor,msg){if(text.includes('<0.001')){assert(Math.abs(value*factor)<0.0005+1e-10,msg+' small delta '+text);return;}const n=visibleNumber(text);assert(n!==null,msg+' missing numeric: '+text);const decimal=text.match(/\d+\.(\d+)/)?.[1]?.length??0;const tolerance=0.500001*10**(-decimal);assert(Math.abs(n-value*factor)<=tolerance,msg+' '+text+' expected '+value*factor);}
 async function validateTable(key,table,baseline,pieces,labels,ids,text){
  const columns=baseline?[baseline,...pieces]:pieces;
  const heads=table.locator('[data-eq-compare-column]');
  eq(await heads.count(),columns.length,key+' header count excludes blank absent equipment');
  for(let i=0;i<columns.length;i++){
   const header=heads.nth(i),quality=header.locator('[data-eq-overall-quality]');
   const expected=meanQuality(columns[i],affixCatalog)*100;
   // Explicit quality values must be visible; compare the rounded number.
   const qtext=await labelText(quality.first());compareNumeric(qtext,expected,1,key+' overall quality '+i);
  }
  const rowIds=await table.locator('[data-eq-compare-affix]').evaluateAll(xs=>xs.map(x=>x.dataset.eqCompareAffix));
  const expectedIds=[...new Set(ids)];
  assert.deepEqual([...new Set(rowIds)].sort(),expectedIds.sort(),key+' exact union by affix not raw line ID');
  eq(rowIds.length,expectedIds.length,key+' row labels must not duplicate main+sub');
  for(const id of expectedIds){
   const row=table.locator('[data-eq-compare-affix="'+id+'"]'),values=row.locator('[data-eq-compare-value]');
   eq(await values.count(),columns.length,key+' affix row '+id+' has all columns');
   for(let i=0;i<columns.length;i++){
    const cell=values.nth(i),val=rawAffixes(columns[i])[id]??0,factor=['hp','qty'].includes(id)?1:100;
    let raw=await cell.getAttribute('data-eq-raw-value');if(raw===null&&await cell.locator('[data-eq-raw-value]').count())raw=await cell.locator('[data-eq-raw-value]').first().getAttribute('data-eq-raw-value');if(raw!==null)assert(Math.abs(Number(raw)-val)<1e-10,key+' raw '+id+' '+i);
    const primary=cell.locator('[data-eq-raw-value]');const shown=await labelText(await primary.count()?primary.first():cell);
    if(val>0)compareNumeric(shown,val,factor,key+' visible total '+id+' '+i);
    const ownLines=columns[i].lines.filter(l=>l.id===id);
    if(ownLines.length>1){const rawLines=await cell.locator('[data-eq-raw-line-value]').evaluateAll(xs=>xs.map(x=>({value:Number(x.dataset.eqRawLineValue),slot:x.dataset.eqRawLine})));assert.deepEqual(rawLines,ownLines.map(l=>({value:l.value,slot:l.main?'main':'sub'})),key+' duplicate main/sub summed yet raw retained '+id+' '+i);}
    if((baseline&&i>0)||!baseline){
     const d=diffAffixes(baseline,columns[i])[id]??{before:0,after:0,delta:0,added:false,removed:false};
     const kind=d.before===0&&d.after>0?'new':d.before>0&&d.after===0?'lost':d.delta>1e-10?'up':d.delta< -1e-10?'down':'same';
     const delta=cell.locator('[data-eq-delta]');
     if(kind!=='same'||await delta.count()){
      eq(await delta.getAttribute('data-eq-delta'),kind,key+' affix delta kind '+id+' '+i);
      const actualDelta=await delta.getAttribute('data-delta-value');if(actualDelta!==null)assert(Math.abs(Number(actualDelta)-d.delta)<1e-10,key+' delta value '+id+' '+i);
      const t=await labelText(delta);
      if(!['same'].includes(kind)){
       assert(t.includes('百分點')||['hp','qty'].includes(id)||/新增|消失/.test(t),key+' percentage change must distinguish percentage points '+id+' '+t);
       // New/lost may show a text status alone beside the correctly shown total.
       if(/\d/.test(t))compareNumeric(t,d.delta,factor,key+' actual visible increase/decrease '+id+' '+i);
      }
     }
    }
   }
  }
  const s=await state(); const effectiveFor=(item,id)=>{
   const raw=Object.entries(s.gear.equipped).reduce((sum,[slot,equipId])=>sum+(rawAffixes(slot===item.kind?item:s.gear.inventory[equipId])[id]??0),0);
   const base=id==='crit'?.05:id==='critd'?1.5:0;
   return Math.min(raw+base,affixCatalog.find(a=>a.id===id).cap);
  };
  const capIds=expectedIds.filter(id=>affixCatalog.find(a=>a.id===id).cap!=null);
  const actualCaps=await table.locator('[data-eq-compare-cap]').evaluateAll(xs=>xs.map(x=>x.dataset.eqCompareCap));
  assert.deepEqual(actualCaps.sort(),capIds.sort(),key+' entire-body caps shown when relevant');
  for(const id of capIds){
   const row=table.locator('[data-eq-compare-cap="'+id+'"]');
   const cap=affixCatalog.find(a=>a.id===id).cap;const texts=await labelText(row.locator('th'));assert(texts.includes('上限'),key+' displayed cap heading '+id);assert(texts.includes(String(Number((cap*100).toFixed(6)))),key+' actual cap '+id);
   const cols=row.locator('[data-eq-compare-value]');eq(await cols.count(),columns.length,key+' effective columns '+id);
   for(let i=0;i<columns.length;i++){
    const piece=columns[i],value=effectiveFor(piece,id),raw=cols.nth(i).locator('[data-eq-effective-value]');
    assert(Math.abs(Number(await raw.getAttribute('data-eq-effective-value'))-value)<1e-10,key+' whole body effective '+id+' '+i);
    compareNumeric(await labelText(raw),value,100,key+' shown effective '+id+' '+i);
   }
  }
 }
 const startCraft=async ({tier,main,kind='weapon'})=>{
  if(await pane.locator('[data-eq-result]').count())await act('continue-craft').click();else if(await mode('craft').isVisible())await mode('craft').click();
  await select('craft-kind',kind);await select('craft-tier',tier);await select('craft-base',main);
  await act('craft').click();
 };
 const result=()=>pane.locator('[data-eq-result]');
 const waitResult=async()=>{await result().waitFor({state:'visible'});await delay(180)};
 const pick=async index=>{await pane.locator('[data-candidate-index="'+index+'"]').click();await expectState(s=>!s.gear.pending,'settled actual chosen result');};
 const assertAcquired=async (selected,other,oldCount)=>{
  const s=await state();
  assert(s.gear.inventory[selected.id], 'selected actual UUID not owned');assert(!s.gear.inventory[other.id],'discarded candidate accidentally owned');
  eq(Object.keys(s.gear.inventory).length,oldCount+1,'craft grants exactly one actual UUID');assert(s.gear.inventory[selected.id].newUnread,'new actual acquisition marked new');
 };
 const pending=async kind=>{await expectState(s=>s.gear.pending?.kind===kind,'paid '+kind+' choice');return (await state()).gear.pending;};
 const checkNoInternal=async ()=>{const t=await labelText(pane);assert(!/合法詞綴池|候選\s*[AB]|候選\s*[12]/.test(t),'engineering or old candidate labels exposed');};
 const checkSort=async (order)=>{
  await select('filter-sort',order);
  const inventory=(await owned()).slice(),sort=(a,b)=>{const tier=b.tier-a.tier,quality=meanQuality(b,affixCatalog)-meanQuality(a,affixCatalog);return (order==='tier-quality'?(tier||quality):(quality||tier))||b.createdAt-a.createdAt||String(a.id).localeCompare(String(b.id));};
  inventory.sort(sort);
  const ids=await pane.locator('[data-equipment-id]').evaluateAll(xs=>xs.map(x=>x.dataset.equipmentId));
  assert.deepEqual(ids,inventory.map(x=>x.id),'list sort '+order);
 };
 try{
  await p.goto(endpoint,{waitUntil:'domcontentloaded'});await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:45000});
  affixCatalog=await p.evaluate(async()=> (await import('/src/battle/engine/catalog.mjs')).FORMAL_AFFIXES);
  await expectState(s=>s.skills['20N']===1,'standard legitimate I qualification');
  const initial=await state();assert.deepEqual(initial.gear.inventory,{});eq(initial.skills['20N'],1,'standard legitimate I qualification');
  await openWorkshop();
  if(scope!=='other-kinds'){
  // Standard: ordinary single result when there is no equipped item.
  await startCraft({tier:1,main:'dmg'});await expectState(s=>Object.keys(s.gear.inventory).length===1,'direct acquisition one piece');await waitResult();
  const first=(await owned())[0];assert(first.newUnread);assert(!(await state()).gear.equipped.weapon);
  await compareScreen('standard-first-no-current',['新裝備'],null,[first]);await checkNoInternal();
  await act('result-equip').click();await expectState(s=>s.gear.equipped.weapon===first.id,'immediate direct wear actual UUID');
  await waitResult();assert((await state()).gear.inventory[first.id].newUnread,'wear/result viewing must not clear New');
  await act('continue-craft').click();eq(await pane.locator('[data-eq-key="craft-kind"]').inputValue(),'weapon','continue same class');eq(await pane.locator('[data-eq-key="craft-tier"]').inputValue(),'1','continue same tier');eq(await pane.locator('[data-eq-key="craft-base"]').inputValue(),'dmg','continue same base');
  await select('craft-base','crit');await act('craft').click();await expectState(s=>Object.keys(s.gear.inventory).length===2,'second direct acquisition');await waitResult();
  const second=(await owned()).find(x=>x.id!==first.id);assert(second.newUnread);eq((await state()).gear.equipped.weapon,first.id,'craft must not auto equip');
  await compareScreen('standard-two-columns',['目前穿戴','新裝備'],first,[second],{six:true});
  await act('result-wash').click();eq(await pane.locator('[data-eq-key="wash-item"]').inputValue(),second.id,'direct wash precise acquired UUID');
  const preWash=await state();await act('wash').click();const w=await pending('wash');eq(w.candidates.length,2,'normal wash two actual results');eq(w.originalId,second.id,'normal wash original');
  await compareScreen('standard-wash-two',['原裝備','洗煉結果'],w.candidates[0],[w.candidates[1]]);await checkNoInternal();
  await pick(1);const afterWash=await state();assert(afterWash.gear.inventory[second.id].newUnread,'wash preserves existing New');eq(afterWash.gear.inventory[second.id].revision,second.revision+1,'wash actual piece revision');eq(afterWash.gear.inventory[second.id].id,second.id,'wash cannot change piece UUID');for(const [k,v] of Object.entries(w.cost))assert(Math.abs(preWash.resources[k]-afterWash.resources[k]-v)<1,'wash charged once, natural production tolerance');
  await mode('inventory').click();assert.equal(await pane.locator('details[data-equipment-id][open]').count(),0,'inventory default closed');
  assert(await get(first.id).locator('[data-eq-new]').count()===1,'worn first still New before viewed');
  assert(await get(second.id).locator('[data-eq-new]').count()===1,'unread second still New before viewed');
  await get(second.id).locator('summary').first().click();await expectState(s=>!s.gear.inventory[second.id].newUnread,'explicit inventory view clears selected flag');
  assert((await state()).gear.inventory[first.id].newUnread,'other New untouched');
  await compareScreen('inventory-direct-two',['目前穿戴','所選裝備'],(await state()).gear.inventory[first.id],[(await state()).gear.inventory[second.id]]);
  await record('standard direct acquisition, wear, same settings, direct wash, two columns, New per piece');
  }
  // Public advanced start uses test controls, no rank/item mutation.
  await close();const oldDb=await db();await p.locator('[data-test-tools]').click();
  await p.getByLabel('工坊試玩配置',{exact:true}).selectOption('advanced');
  await p.getByLabel('每種材料初始數量',{exact:true}).fill('100000');
  await p.locator('[data-test-apply]').click();await wait(async()=>!!(await db())&&(await db())!==oldDb&&(await state())?.skills['20N']===4,'advanced legal start');
  const adv=await state();assert(!Object.keys(adv.gear.inventory).length,'advanced still no forged gear');
  for(const id of ['20D','21D','23D','27D'])assert(adv.items.includes(id)&&adv.fragments[id]===4,'legitimate advanced item');
  assert(Object.values(adv.tasks).every(t=>t.completed&&t.completionReceipt),'legal acquisition witnesses');await openWorkshop();
  if(scope!=='other-kinds'){
  let firstAdvanced,attempts=0,attemptsMade=[];
  do{
   const oldCount=(await owned()).length;await startCraft({tier:4,main:'crit'});const c=await pending('craft');eq(c.candidates.length,2,'advanced dual craft');
   const idx=c.candidates.findIndex(piece=>piece.lines.some(l=>!l.main&&l.id===piece.main));const chosenIndex=idx<0?0:idx;
   const before=await state();for(const item of c.candidates)assert(!before.gear.inventory[item.id],'pending preview not owned');
   assert.equal(await pane.locator('[data-eq-new]').count(),0,'unselected candidates not New markers');
   await compareScreen('advanced-two-no-current-'+attempts,['新裝備 1','新裝備 2'],null,c.candidates);
   await pick(chosenIndex);await waitResult();await assertAcquired(c.candidates[chosenIndex],c.candidates[1-chosenIndex],oldCount);
   firstAdvanced=(await state()).gear.inventory[c.candidates[chosenIndex].id];attemptsMade.push({id:firstAdvanced.id,duplicate:idx>=0});
   if(idx>=0)break;
  }while(++attempts<3);
  assert(firstAdvanced.lines.some(l=>!l.main&&l.id===firstAdvanced.main),'legal random bounded sample should show repeated main/sub (rerun if random all miss)');
  await act('result-equip').click();await expectState(s=>s.gear.equipped.weapon===firstAdvanced.id,'wear high tier chosen actual UUID');await waitResult();
  firstAdvanced=(await state()).gear.inventory[firstAdvanced.id];
  await startCraft({tier:1,main:firstAdvanced.main==='dmg'?'crit':'dmg'});const dual=await pending('craft');eq(dual.candidates.length,2,'dual alongside current');
  const beforeChoose=(await state());eq(beforeChoose.gear.equipped.weapon,firstAdvanced.id,'choice still no auto wear');
  await compareScreen('advanced-three-columns',['目前穿戴','新裝備 1','新裝備 2'],firstAdvanced,dual.candidates,{six:true});await checkNoInternal();
  const changes=dual.candidates.map(x=>diffAffixes(firstAdvanced,x));assert(changes.some(c=>Object.values(c).some(x=>x.removed)),'actual lost affix represented');
  const prefer=changes.findIndex(c=>Object.values(c).some(x=>x.added));const pickIndex=prefer<0?1:prefer;
  await pick(pickIndex);await waitResult();await assertAcquired(dual.candidates[pickIndex],dual.candidates[1-pickIndex],Object.keys(beforeChoose.gear.inventory).length);
  const low=(await state()).gear.inventory[dual.candidates[pickIndex].id];eq((await state()).gear.equipped.weapon,firstAdvanced.id,'dual correct no auto wear');
  await act('result-wash').click();eq(await pane.locator('[data-eq-key="wash-item"]').inputValue(),low.id,'dual result wash direct low id');
  await select('wash-item',firstAdvanced.id);
  const lockId=firstAdvanced.lines[0].lineId,lockBox=pane.locator('[data-wash-lock="'+lockId+'"]');await lockBox.check();
  await act('wash').click();const tri=await pending('wash');eq(tri.candidates.length,3,'advanced triple wash');
  for(const item of tri.candidates)eq(item.lines.find(l=>l.lineId===lockId).value,firstAdvanced.lines[0].value,'locked actual line held unchanged');
  await compareScreen('advanced-three-wash',['原裝備','洗煉結果 1','洗煉結果 2'],tri.candidates[0],tri.candidates.slice(1),{six:true});await checkNoInternal();
  await pick(2);eq((await state()).gear.inventory[firstAdvanced.id].id,firstAdvanced.id,'advanced wash preserves UUID');assert((await state()).gear.inventory[firstAdvanced.id].newUnread,'wash no New change before explicitly viewed');
  await mode('inventory').click();assert.equal(await pane.locator('details[data-equipment-id][open]').count(),0,'advanced list initial collapsed');
  await checkSort('tier-quality');await checkSort('quality-tier');assert((await state()).gear.inventory[low.id].newUnread,'sorting not viewing');
  await select('filter-tier','1');assert((await state()).gear.inventory[firstAdvanced.id].newUnread,'filtering not viewing');await select('filter-tier','all');
  await get(low.id).locator('summary').first().click();await expectState(s=>!s.gear.inventory[low.id].newUnread,'explicit low view clears only selected');
  assert((await state()).gear.inventory[firstAdvanced.id].newUnread,'unread high unchanged');
  const freshBadge=get(firstAdvanced.id).locator('[data-eq-new]');
  const badgeStyle=await freshBadge.evaluate(n=>({color:getComputedStyle(n).color,animation:getComputedStyle(n).animationName,parentAnimation:getComputedStyle(n.closest('summary')).animationName}));
  assert(badgeStyle.animation!=='none'&&badgeStyle.parentAnimation==='none','only New text animated');
  await close();await openWorkshop();await mode('inventory').click();
  assert(!await get(low.id).locator('[data-eq-new]').count(),'read marker does not return after leaving pane');assert(await get(firstAdvanced.id).locator('[data-eq-new]').count(),'unread retained after leaving pane');
  await shot('inventory-new-unread-390x844');
  assert(!(await names()).includes('wandao.player.formal.v1'),'no formal DB pollution');
  await record('advanced genuine choices, high tier held, low tier compares, locked wash, New sort/filter/read/return', {attemptsMade,changes,firstId:firstAdvanced.id,lowId:low.id,badgeStyle});
  }
  // Other two equipment kinds exercise flat-point and fractional-quantity
  // deltas (rather than only weapon percentage stats) through genuine draws.
  for(const spec of [{kind:'armor',first:'hp',second:'hp',tier:2,id:'hp'},{kind:'accessory',first:'qty',second:'cd',tier:4,id:'qty'}]){
   await startCraft({kind:spec.kind,tier:4,main:spec.first});const c=await pending('craft');eq(c.candidates.length,2,'dual '+spec.kind);
   const n=(await owned()).length;await pick(0);await waitResult();await assertAcquired(c.candidates[0],c.candidates[1],n);
   await act('result-equip').click();await expectState(s=>s.gear.equipped[spec.kind]===c.candidates[0].id,'actual equipped '+spec.kind);await waitResult();
   const base=(await state()).gear.inventory[c.candidates[0].id];
   await startCraft({kind:spec.kind,tier:spec.tier,main:spec.second});const c2=await pending('craft');
   await compareScreen('advanced-'+spec.kind+'-actual-units',['目前穿戴','新裝備 1','新裝備 2'],base,c2.candidates);
   const row=pane.locator('[data-eq-compare-affix="'+spec.id+'"]'),texts=await labelText(row);assert(texts.includes(spec.kind==='armor'?'點':'個'),'flat unit '+spec.kind);assert(!texts.includes('百分點'),'not percent points '+spec.kind);
   await shot('advanced-'+spec.kind+'-comparison-390x844');
   await pick(1);await waitResult();
  }
  const advancedDb=await db();await close();await p.reload({waitUntil:'domcontentloaded'});await p.locator('[data-exploration-scene-view="city-hall-workshop"]').waitFor({timeout:45000});
  await wait(async()=>!!(await db())&&(await db())!==advancedDb&&(await state())?.skills['20N']===4,'advanced legal initial config retained on ordinary reload');
  const restarted=await state();assert.deepEqual(restarted.gear.inventory,{},'ordinary reload clears rolled gear not advanced qualification');assert(restarted.items.includes('21D'));assert(!(await names()).includes('wandao.player.formal.v1'));await record('ordinary reload preserves advanced initial settings only');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;
 }catch(e){report.failure=e.stack;console.error(e);save();await shot('failure').catch(()=>{});process.exitCode=1}
 finally{await context.close();await browser.close();server.close();save()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
