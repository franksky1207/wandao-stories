import test from 'node:test';import assert from 'node:assert/strict';
import {STEP,LANE_FIXTURES,BRICK_FIXTURES,BREAKER,createLaneState,laneChoose,laneStep,createBrickState,brickTarget,brickServe,brickStep,circleRectTOI,createFixedClock} from '../../src/interaction/challenge/batch1-realtime.mjs';
import {laneWitness,brickWitness,replayBrick,LANE_WITNESSES} from '../../tools/interaction/realtime-witness.mjs';
const run=(f,n)=>{for(let i=0;i<n;i++)f();};

test('C08-1 六拍鄰線：離線正式來源見證，碰撞與拍序去重',()=>{
 const w=laneWitness('C08-1');assert.equal(w.outcome,'success');assert.equal(w.tick,1440);assert.equal(w.resolved.length,6);
 assert.deepEqual(w.resolved.map(e=>e.chosen),LANE_WITNESSES['C08-1']);
 assert.equal(new Set(w.resolved.map(e=>e.tick)).size,6);
});
test('C08-1 invalid jump does not consume first legal input; duplicates rejected',()=>{
 const s=createLaneState(LANE_FIXTURES['C08-1']);assert.equal(laneChoose(s,0),true);assert.equal(laneChoose(s,2),false);
 run(()=>laneStep(s),240);assert.equal(s.to,0);assert.equal(s.beat,1);assert.equal(laneChoose(s,2),false);assert.equal(s.accepted,false);
 assert.equal(laneChoose(s,1),true);
});
test('C08-1 late transition crosses occupied corridor, cannot teleport through danger',()=>{
 const s=createLaneState(LANE_FIXTURES['C08-1']);run(()=>laneStep(s),240);
 run(()=>laneStep(s),239);assert.equal(laneChoose(s,0),true);laneStep(s);
 assert.equal(s.outcome,'failure');assert.ok(s.x>0.8);assert.equal(s.collision,1);
});
test('C08 miss/no input stays in place and cannot escape blocked beat',()=>{
 const s=createLaneState(LANE_FIXTURES['C08-1']);run(()=>laneStep(s),480);
 assert.equal(s.outcome,'failure');assert.equal(s.collision,1);assert.equal(s.resolved[1].input,false);
 const n=s.resolved.length;run(()=>laneStep(s),100);assert.equal(s.resolved.length,n);
});
test('C08-2 original seven beats with true two-token quotas and direct jumping',()=>{
 const w=laneWitness('C08-2');assert.equal(w.outcome,'success');assert.equal(w.tick,1680);
 assert.deepEqual(w.counts,{'◇':4,'△':3});
 const safeNoQuota=laneWitness('C08-2',[1,1,2,2,1,1,2]);assert.equal(safeNoQuota.outcome,'failure');
 assert.ok(safeNoQuota.resolved.every(e=>e.collision===null));assert.equal(safeNoQuota.counts['△'],1);
});
test('C17 geometry: exact face, circular corner, no expanded-square false hit',()=>{
 const b={x:10,y:10,w:10,h:10};
 let h=circleRectTOI(15,0,0,100,2,b,.2);assert.ok(Math.abs(h.t-.08)<1e-10);assert.deepEqual([h.nx,h.ny],[0,-1]);
 h=circleRectTOI(0,0,100,100,2,b,.2);assert.ok(Math.abs(h.t-(10-Math.SQRT2)/100)<1e-10);assert.ok(Math.abs(h.nx+Math.SQRT1_2)<1e-8);
 assert.equal(circleRectTOI(0,8.1,100,0,2,b,.08),null);
});
test('C17 paddle center and edges produce different real velocity, bounded movement',()=>{
 const a=createBrickState(BRICK_FIXTURES['C17-1']);brickTarget(a,422);brickStep(a);assert.ok(a.paddle-a.ball.x===0);assert.ok(a.paddle-240<=BREAKER.paddleSpeed*STEP+1e-8);
 const hits=[];
 for(const offset of [-45,0,45]){
  const s=createBrickState(BRICK_FIXTURES['C17-1']);s.waiting=false;s.ball={x:240,y:BREAKER.paddleY-BREAKER.r-1,vx:0,vy:BREAKER.speed};
  s.paddle=240-offset;s.target=s.paddle;brickStep(s);assert.ok(s.ball.vy<0);hits.push(s.ball.vx);
 }
 assert.ok(hits[0]<-150&&Math.abs(hits[1])<30&&hits[2]>150);
});
test('C17 two simultaneous brick contacts both remove exactly once; order independent',()=>{
 const conf={balls:3,bricks:[{id:1,x:110,y:80,w:30,h:24},{id:2,x:144,y:80,w:30,h:24},{id:3,x:310,y:80,w:50,h:24}]};
 function runCase(config){const s=createBrickState(config);s.waiting=false;s.ball={x:142,y:112,vx:0,vy:-BREAKER.speed};run(()=>brickStep(s),8);assert.equal(s.bricks.filter(b=>b.alive).length,1);assert.deepEqual(s.events.filter(e=>e.type==='brick').map(e=>e.id),[1,2]);assert.ok(s.ball.vy>0);return s.ball;}
 const a=runCase(conf),b=runCase({...conf,bricks:[...conf.bricks].reverse()});assert.deepEqual(a,b);
});
test('C17 finite balls: real miss and no fictitious clear',()=>{
 const s=createBrickState(BRICK_FIXTURES['C17-1']);
 for(let i=0;i<4;i++){s.waiting=false;s.ball={x:15,y:BREAKER.height+BREAKER.r-1,vx:0,vy:BREAKER.speed};brickStep(s);}
 assert.equal(s.ballsLeft,0);assert.equal(s.outcome,'failure');assert.ok(s.bricks.every(b=>b.alive));
});
const witnesses=Object.keys(BRICK_FIXTURES).map(brickWitness);
test('C17 both legal witnesses clear all under real physics and replay exactly',()=>{
 for(const w of witnesses){
  assert.equal(w.outcome,'success');assert.equal(w.remaining,0);assert.ok(w.ballsLeft>0);assert.ok(w.backfaceHits>0);
  let s=replayBrick(w);assert.equal(s.outcome,'success');assert.equal(s.tick,w.ticks);
  assert.equal(s.bricks.filter(b=>b.alive).length,0);
 }
 const [a,b]=witnesses;
 assert.ok(a.events.filter(e=>e.type==='brick'&&e.tick<a.events.find(e=>e.type==='paddle').tick).length>=2);
 const bricks=b.events.filter(e=>e.type==='brick');assert.ok(bricks.some(e=>e.zone==='left')&&bricks.some(e=>e.zone==='right'));
 assert.ok(b.choices.some(c=>c.hittableCenters>=5));
});
test('120Hz fixed time yields identical states at 30, 60 and 144fps; pause freezes time',()=>{
 function witnessFrames(fps){const s=createLaneState(LANE_FIXTURES['C08-1']);let tick=0;
 const clock=createFixedClock(()=>{if(s.tick%240===60&&!s.outcome)laneChoose(s,LANE_WITNESSES['C08-1'][Math.floor(s.tick/240)]);laneStep(s);tick++;});clock.start(0);
 for(let i=1;i<=fps*12;i++)clock.advance(i*1000/fps);
 assert.equal(tick,1440);assert.equal(s.outcome,'success');return s.resolved;}
 assert.deepEqual(witnessFrames(30),witnessFrames(60));assert.deepEqual(witnessFrames(144),witnessFrames(60));
 let n=0;const c=createFixedClock(()=>n++);c.start(0);c.advance(1000);c.pause();c.advance(9000);assert.equal(n,120);c.start(9000);c.advance(10000);assert.equal(n,240);
});
test('C17 replay at multiple display refresh rates is identical to source witness',()=>{
 for(const fps of [30,60,144])for(const w of witnesses){
  const s=createBrickState(BRICK_FIXTURES[w.version]);let i=0;
  const step=()=>{while(i<w.commands.length&&w.commands[i].tick===s.tick){const c=w.commands[i++];if(c.type==='target')brickTarget(s,c.x);else brickServe(s);}brickStep(s);};
  const clock=createFixedClock(step);clock.start(0);
  for(let f=1;f<fps*(w.ticks*STEP+1)&&!s.outcome;f++)clock.advance(f*1000/fps);
  assert.equal(s.outcome,'success');assert.equal(s.tick,w.ticks);
 }
});
