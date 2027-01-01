import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {MAPS} from '../../src/main-city/maps.mjs';import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {Movement} from '../../src/main-city/movement.mjs';import {MAP_VISUAL_DATA} from '../../src/main-city/visual-map-data.mjs';
import {createFormalVisualController,depthAt,relevantLayer} from '../../src/main-city/visual-world.mjs';
const maps=new Map([...MAPS,...ACADEMY_MAPS].map(x=>[x.id,x]));
const read=p=>JSON.parse(fs.readFileSync(new URL('../../research/academies/'+p,import.meta.url)));
test('all 150 reviewed candidates explicitly disposed, all high-priority occlusions adopted',()=>{
 const survey=read('visual-render-survey.json').maps.flatMap(m=>m.items),rows=read('visual-render-disposition.json').items;
 assert.equal(rows.length,150);assert.equal(new Set(rows.map(r=>r.id)).size,150);assert.deepEqual(new Set(rows.map(r=>r.id)),new Set(survey.map(r=>r.id)));
 for(const r of rows){assert(r.reason.length>10);assert(['adopted','deferred'].includes(r.decision));if(r.priority==='A')assert.equal(r.decision,'adopted');}
 assert.equal(Object.keys(MAP_VISUAL_DATA).length,41);
});
test('adopted candidates have legal exact footpoints, bounded masks, independent selection, and no map mutation',()=>{
 let cases=0;for(const [id,e] of Object.entries(MAP_VISUAL_DATA)){
  const m=maps.get(id),mv=new Movement(m,{radius:8}),before=JSON.stringify(m);
  for(const c of e.cases){cases++;assert(mv.isLegal(c.front.x,c.front.y),c.id+' front');assert(mv.isLegal(c.back.x,c.back.y),c.id+' back');}
  for(const l of e.layers){
   assert(l.polygon.length>=3);assert(l.polygon.every(([x,y])=>x>=0&&x<=m.width&&y>=0&&y<=m.height));assert(Number.isFinite(depthAt(l,l.bounds[0])));
  }
  for(const f of e.effects){assert(f.polygons.every(p=>p.every(([x,y])=>x>=0&&x<=m.width&&y>=0&&y<=m.height)));}
  assert.equal(JSON.stringify(m),before);
 }
 assert.equal(cases,125);
 const c=createFormalVisualController({selection:()=> 'B-13-01'});assert(c.layers('academy-13').length>0);assert.equal(c.layers('academy-17').length,0);
});
test('ground-depth and camera culling exclude front/remote actors',()=>{
 const l=MAP_VISUAL_DATA['academy-13'].layers.find(x=>x.candidateId==='B-13-01');
 const camera={x:100,y:1300,width:700,height:600};
 assert(relevantLayer(l,{x:352,y:1555},camera));assert(!relevantLayer(l,{x:325,y:1722},camera));assert(!relevantLayer(l,{x:352,y:1555},{x:1000,y:0,width:100,height:100}));
});
