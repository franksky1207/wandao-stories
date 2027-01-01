import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {Movement} from '../../src/main-city/movement.mjs';
import {validatePointRegistry,checkPointGeometry,goToExactPoint,loadAcademyPoints} from '../../src/academies/points.mjs';

const selected=process.env.ACADEMY;
const maps=selected?ACADEMY_MAPS.filter(m=>m.academy===selected):ACADEMY_MAPS;
const read=map=>JSON.parse(readFileSync(new URL('../../src/academies/points/'+map.academy+'.json',import.meta.url)));
assert.ok(maps.length,'ACADEMY must identify a registered academy');
test('fixed registry rejects malformed IDs, missing semantics, duplicate coordinates and invalid uses',()=>{
 const map=maps[0],data=read(map);
 for(const mutate of [
  r=>{r.mapId='academy-99'},r=>{r.points[0].id='not-permanent'},
  r=>{r.points[1].id=r.points[0].id},r=>{Object.assign(r.points[1],{x:r.points[0].x,y:r.points[0].y})},
  r=>{r.points[0].x=NaN},r=>{r.points[0].name=''},r=>{r.points[0].description=''},r=>{r.points[0].uses=['unknown']},
  r=>{r.points[0].occupancy='random-NPC'},r=>{r.points[0].reachability='snap-to-nearest'}
 ]){const r=structuredClone(data);mutate(r);assert.throws(()=>validatePointRegistry(r,map));}
 const checked=validatePointRegistry(data,map);
 assert.ok(Object.isFrozen(checked.points)&&Object.isFrozen(checked.points[0])&&Object.isFrozen(checked.points[0].uses));
 assert.ok(checked.points.every(p=>p.occupancy==='unoccupied'),'AB-01 may not allocate any NPC');
});
test('loader is on-demand, strict per map and propagates HTTP failures',async()=>{
 const map=maps[0];let n=0;
 const loaded=await loadAcademyPoints(map,{repoBase:new URL('https://example.invalid/test/'),fetchImpl:async url=>{
  n++;assert.equal(url.pathname,'/test/src/academies/points/'+map.academy+'.json');return {ok:true,json:async()=>read(map)}
 }});
 assert.equal(loaded.mapId,map.id);assert.equal(n,1);
 await assert.rejects(loadAcademyPoints(map,{fetchImpl:async()=>({ok:false,status:404})}),/404/);
});
test('exact movement rejects illegal coordinate without snapping',()=>{
 const m=new Movement(maps[0]);
 assert.equal(goToExactPoint(m,{mapId:maps[0].id,x:0,y:0}),false);
 assert.equal(m.path.length,0);assert.equal(goToExactPoint(m,{mapId:'academy-99',...m.pos}),false);
});

for(const map of maps)test(map.academy+' legal radius8 and actual arrival from academy exterior entrance (60Hz)',()=>{
 const registry=validatePointRegistry(read(map),map),m=new Movement(map,{radius:8}),entrance=map.doors.find(d=>d.kind==='exit');
 assert.ok(entrance&&m.isLegal(entrance.x,entrance.y),'exterior entrance must be legal');
 assert.deepEqual(checkPointGeometry(registry,map,m),[],'point overlap, doorway standing space, original coordinate');
 const npcPoints=registry.points.filter(p=>p.uses.includes('npc'));
 const npc=npcPoints.length;
 // Supplementary horizontal review: conservative foot-anchored 48×80 Q-version
 // body envelope. The eventual NPC art may have a different silhouette, so
 // this is a registry regression proxy, not the future avatar art authority.
 for(let i=0;i<npc;i++){
  const a=npcPoints[i];assert.ok(a.x>=24&&a.x<=map.width-24&&a.y>=80&&a.y<=map.height,a.id+' illustrative NPC frame clips map edge');
  for(let j=i+1;j<npc;j++){const b=npcPoints[j];assert.ok(Math.abs(a.x-b.x)>=48||Math.abs(a.y-b.y)>=80,a.id+' and '+b.id+' illustrative NPC body frames overlap');}
 }
 const timings=[];
 // Reuse engine grid per academy, reset only position for each test.
 for(const point of registry.points){
  m.cancel();m.pos={x:entrance.x,y:entrance.y};assert.ok(goToExactPoint(m,point),point.id+' exact path from entrance');
  let n=0;while(m.path.length&&n++<60*120){m.tick(1/60);assert.ok(m.isLegal(m.pos.x,m.pos.y),point.id+' route left walkable');}
  assert.ok(n<60*120,point.id+' route timeout');
  assert.ok(Math.hypot(m.pos.x-point.x,m.pos.y-point.y)<1e-6,point.id+' exact endpoint not reached');
  timings.push(n/60);
 }
 console.log(map.academy,'NPC',npc,'total',registry.points.length,'verified exact arrivals',timings.length,'max seconds',Math.max(...timings).toFixed(2));
});
