// Private, real browser planner/worker + real approved study animation + IndexedDB;
// navigation here moves to known legal door using existing service, full movement is
// separately verified by exploration integration.
const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),mime={'.mjs':'text/javascript;charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.mp3':'audio/mpeg','.ogg':'audio/ogg','.css':'text/css;charset=utf-8'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/web/development-center/studio.css"><link rel="stylesheet" href="/web/development-center/study.css"><main id="mount"></main>');}if(u.pathname==='/favicon.ico'){res.writeHead(204);return res.end();}const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))throw Error('bad path');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(await readFile(f));}catch{res.writeHead(404);res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/');
await page.evaluate(async()=>{
 const {openPlayerRepository,CDV_NAMESPACE,FORMAL_NAMESPACE}=await import('/src/player-state/repository.mjs');
 const {createPlayerService}=await import('/src/player-state/service.mjs');
 const {createCDVInitialState}=await import('/src/progression/economy.mjs');
 const {mountStudyPlanner}=await import('/src/progression/study-planner.mjs');
 const {confirmStudyPlan,nextStudyBatch,startStudyPlanBatch}=await import('/src/progression/study-itinerary.mjs');
 const {finishActivity}=await import('/src/player-state/activities.mjs');
 const {createWorldNavigation,getWorldMap}=await import('/src/exploration/world.mjs');
 const {createStudyWorkshop}=await import('/src/study/workshop.mjs');
 const repo=await openPlayerRepository({namespace:CDV_NAMESPACE,initialState:createCDVInitialState(Date.now(),{representative:false})}),svc=createPlayerService({repo,owner:'study-plan-browser',autoSample:false});
 await svc.open();const nav=createWorldNavigation(svc),state=()=>svc.getSnapshot().state,mount=document.querySelector('#mount');let panel,study,autoReturns=0;
 async function run(){const next=nextStudyBatch(state());if(!next){window.__done=true;return;}
  if(state().location.sceneId)await nav.exitScene();await nav.travel('academy-'+next.academyId);const map=getWorldMap('academy-'+next.academyId),door=map.doors.find(d=>d.scenePath?.endsWith(next.sceneId.slice(3)+'.webp'));if(!door)throw Error('door absent');
  const pose={mapId:map.id,sceneId:null,x:door.x,y:door.y,direction:'left'};nav.savePose(pose);await nav.enterScene(door.id,pose);
  const id=crypto.randomUUID();await svc.command('plan-batch',{id},s=>startStudyPlanBatch(s,{planId:next.id,activityId:id,gender:'female'},()=>.5));
  study=await createStudyWorkshop({container:mount,repoBase:new URL('/',location.href),assetBase:new URL('/',location.href),integration:{academy:next.academyId,gender:'female',autoPlay:true,autoReturn:async()=>{autoReturns++;await study.dispose();await run();},state(){const s=state(),a=s.activity,p=a?.type==='study'?a.payload:null;return {quota:s.quotas.study.points,values:s.abilities,pending:p?{id:a.id,academy:p.academyId,gender:p.gender,axes:p.axes,results:p.results}:null};},begin(){throw Error('manual confirmation must not occur');},settle:id=>svc.command('study-finish',{id},s=>finishActivity(s,id),{operationId:'finish:'+id}),exit(){throw Error('manual return must not occur');}}});
 }
 panel=mountStudyPlanner(mount,{getState:state,onConfirm:async segments=>{await svc.command('confirm-plan',{segments},s=>confirmStudyPlan(s,{id:'multi-plan',segments}));panel.dispose();await run();}});
 window.inspect=()=>({state:state(),autoReturns});window.finish=async()=>{const summary=state().collections.studySummary;if(!summary)throw Error('not complete');const result={summary,location:state().location,quota:state().quotas.study.points,autoReturns,formalDB:(await indexedDB.databases()).some(x=>x.name===FORMAL_NAMESPACE)};await svc.dispose();return result;};
});
await page.getByText('最少 14 次',{exact:false}).first().waitFor({timeout:30000});
await page.getByRole('button',{name:'依能力研習'}).click();await page.getByRole('button',{name:'加入 1 次'}).first().click();
await page.getByRole('button',{name:'感知',exact:true}).click();await page.getByRole('button',{name:'加入 1 次'}).first().click();
const began=Date.now();await page.getByRole('button',{name:'確認並開始研習（2 次）'}).click();await page.waitForFunction(()=>window.__done,{},{timeout:60000});
const r=await page.evaluate(()=>window.finish());assert.equal(r.summary.done,2);assert.equal(r.summary.greatCount,0);assert.equal(r.autoReturns,2);assert.equal(r.quota,98);assert.equal(r.formalDB,false);assert(Date.now()-began>=10000);assert.deepEqual(errors,[]);console.log(JSON.stringify({elapsedMs:Date.now()-began,...r}));
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
