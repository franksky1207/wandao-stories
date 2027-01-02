import {syncVisualMotion} from '../presentation/actor-motion.mjs';
// Read-only authoritative event adapter. No damage, target, RNG, movement or result calculation.
// Normalized positions are already in the core's square field; never reapply a scale.
const ROMAN=['I','II','III','IV'];
const finite=v=>Number.isFinite(v);
const pt=p=>p&&finite(p.x)&&finite(p.y)?{x:p.x,y:p.y}:null;
const clone=x=>{if(x==null||typeof x!=='object')return x;if(Array.isArray(x))return x.map(clone);return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,clone(v)]))};
const roman=n=>typeof n==='string'&&ROMAN.includes(n)?n:ROMAN[Number(n)-1];
const arr=x=>Array.isArray(x)?x:x instanceof Map?[...x.values()]:x&&typeof x==='object'?Object.values(x):[];
const actorId=a=>a?.id??a?.actorId;
const nonnegative=n=>finite(n)&&n>=0;
const kindOf=g=>g?.kind??g?.type;
function line(p,q,width=0){return p&&q&&nonnegative(width)?{kind:'line',start:p,end:q,width}:null}
// Preserve explicit geometry only. Ring/square projection is an outline of authority coordinates,
// not a collision proxy, target query or added hit. Composite parts remain disjoint.
export function authorityGeometry(raw){
 if(!raw||typeof raw!=='object')return [];
 const parts=raw.shapes??raw.parts;
 if(Array.isArray(parts))return parts.flatMap(authorityGeometry);
 const kind=kindOf(raw),type=raw.type,p=pt(raw.point??raw.center??raw.origin);
 if(kind==='ring'&&p&&nonnegative(raw.outer)&&nonnegative(raw.inner)&&raw.inner<=raw.outer){
  const path=r=>({kind:'path',points:Array.from({length:49},(_,i)=>({x:p.x+r*Math.cos(i*Math.PI/24),y:p.y+r*Math.sin(i*Math.PI/24)})),width:0,closed:true,filled:false});
  return [path(raw.outer),...(raw.inner>0?[path(raw.inner)]:[])];
 }
 if(kind==='square'&&p&&nonnegative(raw.half)&&pt(raw.dir??raw.direction)){
  const d=pt(raw.dir??raw.direction),norm=Math.hypot(d.x,d.y);if(!(norm>0))return [];
  const u={x:d.x/norm,y:d.y/norm},v={x:-u.y,y:u.x};
  const coords=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>({x:p.x+raw.half*(a*u.x+b*v.x),y:p.y+raw.half*(a*u.y+b*v.y)}));
  return [{kind:'path',points:coords,width:0,closed:true,filled:true}];
 }
 if((kind==='line'||type==='line'||['sweep-projectile','beam','segment','ray'].includes(kind))&&pt(raw.start??raw.from)&&pt(raw.end??raw.to)){
  const x=line(pt(raw.start??raw.from),pt(raw.end??raw.to),nonnegative(raw.width)?raw.width:0);return x?[x]:[];
 }
 if((['area','circle','zone','aoe'].includes(kind)||type==='area'||nonnegative(raw.radius))&&p&&nonnegative(raw.radius))return [{kind:'area',center:p,radius:raw.radius}];
 if((kind==='cone'||type==='cone')&&p&&pt(raw.direction)&&nonnegative(raw.range)&&nonnegative(raw.halfAngle))return [{kind:'cone',center:p,direction:pt(raw.direction),range:raw.range,halfAngle:raw.halfAngle}];
 if(Array.isArray(raw.points)&&raw.points.length>=2&&raw.points.every(pt))return [{kind:'path',points:raw.points.map(pt),width:nonnegative(raw.width)?raw.width:0,filled:raw.filled===true,closed:raw.closed===true||raw.filled===true}];
 if(Array.isArray(raw.points)&&raw.points.length===1&&pt(raw.points[0]))return [{kind:'point',point:pt(raw.points[0])}];
 // Query "target(origin, reach)" without the actual targeted point is not geometric evidence.
 if(kind==='target'&&!pt(raw.point??raw.center))return [];
 if(pt(raw.point??raw.center))return [{kind:'point',point:pt(raw.point??raw.center)}];
 return [];
}
function effectOf(e,roots,actors){
 if(e.itemId&&/^\d\dD$/.test(e.itemId))return e.itemId;
 if(e.effectId&&/^\d\d(?:[AB]-(?:I|II|III|IV)|D)$/.test(e.effectId))return e.effectId;
 const root=roots.get(e.rootId),skill=e.skillId??root?.skillId;
 if(!skill)return null;if(/^\d\dD$/.test(skill))return skill;
 if(/^\d\d[AB]-(?:I|II|III|IV)$/.test(skill))return skill;
 if(!/^\d\d[AB]$/.test(skill))return null;
 // Actual tier supplied by the committed cast/root. Actor's authoritative skill only as last fallback.
 let t=roman(e.tier??root?.tier);
 if(!t){const a=actors.get(e.ownerId??e.actorId),s=arr(a?.skills).find(x=>x.id===skill||x.skillId===skill);t=roman(s?.tier)}
 return t?skill+'-'+t:null;
}
const segIndex=e=>{const n=e.segmentIndex??e.segment;if(typeof n==='string'&&/^\d+(?:\.\d+)?$/.test(n))return Number(n.split('.')[0]);return Number.isInteger(n)&&n>=0?n:undefined};
const tOf=e=>finite(e.t)?e.t:finite(e.time)?e.time:null;
function alive(a){return a&&a.alive!==false&&!(finite(a.hp)&&a.hp<=0)}
const categoryKey=c=>c==='boss'||c==='battle-boss'?'boss':'general';
function relativePoint(a){return pt(a)}
export function createPresentationBridge({renderer,audio,actorVisualResolver=()=>({}),onSnapshot,onEvent,onError=()=>{},onTerminal,now=()=>globalThis.performance?.now?.()??Date.now()}={}){
 if(!renderer)throw new Error('presentation renderer required');
 let active=false,paused=true,finished=false,visualObservation=false,category='general',logicalTime=0,speed=1,epoch=0,lastReal=0,terminalCount=0,idCounter=0;
 let roots=new Map(),actors=new Map(),seen=new Set(),visuals=new Map(),movementSnapshot=new Map(),displacedInBatch=new Set(),stats={consumed:0,visualEvents:0,audioEvents:0,audioMovementSamples:0,ignored:0,geometryUnavailable:0,errors:0,terminalCount:0};
 const err=e=>{stats.errors++;try{onError(e)}catch{}};
 const guard=(fn)=>{try{const r=fn();if(r?.then)r.catch(err);return r}catch(e){err(e);return undefined}};
 const reset=()=>{roots.clear();actors.clear();seen.clear();visuals.clear();movementSnapshot.clear();displacedInBatch.clear();logicalTime=0;idCounter=0;finished=false;terminalCount=0;stats={consumed:0,visualEvents:0,audioEvents:0,audioMovementSamples:0,ignored:0,geometryUnavailable:0,errors:0,terminalCount:0}}
 function staticVisual(a){
  const id=actorId(a);if(!id)return null;
  if(!visuals.has(id)){let extra=guard(()=>actorVisualResolver(clone(a)))??{};if(extra?.then)extra={};visuals.set(id,clone(extra))}
  return visuals.get(id);
 }
 function visual(a){
  const id=actorId(a);if(!id)return null;
  const extra=staticVisual(a);
  // sprite/anchor from resolver, all gameplay and positional properties from authority.
  return {...extra,...a,id,x:a.x,y:a.y,hp:a.hp,maxHp:a.maxHp,team:a.team,kind:a.kind,sizeClass:a.sizeClass??extra.sizeClass, image:extra.image??extra.path??a.image}
 }
 // Copy each committed snapshot once. Event routing replaces actor records
 // rather than mutating them; the same copies can be reinstated at the end,
 // preserving the prior semantics that the committed snapshot wins.
 function copiedActors(snapshot){
  const rows=[];if(snapshot)for(const a of arr(snapshot.actors??snapshot.state?.actors)){const id=actorId(a);if(id)rows.push([id,clone(a)]);}return rows;
 }
 function applyActors(rows){for(const [id,a] of rows)actors.set(id,a);}
 function updateActors(snapshot){applyActors(copiedActors(snapshot));}
 function imageActor(v){
  if(!renderer.actors?.set||!v?.id)return;const a={...v};
  if(!a.anchor)a.anchor={x:.5,y:1};
  renderer.actors.set(a.id,a);
  if(renderer._image&&a.image){const ready=renderer.decodedSceneAssets?.get(a.image);if(ready)a._image=ready;else{const token=epoch;guard(()=>renderer._image(a.image).then(img=>{if(epoch===token&&renderer.actors.get(a.id)===a)a._image=img}))}}
 }
 // Compare successive committed position snapshots, never interpolated render coordinates.
 // A batch containing an accepted displacement cannot support a separate ordinary footstep.
 function sampleAudioMovement(snapshot,t){
  const source=snapshot?.actors??snapshot?.state?.actors;if(!source)return;
  const next=new Map();
  for(const a of arr(source)){
   const id=actorId(a),to=pt(a);if(!id||!to||!alive(a))continue;
   next.set(id,{point:to,t});
   const prev=movementSnapshot.get(id);
   if(!prev||t<=prev.t||finished||displacedInBatch.has(id)||!['enemy','boss'].includes(a.kind))continue;
   const distance=Math.hypot(to.x-prev.point.x,to.y-prev.point.y);if(!(distance>1e-6))continue;
   const meta=staticVisual(a);const locomotion=a.locomotion??meta?.locomotion;
   if(!['ground','float','floating','air'].includes(locomotion))continue; // no guessing unknown body types
   if(audio?.handleMovement){stats.audioMovementSamples++;guard(()=>audio.handleMovement({actorId:id,kind:a.kind,team:a.team,sizeClass:a.sizeClass??meta?.sizeClass,locomotion,from:{...prev.point},to:{...to},t}))}
  }
  movementSnapshot=next;
 }
 function synchronizeVisualActors(){
  if(!renderer.actors?.get)return;
  for(const [id,a] of actors){const v=renderer.actors.get(id);
   if(alive(a)){if(!v){imageActor(visual(a));continue}syncVisualMotion(v,a.x,a.y,logicalTime);for(const key of ['hp','maxHp'])if(finite(a[key]))v[key]=a[key];if(a.state)v.state=clone(a.state)}
   else if(v&&finite(v._deadAt)&&logicalTime-v._deadAt>.9){renderer.actors.delete(id);visuals.delete(id);actors.delete(id)}
   else if(v){if(finite(a.hp))v.hp=a.hp;else if(a.alive===false)v.hp=0}
  }
 }
 function beginBattle(kind,{background,snapshot,actors:initialActors}={}){
  stop();reset();active=true;paused=false;visualObservation=snapshot?.visualImmortalPlayer===true&&snapshot?.formalProgressEligible===false;category=categoryKey(kind);lastReal=now();renderer.stop?.();renderer.clear?.();renderer.setSpeed?.(1);renderer.paused=false;
  updateActors(snapshot??{actors:initialActors??[]});sampleAudioMovement(snapshot??{actors:initialActors??[]},0);const scene={background,actors:[...actors.values()].filter(alive).map(visual).filter(Boolean)};
  // Loading pictures/audio never stalls authority stepping.
  guard(()=>renderer.setScene?.(scene));guard(()=>audio?.beginBattle?.(category));return getStatus()
 }
 function rememberRoot(e){
  if(!e.rootId)return;
  roots.set(e.rootId,{skillId:e.skillId,tier:e.tier,actorId:e.actorId,ownerId:e.ownerId,team:e.team});
  if(roots.size>32768){roots.delete(roots.keys().next().value)}
 }
 const setClock=(t,realDelta=0)=>{
  // renderer update(dt) normally owns playback time in the isolated 4A player. Runtime bypasses
  // that timer and advances only from an actually drained authority timestamp.
  renderer.time=t;renderer.realTime=(renderer.realTime??0)+Math.max(0,realDelta);
  renderer.paused=false;renderer.update?.(0);
 }
 const vPush=e=>guard(()=>{if(typeof renderer.pushCommitted==='function')renderer.pushCommitted(e);else renderer.push?.(clone(e));stats.visualEvents++});
 const aPush=e=>{stats.audioEvents++;guard(()=>typeof audio?.handleCommittedEvent==='function'?audio.handleCommittedEvent(e):audio?.handleEvent?.(clone(e)))};
 function normalize(e){
  const type=e.type,actor=actors.get(e.actorId??e.sourceId),target=actors.get(e.targetId),owner=actors.get(e.ownerId);
  const sourceTeam=e.team??actor?.team??owner?.team;
  const sourcePoint=pt(e.sourcePoint)??relativePoint(actor??owner),point=pt(e.point)??relativePoint(target??actor??owner);
  const effectId=effectOf(e,roots,actors);
  const eventId=e.eventId!==undefined?['runtime',epoch,e.eventId,type,e.targetId??''].join('|'):'runtime-'+epoch+'-'+(++idCounter);
  const targetMeta=target?staticVisual(target):null;
  // All external recipients below receive detached copies. The normalizer
  // only reads nested source fields, so copying them a third time is wasteful.
  const common={...e,targetLocomotion:target?.locomotion??targetMeta?.locomotion??e.targetLocomotion,targetSizeClass:target?.sizeClass??targetMeta?.sizeClass??e.targetSizeClass,authorityEventId:e.eventId,eventId,t:tOf(e),actorId:e.actorId??e.sourceId??e.ownerId,targetId:e.targetId,team:sourceTeam,targetTeam:e.targetTeam??target?.team,targetKind:e.targetKind??target?.kind,sourcePoint,point,effectId,segmentIndex:segIndex(e),segment:e.segment,kind:e.kind,rootId:e.rootId};
  // Never reuse coefficientPct/raw as actual damage or infer it from a health delta.
  if(type==='hit'||type==='heal'){
   const amount=visualObservation&&type==='hit'&&e.visualImmortalPlayer===true&&target?.kind==='player'&&finite(e.observationDamage)?e.observationDamage:(e.actual??e.amount);if(!(finite(amount)&&amount>0)||e.accepted===false)return null;
   const hpAfter=finite(e.hpAfter)?e.hpAfter:undefined,maxHp=finite(e.maxHp)?e.maxHp:target?.maxHp;
   return {...common,type,module:'V12',amount,hpAfter,maxHp,critical:e.critical===true};
  }
  if(type==='control'){
   if(e.accepted!==true&&e.accepted!==false)return null;
   return {...common,type,module:'V11',accepted:e.accepted,reason:e.reason??e.rejectedReason,status:e.reason??e.status,point:pt(e.from)??point,from:pt(e.from),to:pt(e.to),duration:nonnegative(e.duration)?e.duration:undefined}
  }
  if(type==='root')return {...common,type:'cast',module:'V16',point:sourcePoint};
  if(type==='segment'){
   const geometry=authorityGeometry(e.geometry);
   if(!geometry.length){stats.geometryUnavailable++;return {...common,type:'segment',geometryParts:[],geometry:null}}
   return {...common,type:'segment',geometryRawKind:kindOf(e.geometry),geometryParts:geometry,geometry:geometry[0],point:point??geometry[0].point??geometry[0].center};
  }
  if(type==='spawn'){
   const a=e.actor??actors.get(e.actorId);if(!a)return null;const v=visual(a);if(!v)return null;
   const boss=a.kind==='boss'||e.kind==='boss';
   return {...common,type:boss?'bossEnter':'spawn',module:boss?'V16':'V09',actor:v,actorId:v.id,targetId:boss?v.id:e.targetId,team:v.team,point:pt(v)}
  }
  if(type==='summon-end'||type==='summonEnd')return {...common,type:'summonEnd',module:'V09',point:relativePoint(actors.get(e.actorId))??point};
  if(type==='death')return {...common,type:'death',module:'V12',team:target?.team??sourceTeam,point:relativePoint(target)??point,major:target?.kind==='boss'||e.major===true};
  if(type==='terminal'){const outcome=e.result?.win??e.win??e.result?.outcome??e.outcome??e.result;const result=outcome===true||['win','victory','won','clear'].includes(outcome)?'win':outcome===false||['lose','loss','defeat','lost','fail','failure','timeout','time-limit'].includes(outcome)?'loss':null;return result?{...common,type:'terminal',result}:null}
  return null
 }
 function route(e){
  if(e.type==='root')rememberRoot(e);
  if(e.type==='spawn'&&e.actor){const id=actorId(e.actor);if(id)actors.set(id,clone(e.actor))}
  if(e.type==='death'||e.type==='summon-end'||e.type==='summonEnd'){
   const id=e.type==='death'?e.targetId:e.actorId;const old=actors.get(id);
   if(e.actor&&actorId(e.actor)===id)actors.set(id,{...clone(e.actor),alive:false});
   else if(old)actors.set(id,{...old,alive:false,...(e.type==='death'?{hp:0}:{})});
  }
  const n=normalize(e);if(!n){stats.ignored++;return}
  if(n.type==='terminal'){
   if(finished)return;finished=true;terminalCount++;stats.terminalCount=terminalCount;guard(()=>audio?.finishBattle?.(n.result));if(typeof onTerminal==='function')guard(()=>onTerminal(clone(n),clone(e)));return
  }
  if(n.type==='segment'){
   // Split composite shapes for drawing only; never duplicate semantic audio or damage.
   const gs=n.geometryParts??[];for(let i=0;i<gs.length;i++){const g=gs[i];const copy={...n,geometry:g,visualPartIndex:i,visualPartCount:gs.length};delete copy.geometryParts;vPush(copy)}
   aPush(n); // audio routes all actual source segments; geometry is not a prerequisite for a real sound.
  }else{
   const g=authorityGeometry(n.geometry);
   vPush({...n,geometry:g[0]??null});aPush(n);
   if(n.type==='control'&&n.accepted===true&&pt(n.to)&&pt(n.from)&&Math.hypot(n.to.x-n.from.x,n.to.y-n.from.y)>0){
    displacedInBatch.add(n.targetId);vPush({...n,type:'move',point:n.to,geometry:null}); // accepted authority displacement only; audio is the control event.
   }
  }
  if(typeof onEvent==='function')guard(()=>onEvent(clone(n),clone(e)))
 }
 function consume(events=[],snapshot,options={}){
  if(!active||paused||finished)return getStatus();
  const incoming=arr(events),start=logicalTime;displacedInBatch.clear();
  // Actor state snapshot contains final committed values. Use it only for identifier/metadata;
  // event point/amount fields win, and final positions/HP apply once after all this batch's events.
  const committedActors=copiedActors(snapshot);
  applyActors(committedActors);
  const maxT=incoming.reduce((m,e)=>Math.max(m,tOf(e)??m),start);
  const candidate=snapshot?.time??snapshot?.t??snapshot?.now??snapshot?.logicalTime;
  const end=Math.max(start,maxT,finite(candidate)?candidate:start);
  const measured=options.realDeltaSeconds??Math.max(0,(now()-lastReal)/1000);lastReal=now();
  const realDelta=Math.max(0,finite(measured)?measured:0);
  let prev=start,spent=0,firstTimestamp=true;
  // Core already delivers in timestamp, priority, seq order. Do not resort equal timestamps.
  for(const e of incoming){
   const t=tOf(e);if(t===null||t<start-1e-8||t<prev-1e-8){stats.ignored++;continue}
   const id=e.eventId;const key=id==null?null:String(id)+'|'+e.type+'|'+(e.targetId??'');
   if(key&&seen.has(key)){stats.ignored++;continue}
   if(key){seen.add(key);if(seen.size>65536)seen.delete(seen.values().next().value)}
   const rt=end>start?realDelta*(t-prev)/(end-start):0;spent+=rt;
   // The renderer only needs to expire effects/numbers once at a drained timestamp.
   // Every authority event is still routed in original priority/seq order.
   if(firstTimestamp||t!==prev||rt>0){setClock(t,rt);firstTimestamp=false;}
   prev=t;logicalTime=t;stats.consumed++;route(e)
  }
  logicalTime=end;setClock(end,Math.max(0,realDelta-spent));applyActors(committedActors);sampleAudioMovement(snapshot,end);synchronizeVisualActors();guard(()=>renderer.render?.());if(typeof onSnapshot==='function')guard(()=>onSnapshot(clone(snapshot),getStatus()));return getStatus();
 }
 function pause(){if(!active||paused)return;paused=true;renderer.stop?.();guard(()=>audio?.pause?.());lastReal=now()}
 function resume(){if(!active||finished||!paused)return;paused=false;renderer.paused=false;guard(()=>audio?.resume?.());lastReal=now()}
 function setSpeed(v){if(!finite(v)||v<1||v>4)throw new RangeError('speed 1..4');speed=v;renderer.setSpeed?.(1);guard(()=>audio?.setSpeed?.(v))}
 function stop({preserveTerminalAudio=false}={}){epoch++;active=false;paused=true;visualObservation=false;renderer.stop?.();renderer.clear?.();guard(()=>renderer.setScene?.({background:null,actors:[]}));roots.clear();actors.clear();seen.clear();visuals.clear();movementSnapshot.clear();displacedInBatch.clear();if(!preserveTerminalAudio||!finished)guard(()=>audio?.stop?.())}
 function dispose({destroyRenderer=true,destroyAudio=false,preserveTerminalAudio=false}={}){stop({preserveTerminalAudio});if(destroyRenderer)guard(()=>renderer.destroy?.());if(destroyAudio)guard(()=>audio?.dispose?.())}
 function getStatus(){return {active,paused,finished,category,time:logicalTime,speed,stats:{...stats},renderer:renderer.getStats?.(),audio:audio?.getStatus?.()}}
 return {beginBattle,consume,pause,resume,setSpeed,stop,dispose,getStatus,unlockAudio:()=>audio?.unlock?.()??Promise.resolve(false)}
}
