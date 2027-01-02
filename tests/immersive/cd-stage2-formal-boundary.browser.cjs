// Final source-local official entry test. Each browser profile is empty and
// disposable. The canvas probe observes actual image draws, never changes
// sprite configuration, battle outcome or the saved record.
const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),directory=process.env.P5_ACTIVITY_EVIDENCE||'/tmp/p5-activity';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error('invalid path');res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file))}catch{res.writeHead(404).end()}});
(async()=>{await fs.mkdir(directory,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/web/game/index.html';const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await context.newPage();const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
const state=()=>page.evaluate(async()=>{const {peekPlayerRepository,FORMAL_NAMESPACE}=await import('/src/player-state/repository.mjs');return (await peekPlayerRepository(FORMAL_NAMESPACE))?.state;});const click=n=>page.getByRole('button',{name:n,exact:true}).click();
try{await page.goto(url);await click('開始新遊戲');await click('女主角');await page.locator('[data-imm-shortcut=map]').waitFor();if(await page.getByRole('button',{name:'知道了',exact:true}).isVisible())await click('知道了');
const initial=await state();assert.deepEqual(initial.skills,{});assert(!initial.settings.progressionFixture&&!initial.settings.explorationFixture);
if(process.env.CD2_TABS==='1'){
 const second=await context.newPage();await second.goto(url);await second.getByRole('button',{name:'接管遊戲進度',exact:true}).waitFor({timeout:30000});
 await second.screenshot({path:path.join(directory,'formal-second-tab-before-takeover.png')});await second.getByRole('button',{name:'接管遊戲進度',exact:true}).click();await second.locator('[data-imm-shortcut=map]').waitFor({timeout:30000});
 await second.locator('[data-imm-shortcut=menu]').click();await second.getByRole('button',{name:'跨院傳送',exact:true}).click();await second.getByRole('button',{name:'數學學院',exact:true}).click();await second.waitForFunction(async()=>{const {peekPlayerRepository,FORMAL_NAMESPACE}=await import('/src/player-state/repository.mjs');return (await peekPlayerRepository(FORMAL_NAMESPACE)).state.location.mapId==='academy-01';});
 // A foreground checkpoint detects the replaced fence. Actual old page
 // must not move the shared save; the takeover overlay appears.
 await page.bringToFront();await page.getByRole('button',{name:'接管遊戲進度',exact:true}).waitFor({timeout:30000});assert.equal((await state()).location.mapId,'academy-01');await page.screenshot({path:path.join(directory,'formal-old-tab-blocked.png')});checks.push({case:'two actual formal tabs, explicit takeover then new owner legally travels; old tab blocked',location:(await state()).location});
 await fs.writeFile(path.join(directory,'formal-two-tabs.json'),JSON.stringify({browser:browser.version(),checks,errors},null,2));return;
}

await page.locator('[data-imm-shortcut=map]').click();await page.locator('[data-exploration-entrance=battle]').last().click();await page.locator('[data-exploration-scene-view="city-hall-battle"]').waitFor({timeout:45000});await click('挑戰校外戰鬥');await page.getByText('先習得任一具有傷害能力的主動技能，才能挑戰。',{exact:true}).waitFor({timeout:30000});const blocked=await state();assert.equal(blocked.activity,null);assert.deepEqual(blocked.battle,initial.battle);assert.deepEqual(blocked.skills,{});await page.screenshot({path:path.join(directory,'formal-zero-battle-guard.png')});checks.push({case:'actual formal entry -> hall -> battle requires owned damage skill; no spend',skills:blocked.skills,battle:blocked.battle,location:blocked.location});
await click('返回探索');await page.locator('[data-exploration-return]').click();await page.locator('[data-imm-shortcut=map]').waitFor();await page.reload();await page.locator('[data-imm-shortcut=map]').waitFor();assert.deepEqual((await state()).skills,{});assert.equal((await state()).settings.exploreGender,'female');
// Deliberate negative test: mutate a test browser's own legitimate save to a
// checksum-valid yet semantically invalid snapshot while app is unloaded.
// No malformed state is used as gameplay input, grant or settlement evidence.
await page.goto('about:blank');const probe=await context.newPage();await probe.goto(url.replace('/web/game/index.html','/tests/immersive/cd-stage2-empty.html'));const result=await probe.evaluate(async()=>{
 const {FORMAL_NAMESPACE,checksum,peekPlayerRepository}=await import('/src/player-state/repository.mjs');const {inspectFormalEntry}=await import('/src/immersive/formal-entry.mjs');
 const db=await new Promise((ok,fail)=>{const req=indexedDB.open(FORMAL_NAMESPACE);req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)});
 const record=await new Promise((ok,fail)=>{const tx=db.transaction('snapshot','readonly'),r=tx.objectStore('snapshot').get('single');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
 const write=async r=>new Promise((ok,fail)=>{const tx=db.transaction('snapshot','readwrite');tx.objectStore('snapshot').put(r,'single');tx.oncomplete=ok;tx.onabort=()=>fail(tx.error);});const outcomes=[];
 for(const [type,mutate] of [['unknown equipped ID',s=>s.gear.equipped.weapon='bad-weapon'],['unknown active residence',s=>s.appearance.residenceId='not-owned'],['structurally valid invalid gear inventory',s=>s.gear.inventory['bad-weapon']={}],['structurally valid unknown owned outfit',s=>s.appearance.outfits.push('outfit-99-99')],['isolated fixture flag',s=>s.settings.progressionFixture='cdv-v1']]){
  const bad=structuredClone(record);mutate(bad.current.body.state);bad.current.checksum=checksum(bad.current.body);await write(bad);let genericAccepted=false;try{genericAccepted=!!(await peekPlayerRepository(FORMAL_NAMESPACE))}catch{}const outcome=await inspectFormalEntry();outcomes.push({type,genericAccepted,kind:outcome.kind,error:outcome.error});
 }
 await write(record);db.close();return outcomes;
});assert(result.every(x=>x.kind==='corrupt'));assert(result.filter(x=>x.genericAccepted).length===3);checks.push({case:'formal preflight catches checksum-valid but invalid semantic states',result});assert.deepEqual(errors,[]);await fs.writeFile(path.join(directory,'formal-entry-boundary.json'),JSON.stringify({browser:browser.version(),checks,errors},null,2));console.log(checks);
}finally{await context.close();await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1)})
