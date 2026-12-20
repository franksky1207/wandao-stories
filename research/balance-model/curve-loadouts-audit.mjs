// Proof for progression gates, legal crafting and lock transactions, with a finite fixed-seed draw sweep.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {makeCurveLoadout,CURVE_LOADOUT_IDS,CURVE_LOADOUT_METHODS,inventory} from './curve-loadouts.mjs';
import {affixBaseline, FORMAL_AFFIXES, effectiveGear} from './battle-integrated-model.mjs';
const paidCost = {iOrdinary:[3,0],iiOrdinary:[3,0],iiiFull:[3,0],iiiIVGear:[3,0],ivPartial:[3,0],
 ivInitial:[3,0],ivOrdinary:[3,0],ivMatched:[12,0],ivWash:[12,12],ivHigh:[30,48],ivPerfect:[0,0]};
const seeds=Array.from({length:384},(_,i)=>(Math.imul(i+701,0x9e3779b1)>>>0));
const fields=['hp','hpp','regen','onkill','dodge','crit','critd','dmg','typ','mob','boss','cd','qty','area','dur','reach','speed','summonrate','dotrate'];
const summary={};
const pool=(kind,main)=>FORMAL_AFFIXES.filter(x=>x.kind===kind&&!(main?x.pool==='副':x.pool==='主')).map(x=>x.id);
const interval=x=>{const a=[...x].sort((u,v)=>u-v), p=q=>a[Math.floor((a.length-1)*q)];return {n:a.length,p10:p(.1),p50:p(.5),p90:p(.9),min:a[0],max:a.at(-1),mean:a.reduce((s,v)=>s+v,0)/a.length};};
const eps=1e-9;
function validateItem(x) {
 assert.equal(x.lines.length,x.tier+1);assert.equal(x.lines[0].main,true);
 const subs=x.lines.slice(1);assert.equal(subs.length,new Set(subs.map(y=>y.id)).size);
 for(const [i,a] of x.lines.entries()) {
  assert.equal(a.main,i===0);
  assert.ok(pool(x.kind,i===0).includes(a.id));
  assert.ok(Math.abs(affixBaseline(a.id,x.tier,i===0)-a.baseline)<eps);
  assert.ok(a.value+eps>=.75*a.baseline&&a.value<=1.25*a.baseline+eps);
 }
}
function validate(x,id) {
 assert.equal(x.counts.activeByTier.reduce((a,b)=>a+b,0),64);
 assert.equal(x.counts.nonCombatByTier.reduce((a,b)=>a+b,0),16);
 assert.equal(x.slots.length,3);
 if (id.startsWith('iv')&&id!=='ivPartial') {assert.equal(x.counts.activeByTier[3],64);assert.equal(x.counts.nonCombatByTier[3],16);}
 if(id==='ivPartial')assert.deepEqual(x.counts.activeByTier,[0,0,32,32]);
 if(id==='iiiFull')assert.deepEqual(x.counts.activeByTier,[0,0,64,0]);
 if(id==='iiiIVGear'){assert.deepEqual(x.counts.activeByTier,[0,0,64,0]);assert.deepEqual(x.counts.nonCombatByTier,[0,0,13,3]);}
 for(const item of x.combat.items) {
  const permissions={...x.combat.ranks,...x.nonCombatRanks};
  assert.equal(Object.entries(permissions).filter(([k,v])=>k.startsWith(item.slice(0,2))&&v>=3).length,2);
  assert.equal(x.progress.storyByRoute[item],40);
 }
 for (const [id,t] of Object.entries({...x.combat.ranks,...x.nonCombatRanks})) {
  assert.equal(x.progress.storyByRoute[id],t*10);
  assert.ok(Object.values(x.progress.attainedStudy).every(v=>v>=[0,40,120,360,1080][t]));
 }
 const [craftN,washN]=paidCost[id];
 assert.equal(x.ledger.paidCraftTransactions,craftN);
 assert.equal(x.ledger.paidWashTransactions,washN);
 assert.equal(x.ledger.assumedRefund,0);
 const tally={};
 for(const t of x.ledger.record) {
  assert.ok(t.chosen>=0&&t.chosen<t.candidates.length);
  for(const a of t.candidates)validateItem(a);
  if(t.action==='craft'){
    assert.equal(t.candidates.length,x.combat.items.includes(({W:'20D',A:'23D',X:'27D'})[t.kind])?2:1);
    assert.equal(t.payment.length,3);
    for(const a of t.payment)assert.equal(a.original,t.tier*40);
  }else {
    assert.equal(t.candidates.length,x.combat.items.includes('21D')?3:2);
    assert.ok(t.locks.length<=4&&t.locks.length<t.candidates[0].lines.length);
    assert.equal(t.payment.length,2);
    const old=t.candidates[0];
    for(const other of t.candidates.slice(1)) {
      assert.deepEqual(other.lines.map(k=>[k.id,k.main]),old.lines.map(k=>[k.id,k.main]));
      for (const i of t.locks)assert.deepEqual(other.lines[i],old.lines[i]);
    }
    for(const a of t.payment)assert.equal(a.original,20*(1+t.locks.length*(t.locks.length+1)/4));
  }
  for(const a of t.payment){
    const [,source,discount]=(t.action==='wash'?inventory.wash:inventory[t.kind]).find(z=>z[0]===a.material);
    assert.equal(a.source,source);
    assert.equal(a.paid,(x.combat.items.includes(discount)?.75:1)*a.original);
    assert.ok(a.paid>0&&a.paid<=a.original);
    if(t.action==='craft')assert.ok(a.paid>.4*a.original);
    tally[a.material]=(tally[a.material]??0)+a.paid;
  }
 }
 assert.deepEqual(tally,x.ledger.materialPaid);
 for(const slot of x.slots)validateItem(slot.selected);
 const effective=effectiveGear(x.combat.gear);
 const hp=(1150+effective.effective.hp)*(1+effective.effective.hpp);
 return {quality:x.slots.flatMap(k=>k.selected.lines.map(a=>a.value/a.baseline)),hp,raw:x.combat.gear};
}
for(const id of CURVE_LOADOUT_IDS) {
 let allQuality=[], overall=[], hp=[], costs=[], hours=[];
 const rows=Object.fromEntries(fields.map(f=>[f,[]]));
 for(const seed of (id==='ivPerfect'?seeds.slice(0,1):seeds)){
  const x=makeCurveLoadout(id,seed), verified=validate(x,id);
  overall.push(verified.quality.reduce((n,a)=>n+a,0)/verified.quality.length);
  allQuality.push(...verified.quality);hp.push(verified.hp);
  costs.push(Object.values(x.ledger.materialPaid).reduce((n,a)=>n+a,0));
  hours.push(Math.max(0,...Object.values(x.ledger.perMaterialHours)));
  for(const f of fields)rows[f].push(verified.raw[f]??0);
  if (id==='ivWash')assert.deepEqual(x.slots.map(y=>y.initial),makeCurveLoadout('ivMatched',seed).slots.map(y=>y.selected));
 }
 summary[id]={method:CURVE_LOADOUT_METHODS[id],craftPaid:paidCost[id][0],washPaid:paidCost[id][1],
  individualAffixRatio:interval(allQuality),meanAffixRatioPerLoadout:interval(overall),maxHP:interval(hp),totalMaterialsPaid:interval(costs),
  concurrentPassiveHoursWithoutRefund:interval(hours),totals:Object.fromEntries(fields.map(f=>[f,interval(rows[f])]))};
}
assert.deepEqual(makeCurveLoadout('ivOrdinary',146),makeCurveLoadout('ivOrdinary',146));
assert.notDeepEqual(makeCurveLoadout('ivOrdinary',146).slots,makeCurveLoadout('ivOrdinary',147).slots);
assert.deepEqual(makeCurveLoadout('naked').combat.ranks,{});
assert.deepEqual(makeCurveLoadout('naked:07A').combat.ranks,{'07A':1});
assert.ok(Math.abs(summary.ivInitial.individualAffixRatio.mean-1)<.006);
assert.ok(summary.ivMatched.washPaid===0&&summary.ivWash.washPaid>0);
assert.equal(summary.ivPerfect.individualAffixRatio.p50,1.25);
const report={status:'研究選裝及進度證明，不是數值上限或正式戰鬥驗收。理論+25%不算實抽。',loads:CURVE_LOADOUT_IDS.length,stochasticBuildEvaluations:seeds.length*(CURVE_LOADOUT_IDS.length-1),theoreticalBoundEvaluations:1,pairing:'不同組共用相同的384個固定種子；不是3840個獨立帳號或正式玩家樣本。',seeds,summary};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([id,z])=>[id,[z.craftPaid,z.washPaid,z.meanAffixRatioPerLoadout.p50,z.maxHP.p50,z.totalMaterialsPaid.p50]])),null,2));
