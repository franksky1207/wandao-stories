import test from 'node:test';
import assert from 'node:assert/strict';
import {
 RADIUS,radiusFor,radius,distance,inRange,circleOverlap,contactRange,clampGround,segmentCircle,segmentPointDistance,
 queryArea,queryCenters,queryLine,lineHits,queryCone,coneOverlap,SpatialGrid,brutePairs,
 clipOrdinaryToPlayer,forcedMove,moveActors
} from './geometry.mjs';
const eps=1e-9;
const close=(a,b,err=eps)=>assert.ok(Math.abs(a-b)<=err,`${a} != ${b}`);
const p=(x,y)=>({x,y});
const actor=(id,x,y,kind='enemy',sizeClass='small',team='enemy',r=RADIUS[sizeClass])=>({id,x,y,r,kind,sizeClass,team,alive:true,hp:100,state:{}});
const ids=a=>a.map(x=>x.id);
const pairs=a=>a.map(x=>x.map(y=>y.id));
function ctxOf(rows,params={}){return {now:0,params,actors:new Map(rows.map(a=>[a.id,a])),actor(id){return this.actors.get(id);}};}
function step(ctx,dt=.05){ctx.now+=dt;return moveActors(ctx,dt);}
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/2**32;};}
function fixture(n,seed,cluster=false){const r=rng(seed),rows=[];
 for(let i=0;i<n;i++){const k=['small','medium','large','boss'][i%4],x=cluster?.40+r()*.2:r(),y=cluster?.40+r()*.2:r();rows.push(actor('m'+String(i).padStart(4,'0'),x,y,k==='boss'?'boss':'enemy',k));}
 return rows;
}
test('A+M fixed radii and no body-size-derived skill range',()=>{
 assert.deepEqual(RADIUS,{player:.032,small:.021,medium:.03,large:.04,boss:.06});
 assert.equal(radiusFor('boss'),.06);assert.throws(()=>radiusFor('unknown'));assert.equal(radius({sizeClass:'small'}),.021);
 const player=actor('p',.5,.85,'player','player','player'),sm=actor('e',.5,.797);
 close(contactRange(player,sm,.012),.065);assert.ok(circleOverlap(player,sm));assert.ok(inRange(player,sm,.053));
 assert.equal(inRange(player,sm,.052),false);assert.throws(()=>inRange(player,sm,-1));
});
for(const k of ['small','medium','large','boss']){
 test('A+M exact contact and separate basic range '+k,()=>{
  const a=actor('a',.5,.85,'player','player','player'),r=RADIUS[k],b=actor('b',.5,.85-(.032+r),k==='boss'?'boss':'enemy',k);
  assert.ok(circleOverlap(a,b));b.y-=.001;assert.equal(circleOverlap(a,b),false);
  assert.ok(inRange(a,b,contactRange(a,b,.012)));b.y-=.012;assert.equal(inRange(a,b,contactRange(a,b,.012)),false);
  assert.deepEqual(clampGround(b,-.3,2),{x:r,y:1-r});
 });
}
test('2D equal radial distance on opposite sides is not local neighbor',()=>{
 const player=p(.5,.5),a=actor('a',.2,.5),b=actor('b',.8,.5);close(distance(player,a),distance(player,b));
 assert.equal(circleOverlap(a,b),false);assert.deepEqual(ids(queryArea([b],a,.10)),[]);
});
test('segment first contacts exact near/tangent/miss/endpoint/no length',()=>{
 const a=p(0,0),b=p(1,0),center={x:.5,y:0,r:.1};
 close(segmentCircle(a,b,center),.4);close(segmentCircle(a,b,{...center,y:.1}),.5);
 assert.equal(segmentCircle(a,b,{...center,y:.1001}),null);close(segmentCircle(a,b,{x:1.1,y:0,r:.1}),1);
 assert.equal(segmentCircle(a,b,{x:1.10001,y:0,r:.1}),null);assert.equal(segmentCircle(a,a,center),null);
 assert.equal(segmentCircle(a,a,{x:.01,y:0,r:.02}),0);assert.equal(segmentCircle(p(.55,0),b,center),0);
 close(segmentCircle(a,b,{...center,y:.15},.05),.5);
 close(segmentPointDistance(a,b,p(1.03,.04)),.05);
});
test('penetration ordering by first contact and stable ID; reversed path and no screen radial selection',()=>{
 const a=actor('a',.3,.5,'enemy','small','enemy',.02),b=actor('b',.55,.52,'enemy','large','enemy',.05),c=actor('c',.55,.52,'enemy','large','enemy',.05);
 const far=actor('far',.6,.65),d=p(.1,.5),e=p(.9,.5);const all=[far,c,b,a];
 assert.deepEqual(ids(queryLine(all,d,e,.002)),['a','b','c']);
 assert.deepEqual(ids(queryLine(all,e,d,.002)),['b','c','a']);
 assert.ok(lineHits(all,d,e,.002)[0].t<lineHits(all,d,e,.002)[1].t);
});
test('area tests radius adds exactly once; center-search distinct and not width of sprite',()=>{
 const a=actor('a',.5,.62,'boss','boss'),b=actor('b',.5,.7,'enemy','small'),center=p(.5,.5);
 assert.deepEqual(ids(queryArea([b,a],center,.07)),['a']);
 assert.deepEqual(ids(queryCenters([a,b],center,.07)),[]);
});
test('finite sector circle hits radial edge, arc, origin, behind miss and full disk',()=>{
 const o=p(.5,.5),v=p(1,0),range=.3,h=Math.PI/4;
 const a={x:.6,y:.6,r:.001},outside={x:.55,y:.67,r:.01},arc={x:.821,y:.5,r:.022},b={x:.49,y:.5,r:.011};
 assert.ok(coneOverlap(a,o,v,range,h));assert.equal(coneOverlap(outside,o,v,range,h),false);
 assert.ok(coneOverlap(arc,o,v,range,h));assert.ok(coneOverlap(b,o,v,range,h));
 const edge={x:.63,y:.66,r:.025};assert.ok(coneOverlap(edge,o,v,range,h));
 assert.equal(coneOverlap({x:.3,y:.5,r:.02},o,v,range,h),false);
 assert.ok(coneOverlap({x:.3,y:.5,r:.02},o,v,range,Math.PI));
 assert.ok(coneOverlap({x:.6,y:.51,r:.011},o,v,range,0));
 assert.throws(()=>coneOverlap(a,o,p(0,0),range,h));assert.deepEqual(ids(queryCone([{id:'x',...outside},{id:'a',...a}],o,v,range,h)),['a']);
});
test('large disk inserted into all cells; distant query and duplicate IDs guarded',()=>{
 const a=actor('a',.5,.5,'boss','boss'),b=actor('b',.53,.5,'boss','boss'),grid=new SpatialGrid([a,b],.005);
 assert.deepEqual(ids(grid.queryCircle(p(.55,.5),0)),['b','a']);
 assert.deepEqual(pairs(grid.pairs()),[['a','b']]);
 assert.deepEqual(ids(grid.queryAABB(-100,-100,100,100)),['a','b']);
 assert.throws(()=>new SpatialGrid([a,{...a}]));
});
for(const n of [12,64,128,256]) for(const clustered of [false,true]) for(const seed of [21,45,88]){
 test('exact grid/brute pair target equivalence '+n+'/'+clustered+'/'+seed,()=>{
  const a=fixture(n,seed,clustered), grid=new SpatialGrid(a);
  assert.deepEqual(pairs(grid.pairs()),pairs(brutePairs(a)));
  const o=p(.50,.50),d=p(.21,.63),z=p(.81,.47),dir=p(.8,.2);
  assert.deepEqual(ids(queryArea(grid,o,.23)),ids(queryArea(a,o,.23)));
  assert.deepEqual(ids(queryCenters(grid,o,.23)),ids(queryCenters(a,o,.23)));
  assert.deepEqual(ids(queryLine(grid,d,z,.012)),ids(queryLine(a,d,z,.012)));
  assert.deepEqual(ids(queryCone(grid,o,dir,.47,.48)),ids(queryCone(a,o,dir,.47,.48)));
 });
}
test('ordinary swept move cannot cross player; tangential and already forced overlap behave',()=>{
 const p0=actor('p',.5,.5,'player','player','player'),a=actor('e',.2,.5);
 const q=clipOrdinaryToPlayer(p(.2,.5),p(.8,.5),a,p0);close(q.x,.5-.053);close(q.y,.5);
 assert.deepEqual(clipOrdinaryToPlayer(p(.5,.447),p(.7,.447),a,p0),p(.7,.447));
 assert.deepEqual(clipOrdinaryToPlayer(p(.5,.47),p(.5,.46),a,p0),p(.5,.46));
 assert.deepEqual(clipOrdinaryToPlayer(p(.5,.47),p(.5,.49),a,p0),p(.5,.47));
 assert.deepEqual(clipOrdinaryToPlayer(p(.5,.47),p(.5,.6),a,p0),p(.5,.47));
});
for(const k of ['small','medium','large','boss']){
 test('enemy closes to legal stop gap, holds, follows displacement '+k,()=>{
  const player=actor('p',.5,.85,'player','player','player'),e=actor('e',.5,RADIUS[k],k==='boss'?'boss':'enemy',k),c=ctxOf([player,e]);
  const stop=contactRange(player,e,.005),basic=contactRange(player,e,.012);
  for(let i=0;i<240;i++)step(c);
  close(distance(player,e),stop);assert.ok(inRange(player,e,basic));const old={x:e.x,y:e.y};
  step(c);assert.deepEqual({x:e.x,y:e.y},old);
  if(k==='boss'){assert.equal(forcedMove(c,e,0,-.2).accepted,false);}else{
   assert.ok(forcedMove(c,e,0,-.2).accepted);assert.ok(!inRange(player,e,basic));const d0=distance(player,e);
   step(c);assert.ok(distance(player,e)<d0);
  }
  assert.deepEqual({x:player.x,y:player.y},{x:.5,y:.85});
 });
}
test('player and boss force immunity, boundary clipping not Q/damage, summon is not a body',()=>{
 const player=actor('p',.5,.85,'player','player','player'),boss=actor('b',.1,.1,'boss','boss'),e=actor('e',.3,.4),s=actor('s',.3,.4,'summon','small','player'),c=ctxOf([player,boss,e,s]);
 assert.equal(forcedMove(c,player,.3,.2).reason,'fixed-player');assert.equal(forcedMove(c,boss,.2,.1).reason,'immune');
 assert.equal(forcedMove(c,s,.5,.5).reason,'not-movable');const r=forcedMove(c,e,-.8,-.7);
 assert.ok(r.accepted);assert.deepEqual(r.after,{x:.021,y:.021});assert.equal(e.state.forcedAt,0);
});
test('forced endpoint held at same logical time, next physical step resumes ordinary movement',()=>{
 const p0=actor('p',.5,.85,'player','player','player'),e=actor('e',.5,.3),c=ctxOf([e,p0]);
 c.now=.05;forcedMove(c,e,.15,0);const old={x:e.x,y:e.y};moveActors(c,.05);assert.deepEqual({x:e.x,y:e.y},old);
 step(c);assert.ok(distance(e,p0)<distance(old,p0));
});
test('control, independent slow and rooted enemy no movement; state expiration',()=>{
 const p0=actor('p',.5,.85,'player','player','player'),e=actor('e',.5,.3),c=ctxOf([e,p0]);
 e.state.rootUntil=.1;step(c);close(e.y,.3);step(c);close(e.y,.3);step(c);close(e.y,.3+.138*.05);
 e.state.slows=[{until:1,percent:20},{until:1,percent:40}];const before=e.y;step(c);close(e.y-before,.138*.6*.05);
 e.state.freezeUntil=1;const stopped=e.y;step(c);close(e.y,stopped);
});
test('authorized decoy target ordinary enemy only; generic summons not auto selected',()=>{
 const p0=actor('p',.5,.85,'player','player','player'),e=actor('e',.4,.3),s=actor('s',.4,.31,'summon','small','player'),d=actor('d',.2,.3,'decoy','player','player'),b=actor('b',.7,.3,'boss','boss');
 const c=ctxOf([s,e,d,b,p0]);e.state.decoyTargetId='d';b.state.decoyTargetId='d';const old=e.x,oldBoss=b.y;step(c);
 assert.ok(e.x<old);assert.ok(b.y>oldBoss);assert.equal(s.x,.4);d.alive=false;const oldY=e.y;step(c);assert.ok(e.y>oldY);
});
for(const n of [12,64,128]){
 test('grid and brute movement exact deterministic equivalence; no cap '+n,()=>{
  const rows=[actor('p',.5,.85,'player','player','player'),...fixture(n,31,true)];
  const a=ctxOf(structuredClone(rows)),b=ctxOf(structuredClone(rows),{spatialMode:'brute'}),c=ctxOf(structuredClone(rows),{spatialMode:'auto'});
  // Fixture centers may spawn too close, but no resizing, deletion or teleport:
  for(let i=0;i<12;i++){step(a);step(b);step(c);}
  assert.deepEqual([...a.actors.values()],[...b.actors.values()]);assert.deepEqual([...c.actors.values()],[...b.actors.values()]);assert.equal(a.actors.size,n+1);
  assert.deepEqual({x:a.actor('p').x,y:a.actor('p').y},{x:.5,y:.85});
  for(const x of a.actors.values())assert.deepEqual(clampGround(x),{x:x.x,y:x.y});
 });
}
test('normal motion and soft repulsion respect total per-step cap; dense source identities intact',()=>{
 const p0=actor('p',.5,.85,'player','player','player'),rows=fixture(64,33,true).map(a=>({...a,x:.5,y:.5}));
 const c=ctxOf([p0,...rows],{movementBase:0,repulsionSpeed:.06,repulsionPasses:2});
 const start=rows.map(a=>({x:a.x,y:a.y}));step(c,.05);
 for(let i=0;i<rows.length;i++)assert.ok(distance(start[i],rows[i])<=.003+eps);
 assert.equal(c.actors.size,65);assert.ok(brutePairs(rows).length>0,'residual overlap is permitted, not an enemy cap');
});
