import test from 'node:test';
import assert from 'node:assert/strict';
import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {Movement} from '../../src/main-city/movement.mjs';
import {MAP_VISUAL_CASES,VISUAL_LAYERS,verifyVisualCases} from '../../src/main-city/visual-map-prototype.mjs';
test('all visual-only sample actors and poses use exact existing legal coordinates',()=>{
 const rows=verifyVisualCases();assert.equal(rows.length,4);assert.equal(rows.reduce((n,r)=>n+r.locations,0),13);assert(rows.every(r=>r.valid));
 for(const c of MAP_VISUAL_CASES){
  const m=ACADEMY_MAPS.find(m=>m.id===c.mapId);const move=new Movement(m);
  const before=JSON.stringify(m);
  assert(move.restore(c.front));
  assert(move.goTo(c.back.x,c.back.y),c.id+' must have a route');
  assert.deepEqual(move.path.at(-1),{x:c.back.x,y:c.back.y});
  for(let i=0;i<3600&&move.path.length;i++)move.tick(1/60);
  assert.equal(Math.hypot(move.pos.x-c.back.x,move.pos.y-c.back.y)<.01,true,c.id+' exact endpoint');
  assert.equal(JSON.stringify(m),before,'visual test must not mutate geometry');
 }
});
test('foreground masks are bounded original world polygons with stable ground depth',()=>{
 assert.deepEqual(Object.keys(VISUAL_LAYERS),['academy-13','academy-17']);
 for(const layers of Object.values(VISUAL_LAYERS))for(const l of layers){
  assert(l.polygon.length>=3);assert(l.polygon.every(([x,y])=>x>=0&&x<=2048&&y>=0&&y<=2048));
  assert(l.bounds[0]<l.bounds[2]&&l.bounds[1]<l.bounds[3]);assert(Number.isFinite(l.depth));
 }
});
