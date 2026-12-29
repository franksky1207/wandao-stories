import test from 'node:test';import assert from 'node:assert/strict';
// Fixture-only regression: true reducer, never runtime hint/solver.
import {getFixture as recipe,initialState as ingredients,reduce as process} from '../../src/interaction/challenge/batch6-a.mjs';
import {getFixture as geometry,initialState as initialGeometry,reduce as adjust,aperture} from '../../src/interaction/challenge/batch7-a.mjs';
const apply=(f,...ids)=>ids.reduce((s,id)=>{const n=process(f,s,{type:'process',id});assert.equal(n.last.accepted,true,id);return n;},ingredients(f));
const check=(f,s)=>process(f,s,{type:'submit'}).result.success;
test('Q024 C28-3:36 有意義的濾網與熱源兩類製程、多解、錯誤資源保留',()=>{
 const f=recipe('C28-3:36');
 const recipes=[['slice','boil','drain','sauce'],['tender','steam','drain','sauce'],['tender','steam','sauce','reduce'],['tender','marinade','steam','reduce']];
 const states=recipes.map(p=>apply(f,...p));assert(states.every(s=>check(f,s)&&s.midSeen));
 assert.deepEqual([states[0].resources.heat,states[0].resources.drain],[1,0]);
 assert.deepEqual([states[3].resources.heat,states[3].resources.drain],[0,1]);
 const bad=apply(f,'tender','marinade','steam','drain');assert.equal(bad.resources.sauce,0);assert.equal(bad.state.flavor,false);assert.equal(check(f,bad),false);
 const refusal=process(f,ingredients(f),{type:'process',id:'steam'});assert.equal(refusal.last.accepted,false);assert.deepEqual(refusal.resources,ingredients(f).resources);
 let paths=0,rejectSubmit=0;function explore(s){if(check(f,s))paths++;else rejectSubmit++;for(const o of f.ops){const n=process(f,s,{type:'process',id:o.id});if(n.last.accepted)explore(n);}}
 explore(ingredients(f));assert.equal(paths,4);assert.equal(rejectSubmit,14);
});
test('Q026 04既有入門保留；27共享中段、兩種斜率可達、錯誤或超限實敗/拒絕',()=>{
 const f=geometry('C30-1:27'),start=initialGeometry(f);assert(f.left.y<f.right.y+f.right.h&&f.right.y<f.left.y+f.left.h,'兩件在同一垂直中段有部分重疊');
 const solutions=[];for(let t=3;t<=7;t+=.5)for(let b=3;b<=7;b+=.5)if(Math.abs(t-b)<=3){const r=aperture(f,{top:t,bottom:b});if(r.left&&r.right)solutions.push([t,b]);}
 assert.deepEqual(solutions,[[3.5,6.5],[4,6]]);
 for(const [t,b] of solutions){let s=start;while(s.top>t||s.bottom<b){if(s.top>t)s=adjust(f,s,{type:'adjust',id:'top',delta:-.5});if(s.bottom<b)s=adjust(f,s,{type:'adjust',id:'bottom',delta:.5});}assert.deepEqual([s.top,s.bottom],[t,b]);assert.equal(adjust(f,s,{type:'submit'}).result.success,true);}
 assert.equal(adjust(f,start,{type:'submit'}).result.success,false);
 const f04=geometry('C30-1:04');assert.deepEqual(aperture(f04,{top:6.5,bottom:3.5}),{left:true,right:true});
});
