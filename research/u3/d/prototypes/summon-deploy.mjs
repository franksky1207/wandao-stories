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
export function place(ctx,d,original,policy,env){
 const b=env[d.skillId]; if(!b||d.team!=='player')return original;
 const friends=ctx.living().filter(isFriend),owner=ctx.actor(d.ownerId);
 // Near mode puts mobile at its original local target; forward mode releases mobile from
 // the lower forward formation, preserving stationary near-target deployment semantics.
 const target=policy.startsWith('forward')&&d.mobile?{x:owner.x,y:owner.y-.135}:original;
 const l=Math.max(d.r,-b.l),r=Math.min(1-d.r,1-b.r),t=Math.max(d.r,-b.t),bot=Math.min(1-d.r,1-b.b);
 const clamp=(p)=>({x:Math.min(r,Math.max(l,p.x)),y:Math.min(bot,Math.max(t,p.y))});
 let candidate=[clamp(target)];
 for(let y=t;y<=bot+eps;y+=.025)for(let x=l;x<=r+eps;x+=.025)candidate.push({x:Math.min(r,x),y:Math.min(bot,y)});
 const current=friends.map(a=>box(a,envOf(a,env)));
 candidate.sort((a,b)=>hypot(a,target)-hypot(b,target)||a.y-b.y||a.x-b.x);
 let best;if(policy==='forward-pulse-reserve'){const busy=new Set(friends.map(a=>a.state?.researchSlot));const slots=reservations.filter(r=>r.skillId===d.skillId&&!busy.has(r.id)).sort((x,y)=>hypot(x,target)-hypot(y,target)||x.id.localeCompare(y.id));const slot=slots.find(p=>inBounds(p,b,d.r)&&!current.some(q=>coll(box(p,b),q)));if(slot)best={x:slot.x,y:slot.y,slot:slot.id};}else best=candidate.find(p=>inBounds(p,b,d.r)&&!current.some(q=>coll(box(p,b),q)));
 const m=ctx.metrics.researchFormation??={spawns:0,spawnFailures:0,maxSpawnShift:0,moved:0,blocked:0,detours:0,sweeps:0,byFamily:{},targetObservations:0,actualOriginChecks:0,originMismatch:0};
 m.spawns++;m.byFamily[d.skillId]??={spawn:0,motion:0,blocked:0,targetChanges:0};m.byFamily[d.skillId].spawn++;
 if(!best){m.spawnFailures++;return original;} // never conceal failed allocation/omit actor
 m.maxSpawnShift=Math.max(m.maxSpawnShift,hypot(best,original));return best;
}
export function moveFormation(ctx,dt,env,policy){
 const f=ctx.living().filter(isFriend),old=new Map(f.map(a=>[a.id,pt(a)])),proposed=new Map(old);
 const m=ctx.metrics.researchFormation;if(!m||!(dt>0))return;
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
  for(const fraction of [1,.5,.25]){for(const angle of angleList.slice(0,7)){const t=theta+angle,p={x:origin.x+dist*fraction*Math.cos(t),y:origin.y+dist*fraction*Math.sin(t)};if(safe(p)){accepted=p;chosenAngle=angle;break;}}if(accepted)break;}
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
 const end={x:from.x+vx,y:from.y+vy};
 const p={x:Math.max(Math.max(a.r,-b.l),Math.min(Math.min(1-a.r,1-b.r),end.x)),y:Math.max(Math.max(a.r,-b.t),Math.min(Math.min(1-a.r,1-b.b),end.y))};
 const safe=z=>f.every(o=>!sweptOverlap(from,z,b,o,o,envOf(o,env)))&&(policy!=='forward-pulse-reserve'||reservations.every(o=>o.id===a.state.researchSlot||!sweptOverlap(from,z,b,o,o,env[o.skillId])));
 let fraction=1;if(!safe(p)){let lo=0,hi=1;for(let i=0;i<40;i++){let u=(lo+hi)/2,z={x:from.x+(p.x-from.x)*u,y:from.y+(p.y-from.y)*u};if(safe(z))lo=u;else hi=u;}fraction= Math.max(0,lo-1e-7);}
 const x=(p.x-from.x)*fraction,y=(p.y-from.y)*fraction,clipped=Math.abs(x-vx)>1e-8||Math.abs(y-vy)>1e-8;
 if(clipped&&ctx.metrics.researchFormation)ctx.metrics.researchFormation.clippedForces=(ctx.metrics.researchFormation.clippedForces??0)+1;
 return {x,y,clipped};
}
