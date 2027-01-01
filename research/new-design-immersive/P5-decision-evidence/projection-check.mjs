import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]??process.cwd());
const {normalizeSphereScene,sphereSample,originalPatchUV,sphereRay}=await import(pathToFileURL(resolve(root,'src/panorama/sphere.mjs')).href);
const scenes=[['assets/backgrounds/scene-index.json','scenes'],['assets/residences/residence-index.json','residences'],['assets/main-city/index.json','rows']].flatMap(([p,k])=>{
 const x=spawnSync('git',['show','HEAD:'+p],{cwd:root,encoding:'utf8',maxBuffer:20*1024*1024});
 assert.equal(x.status,0,x.stderr);
 return JSON.parse(x.stdout)[k].filter(r=>r.panorama).map(r=>normalizeSphereScene({id:r.id,...r.panorama}));
});
const views=[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]];
const rad=Math.PI/180,deg=1/rad; let checks=0, maxFocalError=0,maxUnitErr=0;
for(const raw of scenes)for(const [w,h] of views){
 const a=w/h,t=Math.tan(raw.viewFov.horizontal*rad/2);
 const ext=[t*Math.max(a,1),t*Math.max(1/a,1)];
 const f={horizontal:2*Math.atan(ext[0])*deg,vertical:2*Math.atan(ext[1])*deg};
 const opts={...raw,viewFov:f}; // independent research only: normalize retains original registered square FOV
 maxFocalError=Math.max(maxFocalError,Math.abs(w/(2*ext[0])-h/(2*ext[1])));
 assert.ok(Math.abs(w/(2*ext[0])-h/(2*ext[1]))<1e-10);
 for(const yaw of [-90,0,90])for(const pitch of [0,60])for(const u of [-1,-.5,0,.5,1])for(const v of [-1,-.5,0,.5,1]){
  const p=sphereSample(opts,{yaw,pitch},u,v);
  assert.ok(p.u>=0&&p.u<=1&&p.v>=0&&p.v<=1);
  maxUnitErr=Math.max(maxUnitErr,Math.abs(Math.hypot(...p.world)-1));
  if(u===0&&v===0){assert.ok(Math.abs(p.worldLat-pitch)<1e-7);assert.ok(Math.abs(p.worldLon-yaw)<1e-7);}
  checks++;
 }
 // original registered view rectangle maps to identical texture rays in the middle of adaptive viewport
 const q=sphereRay(opts,{yaw:0,pitch:0},t/ext[0]*.7,t/ext[1]*-.4);
 const uv=originalPatchUV(raw,q); assert.ok(Math.abs(uv.u-.85)<1e-9&&Math.abs(uv.v-.3)<1e-9);
}
console.log(JSON.stringify({scenes:scenes.length,views:views.length,checks,maxFocalError,maxUnitErr,mathematicalOnly:true},null,2));
