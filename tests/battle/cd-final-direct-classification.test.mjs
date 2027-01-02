import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,skillAffixSupport,FORMAL_AFFIXES,FORMAL_PLAYER_DAMAGE_SPEC,normalizeBuild} from '../../src/battle/engine/catalog.mjs';
import {createContext} from '../../src/battle/engine/model.mjs';
import {castSkill} from '../../src/battle/engine/skills.mjs';
import {formalParams} from '../../src/battle/engine/formal-stages.mjs';

const families=['P','S','T'];
const names={P:'直擊',S:'召喚',T:'持續'};
const roster=[[.38,.5],[.43,.55],[.48,.45],[.53,.5],[.43,.42],[.35,.35],[.35,.65],[.72,.5],[.56,.65],[.56,.35]];
const familyKey=fs=>families.filter(f=>fs.includes(f)).join('');
const fromSegments=s=>familyKey(s.segments.filter(x=>x.coefficientPct>0).map(x=>x.eventFamily));
function probe(s,{low=false,near=false,direct=false}={}){
 const p0=normalizeBuild({skills:{[s.id]:s.tier},nonCombatRanks:{'20N':1},equipment:[{kind:'W',tier:1,lines:[{id:'dmg',main:true,q:1},{id:direct?'typ':'boss',main:false,q:1}]}],spec:FORMAL_PLAYER_DAMAGE_SPEC});
 const ctx=createContext({params:formalParams,seed:1213,mode:'debug'});
 const p=ctx.addActor({...p0,hp:500,x:.3,y:.5});
 for(const [i,[x,y]] of (near?[[.31,.475]]:roster).entries())ctx.addActor({id:'e'+i,team:'enemy',kind:'enemy',x,y,hp:low&&i<4?50:100000,attack:0});
 ctx.skillCoverage=new Set();
 const roots=[];
 for(let n=0;n<(s.id==='31A'?3:1);n++){
  const root=ctx.newRoot(p,s.id);
  assert.ok(castSkill(ctx,p,s,root),s.effectId+' failed legal isolated cast');
  roots.push(root);
  ctx.runUntil(ctx.now+15);
 }
 assert.equal(ctx.metrics.skillUnsupported??0,0,s.effectId);
 const hits=ctx.getTrace().filter(e=>e.type==='hit'&&e.actual>0&&roots.includes(e.rootId));
 const heals=ctx.getTrace().filter(e=>e.type==='heal'&&e.actual>0&&roots.includes(e.rootId));
 return {hits,heals,visited:ctx.skillCoverage,casts:roots.length};
}
const aggregate={};
const add=(obj,k,n=1)=>obj[k]=(obj[k]??0)+n;
const nearExit=s=>s.id==='20A'&&s.tier===4;

test('direct damage: per-tier counts, family union and five later-tier additions are distinct queries',()=>{
 const counts=[0,0,0,0],byCategory={},segments={},byFamily=new Map();
 for(const s of catalog.skills){
  const expected=fromSegments(s),support=skillAffixSupport(s.effectId);
  assert.equal(support.hasDirectDamage,expected.includes('P'),s.effectId);
  assert.deepEqual([...support.damageTypes].sort(),[...expected].map(x=>names[x]).sort(),s.effectId);
  counts[s.tier-1]+=+support.hasDirectDamage;
  add(byCategory,expected||'heal');
  for(const x of s.segments)add(segments,x.coefficientPct>0&&families.includes(x.eventFamily)?x.eventFamily:(x.healMaxHpPct>0?'heal':'control'));
  if(!byFamily.has(s.id))byFamily.set(s.id,[]);
  byFamily.get(s.id)[s.tier-1]=expected;
 }
 assert.deepEqual(counts,[57,60,61,62]);
 assert.equal(counts.reduce((a,b)=>a+b,0),240);
 assert.deepEqual(byCategory,{P:206,PS:14,PT:20,S:6,T:2,heal:8});
 assert.deepEqual(segments,{P:641,S:80,T:90,heal:17,control:1});
 const directIds=[...byFamily].filter(([,r])=>r.some(x=>x.includes('P'))).map(([id])=>id);
 assert.equal(directIds.length,62);
 assert.deepEqual(FORMAL_AFFIXES.find(a=>a.id==='typ').affected,directIds);
 assert.deepEqual(Object.fromEntries([...byFamily].filter(([,r])=>!r[0].includes('P')&&r.some(x=>x.includes('P')))),{
  '10A':['S','PS','PS','PS'],
  '14A':['T','PT','PT','PT'],
  '18A':['S','S','PS','PS'],
  '20A':['S','S','S','PS'],
  '40A':['T','PT','PT','PT']
 });
 assert.deepEqual([...byFamily].filter(([,r])=>!r.some(x=>x.includes('P'))).map(([id])=>id),['09A','36A']);
 assert.deepEqual([...byFamily].reduce((o,[,r])=>(add(o,familyKey(r.join(''))||'heal'),o),{}),{P:51,PS:5,PT:6,heal:2});
 Object.assign(aggregate,{byTier:counts,stageCategories:byCategory,positiveSegments:segments});
});

test('all 256 tiers reproduce actual hit types; matched positive hits use typ only for direct',()=>{
 const visited=new Set(),eventCounts={},supportCounts={},mismatches=[];
 let cases=0,pairs=0,casts=0,healingTiers=0,totalCompared=0;
 for(const s of catalog.skills){
  const normal=probe(s),low=probe(s,{low:true}),extra=nearExit(s)?probe(s,{near:true}):null;
  const boosted=probe(s,{direct:true}),extraBoost=extra?probe(s,{near:true,direct:true}):null;
  const samples=[normal,low,...(extra?[extra]:[])];
  cases+=samples.length;
  casts+=[...samples,boosted,...(extraBoost?[extraBoost]:[])].reduce((sum,x)=>sum+x.casts,0);
  const actual=familyKey(samples.flatMap(x=>x.hits.map(h=>h.family)));
  const expected=fromSegments(s);
  assert.equal(actual,expected,s.effectId+' actual damage types');
  assert.equal(samples.some(x=>x.heals.length>0),!expected,s.effectId+' healing type');
  healingTiers+=+(!expected);
  add(supportCounts,actual||'heal');
  for(const a of samples){for(const k of a.visited)visited.add(k);for(const h of a.hits)add(eventCounts,h.family);}
  const cmp=(a,b)=>{
   pairs++;
   const key=e=>[e.t,e.family,e.targetId,e.segment,e.critical];
   assert.deepEqual(a.hits.map(key),b.hits.map(key),s.effectId+' changed hit stream');
   for(let i=0;i<a.hits.length;i++){
    const x=a.hits[i],y=b.hits[i],factor=x.family==='P'?1.075:1;
    if(Math.abs(y.raw-x.raw*factor)>1e-7)mismatches.push([s.effectId,x.family,x.raw,y.raw]);
    totalCompared++;
   }
   assert.deepEqual(a.heals.map(x=>x.raw),b.heals.map(x=>x.raw),s.effectId+' heal changed');
  };
  cmp(normal,boosted);if(extra)cmp(extra,extraBoost);
 }
 assert.equal(cases,513);
 assert.equal(pairs,257);
 assert.equal(healingTiers,8);
 assert.equal(visited.size,829);
 assert.deepEqual(supportCounts,{P:206,PS:14,PT:20,S:6,T:2,heal:8});
 assert.deepEqual(mismatches,[]);
 console.log(JSON.stringify({...aggregate,classificationCases:cases,pairedScenarios:pairs,isolatedRuns:cases+pairs,actualCasts:casts,segmentVisits:visited.size,healingTiers,positiveHitEvents:eventCounts,matchedPositiveHitComparisons:totalCompared}));
});
