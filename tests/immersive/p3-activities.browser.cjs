/** Actual existing activity adapters in the P1 fixed frame; no simulated result callback.
 * Only this local harness initializes a high/low test ability snapshot.
 * The public exploration route never mounts this setup page or its test data.
 * CHROMIUM_EXECUTABLE=/path/chrome PLAYWRIGHT_MODULE=playwright node tests/immersive/p3-activities.browser.cjs
 */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {createServer}=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'../..');
const mime={'.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg','.png':'image/png'};
const html='<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="/web/development-center/studio.css"><link rel=stylesheet href="/web/development-center/main-city.css"><link rel=stylesheet href="/web/development-center/study.css"><link rel=stylesheet href="/web/development-center/story-view.css"><link rel=stylesheet href="/src/exploration/activity-view.css"></head><body style="background:#0e1824;color:#ecf0f4"><main></main></body></html>';
const server=createServer(async(req,res)=>{try{if(req.url==='/_ab02_activity_only'){res.setHeader('content-type','text/html');res.end(html);return;}const filename=path.resolve(repo,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!filename.startsWith(repo+path.sep))throw Error('invalid path');res.setHeader('content-type',mime[path.extname(filename)]||'application/octet-stream');res.end(await fs.readFile(filename));}catch(e){res.statusCode=404;res.end('missing file');}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
 const errors=[],httpErrors=[],records=[];
 try{
  const page=async(ability,width,height,legacy=false)=>{
   const context=await browser.newContext({viewport:{width,height}}),p=await context.newPage();
   p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpErrors.push([r.status(),r.url()]);});
   await p.goto(origin+'/_ab02_activity_only');
   await p.evaluate(async ({ability,legacy})=>{
    const {openPlayerRepository,AB02_NAMESPACE}=await import('/src/player-state/repository.mjs');
    const {createPlayerService}=await import('/src/player-state/service.mjs');
    const {freshPlayerState,makeLocation}=await import('/src/player-state/model.mjs');
    const {getWorldMap,assertWorldLocation}=await import('/src/exploration/world.mjs');
    const {createExplorationActivities}=await import('/src/exploration/activities.mjs');
    const {mountActivityView}=await import('/src/exploration/activity-view.mjs');const {createImmersiveFrame}=await import('/src/immersive/frame.mjs');
    const map=getWorldMap('academy-01'),door=map.doors.find(x=>x.scenePath==='assets/backgrounds/01/01-02.webp');
    const l=makeLocation(map.id,door.x,door.y,'down','bg-01-02');assertWorldLocation(l);
    const s=freshPlayerState(Date.now(),l);s.settings.explorationFixture='ab02-v1';for(const k of Object.keys(s.abilities))s.abilities[k]=ability;
    const service=createPlayerService({repo:await openPlayerRepository({namespace:AB02_NAMESPACE,initialState:s})});await service.open();
    const controller=createExplorationActivities({service});
    const frame=legacy?null:createImmersiveFrame({container:document.querySelector('main'),onAudio:()=>window.test.view?.applyAudio?.()});frame?.setScreen('activity');const host=document.createElement('section');host.className='explore-activity';(frame?.stage??document.querySelector('main')).append(host);window.test={service,controller,frame,mount:async(type,ctx={})=>{
     await window.test.view?.dispose();window.test.view=await mountActivityView({container:host,sharedControls:!legacy,service,controller,repoBase:location.origin+'/',assetBase:location.origin+'/',activityType:type,context:{academyId:'01',gender:'male',...ctx},onExit:()=>{window.test.exited=true;}});
    }};
   },{ability,legacy});
   return {p,context,mount:(type,ctx)=>p.evaluate(([type,ctx])=>test.mount(type,ctx),[type,ctx]),inspect:()=>p.evaluate(()=>({save:test.service.getSnapshot().state,view:test.controller.getView(),stats:test.view.getStats()}))};
  };
  const active=await page(0,390,844),p=active.p;const evidence=process.env.P3_EVIDENCE;const shot=async (page,name)=>{const size=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,iw:innerWidth,ih:innerHeight,visible:[...document.querySelectorAll('canvas')].filter(x=>x.getClientRects().length&&!x.hidden).length}));assert.ok(size.w<=size.iw+1&&size.h<=size.ih+1,JSON.stringify(size));assert.ok(size.visible<=1,JSON.stringify(size));if(evidence)await page.screenshot({path:path.join(evidence,name+'.png')});return size;};
  const check=async(label,run)=>{const since=Date.now();const detail=await run();records.push({operation:label,elapsedMs:Date.now()-since,...detail});};
  const complete=()=>p.getByRole('heading',{name:'完成！'}).waitFor();
  const baseline=await page(0,390,844,true);await baseline.mount('task-challenge');await baseline.p.getByRole('button',{name:'開始挑戰'}).click();await baseline.p.waitForSelector('[data-cell]');if(evidence)await baseline.p.screenshot({path:path.join(evidence,'challenge-before-portrait.png'),fullPage:true});const baselineGeometry=await baseline.p.evaluate(()=>({docHeight:document.documentElement.scrollHeight,viewportHeight:innerHeight,board:document.querySelector('.exploration-boards').getBoundingClientRect().height}));await baseline.context.close();
  await check('C14-1:39 actual lamp puzzle via legal moves',async()=>{
   await active.mount('task-challenge');await p.getByRole('button',{name:'開始挑戰'}).click();await p.waitForSelector('[data-cell]');await shot(p,'challenge-portrait');
   // Solve from visible board rules; no fixture answer or forced outcome API.
   const cells=await p.locator('[data-cell]').evaluateAll(a=>a.map(e=>e.getAttribute('aria-pressed')==='true'));
   const target=await p.locator('[data-target]').evaluateAll(a=>a.map(e=>e.getAttribute('data-lit')==='true'));
   let moves;
   for(let mask=1;mask<512;mask++){const a=[...cells],m=[];for(let i=0;i<9;i++)if(mask>>i&1){m.push(i);const r=Math.floor(i/3),c=i%3;for(const [dr,dc] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<3&&cc>=0&&cc<3)a[rr*3+cc]=!a[rr*3+cc];}}if(a.every((v,i)=>v===target[i])){moves=m;break;}}
   assert.ok(moves);for(const i of moves)await p.locator('[data-cell="'+i+'"]').click();await complete();const s=await active.inspect();assert.equal(s.save.quotas.story.points,99);return {moves,quota:99,baselineGeometry};
  });
  await check('quiz normal interruption and fresh 10-question completion',async()=>{
   const initial=await active.inspect();await active.mount('task-quiz');await p.getByRole('button',{name:'開始問答'}).click();await p.waitForSelector('[data-option]');
   const first=await active.inspect();await p.getByRole('button',{name:'中止本次問答'}).click();await p.waitForFunction(()=>!test.service.getSnapshot().state.activity);assert.equal((await active.inspect()).save.quotas.story.points,initial.save.quotas.story.points);
   await active.mount('task-quiz');await p.getByRole('button',{name:'開始問答'}).click();await p.waitForSelector('[data-option]');await shot(p,'quiz-portrait');const second=await active.inspect();assert.notEqual(first.view.activity.id,second.view.activity.id);
   for(let i=0;i<10;i++){/* Existing representative sample answer keys are used only to select actual on-screen choices, not force results. */
    const n=await p.evaluate(()=>test.controller.getView().presentation.question.correctIndex);await p.locator('[data-option="'+n+'"]').click();await p.getByRole('button',{name:i===9?'查看結果':'下一題',exact:true}).click();}
   await complete();return {score:10,quota:(await active.inspect()).save.quotas.story.points};
  });
  await check('three actual shared narrative scene-view paragraphs',async()=>{
   await active.mount('task-narrative');await p.getByRole('button',{name:'開始劇情'}).click();await p.locator('.story-view-next').waitFor();await shot(p,'narrative-portrait');const continueBox=await p.locator('.story-view-next').boundingBox(),footBox=await p.locator('.exploration-activity-actions').boundingBox();assert.ok(continueBox.y+continueBox.height<=footBox.y+1,JSON.stringify({continueBox,footBox}));for(let i=0;i<3;i++){await p.locator('.story-view-next').click({timeout:10000});await p.waitForTimeout(200);}await complete();return {paragraphs:3};
  });
  await check('study one real five-second animation + audio',async()=>{
   await active.mount('study');await p.getByRole('button',{name:'開始研習',exact:true}).click();await p.waitForFunction(()=>test.service.getSnapshot().state.activity?.type==='study');
   await p.waitForFunction(()=>test.view.getStats().audio?.playing);await shot(p,'study-portrait');await p.waitForTimeout(500);const audioA=(await active.inspect()).stats.audio;await p.waitForFunction(previous=>test.view.getStats().audio?.position>previous,audioA.position,{timeout:2500});const audioB=(await active.inspect()).stats.audio;
   await p.getByText('本次研習完成。',{exact:false}).waitFor({timeout:15000});const s=await active.inspect();assert.equal(s.save.quotas.study.points,99);assert.ok(audioB.position>audioA.position);return {quota:99,audioTrack:audioA.trackId,positionA:audioA.position,positionB:audioB.position};
  });
  await check('contest normal qualification failure',async()=>{
   await active.mount('contest');await p.getByRole('button',{name:'參加競賽'}).click();await p.getByText('海選未通過',{exact:true}).waitFor();assert.ok(!(await active.inspect()).save.activity);return {place:1};
  });
  await check('real task battle and legal interrupt',async()=>{
   await active.mount('task-battle',{pointId:'battle-a'});await p.getByRole('button',{name:'開始任務戰鬥'}).click();await p.getByRole('button',{name:'暫時離開任務戰鬥'}).waitFor({timeout:15000});await p.waitForTimeout(750);await shot(p,'task-battle-portrait');const info=(await active.inspect()).stats;await p.getByRole('button',{name:'暫時離開任務戰鬥'}).click();await p.waitForFunction(()=>!test.service.getSnapshot().state.activity);return {battleSeconds:info.battle?.time,audio:info.audio?.trackId};
  });
  await active.context.close();
  const high=await page(100,844,390),h=high.p;
  await check('landscape qualified contest with actual locked rounds',async()=>{
   await high.mount('contest');await h.getByRole('button',{name:'參加競賽'}).click();await h.waitForFunction(()=>test.view.getStats().audio?.playing,{},{timeout:15000});await shot(h,'contest-landscape');const a=(await high.inspect()).stats.audio;await h.waitForFunction(previous=>test.view.getStats().audio?.position>previous,a.position,{timeout:4500});const b=(await high.inspect()).stats.audio;
   await h.getByText('本次競賽已結算。',{exact:true}).waitFor({timeout:30000});await shot(h,'contest-result-landscape');const end=await high.inspect();assert.ok(!end.save.activity);assert.equal(end.view.lastResult.activity.payload.result.place,5);assert.ok(b.position>a.position);return {place:5,rounds:end.view.lastResult.activity.payload.result.rounds.length,audioTrack:a.trackId,positionA:a.position,positionB:b.position};
  });
  await h.setViewportSize({width:1440,height:900});
  await check('desktop actual task kill threshold success',async()=>{
   await high.mount('task-battle',{pointId:'battle-a'});await h.getByRole('button',{name:'開始任務戰鬥'}).click();await h.getByRole('heading',{name:'完成！'}).waitFor({timeout:35000});await shot(h,'task-battle-result-desktop');const end=await high.inspect();assert.equal(end.save.tasks['ab02-fixture-task'].points['battle-a'].kills,5);const taskHUD=await h.locator('[data-task-battle-progress]').textContent();assert.match(taskHUD,/砂耳咕嚕 5／5/);assert.doesNotMatch(taskHUD,/／220/);return {requiredKills:5,battleSeconds:end.view.battleBatch.snapshot.time,taskHUD};
  });
  await check('desktop two-count locked study resumes from beginning, settles once',async()=>{
   await high.mount('study');await h.getByLabel('研習次數').selectOption('2');await h.getByRole('button',{name:'開始研習',exact:true}).click();await h.waitForFunction(()=>test.service.getSnapshot().state.activity?.type==='study');const before=await high.inspect();await h.waitForTimeout(600);await high.mount('study');await shot(h,'study-resume-desktop');await h.getByRole('button',{name:'繼續研習'}).click();await h.setViewportSize({width:844,height:390});await shot(h,'study-landscape');await h.getByText('本次研習完成。',{exact:false}).waitFor({timeout:20000});const end=await high.inspect();assert.equal(end.save.quotas.study.points,98);assert.equal(before.save.quotas.study.points,98);return {lockedId:before.save.activity.id,quota:98};
  });
  await check('fixed one-speed off-campus actual battle; no voluntary exit',async()=>{await high.mount('off-campus');await h.getByRole('button',{name:'開始校外戰鬥'}).click();await h.waitForFunction(()=>test.service.getSnapshot().state.activity?.type==='off-campus');await h.locator('.exploration-battle-canvas').waitFor();await h.waitForFunction(()=>test.view.getStats().battle?.time>1,{},{timeout:15000});const live=await high.inspect();assert.equal(live.save.activity.payload.speed,1);assert.equal(await h.getByRole('button',{name:/暫時離開|返回探索|退出/}).count(),0);await shot(h,'off-campus-landscape');return {speed:1,currentStage:live.save.activity.payload.stage,battleSeconds:live.stats.battle.time,successesToday:live.save.battle.successesToday,complete:false};});
  // Closing the engineering context cancels an incomplete off-campus battle on reload per existing lifecycle; not a player exit button.
  await high.context.close();const readerPage=await page(0,844,390),reader=readerPage.p;await check('chronicle shared reader and return',async()=>{await readerPage.mount('chronicle');await reader.locator('.chronicle-reader .chronicle-page button').first().click();await reader.getByRole('button',{name:'下一頁'}).click();await reader.waitForTimeout(750);await shot(reader,'chronicle-landscape');const end=await readerPage.inspect();await reader.getByRole('button',{name:'返回探索'}).click();return {reader:end.stats.reader};});
  await readerPage.context.close();assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
  const report={browser:browser.version(),profiles:['390×844','844×390','1440×900'],testOnlyAbilitySnapshots:[0,100],records,pageErrors:errors,httpErrors};
  console.log(JSON.stringify(report,null,2));if(evidence)await fs.writeFile(path.join(evidence,'activities.json'),JSON.stringify(report,null,2)+'\n');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exit(1);});
