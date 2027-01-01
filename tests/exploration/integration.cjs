/* AB-02 / AB-03 independent integration: real Chromium/IndexedDB, original world data,
 * actual public explorer controls. All engine-only setup is confined to a separate
 * disposable .test namespace and browser context, not a player-visible tool.
 * Usage: CHROMIUM_EXECUTABLE=/path/chrome PLAYWRIGHT_MODULE=playwright node tests/exploration/integration.cjs
 * AB03_FULL=1 adds failure/retry, synchronized actual kills, manual input, takeover and close/reopen through one persistent browser context.
 * AB02_BASE optionally targets a separately built development-center URL for UI only.
 */
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const fs=require('node:fs/promises'); const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const ROOT=path.resolve(__dirname,'../..');
const AB03=process.env.AB03_FULL==='1';
const OUT=process.env.AB03_EVIDENCE||process.env.AB02_EVIDENCE||(AB03?'/tmp/ab03-independent':'/tmp/ab02-independent');
const fail=e=>String(e.stack||e);
const type=new Map([['.mjs','text/javascript;charset=utf-8'],['.js','text/javascript;charset=utf-8'],['.json','application/json;charset=utf-8'],['.html','text/html;charset=utf-8'],['.css','text/css;charset=utf-8'],['.webp','image/webp'],['.png','image/png'],['.jpg','image/jpeg'],['.svg','image/svg+xml'],['.mp3','audio/mpeg'],['.wav','audio/wav'],['.ogg','audio/ogg'],['.m4a','audio/mp4']]);
function serve(root){return createServer(async(req,res)=>{
 try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/_ab02_engine_only.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset=utf-8><main>AB-02 local integration tests only</main>')}
  let filename=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!filename.startsWith(root+path.sep)&&filename!==root)throw Error('invalid path');let st=await fs.stat(filename);if(st.isDirectory())filename=path.join(filename,'index.html');
  const b=await fs.readFile(filename);res.setHeader('Content-Type',type.get(path.extname(filename))||'application/octet-stream');res.end(b);
 }catch{res.writeHead(404);res.end('not found')}
})}
const profiles=[{name:'desktop',width:1280,height:900,touch:false},{name:'portrait',width:390,height:844,touch:true},{name:'landscape',width:844,height:390,touch:true}];
const mechanicsError=[];
async function engine(browser,origin){
 const ctx=await browser.newContext();const pg=await ctx.newPage();pg.on('pageerror',e=>mechanicsError.push(String(e)));await pg.goto(origin+'/_ab02_engine_only.html');
 const result=await pg.evaluate(async()=>{
  const {openPlayerRepository,FORMAL_NAMESPACE,AB02_NAMESPACE}=await import('/src/player-state/repository.mjs');
  const {createPlayerService}=await import('/src/player-state/service.mjs');
  const {freshPlayerState}=await import('/src/player-state/model.mjs');
  const {WORLD_MAPS,getWorldMap,travelDestinations,getScene,assertWorldLocation,createWorldNavigation}=await import('/src/exploration/world.mjs');
  const {Movement}=await import('/src/main-city/movement.mjs');
  const {beginActivity,interruptActivity}=await import('/src/player-state/activities.mjs');
  const expect=(v,m)=>{if(!v)throw new Error(m)};const sort=x=>Array.isArray(x)?x.map(sort):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])])):x;const eql=(a,b,m)=>expect(JSON.stringify(sort(a))===JSON.stringify(sort(b)),m+': '+JSON.stringify(a)+' / '+JSON.stringify(b));
  const no=async(fn,m)=>{let failed=false;try{await fn()}catch{failed=true}expect(failed,m)};
  const ns=AB02_NAMESPACE;/* isolated fresh context */
  let repo=await openPlayerRepository({namespace:ns,initialState:freshPlayerState()});
  const owner='ab02-independent';let svc=createPlayerService({repo,owner,autoSample:false});await svc.open();let nav=createWorldNavigation(svc);
  const maps=travelDestinations();expect(maps.length===41,'all 40 academy destinations + radial');expect(WORLD_MAPS.length===41,'not 41 actual world maps');expect(new Set(maps.map(x=>x.mapId)).size===41,'duplicate world map IDs');
  const seenAcademies=[],seenScenes=new Set(),entrances=[];
  let idx=0;
  // Setup exact legal door pose through the very same navigation service. This does
  // not claim 120 real-time UI walks; those are representative browser checks below.
  for(const destination of maps.filter(x=>x.mapId!=='radial')){
   const map=getWorldMap(destination.mapId);expect(map.id===destination.mapId,'incorrect map authority');
   await nav.travel(destination.mapId);const cur=nav.getLocation();eql(cur,destination.entrance,'canonical arrival '+map.id);const m=new Movement(map);
   expect(m.isLegal(cur.x,cur.y),'illegal destination '+map.id);expect(cur.sceneId===null,'destination not outdoor');expect(m.speed===180,'changed school speed');
   const gate=map.doors.find(x=>x.kind==='exit');expect(gate&&Math.hypot(gate.x-cur.x,gate.y-cur.y)<=160,'destination not near legal common gateway '+map.id);
   expect(map.doors.filter(x=>x.kind==='scene').length===3,'not 3 formal entrances');seenAcademies.push(map.id);
   for(const door of map.doors.filter(d=>d.kind==='scene')){
    expect(m.isLegal(door.x,door.y),'illegal scene entrance '+map.id+':'+door.id);
    const pose={mapId:map.id,x:door.x,y:door.y,direction:['left','up','right','down'][idx++%4]};
    await nav.savePose(pose);await svc.flushLocation(); // low-level test setup only, no public UI teleport
    try{await nav.travel(map.id)}catch{}; // rejection or exact no-op; never return to same-map entrance
    eql(nav.getLocation(),{...pose,sceneId:null},'same-map travel moved player');
    await nav.enterScene(door.id,pose);const entered=nav.getLocation();
    expect(entered.mapId===map.id&&entered.sceneId,'wrong scene location '+map.id+':'+door.id);
    const info=nav.getScene(entered)||getScene(entered);expect(info&&info.doorId===door.id,'wrong door mapping '+map.id+':'+door.id);seenScenes.add(entered.sceneId);
    eql({x:entered.x,y:entered.y,direction:entered.direction},{x:pose.x,y:pose.y,direction:pose.direction},'enter changed source pose');
    await no(()=>nav.travel('radial'),'travel while inside a scene');
    await nav.exitScene();eql(nav.getLocation(),{...pose,sceneId:null},'exact scene return');
    entrances.push({mapId:map.id,doorId:door.id,sceneId:entered.sceneId,x:pose.x,y:pose.y});
   }
   await nav.travel('radial');eql(nav.getLocation(),maps.find(x=>x.mapId==='radial').entrance,'return city canonical entrance');
  }
  expect(seenAcademies.length===40&&seenScenes.size===120,'incomplete exhaustive mapping');
  // The three intentionally isolated NPC fixtures have fixed placements and
  // real proximity validation. Their coordinate setup is also local-only.
  const fixtureNav=createWorldNavigation(svc,{fixtureNpcs:true});
  const npcs=[];
  for(const mapId of ['academy-01','academy-02']){
   await fixtureNav.travel(mapId);const list=await fixtureNav.getNpcs();expect(list.length===(mapId.endsWith('01')?2:1),'wrong fixture count');
   const m=new Movement(getWorldMap(mapId));
   expect((await nav.getNpcs()).length===0,'fixture leak without explicit flag');
   for(const npc of list){
    expect(m.isLegal(npc.x,npc.y),'NPC illegal fixed point');const candidate=[[32,0],[-32,0],[0,32],[0,-32],[24,24],[-24,24],[24,-24],[-24,-24]].map(([dx,dy])=>({x:npc.x+dx,y:npc.y+dy})).find(p=>m.isLegal(p.x,p.y)&&m._clear(p,npc));
    expect(!!candidate,'NPC no legal approach '+npc.id);
    const pose={mapId,...candidate,direction:'down'};
    fixtureNav.savePose(pose);await svc.flushLocation();
    const v=await fixtureNav.interactNpc(npc.id,pose);expect(v.npc.id===npc.id,'wrong interacted NPC');expect(v.mode===(npc.actions.length===0?'dialogue':npc.actions.length===1?'direct':'select'),'incorrect single/multi behavior '+npc.id);
    expect(v.npc.x===npc.x&&v.npc.y===npc.y,'NPC moved on interaction');expect(v.dialogue.length>0,'missing general NPC dialogue');
    npcs.push({id:npc.id,mapId,mode:v.mode,x:npc.x,y:npc.y});
   }
   await fixtureNav.travel('radial');
  }
  // Navigation must reject unknown/wrong map, arbitrary in-map coordinate, and activity lock.
  await no(()=>nav.travel('academy-99'),'unknown map accepted');
  await nav.travel('academy-01');const dest=nav.getLocation();await no(()=>nav.savePose({mapId:dest.mapId,x:-1,y:-1,direction:'up'}),'illegal pose accepted');
  expect(nav.getLocation().x===dest.x,'illegal pose corrupted position');
  await svc.command('ab02-independent-study-lock',null,s=>beginActivity(s,{id:'ab02-independent-study-lock',type:'study',payload:{count:1,axes:['推理','感知','操控'],results:[false]}}));
  await no(()=>nav.travel('radial'),'locked study allowed travel');
  await no(()=>nav.savePose({mapId:dest.mapId,x:dest.x,y:dest.y,direction:'left'}),'locked study allowed movement');
  await svc.command('ab02-independent-study-interrupt',null,s=>interruptActivity(s,s.activity.id));expect(svc.getSnapshot().state.activity?.type==='study','locked study disappeared');
  await svc.dispose();repo=await openPlayerRepository({namespace:ns});svc=createPlayerService({repo,owner,autoSample:false});await svc.open();nav=createWorldNavigation(svc);
  expect(svc.getSnapshot().state.activity?.type==='study','locked study not restored by actual IDB');eql(nav.getLocation(),dest,'reload changed saved location');
  expect(!(await indexedDB.databases()).some(x=>x.name===FORMAL_NAMESPACE),'formal save created in isolated integration');await svc.dispose();
  return {namespace:ns,maps:seenAcademies.length,scenes:seenScenes.size,entrances,npcs,lockedReload:true};
 });
 await ctx.close();assert.deepEqual(mechanicsError,[]);return result;
}

async function publicState(page){
 return page.evaluate(async()=>{
  const names=(await indexedDB.databases()).map(x=>x.name).filter(Boolean);
  const dbname=names.find(x=>x.startsWith('wandao.player.')&&x.includes('.test.')&&x.includes('ab02'));
  if(!dbname)return {names,state:null};
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open(dbname,1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  try {const rec=await new Promise((resolve,reject)=>{const tx=db.transaction('snapshot','readonly'),r=tx.objectStore('snapshot').get('single');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return {names,namespace:dbname,owner:rec.owner,fence:rec.fence,revision:rec.revision,state:rec.current.body.state,receipts:rec.current.body.receipts};}finally{db.close()}
 });
}
const waitState=async(page,predicate,msg,ms=60000)=>{
 const t=Date.now();while(Date.now()-t<ms){let s=await publicState(page);if(s.state&&predicate(s.state,s))return s;await new Promise(r=>setTimeout(r,120))}throw Error(msg);
};
const eqlLocation=(actual,expected,msg)=>assert.deepEqual(actual,expected,msg);

// UI test body authored against the final user-facing labels, not debug controls.
async function play(browser,base,profile){
 const ctx=await browser.newContext({viewport:{width:profile.width,height:profile.height},hasTouch:profile.touch,isMobile:profile.touch,deviceScaleFactor:1,acceptDownloads:true});
 let page=await ctx.newPage();const errors=[],http=[], checks=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico')&&!r.url().endsWith('/release-info.json'))http.push([r.status(),r.url()])});
 const record=async(name,fn)=>{const value=await fn();checks.push({name,ok:true,value});console.log(profile.name,name,'PASS');return value};
 try{
  await page.goto(base+'#exploration');
  const root=page.locator('#exploration-workshop');
  const stats=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getExploration());
  const awaitStats=async pred=>{const deadline=Date.now()+60000;while(Date.now()<deadline){const s=await stats();if(s&&pred(s))return s;await page.waitForTimeout(150)}throw Error('exploration stats not ready')};
  const audioSnapshot=async()=>{
   const s=await stats();return {map:s?.map?.audio??null,activity:s?.activityView?.audio??null};
  };
  const snap=async(name)=>{await page.screenshot({path:path.join(OUT,profile.name+'-'+name+'.png')});};
  const btn=name=>root.getByRole('button',{name,exact:true});
  const activity=root.locator('.exploration-activity');
  // New fixture opening story auto-accepts after its dialogue; no manual acceptance switch.
  const beginNormal=async(label)=>{const start=btn(label),opening=btn('繼續'),deadline=Date.now()+55000;while(Date.now()<deadline){if(await start.isVisible()){try{await start.click({timeout:2000});return;}catch(e){if((await stats())?.activity)return;}}else if(await opening.isVisible()){try{await opening.click({timeout:1800});}catch(e){/* Normal auto-accept can replace this button while a trusted click is in flight. */}}await page.waitForTimeout(120);}throw Error('Opening did not expose '+label);};
  const returnActivity=async()=>await btn('返回探索').click();
  await root.locator('[data-exploration-map]').waitFor({timeout:45000});await awaitStats(s=>s.ready);
  await record('exploration mounted, isolated save and visible main city',async()=>{
   const s=await waitState(page,x=>x.location.mapId==='radial','new isolated save not created');
   assert(!s.names.includes('wandao.player.formal.v1'));assert.equal(s.state.quotas.story.points,100);assert.equal(s.state.quotas.study.points,100);
   assert.equal(await root.getByText(/強制成功|故障注入|虛擬時鐘|強制結果|存檔內部資料修改/).count(),0);
   if(AB03){const details=root.locator('[data-exploration-task-progress]');await details.locator('summary').click();assert.equal(await details.locator('[data-task-status=available]').count(),2);await details.locator('summary').click();}
   await snap('city');return {namespace:s.namespace,stats:await stats()};
  });
  const travel=async(mapId)=>{
   const select=root.locator('[data-exploration-map]');
   const opts=await select.locator('option').evaluateAll(os=>os.map(o=>({value:o.value,label:o.textContent})));
   assert.equal(new Set(opts.filter(o=>/^academy-(0[1-9]|[1-3][0-9]|40)$/.test(o.value)).map(x=>x.value)).size,40,'not all 40 academy destination controls');
   await select.selectOption(mapId);
   const b=root.locator('[data-exploration-travel]');await b.click();
   return waitState(page,x=>x.location.mapId===mapId&&x.location.sceneId===null&&!x.activity,'destination timeout '+mapId);
  };
  const scene=async(doorId)=>{
   const b=root.locator('[data-exploration-entrance="'+doorId+'"]').first();await b.click();
   return waitState(page,x=>x.location.sceneId!==null&&!x.activity,'scene entry timeout '+doorId,45000);
  };
  const npc=async(id)=>{await root.locator('[data-exploration-npc="'+id+'"]').first().click();};
  const proveTaskBattles=async(completeOverview=true)=>record('two isolated task battle routes synchronize actual enemy kills',async()=>{
    await awaitStats(s=>s.ready&&s.screen==='map');const fixedBefore=(await stats()).map.worldNpcs;const before=await publicState(page);
    await npc('ab02-fixture-math-contact');await btn('任務戰鬥甲').click({timeout:45000});await beginNormal('開始任務戰鬥');
    const started=await waitState(page,x=>x.activity?.type==='task-battle','task battle A missing');const a=started.state.activity;
    assert.equal(a.payload.taskPointId,'battle-a');const aId=a.payload.taskId;const pointA=s=>s.tasks[aId]?.points[a.payload.taskPointId];
    // Reload immediately after the durable activity locks, before the first
    // actual enemy kill; this exercises interrupted-point recovery without
    // altering a result or setting a test-only control.
    await page.reload();const interrupted=await waitState(page,x=>!x.activity,'task battle A did not discard incomplete round');
    assert.equal(interrupted.state.quotas.story.points,before.state.quotas.story.points);assert.equal(pointA(interrupted.state).status,'entered');eqlLocation(interrupted.state.location,a.returnPoint,'task battle interruption drift');
    assert.equal(pointA(interrupted.state).kills,0,'A must be entered prior to any kill for atomic simultaneous proof');
    await npc('ab02-fixture-math-contact');await btn('任務戰鬥乙').click({timeout:45000});await beginNormal('開始任務戰鬥');
    const b=await waitState(page,x=>x.activity?.type==='task-battle','task battle B missing');const active=b.state.activity,bId=active.payload.taskId,pointB=s=>s.tasks[bId]?.points[active.payload.taskPointId];
    assert.notEqual(aId,bId,'task battle fixture must include two different routes');assert.equal(active.payload.sceneId,a.payload.sceneId);assert.equal(active.payload.enemyId,a.payload.enemyId);
    await activity.locator('.exploration-battle-canvas').waitFor({timeout:45000});await snap('task-battle');
    const done=await waitState(page,x=>!x.activity&&pointA(x)?.status==='completed'&&pointB(x)?.status==='completed','two entered same-scene tasks did not complete',45000);
    assert.equal(done.state.quotas.story.points,before.state.quotas.story.points-2);assert.equal(pointA(done.state).kills,5);assert.equal(pointB(done.state).kills,5);
    const event=Object.entries(done.receipts).find(([id,r])=>r.kind==='activity-kill'&&r.result?.result?.applied?.completed?.length===2);
    assert(event,'no single persisted kill receipt completed both different task routes');assert.equal(new Set(event[1].result.result.applied.completed.map(x=>x.taskId)).size,2);
    eqlLocation(done.state.location,active.returnPoint,'task battle B return drift');await btn('返回探索').waitFor({timeout:45000});
    const hud=activity.locator('[data-task-battle-progress]');await hud.waitFor();const detail=await hud.innerText();assert(detail.includes('砂耳咕嚕 5／5')&&detail.includes('學院巡訪練習 5／5')&&!detail.includes('／220'),'task battle must show designated enemy and synchronized point progress, not unrelated roster count: '+detail);await snap('task-battle-result');await returnActivity();
    await awaitStats(s=>s.ready&&s.screen==='map');const fixedAfter=(await stats()).map.worldNpcs;assert.deepEqual(fixedAfter.map(x=>({id:x.id,x:x.x,y:x.y})),fixedBefore.map(x=>({id:x.id,x:x.x,y:x.y})),'NPC moved after task progress');
    const details=root.locator('[data-exploration-task-progress]');if(!await details.evaluate(d=>d.open))await details.locator('summary').click();assert.equal(await details.locator('[data-task-status=completed]').count(),completeOverview?2:1,'public task overview does not show correct completed routes');await snap('completed-task-overview');
    return {taskA:aId,taskB:bId,killsA:pointA(done.state).kills,killsB:pointB(done.state).kills,quotaBefore:before.state.quotas.story.points,quotaAfter:done.state.quotas.story.points,atomicKillReceipt:event[0],npcPoseUnchanged:true,hud:detail};
   });
  await record('global travel control and 40 academy destinations',async()=>{
   const t=await travel('academy-01');await awaitStats(s=>s.ready&&s.map?.mapId==='academy-01');await snap('math');return {location:t.state.location};
  });
  if(process.env.AB03_HUD_ONLY==='1'){await proveTaskBattles(false);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);return {profile,checks,errors,http};}
  if(AB03)await record('actual drag movement uses the same save pose and input authority',async()=>{
   const canvas=root.locator('canvas.city-canvas');await canvas.scrollIntoViewIfNeeded();const before=await stats();const b=await canvas.boundingBox();const x=b.x+b.width*.45,y=Math.min(profile.height-80,Math.max(100,b.y+b.height*.45));
   if(profile.touch){const cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-62,id:1}]});await page.waitForTimeout(700);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
   else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y-62,{steps:3});await page.waitForTimeout(700);await page.mouse.up();}
   await page.waitForTimeout(200);const after=await stats();assert(before.map.position.y-after.map.position.y>60,'actual manual upward movement did not advance');assert.equal(after.location.sceneId,null);
   const saved=await waitState(page,s=>Math.abs(s.location.y-after.map.position.y)<.1,'manual location not saved');assert.equal(saved.state.location.direction,after.map.direction);await snap('manual');return {from:before.map.position,to:after.map.position,touch:profile.touch,saved:saved.state.location};
  });
  // This initial default must be a real movement through the actual scene door.
  await record('study scene entrance and exact return',async()=>{
   const entered=await scene('math-proof');await root.locator('[data-exploration-scene-view]').waitFor();await snap('scene');
   await record('original and panorama tools',async()=>{
    const original=btn('原圖');await original.waitFor({timeout:30000});await page.waitForFunction(()=>[...document.querySelectorAll('#exploration-workshop button')].some(b=>b.textContent==='原圖'&&!b.disabled),null,{timeout:30000});
    await original.click();await btn('環景').click();return {scene:entered.state.location.sceneId};
   });
   if(profile.name==='desktop'){
    const saved=entered.state.location;await page.reload();await root.locator('[data-exploration-location]').waitFor({timeout:45000});
    eqlLocation((await waitState(page,x=>x.location.sceneId===saved.sceneId,'scene reload lost scene')).state.location,saved,'scene reload changed pose');
    await root.locator('[data-exploration-scene-view]').waitFor({timeout:45000});
   }
   await record('study lock, settlement and exact activity return',async()=>{
    await btn('開始研習').click();const start=root.locator('.study-shell').getByRole('button',{name:'開始研習',exact:true});await start.waitFor({timeout:45000});
    const count=root.locator('.study-shell').getByLabel('研習次數');await count.selectOption(profile.name==='desktop'?'2':'1');
    await start.click({timeout:45000});
    const locked=await waitState(page,x=>x.activity?.type==='study','study not durably locked');const a=locked.state.activity,pre=locked.state.abilities;
    assert.equal(locked.state.quotas.study.points,100-a.payload.count);
    if(profile.name==='desktop'){
     // Switching to another public route is blocked while study is locked.
     await page.locator('a[data-nav=home]').click();await page.waitForTimeout(300);assert.equal(new URL(page.url()).hash,'#exploration','locked study escaped via route');
     // Reload preserves precharged original outcomes even if the requested route is home.
     await page.goto(base+'#home');await page.reload();const resume=root.getByRole('button',{name:'繼續研習',exact:true});
     await resume.waitFor({timeout:45000});const saved=await publicState(page);assert.deepEqual(saved.state.activity.payload,a.payload);assert.equal(saved.state.quotas.study.points,locked.state.quotas.study.points);
     await snap('study-lock');await resume.click();
    }
    await page.waitForTimeout(1400);const during=await audioSnapshot();
    const done=await waitState(page,x=>x.activity===null,'study not settled after normal animation',30000);
    const expected=structuredClone(pre);for(const great of a.payload.results)a.payload.axes.forEach((axis,i)=>expected[axis]+=(i===0?3:1)*(great?2:1));
    assert.deepEqual(done.state.abilities,expected,'study result mismatched locked outcome');assert.equal(done.state.quotas.study.points,locked.state.quotas.study.points);
    eqlLocation(done.state.location,entered.state.location,'study activity failed exact scene return');
    await snap('study-result');await returnActivity();await root.locator('[data-exploration-scene-view]').waitFor({timeout:45000});return {count:a.payload.count,quota:done.state.quotas.study.points,audioDuring:during,audioAfter:await audioSnapshot()};
   });
   await btn('返回原探索位置').click();const after=await waitState(page,x=>x.location.sceneId===null,'scene exit timeout');
   eqlLocation(after.state.location,{...entered.state.location,sceneId:null},'scene return drift');
   return {in:entered.state.location,out:after.state.location,audio:await audioSnapshot()};
  });
  if(process.env.AB02_STUDY_ONLY==='1'){assert.deepEqual(errors,[]);assert.deepEqual(http,[]);return {profile,checks,errors,http}}
  if(profile.name==='desktop'){
   await record('single NPC, interrupted quiz redraw, successful completion exactly once',async()=>{
    await npc('ab02-fixture-math-guide');await beginNormal('開始問答');
    const a=await waitState(page,x=>x.activity?.type==='task-quiz','quiz did not start');
    const before=a.state.quotas.story.points;const first=a.state.activity;
    if(AB03)assert.equal(a.state.tasks[first.payload.taskId].accepted,true,'opening dialogue did not accept the isolated task');
    await activity.locator('[data-option]').first().click();
    await page.reload();await waitState(page,x=>x.activity===null,'quiz lock retained on reload');
    const retryState=await publicState(page);assert.equal(retryState.state.quotas.story.points,before);
    eqlLocation(retryState.state.location,first.returnPoint,'interrupted quiz did not return exact pose');
    await npc('ab02-fixture-math-guide');await beginNormal('開始問答');
    let next=await waitState(page,x=>x.activity?.type==='task-quiz','quiz restart missing');
    assert.notEqual(next.state.activity.id,first.id);assert.equal(next.state.quotas.story.points,before);
    const {getQuizTheme}=await import('../../src/interaction/quiz/batch1-quiz.mjs');
    const bank=getQuizTheme('01').bank,seen=new Set();
    if(AB03)await record('normal quiz failure has no debit and retries a fresh attempt',async()=>{
     const attempt=next.state.activity;
     for(let i=0;i<10;i++){
      await activity.getByRole('heading',{name:new RegExp('第 '+(i+1)+'／10 題')}).waitFor();
      const prompt=await activity.locator('.exploration-quiz-prompt').innerText(),known=bank.find(q=>q.prompt===prompt);assert(known);
      await activity.getByRole('button',{name:known.options[(known.correctIndex+1)%4],exact:true}).click();await btn(i===9?'查看結果':'下一題').click();
     }
     const failed=await waitState(page,x=>!x.activity,'quiz failure did not settle');assert.equal(failed.state.quotas.story.points,before);assert.equal(failed.state.tasks[attempt.payload.taskId].points[attempt.payload.taskPointId].status,'entered');
     eqlLocation(failed.state.location,attempt.returnPoint,'failed quiz return drift');await snap('quiz-failed');await btn('重新挑戰').click();
     next=await waitState(page,x=>x.activity?.type==='task-quiz','failed quiz retry unavailable');assert.notEqual(next.state.activity.id,attempt.id);assert.equal(next.state.quotas.story.points,before);
     return {wrongAnswers:10,quotaBefore:before,quotaAfterFailure:failed.state.quotas.story.points,newAttempt:next.state.activity.id};
    });
    for(let i=0;i<10;i++){
     const heading=activity.getByRole('heading',{name:new RegExp('第 '+(i+1)+'／10 題')});await heading.waitFor();
     const prompt=await activity.locator('.exploration-quiz-prompt').innerText();const known=bank.find(q=>q.prompt===prompt);assert(known,'not a known representative question');assert(!seen.has(prompt),'duplicate question in session');seen.add(prompt);
     await activity.getByRole('button',{name:known.options[known.correctIndex],exact:true}).click();
     await btn(i===9?'查看結果':'下一題').click();
    }
    const done=await waitState(page,x=>x.activity===null&&x.quotas.story.points===before-1,'successful quiz not atomically settled');
    eqlLocation(done.state.location,next.state.activity.returnPoint,'quiz completion drift');await snap('quiz-result');await returnActivity();
    await page.reload();assert.equal((await waitState(page,x=>!x.activity,'quiz reload')).state.quotas.story.points,before-1);
    return {correct:10,unique:seen.size,quotaBefore:before,quotaAfter:done.state.quotas.story.points};
   });
   await record('multi NPC genuine challenge and narrative',async()=>{
    await npc('ab02-fixture-math-contact');await btn('挑戰試玩').click({timeout:45000});await beginNormal('開始挑戰');
    let a=await waitState(page,x=>x.activity?.type==='task-challenge','challenge not started');
    if(AB03)await record('unfinished challenge interruption preserves completed tasks and quota',async()=>{
     await activity.locator('[data-cell]').first().waitFor();const initialBoard=await activity.locator('[data-cell]').evaluateAll(es=>es.map(e=>e.getAttribute('aria-pressed')));
     const old=a.state.activity,oldQuota=a.state.quotas.story.points;
     // Interrupt an unfinished challenge without manufacturing success.
     await btn('暫時離開').click();const interrupted=await waitState(page,x=>!x.activity,'challenge interruption not committed');
     assert.equal(interrupted.state.quotas.story.points,oldQuota);assert.equal(interrupted.state.tasks[old.payload.taskId].points[old.payload.taskPointId].status,'entered');eqlLocation(interrupted.state.location,old.returnPoint,'challenge interruption drift');
     await npc('ab02-fixture-math-contact');await btn('挑戰試玩').click({timeout:45000});await beginNormal('開始挑戰');
     a=await waitState(page,x=>x.activity?.type==='task-challenge','challenge retry missing');assert.notEqual(a.state.activity.id,old.id);
     await activity.locator('[data-cell]').first().waitFor();assert.deepEqual(await activity.locator('[data-cell]').evaluateAll(es=>es.map(e=>e.getAttribute('aria-pressed'))),initialBoard);
     return {quota:oldQuota,oldActivity:old.id,retry:a.state.activity.id};
    });
    await activity.locator('[data-target]').first().waitFor();const target=await activity.locator('[data-target]').evaluateAll(es=>es.map(e=>e.classList.contains('lit')||e.getAttribute('aria-pressed')==='true'));
    const initial=await activity.locator('[data-cell]').evaluateAll(es=>es.map(e=>e.getAttribute('aria-pressed')==='true'));
    assert.equal(target.length,9);assert.equal(initial.length,9);
    const flip=(cells,i)=>cells.map((v,k)=>k===i||Math.abs(Math.floor(k/3)-Math.floor(i/3))+Math.abs(k%3-i%3)===1?!v:v);
    let witness=null;
    for(let bits=0;bits<512;bits++){let v=initial.slice(),moves=[];for(let i=0;i<9;i++)if(bits&(1<<i)){v=flip(v,i);moves.push(i)}if(v.every((x,i)=>x===target[i])){witness=moves;break}}
    assert(witness?.length,'actual visible challenge has no legal witness');
    for(const [step,i] of witness.entries()){const cell=activity.locator('[data-cell="'+i+'"]');await cell.click();if(step<witness.length-1)await page.waitForTimeout(200);}
    const solved=await waitState(page,x=>!x.activity&&x.quotas.story.points===a.state.quotas.story.points-1,'legal challenge solve did not settle');
    eqlLocation(solved.state.location,a.state.activity.returnPoint,'challenge completion drift');await snap('challenge-result');await returnActivity();
    await npc('ab02-fixture-math-contact');await btn('劇情試玩').click({timeout:45000});await beginNormal('開始劇情');
    const n=await waitState(page,x=>x.activity?.type==='task-narrative','narrative not started');
    await activity.locator('.story-view-next').first().waitFor({timeout:45000});await snap('narrative');
    for(let i=0;i<12;i++){
      if(!(await publicState(page)).state.activity)break;
      const next=activity.locator('.story-view-next').first();await next.click({timeout:5000});await page.waitForTimeout(400);
    }
    const end=await waitState(page,x=>!x.activity&&x.quotas.story.points===n.state.quotas.story.points-1,'narrative did not conclude');
    eqlLocation(end.state.location,n.state.activity.returnPoint,'narrative return drift');await returnActivity();
    return {challenge:solved.state.quotas.story.points,narrative:end.state.quotas.story.points};
   });
   if(AB03)await proveTaskBattles();
  }
  await record('cross academy, NPC dialogue and return to city',async()=>{
   const a=await travel('academy-02');await awaitStats(s=>s.ready&&s.map?.mapId==='academy-02');await snap('astronomy');
   await npc('ab02-fixture-astro-guide');await root.getByText(/沿著學院道路探索吧/).waitFor({timeout:45000});
   await snap('dialogue');
   // The close control is defined by the explorer workshop; actual normal action.
   const close=root.getByRole('button',{name:/^結束對話$|^返回探索$|^關閉$/}).last();await close.click();
   const b=await travel('radial');await snap('city-return');return {academy:a.state.location,city:b.state.location,stats:await stats()};
  });
  if(profile.name==='desktop'){
   await record('contest hall, locked result reload and exactly-once rewards',async()=>{
    await awaitStats(s=>s.ready&&s.map?.mapId==='radial');const entry=await scene('contest');await root.locator('[data-exploration-scene-view]').waitFor();
    await btn('參加校內競賽').click();await btn('參加競賽').click({timeout:45000});
    const locked=await waitState(page,x=>x.activity?.type==='contest','contest lock missing');
    const a=locked.state.activity,old=locked.state.resources,lockedResult=a.payload.result;
    assert(locked.state.contest.used.includes(a.payload.contestId));assert(lockedResult.qualified,'starter representative state should qualify');
    // Reload preserves immutable draw and opportunity before playback concludes.
    await page.reload();await activity.waitFor({timeout:45000});
    const still=await waitState(page,x=>x.activity?.type==='contest','contest did not recover lock');
    assert.deepEqual(still.state.activity.payload,a.payload,'contest redrew locked outcome');
    for(const [k,v] of Object.entries(lockedResult.rewards))if(v>0)assert(still.state.resources[k]-old[k]<v,'contest prematurely gave locked rewards '+k);
    await page.waitForTimeout(2500);const during=await audioSnapshot();
    const end=await waitState(page,x=>!x.activity,'contest did not settle',60000);
    const expected=structuredClone(old);
    // Gold and materials accrue passive production in real time. Reward deltas
    // must at least include locked rewards, with no second copy on reload.
    for(const [k,v] of Object.entries(lockedResult.rewards)){assert(end.state.resources[k]>=expected[k]+v,'locked contest missing reward '+k);const passiveBound=Math.ceil(locked.state.production.rates[k]*(Math.max(0,end.state.time.wallMs-locked.state.time.wallMs)+1000)/3600000)+1;assert(end.state.resources[k]-expected[k]<=v+passiveBound,'duplicate contest reward '+k)}
    eqlLocation(end.state.location,entry.state.location,'contest return drift');
    await snap('contest-result');await returnActivity();await btn('返回原探索位置').click();
    const outside=await waitState(page,x=>!x.location.sceneId,'contest scene return failed');eqlLocation(outside.state.location,{...entry.state.location,sceneId:null},'contest outdoor drift');
    return {qualified:lockedResult.qualified,place:lockedResult.place,contestId:a.payload.contestId,rewards:lockedResult.rewards,audioDuring:during,audioAfter:await audioSnapshot()};
   });
   await record('battle hall actual 1x engine outcome and exact return',async()=>{
    await awaitStats(s=>s.ready&&s.map?.mapId==='radial');const entry=await scene('battle');await root.locator('[data-exploration-scene-view]').waitFor();
    await btn('挑戰校外戰鬥').click();await btn('開始校外戰鬥').click({timeout:45000});
    const a=await waitState(page,x=>x.activity?.type==='off-campus','battle did not start');assert.equal(a.state.activity.payload.speed,1);assert.equal(a.state.activity.payload.stage,1);
    assert.equal(await activity.getByRole('button',{name:/^2倍|^3倍|^中途退出/}).count(),0);
    await activity.locator('.exploration-battle-canvas').waitFor({timeout:45000});await page.waitForTimeout(2500);const during=await audioSnapshot();await snap('battle');
    const end=await waitState(page,x=>!x.activity,'battle outcome timeout',130000);
    assert([0,1].includes(end.state.battle.cleared));assert.equal(end.state.battle.successesToday,end.state.battle.cleared,'battle settlement or failure debit mismatch');
    eqlLocation(end.state.location,entry.state.location,'battle return drift');await snap('battle-result');await returnActivity();
    await btn('返回原探索位置').click();const outside=await waitState(page,x=>!x.location.sceneId,'battle scene return failed');eqlLocation(outside.state.location,{...entry.state.location,sceneId:null},'battle outdoor drift');
    return {cleared:end.state.battle.cleared,successesToday:end.state.battle.successesToday,audioDuring:during,audioAfter:await audioSnapshot()};
   });
   await record('save export/import with protected isolated prior progress',async()=>{
    const old=await publicState(page);
    await btn('存檔').click();const pending=page.waitForEvent('download');await btn('匯出存檔').click();const artifact=await pending;const file=path.join(OUT,'isolated-player-export.json');await artifact.saveAs(file);
    const doc=JSON.parse(await fs.readFile(file,'utf8'));assert.equal(doc.scope,'isolated-test');eqlLocation(doc.payload.state.location,old.state.location,'export position mismatch');
    const fileInput=root.getByLabel('選擇存檔檔案');await fileInput.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"corrupt":true}')});await btn('匯入存檔（覆蓋試玩進度）').click();
    await page.waitForTimeout(600);const preserved=await publicState(page);assert.deepEqual(preserved.state.tasks,old.state.tasks,'corrupt import changed completed tasks');
    await fileInput.setInputFiles(file);await btn('匯入存檔（覆蓋試玩進度）').click();await root.getByRole('dialog',{name:'試玩存檔'}).waitFor({state:'hidden',timeout:30000});
    const restored=await publicState(page);assert.deepEqual(restored.state.tasks,doc.payload.state.tasks);eqlLocation(restored.state.location,doc.payload.state.location,'restored save pose mismatch');
    return {scope:doc.scope,bytes:(await fs.stat(file)).size};
   });
   if(AB03)await record('normal second-tab takeover and close/reopen preserve one continuous player save',async()=>{
    const final=await publicState(page),oldFence=final.fence;const second=await ctx.newPage();
    const attachLogs=p=>{p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico')&&!r.url().endsWith('/release-info.json'))http.push([r.status(),r.url()])})};attachLogs(second);
    await second.goto(base+'#exploration');const secondRoot=second.locator('#exploration-workshop');await secondRoot.getByRole('button',{name:'接管遊戲進度',exact:true}).waitFor({timeout:45000});
    assert.equal((await second.evaluate(()=>window.WandaoDevelopmentCenter.getExploration())).writer,false);
    await secondRoot.getByRole('button',{name:'接管遊戲進度',exact:true}).click();const taken=await waitState(second,(s,v)=>v.fence>oldFence&&v.owner!==final.owner,'second tab did not claim new fence');
    assert.deepEqual(taken.state.tasks,final.state.tasks);eqlLocation(taken.state.location,final.state.location,'takeover changed player location');
    await page.bringToFront();const select=root.locator('[data-exploration-map]');
    if(await select.isVisible()&&await select.isEnabled()){
     try{await select.selectOption('academy-05',{timeout:1500});const go=root.locator('[data-exploration-travel]');if(await go.isEnabled())await go.click({timeout:1500});}catch{/* A stale writer's UI may switch to the read-only notice while this real input is in flight. */}
    }
    await page.waitForTimeout(1000);const stale=await publicState(page);assert.equal(stale.fence,taken.fence,'old tab reacquired writer');eqlLocation(stale.state.location,taken.state.location,'stale owner mutated world location');assert.deepEqual(stale.state.tasks,taken.state.tasks,'stale owner corrupted progress');
    await page.close();await second.close();
    const reopened=await ctx.newPage();page=reopened;attachLogs(reopened);await reopened.goto(base+'#exploration');const reopenedRoot=reopened.locator('#exploration-workshop');
    const deadline=Date.now()+45000;for(;;){const status=await reopened.evaluate(()=>window.WandaoDevelopmentCenter?.getExploration());if(status?.ready&&status.writer)break;const takeover=reopenedRoot.getByRole('button',{name:'接管遊戲進度',exact:true});if(await takeover.isVisible()){await takeover.click();}if(Date.now()>deadline)throw Error('reopened page did not restore player after natural close');await reopened.waitForTimeout(150);}
    const recovered=await publicState(reopened);eqlLocation(recovered.state.location,final.state.location,'close/reopen moved world pose');
    assert.deepEqual(recovered.state.tasks,final.state.tasks);assert.deepEqual(recovered.state.abilities,final.state.abilities);assert.deepEqual(recovered.state.battle,final.state.battle);assert.deepEqual(recovered.state.contest,final.state.contest);
    assert(recovered.state.quotas.story.points>=final.state.quotas.story.points&&recovered.state.quotas.study.points>=final.state.quotas.study.points);
    assert(!recovered.names.includes('wandao.player.formal.v1'));await reopened.screenshot({path:path.join(OUT,profile.name+'-reopened.png')});
    return {before:final.fence,takeover:taken.fence,afterReopen:recovered.fence,namespace:recovered.namespace,story:recovered.state.quotas.story.points,study:recovered.state.quotas.study.points,battle:recovered.state.battle,completed:Object.values(recovered.state.tasks).flatMap(t=>Object.values(t.points)).filter(p=>p.status==='completed').length};
   });
  }
  assert.deepEqual(errors,[],'browser page errors');assert.deepEqual(http,[],'HTTP errors'); 
  return {profile,checks,errors,http};
 }catch(e){
  try{await page.screenshot({path:path.join(OUT,profile.name+'-failure.png')});await fs.writeFile(path.join(OUT,profile.name+'-failure.json'),JSON.stringify({error:fail(e),checks,errors,http,state:await publicState(page),stats:await page.evaluate(()=>window.WandaoDevelopmentCenter?.getExploration()),body:(await page.locator('body').innerText()).slice(0,5000)},null,2));}catch{}throw e;
 }finally{await ctx.close()}
}

(async()=>{
 await fs.mkdir(OUT,{recursive:true});const server=serve(ROOT);await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,base=process.env.AB02_BASE||origin+'/web/development-center/';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const result={browser:browser.version(),timestamp:new Date().toISOString(),base,engine:null,ui:[]};
 try {
  if(process.env.AB02_SKIP_ENGINE!=='1'){result.engine=await engine(browser,origin);await fs.writeFile(path.join(OUT,'engine.json'),JSON.stringify(result.engine,null,2));console.log('engine all',result.engine.maps,result.engine.scenes)}
  if(process.env.AB02_ENGINE_ONLY!=='1')for(const p of profiles.filter(p=>!process.env.AB02_PROFILE||p.name===process.env.AB02_PROFILE)){try{result.ui.push(await play(browser,base,p))}catch(e){result.ui.push({profile:p,error:fail(e)});console.error('UI failed',p.name,e.message);process.exitCode=1;}}
 }catch(e){result.error=fail(e);console.error(e);process.exitCode=1;}
 finally{await fs.writeFile(path.join(OUT,'result.json'),JSON.stringify(result,null,2));await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
