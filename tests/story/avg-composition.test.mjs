import test from 'node:test';
import assert from 'node:assert/strict';
import {composeNpcGroup} from '../../src/story/scene-view.mjs';
const sizes=[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]];
const tolerance=1e-7;
function check(layout,ratios){
 const g=composeNpcGroup(layout,ratios);
 assert.equal(g.length,ratios.length);
 for(let i=0;i<g.length;i++){
  const f=g[i],single=composeNpcGroup(layout,[ratios[i]])[0];
  assert(Math.abs(f.visibleWidth/f.visibleHeight-ratios[i])<tolerance,'aspect changed');
  assert(f.centerX-f.visibleWidth/2>=0&&f.centerX+f.visibleWidth/2<=layout.width+tolerance,'horizontal clip');
  assert(f.bottom-f.visibleHeight>=0&&f.bottom<=layout.dialogTop+tolerance,'dialogue overlap');
  assert.equal(f.groupScale,g[0].groupScale,'not a common group scale');
  if(ratios.length===2)assert(f.visibleHeight<single.visibleHeight&&f.visibleWidth<single.visibleWidth,'single not larger');
  if(i)assert(g[i-1].centerX+g[i-1].visibleWidth/2<f.centerX-f.visibleWidth/2,'actors overlap');
 }
}
test('upright math pair, accessory-bearing upright, round and horizontal forms share a true group scalar',()=>{
 const pairs=[[.45926,.55344],[.98605,.26759],[1.043,1.10],[.26759,1.71689],[1.5701,1.71689],[1.35213,.8953]];
 for(const [width,height] of sizes)for(const dialogTop of [height*.52,height*.75,height-120])for(const ratios of pairs){
  const l={width,height,dialogTop};check(l,ratios);
  const pair=composeNpcGroup(l,ratios);
  if(ratios.every(r=>r<=1.18))assert(Math.abs(pair[0].visibleHeight-pair[1].visibleHeight)<tolerance,'upright heights not equal');
 }
});
test('invalid viewport and narrator-only stage never produce invalid character geometry',()=>{
 assert.equal(composeNpcGroup({width:0,height:900,dialogTop:700},[.5]),null);
 assert.equal(composeNpcGroup({width:390,height:844,dialogTop:680},[]),null);
 assert.equal(composeNpcGroup({width:390,height:844,dialogTop:680},[NaN]),null);
});
