// U2/D isolated authority readback: actual formal roster, legal equipment/ranks.
// Never mutates actors, events, battle model, or user state. Output only research data.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill';
const out=process.env.U2_D_OUT||fileURLToPath(new URL('../evidence/',import.meta.url));mkdirSync(out,{recursive:true});
const mod=p=>import(pathToFileURL(path.join(root,p)).href);
const {getLegalProfiles,validateDebugBuild,prepareDebugBattle}=await mod('src/battle/engine/battle-gate.mjs');
const {createBattleSession}=await mod('src/battle/engine/model.mjs');
const {skillRequirements,catalog}=await mod('src/battle/engine/catalog.mjs');
const {FORMAL_VISUAL}=await mod('src/battle/presentation/formal-mappings.generated.mjs');
const read=p=>JSON.parse(readFileSync(path.join(root,p),'utf8'));
const art=read('assets/battle/battle-index.json').assets, effects=read('assets/battle/effects/index.json').assets;
const playerArt=art.find(a=>a.id==='battle-player-00-male');const byArt=Object.fromEntries(art.map(a=>[a.id,a]));
const effectArt=Object.fromEntries(effects.map(a=>[a.id,a]));
const ht={player:.18,small:.09,medium:.15,large:.24,boss:.36,summon:.12,decoy:.18};
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Source visible union from existing manifest used in formal renderer, plus envelope
// for modest idle/impact/move rotations and lift. Bound is a conservative proxy,
// NOT exact alpha pixel collision or proof of continuous animation.
function body(a){let f,h=ht[a.sizeClass]??ht[a.kind]??.15;
 if(a.kind==='player')f=playerArt;else if(a.enemyId)f=byArt[a.enemyId];else f=effectArt[FORMAL_VISUAL.persistentActor[a.skillId]]?.frames[0];
 if(!f)return null;const b=f.visibleBounds??{x:f.visible_bbox[0]/f.width,y:f.visible_bbox[1]/f.height,width:(f.visible_bbox[2]-f.visible_bbox[0])/f.width,height:(f.visible_bbox[3]-f.visible_bbox[1])/f.height};
 const anchor=f.visible_bbox?{x:f.anchor.x/f.width,y:f.anchor.y/f.height}:f.anchor??{x:.5,y:1};
 const dh=h/b.height,dw=dh*f.width/f.height;
 const box={l:(b.x-anchor.x)*dw,r:(b.x+b.width-anchor.x)*dw,t:(b.y-anchor.y)*dh,b:(b.y+b.height-anchor.y)*dh};
 const pad=.004+Math.max(box.r-box.l,box.b-box.t)*.09; // observational safety margin; not full worst-case proof
 return {...box,env:{l:box.l-pad,r:box.r+pad,t:box.t-pad,b:box.b+pad},path:f.path,dh,dw,anchor,bounds:b};
}
function abs(a,p=a,env=true){let b=body(a);if(!b)return null;b=env?b.env:b;return {l:b.l+p.x,r:b.r+p.x,t:b.t+p.y,b:b.b+p.y};}
const coll=(a,b,g=.004)=>Boolean(a&&b&&a.l<b.r+g&&a.r+g>b.l&&a.t<b.b+g&&a.b+g>b.t);
const valid=b=>b&&b.l>=0&&b.r<=1&&b.t>=0&&b.b<=1;
const isFriendly=a=>a.team==='player'&&['summon','decoy'].includes(a.kind);
function offsets(max,step=.025){let x=[];const n=Math.round(max/step);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const dx=i*step,dy=j*step;if(Math.hypot(dx,dy)<=max+1e-8)x.push({x:dx,y:dy});}return x.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)||Math.abs(a.y)-Math.abs(b.y)||a.y-b.y||a.x-b.x);}
const policies=[
 {id:'anchor',max:0,stable:false},
 {id:'nearest',max:.17,stable:false},
 {id:'sticky',max:.17,stable:true},
 {id:'sticky-wide',max:.36,stable:true},
 {id:'sticky-decoy-locked',max:.17,stable:true,decoyLocked:true}
];for(const policy of policies)policy.offsets=offsets(policy.max);
function placement(actors,state,policy){const friends=actors.filter(isFriendly).sort((a,b)=>policy.decoyLocked?(Number(b.kind==='decoy')-Number(a.kind==='decoy')||a.id.localeCompare(b.id)):a.id.localeCompare(b.id));
 const player=actors.find(a=>a.kind==='player'),boxes=player?[abs(player)]:[],enemyBoxes=actors.filter(a=>a.team==='enemy').map(a=>abs(a));const chosen={},pending=[],previous=state.previous;let tested=0,jumps=0,delta=0,enemyPair=0,maxOffset=0,maxMove=0;
 // Prior stable offsets first globally, not just per actor, to avoid stealing.
 function accept(a,offset,check){const p={x:a.x+offset.x,y:a.y+offset.y},b=abs(a,p);tested++;
  if(check&&(!valid(b)||boxes.some(x=>coll(x,b))))return false;
  chosen[a.id]={p,offset,a,b};boxes.push(b);return true;}
 if(policy.id==='anchor'){for(const a of friends)accept(a,{x:0,y:0},false);}
 else{
  // Prioritize truly targetable decoys if this specific alternative requires it.
  if(policy.decoyLocked)for(const a of friends.filter(x=>x.kind==='decoy'))if(!accept(a,{x:0,y:0},true))pending.push(a.id);
  if(policy.stable)for(const a of friends.filter(x=>!(policy.decoyLocked&&x.kind==='decoy'))){let prior=previous[a.id]?.offset;if(prior)accept(a,prior,true);}
  for(const a of friends){if(chosen[a.id]||pending.includes(a.id))continue;let best=null,score=Infinity;
   for(const d of policy.offsets){const p={x:a.x+d.x,y:a.y+d.y},b=abs(a,p);tested++;if(!valid(b)||boxes.some(x=>coll(x,b)))continue;
    // Nearby enemy overlap is a soft concern, never changing actual enemy coordinates.
    const count=enemyBoxes.reduce((n,e)=>n+Number(coll(e,b,0)),0);
    const cost=Math.hypot(d.x,d.y)+.022*count;
    if(cost<score-1e-9){best=d;score=cost;if(cost===0)break;}
   }
   if(best)accept(a,best,false);else pending.push(a.id);
  }
 }
 let conflict=0,out=0;for(let i=0;i<boxes.length;i++){if(!valid(boxes[i]))out++;for(let j=0;j<i;j++)if(coll(boxes[i],boxes[j]))conflict++;}
 for(const x of Object.values(chosen)){let n=dist(x.offset,{x:0,y:0});maxOffset=Math.max(maxOffset,n);if(n>1e-9)delta++;
  if(previous[x.a.id]){if(dist(previous[x.a.id].offset,x.offset)>1e-9)jumps++;maxMove=Math.max(maxMove,dist(previous[x.a.id].p,x.p));}
  enemyPair+=enemyBoxes.reduce((n,b)=>n+Number(coll(b,x.b,0)),0);
 }
 let fullClear=conflict===0&&pending.length===0&&out===0;
 state.previous=chosen;
 return {stats:{n:friends.length,conflict,out,unplaced:pending.length,fullClear,jumps,tested,shifted:delta,enemyPair,maxOffset,maxMove},positions:Object.fromEntries(Object.entries(chosen).map(([id,x])=>[id,{...x.p,dx:x.offset.x,dy:x.offset.y}])),unplaced:pending};
}
const p0=getLegalProfiles().find(x=>x.id==='summon').player;p0.spec='直擊';
const high=structuredClone(p0); high.nonCombatRanks={'27N':4};high.progress.storyByRoute['27N']=40;
for(const axis of skillRequirements['27N'])high.progress.attainedStudy[axis]=1080;
high.equipment=[{kind:'X',tier:4,rolls:[{id:'qty',main:true,q:1.25},{id:'qty',main:false,q:1.25},{id:'cd',main:false,q:1.25},{id:'dur',main:false,q:1.25},{id:'summonrate',main:false,q:1.25}]}];
const cases=[{id:'normal-stage25',stage:25,player:p0,seed:20270102,t:10},
{id:'quantity-stage25',stage:25,player:high,seed:20270102,t:10},
{id:'quantity-stage1',stage:1,player:high,seed:270102,t:10}];
let report={scope:'actual-authority snapshots with legal isolated builds; visible union expanded AABB proxy; not pixel-perfect/continuous proof, not formal gameplay.',builds:{normal:p0,quantity:high},policies:policies.map(({offsets,...x})=>({...x,candidates:offsets.length})),runs:[]};let saved=[];
for(const f of cases){const v=validateDebugBuild(f.player);if(!v.ok||!v.eligible)throw Error(JSON.stringify(v));const s=createBattleSession({...prepareDebugBattle({player:f.player,stage:f.stage,seed:f.seed}),emitEvents:true});
 const hash=createHash('sha256'),states=Object.fromEntries(policies.map(p=>[p.id,{previous:{},sums:{frames:0,nonempty:0,fullClear:0,conflict:0,out:0,unplaced:0,peakUnplaced:0,jumps:0,tested:0,shifted:0,enemyPair:0,maxOffset:0,maxMove:0},elapsedMs:0}]));
 let peak=0,peakTime=null,exactCoincidentFrames=0,ownerCoincidentFrames=0,authoritySummonEvents={},allTypes={},maxVisualMiss=0,bestScore=-Infinity,best=null;
 for(let i=0;i<=Math.round(f.t/.05)&&!s.done;i++){s.advanceTo(i*.05);const snap=s.snapshot(),events=s.drainEvents();const serial=JSON.stringify({snapshot:snap,events});hash.update(serial);
 const a=snap.actors,friends=a.filter(isFriendly),main=a.find(a=>a.kind==='player');if(friends.length>peak){peak=friends.length;peakTime=snap.time;}
 let exact=0,ownerExact=0;for(let j=0;j<friends.length;j++){const x=friends[j];allTypes[x.skillId]=true;if(main&&dist(x,main)<1e-7)ownerExact++;for(let k=0;k<j;k++)if(dist(x,friends[k])<1e-7)exact++;}
 exactCoincidentFrames+=Number(exact>0);ownerCoincidentFrames+=Number(ownerExact>0);
 for(const e of events){const id=e.sourceId??e.actorId;if(friends.some(a=>a.id===id)&&['segment','root','hit','control'].includes(e.type)){authoritySummonEvents[e.type]=(authoritySummonEvents[e.type]??0)+1;}}
 const placements={};for(const p of policies){const st=states[p.id],t0=performance.now();const result=placement(a,st,p);st.elapsedMs+=performance.now()-t0;placements[p.id]=result;let m=result.stats,q=st.sums;q.frames++;q.nonempty+=Number(m.n>0);if(m.n>0)q.fullClear+=Number(m.fullClear);for(const k of ['conflict','out','unplaced','jumps','tested','shifted','enemyPair'])q[k]+=m[k];for(const k of ['maxOffset','maxMove'])q[k]=Math.max(q[k],m[k]);q.peakUnplaced=Math.max(q.peakUnplaced,m.unplaced);}
 if(serial!==JSON.stringify({snapshot:snap,events}))throw Error('snapshot or events mutated');
 const score=friends.length*100+placements.anchor.stats.conflict+exact*10+ownerExact*10;
 if(i>0&&score>bestScore){bestScore=score;best={caseId:f.id,stage:f.stage,seed:f.seed,t:snap.time,actors:a,counts:snap.counts,events:events.filter(e=>['root','segment','hit','heal','control','spawn','summonEnd','death'].includes(e.type)).slice(0,50),placements};}
 }
 const result={id:f.id,stage:f.stage,seed:f.seed,time:s.time,partial:!s.done,peak,peakTime,actualTypes:Object.keys(allTypes),exactCoincidentFrames,ownerCoincidentFrames,authoritySummonEvents,readbackDigest:hash.digest('hex'),policyStats:Object.fromEntries(Object.entries(states).map(([k,v])=>[k,{...v.sums,elapsedMs:v.elapsedMs}]))};report.runs.push(result);saved.push(best);console.log(JSON.stringify(result));s.dispose();
}
for(const f of saved){f.actors=f.actors.map(a=>({...a,body:body(a)}));}
writeFileSync(path.join(out,'summon-placement.json'),JSON.stringify(report,null,2)+'\n');writeFileSync(path.join(out,'summon-frames.json'),JSON.stringify(saved,null,2)+'\n');
