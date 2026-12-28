import test from 'node:test';
import assert from 'node:assert/strict';
import {createStack,reduceStack,stability,goal,games,stackThemes} from '../../src/interaction/challenge/batch1r-stack.mjs';
const put=(s,id,x)=>[{type:'select',id},{type:'position',x},{type:'place'}].reduce(reduceStack,s);
const play=(academy,plan)=>plan.reduce((s,[id,x])=>put(s,id,x),createStack(academy));
test('C44-1 only; two legal themes, plain-language contract; no C44-2 fake implementation',()=>{
 assert.equal(games[0].id,'C44');assert.deepEqual(games[0].versions.map(v=>v.id),['C44-1']);assert.equal(games[0].versions[0].themes.length,2);
 for(const a of games[0].versions[0].themes)assert.ok(Object.values(a.playerGuide).every(Boolean));
});
test('empty or no place cannot complete; fake finish ignored; position snap and boundaries',()=>{
 let s=createStack('27');s=reduceStack(s,{type:'finish'});assert.equal(s.status,'active');assert.equal(s.stack.length,0);
 s=reduceStack(s,{type:'position',x:200});assert.equal(s.previewX,2.5);
 s=reduceStack(s,{type:'position',x:.39});assert.equal(s.previewX,.5);
 s=reduceStack(s,{type:'position',x:NaN});assert.equal(s.previewX,.5);
});
test('27 two materials orders truly succeed, all three parts and target frame, no duplicate',()=>{
 const a=play('27',[['beam',.25],['collar',1],['gem',1.5]]),b=play('27',[['collar',.5],['beam',1],['gem',1.75]]);
 for(const s of [a,b]){assert.equal(s.result.success,true);assert.ok(goal(s).success&&s.checks.every(q=>q.stable));assert.equal(new Set(s.stack.map(p=>p.id)).size,3);assert.strictEqual(reduceStack(s,{type:'retrieve'}),s);}
});
test('overlap alone is not stability; even positive contact can tip, no terminal input',()=>{
 const s=play('27',[['beam',0],['collar',1.5]]);
 assert.equal(s.result.success,false);assert.ok(s.checks[1].overlap>0);assert.equal(s.checks[1].stable,false);assert.strictEqual(reduceStack(s,{type:'position',x:0}),s);
});
test('true whole-substack COM: top can be individually safe while base becomes unsafe',()=>{
 const s=play('27',[['beam',-.25],['collar',-1.25],['gem',-2]]);
 assert.equal(s.result.success,false);assert.ok(s.checks[1].stable&&s.checks[2].stable&&!s.checks[0].stable);
 assert.equal(s.checks[0].mass,7);assert.ok(s.checks[0].com<-.9);
});
test('23 roof coverage and clearance are separate from weight; two materially different support paths succeed',()=>{
 const plans=[[['pier',0],['lintel',-.25],['roof',-.25]],[['lintel',-.25],['pier',-.75],['roof',-.25]]];
 for(const plan of plans){const s=play('23',plan);assert.equal(s.result.success,true);assert.ok(goal(s).window&&goal(s).clear);}
});
test('stable stack wrong destination is not success; same board can undo and reposition',()=>{
 let s=play('27',[['beam',0],['collar',0],['gem',0]]);
 assert.equal(s.status,'active');assert.ok(goal(s).all&&!goal(s).frame&&s.checks.every(q=>q.stable));assert.equal(s.selected,null);
 s=reduceStack(s,{type:'retrieve'});assert.equal(s.stack.length,2);assert.equal(s.selected,'gem');assert.equal(s.previewX,0);
 s=reduceStack(s,{type:'retrieve'});assert.equal(s.stack.length,1);assert.equal(s.selected,'collar');
 s=reduceStack(s,{type:'retrieve'});s=put(s,'beam',.5);s=put(s,'collar',1.25);s=put(s,'gem',1.75);assert.equal(s.result.success,true);
});
test('23 stable all three still cannot pass with obstructed corridor or missed window',()=>{
 const s=play('23',[['pier',-.75],['lintel',-1],['roof',0]]);
 assert.equal(s.status,'active');assert.ok(s.checks.every(q=>q.stable));assert.equal(goal(s).success,false);assert.equal(goal(s).clear,false);assert.equal(goal(s).window,false);
});
test('no hanging contact and epsilon margin; gravity is measured from part-local offset',()=>{
 let s=play('23',[['pier',2]]);
 assert.equal(s.result.success,false);assert.ok(s.checks[0].overlap<0);
 s=play('27',[['beam',0]]);assert.equal(s.checks[0].com,-.5);
 // Compare same placement and contact with an added eccentrically weighted layer.
 const partial=play('27',[['beam',-.25],['collar',-1.25]]);
 assert.equal(partial.status,'active');assert.equal(partial.checks[0].mass,6);
 const full=put(partial,'gem',-2);assert.equal(full.checks[0].mass,7);assert.deepEqual(partial.checks[0].contact,full.checks[0].contact);assert.notEqual(partial.checks[0].stable,full.checks[0].stable);
});
