// M11 offline only. No browser import or player hint/answer path.
import {initialView,updateView,viewProjection,projectPlane,fixedWorld,initialFold,updateFold,foldGeometry,sweptFold,foldBlocked,spatialThemes} from '../../src/interaction/participation/batch1-spatial.mjs';
import assert from 'node:assert/strict';
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const output={view:[],fold:[]};
for(const version of ['P18-1','P18-2'])for(const academy of Object.keys(spatialThemes[version])){
 const start=initialView(version,academy),p0=viewProjection(start);
 let s=updateView(start,'cameraX',-90);
 assert.equal(p0.worldFingerprint,viewProjection(s).worldFingerprint);
 assert.notDeepEqual(p0.objects,viewProjection(s).objects);
 if(version==='P18-2'){
  const a=projectPlane(fixedWorld(s).at(-1),s);
  s=updateView(s,'yaw',15);s=updateView(s,'pitch',12);
  assert.notDeepEqual(projectPlane(fixedWorld(s).at(-1),s),a);
 }
 s=updateView(s,'frame','left');s=updateView(s,'snapshot',0);const snap=structuredClone(s.snapshots[0]);
 s=updateView(s,'zoom',1.25);s=updateView(s,'snapshot',1);assert.deepEqual(s.snapshots[0],snap);
 assert.equal(updateView(s,'finish').completed,true);assert.equal(updateView(start,'finish').completed,true);
 output.view.push({version,academy,worldUnchanged:true,projectionChanged:true,frame:viewProjection(s).frame,snapshotParameters:s.snapshots});
}
for(const version of ['P20-1','P20-2'])for(const academy of Object.keys(spatialThemes[version])){
 const start=initialFold(version,academy);let s=updateFold(start,'fold',{panel:1,target:90});
 assert.equal(s.angles[1],90);
 const a=foldGeometry(start),b=foldGeometry(s);
 assert.ok(dist(a[2].origin,b[2].origin)>50);
 for(let i=1;i<b.length;i++)assert.ok(dist(b[i].origin,b[i-1].hinge)<1e-8);
 let witness={version,academy,parentChildAttached:true,continuity:true};
 if(version==='P20-2'){
  const blocked=sweptFold(s,1,180);assert.equal(blocked.legal,false);assert.ok(blocked.firstContact>90&&blocked.firstContact<180);assert.deepEqual(updateFold(s,'fold',{panel:1,target:180}).angles,s.angles);
  s=updateFold(s,'attachment');assert.equal(s.attached,false);assert.equal(foldBlocked(s,[0,180,0]),false);
  assert.equal(sweptFold(s,1,180).legal,true);s=updateFold(s,'fold',{panel:1,target:180});assert.equal(s.angles[1],180);
  assert.equal(updateFold(s,'attachment').attached,false);
  witness={...witness,blockedAt:blocked.firstContact,attachmentRemovalAllowsFold:true,invalidRefitRejected:true};
 }
 assert.equal(updateFold(start,'finish').completed,true);assert.equal(updateFold(s,'finish').completed,true);
 output.fold.push(witness);
}
console.log(JSON.stringify(output,null,2));
