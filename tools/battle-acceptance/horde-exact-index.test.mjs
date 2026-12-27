import assert from 'node:assert/strict';import test from 'node:test';
import {createContext} from '../../src/battle/engine/model.mjs';
import {SpatialGrid,brutePairs} from '../../src/battle/engine/geometry.mjs';
const pairIds=x=>x.map(([a,b])=>[a.id,b.id]);
test('eligible-budget pairs preserve exact geometric candidate order for arbitrary subsets',()=>{
 for(const n of [12,64,250])for(const clustered of [false,true]){
  const bodies=Array.from({length:n},(_,i)=>({id:'enemy-'+i,x:clustered?.40+.01*(i%17):.04+.06*(i%15),y:clustered?.40+.01*(i%21):.04+.06*(Math.floor(i/15)%15),r:.02+.01*(i%4)}));
  for(const divisor of [1,3,11,999]){
   const eligible=new Set(bodies.filter((_,i)=>i%divisor===0).map(a=>a.id));
   const expected=pairIds(brutePairs(bodies).filter(([a,b])=>eligible.has(a.id)||eligible.has(b.id)));
   assert.deepEqual(pairIds(new SpatialGrid(bodies).pairs(eligible)),expected);
   assert.deepEqual(pairIds(brutePairs(bodies,eligible)),expected);
  }
 }
});
test('active index and historical target identity remain separate',()=>{
 const actor=(id,kind,team)=>({id,kind,team,x:.5,y:.5,hp:100,maxHp:100,attack:1});
 const ctx=createContext({actors:[actor('p','player','player'),actor('enemy','enemy','enemy')]});
 const dead=ctx.actor('enemy');assert.equal(ctx.moveTarget(dead),ctx.actor('p'));
 ctx.kill(dead);assert.equal(ctx.actor('enemy'),dead);assert.deepEqual(ctx.living().map(a=>a.id),['p']);
 const summon=ctx.spawnSummon(ctx.actor('p'),{id:'pet',lifeSeconds:1,x:.5,y:.4,skillId:'10A'},{});
 assert.deepEqual(ctx.living().map(a=>a.id),['p','pet']);ctx.endSummon(summon);
 assert.equal(ctx.actor('pet'),summon);assert.deepEqual(ctx.living().map(a=>a.id),['p']);
});
import {castSkill as authorityCast} from '../../src/battle/engine/skills.mjs';
import {skill as authoritySkill,item as authorityItem} from '../../src/battle/engine/catalog.mjs';
import {createContext as researchContext} from '../../research/balance-model/off-campus-v2/model.mjs';
import {skill as researchSkill,item as researchItem} from '../../research/balance-model/off-campus-v2/catalog.mjs';
import {castSkill as researchCast} from '../../research/balance-model/off-campus-v2/skills.mjs';
test('16D native 16A legitimate reverse path contact (additional fixture; original far-target test retained)',()=>{
 for(const [context,getSkill,getItem,cast] of [[createContext,authoritySkill,authorityItem,authorityCast],[researchContext,researchSkill,researchItem,researchCast]]){
  const skill=getSkill('16A',4);
  const p={id:'p',team:'player',kind:'player',x:.5,y:.7,r:.032,hp:500,maxHp:1000,attack:100,skills:[skill],items:[getItem('16D')],gear:{}};
  // Separation .078 exceeds collision radii sum .072. Reverse line begins
  // .039 from the large target's center, inside its .04 radius.
  const e={id:'near-tangent',team:'enemy',kind:'enemy',sizeClass:'large',x:.5,y:.622,r:.04,hp:2000,maxHp:2000,attack:100,state:{},skills:[],items:[],gear:{}};
  const ctx=context({actors:[p,e],params:{scale:.07,step:.05},mode:'debug',seed:91});
  assert.equal(cast(ctx,ctx.actor('p'),skill,'valid-N16'),true);ctx.runUntil(15);
  assert.equal(ctx.metrics.damageBySource['p|16D'],42);
  const hit=ctx.getTrace().find(x=>x.type==='hit'&&x.itemId==='16D');
  assert.equal(hit?.targetId,e.id);assert.equal(hit?.family,'I');
 }
});
