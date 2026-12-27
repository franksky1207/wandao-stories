// 3A math research. Sources are compiled candidate segments and formal contracts.
// All geometric dimensions below are replaceable research candidates, not final balance.
import {distance, inRange, queryArea, queryLine, queryCone, segmentCircle} from './geometry.mjs';
import {route21to40} from './skills-21-40.mjs';
const EPS=1e-9, pi=Math.PI;
const point=a=>({x:+a.x,y:+a.y});
const unit=(a,b)=>{const x=b.x-a.x,y=b.y-a.y,L=Math.hypot(x,y);return L>EPS?{x:x/L,y:y/L}:{x:0,y:-1};};
const perp=v=>({x:-v.y,y:v.x});
const pt=(a,v,t)=>({x:a.x+v.x*t,y:a.y+v.y*t});
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const rotate=(v,a)=>({x:v.x*Math.cos(a)-v.y*Math.sin(a),y:v.x*Math.sin(a)+v.y*Math.cos(a)});
const clampPoint=p=>({x:Math.max(0,Math.min(1,p.x)),y:Math.max(0,Math.min(1,p.y))});
const byId=(a,b)=>String(a.id).localeCompare(String(b.id));
const unique=xs=>Array.from(new Map(xs.filter(Boolean).map(a=>[a.id,a])).values());
const alive=a=>a&&a.alive!==false&&a.hp>0;
const value=(actor,skill,field,tag)=>skill.numeric?.supportedAffixes?.includes(tag)?Math.max(0,actor.gear?.[field]??0):0;
const key=id=>'skillRoot:'+id;
function metric(ctx,k,n=1){ctx.metrics??={};ctx.metrics[k]=(ctx.metrics[k]??0)+n;}
function coverage(ctx,r,s,executed,reason='route'){
 metric(ctx,'skillSegmentsResolved');
 const k=r.skill.id+'-'+r.tier+':'+s.index;
 const v=ctx.metrics.segmentVisits??={};v[k]=(v[k]??0)+1;
 const detail=ctx.metrics.segmentOutcomes??={};const slot=detail[k]??={executed:0,guarded:0,reasons:{}};
 if(executed)slot.executed++;else{slot.guarded++;slot.reasons[reason]=(slot.reasons[reason]??0)+1;metric(ctx,'skillNoEffect');}
 ctx.skillCoverage?.add(k);ctx.trace?.({type:'skillSegment',skillId:r.skill.id,tier:r.tier,index:s.index,kind:s.kind,rootId:r.id,executed,reason});
}
function rangeOf(ctx,a,sk){const scale=ctx.params?.scale??.07;return {reach:(typeof sk.range==='number'?sk.range:sk.range?.reach??sk.numeric?.range?.reach??0)*scale*(1+value(a,sk,'reach','距')),area:(typeof sk.area==='number'?sk.area:sk.numeric?.range?.areaRadius??0)*scale*(1+value(a,sk,'area','範'))};}
function sortNear(xs,p){return [...xs].sort((a,b)=>distance(a,p)-distance(b,p)||byId(a,b));}
function legalHostiles(ctx,a){
 // The context is authoritative for faction, decoy targeting and summon exclusions.
 return ctx.hostiles(a).filter(alive);
}
function select(ctx,a,sk,reach,area){
 const targeting=sk.formal?.targeting??sk.numeric?.targetSelection??sk.aim??'';
 const pool=legalHostiles(ctx,a).filter(x=>inRange(a,x,reach||area));
 if(!pool.length)return null;
 if(/最高生命|最高的|高血|高生命|血量最高/.test(targeting))return [...pool].sort((x,y)=>y.hp-x.hp||distance(a,x)-distance(a,y)||byId(x,y))[0];
 if(/最深/.test(targeting))return [...pool].sort((x,y)=>distance(a,y)-distance(a,x)||byId(x,y))[0];
 if(/密群|密點|最密|密集|最擠/.test(targeting) && area>EPS){
  // Actual 2D occupancy; only these specified density selectors need many target checks.
  return [...pool].map(x=>[x,queryArea(pool,x,area).length]).sort((x,y)=>y[1]-x[1]||distance(a,x[0])-distance(a,y[0])||byId(x[0],y[0]))[0][0];
 }
 return sortNear(pool,a)[0];
}
function qty(ctx,a,sk,rootId,unitIndex){
 const q=value(a,sk,'qty','數'),i=Math.floor(q),frac=q-i;
 const u=ctx.random('quantity',rootId+':'+unitIndex);
 metric(ctx,'skillQuantityUnits');
 const extra=i+(u<frac?1:0); metric(ctx,'skillQuantityExtras',extra);return extra;
}
function schedule(ctx,r,s,offset,copy=0,extra={}){
 r.pending++;
 ctx.schedule(Math.max(0,offset),'skill',{actorId:r.actorId,ownerId:r.actorId,skillId:r.skill.id,tier:r.tier,rootId:r.id,segment:s.index,kind:s.kind,family:s.eventFamily,copy,...extra});
}
function release(ctx,r){if(--r.pending===0)ctx.state.delete(key(r.id));}
function altoffs(ctx,r,s,offset,copy=0,extra={}){schedule(ctx,r,s,offset,copy,extra);}
function periodicPlan(ctx,r,a,sk){
 const n=sk.numeric,segments=sk.segments;
 const sum=n.summon;
 const freq=value(a,sk,sum?'summonrate':'dotrate',sum?'召':'頻');
 const longer=value(a,sk,'dur','持');
 const periodic=segments.filter(s=>s.eventFamily==='S'||s.eventFamily==='T');
 const delays=new Map(segments.map(s=>[s.index,s.delaySeconds]));
 const period=s=>s.eventFamily==='S'||s.eventFamily==='T';
 // Preserve the candidate original pulse spacing. Increasing actual tick frequency
 // creates legal additional identical pulse slots within the extended lifespan.
 const sourceDuration=sum?.lifespanCandidateSeconds??n.durationSeconds??0;
 const end=sourceDuration*(1+longer);
 const expanded=[];
 if(periodic.length&&sourceDuration>0){
  for(const s of periodic)delays.set(s.index,s.delaySeconds/(1+freq));
  const groups=new Map();
  for(const s of periodic){
   const g=s.kind+':'+(s.slot??'');
   if(!groups.has(g))groups.set(g,[]);groups.get(g).push(s);
  }
  if(freq||longer)for(const group of groups.values()){
    const first=group[0],last=group.at(-1);
    const interval=group.length>1?(group[1].delaySeconds-group[0].delaySeconds):(n.tickSeconds||sum?.biteIntervalSeconds||n.nominalSegmentIntervalSeconds||0);
    if(interval<=EPS)continue;
    // For 11A primary/secondary slot groups preserve distinct transfer ownership.
    for(let t=last.delaySeconds/(1+freq)+interval/(1+freq),i=0;t<end-EPS;t+=interval/(1+freq),i++)expanded.push({s:first,offset:t,variant:i+1,extraPulse:true});
  }
 }
 // Authored natural exit stages move with duration (no extra authored exit).
 if(longer&&sourceDuration)for(const s of segments)if(s.kind==='summonExit'||s.kind==='orbitExit'||s.kind==='waveExit'||s.kind==='endingShatter'||s.kind==='flameEnd'||s.kind==='wallMerge')delays.set(s.index,s.delaySeconds+sourceDuration*longer);
 if(sum){
   r.lifeSeconds=end;
   const k=sum.initialCount??1;
   let total=k;
   if(sum.quantityEligible&&sk.numeric.supportedAffixes.includes('數'))for(let i=0;i<k;i++)total+=qty(ctx,a,sk,r.id,i);
   r.summons=[];
   for(let i=0;i<total;i++){
     const origin=(sk.id==='14B'||sk.id==='18A'||sk.id==='35A')?r.aim:pt(r.origin,r.side,(i%3-1)*r.width*2);
     const decoy=sk.id==='35A';
     const spawn=ctx.spawnSummon(a,{kind:decoy?'decoy':'summon',x:clampPoint(origin).x,y:clampPoint(origin).y,r:r.width,lifeSeconds:end,skillId:sk.id,rootId:r.id,ownerId:a.id,mobile:sk.id==='10A'||sk.id==='14B',range:r.reach,attackReach:sk.id==='10A'?r.width*2:r.area||r.reach,hpAsPlayerHpFraction:sum.hpAsPlayerHpFraction,canDie:decoy},{actorId:a.id,ownerId:a.id,rootId:r.id,skillId:sk.id,tier:r.tier,family:'S'});
     r.summons.push(spawn?.id??spawn);
   }
 }
 for(const s of segments){
  if(sum&&s.quantityBySummonSpawn){
   for(let c=0;c<r.summons.length;c++)schedule(ctx,r,s,delays.get(s.index),c);
  }else schedule(ctx,r,s,delays.get(s.index),0);
  if(s.qualifiesForQuantity&&sk.numeric.supportedAffixes.includes('數')){
   const copies=qty(ctx,a,sk,r.id,s.index);
   for(let c=1;c<=copies;c++)schedule(ctx,r,s,delays.get(s.index),c);
   if(sk.id==='02A')r.data.orbitCount=1+copies; // actual extra orbit objects; each follows its own path.
  }
 }
 if(sk.id==='11A'&&segments.some(x=>x.kind==='dotTransfer')){const first=segments.find(x=>x.kind==='dotTransfer');schedule(ctx,r,first,1,0,{phase:'transferCheck'});}
 if(sk.id==='02A'&&r.data.orbitCount>1)for(const s of segments)if(s.kind==='orbitContact')for(let c=1;c<r.data.orbitCount;c++)schedule(ctx,r,s,delays.get(s.index),c);
 for(const p of expanded){
   const copies=sum&&p.s.quantityBySummonSpawn?r.summons.length:1;
   for(let c=0;c<copies;c++)schedule(ctx,r,p.s,p.offset,c,{extraPulse:true,variant:p.variant});
 }
}
export function castSkill(ctx,actor,skill,rootId){
 if(!alive(actor))return false;
 const tier=+skill.tier, segments=skill.segments;
 if(!(tier>=1&&tier<=4)||!Array.isArray(segments)||!segments.length)throw new Error('Invalid compiled skill '+skill.id);
 const healOnly=skill.id==='09A'||skill.id==='36A';
 if(healOnly&&!(actor.hp<actor.maxHp))return false;
 const {reach,area}=rangeOf(ctx,actor,skill),target=healOnly?actor:select(ctx,actor,skill,reach,area);
 if(!target)return false;
 const origin=point(actor),aim=point(target),dir=unit(origin,aim),scale=ctx.params?.scale??.07;
 const r={id:rootId,actorId:actor.id,skill,tier,created:ctx.now,origin,aim,primaryId:target.id,dir,side:perp(dir),reach,area,scale,width:ctx.params?.skillLineHalfWidth??scale*.18,seen:new Map(),kindCount:new Map(),data:{},pending:0,summons:[]};
 // 3D research geometry correction: fixed contour follows the cast-time target silhouette, not an empty outer ring.
 if(skill.id==='15A')r.data.ringRadius=Math.min(area,(target.r??0)+area*.35*.5);
 if(skill.id==='31A'){
  const k='ledger:'+actor.id+':31A';
  const n=(ctx.state.get(k)??0)+1;ctx.state.set(k,n%3);
  r.data.ledgerEligible=n===3;
 }
 ctx.state.set(key(rootId),r);
 // Cast is an actual committed event. On 23A an arch is created at the locked aim here.
 const meta={actorId:actor.id,ownerId:actor.id,rootId,skillId:skill.id,tier,family:'P',kind:'cast',point:aim,sourcePoint:origin,targetId:target.id};
 if(skill.id==='23A')ctx.hook('named',{...meta,eventName:'archCreated'});
 periodicPlan(ctx,r,actor,skill);
 if(!r.pending)ctx.state.delete(key(rootId));
 return true;
}
function helper(ctx,r,s,e){
 const actor=ctx.actor(r.actorId),summon=ctx.actor(r.summons[e.copy??0]),me=(s.eventFamily==='S'&&summon)?summon:actor;
 const H={
  castActor:actor,me,dir:r.dir,side:r.side,width:r.width,pt,perp,unit,point,rotate,lerp,clampPoint,
  hostiles:()=>legalHostiles(ctx,actor),
  target:(id=r.primaryId)=>{const x=ctx.actor(id);return x&&alive(x)&&(ctx.legalTarget?ctx.legalTarget(actor,x):x.team!==actor.team&&x.kind!=='summon')?x:undefined;},
  near:(p,range=r.reach,excluded=new Set())=>sortNear(legalHostiles(ctx,actor).filter(x=>!excluded.has(x.id)&&inRange(p,x,range)),p)[0],
  area:(p,rad=r.area)=>{H.lastQuery={type:'area',kind:'area',point:p,center:p,radius:rad,normalized:true};return queryArea(legalHostiles(ctx,actor),p,rad);},
  line:(a,b,w=r.width)=>{H.lastQuery={type:'line',kind:'line',start:a,end:b,width:w,normalized:true};return queryLine(legalHostiles(ctx,actor),a,b,w);},
  cone:(p,d,range=r.reach,angle=pi/3)=>{H.lastQuery={type:'cone',kind:'cone',origin:p,direction:d,range,halfAngle:angle,normalized:true};return queryCone(legalHostiles(ctx,actor),p,d,range,angle);},
  hits:[],actions:0,guardReason:null,hadHit:()=>H.hits.some(x=>x.actual>0),
  get meta(){return {actorId:r.actorId,ownerId:r.actorId,sourceId:me?.id??r.actorId,rootId:r.id,skillId:r.skill.id,tier:r.tier,segment:s.index,kind:s.kind,family:s.eventFamily,point:r.aim,direction:r.dir,sourcePoint:point(me??r.origin),copy:e.copy??0,variant:e.variant??0,committed:true};},
  hook:(eventName,extra={})=>{H.actions++;return ctx.hook('named',{...H.meta,name:eventName,eventName,eventId:r.id+':'+s.index+':'+(e.copy??0)+':'+(e.variant??0)+':named:'+eventName,...extra});},
  control:(target,c,extra={})=>ctx.control(actor,target,c,{...H.meta,...extra}),
  damage:(target,pct,meta)=>ctx.damage(actor,target,pct,meta),
 };
 // A source-specific candidate control record is distinct from hit damage. Explicit
 // 06A "returnWave" is formal; candidate omitted the stage-II/III first return push.
 H.controls=(target,overrides={})=>{
  if(!alive(target)||overrides.skipControl)return [];
  let cs=(r.skill.controlEffects??[]).filter(c=>c.segmentIndex===s.index||c.segmentKind===s.kind);
  if(r.skill.id==='06A'&&s.kind==='returnWave'&&!cs.some(c=>c.effect==='push'))cs=[...cs,{effect:'push',distance:ctx.params?.waveReturnPushUnits??1.2,formalGapCandidate:true}];
  const out=[];
  for(const c of cs){
   // displacement in normalized world coordinates. actual control legality owned by model.
   const direction=c.effect==='pull'?unit(target,r.aim):c.effect==='fold'?unit(target,pt(r.aim,r.dir,r.scale*(c.distance??0))):unit(r.origin,target);
   const amount=(c.distance??0)*r.scale;
   const seconds=(c.seconds??0)*(c.affectedByDuration?1+value(actor,r.skill,'dur','持'):1);
   if(c.effect==='taunt'&&target.kind!=='enemy')continue;
   const action={kind:c.effect==='fold'?'teleport':c.effect,seconds,distance:amount,direction,dx:direction.x*amount,dy:direction.y*amount,targetPoint:pt(target,direction,amount),center:r.aim,decoyId:r.summons[e.copy??0],formalGapCandidate:!!c.formalGapCandidate};
   const result=H.control(target,action);
   out.push(result);r.data.controlResults??=new Map();r.data.controlResults.set(target.id,result);
  }
  return out;
 };
 H.hit=(targets,overrides={})=>{
  const hits=[];
  const typedKey=(s.sharedRootTargetLimitByKind?s.kind:s.sharedRootSurfaceLimit?'surface':r.skill.id==='21A'?'bottleChildren':s.kind)+':';
  const limit=overrides.limit??s.targetCap;
  const cap=overrides.cap??limit??Infinity;
  const decay=overrides.decay??s.decay??1;
  const pts={normalized:true,...(overrides.geometry??H.lastQuery??{kind:'explicit-selected',point:r.aim})};
  // Actual executed geometry, independent of contact; not a hit oracle.
  ctx.present?.({type:'segment',...H.meta,geometry:pts.points&&pts.width===undefined&&H.lastPath?.points===pts.points?{...pts,width:H.lastPath.width}:pts,sourcePoint:overrides.sourcePoint??H.meta.sourcePoint,sourceId:overrides.sourceId??H.meta.sourceId});
  const seenNow=unique(targets).filter(t=>alive(t)&&H.target(t.id));
  let ordinal=overrides.decayStart??0;
  for(const t of seenNow){
   if(hits.length>=cap)break;
   const hitKey=s.index+':'+(e.copy??0)+':'+(e.variant??0)+':'+t.id;
   if(r.seen.has(hitKey))continue;
   const sharedLimit=s.sharedRootTargetLimit??s.sharedRootTargetLimitByKind??s.sharedRootSurfaceLimit;
   const sharedSlot=typedKey+t.id;
   if(sharedLimit&&(r.kindCount.get(sharedSlot)??0)>=sharedLimit)continue;
   r.seen.set(hitKey,true);
   if(sharedLimit)r.kindCount.set(sharedSlot,(r.kindCount.get(sharedSlot)??0)+1);
   const meta={...H.meta,coefficientPct:(overrides.pct??s.coefficientPct)*decay**ordinal,sourceBasePct:(overrides.pct??s.coefficientPct)*decay**ordinal,eventId:r.id+':'+s.index+':'+(e.copy??0)+':'+(e.variant??0)+':'+t.id,hitId:r.id+':'+s.index+':'+(e.copy??0)+':'+(e.variant??0)+':'+t.id,segment:e.variant?String(s.index)+'.'+String(e.variant):s.index,targetId:t.id,geometry:pts,point:point(t),sourcePoint:overrides.sourcePoint??H.meta.sourcePoint,sourceId:overrides.sourceId??H.meta.sourceId,normalEnd:overrides.normalEnd??s.kind==='summonExit',ordinal,controlOnly:s.eventFamily==='control',...overrides.meta};
   let result={actual:0,raw:0,killed:false,targetId:t.id};
   if(s.eventFamily!=='control'&&(s.coefficientPct??0)>0){
    result=H.damage(t,(overrides.pct??s.coefficientPct)*decay**ordinal,meta)??result;
   }
   const controlTargets=overrides.controlTargets;
   const genuineContact=s.eventFamily==='control'||result.actual>0;
   if(genuineContact&&(!controlTargets||controlTargets.some(x=>x?.id===t.id))){
    const controls=H.controls(t,overrides);
    if(controls.length)result.controls=controls;
   }
   // distinguish geometric contact and real effective damage; only latter can
   // feed P/S/T / named hit-source semantics, not miss/immune/FPS.
   const rec={...meta,...result,targetId:t.id,target:t,point:point(t),contact:true};
   ordinal++;hits.push(rec);H.hits.push(rec);H.actions++;
  }
  if(hits.length)ctx.batch({...H.meta,geometry:pts,batchId:r.id+':'+s.index+':'+(e.copy??0)+':'+(e.variant??0)},hits.map(x=>({...x,target:undefined})));
  return hits;
 };
 H.path=(points,width=r.width,pool=H.hostiles())=>{
  H.lastPath={points,width};
  const out=[];for(let i=1;i<points.length;i++)out.push(...queryLine(pool,points[i-1],points[i],width));return unique(out);
 };
 H.defer=(delay=ctx.params?.step??.05,waitLimit=ctx.params?.maxDependencyWaitSteps??300)=>{const wait=(e.wait??0)+1;if(wait>waitLimit){H.guardReason='dependency-timeout';return false;}H.guardReason='dependency-pending';schedule(ctx,r,s,delay,e.copy??0,{variant:e.variant??0,extraPulse:e.extraPulse??false,wait});return true;};
 H.projectile=(start,end,opts={})=>{
  const from=clampPoint(start),to=clampPoint(end);
  const speed=(opts.speed??r.skill.numeric?.projectileSpeed??ctx.params?.projectileSpeedFallback??4.5)*r.scale*(1+value(actor,r.skill,'speed','速'));
  const route={from,to,speed,width:opts.width??r.width,cap:opts.cap??s.targetCap,travelled:0,last:from,hitIds:[],opts,targetId:opts.targetId??null};
  H.actions++;schedule(ctx,r,s,(opts.delay??0)+Math.min(ctx.params?.step??.05,distance(from,to)/speed),e.copy??0,{flight:route,variant:e.variant??0,extraPulse:e.extraPulse??false});
  return route;
 };
 H.summon=(seg,ev,opts={})=>{
  if(!alive(summon)){H.guardReason='summon-dead-or-ended';return false;}
  const sk=r.skill.id;let p=point(summon),range=opts.reach??r.reach;
  // Mobile companions/giant use true 2D movement within elapsed time, no obstacle
  // and no teleport. The current target is a legal hostile, not a fixed main body.
  if((sk==='10A'||sk==='14B')&&['summon','summonSweep','summonPounce'].includes(seg.kind)){
   const target=H.near(p,range);
   const last=(summon.state??={}).lastPulseMove??r.created;
   if(target){const speed=(ctx.params?.summonMoveSpeed??.18)*(seg.kind==='summonPounce'?1.5:1);
    const stop=(target.r??0)+r.width,amount=Math.min(speed*Math.max(0,ctx.now-last),Math.max(0,distance(p,target)-stop));
    const q=clampPoint(pt(p,unit(p,target),amount));summon.x=q.x;summon.y=q.y;p=point(summon);}
   summon.state.lastPulseMove=ctx.now;
  }
  if(seg.kind==='summon'&&sk==='20A'){
   const t=H.near(p,range);if(!t){H.guardReason='cannon-no-target';return false;}
   const end=pt(p,unit(p,t),range);
   H.projectile(p,end,{cap:seg.targetCap,sourceId:summon.id,targetId:t.id,retarget:actor.items?.some(x=>x.id==='20D'),onContact:'cannonHit'});return true;
  }
  if(sk==='35A'){
   if(seg.kind==='summonEntry'){
    H.hit(H.line(pt(p,r.side,-r.area),pt(p,r.side,r.area),r.area*.35),{sourcePoint:p,sourceId:summon.id,geometry:{type:'line',start:pt(p,r.side,-r.area),end:pt(p,r.side,r.area),width:r.area*.35}});
   }else if(seg.kind==='summonLash'){
    H.hit(H.cone(p,r.dir,r.area,pi/2),{sourcePoint:p,sourceId:summon.id,geometry:{type:'cone',origin:p,direction:r.dir,range:r.area,halfAngle:pi/2}});
   }else{
    H.hit(H.area(p,r.area),{sourcePoint:p,sourceId:summon.id,geometry:{type:'area',point:p,radius:r.area},normalEnd:seg.kind==='summonExit'});
   }
   return true;
  }
  const melee=sk==='10A',rad=opts.radius??(melee?r.width*2:r.area||r.width*2);
  const actual=H.area(p,rad);
  H.hit(actual,{sourcePoint:p,sourceId:summon.id,meta:sk==='10A'&&seg.eventFamily==='S'?{kind:'summonBite'}:{},geometry:{type:'area',kind:'summon-area',point:p,radius:rad},normalEnd:seg.kind==='summonExit'});
  return true;
 };
 return H;
}
function resolveFlight(ctx,r,s,e,H){
 const f=e.flight,p=f.last;
 let to=f.to;
 if(f.targetId&&(f.opts?.retarget||f.opts?.homing)){
  let target=H.target(f.targetId);
  if(target&&!inRange(f.from,target,r.reach))target=null;
  if(!target){
   if(f.opts?.retarget&&!f.retargeted){
    f.retargeted=true;
    target=H.near(p,Math.max(0,r.reach-f.travelled),new Set(f.hitIds));
    if(target){f.targetId=target.id;H.hook('projectileRetarget',{targetId:target.id,sourcePoint:p,point:point(target)});}
   }
  }
  if(target&&(f.opts.homing||f.retargeted&&!f.retargetSteered)){
   to=clampPoint(pt(p,unit(p,target),Math.min(distance(p,target),Math.max(0,r.reach-f.travelled))));
   f.to=to;f.retargetSteered=true;
  }
 }
 const finish=(p)=>{
  r.data.flightDoneByCopy??={};r.data.flightDoneByCopy[s.index+':'+(e.copy??0)]=true;
  if(!(e.copy??0)){r.data.flightDone??={};r.data.flightDone[s.index]=true;r.data.flightEnds??={};r.data.flightEnds[s.index]=p;}
 };
 const left=distance(p,to),step=Math.max(.001,ctx.params?.step??.05);
 if(left<=EPS){finish(p);return;}
 const d=Math.min(left,f.speed*step),q=pt(p,unit(p,to),d);
 const xs=H.line(p,q,f.width).filter(x=>!f.hitIds.includes(x.id));
 const result=H.hit(xs,{cap:Math.max(0,f.cap-f.hitIds.length),decayStart:f.hitIds.length,sourceId:f.opts?.sourceId,sourcePoint:p,geometry:{type:'line',kind:'sweep-projectile',start:p,end:q,width:f.width},meta:{fired:true}});
 f.hitIds.push(...result.map(x=>x.targetId));f.travelled+=d;f.last=q;
 const hitRecords=result.filter(x=>x.actual>0).map(x=>({targetId:x.targetId,point:x.point,copy:e.copy??0}));
 if(!(e.copy??0)){r.data.flightHits??={};(r.data.flightHits[s.index]??=[]).push(...hitRecords);}
 if(result.some(x=>x.actual>0)&&f.opts?.onContact)H.hook(f.opts.onContact,{targets:result.map(x=>x.targetId),point:result[0].point});
 if(f.travelled+EPS<r.reach&&distance(q,to)>EPS&&f.hitIds.length<f.cap){
  schedule(ctx,r,s,Math.min(step,distance(q,to)/f.speed),e.copy??0,{flight:f,variant:e.variant??0});
 }else{
   const last=result.at(-1)?.target;const contact=last&&f.hitIds.length>=f.cap?segmentCircle(p,q,last,f.width):null;
   finish(contact==null?q:lerp(p,q,contact));
 }
}
function geomLine(H,a,b,w=H.width,pool=null){return {targets:pool?queryLine(pool,a,b,w):H.line(a,b,w),geometry:{type:'line',kind:'line',start:a,end:b,width:w}};}
function geomArea(H,p,rad){return {targets:H.area(p,rad),geometry:{type:'area',kind:'area',point:p,radius:rad}};}
function hitGeom(H,g,opts={}){return H.hit(g.targets,{...opts,geometry:g.geometry});}
function oneline(H,a,b,w,opts={},pool=null){return hitGeom(H,geomLine(H,a,b,w,pool),opts);}
function area(H,p,rad,opts={}){return hitGeom(H,geomArea(H,p,rad),opts);}
function cone(H,a,d,re,angle,opts={}){return H.hit(H.cone(a,d,re,angle),{...opts,geometry:{type:'cone',kind:'cone',origin:a,direction:d,range:re,halfAngle:angle}});}
function route01to20(ctx,r,s,e,H){
 const id=r.skill.id,kind=s.kind,idx=s.index,d=r.dir,side=r.side,a=r.origin,b=r.aim,R=r.reach,A=r.area,u=r.scale,W=r.width,t=H.target();
 const legalPoint=t?point(t):b, D=r.data;
 const sideLine=(p,offset,length=R,width=W)=>oneline(H,pt(p,side,offset),pt(pt(p,side,offset),d,length),width);
 const lineTo=(p,q,w=W,opts={})=>oneline(H,p,q,w,opts);
 const nearHit=(p,q=R,opts={})=>H.hit([H.near(p,q)],{...opts,geometry:{kind:'target',origin:p,reach:q}});
 const count=(k)=>r.skill.segments.slice(0,idx).filter(x=>x.kind===k).length;
 const own=(xs)=>xs.filter(Boolean);
 switch(id){
 case '01A':{
  if(kind!=='penetration')return false;
  // Fixed fold, not chain target selection; path length constrained to original reach.
  let path=[a,pt(a,d,R)]; if(r.tier>=3){const first=pt(a,d,Math.min(R*.55,distance(a,b)));path=[a,first,pt(first,rotate(d,ctx.params?.foldAngle??pi/6),R-distance(a,first))];}
  if(idx>0)path=[...path].reverse();
  H.hit(H.path(path,W),{geometry:{kind:'folded-polyline',points:path,width:W}});return true;
 }
 case '01B':
  if(kind==='direct'||kind==='referenceSegment'){
   let x=H.target(D.markTarget??r.primaryId); // placeholder removed below
   if(!x){const p=D.lastTargetPoint??b;x=H.near(p,Math.min(R,ctx.params?.markTransferUnits*u||2.4*u));}
   if(x){D.markTarget=x.id;D.lastTargetPoint=point(x);H.hit([x],{geometry:{kind:'single-locked-mark',point:point(x)}});}return true;
  }return false;
 case '02A':{
  const center=alive(H.castActor)?point(H.castActor):a;
  const orbitR=Math.min(R*.56,ctx.params?.orbitRadiusUnits*u||2*u);
  const phase=(ctx.now-r.created)*(2*pi/(r.skill.numeric.durationSeconds||3.5))+(e.copy??0)*2*pi/(D.orbitCount||1);
  const p={x:center.x+Math.cos(phase)*orbitR,y:center.y+Math.sin(phase)*orbitR};
  if(kind==='orbitEntry'){if(t)lineTo(center,point(t),W);else H.guardReason='orbit-entry-no-target';return true;}
  if(kind==='orbitContact'){const previous={x:center.x+Math.cos(phase-.4)*orbitR,y:center.y+Math.sin(phase-.4)*orbitR};lineTo(previous,p,W);return true;}
  if(kind==='orbitFlare'){lineTo(p,pt(p,unit(center,p),Math.max(0,R-orbitR)),W);return true;}
  if(kind==='orbitExit'){nearHit(p,Math.max(0,R-orbitR));return true;}return false;
 }
 case '03A':
  if(kind==='direct'||kind==='fixedReplay'){const off=idx===0?d:idx===1?{x:-d.x,y:-d.y}:side;lineTo(pt(b,off,-A),pt(b,off,A),Math.max(W,A*.45));return true;}return false;
 case '04A':
  if(kind==='portal'){const off=idx===0?1:idx===1?-1:0;let p=clampPoint(pt(b,side,off*R*.23));const targetEnd=pt(p,unit(p,b),Math.min(Math.max(0,R-distance(a,p)),distance(p,b)+W));if(distance(a,p)<R&&distance(p,targetEnd)>EPS){H.hook('portalExit',{point:p,exit:p});lineTo(p,targetEnd,W);}return true;}return false;
 case '04B':
  if(kind==='direct'){const targets=H.area(b,A);const hits=area(H,b,A).filter(x=>x.actual>0);D.folded=hits.map(x=>x.targetId);D.foldPoints=new Map(hits.map(x=>[x.targetId,point(x.target)]));return true;}
  if(kind==='exitPressure'){// actual end positions of previously hit targets include explicit immune original point
    const sites=[...D.foldPoints?.values()??[]];const xs=unique(sites.flatMap(p=>H.area(p,A)));const exit=pt(b,d,2*u);H.hook('portalExit',{point:exit,exit});H.hit(xs,{geometry:{type:'composite',kind:'exitPressure',parts:sites.map(p=>({type:'area',point:p,radius:A}))}});return true;}
  if(kind==='control'){H.hit(own((D.folded??[]).map(id=>H.target(id))).filter(x=>x.kind==='enemy'),{geometry:{kind:'exitControl',points:[]}});return true;}return false;
 case '05A':
  if(kind==='direct'){lineTo(a,pt(a,d,R),A*.45);return true;}
  if(kind==='ridgeCenter'){const p=pt(b,side,idx>1?A*.45:0);area(H,p,A);return true;}
  if(kind==='ridgeCollapse'){area(H,pt(b,d,Math.max(0,R-distance(a,b))*.35),A);return true;}return false;
 case '06A':
  if(kind==='drawWave'){const g=geomArea(H,b,A);const hits=hitGeom(H,g);const moved=hits.flatMap(x=>(x.controls??[]).filter(c=>c?.accepted&&Math.abs(c?.distance??0)>EPS).map(c=>({targetId:x.targetId,accepted:true,from:c.from,to:c.to??c.end,distance:c.distance})));if(moved.length>=2)H.hook('tideConverge',{moved,point:b});return true;}
  if(kind==='returnWave'){lineTo(pt(b,d,-A),pt(b,d,A),A*.55);return true;}
  if(kind==='waveCenter'){area(H,b,A*.65);return true;}return false;
 case '07A':{
  if(kind==='chain'){let x=t,visited=new Set(),last=b,Dfirst=null;const hits=[];while(x&&visited.size<s.targetCap){visited.add(x.id);last=point(x);if(!Dfirst)Dfirst=x.id;hits.push(x);x=H.near(last,(s.neighborDistance??2.4)*u,visited);}
   D.chainFirst=Dfirst;D.chainLast=hits.at(-1)?.id;D.chainPoint=last;D.chainVisited=visited;
   H.hit(hits,{geometry:{kind:'chain',points:hits.map(point)}});return true;}
  if(kind==='chainMark'){const x=H.target(D.chainLast);if(x)H.hit([x],{geometry:{kind:'chain-mark',point:point(x)}});return true;}
  if(kind==='returnChain'){const x=H.target(D.chainFirst);if(x)H.hit([x],{geometry:{kind:'return-chain',point:point(x)}});return true;}return false;
 }
 case '07B':
  if(kind==='freezeImpact'){const hits=area(H,b,A);D.frozenIds=hits.filter(x=>x.actual>0).map(x=>x.targetId);D.freezeResults=new Map(hits.map(x=>[x.targetId,x.controls?.[0]]));return true;}
  if(kind==='dot'||kind==='endingShatter'){area(H,b,A);return true;}
  if(kind==='shatter'){
   const xs=own((D.frozenIds??[]).map(id=>H.target(id)));
   H.hit(xs.filter(x=>{const c=D.freezeResults?.get(x.id);return !c?.accepted||ctx.now+EPS>=(c.until??c.expiry??r.created+.65);}),{geometry:{kind:'shatter-authored-target',point:b}});return true;
  }return false;
 case '08A':{
  if(kind==='direct'){lineTo(a,pt(a,d,R),W);return true;}
  if(kind==='splitSide'){const p=pt(b,side,A||R*.18);lineTo(p,pt(p,rotate(d,-pi/4),Math.max(W,R*.3)),W);return true;}
  if(kind==='refraction'){lineTo(pt(b,side,R*.2),pt(b,side,-R*.2),W);return true;}
  if(kind==='endingLight'){lineTo(pt(b,d,-R*.25),pt(b,d,R*.2),W);return true;}return false;
 }
 case '09A':case '36A':return false; // common explicit healer dispatch before route.
 case '09B':
  if(kind==='direct'||kind==='sameTarget'){if(t)H.hit([t],{geometry:{kind:'locked-precision',point:point(t)}});return true;}return false;
 case '10A':case '14B':case '18A':case '20A':
  if(kind==='summon'||kind==='summonEntry'||kind==='summonExit'||kind==='summonSweep'||kind==='summonPounce'){H.summon(s,e);return true;}return false;
 case '11A':
  if(kind==='direct'){const hits=t?H.hit([t],{geometry:{kind:'spore-seed',point:point(t)}}):[];D.host=hits.find(x=>x.actual>0)?.targetId;D.primarySeedPoint=hits[0]?.point??b;return true;}
  if(kind==='dot'){const x=H.target(D.host);if(x)H.hit([x],{geometry:{kind:'host-slot',point:point(x)}});return true;}
  if(kind==='dotTransfer'){
   if(!D.transferChecked){H.guardReason='transfer-check-not-due';return true;}
   const x=D.secondary&&H.target(D.secondary);if(x)H.hit([x],{geometry:{kind:'single-secondary-host',point:point(x)}});else H.guardReason='no-legal-secondary-host-or-expired';return true;
  }
  if(kind==='sporeBurst'){const x=H.target(D.secondary??D.host);const p=x?point(x):D.transferPoint;if(p)area(H,p,ctx.params?.sporeBurstRadiusUnits*u||u*1.2);return true;}
  return false;
 case '12A':
  if(kind==='direct'){area(H,b,A);return true;}
  if(kind==='branch'){lineTo(pt(b,side,-A),pt(b,side,A),A*.22);return true;}
  if(kind==='rootCore'){area(H,b,A*.55);return true;}return false;
 case '13A':
  if(kind==='outbound'){H.projectile(a,clampPoint(pt(a,d,R)),{cap:s.targetCap});return true;}
  if(kind==='return'||kind==='penetration'){if(!D.flightDone?.[0]){H.defer();return true;}H.projectile(D.flightEnds?.[0]??clampPoint(pt(a,d,R)),a,{cap:s.targetCap});return true;}
  if(kind==='intersection'){if(!D.flightDone?.[1]){
   // 13A IV has a committed outbound/return dependency. A fixed count of
   // polling steps used to expire a legal return early at fine precision.
   // Preserve the existing polling cadence and bound wait by the actual
   // maximum complete round-trip time, independent of the step count.
   const poll=ctx.params?.step??.05,flightStep=Math.max(.001,poll);
   const speed=(r.skill.numeric.projectileSpeed??ctx.params?.projectileSpeedFallback??4.5)*u*(1+value(H.castActor,r.skill,'speed','速'));
   const roundTripDeadline=Math.max(.45,R/speed+flightStep)+R/speed+2*flightStep;
   const waitLimit=Math.max(ctx.params?.maxDependencyWaitSteps??300,Math.ceil(roundTripDeadline/poll)+2);
   H.defer(poll,waitLimit);return true;
  }lineTo(a,pt(a,d,R),W);return true;}return false;
 case '14A':{
  const p=lerp(a,b,Math.min(1,(ctx.now-r.created)/Math.max(EPS,r.skill.numeric.durationSeconds||3)));
  if(kind==='dot'){area(H,p,A);return true;}
  if(kind==='waveStop'){area(H,b,A);return true;}
  if(kind==='waveExit'){lineTo(b,pt(b,d,-A),A*.55);return true;}return false;
 }
 case '15A':
  if(kind==='direct'){const radius=D.ringRadius??A;const pts=Array.from({length:7},(_,i)=>({x:b.x+radius*Math.cos(i*pi/3),y:b.y+radius*Math.sin(i*pi/3)}));H.hit(H.path(pts,A*.35),{geometry:{kind:'ring-path',points:pts}});return true;}
  if(kind==='inner'){area(H,b,A*(idx>1?.6:.75));return true;}
  if(kind==='heart'){lineTo(pt(b,side,-A),pt(b,side,A),A*.3);return true;}return false;
 case '15B':
  if(kind==='palm'){cone(H,a,d,Math.min(R,distance(a,b)+W),pi/4);return true;}
  if(kind==='finger'||kind==='penetration'){lineTo(a,pt(a,d,R),W);return true;}
  if(kind==='seal'){lineTo(pt(b,d,A*.5),pt(b,d,-A*.5),A*.4);return true;}return false;
 case '16A':
  if(kind==='projectile'){const v=rotate(d,(idx%2?1:-1)*(ctx.params?.branchAngle??pi/12));const splitLen=Math.min(R*.34,distance(a,b)*.5);const splitAt=pt(a,d,splitLen);const speed=(r.skill.numeric.projectileSpeed??ctx.params?.projectileSpeedFallback??4.5)*u*(1+value(H.castActor,r.skill,'speed','速'));const lead=distance(a,splitAt)/speed;if(idx===0&&!(e.copy??0))schedule(ctx,r,s,lead,0,{phase:'splitReady',point:splitAt});H.projectile(splitAt,clampPoint(pt(splitAt,v,R-splitLen)),{cap:s.targetCap,delay:lead});return true;}
  if(kind==='branch'){const parent=count('branch');if(!D.flightDone?.[parent]){H.defer();return true;}
    const hits=D.flightHits?.[parent]??[];if(!hits.length){H.guardReason='parent-first-contact-required';return true;}const p=hits[0].point;lineTo(p,pt(p,rotate(d,parent%2?pi/8:-pi/8),R*.4),W);return true;}
  if(kind==='intersection'){const splitLen=Math.min(R*.34,distance(a,b)*.5),p=pt(a,d,splitLen);lineTo(p,pt(p,d,R-splitLen),W);return true;}return false;
 case '16B':
  if(kind==='direct'){if(t){area(H,b,A||W);H.hook('mainHammer',{point:b});}return true;}
  if(kind==='flank'){lineTo(pt(b,side,-A),b,A*.2);return true;}
  if(kind==='endingFlank'){lineTo(b,pt(b,side,A),A*.2);return true;}return false;
 case '17A':
  if(kind==='direct'||kind==='stunEcho'||kind==='closing'){if(t){const result=D.controlResults?.get(t.id);if(kind==='stunEcho'&&result&&!result.accepted&&s.fallbackIfRejectedSeconds&&ctx.now-r.created<s.fallbackIfRejectedSeconds-EPS){H.defer(s.fallbackIfRejectedSeconds-(ctx.now-r.created));return true;}if(kind==='closing'&&result?.accepted&&(result.until??result.expiry??r.created+.8)>ctx.now+EPS){H.defer((result.until??result.expiry??r.created+.8)-ctx.now);return true;}H.hit([t],{geometry:{kind:'single-psychic',point:point(t)}});}return true;}return false;
 case '17B':
  if(kind==='projectile'||kind==='secondaryProjectile'){const turn=(idx%3-1)*(ctx.params?.needleFanAngle??pi/14);H.projectile(a,clampPoint(pt(a,rotate(d,turn),R)),{cap:s.targetCap});return true;}
  if(kind==='needleCore'){H.projectile(a,pt(a,d,R),{cap:s.targetCap});return true;}return false;
 case '18B':
  if(kind==='direct'){lineTo(a,b,A*.35);return true;}
  if(kind==='arc'){cone(H,b,d,A,pi/2);return true;}
  if(kind==='vertical'){lineTo(pt(b,d,-A),pt(b,d,A),A*.25);return true;}
  if(kind==='ending'){lineTo(b,pt(b,d,A),A*.35);return true;}return false;
 case '19A':
  if(kind==='direct'){const hits=t?H.hit([t],{geometry:{kind:'curse-direct',point:point(t)}}):[];const x=hits.find(x=>x.actual>0);D.curseTarget=x?.targetId;D.cursePoint=x?.point??b;D.killLinkOrigin=x?.killed?x.point:null;D.killVisited=new Set(x?[x.targetId]:[]);return true;}
  if(kind==='blast'){const host=H.target(D.curseTarget);if(host){const hits=area(H,point(host),A);const killed=hits.find(x=>x.killed);if(killed){D.killLinkOrigin=killed.point;D.killVisited.add(killed.targetId);}}return true;}
  if(kind==='killLink'){if(!D.killLinkOrigin){H.guardReason='no-prior-own-legitimate-kill';return true;}const seed=H.near(D.killLinkOrigin,Math.min(R,A*2||R),D.killVisited);if(!seed){D.killLinkOrigin=null;H.guardReason='no-unvisited-legal-neighbor';return true;}D.killVisited.add(seed.id);const hits=H.hit(H.area(seed,A).filter(x=>x.id===seed.id||!D.killVisited.has(x.id)),{geometry:{kind:'bounded-curse-link',point:point(seed),radius:A}});for(const h of hits)D.killVisited.add(h.targetId);D.killLinkOrigin=hits.find(x=>x.killed)?.point??null;return true;}return false;
 case '19B':
  if(kind==='direct'){area(H,a,Math.max(R,A));return true;}
  if(kind==='returnSound'){area(H,a,Math.max(A,R*.5));return true;}return false;
 default:return false;
 }
}
export function resolveSkill(ctx,event){
 const e=event.payload??event, r=ctx.state.get(key(e.rootId));
 if(!r)return false;
 const s=r.skill.segments.find(x=>x.index===e.segment);
 if(!s)throw new Error('Missing segment '+e.skillId+':'+e.segment);
 const H=helper(ctx,r,s,e);
 try{
  if(e.flight){resolveFlight(ctx,r,s,e,H);return true;}
  if(e.phase==='transferCheck'){
   if(!r.data.transferChecked){r.data.transferChecked=true;const p=H.target(r.data.host);const x=p&&H.near(p,2*r.scale,new Set([r.data.host]));r.data.secondary=x?.id;r.data.transferPoint=x?point(x):r.data.primarySeedPoint;if(x)H.hook('sporeTransfer',{targetId:x.id,point:r.data.transferPoint,actual:true});}return true;
  }
  if(e.phase==='splitReady'){H.hook('splitResolved',{point:e.point});return true;}
  metric(ctx,'skillSegmentsEntered');
  if(s.everyValidRoots&&!r.data.ledgerEligible){coverage(ctx,r,s,false,'ledger-not-every-third-legal-root');return true;}
  let routed=false;
  if(s.eventFamily==='heal'){
   const a=ctx.actor(r.actorId);if(alive(a)&&a.hp<a.maxHp){ctx.heal(a,a,s.healMaxHpPct??0,H.meta);H.actions++;}else H.guardReason='healing-dead-or-no-deficit';
   if(r.skill.id==='36A'&&s.index===r.skill.segments.at(-1).index&&alive(a))H.hook('mealComplete');
   routed=true;
  }else{
   routed=route01to20(ctx,r,s,e,H)||route21to40(ctx,r,s,e,H);
  }
  if(!routed){metric(ctx,'skillUnsupported');throw new Error('Unsupported executed skill route '+r.skill.id+'-'+r.tier+':'+s.index+' '+s.kind);}
  coverage(ctx,r,s,H.actions>0,H.guardReason??(H.actions>0?'resolved-geometry-or-authoritative-event':'no-legal-touch-or-denied-guard'));
  return true;
 }finally{release(ctx,r);}
}
