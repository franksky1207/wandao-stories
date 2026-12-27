// Actual shared model probe fixtures: no stage progression, balance sweep,
// tuning, art, or runtime simulation. Traces are retained in-memory only.
import assert from 'node:assert/strict';
import {catalog,skill} from './catalog.mjs';
import {createContext} from './model.mjs';
import {castSkill} from './skills.mjs';
function actor(id,team,x,y,opts={}){
 return {id,team,kind:team==='player'?'player':'enemy',sizeClass:team==='player'?'player':'medium',
   x,y,hp:opts.hp??1000000,maxHp:opts.maxHp??1000000,attack:opts.attack??108,gear:{crit:0,critd:1},skills:[],items:[],...opts};
}
const player=(opts={})=>actor('P','player',.2,.5,{hp:500,maxHp:1000,...opts});
const foe=(id,x,y,opts={})=>actor(id,'enemy',x,y,opts);
const make=(actors=[player(),foe('E',.4,.5)])=>{const ctx=createContext({actors,seed:10,mode:'debug'});ctx.skillCoverage=new Set();ctx.handlers.ready=()=>{};ctx.handlers.observe=()=>{};return ctx;};
function cast(ctx,id,tier,actorId='P'){
 const a=ctx.actor(actorId), sk=skill(id,tier),rootId=ctx.newRoot(a,id);
 return {rootId,success:castSkill(ctx,a,sk,rootId)};
}
function events(ctx,kind,root){return ctx.getTrace().filter(x=>x.type===kind&&(!root||x.rootId===root));}
const check=(name,fn)=>{fn();console.log('PASS',name);};
check('actual shared model 31A third legal cast only; failed cast not counted',()=>{
 const ctx=make([player()]);
 assert.equal(cast(ctx,'31A',4).success,false);
 ctx.addActor(foe('A',.4,.5));
 let results=[];
 for(let i=0;i<3;i++){
  const {success,rootId}=cast(ctx,'31A',4);assert.ok(success);ctx.runUntil(ctx.now+skill('31A',4).cd);
  results.push(events(ctx,'hit',rootId).map(x=>x.kind));
 }
 assert.deepEqual(results.slice(0,2),[['direct'],['direct']]);assert.ok(results[2].includes('ledgerThreshold'));assert.ok(results[2].includes('ledgerExit'));
});
check('actual 35A I creates killable decoy but does not retarget; II creates valid temporary target',()=>{
 const c1=make(),c2=make();cast(c1,'35A',1);c1.runUntil(0);cast(c2,'35A',2);c2.runUntil(0);
 const d1=[...c1.actors.values()].find(a=>a.kind==='decoy'), d2=[...c2.actors.values()].find(a=>a.kind==='decoy');
 assert.ok(d1&&d2);assert.equal(d1.maxHp,150);assert.equal(d2.maxHp,150);
 assert.notEqual(c1.actor('E').state.decoyTargetId,d1.id);
 assert.equal(c2.actor('E').state.decoyTargetId,d2.id);assert.ok(c2.legalTarget(c2.actor('E'),d2));
 const damage=c2.damage(c2.actor('E'),d2,0,{rawAmount:200,family:'B'});
 assert.equal(damage.killed,true);assert.equal(d2.alive,false);
 c2.runUntil(4);
 assert.equal(c2.getTrace().filter(x=>x.type==='hit'&&x.skillId==='35A'&&x.family==='S').length,0);
});
check('actual 35A IV living decoy pulses after owner death and normal terminal is unique',()=>{
 const ctx=make();const {rootId}=cast(ctx,'35A',4);ctx.runUntil(0);
 ctx.kill(ctx.actor('P'),{ownerId:'E',family:'B'});ctx.runUntil(4);
 assert.ok(events(ctx,'hit',rootId).some(x=>x.family==='S'));
 assert.ok(events(ctx,'hit',rootId).some(x=>x.kind==='summonExit'));
});
check('actual 36B ground oil follows fixed point, not former target',()=>{
 const ctx=make([player(),foe('A',.4,.5),foe('B',.8,.8)]);
 const {rootId}=cast(ctx,'36B',4);ctx.runUntil(0);
 ctx.actor('A').x=.8;ctx.actor('A').y=.8;ctx.actor('B').x=.4;ctx.actor('B').y=.5;ctx.runUntil(4);
 assert.ok(events(ctx,'hit',rootId).some(x=>x.family==='T'&&x.targetId==='B'));
 assert.ok(!events(ctx,'hit',rootId).some(x=>x.family==='T'&&x.targetId==='A'));
});
check('actual 40A region and walls remain in locked space and never block body',()=>{
 const ctx=make([player(),foe('A',.4,.5),foe('B',.8,.8)]);
 const {rootId}=cast(ctx,'40A',4);ctx.runUntil(0);
 ctx.actor('A').x=.8;ctx.actor('A').y=.8;ctx.actor('B').x=.4;ctx.actor('B').y=.5;ctx.runUntil(6);
 const ticks=events(ctx,'hit',rootId).filter(x=>x.family==='T');
 assert.ok(ticks.some(x=>x.t>0&&x.targetId==='B'));
 assert.ok(!ticks.some(x=>x.t>0&&x.targetId==='A'));
 assert.equal(ctx.actors.size,3);assert.equal(events(ctx,'control',rootId).length,0);
});
check('actual 22A solitary target never fabricates a branch',()=>{
 const ctx=make();const {rootId}=cast(ctx,'22A',4);ctx.runUntil(3);
 assert.deepEqual(events(ctx,'hit',rootId).map(x=>x.kind),['bounce','lastBounce']);
});
check('actual 24B caps three original arrows and two gravel hits on lone stationary legal target',()=>{
 const ctx=make();const {rootId}=cast(ctx,'24B',4);ctx.runUntil(12);
 const hits=events(ctx,'hit',rootId);
 assert.equal(hits.filter(x=>x.kind==='projectile').length,3);
 assert.equal(hits.filter(x=>x.kind==='splitEndpoint').length,2);
});
check('all 136 actual shared-model tiers (459 source segments) resolve or guard in deterministic small fixtures',()=>{
 let tiers=0,segments=0,heals=0,damaging=0;
 const losses=[];
 for(const sk of catalog.skills.filter(s=>+s.id.slice(0,2)>=21)){
  let ctx=make([player(),foe('A',.38,.5),foe('B',.48,.55),foe('C',.53,.45),foe('D',.5,.6),foe('E',.44,.45)]);
  try{
    for(let i=0;i<(sk.id==='31A'?3:1);i++){
      const {success}=cast(ctx,sk.id,sk.tier);assert.ok(success);ctx.runUntil(ctx.now+15);
    }
    assert.equal(ctx.metrics.skillUnsupported??0,0);
    for(const s of sk.segments)assert.ok(ctx.skillCoverage.has(sk.id+'-'+sk.tier+':'+s.index),'not visited '+sk.id+' '+s.index);
    if(sk.id==='36A') {assert.ok(ctx.metrics.heal>0);heals++;}
    else {assert.ok(ctx.metrics.appliedHits>0);damaging++;}
    tiers++;segments+=sk.segments.length;
  }catch(err){losses.push({id:sk.effectId,error:String(err),stack:err.stack});}
 }
 console.log({tiers,segments,heals,damaging,losses});
 assert.equal(losses.length,0);
});
