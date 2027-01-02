// Engineering-only real IndexedDB tests for unread equipment persistence.
// No production player data, no publishing, no synthetic results claimed as
// player gameplay; the fixed balanced fixture merely enables each paid branch.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.EQUIPMENT_UNREAD_EVIDENCE||'/tmp/equipment-unread';fs.mkdirSync(dir,{recursive:true});
const server=http.createServer((req,res)=>{try{if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end('<main>private engineering IDB test</main>');}if(req.url==='/favicon.ico')return res.writeHead(204).end();let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':'application/json');fs.createReadStream(f).on('error',()=>res.writeHead(404).end()).pipe(res)}catch{res.writeHead(404).end();}});
const report={cases:[],errors:[],http:[]};
const save=()=>fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(report,null,2)+'\n');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 report.browser=browser.version();const context=await browser.newContext({viewport:{width:390,height:844}}),url='http://127.0.0.1:'+server.address().port+'/';
 const main='wandao.player.cdv.test.v1.session.78777777-3333-4000-8000-000000000001';
 const legacy='wandao.player.cdv.test.v1.session.78777777-3333-4000-8000-000000000002';
 const fresh='wandao.player.cdv.test.v1.session.78777777-3333-4000-8000-000000000003';
 const demand=(label,result)=>{report.cases.push({label,...result});save();console.log(label,JSON.stringify(result));};
 async function page(name,owner,seed=false,takeover=false){
  const p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400)report.http.push([r.status(),r.url()])});await p.goto(url);
  await p.evaluate(async({name,owner,seed,takeover})=>{
   const repoModule=await import('/src/player-state/repository.mjs'),{createPlayerService}=await import('/src/player-state/service.mjs'),{createCDVInitialState,refreshProductionRates}=await import('/src/progression/economy.mjs'),{skillRequirements}=await import('/src/battle/engine/catalog.mjs'),equipment=await import('/src/progression/equipment.mjs'),{SCHEMA_VERSION}=await import('/src/player-state/model.mjs');
   const now=1800000000000,s=createCDVInitialState(now,{representative:false,location:{mapId:'radial',sceneId:'city-hall-workshop',x:1076,y:286,direction:'up'}});
   for(const k of Object.keys(s.abilities))s.abilities[k]=1080;for(const k of Object.keys(skillRequirements))s.skills[k]=4;refreshProductionRates(s);for(const k of Object.keys(s.resources))s.resources[k]=10000;
   s.items=['20D','21D'];for(const k of s.items)s.fragments[k]=4;
   const repo=await repoModule.openPlayerRepository({namespace:name,...(seed?{initialState:s}:{})});
   const service=createPlayerService({repo,owner,wallNow:()=>now,monoNow:()=>0,autoSample:false,documentRef:Object.assign(new EventTarget(),{hidden:false})});
   await service.open({takeover});const actions=equipment.createEquipmentActions(service);
   window.t={name,owner,repo,service,actions,equipment,repoModule,SCHEMA_VERSION};
   window.d=(x,msg)=>{if(!x)throw Error(msg)};
   window.eq=(a,b,msg)=>d(JSON.stringify(a)===JSON.stringify(b),msg);
   window.rej=async(f,msg)=>{let bad=false;try{await f()}catch{bad=true}d(bad,msg)};
   window.get=()=>service.getSnapshot().state;
   window.v4doc=doc=>{const old=JSON.parse(doc);old.version=4;old.payload.state.version=4;for(const g of Object.values(old.payload.state.gear.inventory))delete g.newUnread;for(const g of old.payload.state.gear.pending?.candidates??[])delete g.newUnread;const {checksum,...body}=old;old.checksum=repoModule.checksum(body);return JSON.stringify(old)};
   window.toOldDB=async()=>{await service.dispose();const db=await new Promise((res,rej)=>{const r=indexedDB.open(name);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});await new Promise((res,rej)=>{const tx=db.transaction('snapshot','readwrite'),store=tx.objectStore('snapshot'),r=store.get('single');r.onsuccess=()=>{const record=r.result,s=record.current.body.state;s.version=4;for(const g of Object.values(s.gear.inventory))delete g.newUnread;for(const g of s.gear.pending?.candidates??[])delete g.newUnread;record.current.checksum=repoModule.checksum(record.current.body);store.put(record,'single');};tx.oncomplete=res;tx.onerror=rej});db.close();};
  },{name,owner,seed,takeover});return p;
 }
 try{
  const a=await page(main,'writer-a',true);
  const first=await a.evaluate(async()=>{
   const {actions,repo,equipment}=t,one=(await actions.craft('armor-hp-1')).result.result.equipmentId;
   d(get().gear.inventory[one].newUnread,'ordinary craft not new');
   const s=get(),before=structuredClone(s);repo.setFaultHook(stage=>{if(stage==='after-put-before-complete')throw Error('abort unread flag')});
   await rej(()=>actions.markViewed(one,{operationId:'read-aborted'}),'failed write acknowledged');repo.setFaultHook(null);eq(get(),before,'aborted read altered state');
   repo.setFaultHook(stage=>{if(stage==='after-commit')throw Error('lost read response')});const result=await actions.markViewed(one,{operationId:'read-once'});repo.setFaultHook(null);
   d(result.duplicate&&!get().gear.inventory[one].newUnread,'durable read receipt failed');
   d((await actions.markViewed(one,{operationId:'read-once'})).duplicate,'read replay not idempotent');
   before.gear.inventory[one].newUnread=false;eq(get(),before,'read changed economic or battle state');
   d(!get().gear.inventory[one].newUnread&&get().gear.inventory[one].revision===s.gear.inventory[one].revision,'read changed item revision');
   const start=await actions.craft('weapon-dmg-1'),candidate=start.state.gear.pending.candidates[1];d(candidate.newUnread,'unread candidate expected');
   const selected=(await actions.choose(start.state.gear.pending.id,1)).result.result.equipmentId;
   d(selected===candidate.id&&get().gear.inventory[selected].newUnread,'chosen gear not new');
   const w=await actions.wash(one,[]);d(w.state.gear.pending.candidates.every(g=>!g.newUnread),'read piece wash candidate erroneously new');await actions.choose(w.state.gear.pending.id,2);
   d(!get().gear.inventory[one].newUnread,'wash reintroduced new');
   return {one,selected,abortedNoWrite:true,committedReceipt:true,sameRevision:true,washReadPreserved:true,ordinaryCraftUnread:true,chosenUnread:true};
  });demand('paid craft/read fault/replay/wash',first);
  const b=await page(main,'writer-b',false,true);
  demand('cross-tab fence',await a.evaluate(async id=>{await rej(()=>t.actions.markViewed(id),'old writer marked new gear viewed');return {staleReadRejected:true}},first.selected));
  demand('same view persists and independent pieces',await b.evaluate(async({one,selected})=>{
   d(!get().gear.inventory[one].newUnread&&get().gear.inventory[selected].newUnread,'new flags lost on takeover');
   await t.actions.markViewed(selected);d(!get().gear.inventory[selected].newUnread,'new owner could not read');return {oldReadPreserved:true,unreadPreserved:true,newOwnerRead:true};
  },first));
  await a.close();await b.close();
  const c=await page(legacy,'writer-legacy',true);
  const old=await c.evaluate(async()=>{
   const a=(await t.actions.craft('armor-hp-1')).result.result.equipmentId;
   await t.actions.equip('armor',a);const p=(await t.actions.craft('weapon-dmg-1')).state.gear.pending;
   const doc=await t.repo.exportSave();const v4=window.v4doc(doc),first=p.candidates[0].id;
   const migrated=t.repoModule.parseExport(v4,{expectedScope:'isolated-test'});
   d(migrated.state.version===t.SCHEMA_VERSION&&!migrated.state.gear.inventory[a].newUnread&&migrated.state.gear.pending.candidates.every(g=>g.newUnread),'legacy import migration bad');
   const before=get();await toOldDB();return {a,first,v4,paid:before.resources};
  });await c.close();
  const d=await page(legacy,'writer-legacy-reopen',false,true);
  demand('actual old v4 IndexedDB migration + interrupted paid craft',await d.evaluate(async({a,first,paid})=>{
   const s=get();d(s.version===t.SCHEMA_VERSION&&!s.gear.pending,'legacy reopened pending or wrong schema');d(!s.gear.inventory[a].newUnread&&s.gear.inventory[first].newUnread,'old/new flags wrong after migration/recovery');
   eq(s.resources,paid,'legacy paid resources changed');d(s.gear.equipped.armor===a,'legacy slot changed');return {version:s.version,oldRead:true,firstNew:true,preservedCost:true,slotPreserved:true};
  },old));
  const e=await page(fresh,'writer-import',true);
  const transfer=await e.evaluate(async({a,first,v4})=>{
   await t.service.importSave(v4);d(!get().gear.inventory[a].newUnread&&get().gear.inventory[first].newUnread&&!get().gear.pending,'import fallback new wrong');
   await t.actions.markViewed(first);const doc=JSON.parse(await t.service.exportSave());
   d(doc.version===t.SCHEMA_VERSION&&!doc.payload.state.gear.inventory[first].newUnread,'new export lost the flag');
   const w=await t.actions.wash(first,[]);const paid=w.state.resources;const oldWash=window.v4doc(await t.repo.exportSave());
   return {oldWash,paid,first,readExported:true};
  },old);
  const {oldWash,...summary}=transfer;demand('real import old pending craft and new export',summary);
  await e.close();await d.close();const f=await page(legacy,'writer-import-wash',false,true);
  demand('legacy paid wash import never creates New; salvage removes identity',await f.evaluate(async({doc,first,paid})=>{
   await t.service.importSave(doc);
   d(!get().gear.pending&&!get().gear.inventory[first].newUnread,'legacy wash fallback unread changed');eq(get().resources,paid,'paid wash import value changed');
   const quote=t.equipment.salvageQuote(get(),[first]);await t.actions.salvage([first],{expectedRevisions:quote.expectedRevisions});
   d(!Object.hasOwn(get().gear.inventory,first),'salvage left unread tombstone');return {washReadPreserved:true,costPreserved:true,salvaged:true};
  },{doc:oldWash,first:old.first,paid:transfer.paid}));
  await f.close();assert.deepEqual(report.errors,[]);assert.deepEqual(report.http,[]);report.success=true;save();
 }catch(e){report.failure=e.stack;save();throw e;}finally{await context.close();await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
