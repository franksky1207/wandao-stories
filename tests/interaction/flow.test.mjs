import test from 'node:test';
import assert from 'node:assert/strict';
import {newFlow,flowReduce,forces,simultaneousJunction,newLink,linkReduce,linkPose,games} from '../../src/interaction/challenge/batch1-flow.mjs';
const step={type:'step'},c=(source,x,y,dir)=>({type:'configure',source,config:{x,y,dir}}),p=(side,delta)=>({type:'pull',side,delta}),e=(index,delta)=>({type:'edge',index,delta}),lock={type:'lock'};
const f=(s,...a)=>a.reduce(flowReduce,s),l=(s,...a)=>a.reduce(linkReduce,s);
test('only two implemented versions each and six themes with plain language contracts',()=>{
 assert.deepEqual(games.map(g=>[g.id,...g.versions.map(v=>v.id)]),[['C37','C37-1','C37-2'],['C38','C38-1','C38-2']]);
 assert.equal(games.flatMap(g=>g.versions.flatMap(v=>v.themes)).length,6);
 assert.ok(games.flatMap(g=>g.versions.flatMap(v=>v.themes)).every(t=>Object.values(t.playerGuide).every(Boolean)));
});
test('No old arbitrary finish bypass in any of six themes',()=>{
 for(const a of ['07','21','22'])assert.equal(f(newFlow(a),{type:'finish'}).status,'active');
 for(const a of ['35','23','09'])assert.equal(l(newLink(a),{type:'finish'},lock).status,'active');
});
test('deposit first exact same-time crossing; one pair at most one layer, parallel not a junction',()=>{
 let s=newFlow('21');assert.deepEqual(simultaneousJunction(s),[{x:2,y:2,arrival:2}]);
 const altered={...s,anchors:[{x:0,y:0},{x:0,y:0}],dirs:[0,0]};assert.deepEqual(simultaneousJunction(altered),[]);
 s=f(s,c(0,1,2,0),step);assert.deepEqual(s.deposits,{});
});
test('cannot skip anchor or turn while moving; pending redo does not spend a drop',()=>{
 let s=f(newFlow('21'),c(0,1,2,1));assert.deepEqual(s.anchors[0],{x:0,y:2});
 s=f(s,c(0,1,2,0),c(0,2,2,0));assert.deepEqual(s.anchors[0],{x:1,y:2});
 s=f(s,c(0,0,2,0));assert.equal(s.tick,0);assert.deepEqual(s.remaining,[6,6]);
});
test('deposit two distinct bridges; invalid thick shell irreversible until reset',()=>{
 for(const [x,y] of [[1,0],[0,1]]){
 const s=f(newFlow('21'),step,step,c(0,x,2+y,0),c(1,2+x,y,1),step,c(0,1,3,0),c(1,3,1,1),step,step);
 assert.equal(s.result.success,true);assert.equal(Object.values(s.deposits).reduce((a,b)=>a+b),5);assert.strictEqual(flowReduce(s,step),s);
 }
 const s=f(newFlow('21'),step,step,step);assert.equal(s.result.success,false);assert.strictEqual(flowReduce(s,step),s);
});
test('water combined force genuinely moves two-source craft; single source does not',()=>{
 let s=f(newFlow('22'),step);assert.deepEqual([s.particles[0].x,s.particles[0].y],[3,3]);assert.ok(s.visitedGate);
 s=f(newFlow('22'),c(1,0,4,0),step);assert.deepEqual([s.particles[0].x,s.particles[0].y],[2,2]);assert.equal(s.junction.singles,1);
});
test('water two successful paths and no free off-socket reposition',()=>{
 let s=f(newFlow('22'),c(0,6,0,0));assert.deepEqual(s.anchors[0],{x:2,y:0});
 const plans=[[step,c(0,3,0,1),c(1,0,3,0),step,c(0,3,4,0),c(1,0,4,0),step],[step,c(0,2,3,0),c(1,0,3,0),step,c(0,4,0,1),step]];
 for(const plan of plans){s=f(newFlow('22'),...plan);assert.equal(s.result.success,true);assert.deepEqual([s.particles[0].x,s.particles[0].y],[5,4]);assert.ok(s.budget>=0);}
 s=f(newFlow('22'),...Array(6).fill(step));assert.equal(s.result.success,false);
});
test('water budget consumed on step only; pending plan can be reverted but cannot overspend',()=>{
 let s=f(newFlow('22'),c(0,3,0,1),c(1,0,3,0));assert.equal(s.budget,5);
 s=f(s,step,c(0,2,0,1),c(1,0,2,0),step);assert.equal(s.budget,1);
 s=f(s,c(0,3,4,0),c(1,0,4,0));assert.deepEqual(s.anchors[1],{x:0,y:2});
});
test('wind opposite zones genuinely split and equal midpoint cancels',()=>{
 let s=newFlow('07');assert.deepEqual(forces(s,{x:3,y:2}),{x:0,y:0,active:[0,1],split:false});
 s=f(s,step,step);assert.equal(s.heldCount,4);assert.deepEqual([s.particles[4].x,s.particles[4].y],[3,2]);
});
test('wind five ID goals, two routes requiring dual push and wrong plan fails',()=>{
 for(const y of [1,2]){
 const s=f(newFlow('07'),step,step,c(0,2,y,3),c(1,4,y,3),step,step);
 assert.equal(s.result.success,true);assert.equal(s.heldCount,5);assert.equal(new Set(s.particles.map(x=>x.id)).size,5);assert.ok(s.particles[4].combined);assert.deepEqual(s.remaining,[0,0]);
 }
 const s=f(newFlow('07'),c(0,1,2,0),c(1,5,2,2),step,step,step,step);assert.equal(s.result.success,false);
});
test('ear real contacts, left and right witness, lock is no free finish',()=>{
 for(const [a,b] of [['left','right'],['right','left']]){
 const s=l(newLink('35'),p(a,1),p(b,1),p(a,1),p(b,1),p(b,-1),lock);
 assert.equal(s.result.success,true);assert.deepEqual(s.hooks,[true,true]);assert.equal(linkPose(s).remaining,1);assert.strictEqual(linkReduce(s,p(a,1)),s);
 }
 assert.equal(l(newLink('35'),lock).status,'active');
});
test('ear shared three pull slots; excess drops a previous hook',()=>{
 let s=l(newLink('35'),p('left',1),p('right',1),p('left',1),p('right',1),p('right',1));
 assert.ok(s.left+s.right<=3);assert.deepEqual(s.hooks,[false,true]);assert.equal(l(s,lock).status,'active');
});
test('four panels coupled; earliest physical limit blocks both; two actual valid paths',()=>{
 for(const a of [[e(0,1),e(1,-1),e(2,-1),e(1,-1)],[e(1,-1),e(0,1),e(2,-1),e(1,-1)]])assert.equal(l(newLink('23'),...a).result.success,true);
 const s=l(newLink('23'),e(0,1),e(0,1));assert.deepEqual(s.values,[2,2,1,1]);assert.equal(s.moves,1);
});
test('finger differing short stops and objective; two legal paths',()=>{
 assert.deepEqual(l(newLink('09'),e(2,1)).values,[1,1,1,1]);
 for(const a of [[e(1,1),e(0,-1),e(2,1),e(1,1)],[e(1,1),e(2,1),e(0,-1),e(1,1)]]){
 const s=l(newLink('09'),...a);assert.equal(s.result.success,true);assert.deepEqual(s.values,[0,2,0,2]);}
});
