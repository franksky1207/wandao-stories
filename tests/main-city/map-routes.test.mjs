import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../../src/main-city/maps.mjs';
import {Movement} from '../../src/main-city/movement.mjs';
for(const hz of [30,60])for(const map of MAPS.filter(m=>m.id==='radial'))test(`${map.id}@${hz}Hz: central spawn and all door pairs continuously reachable`,()=>{
 const entered=[],m=new Movement(map,{speed:135,onEnter:d=>entered.push(d.id)}),origins=[{id:'START',...map.start},...map.doors];
 assert.ok(m.isLegal(map.start.x,map.start.y));let count=0;
 const movementSeconds=[];
 for(const source of origins){
  assert.ok(m.isLegal(source.x,source.y),source.id);
  for(const d of map.doors.filter(d=>d.id!==source.id)){
   m.cancel();m.pos={x:source.x,y:source.y};entered.length=0;
   assert.equal(m.goDoor(d.id),true,`${source.id} → ${d.id}`);
   let n=0;
   while((m.path.length||m.intent)&&n++<hz*60){
     const prior={...m.pos};m.tick(1/hz);
     assert.ok(m.isLegal(m.pos.x,m.pos.y),`${source.id} → ${d.id}: illegal at ${JSON.stringify(m.pos)}`);
     assert.ok(Math.hypot(m.pos.x-prior.x,m.pos.y-prior.y)<=135/hz+.001,'fixed speed');
   }
   assert.ok(n<hz*60,`${source.id} → ${d.id} never finished`);
   assert.deepEqual(entered,[d.id]);assert.ok(Math.hypot(d.x-m.pos.x,d.y-m.pos.y)<1);
   count++;movementSeconds.push(n/hz);
  }
 }
 assert.equal(count,map.doors.length**2);
 console.log(map.id,hz,count,'routes, seconds min/mean/max:',Math.min(...movementSeconds).toFixed(2),(movementSeconds.reduce((s,x)=>s+x,0)/count).toFixed(2),Math.max(...movementSeconds).toFixed(2));
});
