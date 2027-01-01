import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeSphereScene,sphereViewport,sphereFootprint,boundSpherePose} from '../../src/panorama/sphere.mjs';
const catalogs=[
 ['assets/backgrounds/scene-index.json','scenes'],['assets/residences/residence-index.json','residences'],['assets/main-city/index.json','rows']
];
test('168 shared panorama descriptors maintain original center and legal camera, equal focal length on all six viewports',()=>{
 const entries=catalogs.flatMap(([file,key])=>JSON.parse(fs.readFileSync(new URL('../../'+file,import.meta.url)))[key].filter(r=>r.panorama));
 assert.equal(entries.length,168);
 for(const row of entries){
  const s=normalizeSphereScene({...row.panorama,id:row.id});
  for(const [w,h] of [[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]]){
   const v=sphereViewport(s,w,h);
   const [tx,ty]=[v.viewFov.horizontal,v.viewFov.vertical].map(a=>Math.tan(a*Math.PI/360));
   assert.ok(Math.abs(tx/ty-w/h)<1e-10,row.id);
   assert.ok(Math.max(v.viewFov.horizontal,v.viewFov.vertical)<=145+1e-10,row.id);
   assert.deepEqual(v.yawRange,s.yawRange);assert.deepEqual(v.pitchRange,s.pitchRange);
   assert.equal(v.centerYaw,s.centerYaw);assert.equal(v.centerPitch,s.centerPitch);
   assert.equal(sphereFootprint(v,{}).center.lon,sphereFootprint(s,{}).center.lon);
   assert.deepEqual(boundSpherePose(v,{yaw:300,pitch:100}),{yaw:90,pitch:60});
   assert.deepEqual(boundSpherePose(v,{yaw:-300,pitch:-10}),{yaw:-90,pitch:0});
   assert.ok(sphereFootprint(v,{yaw:90,pitch:60}).corners.every(p=>Number.isFinite(p.u)&&Number.isFinite(p.v)));
  }
 }
});
