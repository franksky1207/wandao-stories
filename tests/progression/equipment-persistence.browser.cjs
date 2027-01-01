// Local-only C2 fault injection; actual Chromium IndexedDB and competing tabs.
// Neither this server nor these fault hooks enter the published game.
const {createServer}=require('node:http'),{readFile,writeFile}=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=[];
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><title>C2 local IDB verification</title>');}
  if(u.pathname==='/favicon.ico'){res.writeHead(204);return res.end();}
  const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))throw Error('bad path');
  res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript;charset=utf-8':'application/json');res.end(await readFile(f));
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844}}),errors=[],http=[];
  const url='http://127.0.0.1:'+server.address().port+'/',namespace='wandao.player.cdv.test.v1.session.4a616ded-befa-4046-9481-cf7c32172644';
  async function openPage({seed=false,owner='writer-a',takeover=false,name=namespace,simulateVisibility=false}={}){
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)http.push(r.status()+' '+r.url());});await page.goto(url);
   await page.evaluate(async({seed,owner,takeover,name,simulateVisibility})=>{
    const repoMod=await import('/src/player-state/repository.mjs'),{createPlayerService}=await import('/src/player-state/service.mjs'),{createCDVInitialState,refreshProductionRates}=await import('/src/progression/economy.mjs'),{skillRequirements}=await import('/src/battle/engine/catalog.mjs'),equipment=await import('/src/progression/equipment.mjs'),{assertWorldLocation}=await import('/src/exploration/world.mjs');
    const clock=1800000000000,location=assertWorldLocation({mapId:'radial',sceneId:'city-hall-workshop',x:1076,y:286,direction:'up'}),s=createCDVInitialState(clock,{representative:false,location});
    for(const a of Object.keys(s.abilities))s.abilities[a]=1080;for(const k of Object.keys(skillRequirements))s.skills[k]=4;refreshProductionRates(s);for(const key of Object.keys(s.resources))s.resources[key]=10000;
    s.items=['03D','05D','20D','21D'];for(const i of s.items)s.fragments[i]=4;
    const repo=await repoMod.openPlayerRepository({namespace:name,...(seed?{initialState:s}:{})});
    const seen=[];let wall=clock,mono=0;
    const doc=simulateVisibility?Object.assign(new EventTarget(),{hidden:false}):document;
    const service=createPlayerService({repo,owner,wallNow:()=>wall,monoNow:()=>mono,documentRef:doc,autoSample:false,onChange:v=>seen.push({pending:!!v.state.gear.pending,revision:v.revision}),onError:()=>{}});
    window.c2Hide=async()=>{doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await service.checkpoint();};
    window.c2Show=async(delta)=>{wall+=delta;mono+=delta;doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await service.checkpoint();};
    await service.open({takeover});window.c2={repo,service,equipment,actions:equipment.createEquipmentActions(service),seen,repoMod,seed:s};
    window.expect=(ok,label)=>{if(!ok)throw Error(label)};window.reject=async(fn,label)=>{let failed=false;try{await fn();}catch{failed=true;}expect(failed,label)};
   },{seed,owner,takeover,name,simulateVisibility});return page;
  }
  if(process.env.C2_SALVAGE_ONLY==='1'){
   const page=await openPage({seed:true,owner:'writer-salvage'});
   const evidence=await page.evaluate(async()=>{
    const {repo,service,equipment,actions}=c2;
    let start=await actions.craft('weapon-dmg-1');const a=(await actions.choose(start.state.gear.pending.id,1)).result.result.equipmentId;
    start=await actions.craft('armor-hp-1');const b=start.result.result.equipmentId;
    const q=equipment.salvageQuote(service.getSnapshot().state,[a,b]);
    const w=await actions.wash(a,[]);await actions.choose(w.state.gear.pending.id,2);
    const before=await repo.read();await reject(()=>actions.salvage([a,b],{expectedRevisions:q.expectedRevisions}),'stale confirmed batch was accepted');
    const after=await repo.read();
    expect(JSON.stringify(before.state.resources)===JSON.stringify(after.state.resources)&&JSON.stringify(before.state.gear)===JSON.stringify(after.state.gear)&&before.revision===after.revision,'stale batch partially altered resource/gear/revision');
    const fresh=equipment.salvageQuote(after.state,[a,b]);const ok=await actions.salvage([a,b],{expectedRevisions:fresh.expectedRevisions});expect(!ok.state.gear.inventory[a]&&!ok.state.gear.inventory[b],'fresh confirmed batch rejected');
    const paid=Object.fromEntries(Object.entries(fresh.refund).map(([k,v])=>[k,ok.state.resources[k]-after.state.resources[k]]));expect(JSON.stringify(paid)===JSON.stringify(fresh.refund),'fresh batch refund mismatch');
    return {case:'stale confirmed revision after wash B / whole-batch atomic refusal',confirmed:q.expectedRevisions,now:fresh.expectedRevisions,staleRevision:before.revision,afterRejectedRevision:after.revision,staleResourcesUnchanged:true,staleBothItemsPreserved:true,freshExactRefund:paid};
   });
   await page.close();await context.close();assert.deepEqual(errors,[]);assert.deepEqual(http,[]);const result={browser:browser.version(),scope:'real isolated CDV Chromium IndexedDB short salvage regression',errors,http,evidence};
   if(process.env.C2_EVIDENCE)await writeFile(process.env.C2_EVIDENCE,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));return;
  }
  let a=await openPage({seed:true});
  out.push(await a.evaluate(async()=>{
   const {repo,service,actions}=c2,before=service.getSnapshot(),base='weapon-dmg-1';
   for(const failure of ['before-write','after-put-before-complete']){
    repo.setFaultHook(stage=>{if(stage===failure)throw Error('fixture injected '+failure)});
    await reject(()=>actions.craft(base,{operationId:'fail-'+failure}),failure+' should reject');
    repo.setFaultHook(null);const after=await repo.read();expect(after.state.resources['岩芯鋼']===before.state.resources['岩芯鋼']&&!after.state.gear.pending&&Object.keys(after.state.gear.inventory).length===0&&after.revision===before.revision,'aborted charge leaked');
   }
   repo.setFaultHook(stage=>{if(stage==='after-commit')throw Error('fixture lost response')});
   const response=await actions.craft(base,{operationId:'lost-start'});repo.setFaultHook(null);
   const p=response.state.gear.pending;expect(p.candidates.length===2&&response.duplicate,'lost response not read via durable receipt');const again=await actions.craft(base,{operationId:'lost-start'});
   expect(again.duplicate&&again.state.gear.pending.id===p.id&&again.state.resources['岩芯鋼']===9700,'duplicate paid start changed cost or draw');
   await reject(()=>actions.craft(base,{operationId:'another-start'}),'parallel pending accepted');
   await reject(()=>service.command('world-exit-scene',null,s=>{s.location.sceneId=null;}),'normal exit accepted');
   await reject(()=>service.resetSave(),'reset allowed');await reject(()=>service.exportSave(),'export allowed');await reject(()=>service.queueLocation(service.getSnapshot().state.location),'pending position allowed');
   await service.checkpoint();
   return {case:'commit-abort/lost-response/replay/guard',failureBeforeAndAfterPut:true,lostReceipt:response.duplicate,duplicate:again.duplicate,pendingId:p.id,first:p.candidates[0],cost:p.cost,balances:again.state.resources};
  }));
  const first=out.at(-1).first;
  // No service.dispose, no cooperative unload recovery: actual page close.
  await a.close();a=await openPage({owner:'writer-a'});
  out.push(await a.evaluate(async(first)=>{
   const {service,seen,actions}=c2,s=service.getSnapshot().state;expect(!s.gear.pending&&Object.keys(s.gear.inventory).length===1&&JSON.stringify(s.gear.inventory[first.id])===JSON.stringify(first),'same-owner reopen did not acquire first exact candidate before rendering');
   expect(seen.every(x=>!x.pending)&&s.resources['岩芯鋼']===9700,'stale candidate displayed or charged twice');
   const again=await actions.craft('weapon-dmg-1',{operationId:'lost-start'});expect(again.duplicate&&Object.keys(again.state.gear.inventory).length===1,'old receipt replay duplicated fallback');
   const old=service.getSnapshot().state.gear.inventory[first.id],wash=await actions.wash(first.id,[old.lines[0].lineId],{operationId:'wash-interrupt'});
   expect(wash.state.gear.pending.candidates.length===3&&wash.state.resources['定相砂']===9985&&wash.state.resources['映靈露']===9980,'wash charge/lock mismatch');
   expect(JSON.stringify(wash.state.gear.inventory[first.id])===JSON.stringify(first),'pre-choice wash mutated original');
   return {case:'actual close/reopen same-owner craft default + paid wash',inventory:Object.keys(s.gear.inventory),pendingNeverRenderedOnBoot:true,balances:wash.state.resources,original:old,washId:wash.state.gear.pending.id};
  },first));
  const washId=out.at(-1).washId;
  // Another physical browser page takes over while first remains open.
  const b=await openPage({owner:'writer-b',takeover:true});
  out.push(await b.evaluate(async(first)=>{
   const {service,seen}=c2,s=service.getSnapshot().state;expect(!s.gear.pending&&seen.every(x=>!x.pending),'takeover recovered old selection UI');
   expect(JSON.stringify(s.gear.inventory[first.id])===JSON.stringify(first)&&s.resources['定相砂']===9985&&s.resources['映靈露']===9980,'wash fallback mutated original or refunded');
   return {case:'actual second-tab takeover',fence:service.getSnapshot().fence,originalPreserved:true,washChargedOnce:true,balances:s.resources};
  },first));
  out.push(await a.evaluate(async(washId)=>{
   await reject(()=>c2.actions.choose(washId,2),'stale old writer overwrote fallback');return {case:'stale first-tab candidate rejected',passed:true};
  },washId));await a.close();
  out.push(await b.evaluate(async(first)=>{
   const {service,repo,actions}=c2;
   const before=service.getSnapshot().state.resources['岩芯鋼'],oldLocation=service.getSnapshot().state.location;
   // Race: movement debounce called while transaction committed but before its
   // owning service publishes. A provisional candidate must prevent this move.
   let raced=false;repo.setFaultHook(stage=>{if(stage==='after-put-before-complete'&&!raced){raced=true;service.queueLocation({...oldLocation,sceneId:null});}});
   const p=actions.craft('weapon-crit-1'),q=actions.craft('weapon-crit-1');expect(p===q,'rapid double-click not coalesced');
   const result=await p;repo.setFaultHook(null);
   expect(raced&&result.state.resources['岩芯鋼']===before-300,'rapid clicks charged more than once');
   await service.checkpoint();expect(JSON.stringify(service.getSnapshot().state.location)===JSON.stringify(oldLocation),'post-charge queued location leaked');
   const tx=result.state.gear.pending,chosen=tx.candidates[1];repo.setFaultHook(stage=>{if(stage==='after-put-before-complete')throw Error('fixture lost candidate selection before commit')});
   await reject(()=>actions.choose(tx.id,1,{operationId:'choice-aborted'}),'aborted choice resolved');repo.setFaultHook(null);expect(service.getSnapshot().state.gear.pending.id===tx.id,'aborted choice cleared pending');
   repo.setFaultHook(stage=>{if(stage==='after-commit')throw Error('fixture lost selected response')});
   const select=await actions.choose(tx.id,1,{operationId:'choice-durable'});repo.setFaultHook(null);expect(select.duplicate&&!select.state.gear.pending&&JSON.stringify(select.state.gear.inventory[chosen.id])===JSON.stringify(chosen)&&!select.state.gear.inventory[tx.candidates[0].id],'lost selection did not resolve exact whole item');
   expect((await actions.choose(tx.id,1,{operationId:'choice-durable'})).duplicate,'choice retry not idempotent');
   const old=copyItem(select.state.gear.inventory[first.id]);function copyItem(x){return structuredClone(x);}
   const w=await actions.wash(first.id,[],{operationId:'wash-choose'});const wp=w.state.gear.pending;
   const washed=await actions.choose(wp.id,2,{operationId:'wash-choice-B'});
   expect(JSON.stringify(washed.state.gear.inventory[first.id])===JSON.stringify(wp.candidates[2])&&washed.state.gear.inventory[first.id].id===old.id&&washed.state.gear.inventory[first.id].revision===old.revision+1,'wash choice B identity changed');
   await actions.equip('weapon',first.id);await actions.lock(chosen.id,true);await reject(()=>actions.salvage([first.id,chosen.id],{expectedRevisions:{[first.id]:service.getSnapshot().state.gear.inventory[first.id].revision,[chosen.id]:service.getSnapshot().state.gear.inventory[chosen.id].revision}}),'batch removes equipped or locked');await actions.lock(chosen.id,false);
   const scrap=await actions.salvage([chosen.id],{expectedRevisions:c2.equipment.salvageQuote(service.getSnapshot().state,[chosen.id]).expectedRevisions});expect(scrap.result.result.refund['岩芯鋼']===160&&scrap.state.gear.inventory[first.id]&&!scrap.state.gear.inventory[chosen.id],'salvage refund/identity incorrect');
   const oldFinal=service.getSnapshot().state.gear.inventory[first.id];const interrupted=await actions.wash(first.id,[],{operationId:'wash-later-close'});
   const doc=await repo.exportSave();window.snapshotForImport=doc;window.finalWash=oldFinal;
   return {case:'rapid click/location race/failed and lost selections/wash B/batch salvage',raced,zeroLocationDrift:true,craftChosen:chosen.id,washedRevision:oldFinal.revision,paidPendingExport:doc,original:oldFinal,remaining:interrupted.state.resources};
  },first));
  const last=out.at(-1),pendingDoc=last.paidPendingExport;delete last.paidPendingExport;
  await b.close();const c=await openPage({owner:'writer-c',takeover:true});
  out.push(await c.evaluate(async({original,remaining})=>{
   const {service,seen}=c2,s=service.getSnapshot().state;expect(!s.gear.pending&&seen.every(x=>!x.pending)&&JSON.stringify(s.gear.inventory[original.id])===JSON.stringify(original)&&JSON.stringify(s.resources)===JSON.stringify(remaining),'actual close wash default was not original with paid resources');
   return {case:'actual page-close wash fallback',originalPreserved:true,paidResourcesPreserved:true};
  },last));
  const dest='wandao.player.cdv.test.v1.session.94cd6b74-e0ed-4f67-ae56-33c77d31cc48',d=await openPage({owner:'writer-import',seed:true,name:dest});
  out.push(await d.evaluate(async({doc,last})=>{
   const {service,actions,seen}=c2;
   await service.importSave(doc);const s=service.getSnapshot().state;
   expect(!s.gear.pending&&JSON.stringify(s.gear.inventory[last.original.id])===JSON.stringify(last.original)&&JSON.stringify(s.resources)===JSON.stringify(last.remaining)&&seen.every(x=>!x.pending),'import displayed pending or did not apply fallback');
   expect((await actions.wash(last.original.id,[],{operationId:'wash-later-close'})).duplicate,'imported receipt lost; charged same wash again');
   return {case:'pending export/import fallback',preservedIdentity:true,receiptPreserved:true,paidResourcesPreserved:true};
  },{doc:pendingDoc,last}));
  await c.close();await d.close();
  const e=await openPage({owner:'writer-sleep',seed:true,name:'wandao.player.cdv.test.v1.session.f8843360-ccf5-4ba4-bde0-1b281a70ddd3',simulateVisibility:true});
  out.push(await e.evaluate(async()=>{
   const {service,actions}=c2;
   const started=await actions.craft('weapon-dmg-1',{operationId:'short-and-long-absence'}),first=started.state.gear.pending.candidates[0],p=started.state.gear.pending.id;
   // Synthetic visibility + injected clock, real browser IDB; not natural 72h
   // runtime or physical device lock. A short absence leaves the panel valid.
   await c2Hide();await c2Show(3600000);
   const short=service.getSnapshot().state;expect(short.gear.pending?.id===p&&short.resources['岩芯鋼']===9860&&!short.time.sleepNotice,'short background changed paid selection or production');
   await c2Hide();await c2Show(72*3600000);
   const long=service.getSnapshot().state;
   expect(!long.gear.pending&&long.time.sleepNotice&&JSON.stringify(long.gear.inventory[first.id])===JSON.stringify(first)&&JSON.stringify(long.resources)===JSON.stringify(short.resources),'72h clock did not resolve craft fallback or granted extra production');
   await service.acknowledgeSleep();expect(!service.getSnapshot().state.time.sleepNotice,'sleep acknowledgement left unreachable candidate');
   const wash=await actions.wash(first.id,[],{operationId:'sleep-wash'});
   const paid=wash.state.resources,original=wash.state.gear.inventory[first.id];await c2Hide();await c2Show(72*3600000);
   const after=service.getSnapshot().state;expect(!after.gear.pending&&after.time.sleepNotice&&JSON.stringify(after.resources)===JSON.stringify(paid)&&JSON.stringify(after.gear.inventory[first.id])===JSON.stringify(original),'72h wash not completed as paid original');
   await service.acknowledgeSleep();expect(!service.getSnapshot().state.gear.pending&&!service.getSnapshot().state.time.sleepNotice,'sleep acknowledgement left blocked panel');
   return {case:'short-background retention / 72h forced interrupted craft and wash',method:'injected clock and synthetic visibility in real Chromium IDB',shortStillPending:true,shortProduction:160,longProduction:0,craftFallbackFirst:true,washFallbackOriginal:true,postAcknowledgeUnblocked:true};
  }));await e.close();await context.close();
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);const result={browser:browser.version(),scope:'Chromium isolated CDV IndexedDB real separate pages, no public deployment or user save',errors,http,cases:out};if(process.env.C2_EVIDENCE)await writeFile(process.env.C2_EVIDENCE,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
