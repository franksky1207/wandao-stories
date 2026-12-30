import test from 'node:test';
import assert from 'node:assert/strict';
import {Movement} from '../../src/main-city/movement.mjs';
const rect=(l,t,r,b)=>[{x:l,y:t},{x:r,y:t},{x:r,y:b},{x:l,y:b}];
const map={width:500,height:400,start:{x:70,y:70},walkable:[rect(10,10,490,390)],obstacles:[rect(200,40,240,320)],doors:[{id:'activity',label:'總廳',x:420,y:70},{id:'residence',label:'住宅',x:70,y:140}]};
const run=(m,seconds,dt=1/60)=>{for(let i=0;i<Math.round(seconds/dt);i++)m.tick(dt)};
const approx=(a,b,e=.005)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('continuous motion and normalized speed independent of pointer radius',()=>{
 const a=new Movement(map),b=new Movement(map);
 a.setManual(3,4);b.setManual(300,400);run(a,.5);run(b,.5);
 approx(a.pos.x,70+40.5);approx(a.pos.y,70+54);approx(a.pos.x,b.pos.x);approx(a.pos.y,b.pos.y);
 assert.equal(a.direction,'down');assert.equal(a.moving,true);
 a.stopManual();const p=a.snapshot();run(a,1);assert.deepEqual(a.snapshot(),p);assert.equal(a.moving,false);
});
test('swept disc cannot tunnel through obstacle and can slide on wall',()=>{
 const m=new Movement(map,{speed:400});m.setManual(1,0);run(m,1);
 assert.ok(m.pos.x<=192.001);assert.ok(m.isLegal(m.pos.x,m.pos.y));
 const y=m.pos.y;m.setManual(1,1);run(m,.2);
 assert.ok(m.pos.y>y+30);assert.ok(m.pos.x<=192.001);assert.ok(m.isLegal(m.pos.x,m.pos.y));
});
test('polygon-aware route detours and enters only once',()=>{
 const entries=[],m=new Movement(map,{onEnter:d=>entries.push(d.id)});
 assert.equal(m.goDoor('activity'),true);assert.ok(m.path.length>1);
 let count=0;while(m.path.length&&count++<1800){m.tick(1/60);assert.ok(m.isLegal(m.pos.x,m.pos.y));}
 assert.ok(count<1800);approx(m.pos.x,420);approx(m.pos.y,70);run(m,2);assert.deepEqual(entries,['activity']);
});
test('manual takeover, ordinary clicks, and replacement cancel auto entry',()=>{
 const entries=[],m=new Movement(map,{onEnter:d=>entries.push(d.id)});
 m.goDoor('activity');run(m,.2);m.setManual(0,1);run(m,.3);m.stopManual();run(m,8);
 assert.deepEqual(entries,[]);assert.equal(m.intent,null);assert.equal(m.path.length,0);
 m.goDoor('activity');m.goTo(70,140);run(m,8);assert.deepEqual(entries,[]);
 assert.equal(m.nearDoor().id,'residence');assert.equal(m.enterNear(),true);assert.deepEqual(entries,['residence']);
});
test('pointer release stops immediately; no hidden long catch-up',()=>{
 const m=new Movement(map);m.setManual(1,0);m.tick(4);approx(m.pos.x,83.5);
 m.stopManual();const p=m.snapshot();m.tick(10);assert.deepEqual(m.snapshot(),p);
});
test('same active elapsed time at 30Hz and 120Hz',()=>{
 const a=new Movement(map),b=new Movement(map);a.setManual(1,1);b.setManual(1,1);run(a,1,1/30);run(b,1,1/120);
 approx(a.pos.x,b.pos.x);approx(a.pos.y,b.pos.y);
});
test('invalid save returns same map safe start; legal save restores facing',()=>{
 const m=new Movement(map);assert.equal(m.restore({x:210,y:70,direction:'left'}),false);assert.deepEqual(m.pos,map.start);
 assert.equal(m.restore({x:80,y:90,direction:'left'}),true);assert.deepEqual(m.snapshot(),{x:80,y:90,direction:'left'});
 assert.equal(m.restore({x:NaN,y:2,direction:'up'}),false);assert.deepEqual(m.pos,map.start);
});
test('unreachable disconnected island cannot silently teleport',()=>{
 const m=new Movement({...map,walkable:[rect(10,10,150,150),rect(300,20,450,180)],obstacles:[]});
 assert.equal(m.goDoor('activity'),false);run(m,10);assert.deepEqual(m.pos,map.start);
});
test('overlapping walkable polygon corridor permits crossing union seam',()=>{
 const m=new Movement({...map,walkable:[rect(10,10,200,150),rect(190,10,490,150)],obstacles:[]});
 assert.ok(m.isLegal(195,80));assert.ok(m.goDoor('activity'));run(m,4);approx(m.pos.x,420);
});

test('academy speed applies to both manual and route movement; city speed restored on switch',()=>{
 const academy={...map,kind:'academy'},m=new Movement(academy);
 assert.equal(m.speed,180);
 for(const hz of [30,60]){
  m.restore(academy.start);m.setManual(1,0);run(m,.5,1/hz);
  approx(m.pos.x,160);approx(m.pos.y,70);
  // Continue against the thin obstacle, then slide down its edge.
  run(m,1,1/hz);assert.ok(m.pos.x<=192.001);assert.ok(m.isLegal(m.pos.x,m.pos.y));
  m.setManual(1,1);for(let i=0;i<hz;i++){m.tick(1/hz);assert.ok(m.isLegal(m.pos.x,m.pos.y))}
  assert.ok(m.pos.y>70);assert.ok(m.pos.x<=192.001);
  m.restore(academy.start);assert.ok(m.goDoor('residence'));m.tick(1/hz);
  approx(m.pos.y,70+180/hz);assert.ok(m.isLegal(m.pos.x,m.pos.y));
 }
 m.setMap(map);assert.equal(m.speed,135);m.setManual(1,0);run(m,.5);approx(m.pos.x,137.5);
 m.setMap(academy);assert.equal(m.speed,180);assert.equal(m.manual,null);assert.equal(m.path.length,0);
});
