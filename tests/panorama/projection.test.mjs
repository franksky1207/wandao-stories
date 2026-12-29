import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeScene,boundPose,movePose,planProjection} from '../../src/panorama/projection.mjs';
const scene=normalizeScene({id:'test',width:2508,height:1881,center:{x:627,y:313,w:1254,h:1254},horizontalFov:140,verticalFov:90,yawRange:[-60,60],pitchRange:[-30,30]});
test('neutral crop is exact, original is separate',()=>{for(const mode of ['rectilinear','cylindrical'])assert.deepEqual(planProjection(scene,{yaw:0,pitch:0},mode,390),[{sx:627,sy:313,sw:1254,sh:1254,dx:0,dy:0,dw:390,dh:390}])});
test('drag direction and physical boundaries',()=>{assert.ok(movePose(scene,{yaw:0,pitch:0},100,50,390).yaw<0);assert.ok(movePose(scene,{yaw:0,pitch:0},100,50,390).pitch>0);assert.deepEqual(boundPose(scene,{yaw:999,pitch:-999}),{yaw:scene.yawRange[1],pitch:scene.pitchRange[0]})});
test('cylindrical is nonlinear, samples bounded at all corners',()=>{for(const yaw of scene.yawRange)for(const pitch of scene.pitchRange){let rows=planProjection(scene,{yaw,pitch},'cylindrical',800);assert.ok(rows.length>1);assert.notEqual(rows[0].sw,rows[Math.floor(rows.length/2)].sw);for(const r of rows){assert.ok(r.sx>=0&&r.sx+r.sw<=scene.width+1e-7);assert.ok(r.sy>=0&&r.sy+r.sh<=scene.height+1e-7);assert.ok(r.sw>0&&r.sh>0)}assert.ok(Math.abs(rows.reduce((s,r)=>s+r.dw,0)-800)<1e-7)}});
test('invalid crop is not silently accepted',()=>assert.throws(()=>normalizeScene({width:10,height:10,center:{x:9,y:0,w:4,h:4}}),/超出/));
import {perspectiveSample,perspectiveSafe,boundPerspectivePose,perspectiveMesh,perspectiveRanges} from '../../src/panorama/projection.mjs';
test('fixed-origin ray rotates about same view point and exact neutral center',()=>{
 const neutral=perspectiveSample(scene,{yaw:0,pitch:0},-1,-1);
 assert.ok(Math.abs(neutral.x-scene.center.x)<1e-8);assert.ok(Math.abs(neutral.y-scene.center.y)<1e-8);
 const p=perspectiveSample(scene,{yaw:10,pitch:8},0,0);assert.ok(p.x>scene.width/2);assert.ok(p.y<scene.height/2);
 assert.equal(perspectiveSafe(scene,{yaw:180,pitch:0}),false);
});
test('perspective rotated corners clipped safely to same plane',()=>{
 const safe=boundPerspectivePose(scene,{yaw:999,pitch:999});assert.ok(perspectiveSafe(scene,safe));
 const mesh=perspectiveMesh(scene,safe,390);assert.equal(mesh.triangles.length,288);
 for(const t of mesh.triangles)for(const p of t)assert.ok(p.sx>=0&&p.sx<=scene.width&&p.sy>=0&&p.sy<=scene.height);
 const ranges=perspectiveRanges(scene);assert.ok(ranges.yawRange[1]<=scene.yawRange[1]);assert.ok(ranges.pitchRange[1]<=scene.pitchRange[1]);
});
