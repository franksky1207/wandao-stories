// Actual IndexedDB v5→v6 migration, legal world command + receipt, export/reload.
// Existing academy scene data and fixed fixture coordinates; no formal save.
const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..');
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://local').pathname;if(u==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html>');}const f=path.resolve(root,'.'+u);assert(f.startsWith(root+path.sep));res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':f.endsWith('.json')?'application/json':'application/octet-stream');res.end(await fs.readFile(f));}catch(e){res.writeHead(404).end();}});
(async()=>{let browser;await new Promise(r=>server.listen(0,'127.0.0.1',r));try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});
 const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port);
 const evidence=await page.evaluate(async()=>{
  const {openPlayerRepository,checksum,parseExport}=await import('/src/player-state/repository.mjs');
  const {freshPlayerState,makeLocation}=await import('/src/player-state/model.mjs');
  const {createPlayerService}=await import('/src/player-state/service.mjs');
  const {createWorldNavigation,WORLD_MAPS}=await import('/src/exploration/world.mjs');
  const {markHelpSeen}=await import('/src/player-state/discovery.mjs');
  const namespace='wandao.player.u4.discovery.test.'+crypto.randomUUID();
  const check=(x,m)=>{if(!x)throw Error(m)};
  let repo=await openPlayerRepository({namespace,initialState:freshPlayerState()});repo.close();
  await new Promise((resolve,reject)=>{const req=indexedDB.open(namespace);req.onsuccess=()=>{const db=req.result,tx=db.transaction('snapshot','readwrite'),os=tx.objectStore('snapshot'),q=os.get('single');q.onsuccess=()=>{const record=q.result,s=record.current.body.state;s.version=5;delete s.collections.discovered;delete s.settings.helpSeen;s.resources.gold=99;s.settings.exploreGender='female';record.current.body.receipts.a={kind:'world-enter-scene',fingerprint:'historical-test',result:{result:{mapId:'academy-02',sceneId:'bg-02-02'}}};record.current.checksum=checksum(record.current.body);os.put(record,'single');};tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error);};req.onerror=()=>reject(req.error);});
  repo=await openPlayerRepository({namespace});let s=(await repo.read()).state;
  check(s.version===6&&s.settings.exploreGender==='female'&&s.resources.gold===99,'migration failed');check(s.collections.discovered.scenes.join()==='bg-02-02','receipt backfill failed');
  let service=createPlayerService({repo,autoSample:false});await service.open();
  const nav=createWorldNavigation(service);await nav.travel('academy-01');
  const door=WORLD_MAPS.find(m=>m.id==='academy-01').doors.find(d=>d.kind==='scene');
  const pose=makeLocation('academy-01',door.x,door.y,'down');
  await nav.enterScene(door.id,pose);const scene=nav.getScene().id;await nav.exitScene();await nav.enterScene(door.id,pose);
  check(service.getSnapshot().state.collections.discovered.scenes.includes(scene),'world transaction failed');
  check(service.getSnapshot().state.collections.discovered.scenes.length===2,'duplicate scene');
  check(await markHelpSeen(service,'resources'),'first help');check(!await markHelpSeen(service,'resources'),'repeat help');
  const exported=await service.exportSave();const parsed=parseExport(exported,{expectedScope:'isolated-test'});
  await service.dispose();repo=await openPlayerRepository({namespace});s=(await repo.read()).state;repo.close();
  check(JSON.stringify(s.collections.discovered)===JSON.stringify(parsed.state.collections.discovered),'reopen mismatch');
  check(s.settings.helpSeen.keys.join()==='resources','help persistence');
  return {version:s.version,scenes:s.collections.discovered.scenes,help:s.settings.helpSeen.keys,actualReceiptCount:Object.values(parsed.receipts).filter(r=>r.kind==='world-enter-scene').length};
 });
 console.log(JSON.stringify({browser:browser.version(),evidence},null,2));
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
