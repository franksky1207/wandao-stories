import test from 'node:test';
import assert from 'node:assert/strict';
import {newFlow,flowReduce,forces,simultaneousJunction,newLink,linkReduce,linkPose,themeCatalog,games} from '../../src/interaction/participation/batch1-flow.mjs';
const turn=(source,dir)=>({type:'turn',source,dir}),anchor=(source,x,y)=>({type:'anchor',source,x,y}),step={type:'step'},finish={type:'finish'},pull=(side,value)=>({type:'pull',side,value});
const flow=(s,...a)=>a.reduce(flowReduce,s),link=(s,...a)=>a.reduce(linkReduce,s);
test('formal version/theme map is explicit and limited',()=>{
 assert.deepEqual(games.map(g=>g.id),['P10','P12']);
 assert.equal(games[0].versions.length,2);assert.equal(games[1].versions.length,2);
 for(const group of Object.values(themeCatalog))for(const t of Object.values(group))assert.ok(t.source);
 assert.throws(()=>newFlow('40'));assert.throws(()=>newLink('01'));
});
test('P10 independent source edit leaves other unchanged and anchors bounded',()=>{
 let s=newFlow('07');s=flow(s,anchor(0,999,-999),turn(0,3));
 assert.deepEqual(s.anchors,[{x:6,y:0},{x:4,y:2}]);assert.deepEqual(s.dirs,[3,0]);
});
test('P10 wind true combined field + opposing split/cancel; not particle direct move',()=>{
 const s=flow(newFlow('07'),turn(0,2),turn(1,0));
 assert.deepEqual(forces(s,{x:2,y:2}),{x:-1,y:0,active:[0,1],split:true});
 assert.deepEqual(forces(s,{x:4,y:2}),{x:1,y:0,active:[0,1],split:true});
 assert.deepEqual(forces(s,{x:3,y:2}),{x:0,y:0,active:[0,1],split:false});
 const after=flow(s,step);assert.equal(after.particles.length,12);assert.ok(after.junction.split>0);assert.ok(after.junction.cancel>0);
});
test('P10 wind finite particles, collection and returning no duplicate',()=>{
 let s=flow(newFlow('07'),{type:'collect',value:true});
 for(let i=0;i<30;i++)s=flow(s,step);
 assert.equal(s.tick,12);assert.equal(s.particles.length,12);
 assert.equal(new Set(s.particles.map(x=>x.id)).size,12);
 assert.equal(s.heldCount,s.particles.filter(x=>x.held).length);
 s=flow(s,{type:'returnCrumbs'});
 assert.equal(s.heldCount,0);assert.equal(s.particles.length,12);
});
test('P10 water two sources threshold, combined vector, cancellation, miss',()=>{
 let a=flow(newFlow('22'),step);assert.deepEqual([a.particles[0].x,a.particles[0].y],[3,3]);
 let b=flow(newFlow('22'),turn(1,2),step);assert.deepEqual([b.particles[0].x,b.particles[0].y],[2,2]);assert.equal(b.junction.singles,1);
 let c=flow(newFlow('22'),anchor(0,0,2),anchor(1,6,2),turn(0,0),turn(1,2),step);assert.equal(c.junction.cancel,1);
 let d=flow(newFlow('22'),turn(0,3),turn(1,2),step);assert.equal(d.junction.both,0);assert.equal(d.junction.singles,0);
 for(let i=0;i<20;i++)a=flow(a,step);assert.equal(a.tick,6);assert.deepEqual(a.remaining,[0,0]);assert.equal(a.particles.length,1);
});
test('P10 deposit checks real simultaneous same tile, persistence and material limit',()=>{
 let s=newFlow('21');assert.deepEqual(simultaneousJunction(s),[{x:2,y:2,arrival:2}]);
 s=flow(s,step,anchor(0,1,2),step);assert.deepEqual(s.deposits,{'2,2':1});
 s=flow(s,anchor(0,0,0),anchor(1,0,0),turn(0,0),turn(1,0),step,step,step,step,step);
 assert.equal(Object.values(s.deposits).reduce((a,b)=>a+b),5);assert.equal(s.tick,6);assert.deepEqual(s.remaining,[0,0]);
});
test('P10-1 identical anchor/direction: each pair consumed deposits at only earliest cell',()=>{
 let s=flow(newFlow('21'),anchor(0,0,0),anchor(1,0,0),turn(0,0),turn(1,0));
 assert.deepEqual(simultaneousJunction(s),[{x:0,y:0,arrival:0}]);
 for(let i=0;i<6;i++){s=flow(s,step);assert.equal(Object.values(s.deposits).reduce((a,b)=>a+b),i+1);}
 assert.deepEqual(s.deposits,{'0,0':6});assert.deepEqual(s.remaining,[0,0]);
});
test('P12 ears: exhaustive finite total and chosen-end priority',()=>{
 for(let l=0;l<=3;l++)for(let r=0;r<=3;r++)for(let q=0;q<=3;q++)for(const side of ['left','right']){
  const s=link(newLink('35'),pull('left',l),pull('right',r),pull(side,q));
  assert.equal(s[side],q);assert.ok(s.left+s.right<=3);
 }
 const s=link(newLink('35'),pull('left',3),pull('right',2));assert.equal(s.left,1);assert.equal(s.right,2);assert.notEqual(linkPose(s).pivot,0);
 assert.equal(linkPose(link(s,{type:'lock',value:true})).pivot,0);
});
test('P12 awning: guide switches coupling without moving pose, first limit clips both',()=>{
 let s=link(newLink('23'),pull('left',2));assert.deepEqual([s.left,s.right],[2,0]);
 let t=link(s,{type:'guide',value:'same'});assert.deepEqual([t.left,t.right],[2,0]);t=link(t,pull('right',2));assert.deepEqual([t.left,t.right],[2,0]);
 s=link(newLink('23'),{type:'guide',value:'same'},pull('right',2));assert.deepEqual([s.left,s.right],[2,2]);assert.equal(linkPose(s).leftCupCovered,true);
});
test('P12 paper hand individual stops and future common pull, no jump',()=>{
 let s=link(newLink('09'),pull('center',2));assert.deepEqual([s.left,s.right],[1,2]);
 s=link(s,{type:'stop',index:0,value:3});assert.equal(s.left,1);
 s=link(s,pull('center',3));assert.deepEqual([s.left,s.right],[2,2]);
 s=link(s,{type:'stop',index:0,value:0});assert.equal(s.left,2);assert.equal(s.stops[0],2);
 s=link(s,pull('center',0));assert.deepEqual([s.left,s.right],[0,0]);
});
test('all six themes complete from zero or intermediate, terminal input cannot mutate',()=>{
 for(const a of ['07','21','22']){
  for(const s of [newFlow(a),flow(newFlow(a),step)]){
   const done=flow(s,finish);assert.equal(done.status,'complete');assert.strictEqual(flow(done,step),done);
  }
 }
 for(const a of ['35','23','09']){
  for(const s of [newLink(a),link(newLink(a),pull('left',2))]){
   const done=link(s,finish);assert.equal(done.status,'complete');assert.strictEqual(link(done,pull('right',2)),done);
  }
 }
});
