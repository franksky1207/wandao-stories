import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';import {overlapPairs,sweptOverlap,envOf,inBounds} from './summon-deploy.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),out=process.env.U3_D_OUT||path.resolve(here,'../evidence'),root=process.env.WANDAO_ROOT||'/tmp/wandao-skill';fs.mkdirSync(out,{recursive:true});
const mod=p=>import(pathToFileURL(path.join(root,p)).href),eng=path.join(root,'src/battle/engine');
const {getLegalProfiles,validateDebugBuild,prepareDebugBattle}=await mod('src/battle/engine/battle-gate.mjs');
const {createBattleSession:baseModel}=await mod('src/battle/engine/model.mjs');
const {skillRequirements}=await mod('src/battle/engine/catalog.mjs');
const {formalParams}=await mod('src/battle/engine/formal-stages.mjs');
const {compileTaskEncounter}=await mod('src/tasks/domain.mjs');
const {CDV_TASKS}=await mod('src/tasks/sample.mjs');
const {FORMAL_VISUAL}=await mod('src/battle/presentation/formal-mappings.generated.mjs');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const art=read('assets/battle/battle-index.json').assets,effects=read('assets/battle/effects/index.json').assets;
const sids=['10A','14B','18A','20A','35A'];
function bbox(f,h){const b=f.visibleBounds??{x:f.visible_bbox[0]/f.width,y:f.visible_bbox[1]/f.height,width:(f.visible_bbox[2]-f.visible_bbox[0])/f.width,height:(f.visible_bbox[3]-f.visible_bbox[1])/f.height},a=f.visible_bbox?{x:f.anchor.x/f.width,y:f.anchor.y/f.height}:f.anchor??{x:.5,y:1};const dh=h/b.height,dw=dh*f.width/f.height;return {l:(b.x-a.x)*dw,r:(b.x+b.width-a.x)*dw,t:(b.y-a.y)*dh,b:(b.y+b.height-a.y)*dh};}
function union(frames,h){const rs=frames.map(f=>bbox(f,h)),b0={l:Math.min(...rs.map(b=>b.l)),r:Math.max(...rs.map(b=>b.r)),t:Math.min(...rs.map(b=>b.t)),b:Math.max(...rs.map(b=>b.b))};const pad=.004+Math.max(b0.r-b0.l,b0.b-b0.t)*.09;return {l:b0.l-pad,r:b0.r+pad,t:b0.t-pad,b:b0.b+pad};}
const env=Object.fromEntries([['player',union(art.filter(a=>a.id.startsWith('battle-player-')),.18)],...sids.map(id=>[id,union(effects.find(e=>e.id===FORMAL_VISUAL.persistentActor[id]).frames,id==='35A'?.18:.12)])]);console.log('env',env);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'u3-d-isolated-'));const mods={base:baseModel};const contextMods={base:(await mod('src/battle/engine/model.mjs')).createContext};
const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('patch mismatch: '+a);return s.replace(a,b)};
for(const policy of ['near','forward','forward-pulse','forward-pulse-fast','forward-pulse-reserve']){
 const d=path.join(tmp,policy);fs.mkdirSync(d);
 for(const f of fs.readdirSync(eng).filter(f=>f.endsWith('.mjs')&&!f.endsWith('.test.mjs')&&f!=='visual-observation-model.generated.mjs'))fs.copyFileSync(path.join(eng,f),path.join(d,f));
 fs.copyFileSync(path.join(here,'summon-deploy.mjs'),path.join(d,'summon-deploy.mjs'));
 let model=fs.readFileSync(path.join(d,'model.mjs'),'utf8');
 model="import {place,moveFormation,clipForcedFriendly} from './summon-deploy.mjs';\nconst env="+JSON.stringify(env)+",policy="+JSON.stringify(policy)+";\n"+model;
 model=replace(model,"   if(life<=0)throw Error('summon lifetime required');","   if(life<=0)throw Error('summon lifetime required');\n   if(owner.team==='player'){const p=place(ctx,{...opts0,kind,r,team:owner.team,ownerId},{x,y},policy,env);x=p.x;y=p.y;if(p.slot)opts0={...opts0,state:{...opts0.state,researchSlot:p.slot}};}");
 model=replace(model,"   let m=moveActors(ctx,dt)??{};","   moveFormation(ctx,dt,env,policy);\n   let m=moveActors(ctx,dt)??{};");
 model=replace(model,"let mv=forcedMove(ctx,target,vx,vy);","let vector=clipForcedFriendly(ctx,target,vx,vy,env,policy);let mv=forcedMove(ctx,target,vector.x,vector.y);");
 let skills=fs.readFileSync(path.join(d,'skills.mjs'),'utf8');
 if(policy.startsWith('forward-pulse'))skills=replace(skills," r.pending++;\n ctx.schedule(Math.max(0,offset),'skill'"," r.pending++;\n if(!extra.flight&&['10A','14B'].includes(r.skill.id)&&['summon','summonSweep','summonPounce'].includes(s.kind)){const summon=ctx.actor(r.summons[copy]);if(summon?.team==='player'){const list=summon.state.researchMoveWindows??=[];list.push({at:ctx.now+Math.max(0,offset),kind:s.kind});list.sort((a,b)=>a.at-b.at);}}\n ctx.schedule(Math.max(0,offset),'skill'");
 skills=replace(skills,"  if((sk==='10A'||sk==='14B')&&['summon','summonSweep','summonPounce'].includes(seg.kind)){","  if(actor.team!=='player'&&(sk==='10A'||sk==='14B')&&['summon','summonSweep','summonPounce'].includes(seg.kind)){");
 skills=replace(skills,"   H.projectile(p,end,{cap:seg.targetCap,sourceId:summon.id,targetId:t.id,retarget:actor.items?.some(x=>x.id==='20D'),onContact:'cannonHit'});return true;","   const flight=H.projectile(p,end,{cap:seg.targetCap,sourceId:summon.id,targetId:t.id,retarget:actor.items?.some(x=>x.id==='20D'),onContact:'cannonHit'});if(actor.team==='player'&&ctx.metrics.researchFormation){const m=ctx.metrics.researchFormation;m.launchChecks=(m.launchChecks??0)+1;if(distance(flight.from,summon)>1e-8||flight.opts.sourceId!==summon.id||flight.targetId!==t.id)m.launchMismatch=(m.launchMismatch??0)+1;}return true;");
 fs.writeFileSync(path.join(d,'model.mjs'),model);fs.writeFileSync(path.join(d,'skills.mjs'),skills);
 const mm=await import(pathToFileURL(path.join(d,'model.mjs')).href);mods[policy]=mm.createBattleSession;contextMods[policy]=mm.createContext;
}
if(process.env.U3_ENGINE_EXPORT){console.log('U3_ENGINE_TEMP='+tmp);process.exit(0);}
const normal=getLegalProfiles().find(p=>p.id==='summon').player;normal.spec='直擊';const high=structuredClone(normal);
high.nonCombatRanks={'27N':4};high.progress.storyByRoute['27N']=40;for(const a of skillRequirements['27N'])high.progress.attainedStudy[a]=1080;
high.equipment=[{kind:'X',tier:4,rolls:[{id:'qty',main:true,q:1.25},{id:'qty',main:false,q:1.25},{id:'cd',main:false,q:1.25},{id:'dur',main:false,q:1.25},{id:'summonrate',main:false,q:1.25}]}];
for(const p of [normal,high])if(!validateDebugBuild(p).eligible)throw Error('illegal fixture');
const task=CDV_TASKS.find(t=>t.id==='cdv-task-01D-1'),tc=compileTaskEncounter(task.points[0].config,task.targetId);
const clusterRaw={...structuredClone(task.points[0].config),stageBenchmark:60,target:12,waves:[2.5,7.5,12.5,17.5].map(at=>({at,actors:[.25,.5,.75].map(x=>({enemyId:'battle-enemy-05',x,y:.35}))}))};
const cluster=compileTaskEncounter(clusterRaw,task.targetId);
const cases=[{id:'general-normal-25',stage:25,player:normal,seed:20270102},{id:'general-high-1',stage:1,player:high,seed:270102},{id:'boss-high-5',stage:5,player:high,seed:2026122728},{id:'boss-high-25',stage:25,player:high,seed:20270102},{id:'task-high',player:high,seed:20270102,task:true},{id:'task-cluster-high',player:high,seed:20270102,task:true,cluster:true}];
// Stage25 is a boss stage (general-normal-25 legacy U2 name only; rename).
cases[0].id='boss-normal-25';
const friendly=a=>a.team==='player'&&(a.kind==='player'||sids.includes(a.skillId)&&['summon','decoy'].includes(a.kind));
const report={scope:'isolated exact official stage roster / legal development profile / original seed, patched copy only; no formal runtime, balance, store or content writes. Motion model continuous piecewise linear reservation, visible manifest union + pad, not exact rendered alpha/dead poses.',baselineRoot:root,env,normal,high,task:{targetId:task.targetId,sceneId:tc.sceneId,clusterRaw,clusterScope:'isolated author-validator fixture, no official content'},runs:[]},shots=[];
const selected=process.env.U3_CASES?.split(',');
const forceProbe=[];
for(const [policy,create] of Object.entries(contextMods)){
 const c=create({params:formalParams,seed:123});let player=c.addActor({id:'player',team:'player',kind:'player',hp:1150,x:.5,y:.85}),enemy=c.addActor({id:'test-hostile',team:'enemy',kind:'enemy',hp:100,x:.5,y:.25});
 const d=c.spawnSummon(player,{kind:'decoy',skillId:'35A',ownerId:'player',r:.015,x:.5,y:.55,lifeSeconds:10},{skillId:'35A',tier:4});
 const start={x:d.x,y:d.y},request={kind:'push',dx:player.x-start.x,dy:player.y-start.y};
 const result=c.control(enemy,d,request,{rootId:'isolated-force',segment:1,ownerId:enemy.id}),end={x:d.x,y:d.y};
 forceProbe.push({policy,start,request,result:{accepted:result.accepted,moved:result.moved,to:result.to,reason:result.reason},end,overlap:overlapPairs([player,d],env),swept:sweptOverlap(start,end,env['35A'],player,player,env.player),metrics:c.metrics.researchFormation??null});
}
report.forceProbe=forceProbe;
try{for(const c of cases.filter(c=>!selected||selected.includes(c.id))){
 const args=c.task?{player:c.player,encounter:c.cluster?cluster.encounter:tc.encounter,params:formalParams,seed:c.seed}:prepareDebugBattle({player:c.player,stage:c.stage,seed:c.seed});
 for(const policy of Object.keys(mods).filter(x=>!process.env.U3_POLICIES||process.env.U3_POLICIES.split(',').includes(x))){
   const t=performance.now(),s=mods[policy]({...args,emitEvents:true});
   let prev=new Map(),peak=0,frames=0,exactFrame=0,contactFrames=0,pairs=0,sweeps=0,outside=0,sourceChecks=0,sourceMismatch=0,flightOriginDeferred=0,taunt=0,decoyTargetHits=0,summonDamage=0,playerIncoming=0,spawnBy={},hitBy={},sample=null,maxStep=0;
   const hash=createHash('sha256'),motionTrace=[],lastTarget=new Map();let firstBoss=null;
   while(!s.done){
    s.step();const snap=s.snapshot(),ev=s.drainEvents(),f=snap.actors.filter(friendly),friends=f.filter(a=>a.kind!=='player');frames++;
    if(friends.length>peak){peak=friends.length;sample=snap;}
    const ov=overlapPairs(f,env);if(ov.length){contactFrames++;pairs+=ov.length;}let exact=false;for(let i=0;i<f.length;i++)for(let j=0;j<i;j++){if(Math.hypot(f[i].x-f[j].x,f[i].y-f[j].y)<1e-8)exact=true;if(prev.has(f[i].id)&&prev.has(f[j].id)&&sweptOverlap(prev.get(f[i].id),f[i],envOf(f[i],env),prev.get(f[j].id),f[j],envOf(f[j],env)))sweeps++;}
    exactFrame+=Number(exact);for(const a of friends){outside+=Number(!inBounds(a,envOf(a,env),a.r));if(prev.has(a.id))maxStep=Math.max(maxStep,Math.hypot(a.x-prev.get(a.id).x,a.y-prev.get(a.id).y));}
    const lookup=new Map(snap.actors.map(a=>[a.id,a]));if(!firstBoss&&snap.actors.some(a=>a.kind==='boss'))firstBoss=snap.time;
    for(const e of ev){
     if(e.type==='spawn'&&e.actor?.team==='player'&&sids.includes(e.skillId))spawnBy[e.skillId]=(spawnBy[e.skillId]??0)+1;
     if(e.type==='control'&&e.accepted&&['induce','taunt'].includes(e.kind))taunt++;
     if(e.type==='hit'&&e.targetId?.startsWith('player|summon|'))decoyTargetHits++;
     if(e.type==='hit'&&e.targetId==='player')playerIncoming+=e.actual??0;
     if(e.type==='hit'&&e.sourceId?.startsWith('player|summon|')){hitBy[e.skillId]=(hitBy[e.skillId]??0)+1;summonDamage+=e.actual??0;if(e.sourcePoint){const a=lookup.get(e.sourceId);if(a&&e.skillId!=='20A'){sourceChecks++;if(Math.hypot(a.x-e.sourcePoint.x,a.y-e.sourcePoint.y)>1e-7)sourceMismatch++;}else flightOriginDeferred++;}}
     // Flight event retains original launch source even if current source disappears; cannot compare at impact.
    }
    hash.update(JSON.stringify([snap.time,snap.counts,f.map(a=>[a.id,a.x,a.y]),ev.map(e=>[e.type,e.sourceId,e.targetId,e.actual,e.sourcePoint])]));
    if(c.id==='general-high-1'&&frames%8===1&&snap.time<12)motionTrace.push({time:snap.time,actors:snap.actors});
    prev=new Map(f.map(a=>[a.id,a]));
   }
   const r=s.result();const stat={case:c.id,policy,stage:c.stage??null,seed:c.seed,outcome:r.outcome,gameSeconds:r.time,counts:r.counts,hp:r.playerHp,maxHp:r.playerMaxHp,peak,frames,exactFrame,contactFrames,pairs,sweptPairs:sweeps,outside,maxStep,sourceChecks,sourceMismatch,flightOriginDeferred,taunt,decoyTargetHits,summonDamage,playerIncoming,spawnBy,hitBy,firstBoss,events:r.stats.events,damage:r.stats.damage,authorityDigest:r.authorityDigest,traceHash:hash.digest('hex'),formation:r.stats.researchFormation??null,wallMs:Math.round(performance.now()-t)};
   report.runs.push(stat);if(sample)shots.push({case:c.id,policy,snapshot:sample});if(motionTrace.length)fs.writeFileSync(path.join(out,'motion-'+policy+'.json'),JSON.stringify(motionTrace));fs.writeFileSync(path.join(out,'summon-deploy.json'),JSON.stringify(report,null,2));fs.writeFileSync(path.join(out,'peak-shots.json'),JSON.stringify(shots));console.log(JSON.stringify(stat));s.dispose();
 }
}}finally{fs.rmSync(tmp,{recursive:true,force:true});}
