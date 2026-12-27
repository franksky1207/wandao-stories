// Research-only shared item execution. Numbers are from the compiled historic candidates;
// formal legality and source restrictions are separately enforced here.
import {queryArea,queryLine,queryCone} from './geometry.mjs';
const P = ['P','S','T'];
const DIRECT = ['P','S','B'];
const LINK = { '04D':['04A','04B'],'05D':['05A'],'06D':['06A'],'07D':['07A','07B'],'10D':['10A'],'12D':['12A'],'14D':['14A','14B'],'16D':['16A','16B'],'18D':['18A','18B'],'20D':['20A'],'21D':['21A'],'22D':['22A','22B'],'23D':['23A'],'26D':['26A','26B'],'27D':['27A'],'28D':['28A','28B'],'29D':['29A','29B'],'32D':['32A','32B'],'33D':['33A'],'35D':['35A','35B'],'36D':['36A','36B'],'40D':['40A','40B'] };
const PERIODIC=['02D','03D','15D','39D'];
const poisonOwners=new WeakMap();
const EPS=1e-9, pos=a=>({x:a?.x??0,y:a?.y??0}), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const legal=(a,b)=>b?.alive===true&&b.hp>0&&a.team!==b.team&&b.kind!=='summon';
const actor=(c,id)=>id==null?null:c.actor(id);
const item=(a,id)=>a?.items?.find(x=>x.id===id);
const skillbase=x=>String(x??'').split('-')[0];
const rstate=(a,id)=>{const m=(a.state??={}).itemRuntime??={};return (m[id]??={used:new Set(),dots:new Map(),marks:new Map(),objects:new Map(),serial:0})};
const uniq=(s,k)=>{if(s.used.has(k))return false;s.used.add(k);return true};
const ek=e=>String(e.hitId??e.eventId??e.requestId??[e.rootId,e.segment,e.targetId,e.name,e.kind,e.summonId].join('/'));
const rk=e=>String(e.rootId??e.eventId??'no-root');
const bk=e=>String(e.batchId??[e.rootId,e.segment].join('/'));
const hits=e=>e.hits??[];
const isNative=e=>P.includes(e.family)&&e.skillId!=null&&e.rootId!=null&&!e.terminal;
const validHit=e=>isNative(e)&&e.actual>0;
const unit=(p,b)=>{let x=b.x-p.x,y=b.y-p.y,n=Math.hypot(x,y);return n>EPS?{x:x/n,y:y/n}:{x:0,y:-1}};
const direction=(e,a,b)=>{const d=e.direction;if(d&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&Math.hypot(d.x,d.y)>EPS)return unit({x:0,y:0},d);if(Number.isFinite(d))return {x:Math.cos(d),y:Math.sin(d)};return unit(pos(a),pos(b??a))};
const pt=(e,a)=>e.point??e.position??pos(actor(e.ctx,e.targetId)??a);
const scale=(c,v)=>v*(c.params?.scale??.07);
const at=(c,a,p,maxU=Infinity,omit=new Set())=>c.hostiles(a).filter(x=>legal(a,x)&&!omit.has(x.id)&&dist(x,p)<=scale(c,maxU)+(x.r??0)+EPS).sort((x,y)=>dist(x,p)-dist(y,p)||String(x.id).localeCompare(String(y.id)));
const line=(c,a,start,d,maxU,widthU=0,omit=new Set())=>{
 const l=scale(c,maxU),w=scale(c,widthU)/2;
 return c.hostiles(a).filter(x=>{if(!legal(a,x)||omit.has(x.id))return false;const dx=x.x-start.x,dy=x.y-start.y,t=dx*d.x+dy*d.y,q=Math.max(0,Math.min(l,t));return Math.hypot(dx-q*d.x,dy-q*d.y)<=w+(x.r??0)+EPS;}).sort((x,y)=>((x.x-start.x)*d.x+(x.y-start.y)*d.y)-((y.x-start.x)*d.x+(y.y-start.y)*d.y)||String(x.id).localeCompare(String(y.id)));
};
const center=(c,a,radius)=>{let ts=c.hostiles(a).filter(t=>legal(a,t));if(!ts.length)return null;return ts.map(t=>({t,n:at(c,a,pos(t),radius).length})).sort((x,y)=>y.n-x.n||dist(x.t,a)-dist(y.t,a)||String(x.t.id).localeCompare(String(y.t.id)))[0].t};
const turn=(d,degrees)=>{let a=degrees*Math.PI/180;return {x:d.x*Math.cos(a)-d.y*Math.sin(a),y:d.x*Math.sin(a)+d.y*Math.cos(a)}};
const meta=(a,id,e={})=>({actorId:a.id,ownerId:a.id,itemId:id,rootId:e.rootId??'item:'+id+':'+a.id,skillId:e.skillId??null,segment:e.segment??0,family:'I',terminal:true,kind:'item',eventId:undefined});
function dmg(c,a,t,id,pct,e={},raw){if(!legal(a,t)||!(raw>0||pct>0))return null;return c.damage(a,t,pct,{...meta(a,id,e),...(raw!=null?{rawAmount:raw}:{})})}
function area(c,a,id,p,n,pct,cap,e={},omit=new Set()){c.present?.({type:'segment',...meta(a,id,e),point:p,geometry:{kind:'area',point:p,radius:scale(c,n)}});return at(c,a,p,n,omit).slice(0,cap).map(t=>dmg(c,a,t,id,pct,e))}
function lhit(c,a,id,p,d,length,width,pct,cap,e={},omit=new Set()){c.present?.({type:'segment',...meta(a,id,e),point:p,geometry:{kind:'line',start:p,end:{x:p.x+d.x*scale(c,length),y:p.y+d.y*scale(c,length)},width:scale(c,width)/2}});return line(c,a,p,d,length,width,omit).slice(0,cap).map(t=>dmg(c,a,t,id,pct,e))}
function heal(c,a,id,pct,e={}){if(a.alive&&a.hp>0&&a.hp<a.maxHp&&pct>0)return c.heal(a,a,pct,meta(a,id,e))}
function control(c,a,t,id,e,k,n,dir){if(!legal(a,t))return;const request=k==='slow'?{kind:'slow',seconds:n.seconds,percent:n.percent}:{kind:'move',distance:n,dx:dir.x*scale(c,n),dy:dir.y*scale(c,n),direction:dir};return c.control(a,t,request,{...meta(a,id,e),controlGroup:rk(e)+':'+id})}
function schedule(c,a,id,delay,kind,payload){c.schedule(delay,'item',{actorId:a.id,ownerId:a.id,itemId:id,kind,...payload});}
function dot(c,a,t,id,n,e){
 if(!legal(a,t))return;
 let s=rstate(a,id),row=s.dots.get(t.id);
 if(row){row.remaining=n.ticks;return;} // refresh same owner same skill slot, retain next tick; no new queue root
 const token=++s.serial;row={token,targetId:t.id,remaining:n.ticks,transfers:0,nextAt:c.now+n.tickSeconds,source:meta(a,id,e)};
 s.dots.set(t.id,row);if(id==='12D'){let set=poisonOwners.get(t);if(!set)poisonOwners.set(t,set=new Set());set.add(a.id);}schedule(c,a,id,n.tickSeconds,'dot',{targetId:t.id,token});
}
function transferDot(c,a,t,id,n,e){
 const s=rstate(a,id),row=s.dots.get(t.id);if(!row)return;
 s.dots.delete(t.id);poisonOwners.get(t)?.delete(a.id);
 if(row.transfers>=n.maxTransfersPerSource||row.remaining<=0||!P.includes(e.family)||e.terminal)return;
 const choice=at(c,a,pos(t),n.transferRadius,new Set([t.id])).find(x=>!s.dots.has(x.id));
 if(!choice)return; // occupied slots not copied or extended; no free legal recipient
 const token=++s.serial;row.targetId=choice.id;row.token=token;row.transfers++;s.dots.set(choice.id,row);let owners=poisonOwners.get(choice);if(!owners)poisonOwners.set(choice,owners=new Set());owners.add(a.id);
 schedule(c,a,id,Math.max(0,row.nextAt-c.now),'dot',{targetId:choice.id,token});
}
function dotArea(c,a,id,n,sites,e){for(let i=0;i<n.ticks;i++)schedule(c,a,id,(n.startsImmediately?i:i+1)*n.tickSeconds,'area',{sites,source:meta(a,id,e),radius:n.radius??n.siteRadius,attackPct:n.attackPctPerTick,cap:n.targetCapPerTick});}
function projectile(c,a,id,n,start,d,e,options={}){if(!start||!d)return;const length=n.maxDistance??n.searchRadius??2.5,speed=n.speed??7; // candidate adapter for path if old numeric row lacks flight speed
 const step=Math.min(c.params?.step??.05,length/speed);schedule(c,a,id,step,'projectile',{start,d,length,speed,width:n.width??0,attackPct:n.attackPct,cap:n.targetCap??1,source:meta(a,id,e),step,travelled:0,seen:[],...options});}
function named(e,...names){return names.includes(e.eventName??e.name??e.kind)}
function ownerOf(c,e){const caster=actor(c,e.actorId??e.sourceId);if(!caster)return null;const own=actor(c,caster.ownerId??caster.id);if(!own||e.ownerId!=null&&e.ownerId!==own.id)return null;return own;}
function hasLink(owner,id,e){if(!LINK[id])return true;return LINK[id].includes(skillbase(e.skillId))&&owner.skills?.some(x=>skillbase(x.id)===skillbase(e.skillId))}
// Source helper for real native projectile (invoked before contact, not a second damage event).
export function retargetCannon(ctx,event,original,launchOrigin,maxRange){
 const owner=ownerOf(ctx,event);if(!owner||!item(owner,'20D')||skillbase(event.skillId)!=='20A'||event.family!=='S'||!hasLink(owner,'20D',event)||event.terminal)return original;
 if(legal(owner,original))return original;
 if(event.retargeted)return null;event.retargeted=true;
 const origin=launchOrigin??pos(actor(ctx,event.actorId)??owner);
 return ctx.hostiles(owner).find(t=>legal(owner,t)&&dist(t,origin)<=maxRange+(t.r??0)+EPS)??null;
}
// Shared single vulnerability slot; core reads immediately before P/S/T damage and before hit hook.
export function itemVulnerability(target,now){let v=target.state?.itemVulnerability;return v&&v.expires>now?v.percent:0;}
// Reuse the immutable geometry of the actual native hit, never a new seek or cast.
function replayGeometry(c,a,g,p){
 const pool=c.hostiles(a).filter(t=>legal(a,t)), uniqTargets=arr=>[...new Map(arr.map(x=>[x.id,x])).values()];
 if(g?.shapes?.length)return uniqTargets(g.shapes.flatMap(shape=>replayGeometry(c,a,shape,p)));
 if(g?.start&&g?.end)return queryLine(pool,g.start,g.end,g.width??0);
 if(g?.origin&&g?.direction&&Number.isFinite(g.range)&&Number.isFinite(g.halfAngle))return queryCone(pool,g.origin,g.direction,g.range,g.halfAngle);
 if(g?.point&&Number.isFinite(g.outer))return queryArea(pool,g.point,g.outer).filter(x=>dist(x,g.point)+(x.r??0)>=(g.inner??0)-EPS);
 if(g?.point&&Number.isFinite(g.half)){
  const d=unit({x:0,y:0},g.dir??{x:1,y:0}),h=g.half;
  return pool.filter(x=>{const dx=x.x-g.point.x,dy=x.y-g.point.y;const q=Math.max(0,Math.abs(dx*d.x+dy*d.y)-h),r=Math.max(0,Math.abs(dx*d.y-dy*d.x)-h);return Math.hypot(q,r)<=(x.r??0)+EPS;}).sort((x,y)=>dist(x,g.point)-dist(y,g.point)||String(x.id).localeCompare(String(y.id)));
 }
 if(Number.isFinite(g?.radius))return queryArea(pool,g.point??p,g.radius);
 if(g?.points?.length)return uniqTargets(g.points.flatMap(x=>queryArea(pool,x,0)));
 return queryArea(pool,g?.point??p,0); // explicit point only, no fabricated shape.
}
function periodic(ctx,a,id,n,e){
 if(!a.alive||a.hp<=0)return false;let t=ctx.hostiles(a).find(t=>legal(a,t));if(!t)return false;
 let s=rstate(a,id);
 if(id==='15D'&&(!s.replay||ctx.now-s.replay.at>n.lookbackSeconds||s.replay.sourceBasePct<=0))return false;
 if((s.due??0)>ctx.now+EPS)return false;s.due=ctx.now+n.intervalSeconds;
 const r={rootId:'periodic:'+id+':'+a.id+':'+(++s.serial)};
 if(id==='02D'){let x=center(ctx,a,n.segments[1].radius)??t;dmg(ctx,a,x,id,n.segments[0].attackPct,r);area(ctx,a,id,pos(x),n.segments[1].radius,n.segments[1].attackPct,n.segments[1].targetCap,r,new Set([x.id]));}
 if(id==='03D'){let x=center(ctx,a,n.radius);const p=pos(x);schedule(ctx,a,id,0,'zone',{p,expires:ctx.now+n.durationSeconds,source:r});}
 if(id==='15D'){const p=s.replay.point, pct=Math.min(n.attackPercentCap,s.replay.sourceBasePct*n.sourceBasePct/100);const g=s.replay.geometry??{};const found=replayGeometry(ctx,a,g,p);
   for(const x of found.slice(0,n.targetCap))dmg(ctx,a,x,id,pct,r,pct*a.attack/100);
 }
 if(id==='39D'){const p=pos(a),d=unit(p,pos(t));projectile(ctx,a,id,{...n,speed:n.speed??7,attackPct:n.segments[0].attackPct,targetCap:n.segments[0].targetCap},p,d,r,{roller:true});}
 return true;
}
export function itemHook(ctx,type,e){
 if(!e||e.family==='I'||e.terminal)return;
 const a=ownerOf(ctx,e),caster=actor(ctx,e.actorId??e.sourceId),t=actor(ctx,e.targetId);
 if(type==='tick'||type==='periodic'){
  if(a&&a===caster)for(const id of PERIODIC){const x=item(a,id);if(x&&(!e.itemId||e.itemId===id))periodic(ctx,a,id,x.numeric,e);}
  return;
 }
 // Receiving damage: actual direct hostile origin only; ordinary summon is never a receiving target.
 if(type==='hit'&&DIRECT.includes(e.family)&&e.actual>0&&a&&t&&a.team!==t.team&&t.kind!=='summon'){
   // Actor resolve returns owner's side for a summon hit; retaliate at actual still-legal attacker, not at a substituted owner.
   const source=caster?.kind==='summon'?null:caster;
   for(const id of ['09D','11D','24D']){const x=item(t,id);if(!x)continue;const n=x.numeric,s=rstate(t,id);
    if(id==='09D'&&Number.isFinite(e.hpBefore)&&e.hpBefore>=t.maxHp*n.triggerMaxHpPct/100&&t.hp<t.maxHp*n.triggerMaxHpPct/100&&uniq(s,ek(e)))heal(ctx,t,id,n.healMaxHpPct,e);
    if(source&&legal(t,source)&&id==='11D'&&uniq(s,ek(e)))dot(ctx,t,source,id,n,e);
    if(source&&legal(t,source)&&id==='24D'&&uniq(s,ek(e)))dmg(ctx,t,source,id,0,e,Math.min(e.actual*n.actualIncomingFraction,t.attack*n.attackPercentCap/100));
   }
 }
 // On a genuine native death, any allied independent legal 12D host slot may release its unique residual venom.
 if(type==='death'&&isNative(e)&&t&&e.killed!==false){
   for(const ownerId of poisonOwners.get(t)??[]){const owner=actor(ctx,ownerId);if(!owner||owner.team===t.team||!item(owner,'12D'))continue;transferDot(ctx,owner,t,'12D',item(owner,'12D').numeric,e);}
 }
 if(!a||(!isNative(e)&&!((type==='named'||type==='control')&&['heal','control'].includes(e.family)&&e.rootId&&e.skillId)&&!(type==='summonEnd'&&(e.normalEnd===true||e.normalExit===true)&&e.rootId&&e.skillId==='35A')))return;
 for(const it of a.items??[]){
 const id=it.id,n=it.numeric,s=rstate(a,id);
 if(!hasLink(a,id,e))continue;
 const hv=type==='hit'&&validHit(e)&&t, bv=type==='batch', dv=type==='death'&&e.killed!==false&&t, nv=type==='named';
 const p=e.point??e.position??pos(t??a),d=direction(e,a,t??p);
 // Dedup occurs after checking source/legality; never consume future valid event with a rejected notification.
 switch(id){
 case '01D': if(bv&&e.family==='P'){
  const ids=new Set(hits(e).filter(h=>h.actual>0).map(h=>h.targetId));
  const target=[...ids].map(i=>actor(ctx,i)).filter(z=>legal(a,z)).sort((x,y)=>y.maxHp-x.maxHp||String(x.id).localeCompare(String(y.id)))[0];
  if(ids.size>=n.minDistinctDamageTargets&&target&&uniq(s,bk(e)))dmg(ctx,a,target,id,n.attackPct,e);
 }break;
 case '04D':if(nv&&named(e,'portalExit','sideExit','portal-exit')&&uniq(s,ek(e))){const side=turn(d,n.turnDegrees);projectile(ctx,a,id,n,p,line(ctx,a,p,side,n.maxDistance,0).length?side:d,e);}break;
 case '05D':if(hv&&uniq(s,ek(e)))control(ctx,a,t,id,e,'move',n.distance,d);break;
 case '06D':if((nv&&named(e,'tideCollision','tideMoveComplete','tideConverge')||type==='move')&&Array.isArray(e.moved)){
  const v=e.moved.filter(m=>m.accepted===true&&m.from&&m.to&&dist(m.from,m.to)>EPS&&legal(a,actor(ctx,m.targetId)));
  const close=v.filter((m,i)=>v.some((q,j)=>i!==j&&m.targetId!==q.targetId&&dist(m.to,q.to)<=scale(ctx,n.collisionRadius)+EPS));
  if(new Set(close.map(x=>x.targetId)).size>=n.minActuallyMovedTargets&&uniq(s,bk(e))){const p2={x:close.reduce((sum,x)=>sum+x.to.x,0)/close.length,y:close.reduce((sum,x)=>sum+x.to.y,0)/close.length};area(ctx,a,id,p2,n.radius,n.attackPct,n.targetCap,e);}
 }break;
 case '07D':if(hv&&(e.family==='P'||skillbase(e.skillId)==='07B'&&e.family==='T')&&!(skillbase(e.skillId)==='07B'&&['shatter','endingShatter'].includes(e.kind))&&uniq(s,ek(e)))dot(ctx,a,t,id,n,e);break;
 case '08D':if(hv&&e.family==='P'&&legal(a,t)&&uniq(s,ek(e))){const old=t.state?.itemVulnerability;if(!old||old.expires<=ctx.now||old.percent<=n.increaseDamagePct)(t.state??={}).itemVulnerability={percent:n.increaseDamagePct,expires:ctx.now+n.durationSeconds};}break;
 case '10D':if(hv&&e.family==='S'&&(e.nativeBite===true||['bite','nativeBite','summonBite','summonAttack','summon'].includes(e.kind))&&uniq(s,ek(e))){
  const recipient=at(ctx,a,p,n.searchRadius,new Set([t.id]))[0]??(legal(a,t)?t:null);
  if(recipient){const start=pos(caster??a);projectile(ctx,a,id,{...n,maxDistance:Math.max(n.searchRadius,dist(start,recipient)/(ctx.params?.scale??.07)),targetCap:1},start,unit(start,pos(recipient)),e);}
 }break;
 case '12D':if(hv&&e.family==='P'&&uniq(s,ek(e)))dot(ctx,a,t,id,n,e);break;
 case '13D':if(dv&&P.includes(e.family)&&uniq(s,'death:'+t.id))heal(ctx,a,id,n.healMaxHpPct,e);break;
 case '14D':if(hv&&uniq(s,ek(e)))dot(ctx,a,t,id,n,e);break;
 case '15D':if(hv&&e.family==='P'&&uniq(s,ek(e))&&Number.isFinite(e.coefficientPct??e.sourceBasePct)){
  s.replay={at:ctx.now,point:e.geometry?.point??p,sourceBasePct:e.sourceBasePct??e.coefficientPct,geometry:e.geometry};
 }break;
 case '16D':if(nv&&named(e,'splitResolved','mainHammer')&&uniq(s,ek(e))){lhit(ctx,a,id,p,turn(d,180),n.maxDistance,0,n.attackPct,n.targetCap,e);}break;
 case '17D':if(hv&&e.family==='P'&&uniq(s,rk(e))){s.charge=(s.charge??0)+1;if(s.charge===n.validNativeRoots){s.charge=0;const x=center(ctx,a,n.maxDistance)??t;lhit(ctx,a,id,pos(a),unit(pos(a),pos(x)),n.maxDistance,n.width,n.attackPct,n.targetCap,e);}}break;
 case '18D':if(hv&&uniq(s,ek(e)))projectile(ctx,a,id,n,p,d,e);break;
 case '19D':if(hv&&e.family==='P'&&uniq(s,ek(e)))s.marks.set(t.id,{expires:ctx.now+n.markSeconds});
  if(dv&&P.includes(e.family)&&s.marks.get(t.id)?.expires>=ctx.now&&uniq(s,'death:'+t.id)){s.marks.delete(t.id);area(ctx,a,id,p,n.radius,n.attackPct,n.targetCap,e);}break;
 case '20D':if(hv&&e.family==='S'&&uniq(s,ek(e)))area(ctx,a,id,p,n.radius,n.attackPct,n.targetCap,e,new Set([t.id]));break;
 case '21D':if(nv&&named(e,'mainBottleBreak','bottleBreak')&&e.mainBottle!==false&&uniq(s,ek(e)))dotArea(ctx,a,id,n,[p],e);break;
 case '22D':if(nv&&named(e,'returnComplete','frameComplete','nativeFinish')&&uniq(s,'finish:'+rk(e)))schedule(ctx,a,id,n.delaySeconds,'line',{p,d:turn(d,90),length:n.maxDistance,width:n.width,pct:n.attackPct,cap:n.targetCap,source:meta(a,id,e)});break;
 case '23D':if(nv&&named(e,'archCreated')&&uniq(s,'arch:'+rk(e))){let step=scale(ctx,n.siteRadius),side=turn(d,90);dotArea(ctx,a,id,n,[p,{x:p.x+side.x*step,y:p.y+side.y*step},{x:p.x-side.x*step,y:p.y-side.y*step}],e);}break;
 case '25D':if(bv&&e.family==='P'){
  let h=hits(e).filter(x=>x.actual>0).sort((x,y)=>y.actual-x.actual||String(x.targetId).localeCompare(String(y.targetId)))[0];
  if(h){let origin=actor(ctx,h.targetId);let recipient=origin&&at(ctx,a,pos(origin),n.radius,new Set(hits(e).map(x=>x.targetId)))[0];if(recipient&&uniq(s,bk(e)))dmg(ctx,a,recipient,id,0,e,Math.min(h.actual*n.actualOutgoingFraction,a.attack*n.attackPercentCap/100));}
 }break;
 case '26D':if(hv&&uniq(s,ek(e)))control(ctx,a,t,id,e,'move',n.distance,turn(d,90));break;
 case '27D':if(nv&&named(e,'join','joinComplete')&&uniq(s,ek(e))){schedule(ctx,a,id,0,'contact',{p,expires:ctx.now+n.durationSeconds,source:meta(a,id,e)});}break;
 case '28D':if(nv&&named(e,'bladeReturn','firstWave')&&uniq(s,ek(e))){
  const partner=[...s.objects.values()].find(x=>x.name!==(e.eventName??e.name??e.kind)&&x.expires+EPS>=ctx.now&&dist(p,x.p)<=scale(ctx,n.pairRadius));
  if(partner){s.objects.delete(partner.token);const q=partner.p;let dir=unit(q,p),length=dist(q,p)/(ctx.params?.scale??.07);lhit(ctx,a,id,q,dir,length,n.paired.width??n.unpaired.radius*2,n.paired.attackPct,n.paired.targetCap,e);}
  else {const token=++s.serial;s.objects.set(token,{token,p,name:e.eventName??e.name??e.kind,expires:ctx.now+n.pairSeconds});schedule(ctx,a,id,n.pairSeconds,'unpaired',{token,source:meta(a,id,e)});}
 }break;
 case '29D':if(hv&&e.family==='P'&&uniq(s,ek(e))&&!s.marks.has(t.id)){const token=++s.serial;s.marks.set(t.id,{token,p:pos(t)});schedule(ctx,a,id,n.delaySeconds,'mark',{targetId:t.id,token,source:meta(a,id,e)});}if(dv&&s.marks.has(t.id))s.marks.get(t.id).p=pos(t);break;
 case '30D':if(type==='control'&&e.accepted===false&&['immune','resisted','immunity','resistance','bossImmune','hardControlResistance'].includes(e.rejectedReason??e.reason)&&['stun','freeze','root','bind','push','pull','knockback','knockup','teleport','reposition','sideMove','sidepush','lift','move','displace','fold'].includes(e.controlKind??e.kind)&&!(t?.kind==='player'&&!['stun','freeze'].includes(e.controlKind??e.kind))&&legal(a,t)&&uniq(s,(e.requestId??rk(e)+':'+e.segment)+':'+t.id))dmg(ctx,a,t,id,n.attackPct,e);break;
 case '31D':if(dv&&e.family==='P'&&Number.isFinite(e.raw)&&Number.isFinite(e.hpBefore)&&e.raw>e.hpBefore){const x=at(ctx,a,p,n.radius,new Set([t.id]))[0];if(x&&uniq(s,'death:'+t.id))dmg(ctx,a,x,id,0,e,Math.min((e.raw-e.hpBefore)*n.overkillFraction,a.attack*n.attackPercentCap/100));}break;
 case '32D':if(nv&&named(e,'audioFinish','tailFinish')&&uniq(s,ek(e)))projectile(ctx,a,id,n,p,turn(d,30),e,{wall:true});break;
 case '33D':if(bv){const hs=hits(e).filter(x=>x.actual>0).map(x=>actor(ctx,x.targetId)).filter(Boolean);if(hs.length&&uniq(s,bk(e))){let x=hs.map(z=>({z,count:at(ctx,a,pos(z),n.radius).length})).sort((x,y)=>y.count-x.count||String(x.z.id).localeCompare(String(y.z.id)))[0].z;for(const u of at(ctx,a,pos(x),n.radius).slice(0,n.targetCap)){dmg(ctx,a,u,id,n.attackPct,e);control(ctx,a,u,id,e,'move',n.pullDistance,unit(pos(u),pos(x)));}}}break;
 case '34D':if(hv&&e.family==='P'&&legal(a,t)&&['enemy','elite'].includes(t.kind)&&!t.lockedHp&&!t.state?.lockedHp&&t.hp/t.maxHp*100<(t.elite||t.kind==='elite'?n.eliteHpBelowPct:n.ordinaryHpBelowPct)&&uniq(s,ek(e)))dmg(ctx,a,t,id,0,e,t.hp);break;
 case '35D':if((nv&&named(e,'normalExit')||type==='summonEnd'&&(e.normalExit===true||e.normalEnd===true))&&e.normalExit!==false&&e.normalEnd!==false&&uniq(s,'exit:'+rk(e)+':'+(e.summonId??e.segment??''))){
  const z=at(ctx,a,p)[0];if(z){control(ctx,a,z,id,e,'move',n.pullDistance,unit(pos(z),{x:a.x,y:z.y}));dmg(ctx,a,z,id,n.attackPct,e);}
 }break;
 case '36D':if(nv&&named(e,'mealComplete','panComplete')&&uniq(s,'finish:'+rk(e))){const z=at(ctx,a,pos(a),n.maxDistance)[0];if(z){for(const x of line(ctx,a,pos(a),unit(pos(a),pos(z)),n.maxDistance,n.width).slice(0,n.targetCap)){dmg(ctx,a,x,id,n.attackPct,e);control(ctx,a,x,id,e,'slow',{seconds:n.slowSeconds,percent:n.slowPct});}}}break;
 case '37D':if(dv&&P.includes(e.family)&&uniq(s,'death:'+t.id))lhit(ctx,a,id,p,unit(pos(a),p),n.maxDistance,n.width,n.attackPct,n.targetCap,e,new Set([t.id]));break;
 case '38D':if(hv&&e.family==='P'&&uniq(s,ek(e)))heal(ctx,a,id,Math.min(e.actual*n.actualOutgoingFraction/a.maxHp*100,n.maxHpPercentCap),e);break;
 case '40D':if(hv&&uniq(s,ek(e)))control(ctx,a,t,id,e,'move',n.distance,e.geometry?.center&&dist(pos(t),e.geometry.center)>EPS?unit(pos(t),e.geometry.center):turn(d,180));break;
 default:break; // independent periodic/R/12D transfer above
 }
 }
}
export function resolveItem(ctx,e){
 const a=actor(ctx,e.ownerId??e.actorId);if(!a)return;const it=item(a,e.itemId);if(!it)return;const id=it.id,n=it.numeric,s=rstate(a,id);
 switch(e.kind){
 case 'dot':{const row=s.dots.get(e.targetId);if(!row||row.token!==e.token)return;const t=actor(ctx,row.targetId);if(!legal(a,t)){s.dots.delete(row.targetId);poisonOwners.get(t)?.delete(a.id);return;}row.remaining--;row.nextAt=ctx.now+n.tickSeconds;dmg(ctx,a,t,id,n.attackPctPerTick,row.source);if(row.remaining>0&&s.dots.get(row.targetId)===row)schedule(ctx,a,id,n.tickSeconds,'dot',{targetId:row.targetId,token:row.token});else {s.dots.delete(row.targetId);poisonOwners.get(t)?.delete(a.id);}break;}
 case 'area':{const union=new Map();for(const p of e.sites)ctx.present?.({type:'segment',...meta(a,id,e.source),point:p,geometry:{kind:'area',point:p,radius:scale(ctx,e.radius)}});for(const p of e.sites)for(const t of at(ctx,a,p,e.radius))union.set(t.id,t);if(id==='23D'&&s.areaHitAt!==ctx.now){s.areaHitAt=ctx.now;s.areaHits=new Set();}for(const t of [...union.values()].slice(0,e.cap)){if(id==='23D'){if(s.areaHits.has(t.id))continue;s.areaHits.add(t.id);}dmg(ctx,a,t,id,e.attackPct,e.source);}break;}
 case 'zone':{if(ctx.now>=e.expires-EPS)return;ctx.present?.({type:'segment',...meta(a,id,e.source),point:e.p,geometry:{kind:'area',point:e.p,radius:scale(ctx,n.radius)},duration:Math.min(ctx.params?.step??.05,e.expires-ctx.now)});for(const t of at(ctx,a,e.p,n.radius))control(ctx,a,t,id,e.source,'slow',{seconds:Math.min(n.leaveGraceSeconds,e.expires-ctx.now),percent:n.slowPct});const step=ctx.params?.step??.05;if(ctx.now+step<e.expires-EPS)schedule(ctx,a,id,step,'zone',{p:e.p,expires:e.expires,source:e.source});break;}
 case 'contact':{if(ctx.now>e.expires+EPS)return;const t=at(ctx,a,e.p,n.triggerRadius)[0];if(t){area(ctx,a,id,e.p,n.radius,n.attackPct,n.targetCap,e.source);return;}const step=ctx.params?.step??.05;if(ctx.now+step<=e.expires+EPS)schedule(ctx,a,id,step,'contact',{p:e.p,expires:e.expires,source:e.source});break;}
 case 'line':lhit(ctx,a,id,e.p,e.d,e.length,e.width,e.pct,e.cap,e.source);break;
 case 'projectile':{const l=Math.min(e.length-e.travelled,e.speed*e.step),start={x:e.start.x+e.d.x*scale(ctx,e.travelled),y:e.start.y+e.d.y*scale(ctx,e.travelled)},seen=new Set(e.seen);
   ctx.present?.({type:'segment',...meta(a,id,e.source),point:start,geometry:{kind:'line',start,end:{x:start.x+e.d.x*scale(ctx,l),y:start.y+e.d.y*scale(ctx,l)},width:scale(ctx,e.width)/2},duration:e.step});
   const ts=line(ctx,a,start,e.d,l,e.width,seen);
   if(e.wall&&ts.length){const t=ts[0];lhit(ctx,a,id,{x:t.x-turn(e.d,90).x*scale(ctx,n.width)/2,y:t.y-turn(e.d,90).y*scale(ctx,n.width)/2},turn(e.d,90),n.width,0,n.attackPct,n.targetCap,e.source);return;}
   let selected=ts.slice(0,Math.max(0,e.cap-seen.size));
   for(const t of selected){seen.add(t.id);dmg(ctx,a,t,id,e.attackPct,e.source);}
   const travelling=e.travelled+l;
   if(travelling+EPS<e.length&&(e.wall||seen.size<e.cap)){let step=Math.min(ctx.params?.step??.05,(e.length-travelling)/e.speed);schedule(ctx,a,id,step,'projectile',{...e,step,seen:[...seen],travelled:travelling});return;}
   if(e.roller&&seen.size){const end=selected.length?pos(selected.at(-1)):{x:e.start.x+e.d.x*scale(ctx,travelling),y:e.start.y+e.d.y*scale(ctx,travelling)},used=new Set();
      for(const [i,ang] of [-45,45].entries()){let u=line(ctx,a,end,turn(e.d,ang),1.2,n.width,used)[0];if(u){used.add(u.id);dmg(ctx,a,u,id,n.segments[i+1].attackPct,e.source);}}
   }break;}
 case 'unpaired':{const row=s.objects.get(e.token);if(!row)return;s.objects.delete(e.token);area(ctx,a,id,row.p,n.unpaired.radius,n.unpaired.attackPct,n.unpaired.targetCap,e.source);break;}
 case 'mark':{const row=s.marks.get(e.targetId);if(!row||row.token!==e.token)return;s.marks.delete(e.targetId);const t=actor(ctx,e.targetId);area(ctx,a,id,t&&legal(a,t)?pos(t):row.p,n.radius,n.attackPct,n.targetCap,e.source);break;}
 }
}
export const ITEM_IDS=Object.freeze(Array.from({length:40},(_,i)=>String(i+1).padStart(2,'0')+'D'));
