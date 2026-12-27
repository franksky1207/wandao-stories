// GENERATED DEVELOPMENT-ONLY VISUAL OBSERVATION PROJECTION. DO NOT EDIT.
// Authority source SHA-256: 416967b26a4e1f72dd024cfe6b736dba3ade800054ad7572acd17afa2699e21b
// Transform: tools/compile-visual-observation.mjs (visual-observation-no-death-v1).
// Not an official engine or official progress source.
// Formal authority kernel migrated from the verified 3A/C research model.
// Session and synchronous entry points execute exactly the same algorithm; presentation is read-only.
import {createHash} from './sha256.mjs';
import {normalizeBuild, effectiveGear, normalDamage, enemy as catalogEnemy, bossAtStage, defaultParams, inputFingerprint, modelFingerprint, seededRandom} from './catalog.mjs';
import {distance, contactRange, radiusFor, moveActors, forcedMove} from './geometry.mjs';
import {castSkill, resolveSkill} from './skills.mjs';
import {itemHook, resolveItem} from './items.mjs';
import {compileDebugEnemyAbilities} from './enemy-debug-config.mjs';
export const MODEL_VERSION='off-campus-v2-engine-7+visual-observation-no-death-v1';
const NS=1e9, q=x=>Math.round(x*NS), sec=x=>x/NS;
const num=(x,d=0)=>Number.isFinite(x)?x:d, sorted=(a,b)=>a.id.localeCompare(b.id), fnum=x=>Number.isFinite(x)&&x>=0;
const isBody=a=>a&&['player','enemy','boss'].includes(a.kind);
const alive=a=>a?.alive===true;
const radii={player:.032,small:.021,medium:.03,large:.04,boss:.06};
function mergeParams(p={}){return {...defaultParams,...p,speedMultiplier:{...defaultParams.speedMultiplier,...p.speedMultiplier},basicInterval:typeof p.basicInterval==='number'?p.basicInterval:{...defaultParams.basicInterval,...p.basicInterval}};}
class Queue{
 constructor(){this.v=[];}
 less(a,b){return a.t<b.t||(a.t===b.t&&(a.p<b.p||(a.p===b.p&&a.seq<b.seq)));}
 push(x){let a=this.v,i=a.length;a.push(x);while(i){let j=(i-1)>>1;if(!this.less(x,a[j]))break;a[i]=a[j];i=j;}a[i]=x;}
 pop(){let a=this.v,r=a[0],x=a.pop();if(a.length){let i=0;while(true){let j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&this.less(a[j+1],a[j]))j++;if(!this.less(a[j],x))break;a[i]=a[j];i=j;}a[i]=x;}return r;}
 peek(){return this.v[0];}
 get length(){return this.v.length;}
}
// Seed streams are separated: when a semantic key is present, consume a
// keyed counter, while unkeyed callers consume only their named stream.
function hash32(v){let h=2166136261;for(let i=0;i<v.length;i++){h=Math.imul(h^v.charCodeAt(i),16777619);}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^(h>>>16))>>>0;}
function stateFor(a){return {...a.state,slows:[...(a.state?.slows??[])],due:{...(a.state?.due??{})},hardCount:num(a.state?.hardCount),lastHard:num(a.state?.lastHard,-Infinity)};}
function neutralGear(){return effectiveGear({}, {critChance:0,critDamage:1}).effective;}
function materializeActor(a){let kind=a.kind??(a.team==='player'?'player':'enemy');let team=a.team??(kind==='player'?'player':'enemy');let sizeClass=a.sizeClass??(kind==='boss'?'boss':kind==='player'?'player':'medium');let hp=kind==='summon'?Infinity:num(a.hp,a.maxHp);let maxHp=kind==='summon'?Infinity:num(a.maxHp,hp);if(!a.id||!fnum(a.attack??0)||!(hp>0)||!(maxHp>0)||hp>maxHp||!Number.isFinite(a.x)||!Number.isFinite(a.y))throw Error('invalid research actor '+a.id);let r=a.r??radii[sizeClass]??.03;if(!fnum(r)||r>.5||a.x<r-1e-12||a.x>1-r+1e-12||a.y<r-1e-12||a.y>1-r+1e-12)throw Error('actor outside legal ground '+a.id);
 return {...a,team,kind,sizeClass,r,hp,maxHp,attack:a.attack??0,gear:a.gear??neutralGear(),skills:[...(a.skills??[])],items:[...(a.items??[])],state:stateFor(a),alive:a.alive!==false,ownerId:a.ownerId??null,planned:a.planned??(team==='enemy'&&isBody({kind})),basicDue:a.basicDue??0};}
const priority={spawn:0,motion:5,ready:10,skill:11,item:12,basic:13,tick:14,expire:50,observe:70};
function emptyMetrics(){return {roots:0,skillRoots:0,basicRoots:0,hits:0,appliedHits:0,derived:0,damage:0,heal:0,healed:0,control:0,controlAccepted:0,controlRejected:0,spawned:0,killed:0,decoyKilled:0,summonCreated:0,summonEnded:0,moves:0,pairCorrections:0,collisionQueries:0,events:0,queuePeak:0,peakPending:0,peakAlive:0,peakSummons:0,blockedCooldown:0,readyNoTarget:0,miss:0,dupe:0,dodged:0,emptySeconds:0,maxHardWindow:0,damageBySource:{},healingBySource:{},controlBySource:{},family:{},segmentVisits:{},probes:{},byActor:{},spawnTimeline:[]};}
export function createContext(opts={}){
 if(opts.visualImmortalPlayer!==true)throw Error('visual observation context requires explicit development-only marker');
 let params=mergeParams(opts.params??{}),metrics=emptyMetrics(), queue=new Queue(), actors=new Map(), activeActors=new Map(), roots=new Map(), deaths=new Set(), eventKeys=new Set(), streams=new Map(), trace=[], states=new Map(), seq=0, hitSeq=0,summonSeq=0, rootCounters=new Map(), clock=0,rosterRevision=0,teamCache=new Map();
 const mode=opts.mode??opts.observation??'minimal', seed=opts.seed??1;
 const authority=createHash('sha256'),prof=mode==='profile'?{}:null;
 // Separate DEV digest even when no hit would have been lethal.
 authority.update('visual-observation-no-death-v1\n');
 const contributions={castsBySource:{},hitsBySource:{},killsBySource:{},healsBySource:{},controlsBySource:{}};
 function countContribution(e){const owner=e.ownerId??e.actorId,source=e.itemId??(e.skillId==='B'||e.family==='B'?'basic':e.skillId)??e.source;if(!owner||!source)return;const k=owner+'|'+source;
  const add=map=>{map[k]=(map[k]??0)+1;};
  if(e.type==='root')add(contributions.castsBySource);
  if(e.type==='hit'&&e.actual>0){add(contributions.hitsBySource);if(e.killed)add(contributions.killsBySource);}
  if(e.type==='heal'&&e.actual>0)add(contributions.healsBySource);
  if(e.type==='control'&&e.accepted)add(contributions.controlsBySource);
 }
 // Optional presentation events are detached observations, never an input to authority.
 // Only explicitly known data is exposed; do not clone actor runtime Maps or private mutable state.
 // Structured clone is necessary for nested geometry/actor fields, but plain
 // numeric/string/boolean values are immutable and already detached.
 const copy=value=>value===null||value===undefined||typeof value==='number'||typeof value==='string'||typeof value==='boolean'||typeof value==='bigint'?value:structuredClone(value);
 const actorView=a=>a&&({id:a.id,enemyId:a.enemyId,kind:a.kind,team:a.team,sizeClass:a.sizeClass,x:a.x,y:a.y,r:a.r,hp:a.hp,maxHp:a.maxHp,alive:a.alive,ownerId:a.ownerId,skillId:a.skillId,tier:a.tier,expires:a.expires,planned:a.planned,state:{stunUntil:a.state?.stunUntil,freezeUntil:a.state?.freezeUntil,rootUntil:a.state?.rootUntil,slows:a.state?.slows?.map(x=>({...x})),due:{...a.state?.due}},basicDue:a.basicDue});
 const publish=typeof opts.eventSink==='function'?opts.eventSink:null;
 const fields=['type','actorId','ownerId','targetId','sourceId','rootId','skillId','itemId','tier','kind','family','segment','segmentIndex','point','sourcePoint','geometry','actual','raw','hpBefore','critical','killed','accepted','reason','from','to','moved','duration','normalEnd','hitId','eventId','eventName','copy','variant','until','markerOnly','visualImmortalPlayer','observationDamage','lethalPrevented'];
 function present(ev){if(!publish)return;const source=actors.get(ev.actorId??ev.sourceId??ev.ownerId),owner=actors.get(ev.ownerId??source?.ownerId??source?.id),target=actors.get(ev.targetId),root=roots.get(ev.rootId),skill=ev.tier===undefined?(owner??source)?.skills?.find(x=>x.id===ev.skillId):undefined;
  const r=states.get('skillRoot:'+ev.rootId);
  let out={t:sec(clock)};for(let k of fields)if(ev[k]!==undefined)out[k]=copy(ev[k]);
  // Read-only audio provenance for equipment life recovery; not part of authority digest.
  if(ev.type==='heal'&&['regen','onkill'].includes(ev.source))out.source=ev.source;
  out.team=ev.team??source?.team??owner?.team??target?.team??root?.team;
  if(out.tier===undefined)out.tier=skill?.tier??r?.tier??source?.tier;
  if(out.segment!==undefined&&out.segmentIndex===undefined)out.segmentIndex=Number.parseInt(String(out.segment),10);
  if(ev.type==='root'){out.targetId??=r?.primaryId;out.point??=r?.aim??(source&&{x:source.x,y:source.y});out.sourcePoint??=r?.origin??(source&&{x:source.x,y:source.y});}
  if(ev.type==='spawn'){out.actor=actorView(source);out.point??=source&&{x:source.x,y:source.y};}
  if(ev.type==='hit'||ev.type==='heal'){out.hpAfter=target?.hp;out.maxHp=target?.maxHp;out.amount=ev.actual;out.point??=target&&{x:target.x,y:target.y};out.sourcePoint??=source&&{x:source.x,y:source.y};}
  if(ev.type==='control')out.point??=target&&{x:target.x,y:target.y};
  if(ev.type==='death'||ev.type==='summon-end'){let a=target??source;out.actor=actorView(a);out.point??=a&&{x:a.x,y:a.y};}
  publish(copy(out));
 }
 function timed(group,func){if(!prof)return func();let t=performance.now();try{return func();}finally{prof[group]=(prof[group]??0)+performance.now()-t;}}
 const ctx={params,metrics,actors,state:states,roots, queue,
  get now(){return sec(clock);},set now(x){if(!fnum(x))throw Error('invalid time');clock=q(x);},
  get nowNs(){return clock;},seed,mode,
  actor(id){return typeof id==='object'?id:actors.get(id);},profile:prof,timed,
  present:publish?present:undefined,actorView,contributions,
  addActor(input){let a=materializeActor(input);if(actors.has(a.id))throw Error('duplicate actor '+a.id);actors.set(a.id,a);if(alive(a))activeActors.set(a.id,a);rosterRevision++;return a;},
  // Dead historical actors remain in actors for pending committed payloads and final hashing.
  // Ordered active-only traversal removes O(total spawns) work from each timestamp.
  living(){return [...activeActors.values()].filter(alive);},
  legalTarget(actor,target){if(!actor||!target||!alive(target)||target.team===actor.team||target.kind==='summon'||target.id===actor.id)return false;
   // Decoy starts out a candidate legal target only for an ordinary enemy;
   // II+ may set a temporary target; player is never forcibly redirected.
   if(target.kind==='decoy')return true;
   return isBody(target);},
  teamBodies(team){let c=teamCache.get(team);if(c?.revision===rosterRevision)return c.rows;let rows=[...activeActors.values()].filter(t=>alive(t)&&t.team===team&&t.kind!=='summon').sort(sorted);teamCache.set(team,{revision:rosterRevision,rows});return rows;},
  hostiles(a){metrics.collisionQueries++;return ctx.teamBodies(a.team==='player'?'enemy':'player').filter(t=>ctx.legalTarget(a,t));},
  allies(a){return ctx.teamBodies(a.team).filter(alive);},
  moveTarget(a){let d=actors.get(a.state?.decoyTargetId);if(a.kind==='enemy'&&d&&ctx.legalTarget(a,d)&&num(a.state?.decoyUntil,Infinity)>=ctx.now)return d;if(a.state?.decoyTargetId){delete a.state.decoyTargetId;delete a.state.decoyUntil;}for(const x of activeActors.values())if(alive(x)&&x.team!==a.team&&x.kind==='player')return x;return null;},
  random(stream,key){let k=String(stream??'default')+(key===undefined?'':':'+String(key));let rng=streams.get(k);if(!rng){rng=seededRandom(seed,String(stream??'default'),key??null);streams.set(k,rng);}return rng();},
  newRoot(actor,skillId){if(!alive(actor)||!isBody(actor))return null;let k=actor.id+'|'+skillId,n=(rootCounters.get(k)??0)+1;rootCounters.set(k,n);let rootId=k+'|'+n;roots.set(rootId,{actorId:actor.id,skillId,team:actor.team,at:ctx.now,rootCounterKey:k,ordinal:n});return rootId;},
  discardRoot(id){let x=roots.get(id);if(x&&rootCounters.get(x.rootCounterKey)===x.ordinal)rootCounters.set(x.rootCounterKey,x.ordinal-1);roots.delete(id);},
  trace(ev){if(mode==='debug')trace.push({t:ctx.now,...ev});
   countContribution(ev);
   if(publish&&['root','hit','death','heal','control','spawn','summon-end'].includes(ev.type))present(ev);
   if(['root','hit','death','heal','control','spawn','summon-end','hook'].includes(ev.type))authority.update(JSON.stringify([clock,ev.type,ev.hook,ev.actorId,ev.ownerId,ev.targetId,ev.rootId,ev.skillId,ev.itemId,ev.segment,ev.family,ev.eventName,ev.hitId,ev.kind,ev.actual,ev.raw,ev.killed,ev.accepted,ev.reason,ev.duration,ev.moved,ev.point,ev.sourcePoint,ev.normalEnd])+'\n');
  },
  schedule(delay,type,payload={}){if(!fnum(delay))throw Error('invalid delay '+delay+' '+type);let p=priority[type];if(p===undefined)throw Error('unknown event type '+type);let owner=actors.get(payload.ownerId??payload.actorId??payload.sourceId);if(['ready','skill','item','basic','tick'].includes(type)&&owner?.team==='enemy')p+=20;if(type==='expire')p=60;let e={t:clock+q(delay),type,p,payload,seq:seq++};timed('queuePush',()=>queue.push(e));metrics.queuePeak=metrics.peakPending=Math.max(metrics.peakPending,queue.length);return e;},
  hook(type,event){if(!event)return;if(type!=='tick')ctx.trace({type:'hook',hook:type,actorId:event.actorId,targetId:event.targetId,rootId:event.rootId,skillId:event.skillId,family:event.family,ownerId:event.ownerId,segment:event.segment,eventName:event.eventName??event.name,actual:event.actual,accepted:event.accepted,itemId:event.itemId});return timed('itemHook',()=>itemHook(ctx,type,event));},
  batch(meta,hits){return ctx.hook('batch',{...meta,hits:hits??[],actorId:meta.actorId??meta.ownerId,ownerId:meta.ownerId??meta.actorId});},
  // Effective time predicates consumed by movement and cast scheduling.
  canMove(a,at=ctx.now){return alive(a)&&a.kind!=='player'&&Math.max(num(a.state.stunUntil),num(a.state.freezeUntil),num(a.state.rootUntil))<=at;},
  movementFactor(a,at=ctx.now){let factor=1;for(let x of a.state.slows??[]){if(x.until>at)factor=Math.min(factor,x.factor??1-(x.percent??0)/100);}return factor;},
  isActionBlocked(a){return Math.max(num(a.state.stunUntil),num(a.state.freezeUntil))>ctx.now;},
  damage(actor,target,coefficientPct,meta={}){return timed('damage',()=>ctx.resolveDamage(actor,target,coefficientPct,meta));},
 resolveDamage(actor,target,coefficientPct,meta={}){
   actor=ctx.actor(actor);target=ctx.actor(target);let empty={actual:0,raw:0,killed:false,targetId:target?.id,source:null};if(!actor||!target||!ctx.legalTarget(actor,target)){metrics.miss++;return empty;}
   let owner=ctx.actor(meta.ownerId??actor.ownerId??actor.id)??actor, family=meta.family??'P';
   if(!['P','S','T','B','I'].includes(family))throw Error('bad damage family '+family);
   // Previously committed payload can finish after owner death; a dead
   // actual summon cannot emit a subsequent S pulse.
   let actualSource=ctx.actor(meta.sourceId??meta.actorId??actor.id)??actor;
   if(actualSource.team!==actor.team||owner.team!==actor.team||(actualSource.ownerId??actualSource.id)!==owner.id){metrics.miss++;return empty;}
   if(family==='S'&&['summon','decoy'].includes(actualSource.kind)&&!meta.fired&&(!actualSource.alive||num(actualSource.expires,Infinity)<ctx.now)){metrics.miss++;return empty;}
   if(!alive(owner)&&!ctx.roots.has(meta.rootId)&&!meta.committed&&!(family==='I'&&String(meta.rootId??'').startsWith('item:'))){metrics.miss++;return empty;}
   if(!fnum(coefficientPct)&&!fnum(meta.rawAmount))throw Error('invalid coefficient');
   let uniq=meta.hitId??meta.eventId??meta.dedupeKey;
   if(uniq!==undefined){let k='hit|'+String(uniq)+'|'+target.id;if(eventKeys.has(k)){metrics.dupe++;return empty;}eventKeys.add(k);}
   const eventId=uniq??'hit:'+hitSeq++;
   let g=owner.gear??{}, enemyBonus=target.kind==='boss'?num(g.boss):target.kind==='enemy'?num(g.mob):0;
   const category=family==='S'?'召喚':family==='T'?'持續':'直擊';
   let targetDodge=num(target.gear?.dodge),canDodge=meta.canDodge!==false&&family!=='I';
   if(canDodge&&targetDodge>0&&ctx.random('dodge',meta.rootId?meta.rootId+'|'+meta.segment+'|'+target.id:undefined)<targetDodge){metrics.dodged++;return empty;}
   let critical=1;if(meta.rawAmount===undefined&&family!=='I'&&meta.canCrit!==false){critical=meta.forceCrit?num(g.critd,1.5):ctx.random('crit',meta.rootId?meta.rootId+'|'+meta.segment+'|'+target.id:undefined)<num(g.crit)?num(g.critd,1.5):1;}
   let slot=target.state.itemVulnerability;let vulnerability=['P','S','T'].includes(family)&&slot?.expires>ctx.now?1+num(slot.percent)/100:1;
   let scale=owner.team==='enemy'&&family!=='B'?num(params.enemySkillDamageMultiplier,1):1;
   let base=coefficientPct/100;
   let raw=meta.rawAmount!==undefined?meta.rawAmount:family==='I'?owner.attack*base*scale:normalDamage({attack:owner.attack,coefficient:base*scale,global:num(g.dmg),type:owner.spec===category?num(g.typ):0,enemy:enemyBonus,critical,vulnerability});
   if(!fnum(raw))throw Error('invalid calculated damage');const hpBefore=target.hp,actual=Math.min(raw,hpBefore);if(!(actual>0))return empty;
   const observedPlayer=target.kind==='player'&&target.team==='player';
   const normalHpAfter=Math.max(0,hpBefore-actual);
   // DEV-only health floor; no synthetic healing, no enemy or decoy changes.
   target.hp=observedPlayer?Math.max(1,normalHpAfter):normalHpAfter;let killed=target.hp<=0;let source=meta.itemId??meta.skillId??(family==='B'?'basic':'unspecified');
   let point=meta.point??{x:target.x,y:target.y},sourcePoint=meta.sourcePoint??{x:actualSource.x,y:actualSource.y};
   let dx=point.x-sourcePoint.x,dy=point.y-sourcePoint.y,len=Math.hypot(dx,dy)||1;
   let ev={...meta,coefficientPct,sourceBasePct:meta.sourceBasePct??coefficientPct,hitId:eventId,eventId:String(eventId)+'|'+target.id,actorId:actualSource.id,sourceId:actualSource.id,ownerId:owner.id,targetId:target.id,family,actual,raw,hpBefore,killed,point,sourcePoint,direction:meta.direction??{x:dx/len,y:dy/len},source,critical:critical>1,...(observedPlayer?{visualImmortalPlayer:true,observationDamage:raw,lethalPrevented:normalHpAfter<=0}:{})};
   metrics.hits++;metrics.appliedHits++;metrics.damage+=actual;metrics.family[family]=(metrics.family[family]??0)+1;if(family==='I')metrics.derived++;
   let sourceKey=owner.id+'|'+source;metrics.damageBySource[sourceKey]=(metrics.damageBySource[sourceKey]??0)+actual;
   let aa=metrics.byActor[owner.id]??(metrics.byActor[owner.id]={damage:0,healed:0,kill:0});aa.damage+=actual;
   ctx.trace({type:'hit',...ev});
   if(killed)ctx.kill(target,ev,false); // establish unique death before reactions
   // Derived I remains terminal even if a caller forgets to filter.
   if(family!=='I')ctx.hook('hit',ev);
   if(killed){if(['P','S','T'].includes(family)&&alive(owner)&&num(g.onkill)>0&&target.kind!=='decoy')ctx.heal(owner,owner,0,{rawAmount:owner.maxHp*g.onkill,source:'onkill',family:'heal'});
     if(['P','S','T'].includes(family))ctx.hook('death',ev);
   }
   return {...ev,source};
  },
  kill(target,meta={},dispatch=true){target=ctx.actor(target);if(!target||deaths.has(target.id))return false;deaths.add(target.id);target.hp=0;target.alive=false;activeActors.delete(target.id);rosterRevision++;
   if(target.planned){metrics.killed++;}if(target.kind==='decoy'){metrics.decoyKilled++;ctx.endSummon(target,false);}
   let owner=ctx.actor(meta.ownerId);if(owner){let aa=metrics.byActor[owner.id]??(metrics.byActor[owner.id]={damage:0,healed:0,kill:0});aa.kill++;}
   ctx.trace({type:'death',targetId:target.id,ownerId:meta.ownerId,rootId:meta.rootId,family:meta.family});
   if(dispatch&&['P','S','T'].includes(meta.family))ctx.hook('death',{...meta,targetId:target.id,killed:true});
   return true;
  },
  heal(actor,target,pctMaxHp,meta={}){actor=ctx.actor(actor);target=ctx.actor(target);if(!actor||!alive(target)||target.kind==='summon'||actor.team!==target.team||(!alive(actor)&&!meta.rootId&&!meta.committed))return {actual:0,raw:0};let owner=ctx.actor(meta.ownerId??actor.ownerId??actor.id)??actor;
   let multiplier=owner.team==='enemy'?num(params.enemyHealMultiplier,1):1;
   let raw=meta.rawAmount??target.maxHp*pctMaxHp/100*multiplier;if(!fnum(raw))throw Error('invalid heal');let actual=Math.min(raw,target.maxHp-target.hp);if(!(actual>0))return {actual:0,raw};target.hp+=actual;
   metrics.heal++;metrics.healed+=actual;let key=owner.id+'|'+(meta.itemId??meta.skillId??meta.source??'heal');metrics.healingBySource[key]=(metrics.healingBySource[key]??0)+actual;
   let aa=metrics.byActor[owner.id]??(metrics.byActor[owner.id]={damage:0,healed:0,kill:0});aa.healed+=actual;ctx.trace({type:'heal',actorId:actor.id,ownerId:owner.id,targetId:target.id,actual,raw,...meta});return {actual,raw,targetId:target.id};},
  control(actor,target,request,meta={}){actor=ctx.actor(actor);target=ctx.actor(target);let before=target?{x:target.x,y:target.y}:null;
   let kind=request.kind??request.effect;let accepted=false,reason='illegal-target',duration=0,moved=0,end=before;
   if(actor&&target&&ctx.legalTarget(actor,target)){metrics.control++;
    let boss=target.kind==='boss',player=target.kind==='player',hard=['stun','freeze','root','bind'].includes(kind),displacement=['push','pull','knockback','knockup','teleport','fold','reposition','sideMove','sidepush','lift','move','displace'].includes(kind);
    if(boss&&(hard||displacement||kind==='induce'||kind==='taunt'))reason='immune';else if(player&&(kind==='root'||kind==='bind'||kind==='slow'||displacement||kind==='induce'||kind==='taunt'))reason='not-applicable';
    else if(hard){let s=target.state,dt=ctx.now-num(s.lastHard,-Infinity);if(dt>=num(params.recovery,5))s.hardCount=0;let idx=Math.min(s.hardCount,(params.dr??[1,.5,.25,0]).length-1),dr=(params.dr??[1,.5,.25,0])[idx];let resistance=num(target.controlResistance??(player?params.playerHardResistance:params.enemyHardResistance),0);duration=num(request.seconds)*(1-resistance)*dr;
     if(duration<=0){reason='resistance';}else{let key=kind==='stun'?'stunUntil':kind==='freeze'?'freezeUntil':'rootUntil';s[key]=Math.max(num(s[key]),ctx.now+duration);s.lastHard=Math.max(num(s.stunUntil),num(s.freezeUntil),num(s.rootUntil));s.hardCount++;accepted=true;reason='accepted';ctx.schedule(duration,'observe',{actorId:target.id});ctx.schedule(duration,'ready',{actorId:target.id,ownerId:target.id});}
    }else if(kind==='slow'){let percentage=num(request.percent,0),factor=request.factor??(1-(percentage>1?percentage/100:percentage)*(boss?num(params.bossSlowFactor,.4):1));duration=num(request.seconds);if(duration>0&&factor<1&&factor>=0){target.state.slows=target.state.slows.filter(a=>a.until>ctx.now);target.state.slows.push({until:ctx.now+duration,factor,percent:(1-factor)*100});accepted=true;reason='accepted';ctx.schedule(duration,'observe',{actorId:target.id});}else reason='resistance';}
    else if(displacement){let k=(kind==='pull')?-1:1;let dx=target.x-actor.x,dy=target.y-actor.y,l=Math.hypot(dx,dy)||1;let dist=num(request.distance)*num(params.scale,.07);let vx=request.dx??(request.to?request.to.x-target.x:dx/l*dist*k),vy=request.dy??(request.to?request.to.y-target.y:dy/l*dist*k);
      let group=meta.controlGroup??meta.rootId??null,key=group===null?null:'displace|'+group+'|'+(meta.segment??'')+'|'+target.id;
      if(key&&eventKeys.has(key)){reason='duplicate';}else{if(key)eventKeys.add(key);let mv=forcedMove(ctx,target,vx,vy);accepted=!!mv.accepted&&(mv.distance??0)>1e-12;reason=mv.reason??(accepted?'accepted':'blocked');moved=mv.distance??0;end=mv.after??{x:target.x,y:target.y};if(accepted&&moved>0)ctx.hook('move',{...meta,actorId:actor.id,ownerId:meta.ownerId??actor.ownerId??actor.id,targetId:target.id,kind,moved,from:before,to:end,accepted:true});}
    }
    else if(kind==='induce'||kind==='taunt'){let d=ctx.actor(request.decoyId??meta.decoyId??meta.sourceId);if(target.kind==='enemy'&&d?.kind==='decoy'&&alive(d)&&d.team!==target.team&&num(d.tier,0)>=2){target.state.decoyTargetId=d.id;target.state.decoyUntil=Math.min(num(d.expires,Infinity),ctx.now+num(request.seconds,1));accepted=true;reason='accepted';}else reason='illegal-target';}
    else reason='unsupported-control-kind';
   }
   if(accepted){metrics.controlAccepted++;let k=(meta.ownerId??actor.id)+'|'+(meta.itemId??meta.skillId??'control');metrics.controlBySource[k]=(metrics.controlBySource[k]??0)+(duration||moved||1);}
   else metrics.controlRejected++;
   let ev={...meta,actorId:actor?.id,ownerId:meta.ownerId??actor?.ownerId??actor?.id,targetId:target?.id,kind,accepted,denied:!accepted,reason,rejectedReason:accepted?null:reason,duration,distance:moved,moved,from:before,to:end,end,until:ctx.now+duration,expiry:ctx.now+duration,requestId:meta.requestId??(meta.rootId+'|'+meta.segment+'|'+target?.id+'|'+kind)};
   // Q is explicit resistance/immune refusal, never a wall, missing or bad target.
   if(meta.family!=='I')ctx.hook('control',ev);ctx.trace({type:'control',...ev});return ev;
  },
  spawnSummon(actor,opts0,meta={}){
   actor=ctx.actor(actor);if(!actor||(!alive(actor)&&!meta.rootId))return null;let kind=opts0.kind??'summon',ownerId=opts0.ownerId??meta.ownerId??actor.ownerId??actor.id,owner=ctx.actor(ownerId)??actor;
   if(kind==='decoy'&&(opts0.skillId??meta.skillId)!=='35A')throw Error('decoy reserved for 35A');
   let r=opts0.r??.015,x=Math.max(r,Math.min(1-r,opts0.x??actor.x)),y=Math.max(r,Math.min(1-r,opts0.y??actor.y)),life=num(opts0.lifeSeconds);
   if(life<=0)throw Error('summon lifetime required');
   let id=opts0.id??ownerId+'|summon|'+summonSeq++,hp=kind==='decoy'?owner.maxHp*num(opts0.hpAsPlayerHpFraction,.15)*num(params.decoyHpRatio,1):Infinity;
   let a=ctx.addActor({...opts0,id,kind,team:owner.team,ownerId,planned:false,x,y,r,hp,maxHp:hp,attack:owner.attack,gear:owner.gear,skills:[],items:[],expires:ctx.now+life,skillId:opts0.skillId??meta.skillId,rootId:opts0.rootId??meta.rootId,tier:opts0.tier??meta.tier,mobile:!!opts0.mobile});
   metrics.summonCreated++;ctx.trace({type:'spawn',actorId:a.id,ownerId,skillId:a.skillId,rootId:a.rootId,kind,point:{x,y}});metrics.peakSummons=Math.max(metrics.peakSummons,[...activeActors.values()].filter(b=>alive(b)&&['summon','decoy'].includes(b.kind)).length);ctx.schedule(life,'expire',{actorId:a.id,ownerId,rootId:a.rootId});ctx.hook('spawn',{...meta,actorId:a.id,sourceId:a.id,ownerId,rootId:a.rootId,skillId:a.skillId,point:{x,y},kind});return a;
  },
  endSummon(a,normalEnd=true){if(!a||a.state.ended)return false;a.alive=false;activeActors.delete(a.id);a.state.ended=true;rosterRevision++;metrics.summonEnded++;ctx.trace({type:'summon-end',actorId:a.id,ownerId:a.ownerId,rootId:a.rootId,skillId:a.skillId,normalEnd});ctx.hook('summonEnd',{actorId:a.id,sourceId:a.id,ownerId:a.ownerId,rootId:a.rootId,skillId:a.skillId,tier:a.tier,kind:a.kind,normalEnd,point:{x:a.x,y:a.y},sourcePoint:{x:a.x,y:a.y}});return true;},
  getTrace(){return trace;},
  // Probe/test dispatch; simulateBattle installs encounter-aware handlers.
  handlers:{observe:()=>{},ready:()=>{}},
  dispatch(e){metrics.events++;let a=e.payload;
    if(e.type==='skill')return timed('skill',()=>resolveSkill(ctx,a));
    if(e.type==='item')return timed('item',()=>resolveItem(ctx,a));
    if(e.type==='expire')return ctx.endSummon(ctx.actor(a.actorId),true);
    if(e.type==='tick'){let t=ctx.actor(a.actorId);if(alive(t)&&isBody(t))return ctx.hook('tick',{...a,ownerId:t.id});return;}
    if(e.type==='basic'){let actor=ctx.actor(a.actorId),target=ctx.actor(a.targetId);if(actor&&target&&ctx.legalTarget(actor,target)&&distance(actor,target)<=contactRange(actor,target,num(params.basicGap,.012))+1e-10)return ctx.damage(actor,target,num(params.basicCoefficient,1)*100,{...a,family:'B',actorId:actor.id,ownerId:actor.id,sourceId:actor.id,kind:'basic',canCrit:false});return;}
    if(ctx.handlers[e.type])return timed(e.type,()=>ctx.handlers[e.type](a,e));throw Error('unhandled event '+e.type);
  },
  runUntil(limit){if(!fnum(limit)||q(limit)<clock)throw Error('invalid runUntil');while(queue.peek()&&queue.peek().t<=q(limit)){let e=timed('queuePop',()=>queue.pop());clock=e.t;ctx.dispatch(e);}clock=q(limit);},
  clearFuture(){queue.v.length=0;for(let a of activeActors.values())if(a.kind==='summon'||a.kind==='decoy'){a.alive=false;activeActors.delete(a.id);}},
  hash(){let eventHash=authority.digest('hex');return createHash('sha256').update(JSON.stringify({eventHash,actors:[...actors.values()].map(a=>[a.id,a.hp,a.alive,a.x,a.y,a.state.due,a.basicDue,a.state.stunUntil,a.state.freezeUntil,a.state.rootUntil,a.state.slows,a.state.decoyTargetId]),authority:{roots:metrics.roots,skillRoots:metrics.skillRoots,basicRoots:metrics.basicRoots,hits:metrics.hits,derived:metrics.derived,damage:metrics.damage,healed:metrics.healed,spawnTimeline:metrics.spawnTimeline,killed:metrics.killed,damageBySource:metrics.damageBySource,controlBySource:metrics.controlBySource}})).digest('hex');}
 };
 for(let a of opts.actors instanceof Map?opts.actors.values():opts.actors??[])ctx.addActor(a);
 return ctx;
}
function waveOf(w,i){let at=w.at??w.time??0,arr=w.actors??w.enemies;if(!fnum(at)||!Array.isArray(arr)||!arr.length)throw Error('invalid wave '+i);return {at,actors:arr,trigger:w.trigger??null,early:w.early!==false,spawned:false,index:i};}
function candidateActor(def,idx,params,allowDebug=false){
 let base=def.enemyId?catalogEnemy(def.enemyId):{};if(def.enemyId&&!base)throw Error('unknown enemy '+def.enemyId);
 let kind=def.kind??(def.enemyId?.includes('boss')?'boss':'enemy'),sizeClass=def.sizeClass??base.sizeClass??(kind==='boss'?'boss':'medium');
 if(def.enemyId&&(kind!==base.kind||sizeClass!==base.sizeClass))throw Error('official enemy kind override prohibited');
 const abilityOverride=def.skills!==undefined||def.items!==undefined;
 if(def.enemyId&&abilityOverride&&!allowDebug)throw Error('official enemy ability override prohibited');
 const debugAbilities=def.enemyId&&abilityOverride&&allowDebug?compileDebugEnemyAbilities(base,{enemyId:base.id,...(def.skills!==undefined?{skills:def.skills}:{}),...(def.items!==undefined?{items:def.items}:{})}):null;
 let r=radii[sizeClass];if(def.r!==undefined&&def.r!==r)throw Error('body collision radius override');let x=def.x??(.12+.76*((idx*0.61803398875)%1)),y=def.y??(.04+num(r));if(def.x===undefined)x=Math.max(r,Math.min(1-r,x));if(def.y===undefined)y=Math.max(r,Math.min(1-r,y));
 // Living baseline enemy statistics are required research input, never from C.
 if(!fnum(def.hp)||def.hp<=0||!fnum(def.attack))throw Error('explicit enemy hp/attack required');
 let skills=debugAbilities?.skills??def.skills??base.skills??[],items=debugAbilities?.items??def.items??base.items??[];
 return {...base,...def,id:def.id??'enemy-instance:'+idx,kind,team:'enemy',sizeClass,r,x,y,planned:true,skills,items,hp:def.hp,maxHp:def.maxHp??def.hp,attack:def.attack,gear:def.gear??neutralGear()};
}
export function createBattleSession({player,encounter,params:rawParams,seed=1,mode='minimal',observation,emitEvents=true,onEvents,onSnapshot,debugEnemyConfig=false,visualImmortalPlayer=false}={}){
 if(visualImmortalPlayer!==true||encounter?.visualImmortalPlayer!==true)throw Error('visual observation requires explicit matching development-only markers');
 if(!player||!encounter)throw Error('player and encounter required');let started=performance.now();
 if(typeof debugEnemyConfig!=='boolean'||encounter.debugEnemyConfig!==undefined&&encounter.debugEnemyConfig!==true||debugEnemyConfig!==(encounter.debugEnemyConfig===true))throw Error('debug enemy configuration requires explicit matching markers');
 const allowDebug=debugEnemyConfig===true;
 if(allowDebug&&!Number.isInteger(encounter.stage))throw Error('debug enemy configuration requires an identified stage');
 const pending=[];let disposed=false,finished=null;
 const ctx=createContext({params:rawParams,seed,mode:observation??mode,eventSink:emitEvents?e=>pending.push(e):undefined,visualImmortalPlayer:true}),params=ctx.params,metrics=ctx.metrics;
 const normalized=normalizeBuild(player);
 const pp=ctx.addActor({...normalized,id:normalized.id??'player',kind:'player',team:'player',planned:false,x:normalized.x??params.playerX??.5,y:normalized.y??params.playerY??.85,r:radii.player});
 if(!pp.skills.length||!pp.skills.some(s=>s.canDamage===true||(s.canDamage===undefined&&(s.segments??[]).some(z=>num(z.coefficientPct)>0))))throw Error('actual acquired damage skill required');
 let waves=(encounter.waves??[]).map(waveOf),kind=encounter.kind??(encounter.stage%5===0?'boss':'regular'),limit=encounter.timeout??(kind==='boss'?180:120);
 if(!waves.length||!fnum(limit)||limit<=0)throw Error('invalid encounter');
 if(waves.some(w=>w.at>=limit||(w.trigger?.notBefore!==undefined&&(!fnum(w.trigger.notBefore)||w.trigger.notBefore>=limit))))throw Error('planned spawn must precede encounter limit');
 if(encounter.stage!==undefined){if(!Number.isInteger(encounter.stage)||encounter.stage<1||encounter.stage>200||((encounter.stage%5===0)!==(kind==='boss')))throw Error('stage/kind mismatch');}
 let roster=[],idx=0;for(let w of waves){w.actors=w.actors.map(a=>candidateActor(a,idx++,params,allowDebug));if(w.actors.some(a=>a.y>pp.y+1e-10))throw Error('encounter enemy spawn must be front/diagonal');roster.push(...w.actors);}
 if(new Set(roster.map(a=>a.id)).size!==roster.length)throw Error('duplicate planned enemy ids');
 let bosses=roster.filter(a=>a.kind==='boss');if(bosses.length!==(kind==='boss'?1:0))throw Error('encounter boss count mismatch');
 if(encounter.stage!==undefined&&roster.some(a=>!a.enemyId))throw Error('stage roster requires official enemy ids; omit stage for synthetic probes');
 if(encounter.bossId!==undefined&&(bosses.length!==1||![bosses[0].id,bosses[0].enemyId].includes(encounter.bossId)))throw Error('bossId mismatch');
 if(!allowDebug&&encounter.stage!==undefined&&kind==='boss'){let required=bossAtStage(encounter.stage),requiredId=typeof required==='string'?required:required?.id;if(requiredId&&bosses[0].enemyId!==requiredId&&bosses[0].id!==requiredId)throw Error('boss stage identity mismatch');}
 let planned=roster.length,alivePlanned=()=>metrics.spawned-metrics.killed,spawnedWaves=0,prevT=0,step=num(params.step,.05);if(!(step>0))throw Error('step must be >0');
 const pendingTriggers=new Set(waves.filter(w=>w.trigger));
 function trigger(w,early=false){
   if(w.spawned)return false;
   let g=w.trigger;if(!g)return true;
   if(ctx.now<(g.notBefore??0))return false;
   if(g.kind==='afterWave')return waves[g.waveIndex??0]?.spawned===true;
   if(g.kind==='afterClear')return waves[g.waveIndex??0]?.spawned===true&&waves[g.waveIndex??0].actors.every(a=>ctx.actor(a.id)?.alive===false);
   if(g.kind==='progress')return metrics.killed>=Math.ceil(planned*num(g.threshold));
   if(g.kind==='time')return ctx.now>=num(g.at,w.at);
   throw Error('unknown wave trigger '+g.kind);
 }
 function spawn(w){
   if(w.spawned||!trigger(w))return false;w.spawned=true;pendingTriggers.delete(w);spawnedWaves++;
   for(let a0 of w.actors){let a=ctx.addActor(a0);metrics.spawned++;ctx.trace({type:'spawn',actorId:a.id,ownerId:a.id,kind:a.kind,point:{x:a.x,y:a.y}});ctx.schedule(0,'ready',{actorId:a.id,ownerId:a.id});if(a.items.length)ctx.schedule(0,'tick',{actorId:a.id,ownerId:a.id});}
   metrics.spawnTimeline.push({wave:w.index,time:ctx.now,count:w.actors.length});if(alive(pp))ctx.schedule(0,'ready',{actorId:pp.id,ownerId:pp.id});
   metrics.peakAlive=Math.max(metrics.peakAlive,alivePlanned());return true;
 }
 ctx.handlers.spawn=(a)=>{let w=waves[a.waveIndex];if(!w)return;if(a.early){w.earlyScheduled=false;if(alivePlanned()!==0||!alive(pp))return;}if(!w.spawned&&trigger(w))spawn(w);};
 for(let w of waves)ctx.schedule(w.at,'spawn',{waveIndex:w.index});
 function advanceWaves(){
   // Pending conditions can become true at actual current time; eligible
   // earlier first unspawned full wave steals no enemies or later wave.
   let changed=false;
   for(let w of pendingTriggers)if(!w.spawned&&trigger(w)&&ctx.now>=w.at){changed=spawn(w)||changed;}
   if(spawnedWaves>0&&alivePlanned()===0&&alive(pp)){
     let w=waves.find(a=>!a.spawned&&a.early&&trigger(a));
     if(w&&!w.earlyScheduled&&nextStep<T&&nextStep>ctx.nowNs){w.earlyScheduled=true;ctx.schedule(sec(nextStep-ctx.nowNs),'spawn',{waveIndex:w.index,early:true});}
   }
   return changed;
 }
 ctx.handlers.ready=({actorId})=>{
   let a=ctx.actor(actorId);if(!alive(a)||!isBody(a))return;
   if(ctx.isActionBlocked(a)){metrics.blockedCooldown++;return;}
   if(a.kind!=='player'&&a.basicDue<=ctx.now+1e-10){
     let target=ctx.moveTarget(a);if(target&&ctx.legalTarget(a,target)&&distance(a,target)<=contactRange(a,target,num(params.basicGap,.012))+1e-10){
       let rootId=ctx.newRoot(a,'B');let interval=typeof params.basicInterval==='number'?params.basicInterval:num(params.basicInterval?.[a.sizeClass],2.8);if(!(interval>0))throw Error('basic interval');
       a.basicDue=ctx.now+interval;metrics.roots++;metrics.basicRoots++;ctx.trace({type:'root',actorId:a.id,ownerId:a.id,rootId,skillId:'B',family:'B'});ctx.schedule(interval,'ready',{actorId:a.id,ownerId:a.id});ctx.schedule(0,'basic',{actorId:a.id,ownerId:a.id,targetId:target.id,rootId});
     }else{metrics.readyNoTarget++;}
   }
   for(let s of a.skills){if((a.state.due[s.id]??0)>ctx.now+1e-10)continue;
      let rootId=ctx.newRoot(a,s.id);if(!rootId)continue;
      let cast=ctx.timed('castSkill',()=>castSkill(ctx,a,s,rootId));if(cast){metrics.roots++;metrics.skillRoots++;ctx.trace({type:'root',actorId:a.id,ownerId:a.id,rootId,skillId:s.id,family:'P'});let c=num(s.cd,s.numeric?.cooldown??1),cd=c*(1-num(a.gear?.cd))*(a.team==='enemy'?num(params.enemySkillCooldownMultiplier,1):1);if(!(cd>0))throw Error('invalid skill cooldown '+s.id);a.state.due[s.id]=ctx.now+cd;ctx.schedule(cd,'ready',{actorId:a.id,ownerId:a.id});ctx.hook('cast',{actorId:a.id,ownerId:a.id,skillId:s.id,tier:s.tier,rootId,family:'P'});}
      else{ctx.discardRoot(rootId);metrics.readyNoTarget++;}
   }
 };
 ctx.handlers.motion=({dt})=>{
   let m=moveActors(ctx,dt)??{};metrics.moves+=num(m.moved);metrics.pairCorrections+=num(m.pairCorrections);
   // Natural healing uses true seconds and never banks overheal.
   for(let a of ctx.living())if(alive(a)&&isBody(a)){
    if(a.gear?.regen>0)ctx.heal(a,a,0,{rawAmount:a.maxHp*a.gear.regen*dt,source:'regen'});
    let blocked=Math.max(num(a.state.stunUntil),num(a.state.freezeUntil))>ctx.now;
    if(blocked){if(a.state.hardWindowStart===undefined)a.state.hardWindowStart=ctx.now-dt;metrics.maxHardWindow=Math.max(metrics.maxHardWindow,ctx.now-a.state.hardWindowStart);}else delete a.state.hardWindowStart;
   }
 };
 ctx.handlers.observe=()=>{};
 // Fixed movement steps co-exist with exact impact clock. Motion occurs at
 // step boundaries; the terminal cap is processed even when not divisible by dt.
 const T=q(limit),stepNs=Math.max(1,q(step));let nextStep=0,lastMotion=0,outcome=null,reason=null,terminal=0;
 function nextTimeNs(){return outcome||disposed?Infinity:Math.min(ctx.queue.peek()?.t??Infinity,nextStep,T);}
 function drainTimestamp(){
   let t=nextTimeNs();
   if(t===Infinity)return false;ctx.now=sec(t);
   if(t>q(prevT)&&alivePlanned()===0)metrics.emptySeconds+=sec(t)-prevT;prevT=sec(t);
   // Authority updates positions up to each impact, control boundary or
   // fixed movement step. The explicit 'fixed' option is only a candidate
   // approximation for comparison; default is split at event boundaries.
   if(t>lastMotion&&(params.motionMode!=='fixed'||t===nextStep||t===T)){let dt=sec(t-lastMotion);ctx.timed('motion',()=>ctx.handlers.motion({dt}));lastMotion=t;}
   if(t===nextStep){nextStep=t===T?Infinity:Math.min(t+stepNs,T);
      for(let a of ctx.living())if(alive(a)&&isBody(a)){if((a.kind!=='player'&&a.basicDue<=ctx.now+1e-10)||a.skills.some(s=>(a.state.due[s.id]??0)<=ctx.now+1e-10))ctx.schedule(0,'ready',{actorId:a.id,ownerId:a.id});if(a.items.length)ctx.schedule(0,'tick',{actorId:a.id,ownerId:a.id});}}
   // Drain every authority event at the same integer timestamp, including
   // zero-delay derivatives and early spawn callbacks. Do not decide during drain.
   let changed=true;
   while(changed){while(ctx.queue.peek()?.t===t){let e=ctx.timed('queuePop',()=>ctx.queue.pop());ctx.dispatch(e);}changed=advanceWaves();}
   if(!alive(pp)){outcome='loss';reason='player-dead';}
   else if(metrics.spawned===planned&&metrics.killed===planned){outcome='win';reason='all-planned-dead';}
   else if(t===T){outcome='timeout';reason='time-limit';}
   terminal=ctx.now;return true;
 }
 function finish(){if(finished||!outcome)return finished;
  ctx.clearFuture();let elapsed=performance.now()-started;
  finished={outcome,win:outcome==='win',reason,time:terminal,stage:encounter.stage,visualImmortalPlayer:true,observationPolicy:'visual-observation-no-death-v1',formalProgressEligible:false,...(allowDebug?{debugEnemyConfig:true}:{}),stats:metrics,contributions:ctx.contributions,counts:{planned,spawned:metrics.spawned,killed:metrics.killed,spawnedWaves},playerHp:pp.hp,playerMaxHp:pp.maxHp,seed,mode:ctx.mode,modelVersion:MODEL_VERSION,timing:{wallMs:elapsed},fingerprints:{input:inputFingerprint({player,encounter,params,seed,modelHash:modelFingerprint(),mode:'visual-observation-no-death-v1'})},stateHash:ctx.hash()};
  if(ctx.mode==='debug')finished.trace=ctx.getTrace();if(ctx.profile)finished.profile=ctx.profile;finished.authorityDigest=finished.stateHash;
  if(emitEvents)pending.push({t:terminal,type:'terminal',outcome,reason,win:finished.win,stage:encounter.stage,playerHp:pp.hp,visualImmortalPlayer:true,formalProgressEligible:false});
  return finished;
 }
 function snapshot(){return {time:ctx.now,stage:encounter.stage,visualImmortalPlayer:true,observationPolicy:'visual-observation-no-death-v1',formalProgressEligible:false,limit,kind,done:!!outcome,outcome,reason,actors:(pp.alive?ctx.living():[pp,...ctx.living()]).map(ctx.actorView),playerHp:pp.hp,playerMaxHp:pp.maxHp,cooldowns:pp.skills.map(x=>({skillId:x.id,tier:x.tier,dueSeconds:pp.state.due[x.id]??0})),counts:{planned,spawned:metrics.spawned,killed:metrics.killed,spawnedWaves}};}
 function drainEvents(){return pending.splice(0,pending.length);}
 function advanceTo(logicalSeconds,{maxTimestamps=Infinity}={}){
  if(disposed)throw Error('battle session disposed');
  if(!fnum(logicalSeconds)||logicalSeconds<ctx.now-1e-10||!(maxTimestamps>=1))throw Error('invalid logical advance');
  let target=Math.min(T,q(logicalSeconds)),processed=0;
  while(!outcome&&nextTimeNs()<=target&&processed<maxTimestamps){if(!drainTimestamp())break;processed++;}
  if(outcome)finish();
  if(typeof onEvents==='function'&&pending.length){const batch=drainEvents();onEvents(batch);}
  if(typeof onSnapshot==='function')onSnapshot(snapshot());
  return {done:!!outcome,time:ctx.now,outcome,nextTime:sec(nextTimeNs()),processed};
 }
 return {advanceTo,step(){return outcome?{done:true,time:ctx.now,outcome,nextTime:Infinity,processed:0}:advanceTo(sec(nextTimeNs()),{maxTimestamps:1});},snapshot,drainEvents,result(){return finished?structuredClone(finished):null;},dispose(){if(!disposed){disposed=true;ctx.clearFuture();pending.length=0;}},get done(){return !!outcome;},get time(){return ctx.now;},get nextTime(){return sec(nextTimeNs());}};
}
// Headless caller runs exactly the same session and suppresses presentation events.
export function simulateBattle(args={}){const s=createBattleSession({...args,emitEvents:false,onEvents:undefined,onSnapshot:undefined});s.advanceTo(args.encounter.timeout??((args.encounter.kind??(args.encounter.stage%5===0?'boss':'regular'))==='boss'?180:120));return s.result();}
