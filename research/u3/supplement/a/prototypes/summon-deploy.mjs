// U3 isolated candidate only. Engine coordinates, not a renderer offset.
// Reservation envelope is a visibility constraint, distinct from legal target collision radius.
const eps=1e-9;
const fam=new Set(['10A','14B','18A','20A','35A']);
const isFriend=a=>a?.alive&&a.team==='player'&&(a.kind==='player'||fam.has(a.skillId)&&['summon','decoy'].includes(a.kind));
const pt=a=>({x:a.x,y:a.y});
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const box=(p,b)=>({l:p.x+b.l,r:p.x+b.r,t:p.y+b.t,b:p.y+b.b});
const coll=(a,b)=>a.l<b.r-eps&&a.r>b.l+eps&&a.t<b.b-eps&&a.b>b.t+eps;
// Minkowski slabs on relative linear motion. Half-open boundary touch is legal.
export function sweptOverlap(a0,a1,ba,b0,b1,bb){
 const p={x:a0.x-b0.x,y:a0.y-b0.y},v={x:a1.x-a0.x-b1.x+b0.x,y:a1.y-a0.y-b1.y+b0.y};
 let lo=0,hi=1;
 for(const [axis,min,max] of [['x',bb.l-ba.r+eps,bb.r-ba.l-eps],['y',bb.t-ba.b+eps,bb.b-ba.t-eps]]){
   if(Math.abs(v[axis])<eps){if(p[axis]<=min||p[axis]>=max)return false;}
   else{const x=(min-p[axis])/v[axis],y=(max-p[axis])/v[axis];lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(lo>=hi)return false;}
 }
 return lo<hi&&hi>0&&lo<1;
}
export function envOf(a,env){return env[a.kind==='player'?'player':a.skillId];}
export function inBounds(p,b,r=0){return p.x>=Math.max(r,-b.l)-eps&&p.x<=Math.min(1-r,1-b.r)+eps&&p.y>=Math.max(r,-b.t)-eps&&p.y<=Math.min(1-r,1-b.b)+eps;}
// Static per-family upper-reservation with 18 slots (17 simultaneous overall) and both mobile families at lower/forward
// side. Slots reserved for every legal simultaneous body even if inactive;
// no moving existing allies to reclaim a position. Deliberately conservative.
export const reservePattern={'10A':[[.12,.61],[.36,.61],[.62,.61],[.86,.61]],'14B':[[.10,.83],[.90,.984]],'18A':[[.12,.14],[.34,.14],[.66,.14],[.88,.14]],'20A':[[.50,.15],[.30,.79],[.70,.79],[.90,.76]],'35A':[[.11,.34],[.36,.34],[.61,.34],[.86,.34]]};
const reservations=Object.entries(reservePattern).flatMap(([skillId,pts])=>pts.map(([x,y],i)=>({id:skillId+'#'+i,skillId,x,y})));
const angleList=[0,Math.PI/6,-Math.PI/6,Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2,2*Math.PI/3,-2*Math.PI/3,Math.PI];
// A movable, constructive witness of possible future bodies. No physical actors occupy
// these locations. Every accepted endpoint either preserves or relocates all conflicting
// *empty* witnesses; actors may traverse them without collision.
const grids=new Map();
const dynamic=p=>p.startsWith('forward-pulse-dynamic');
function targets(id,env,r=.015){
 const key=id+':'+r;
 if(!grids.has(key)){
  const b=env[id],l=Math.max(r,-b.l),rr=Math.min(1-r,1-b.r),t=Math.max(r,-b.t),bot=Math.min(1-r,1-b.b),g=[];
  const xs=[l,rr],ys=[t,bot];
  for(let x=l;x<rr;x+=.025)xs.push(x);
  for(let y=t;y<bot;y+=.025)ys.push(y);
  for(const x of xs)for(const y of ys)g.push({x,y});grids.set(key,g);
 }return grids.get(key);
}
const fit=(p,id,r,env,occupied)=>inBounds(p,env[id],r)&&occupied.every(o=>!coll(box(p,env[id]),box(o,env[o.kind==='player'?'player':o.skillId])));
function state(ctx,owner,env){
 if(ctx.dynamicFormation)return ctx.dynamicFormation;
 const nominal=Object.fromEntries(Object.entries(reservePattern).map(([id,v])=>[id,v.length]));
 const parsed=owner.skills?.filter(s=>fam.has(s.id))??[];
 const counts=parsed.length?Object.fromEntries(parsed.map(s=>{
   const n=s.numeric.summon,g=owner.gear??{},q=n.quantityEligible&&s.numeric.supportedAffixes.includes('數')?(g.qty??0):0,life=n.lifespanCandidateSeconds*(1+(s.numeric.supportedAffixes.includes('持')?(g.dur??0):0)),cd=s.cd*(1-(g.cd??0));
   return [s.id,n.initialCount*(1+Math.ceil(q-1e-12))*(Math.floor(life/cd+1e-12)+1)];
 })):nominal;
 const empty=reservations.filter((a)=>Number(a.id.split('#')[1])<(counts[a.skillId]??0)).map(a=>({...a}));
 const m=ctx.metrics.researchFormation??={spawns:0,spawnFailures:0,maxSpawnShift:0,moved:0,blocked:0,detours:0,sweeps:0,byFamily:{},targetObservations:0,actualOriginChecks:0,originMismatch:0};
 m.capacity=counts;m.virtualMoves=0;m.released=0;m.invalidWitness=0;m.reserveBlocks=0;m.reserveOverflow=0;m.witnessChecks=0;
 const f={empty,live:new Map()};ctx.dynamicFormation=f;
 // Witness counts are an upper arithmetic envelope, not a new runtime cap.
 if(empty.length!==Object.values(counts).reduce((a,b)=>a+b,0))m.reserveOverflow++;
 return f;
}
function sync(ctx,env){
 const owner=ctx.living().find(a=>a.kind==='player');if(!owner)return null;
 const f=state(ctx,owner,env),m=ctx.metrics.researchFormation;
 for(const [id,slot] of f.live){const a=ctx.actor(id);if(!a?.alive){f.live.delete(id);f.empty.push({...slot,x:a?.x??slot.x,y:a?.y??slot.y});m.released++;}}
 return f;
}
export function register(ctx,a,slot){if(slot&&ctx.dynamicFormation)ctx.dynamicFormation.live.set(a.id,{id:slot,skillId:a.skillId,x:a.x,y:a.y});}
function repack(ctx,f,occupied,env,oldPoint,skip=null,onlyTest=false){
 const m=ctx.metrics.researchFormation;const keep=[],affected=[];
 const occupiedBoxes=occupied.map(a=>box(a,envOf(a,env)));
 const free=(p,id,boxes)=>inBounds(p,env[id],.015)&&!boxes.some(o=>coll(box(p,env[id]),o));
 for(const w of f.empty){if(w.id===skip)continue;(free(w,w.skillId,occupiedBoxes)?keep:affected).push(w);}
 if(!affected.length)return keep;
 const blocked=occupiedBoxes.concat(keep.map(a=>box(a,envOf(a,env))));let repair=[];
 for(const w of affected){
  const b=env[w.skillId],probes=[oldPoint,...targets(w.skillId,env)].filter(Boolean);
  let best=null,d=Infinity;
  for(const p of probes){const ds=hypot(p,w);if(ds>=d)continue;const n=box(p,b);if(inBounds(p,b,.015)&&!blocked.some(o=>coll(n,o))){best=p;d=ds;}}
  if(!best)return null;const nw={...w,x:best.x,y:best.y};repair.push(nw);blocked.push(box(nw,b));
 }
 if(!onlyTest)m.virtualMoves+=repair.length;
 return [...keep,...repair];
}
function commitWitness(ctx,f,occupied,env,oldPoint,skip){
 const q=repack(ctx,f,occupied,env,oldPoint,skip);if(!q){ctx.metrics.researchFormation.reserveBlocks++;return false;}f.empty=q;return true;
}
export function place(ctx,d,original,policy,env){
 const b=env[d.skillId]; if(!b||d.team!=='player')return original;
 const friends=ctx.living().filter(isFriend),owner=ctx.actor(d.ownerId);
 // Near mode puts mobile at its original local target; forward mode releases mobile from
 // the lower forward formation, preserving stationary near-target deployment semantics.
 const target=policy.startsWith('forward')&&d.mobile&&(!(policy.endsWith('-near14'))||d.skillId!=='14B')?{x:owner.x,y:owner.y-.135}:original;
 const l=Math.max(d.r,-b.l),r=Math.min(1-d.r,1-b.r),t=Math.max(d.r,-b.t),bot=Math.min(1-d.r,1-b.b);
 const clamp=(p)=>({x:Math.min(r,Math.max(l,p.x)),y:Math.min(bot,Math.max(t,p.y))});
 let candidate=[clamp(target)];
 for(let y=t;y<=bot+eps;y+=.025)for(let x=l;x<=r+eps;x+=.025)candidate.push({x:Math.min(r,x),y:Math.min(bot,y)});
 const current=friends.map(a=>box(a,envOf(a,env)));
 candidate.sort((a,b)=>hypot(a,target)-hypot(b,target)||a.y-b.y||a.x-b.x);
 let best;if(dynamic(policy)){
  const f=sync(ctx,env),m=ctx.metrics.researchFormation;
  const slots=f.empty.filter(w=>w.skillId===d.skillId).sort((a,b)=>hypot(a,target)-hypot(b,target)||a.id.localeCompare(b.id)),slot=slots[0];
  // Find a true nearby free point while proving remaining future slots possible.
  // Limit expensive relocation trials; a constructive own witness is always a fallback under invariant.
  candidate=candidate.filter(p=>fit(p,d.skillId,d.r,env,friends));
  if(slot){
   for(const p of [...candidate.slice(0,12),slot]){
    if(!fit(p,d.skillId,d.r,env,friends))continue;
    if(commitWitness(ctx,f,[...friends,{...p,skillId:d.skillId}],env,slot,slot.id)){best={...p,slot:slot.id};break;}
   }
  }else{m.reserveOverflow++;best=candidate[0];}
 }else if(policy==='forward-pulse-reserve'){const busy=new Set(friends.map(a=>a.state?.researchSlot));const slots=reservations.filter(r=>r.skillId===d.skillId&&!busy.has(r.id)).sort((x,y)=>hypot(x,target)-hypot(y,target)||x.id.localeCompare(y.id));const slot=slots.find(p=>inBounds(p,b,d.r)&&!current.some(q=>coll(box(p,b),q)));if(slot)best={x:slot.x,y:slot.y,slot:slot.id};}else best=candidate.find(p=>inBounds(p,b,d.r)&&!current.some(q=>coll(box(p,b),q)));
 const m=ctx.metrics.researchFormation??={spawns:0,spawnFailures:0,maxSpawnShift:0,moved:0,blocked:0,detours:0,sweeps:0,byFamily:{},targetObservations:0,actualOriginChecks:0,originMismatch:0};
 m.spawns++;m.byFamily[d.skillId]??={spawn:0,motion:0,blocked:0,targetChanges:0};m.byFamily[d.skillId].spawn++;
 if(!best){m.spawnFailures++;return original;} // never conceal failed allocation/omit actor
 m.maxSpawnShift=Math.max(m.maxSpawnShift,hypot(best,original));return best;
}
export function moveFormation(ctx,dt,env,policy){
 const f=ctx.living().filter(isFriend),old=new Map(f.map(a=>[a.id,pt(a)])),proposed=new Map(old);
 const m=ctx.metrics.researchFormation;if(!m||!(dt>0))return; const df=dynamic(policy)?sync(ctx,env):null;
 const fast=policy==='forward-pulse-fast',shared=fast?ctx.hostiles(f.find(a=>a.kind==='player')):null;
 // Motion at every actual engine event boundary and tick. Continuous straight-line
 // between boundary positions; compare relative trajectories including already accepted paths.
 for(const a of f.filter(a=>a.mobile&&a.kind==='summon').sort((a,b)=>a.id.localeCompare(b.id))){
  const famStats=m.byFamily[a.skillId]; const origin=old.get(a.id);
  // Actual legal hostile, using the original summon reach. No teleports or artificial reach.
  let target;if(fast){let best=Infinity;for(const t of shared){const d=hypot(origin,t);if(d<=a.range+eps&&(d<best||d===best&&t.id.localeCompare(target.id)<0)){target=t;best=d;}}}else target=ctx.hostiles(ctx.actor(a.ownerId)).filter(t=>hypot(origin,t)<=a.range+eps).sort((x,y)=>hypot(origin,x)-hypot(origin,y)||x.id.localeCompare(y.id))[0];
  if(!target)continue;m.targetObservations++;if(a.state.formationTarget&&a.state.formationTarget!==target.id)famStats.targetChanges++;
  a.state.formationTarget=target.id;
  const d=hypot(origin,target),stop=(target.r??0)+a.r;
  // Preserve original pre-pulse speed budget: upcoming 10A pounce interval gets
  // 1.5×, other movement pulses 1×; after final scheduled pulse no travel.
  const next=policy.startsWith('forward-pulse')?a.state.researchMoveWindows?.find(x=>x.at>=ctx.now-1e-9):null;
  if(policy.startsWith('forward-pulse')&&!next)continue;const factor=next?.kind==='summonPounce'?1.5:1;
  if(next?.kind==='summonPounce')m.pounceIntervals=(m.pounceIntervals??0)+1;
  const dist=Math.min((ctx.params.summonMoveSpeed??.18)*factor*dt,Math.max(0,d-stop));
  if(dist<=eps)continue;
  const theta=Math.atan2(target.y-origin.y,target.x-origin.x),b=envOf(a,env);
  const safe=p=>inBounds(p,b,a.r)&&(policy!=='forward-pulse-reserve'||reservations.every(o=>o.id===a.state.researchSlot||!sweptOverlap(origin,p,b,o,o,env[o.skillId])))&&f.every(o=>{if(a.id===o.id)return true;m.sweeps++;return !sweptOverlap(origin,p,b,old.get(o.id),proposed.get(o.id),envOf(o,env));});
  // Prefer straight pursuit. If blocked, deterministic detour up to 90°, then shorter steps.
  let accepted=null,chosenAngle=0;
  for(const fraction of [1,.5,.25]){for(const angle of angleList.slice(0,7)){const t=theta+angle,p={x:origin.x+dist*fraction*Math.cos(t),y:origin.y+dist*fraction*Math.sin(t)};if(safe(p)&&(!df||commitWitness(ctx,df,f.map(o=>({...o,...(o.id===a.id?p:proposed.get(o.id))})),env,origin))){accepted=p;chosenAngle=angle;break;}}if(accepted)break;}
  if(accepted){proposed.set(a.id,accepted);m.moved++;famStats.motion++;if(chosenAngle)m.detours++;}
  else{m.blocked++;famStats.blocked++;}
 }
 for(const a of f){const n=proposed.get(a.id);a.x=n.x;a.y=n.y;}
}
export function overlapPairs(actors,env){
 const f=actors.filter(isFriend),pairs=[];
 for(let i=0;i<f.length;i++)for(let j=0;j<i;j++)if(coll(box(f[i],envOf(f[i],env)),box(f[j],envOf(f[j],env))))pairs.push([f[i].id,f[j].id]);
 return pairs;
}
// Forced displacement of targetable player decoy may otherwise cross a friendly
// body in zero logical time. Clip the *actual control vector* along first safe
// interval; keep actual accepted distance/event metadata from forcedMove.
// This is a candidate authority rule, not merely a visual guard.
export function clipForcedFriendly(ctx,a,vx,vy,env,policy){
 if(a?.kind!=='decoy'||a.team!=='player')return {x:vx,y:vy,clipped:false};
 const b=envOf(a,env),from=pt(a),f=ctx.living().filter(x=>isFriend(x)&&x.id!==a.id);
 if(dynamic(policy)){
  const df=sync(ctx,env),m=ctx.metrics.researchFormation,angle=Math.atan2(vy,vx),dist=Math.hypot(vx,vy);
  m.forces=(m.forces??0)+1;m.forcesRequested=(m.forcesRequested??0)+dist;
  const hybrid=policy.endsWith('-hybrid'),groups=hybrid?[{ratios:[1,.85,.7],transient:false},{ratios:[1,.85,.7,.5],transient:true},{ratios:[.5,.25,.1,0],transient:false}]:[{ratios:[1,.85,.7,.5,.25,.1,0],transient:false}];
  for(const group of groups)for(const ratio of group.ratios)for(const offset of [0,Math.PI/12,-Math.PI/12,Math.PI/6,-Math.PI/6,Math.PI/4,-Math.PI/4,Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2]){
   const p={x:from.x+ratio*dist*Math.cos(angle+offset),y:from.y+ratio*dist*Math.sin(angle+offset)};
   if(!inBounds(p,b,a.r)||f.some(o=>coll(box(p,b),box(o,envOf(o,env)))))continue;
   const crosses=f.filter(o=>sweptOverlap(from,p,b,o,o,envOf(o,env))).length;
   if(crosses&&!group.transient)continue;
   if(!commitWitness(ctx,df,[...f,{...a,...p}],env,from))continue;
   m.forcesActual=(m.forcesActual??0)+ratio*dist;m.lateralForce=(m.lateralForce??0)+Number(offset!==0);m.clippedForces=(m.clippedForces??0)+Number(ratio!==1);m.transientForces=(m.transientForces??0)+Number(crosses>0);m.transientPairs=(m.transientPairs??0)+crosses;return {x:p.x-from.x,y:p.y-from.y,clipped:ratio!==1||offset!==0};
  }
  m.failedForces=(m.failedForces??0)+1;return {x:0,y:0,clipped:true};
 }
 const end={x:from.x+vx,y:from.y+vy};
 const p={x:Math.max(Math.max(a.r,-b.l),Math.min(Math.min(1-a.r,1-b.r),end.x)),y:Math.max(Math.max(a.r,-b.t),Math.min(Math.min(1-a.r,1-b.b),end.y))};
 const safe=z=>f.every(o=>!sweptOverlap(from,z,b,o,o,envOf(o,env)))&&(policy!=='forward-pulse-reserve'||reservations.every(o=>o.id===a.state.researchSlot||!sweptOverlap(from,z,b,o,o,env[o.skillId])));
 let fraction=1;if(!safe(p)){let lo=0,hi=1;for(let i=0;i<40;i++){let u=(lo+hi)/2,z={x:from.x+(p.x-from.x)*u,y:from.y+(p.y-from.y)*u};if(safe(z))lo=u;else hi=u;}fraction= Math.max(0,lo-1e-7);}
 const x=(p.x-from.x)*fraction,y=(p.y-from.y)*fraction,clipped=Math.abs(x-vx)>1e-8||Math.abs(y-vy)>1e-8;
 if(clipped&&ctx.metrics.researchFormation)ctx.metrics.researchFormation.clippedForces=(ctx.metrics.researchFormation.clippedForces??0)+1;
 return {x,y,clipped};
}
// Independent pressure probe. Validate each witness and actual actor at a sampled
// boundary incl. future births. Witnesses are not actors and never enter the renderer.
export function inspectWitness(ctx,env){
 const s=sync(ctx,env);if(!s)return null;
 const real=ctx.living().filter(isFriend),all=[...real,...s.empty],m=ctx.metrics.researchFormation;
 const pairs=[];for(let i=0;i<all.length;i++)for(let j=0;j<i;j++){const a=all[i],b=all[j];if(coll(box(a,envOf(a,env)),box(b,envOf(b,env))))pairs.push([a.id,b.id]);}
 m.witnessChecks++;if(pairs.length)m.invalidWitness++;
 return {pairs,overflow:all.filter(a=>!inBounds(a,envOf(a,env),a.r??.015)).map(a=>a.id),future:s.empty.length,alive:real.length-1,counts:m.capacity};
}
