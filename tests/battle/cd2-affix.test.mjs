import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {catalog,skill,skillAffixSupport,FORMAL_AFFIXES,FORMAL_CAPS,FORMAL_PLAYER_DAMAGE_SPEC,affixBaseline,sampleAffix,seededRandom,normalizeBuild,effectiveGear} from '../../src/battle/engine/catalog.mjs';
import {parsed} from '../../src/battle/engine/catalog.generated.mjs';
import {createContext,createBattleSession} from '../../src/battle/engine/model.mjs';
import {castSkill} from '../../src/battle/engine/skills.mjs';
import {buildFormalEncounter,formalParams} from '../../src/battle/engine/formal-stages.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,JSON.stringify({a,b}));

test('formal typ retains all old IDs, pools, baseline, distribution and caps; only the display projection changes',()=>{
 assert.equal(FORMAL_PLAYER_DAMAGE_SPEC,'直擊');
 const original=parsed.numeric.gear.detail,now=FORMAL_AFFIXES;
 assert.equal(now.length,19);assert.deepEqual(now.map(a=>a.id),original.map(a=>a.id));
 for(const a of original){
  const n=now.find(x=>x.id===a.id);
  assert.equal(n.kind,a.kind);assert.equal(n.pool,a.pool);assert.equal(n.base,a.id==='hp'?200:a.b);assert.equal(n.cap,FORMAL_CAPS[a.id]??null);
  assert.equal(n.name,a.id==='typ'?'直擊傷害':a.name);
  for(const t of [1,2,3,4])for(const main of [true,false]){
   if(main?a.pool==='副':a.pool==='主'){assert.throws(()=>affixBaseline(a.id,t,main));continue;}
   const b=(a.id==='hp'?200:a.b)*[1,1.5,2,2.5][t-1]*(main&&a.id!=='hp'?2:1);
   close(affixBaseline(a.id,t,main),b);
   const seed=t*17+(main?1:0),r1=seededRandom(seed,a.id),r2=seededRandom(seed,a.id);
   for(let i=0;i<16;i++){
    let z;do{z=Math.sqrt(-2*Math.log(1-r2()))*Math.cos(2*Math.PI*r2());}while(Math.abs(z)>3);
    close(sampleAffix(a.id,t,main,r1),b*(1+z/12));
   }
  }
 }
});
test('tier display projection follows actual damage families and proven accessory routes, not historical affected lists',()=>{
 const expected={typ:240,cd:256,qty:44,area:156,dur:49,speed:20,reach:228,dotrate:22,summonrate:20};
 for(const [id,n] of Object.entries(expected)){
  const all=catalog.skills.filter(s=>id==='typ'?skillAffixSupport(s.effectId).hasDirectDamage:skillAffixSupport(s.effectId).specialAffixIds.includes(id));
  assert.equal(all.length,n,id);assert.deepEqual(FORMAL_AFFIXES.find(a=>a.id===id).affected,[...new Set(all.map(s=>s.id))]);
 }
 for(const s of catalog.skills){
  const m=skillAffixSupport(s.effectId);
  assert.deepEqual(m.damageTypes,[...new Set(s.segments.filter(x=>x.coefficientPct>0&&['P','S','T'].includes(x.eventFamily)).map(x=>({P:'直擊',S:'召喚',T:'持續'})[x.eventFamily]))]);
  assert.ok(Object.isFrozen(m));assert.equal(m.hasDirectDamage,m.damageTypes.includes('直擊'));
 }
 const changed=(id,field,pattern)=>assert.equal([1,2,3,4].map(t=>+skillAffixSupport(id,t).specialAffixIds.includes(field)).join(''),pattern,id+'/'+field);
 for(const id of ['01A','04A','21A','22A','24A','25B','27A','29A','29B','30B','37A','37B'])changed(id,'speed','0000');
 for(const id of ['13A','16A','17B','20A','24B'])changed(id,'speed','1111');
 for(const [id,field,pattern] of [['14B','qty','0000'],['26A','qty','0000'],['26A','dur','0000'],['26A','summonrate','0000'],['17A','dur','0000'],['37B','area','0000'],['37B','reach','0000'],['02A','dur','0001'],['26B','dur','0011'],['26B','dotrate','0011'],['30B','dur','0011'],['15B','area','0011'],['19B','area','0011'],['30A','area','0001'],['39A','area','0111']])changed(id,field,pattern);
});
test('all 228 designated reach stages accept a boundary target only with a legal-range boost',()=>{
 const boost=.07*2.5*1.25;let n=0;
 for(const s of catalog.skills.filter(x=>skillAffixSupport(x.effectId).specialAffixIds.includes('reach'))){
  const x=.08+s.range*formalParams.scale*(1+boost/2);
  for(const value of [0,boost]){
   const ctx=createContext({params:formalParams,seed:1213,mode:'debug'});
   const p=ctx.addActor({id:'P',team:'player',kind:'player',x:.08,y:.5,hp:500,maxHp:1150,attack:100,skills:[],items:[],gear:{reach:value,crit:0,critd:1}});
   ctx.addActor({id:'E',team:'enemy',kind:'enemy',x,y:.5,hp:100000,attack:0});
   assert.equal(castSkill(ctx,p,s,ctx.newRoot(p,s.id)),value>0,s.effectId);
  }
  n++;
 }
 assert.equal(n,228);
});
function castProbe(id,tier,typ){
 // One legal craft tier/weapon allocation. Boss-damage sub is a control
 // instead of typ against the stationary ordinary enemy targets.
 const p0=normalizeBuild({skills:{[id]:tier},nonCombatRanks:{'20N':1},equipment:[{kind:'W',tier:1,lines:[{id:'dmg',main:true,q:1},{id:typ?'typ':'boss',main:false,q:1}]}],spec:FORMAL_PLAYER_DAMAGE_SPEC});
 // Do not fake an illegal save or drive the production acquisition flow here.
 // This is a deliberately isolated direct engine timing/damage probe.
 const ctx=createContext({params:formalParams,seed:1213,mode:'debug'}),p=ctx.addActor({...p0,x:.3,y:.5});
 for(const [i,[x,y]] of [[.38,.5],[.43,.55],[.48,.45],[.53,.5],[.43,.42],[.35,.35],[.35,.65],[.72,.5],[.56,.65],[.56,.35]].entries())ctx.addActor({id:'e'+i,team:'enemy',kind:'enemy',x,y,hp:100000,attack:0});
 const root=ctx.newRoot(p,id);assert.ok(castSkill(ctx,p,skill(id,tier),root));
 ctx.runUntil(20);
 return ctx.getTrace().filter(e=>e.type==='hit'&&e.rootId===root).map(e=>({t:e.t,family:e.family,raw:e.raw,targetId:e.targetId,segment:e.segment}));
}
test('real pure direct, summoned, continuous and mixed casts retain every hit; only their P damage changes',()=>{
 const t=affixBaseline('typ',1,false);
 for(const [id,tier,kinds] of [['01A',1,['P']],['10A',1,['S']],['40A',1,['T']],['07B',4,['P','T']],['14B',1,['P','S']]]){
  const a=castProbe(id,tier,false),b=castProbe(id,tier,true);
  assert.deepEqual([...new Set(a.map(e=>e.family))].sort(),kinds,id);
  assert.equal(a.length,b.length,id);
  for(let i=0;i<a.length;i++){
   const {raw:r,...keys}=a[i],{raw:rr,...newKeys}=b[i];assert.deepEqual(keys,newKeys,id);close(rr,r*(keys.family==='P'?1+t:1));
  }
 }
});
test('independent item damage bypasses typ, and explicit alternate specs survive only the research adapter',()=>{
 const ctx=createContext({seed:12345});
 const p=ctx.addActor({id:'P',kind:'player',x:.5,y:.85,hp:1150,attack:108,spec:FORMAL_PLAYER_DAMAGE_SPEC,gear:effectiveGear({typ:.075}).effective});
 const e=ctx.addActor({id:'E',kind:'enemy',x:.5,y:.35,hp:100000,attack:0});
 for(const family of ['P','S','T','I'])close(ctx.damage(p,e,100,{family,canCrit:false,canDodge:false}).raw,108*(family==='P'?1.075:1));
 assert.equal(normalizeBuild({skills:{'10A':1},spec:'召喚'}).spec,'召喚');
 assert.equal(normalizeBuild({skills:{'40A':1},spec:'持續'}).spec,'持續');
});
test('fixed direct builds match all existing ownership snapshots and 3 sealed opening hit traces without full-stage simulations',()=>{
 const own=read('research/balance-model/off-campus-v2/horde-rebuild/career/ownership-builds.json'),quick=read('research/balance-model/off-campus-v2/horde-rebuild/career/quick-profiles.json');
 const saved=read('research/cd-remainder-phase1/spec/results.json');
 const builds=[...Object.values(own),...Object.values(quick.profiles).map(x=>x.player),quick.insufficient.player??quick.insufficient];
 assert.equal(Object.keys(own).length,178);
 for(const b of builds){
  const actual=normalizeBuild(b);assert.equal(actual.spec,FORMAL_PLAYER_DAMAGE_SPEC);
  const next=normalizeBuild({...b,spec:FORMAL_PLAYER_DAMAGE_SPEC});
  assert.deepEqual(actual,next);
 }
 for(const [stage,build] of [[1,quick.profiles['1'].player],[50,own['gear-2026122702-w52']],[198,quick.profiles['198'].player]]){
  const old=saved.observed.find(x=>x.stage===stage),want=old.runs.find(x=>x.spec===FORMAL_PLAYER_DAMAGE_SPEC);
  const s=createBattleSession({player:{...build,spec:FORMAL_PLAYER_DAMAGE_SPEC},encounter:buildFormalEncounter(stage),params:formalParams,seed:old.seed,emitEvents:true});
  try{
   const h=createHash('sha256');
   for(let i=1;i<=old.until&&!s.done;i++){
    s.advanceTo(i);for(const e of s.drainEvents())if(e.type==='hit'&&e.ownerId==='player'&&['P','S','T','I'].includes(e.family))h.update(JSON.stringify([e.t,e.family,e.raw,e.actual,e.targetId])+'\n');
   }
   assert.equal(h.digest('hex'),want.hitDigest,'opening trace '+stage);
   const snap=s.snapshot();assert.deepEqual(snap.counts,want.counts);close(snap.playerHp,want.playerHp);
  }finally{s.dispose();}
 }
});
test('conditional duration claims match router timestamps without adding unsupported pulses',()=>{
 function segments(id,tier,gear){
  const c=createContext({params:formalParams,seed:1213,mode:'debug'});
  const p=c.addActor({id:'P',kind:'player',x:.3,y:.5,hp:500,maxHp:1150,attack:100,gear:{crit:0,critd:1,...gear}});
  c.addActor({id:'E',kind:'enemy',x:.43,y:.5,hp:100000,attack:0});
  assert.ok(castSkill(c,p,skill(id,tier),c.newRoot(p,id)));c.runUntil(10);
  return c.getTrace().filter(e=>e.type==='skillSegment');
 }
 const maxDur=affixBaseline('dur',4,false)*1.25,maxFreq=affixBaseline('dotrate',4,false)*1.25;
 const a=segments('02A',4,{}),b=segments('02A',4,{dur:maxDur});
 assert.deepEqual(a.filter(e=>e.kind!=='orbitExit').map(e=>[e.kind,e.t]),b.filter(e=>e.kind!=='orbitExit').map(e=>[e.kind,e.t]));
 close(a.at(-1).t,3.5);close(b.at(-1).t,4.375);
 const counts=[{}, {dur:maxDur},{dotrate:maxFreq},{dur:maxDur,dotrate:maxFreq}].map(g=>segments('26B',3,g).filter(e=>e.kind==='dot').length);
 assert.deepEqual(counts,[4,4,5,6]);
});
