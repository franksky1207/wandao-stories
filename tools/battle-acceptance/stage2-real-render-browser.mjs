// Actual Chromium / real renderer / immutable authority, 1x wall-clock by default.
// Independent comparison direct authority replay with same legal isolated build and seed.
// Result artifacts/screenshots remain outside release assets.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const output=path.resolve(process.argv[2]??'/tmp/wandao-stage2-real-render');
fs.mkdirSync(output,{recursive:true});
const {chromium}=createRequire(import.meta.url)('playwright');
const mime={'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.ogg':'audio/ogg'};
const server=http.createServer((req,res)=>{let pathname=new URL(req.url,'http://127.0.0.1').pathname;if(pathname==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta charset=utf-8><body style="background:#15202d;color:white;display:grid;place-items:center;margin:0"><canvas id="field" style="width:min(94vw,720px);height:min(94vw,720px)"></canvas></body>');return;}let filename=path.resolve(repo,'.'+decodeURIComponent(pathname));if(!filename.startsWith(repo+path.sep)||!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(filename)]??'application/octet-stream');fs.createReadStream(filename).pipe(res);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:820,height:840},deviceScaleFactor:1});
 const failures=[];page.on('pageerror',e=>failures.push(String(e)));page.on('requestfailed',r=>failures.push(r.url()+' '+r.failure()?.errorText));
 await page.goto('http://127.0.0.1:'+server.address().port+'/'); 
 const options={stage:Number(process.env.WANDAO_STAGE??1),clockMode:process.env.WANDAO_CLOCK_MODE??'real',wallLimit:Number(process.env.WANDAO_WALL_LIMIT??240),allowMissingManifest:process.env.WANDAO_ALLOW_MISSING==='1',visualMode:process.env.WANDAO_VISUAL,skills:process.env.WANDAO_KEEP_STARTER==='1'?[]:process.env.WANDAO_SKILLS?.split(','),item:process.env.WANDAO_ITEM,metricOnly:process.env.WANDAO_METRIC_ONLY==='1',warm:process.env.WANDAO_WARM==='1',allowIncomplete:process.env.WANDAO_ALLOW_INCOMPLETE==='1',profile:process.env.WANDAO_PROFILE,detailProfile:process.env.WANDAO_DETAIL_PROFILE==='1',spriteBackend:process.env.WANDAO_SPRITE_BACKEND,fixture:process.env.WANDAO_FIXTURE?JSON.parse(fs.readFileSync(process.env.WANDAO_FIXTURE)):null,fieldSize:Number(process.env.WANDAO_FIELD??720)};
 await page.evaluate(async(options)=>{
  const {BattlePresentation}=await import('/src/battle/presentation/renderer.mjs');
  const {createPresentationBridge}=await import('/src/battle/runtime/presentation-bridge.mjs');
  const {createAsyncBattleSession}=await import('/src/battle/runtime/async-session.mjs');
  const {prepareDebugBattle,getLegalProfiles}=await import('/src/battle/engine/battle-gate.mjs');
  const {skillRequirements,catalog}=await import('/src/battle/engine/catalog.mjs');
  const {profiles}=await import('/src/battle/presentation/compiler.mjs');
  const index=await (await fetch('/assets/battle/battle-index.json')).json(),byId=new Map(index.assets.map(a=>[a.id,a]));
  let manifest=null;const mr=await fetch('/assets/battle/effects/index.json');if(mr.ok)manifest=await mr.json();else if(!options.allowMissingManifest)throw Error('actual asset manifest unavailable');
  const skillIds=options.skills??[...new Set((manifest?.mappings??[]).map(x=>x.effectId?.split('-')[0]).filter(x=>/^\d\d[AB]$/.test(x)))].slice(0,4);
  // Use formal story/study witnesses for sampled skills. No raw power override.
  const player=getLegalProfiles().find(x=>x.id===(options.profile??'starter')).player;
  const addRank=(id,rank=4)=>{const isActive=catalog.skills.some(s=>s.id===id);(isActive?player.skills:player.nonCombatRanks)[id]=Math.max((isActive?player.skills:player.nonCombatRanks)[id]??0,rank);player.progress.storyByRoute[id]=rank*10;for(const a of skillRequirements[id]??[])player.progress.attainedStudy[a]=Math.max(player.progress.attainedStudy[a]??0,[0,40,120,360,1080][rank]);};
  for(const id of skillIds)addRank(id);
  if(options.item){for(const id of new Set([...catalog.skills,...catalog.nonCombat].filter(s=>s.id.startsWith(options.item.slice(0,2))).map(s=>s.id)))addRank(id);player.items.push(options.item);player.progress.storyByRoute[options.item]=40;}
  const args=options.fixture?{player:options.fixture.player,encounter:options.fixture.encounter,params:options.fixture.params,seed:options.fixture.seed,mode:'minimal'}:prepareDebugBattle({stage:options.stage,seed:42,player});
  document.querySelector('#field').style.width=options.fieldSize+'px';document.querySelector('#field').style.height=options.fieldSize+'px';
  const r=new BattlePresentation(document.querySelector('#field'),{autoStart:false,shake:false,spriteBackend:options.spriteBackend,assetResolver:x=>'/'+x});
  r.setProfiles(profiles);r.setVisualMode(options.visualMode??'rebuild');if(manifest)r.setVisualManifest(manifest);r.preloadVisualEffects(Object.entries(args.player.skills??args.player.ranks??{}).map(([i,rank])=>i+'-'+(['I','II','III','IV'][rank-1])).concat(args.player.items??[]));
  const actorVisualResolver=a=>{const q=byId.get(a.kind==='player'?'battle-player-00-male':a.enemyId);if(!q)return{};let o={image:q.path,name:q.name,shadow:q.shadow,locomotion:q.locomotion,floating:q.locomotion==='float',floatingOffset:q.floating_offset,mirrorAllowed:q.mirror_allowed};const [x1,y1,x2,y2]=q.visible_bbox??[0,0,q.width,q.height];o.visibleBounds={x:x1/q.width,y:y1/q.height,width:(x2-x1)/q.width,height:(y2-y1)/q.height};o.anchor={x:q.anchor.x/q.width,y:q.anchor.y/q.height};return o;};
  const stats={raw:{},visual:{},audio:{},snapshotMismatches:0,observedEffects:[],movedActors:0,poseCounts:{moving:0,casting:0,hit:0,dead:0,controlled:0},summonArtifacts:{},frames:0,peakSprites:0,proofs:[],terminal:[],errors:[]};
  const count=(o,k)=>o[k]=(o[k]??0)+1;
  if(options.detailProfile){const detail=stats.renderDetail={};for(const [obj,key] of [[r,'_background'],[r,'_actors'],[r,'_effect'],[r,'_spriteDraw'],[r,'_geometry'],[r,'_numbers'],[r,'_observe'],[r,'render'],[r.spriteBatch,'flush']]){const old=obj[key].bind(obj);obj[key]=(...args)=>{const t=performance.now();try{return old(...args);}finally{const v=detail[key]??={calls:0,ms:0,maxMs:0};const dt=performance.now()-t;v.calls++;v.ms+=dt;v.maxMs=Math.max(v.maxMs,dt);}};}}
  const seen=new Set(),motions=new Set();let observed=new Set();
  const bridge=createPresentationBridge({renderer:r,actorVisualResolver,audio:{beginBattle(){},handleEvent(e){count(stats.audio,e.type);},finishBattle(v){stats.terminal.push(v);},stop(){}},onError:e=>stats.errors.push(String(e)),onEvent:e=>{count(stats.visual,e.type);if(e.effectId)observed.add(e.effectId);
    if(e.type==='spawn'&&e.actor?.kind==='summon')stats.summonArtifacts[e.actor.id]={spawnTime:e.t,rootId:e.rootId,ownerId:e.actor.ownerId,effectId:e.effectId,decodedFrames:0};
    if(e.type==='summonEnd'||e.type==='death'){const v=stats.summonArtifacts[e.targetId??e.actorId];if(v)v.endTime=e.t;}
   }});
  const session=await createAsyncBattleSession(args);
  bridge.beginBattle(options.stage%5===0?'boss':'general',{background:index.assets.find(a=>a.type==='background').path,snapshot:session.initial.snapshot});
  const renderProof=(events,snapshot,dt)=>{for(const e of events)count(stats.raw,e.type);bridge.consume(events,snapshot,{realDeltaSeconds:dt});for(const a of snapshot.actors){const v=r.actors.get(a.id);if(a.alive!==false&&a.hp!==0&&(!v||Math.abs(a.x-v.x)>1e-10||Math.abs(a.y-v.y)>1e-10||a.hp!==v.hp))stats.snapshotMismatches++;if(v){seen.add(a.id);}}for(const v of r.actors.values()){if(v._prototypeActorAsset&&v._image&&stats.summonArtifacts[v.id]){const proof=stats.summonArtifacts[v.id];proof.assetId=v._prototypeActorAsset;proof.decodedFrames++;proof.firstRendered??=r.time;proof.lastRendered=r.time;proof.lastGroundPoint={x:v.x,y:v.y};}if(v._motionAt!=null)motions.add(v.id);if(r.time-(v._motionAt??-100)<.11)stats.poseCounts.moving++;if(r.time-(v._castAt??-100)<.28)stats.poseCounts.casting++;if(r.time-(v._lastHit??-100)<.18)stats.poseCounts.hit++;if(v._deadAt!=null)stats.poseCounts.dead++;if(Math.max(v.state?.rootUntil??0,v.state?.stunUntil??0,v.state?.freezeUntil??0)>r.time)stats.poseCounts.controlled++;}
   stats.frames++;const rs=r.getStats();stats.peakSprites=Math.max(stats.peakSprites,rs.spriteBackend.sprites??0);
  };
  renderProof(session.initial.events,session.initial.snapshot,0);
  // Browser RAF, actual wall time mode uses 1x. fast mode only for supplementary diagnostic run.
  let warmMs=0;
  if(options.warm){const warmStart=performance.now(),deadline=warmStart+10000;
   while([...r.spriteFrames.values()].some(v=>v?.pending)&&performance.now()<deadline)await new Promise(q=>setTimeout(q,10));
   await Promise.all(r.images.values());r.render();const warmCanvas=document.createElement('canvas');warmCanvas.width=warmCanvas.height=32;const warmCtx=warmCanvas.getContext('2d');
   if(options.visualMode!=='legacy'){r.spriteBatch.begin(32,32);for(const im of r.spriteFrames.values())if(im&&!im.pending)r.spriteBatch.draw(im,{x:16,y:16,width:20,height:20,originX:.5,originY:.5});r.spriteBatch.flush(warmCtx);warmCtx.getImageData(0,0,1,1);}
   warmMs=performance.now()-warmStart;
  }
  const started=performance.now(),frameTimes=[];let last=started,target=0,answer,shotAt=1,capturedKinds=new Set();
  window.proof={stats,details:{skillIds,item:options.item,historicalDenseFixture:!!options.fixture,seed:args.seed,stage:options.stage,manifest:manifest?.mappings?.length??0,backend:session.backend,warmMs},frames:[],done:false};
  window.runPromise=(async()=>{
   while(!answer?.update.done && (performance.now()-started)/1000<options.wallLimit){
    const now=await new Promise(requestAnimationFrame),dt=Math.max(0,(now-last)/1000);last=now;
    target+=options.clockMode==='real'?dt:1/30;
    const authStart=performance.now();answer=await session.advanceTo(target,{maxTimestamps:120});stats.authorityWallMs=(stats.authorityWallMs??0)+performance.now()-authStart;const visStart=performance.now();renderProof(answer.events,answer.snapshot,dt);stats.presentationWallMs=(stats.presentationWallMs??0)+performance.now()-visStart;
    frameTimes.push(dt*1000);if(!options.metricOnly&&answer.snapshot.time>=shotAt){window.proof.frames.push({time:answer.snapshot.time,png:document.querySelector('#field').toDataURL('image/png')});shotAt+=Math.min(8,shotAt+1);}for(const kind of ['root','hit','control','death'])if(!options.metricOnly&&!capturedKinds.has(kind)&&answer.events.some(e=>e.type===kind)){capturedKinds.add(kind);window.proof.frames.push({time:answer.snapshot.time,kind,png:document.querySelector('#field').toDataURL('image/png')});}if(!options.metricOnly&&!capturedKinds.has('sprite')&&r.getStats().spriteBackend.sprites>0){capturedKinds.add('sprite');window.proof.frames.push({time:answer.snapshot.time,kind:'sprite',png:document.querySelector('#field').toDataURL('image/png')});}
   }
   stats.movedActors=motions.size;stats.seenActors=seen.size;stats.observedEffects=[...observed];stats.renderer=r.getStats();stats.bridge=bridge.getStatus().stats;stats.actualWall=(performance.now()-started)/1000;stats.finalTime=answer?.snapshot.time;stats.done=Boolean(answer?.update.done);stats.result=answer?.result?{authorityDigest:answer.result.authorityDigest,time:answer.result.time,outcome:answer.result.outcome,counts:answer.result.counts,playerHp:answer.result.playerHp}:null;const sorted=frameTimes.slice().sort((a,b)=>a-b);stats.frameMs={samples:sorted.length,median:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)]};
   if(stats.done){r.playTerminalAnimation();await new Promise(q=>setTimeout(q,800));window.proof.frames.push({time:stats.finalTime,png:document.querySelector('#field').toDataURL('image/png')});}
   session.dispose();bridge.dispose();
   // Deterministic same inputs with no rendering: authority result must remain identical.
   if(!stats.done&&options.allowIncomplete){window.proof.done=true;return stats;}
   const ref=await createAsyncBattleSession(args,{preferWorker:false});let a,clock=0;while(!a?.update.done){clock+=.6;a=await ref.advanceTo(clock,{maxTimestamps:300});}stats.reference={authorityDigest:a.result.authorityDigest,time:a.result.time,outcome:a.result.outcome,counts:a.result.counts,playerHp:a.result.playerHp};ref.dispose();window.proof.done=true;return stats;
  })().catch(e=>{window.proof.stats.exception=e.stack;window.proof.done=true;});
 },options);
 await page.waitForFunction(()=>window.proof?.done,{timeout:(options.wallLimit+60)*1000},{timeout:(options.wallLimit+60)*1000});
 const proof=await page.evaluate(()=>window.proof);
 for(const [i,f] of proof.frames.entries()){const filename='scene-'+i+'-'+f.time.toFixed(2)+'.png';fs.writeFileSync(path.join(output,filename),Buffer.from(f.png.split(',')[1],'base64'));f.file=filename;delete f.png;}
 proof.pageErrors=failures;proof.options={...options,fixture:options.fixture?{stage:options.fixture.stage,seed:options.fixture.seed,modelHash:options.fixture.modelHash,sourceHash:options.fixture.sourceHash}:null};fs.writeFileSync(path.join(output,'evidence.json'),JSON.stringify(proof,null,2));
 const st=proof.stats;assert.equal(st.exception,undefined);assert.equal(st.errors.length,0);assert.equal(st.snapshotMismatches,0);assert.equal(st.raw.hit??0,st.visual.hit??0);assert.equal(st.raw.heal??0,st.visual.heal??0);
 if(!options.allowIncomplete||st.done){assert.equal(st.done,true);assert.deepEqual(st.result,st.reference);assert.equal(st.terminal.length,1);}
 if(!options.allowMissingManifest&&options.visualMode!=='legacy'&&!options.allowIncomplete)assert(st.peakSprites>0,'no real sprite drawn');
 if(!options.allowIncomplete){assert(st.movedActors>0);assert(st.poseCounts.casting>0);}
 console.log(JSON.stringify({path:output,stage:options.stage,clockMode:options.clockMode,details:proof.details,result:st.result,actualWall:st.actualWall,frameMs:st.frameMs,peakSprites:st.peakSprites,motions:st.movedActors,snapshotMismatches:st.snapshotMismatches},null,2));
}finally{await browser.close();server.close();}
