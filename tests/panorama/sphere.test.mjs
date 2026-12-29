import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSphereScene,boundSpherePose,moveSpherePose,sphereRay,sphereSample,sphereFootprint,originalPatchUV} from '../../src/panorama/sphere.mjs';
const scene=normalizeSphereScene({id:'bg-01-01',projection:'equirectangular',width:2048,height:1024,coverage:{yaw:[-180,180],pitch:[-90,90]},centerYaw:0,centerPitch:0,viewFov:{horizontal:60,vertical:60},yawRange:[-90,90],pitchRange:[0,60]});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('true camera center at required ±90° yaw, +60° pitch',()=>{
 for(const yaw of [-90,0,90])for(const pitch of [0,60]){const p=sphereSample(scene,{yaw,pitch});near(p.lon,yaw);near(p.lat,pitch);near(p.u,(yaw+180)/360);near(p.v,(90-pitch)/180)}
 assert.deepEqual(boundSpherePose(scene,{yaw:150,pitch:90}),{yaw:90,pitch:60});assert.deepEqual(boundSpherePose(scene,{yaw:-150,pitch:-30}),{yaw:-90,pitch:0});
});
test('whole rendered view stays inside full spherical asset; north pole is included',()=>{
 for(let yaw=-90;yaw<=90;yaw+=10)for(let pitch=0;pitch<=60;pitch+=5)for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
  const s=sphereSample(scene,{yaw,pitch},i/4-1,j/4-1);assert.ok(s.u>=0&&s.u<=1&&s.v>=0&&s.v<=1);near(Math.hypot(...s.world),1);
 }
 const f=sphereFootprint(scene,{yaw:90,pitch:60});near(f.top.lat,90);near(f.corners[1].lon,180);
});
test('original high resolution view is exact inverse projection at neutral',()=>{
 for(let y=-1;y<=1;y+=.25)for(let x=-1;x<=1;x+=.25){const p=originalPatchUV(scene,sphereRay(scene,{yaw:0,pitch:0},x,y));near(p.u,(x+1)/2);near(p.v,(y+1)/2)}
 assert.equal(originalPatchUV(scene,sphereRay(scene,{yaw:90,pitch:0})),null);
 assert.equal(originalPatchUV(scene,sphereRay(scene,{yaw:0,pitch:60})),null);
});
test('drag changes real angle, repeated drags hit exact limits',()=>{
 let p={yaw:0,pitch:0};for(let i=0;i<3;i++)p=moveSpherePose(scene,p,-250,200,390,390);assert.deepEqual(p,{yaw:90,pitch:60});
 for(let i=0;i<5;i++)p=moveSpherePose(scene,p,250,-200,390,390);assert.deepEqual(p,{yaw:-90,pitch:0});
});
test('partial coverage or fake range rejected, cannot be presented as full sphere',()=>{
 assert.throws(()=>normalizeSphereScene({...scene,coverage:{yaw:[-120,120],pitch:[-90,90]}}),/完整360/);
 assert.throws(()=>normalizeSphereScene({...scene,yawRange:[-30,30]}),/契約不符/);
 assert.throws(()=>normalizeSphereScene({...scene,projection:'rectilinear'}),/球面素材/);
});
test('wider registered view crosses the pole without reducing yaw or pitch',()=>{
 const wider=normalizeSphereScene({...scene,viewFov:{horizontal:100,vertical:100}});
 for(const yaw of [-90,90])for(const u of [-1,0,1])for(const v of [-1,0,1]){const p=sphereSample(wider,{yaw,pitch:60},u,v);assert.ok(p.u>=0&&p.u<=1&&p.v>=0&&p.v<=1);near(Math.hypot(...p.world),1)}
 near(sphereSample(wider,{yaw:90,pitch:60}).lon,90);near(sphereSample(wider,{yaw:90,pitch:60}).lat,60);
});
test('art orientation offsets affect texture lookup, never the authoritative world viewing direction',()=>{
 const registered=normalizeSphereScene({...scene,centerYaw:-2,centerPitch:2,viewFov:{horizontal:96,vertical:96}});
 const p=sphereSample(registered,{yaw:90,pitch:60});near(p.worldLon,90);near(p.worldLat,60);assert.notEqual(p.lon,p.worldLon);
 const c=sphereSample(registered,{yaw:0,pitch:0});near(c.lon,-2);near(c.lat,2);
});
