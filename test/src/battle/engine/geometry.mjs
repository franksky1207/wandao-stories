// Research-only true 2D geometry; no UI or authoritative ability dispatch.
// Ground coordinates [0,1]^2. Radii are A+M, unlike sprite visible height.
export const RADIUS=Object.freeze({player:.032,small:.021,medium:.030,large:.040,boss:.060});
export const DEFAULT_GEOMETRY=Object.freeze({
 movementBase:.12,speedMultiplier:Object.freeze({small:1.15,medium:1,large:.8,boss:.7}),
 stopGap:.005,basicGap:.012,repulsionSpeed:.06,repulsionPasses:2,gridCell:.12
});
const EPS=1e-10;
const sq=x=>x*x;
const idOf=a=>String(a.id??'');
const stableId=(a,b)=>idOf(a)<idOf(b)?-1:idOf(a)>idOf(b)?1:0;
const point=a=>({x:a.x,y:a.y});
function validPoint(a){if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.y))throw new TypeError('invalid 2D point');return a;}
export function radiusFor(sizeClass){const r=RADIUS[sizeClass];if(r===undefined)throw new RangeError('invalid size class: '+sizeClass);return r;}
export function radius(a) {
 const r=a.r??(a.sizeClass in RADIUS?RADIUS[a.sizeClass]:0);
 if(!Number.isFinite(r)||r<0||r>.5)throw new RangeError('invalid radius');
 return r;
}
export function distance(a,b){validPoint(a);validPoint(b);return Math.hypot(a.x-b.x,a.y-b.y);}
export function distanceSquared(a,b){validPoint(a);validPoint(b);return sq(a.x-b.x)+sq(a.y-b.y);}
export function inRange(a,b,range){if(!Number.isFinite(range)||range<0)throw new RangeError('invalid reach');return distance(a,b)<=range+EPS;}
export function circleOverlap(a,b,padding=0){
 if(!Number.isFinite(padding)||padding<0)throw new RangeError('invalid circle padding');
 return distanceSquared(a,b)<=sq(radius(a)+radius(b)+padding+EPS);
}
export function contactRange(a,b,gap=0){if(!Number.isFinite(gap)||gap<0)throw new RangeError('invalid contact gap');return radius(a)+radius(b)+gap;}
export function clampGround(actor,x=actor.x,y=actor.y){
 const r=radius(actor);validPoint({x,y});
 return {x:Math.max(r,Math.min(1-r,x)),y:Math.max(r,Math.min(1-r,y))};
}
// Swept finite segment/circular target: first geometric contact in [0,1], inclusive tangent.
// 'width' is effective beam/projectile radius, not stroke full diameter.
export function segmentCircle(start,end,target,width=0){
 validPoint(start);validPoint(end);validPoint(target);
 if(!Number.isFinite(width)||width<0)throw new RangeError('invalid swept width');
 const r=radius(target)+width, dx=end.x-start.x,dy=end.y-start.y, len=Math.hypot(dx,dy);
 const sx=target.x-start.x,sy=target.y-start.y;
 if(Math.hypot(sx,sy)<=r+EPS)return 0;
 if(len<=EPS)return null;
 const ux=dx/len,uy=dy/len,along=sx*ux+sy*uy, side=Math.abs(sx*uy-sy*ux);
 if(side>r+EPS)return null;
 const halfChord=Math.abs(r-side)<=Number.EPSILON*8*Math.max(1,r,side)?0:Math.sqrt(Math.max(0,r*r-side*side)), entry=along-halfChord,exit=along+halfChord;
 if(exit<-EPS||entry>len+EPS)return null;
 return Math.max(0,Math.min(1,entry/len));
}
export function segmentPointDistance(start,end,target){
 validPoint(start);validPoint(end);validPoint(target);
 const dx=end.x-start.x,dy=end.y-start.y,aa=dx*dx+dy*dy;
 const t=aa>0?Math.max(0,Math.min(1,((target.x-start.x)*dx+(target.y-start.y)*dy)/aa)):0;
 return Math.hypot(target.x-(start.x+dx*t),target.y-(start.y+dy*t));
}
const actorList=a=>a instanceof Map?[...a.values()]:[...a];
function areaCandidates(actors,center,r){return actors instanceof SpatialGrid?actors.queryAABB(center.x-r,center.y-r,center.x+r,center.y+r):actorList(actors);}
export function queryArea(actors,center,range){
 validPoint(center);if(!Number.isFinite(range)||range<0)throw new RangeError('invalid circle range');
 return areaCandidates(actors,center,range).filter(a=>distance(center,a)<=range+radius(a)+EPS)
  .sort((a,b)=>distanceSquared(center,a)-distanceSquared(center,b)||stableId(a,b));
}
export function queryCenters(actors,center,range){
 if(!Number.isFinite(range)||range<0)throw new RangeError('invalid center reach');
 return areaCandidates(actors,center,range).filter(a=>inRange(center,a,range))
  .sort((a,b)=>distanceSquared(center,a)-distanceSquared(center,b)||stableId(a,b));
}
export function lineHits(actors,start,end,width=0) {
 validPoint(start);validPoint(end);
 if(!Number.isFinite(width)||width<0)throw new RangeError('invalid beam width');
 const candidates=actors instanceof SpatialGrid?actors.queryAABB(Math.min(start.x,end.x)-width,Math.min(start.y,end.y)-width,Math.max(start.x,end.x)+width,Math.max(start.y,end.y)+width):actorList(actors);
 return candidates.map(actor=>({actor,t:segmentCircle(start,end,actor,width)})).filter(hit=>hit.t!==null)
  .sort((a,b)=>a.t-b.t||stableId(a.actor,b.actor));
}
export const queryLine=(actors,start,end,width=0)=>lineHits(actors,start,end,width).map(h=>h.actor);
// Exact disk vs closed finite circular sector. Direction is a vector (not a world point).
// If the center angle is outside the wedge, the nearest point is on one radial edge;
// if inside, radial clamping to the finite arc gives the shortest distance.
export function coneOverlap(target,origin,direction,range,halfAngle){
 validPoint(origin);validPoint(direction);validPoint(target);
 if(!Number.isFinite(range)||range<0||!Number.isFinite(halfAngle)||halfAngle<0||halfAngle>Math.PI)throw new RangeError('invalid finite sector');
 const len=Math.hypot(direction.x,direction.y);
 if(len<=EPS)throw new RangeError('zero sector direction');
 const dx=target.x-origin.x,dy=target.y-origin.y,r=radius(target),d=Math.hypot(dx,dy);
 if(d<=r+EPS)return true;
 if(d>range+r+EPS)return false;
 const ux=direction.x/len,uy=direction.y/len;
 if(halfAngle>=Math.PI-EPS)return true;
 const theta=Math.abs(Math.atan2(ux*dy-uy*dx,ux*dx+uy*dy));
 if(theta<=halfAngle+EPS)return true;
 const cos=Math.cos(halfAngle),sin=Math.sin(halfAngle);
 const left={x:origin.x+range*(ux*cos-uy*sin),y:origin.y+range*(uy*cos+ux*sin)};
 const right={x:origin.x+range*(ux*cos+uy*sin),y:origin.y+range*(uy*cos-ux*sin)};
 return Math.min(segmentPointDistance(origin,left,target),segmentPointDistance(origin,right,target))<=r+EPS;
}
export function queryCone(actors,origin,direction,range,halfAngle){
 // Check exact disk-sector geometry after circumscribed square candidates.
 return areaCandidates(actors,origin,range).filter(a=>coneOverlap(a,origin,direction,range,halfAngle))
   .sort((a,b)=>distanceSquared(origin,a)-distanceSquared(origin,b)||stableId(a,b));
}
// No cap on targets or cells. Objects are indexed into all cells touched by their
// axis-aligned disk bounding box; narrow-phase distance/geometry removes false positives.
export class SpatialGrid{
 constructor(actors=[],cellSize=.12){
  if(!(cellSize>0)||!Number.isFinite(cellSize))throw new RangeError('invalid grid size');
  this.cellSize=cellSize;this.rebuild(actors);
 }
 rebuild(actors){
  this.cells=null;this.centerCells=new Map();this.maxR=0;this.actors=actorList(actors).sort(stableId);this.byActor=new Map();this.radiusBy=new Map();
  for(const a of this.actors){
   validPoint(a);const r=radius(a),key=idOf(a);
   if(this.byActor.has(key))throw new Error('duplicate grid actor '+key);
   this.byActor.set(key,a);this.radiusBy.set(key,r);this.maxR=Math.max(this.maxR,r);
   const centerKey=Math.floor(a.x/this.cellSize)+','+Math.floor(a.y/this.cellSize);
   let bucket=this.centerCells.get(centerKey);if(!bucket)this.centerCells.set(centerKey,bucket=[]);bucket.push(a);
  }
  return this;
 }
 ensureBounds(){
  if(this.cells)return;this.cells=new Map();
  for(const a of this.actors){const r=radius(a);for(const c of this.cellKeys(a.x-r-EPS,a.y-r-EPS,a.x+r+EPS,a.y+r+EPS)){let v=this.cells.get(c);if(!v)this.cells.set(c,v=[]);v.push(a);}}
 }
 *cellKeys(minX,minY,maxX,maxY,queryExisting=false){
  if(![minX,minY,maxX,maxY].every(Number.isFinite)||minX>maxX||minY>maxY)throw new RangeError('invalid AABB');
  const f=v=>Math.floor(v/this.cellSize), x0=f(minX),x1=f(maxX),y0=f(minY),y1=f(maxY);
  // No arbitrary traversal cap: if query extends far outside battlefield because
  // legal reach is huge, iterate populated cells rather than nonexistent cells.
  if(queryExisting&&(x1-x0+1)*(y1-y0+1)>Math.max(16,(this.cells?.size??0)*4)&&this.cells){
    for(const k of this.cells.keys()){
      const [x,y]=k.split(',').map(Number);
      if(x>=x0&&x<=x1&&y>=y0&&y<=y1)yield k;
    }
  }else for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)yield x+','+y;
 }
 queryAABB(minX,minY,maxX,maxY){
  this.ensureBounds();const seen=new Map();
  for(const k of this.cellKeys(minX-EPS,minY-EPS,maxX+EPS,maxY+EPS,true))for(const a of this.cells.get(k)??[]){
   const r=radius(a);
   if(a.x+r>=minX-EPS&&a.x-r<=maxX+EPS&&a.y+r>=minY-EPS&&a.y-r<=maxY+EPS)seen.set(idOf(a),a);
  }
  return [...seen.values()].sort(stableId);
 }
 queryCircle(center,range){return queryArea(this,center,range);}
 // emit exact intersecting pairs (including tangent), stable pair IDs, no dupes.
 // Each actor is in one center bucket; query the maximum possible center reach
 // and test actual pair radii in narrow phase. Bounding-box cells above are retained
 // for area/line/cone queries. Rebuild after any actor position change.
 pairs(movable){
  const out=[],cell=this.cellSize,f=x=>Math.floor(x/cell);let candidateCount=0;
  for(const a of this.actors){
   const aid=idOf(a),ar=this.radiusBy.get(aid),reach=ar+this.maxR+EPS,local=[];
   const x0=f(a.x-reach),x1=f(a.x+reach),y0=f(a.y-reach),y1=f(a.y+reach);
   const consider=b=>{const bid=idOf(b);if(aid<bid&&(!movable||movable.has(aid)||movable.has(bid))){candidateCount++;if(sq(a.x-b.x)+sq(a.y-b.y)<=sq(ar+this.radiusBy.get(bid)+EPS))local.push(b);}};
   if((x1-x0+1)*(y1-y0+1)>Math.max(16,this.centerCells.size*4)){
    for(const [key,bucket] of this.centerCells){
     const [x,y]=key.split(',').map(Number);
     if(x>=x0&&x<=x1&&y>=y0&&y<=y1)for(const b of bucket)consider(b);
    }
   }else for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(const b of this.centerCells.get(x+','+y)??[])consider(b);
   for(const b of local.sort(stableId))out.push([a,b]);
  }
  this.lastPairCandidates=candidateCount;
  return out;
 }

}
export function brutePairs(actors,movable){
 const a=actorList(actors).sort(stableId),r=a.map(x=>radius(validPoint(x))),out=[];
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if((!movable||movable.has(idOf(a[i]))||movable.has(idOf(a[j])))&&sq(a[i].x-a[j].x)+sq(a[i].y-a[j].y)<=sq(r[i]+r[j]+EPS))out.push([a[i],a[j]]);
 return out;
}
// Candidate player exclusion for ordinary moves only; force effects are handled separately.
// Existing overlap caused by an accepted force is not instantly teleported out;
// future ordinary displacement never worsens its penetration.
export function clipOrdinaryToPlayer(start,end,actor,player){
 const circle={...point(player),r:contactRange(actor,player)};
 const before=distance(start,circle);
 if(before<circle.r-EPS){const radial=(start.x-circle.x)*(end.x-start.x)+(start.y-circle.y)*(end.y-start.y);return radial>=-EPS&&distance(end,circle)>=before-EPS?end:start;}
 const dx=end.x-start.x,dy=end.y-start.y;
 if(Math.hypot(dx,dy)<=EPS)return start;
 const sx=start.x-circle.x,sy=start.y-circle.y,radial=sx*dx+sy*dy;
 // At tangency, moving tangentially or away remains legal.
 if(before<=circle.r+EPS&&radial>=-EPS)return end;
 const hit=segmentCircle(start,end,circle);
 if(hit===null)return end;
 // A purely tangential pass does not enter the disk.
 const nearest=segmentPointDistance(start,end,circle);
 if(nearest>=circle.r-EPS&&distance(end,circle)>=circle.r-EPS)return end;
 return {x:start.x+dx*hit,y:start.y+dy*hit};
}
const live=a=>a.alive!==false&&a.hp!==0&&(a.hp===undefined||a.hp>0);
const ordinaryEnemy=a=>a.kind==='enemy'||a.kind==='boss';
function canMove(ctx,a,at){
 const st=a.state??{};
 if(!ordinaryEnemy(a)||!live(a)||st.canMove===false||!Number.isFinite(at))return false;
 if(typeof ctx.canMove==='function'&&!ctx.canMove(a,at))return false;
 // Integrator's canonical control fields; aliases permit probe/state compatibility.
 return !(Math.max(st.stunUntil??0,st.freezeUntil??0,st.rootUntil??0,st.hardUntil??0,st.moveLockUntil??0,st.stun??0,st.rooted??0)>at+EPS);
}
function moveFactor(ctx,a,at){
 if(typeof ctx.movementFactor==='function')return Math.max(0,Math.min(1,ctx.movementFactor(a,at)));
 const st=a.state??{},slots=st.slows instanceof Map?[...st.slows.values()]:(Array.isArray(st.slows)?st.slows:[]);
 let slow=0;
 for(const x of slots){
  if((x.until??x.expires??x.end??0)<=at+EPS)continue;
  const amount=x.strength??(x.factor!==undefined?1-x.factor:(x.percent!==undefined?x.percent/100:(x.amount??0)));
  if(Number.isFinite(amount))slow=Math.max(slow,amount);
 }
 if((st.slowUntil??0)>at+EPS)slow=Math.max(slow,st.slowStrength??0);
 return 1-Math.max(0,Math.min(1,slow));
}
const actorBy=(ctx,id)=>typeof ctx.actor==='function'?ctx.actor(id):ctx.actors instanceof Map?ctx.actors.get(id):actorList(ctx.actors).find(a=>a.id===id);
function targetFor(ctx,a,player){
 if(typeof ctx.moveTarget==='function'){
  const q=ctx.moveTarget(a);
  if(q&&live(q))return q;
 }
 // Explicitly assigned decoy by the authoritative skill/selection layer, not inferred.
 const st=a.state??{};
 if(a.kind==='enemy'){
  const q=actorBy(ctx,st.decoyTargetId??st.targetId);
  if(q&&q.kind==='decoy'&&q.team!==a.team&&live(q))return q;
 }
 return player;
}
const put=(a,q)=>{a.x=q.x;a.y=q.y;};
export function forcedMove(ctx,actor,dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy))throw new TypeError('invalid forced vector');
 const before=point(actor);
 if(!live(actor))return {accepted:false,reason:'dead',before,after:before,distance:0};
 if(actor.kind==='boss')return {accepted:false,reason:'immune',before,after:before,distance:0};
 if(actor.kind==='player')return {accepted:false,reason:'fixed-player',before,after:before,distance:0};
 if(!ordinaryEnemy(actor)&&actor.kind!=='decoy')return {accepted:false,reason:'not-movable',before,after:before,distance:0};
 const after=clampGround(actor,actor.x+dx,actor.y+dy);
 put(actor,after);(actor.state??={}).forcedAt=ctx.now;
 const moved=distance(before,after);
 return {accepted:true,reason:moved<=EPS?'boundary-or-zero':'moved',before,after,distance:moved};
}
export function moveActors(ctx,dt){
 if(!(dt>=0)||!Number.isFinite(dt))throw new RangeError('invalid movement interval');
 if(dt===0)return {moved:0,pairCorrections:0};
 const params={...DEFAULT_GEOMETRY,...ctx.params};
 if(!Number.isFinite(params.movementBase)||params.movementBase<0||!Number.isInteger(params.repulsionPasses)||params.repulsionPasses<0||!(params.repulsionSpeed>=0))throw new RangeError('invalid movement parameters');
 const actors=(typeof ctx.living==='function'?ctx.living():actorList(ctx.actors)).filter(live);
 const player=actors.find(a=>a.kind==='player');
 if(!player)return {moved:0,pairCorrections:0};
 const opponents=actors.filter(a=>ordinaryEnemy(a)&&a.team!==player.team).sort(stableId);
 const at=ctx.now, start=at-dt;
 // ctx.now is the end of this step; base control at departure. Scheduler should
 // split on known control transitions; partial expiration supported by duration
 // segmentation of the time step, independent of display observation.
 let moved=0;const normalBudget=new Map(),eligible=new Set();
 for(const a of opponents){
  const st=a.state??={};
  if(st.forcedAt!==undefined&&Math.abs(st.forcedAt-at)<=EPS)continue;
  if(!canMove(ctx,a,start))continue;
  const factor=moveFactor(ctx,a,start);
  if(!(factor>0))continue;
  const target=targetFor(ctx,a,player);
  if(st.moveTarget!==target.id){st.moveTarget=target.id;st.moveMode='approach';}
  const dist=distance(a,target),threshold=contactRange(a,target,params.basicGap),stop=contactRange(a,target,params.stopGap);
  const speed=params.movementBase*(params.speedMultiplier?.[a.sizeClass]??1)*factor*(a.moveMultiplier??1);
  if(!Number.isFinite(speed)||speed<0)throw new RangeError('invalid actor speed');
  eligible.add(a.id);normalBudget.set(a.id,params.repulsionSpeed*factor*dt);
  if(st.moveMode==='hold'&&dist<=threshold+EPS)continue;
  if(dist<=stop+EPS){st.moveMode='hold';continue;}
  const amount=Math.min(speed*dt,Math.max(0,dist-stop));const old=point(a);
  const q=clampGround(a,a.x+(target.x-a.x)*amount/dist,a.y+(target.y-a.y)*amount/dist);
  put(a,clipOrdinaryToPlayer(old,q,a,player));
  if(distance(a,old)>EPS)moved++;
  st.moveMode=distance(a,target)<=stop+EPS?'hold':'approach';
 }
 // Soft hostile/hostile local repulsion. No collision body for ordinary summons
 // or 35A decoy unless an explicit future approved authority adds obstacle behavior.
 // Bounded per-actor displacement is not a cap on neighbors and never drops hits.
 let pairCorrections=0;
 // Exact pairs involving two exhausted displacement budgets cannot contribute.
 // Take the same per-pass geometric candidate snapshot and preserve its stable
 // order; filter only those incapable of moving for the entire pass.
 const separate=(actor,weight,sign,over,dx,dy,w)=>{
    if(!(weight>0))return false;
    const old=point(actor),budget=Math.max(0,normalBudget.get(actor.id)??0);
    const n=Math.max(0,Math.min(budget,over*weight/w));if(n<=EPS)return false;
    const q=clampGround(actor,old.x+sign*dx*n,old.y+sign*dy*n);
    const next=clipOrdinaryToPlayer(old,q,actor,player);
    const diff=distance(old,next);put(actor,next);normalBudget.set(actor.id,Math.max(0,budget-diff));
    return diff>EPS;
 };
 for(let pass=0;pass<params.repulsionPasses&&eligible.size>0&&opponents.length>1;pass++){
  const budgeted=new Set([...eligible].filter(id=>normalBudget.get(id)>EPS));
  if(!budgeted.size)break;
  const movable=budgeted.size===opponents.length?undefined:budgeted;
  const mode=params.spatialMode??'grid';
  // Exact brute/grid pair enumerators have identical sorted pair order; low-N/high-density avoids bucket overhead.
  let pairs;if(mode==='brute'||opponents.length<64)pairs=brutePairs(opponents,movable);else{const grid=new SpatialGrid(opponents,params.gridCell);pairs=grid.centerCells.size<Math.max(4,opponents.length/5)?brutePairs(opponents,movable):grid.pairs(movable);}
  for(const [a,b] of pairs){
   const ar=radius(a),br=radius(b);
   const aw=normalBudget.get(a.id)>EPS?1/Math.max(EPS,sq(ar)):0;
   const bw=normalBudget.get(b.id)>EPS?1/Math.max(EPS,sq(br)):0;
   const w=aw+bw;if(!(w>0))continue;
   const dist=distance(a,b),over=ar+br-dist;if(over<=EPS)continue;
   const dx=dist>EPS?(b.x-a.x)/dist:1,dy=dist>EPS?(b.y-a.y)/dist:0;
   const first=separate(a,aw,-1,over,dx,dy,w);
   const second=separate(b,bw,1,over,dx,dy,w);
   if(first||second)pairCorrections++;
  }
 }
 return {moved,pairCorrections};
}
