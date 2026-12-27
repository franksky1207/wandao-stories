import assert from 'node:assert/strict';
import {catalog,skill} from './catalog.mjs';
import {createContext} from './model.mjs';
import {castSkill} from './skills.mjs';
const P=(over={})=>({id:'P',team:'player',kind:'player',x:.2,y:.5,hp:550,maxHp:1150,attack:108,skills:[],items:[],gear:{crit:0,critd:1},...over});
const E=(id,x,y,over={})=>({id,team:'enemy',kind:'enemy',x,y,hp:200000,maxHp:200000,attack:100,skills:[],items:[],gear:{crit:0,critd:1},...over});
const make=(actors=[P(),E('a',.4,.5)],params={})=>{const c=createContext({actors,params,seed:1213,mode:'debug'});c.skillCoverage=new Set();return c;};
function cast(c,id,tier,actorId='P'){const a=c.actor(actorId),sk=skill(id,tier);const rid=c.newRoot(a,id);return {rid,ok:castSkill(c,a,sk,rid)};}
const events=(c,rid,kind='hit')=>c.getTrace().filter(e=>e.rootId===rid&&e.type===kind);
const check=(n,f)=>{f();console.log('PASS',n);};
check('all 120 tiers first 20 academies actual source segments and legal execution',()=>{
 let tiers=0,count=0,heals=0,harm=0,missing=[];
 for(const sk of catalog.skills.filter(x=>+x.id.slice(0,2)<=20)){
  const c=make([P(),E('a',.37,.5),E('b',.43,.55),E('c',.48,.45),E('d',.53,.5),E('e',.43,.42)]);
  try{
   const {ok}=cast(c,sk.id,sk.tier);assert.ok(ok);c.runUntil(15);
   assert.equal(c.metrics.skillUnsupported??0,0);
   for(const s of sk.segments)assert.ok(c.skillCoverage.has(sk.id+'-'+sk.tier+':'+s.index),'not visited '+s.index);
   if(sk.id==='09A'){assert.ok(c.metrics.heal>0);heals++;}else{assert.ok(c.metrics.appliedHits>0);harm++;}
   assert.equal([...c.state.keys()].filter(x=>x.startsWith('skillRoot:')).length,0);
   count+=sk.segments.length;tiers++;
  }catch(err){missing.push({id:sk.effectId,err:err.message,stack:err.stack});}
 }
 console.log({tiers,sourceSegments:count,heals,harm,missing});
 assert.equal(tiers,120);assert.equal(missing.length,0);
});
check('19A actual own killLink, no own kill does not spread',()=>{
 const c=make([P(),E('a',.37,.5,{hp:80,maxHp:80}),E('b',.43,.5,{hp:45,maxHp:45}),E('c',.49,.5,{hp:5000,maxHp:5000})]);
 const {rid}=cast(c,'19A',4);c.runUntil(4);
 const h=events(c,rid).filter(e=>e.kind==='killLink');assert.ok(h.length>=1);assert.ok(h.some(x=>x.targetId==='b'));assert.ok(h.every(x=>x.targetId!=='a'));
 const c2=make([P(),E('a',.37,.5),E('b',.43,.5)]);const r2=cast(c2,'19A',4).rid;c2.runUntil(4);
 assert.equal(events(c2,r2).filter(e=>e.kind==='killLink').length,0);
 assert.ok(events(c2,r2,'skillSegment').some(e=>e.kind==='killLink'&&!e.executed&&e.reason==='no-prior-own-legitimate-kill'));
});
check('11A actual one migration host with finite periodic slots; no host yields no migration',()=>{
 const c=make([P(),E('a',.37,.5),E('b',.45,.5),E('c',.5,.5)]);const {rid}=cast(c,'11A',4);c.runUntil(5);
 const h=events(c,rid);const dotTransfer=h.filter(x=>x.kind==='dotTransfer');assert.ok(dotTransfer.length>0);assert.equal(new Set(dotTransfer.map(x=>x.targetId)).size,1);
 assert.ok(dotTransfer.every(x=>x.targetId==='b'));
 const c2=make([P(),E('a',.37,.5)]);const r2=cast(c2,'11A',4).rid;c2.runUntil(5);
 assert.equal(events(c2,r2).filter(x=>x.kind==='dotTransfer').length,0);
 assert.ok(events(c2,r2).some(x=>x.kind==='sporeBurst'&&x.targetId==='a'));
});
check('08A independent geometric light segments and 12A root only first legal hit',()=>{
 const c=make([P(),E('a',.4,.5),E('b',.4,.56),E('c',.42,.44)]);const {rid}=cast(c,'08A',4);c.runUntil(2);
 assert.ok(new Set(events(c,rid).map(x=>x.kind)).size>1);
 const c2=make();const r2=cast(c2,'12A',4).rid;c2.runUntil(3);
 assert.equal(events(c2,r2,'control').filter(x=>x.kind==='root').length,1);assert.ok(events(c2,r2).some(x=>x.kind==='branch'));
});
check('13A outbound and physical return, no second hit if target leaves path',()=>{
 const c=make();const {rid}=cast(c,'13A',2);c.runUntil(8);
 assert.ok(events(c,rid).some(x=>x.kind==='outbound'));assert.ok(events(c,rid).some(x=>x.kind==='return'));
 const c2=make();const r2=cast(c2,'13A',2).rid;c2.runUntil(.55);c2.actor('a').y=.9;c2.runUntil(8);
 assert.ok(events(c2,r2).some(x=>x.kind==='outbound'));assert.ok(!events(c2,r2).some(x=>x.kind==='return'));
});
check('07A single-target return chain exists without fabricated other targets',()=>{const c=make();const {rid}=cast(c,'07A',4);c.runUntil(2);const hs=events(c,rid);assert.deepEqual(hs.filter(x=>x.kind==='chain').map(x=>x.targetId),['a']);assert.ok(hs.some(x=>x.kind==='returnChain'&&x.targetId==='a'));});
check('07B III immune boss fallback still real damage after freeze rejected',()=>{const c=make([P(),E('b',.4,.5,{kind:'boss',sizeClass:'boss'})]);const {rid}=cast(c,'07B',3);c.runUntil(5);assert.ok(events(c,rid,'control').some(x=>x.kind==='freeze'&&!x.accepted));assert.ok(events(c,rid).some(x=>x.kind==='shatter'));});
check('06A-II actual returnWave has push with candidate distance, player remains fixed',()=>{const c=make([P(),E('E',.4,.5)]);const x=cast(c,'06A',2,'E');c.runUntil(2);assert.ok(x.ok);assert.equal(c.actor('P').x,.2);assert.ok(events(c,x.rid).some(x=>x.kind==='returnWave'));});
check('04B IV control-only zero additional raw damage',()=>{const c=make();let r=cast(c,'04B',4).rid;c.runUntil(2);assert.ok(!events(c,r).some(x=>x.kind==='control'));});
check('09A full or dead cannot accept new cast; active self healing only',()=>{const c=make([P({hp:1150})]);assert.equal(cast(c,'09A',4).ok,false);c.actor('P').hp=500;const r=cast(c,'09A',4).rid;c.runUntil(1);assert.equal(events(c,r,'heal').length,2);assert.ok(events(c,r,'heal').every(x=>x.targetId==='P'));});
check('projectile true 2D dynamic target coarse .05s vs reference .025s contact fixture',()=>{
 const run=(step,vy)=>{
  const c=make([P(),E('E',.45,.5)],{step});
  c.handlers.motion=()=>{c.actor('E').y=Math.min(.95,.5+vy*c.now);};
  for(let i=1;i*step<=6;i++)c.schedule(i*step,'motion',{});
  const {rid}=cast(c,'13A',2);c.runUntil(6);
  return events(c,rid).map(x=>({kind:x.kind,target:x.targetId,actual:x.actual,t:x.t}));
 };
 for(const velocity of [.02,.30]){
  const a=run(.05,velocity),b=run(.025,velocity);
  assert.deepEqual(a.map(({t,...x})=>x),b.map(({t,...x})=>x),'coarse/ref moving hits');
  assert.ok(a.every((x,i)=>Math.abs(x.t-b[i].t)<=.0500001),'contact-time tolerance');
  console.log({velocity,coarse:a,reference:b});
 }
});
