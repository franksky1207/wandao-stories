// M11 offline; never imported by runtime and no answer path in published assets.
import assert from 'node:assert/strict';
import {initialView,updateView,viewProof,viewProjection,viewResult,initialFold,updateFold,foldGeometry,foldProof,foldBlocked,sweptFold} from '../../src/interaction/challenge/batch1-spatial.mjs';
const move=n=>Array.from({length:Math.abs(n)},()=>['move',Math.sign(n)]);
const views=[],folds=[];
const view=(v,a,steps)=>{let s=initialView(v,a),start=viewProjection(s).worldFingerprint;for(const [act,val] of steps)s=updateView(s,act,val);assert.ok(s.completed&&viewResult(s));assert.equal(viewProjection(s).worldFingerprint,start);views.push({v,a,steps,shots:s.snapshots.map(x=>viewProof({...s,...x})),spent:s.spent});};
for(const [a,dir] of [['02',1],['20',-1]])for(const first of [0,dir])view('C40-1',a,[...move(first),['snapshot',0],...move(4*dir-first),['frame','wide'],['snapshot',1]]);
for(const dir of [-1,1])view('C40-2','11',[...move(dir),['snapshot',0],...move(-2*dir),['maskStation',-dir],['mask'],['snapshot',1]]);
for(const dir of [-2,2])view('C40-2','40',[['snapshot',0],...move(dir),['snapshot',1]]);
// Finer independent scan over each successful transition to verify the authored positive clearance/stack geometry.
let fineSamples=0;
function step(s,panel,target){const a=s.racks[s.selected].angles[panel],delta=target-a,steps=Math.max(1,Math.ceil(Math.abs(delta)/.05));assert.ok(sweptFold(s,panel,target).legal);for(let j=0;j<=steps;j++){const q=s.racks[s.selected].angles.slice();q[panel]=a+delta*j/steps;fineSamples++;assert.ok(!foldBlocked(s,s.selected,q),'fine scan collision at '+q);}return updateFold(s,'fold',{panel,target});}
for(const a of ['02','25'])for(const angle of [90,-90]){let s=initialFold('C42-1',a),path=[];for(let j=1;j<s.racks[0].angles.length;j++){s=step(s,j,angle);path.push({panel:j,target:angle});}const side=angle>0?'right':'left',proof=foldProof(s,side);assert.ok(proof.valid);assert.ok(updateFold(s,'pack',side).completed);folds.push({v:s.versionId,a,path,side,proof});}
for(const a of ['33','40']){let s=initialFold('C42-2',a);const reject=sweptFold(s,1,180);assert.ok(!reject.legal);s=step(s,1,90);s=step(s,2,90);const deep=foldProof(s);s=updateFold(s,'pack','deep');s=updateFold(s,'select',1);s=updateFold(s,'attachment');s=step(s,2,-180);s=step(s,1,180);const thin=foldProof(s);s=updateFold(s,'pack','thin');assert.ok(s.completed);folds.push({v:s.versionId,a,deep,thin,blockedAttached:reject.firstContact,stored:s.racks.map(x=>x.stored),tray:s.tray});}
console.log(JSON.stringify({scope:'8 themes; 14 valid paths; 0.05° independent finite sweep on accepted folding transitions (not universal continuous-collision certification)',fineSamples,views,folds},null,2));
