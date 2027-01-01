// Browser IndexedDB authority proof in a temporary representative namespace.
// Uses actual service, receipts, owner/fence and reopen, not mocked gold.
const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),path=require('node:path'),fs=require('node:fs');const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const root=path.resolve(__dirname,'../..');
const server=createServer(async(req,res)=>{try{if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><main>private appearance persistence test</main>')}const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep))throw Error('invalid');res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':'application/json');res.end(await readFile(f));}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await browser.newPage();await p.goto('http://127.0.0.1:'+server.address().port+'/');
 const evidence=await p.evaluate(async()=>{
  const {CDV_NAMESPACE,openPlayerRepository,checksum}=await import('/src/player-state/repository.mjs');
  const {createPlayerService}=await import('/src/player-state/service.mjs');
  const {createCDVInitialState,refreshProductionRates}=await import('/src/progression/economy.mjs');
  const {executeAppearance}=await import('/src/main-city/appearance-authority.mjs');
  const {getWorldMap,assertWorldLocation}=await import('/src/exploration/world.mjs');
  const {makeLocation}=await import('/src/player-state/model.mjs');
  const demand=(x,m)=>{if(!x)throw Error(m)};const rejects=async f=>{let bad=false;try{await f()}catch{bad=true}demand(bad,'invalid operation accepted')};
  const fixed=1700000000000,base=CDV_NAMESPACE+'.session.'+crypto.randomUUID(),location=door=>{const d=getWorldMap('radial').doors.find(x=>x.id===door);const l=makeLocation('radial',d.x,d.y,'down','city-hall-'+door);assertWorldLocation(l);return l};
  const st=createCDVInitialState(fixed,{representative:false,location:location('shop')});for(const a of Object.keys(st.abilities))st.abilities[a]=360;
  st.skills['31A']=3;st.skills['31N']=3;st.fragments['31D']=4;st.items.push('31D');refreshProductionRates(st);st.resources.gold=200000;
  const r1=await openPlayerRepository({namespace:base,initialState:st}),svc1=createPlayerService({repo:r1,owner:'appearance-a',wallNow:()=>fixed,monoNow:()=>0,documentRef:null,windowRef:null,autoSample:false});await svc1.open();
  const receipt=await executeAppearance(svc1,{action:'purchase',kind:'residence',id:'residence-13'},{operationId:'res-purchase'});
  demand(receipt.state.resources.gold===170000,'correct discount not applied');
  const repeated=await executeAppearance(svc1,{action:'purchase',kind:'residence',id:'residence-13'},{operationId:'res-purchase'});demand(repeated.duplicate===true&&repeated.state.resources.gold===170000,'same operation double fee');
  await rejects(()=>executeAppearance(svc1,{action:'purchase',kind:'residence',id:'residence-13'}));
  await executeAppearance(svc1,{action:'gender',gender:'female'},{operationId:'gender'});demand(svc1.getSnapshot().state.resources.gold===130000,'gender discounted illegally');
  await executeAppearance(svc1,{action:'purchase',kind:'outfit',id:'outfit-01-01'});await executeAppearance(svc1,{action:'purchase',kind:'outfit',id:'outfit-01-02'});await executeAppearance(svc1,{action:'purchase',kind:'outfit',id:'outfit-01-03'});
  demand(svc1.getSnapshot().state.resources.gold===122500,'outfit discount incorrect');demand(svc1.getSnapshot().state.appearance.outfitId==='initial','purchase automatically applied');
  // New tab writer takes over the same durable namespace, old writer cannot
  // issue even a different operation; no duplicate ownership or charge.
  const r2=await openPlayerRepository({namespace:base}),svc2=createPlayerService({repo:r2,owner:'appearance-b',wallNow:()=>fixed,monoNow:()=>0,documentRef:null,windowRef:null,autoSample:false});await svc2.open({takeover:true});
  await rejects(()=>executeAppearance(svc1,{action:'purchase',kind:'outfit',id:'outfit-02-01'}));demand((await r2.read()).state.resources.gold===122500,'stale writer changed gold');
  // Use genuine durable service command for a pre-validated representative
  // scene location, independently tested actual walking in UI case.
  await svc2.command('appearance-test-location',null,s=>{s.location=location('residence')});
  await executeAppearance(svc2,{action:'use',kind:'residence',id:'residence-13'});await executeAppearance(svc2,{action:'use',kind:'outfit',id:'outfit-01-03'});
  demand(svc2.getSnapshot().state.resources.gold===122500,'free appearance use charged');
  const actual=svc2.getSnapshot().state;const doc=await svc2.exportSave();await svc1.dispose();await svc2.dispose();
  const r3=await openPlayerRepository({namespace:base}),svc3=createPlayerService({repo:r3,owner:'appearance-c',wallNow:()=>fixed,monoNow:()=>0,documentRef:null,windowRef:null,autoSample:false});await svc3.open();
  const reloaded=svc3.getSnapshot().state;demand(JSON.stringify(reloaded.appearance)===JSON.stringify(actual.appearance)&&reloaded.settings.exploreGender==='female'&&reloaded.resources.gold===122500,'reload lost ownership or duplicated charges');
  const forged=JSON.parse(doc);forged.payload.state.appearance.residences.push('residence-99');const {checksum:old,...body}=forged;forged.checksum=checksum(body);
  await rejects(()=>svc3.importSave(JSON.stringify(forged)));demand(svc3.getSnapshot().state.resources.gold===122500,'invalid import changed state');
  await svc3.dispose();await new Promise((ok,no)=>{const r=indexedDB.deleteDatabase(base);r.onsuccess=ok;r.onerror=no;r.onblocked=()=>no(Error('delete blocked'));});
  return {initialGold:200000,discountResidence:30000,gender:40000,discountOutfits:7500,finalGold:122500,duplicateReceipt:true,duplicateOwnershipRejected:true,staleWriterRejected:true,reopened:reloaded.appearance,genderAfterReopen:reloaded.settings.exploreGender,forgedImportRejected:true,skills:reloaded.skills,items:reloaded.items,namespaceDeleted:true};
 });
 const result={browser:browser.version(),...evidence};console.log(JSON.stringify(result,null,2));if(process.env.CD_APPEARANCE_PERSISTENCE)fs.writeFileSync(process.env.CD_APPEARANCE_PERSISTENCE,JSON.stringify(result,null,2));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
