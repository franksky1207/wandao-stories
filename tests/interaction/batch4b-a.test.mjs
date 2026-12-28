import test from 'node:test';import assert from 'node:assert/strict';
import {listFixtures,getFixture,initialState,reduce,tally,legalProposal,terms,marketHasLegalTrade} from '../../src/interaction/challenge/batch4b-a.mjs';
import {explore,witnessFor} from '../../tools/interaction/batch4b-a-witness.mjs';
for(const key of listFixtures())test(key+' finite legal success',()=>{
 const f=getFixture(key),x=explore(key);assert.ok(x.wins.length);let s=initialState(f);
 const before=structuredClone(s);
 function totals(s){const goods={};let cash=s.cash;for(const bag of [s.bag,...Object.values(s.traders).map(t=>t.stock)])for(const [k,n]of Object.entries(bag)){assert.ok(n>=0);goods[k]=(goods[k]||0)+n;}for(const t of Object.values(s.traders)){assert.ok(t.cash>=0);cash+=t.cash;}return {goods,cash};}
 for(const a of witnessFor(key)){let n=reduce(f,s,a);assert.equal(n.last.accepted,true);if(f.gameId==='C53')assert.deepEqual(totals(n),totals(before));s=n;}
 assert.equal(s.result.success,true);assert.deepEqual(reduce(f,s,{type:'submit'}),s);
});
test('階梯價格由自身成交量推進，拒絕不扣',()=>{const f=getFixture('C53-1:31'),s=initialState(f);
 let n=reduce(f,s,{type:'trade',id:'A'});assert.equal(terms(f,n,f.offers[0]).price,5);assert.equal(terms(f,n,f.offers[1]).price,3);assert.equal(n.cash,6);assert.equal(n.traders.A.cash,2);assert.equal(n.traders.A.stock.w,1);
 n=reduce(f,n,{type:'trade',id:'A'});const bad=reduce(f,n,{type:'trade',id:'D'});assert.equal(bad.last.accepted,false);assert.equal(bad.cash,n.cash);assert.deepEqual(bad.traders,n.traders);assert.deepEqual(bad.bag,n.bag);});
test('多物件易物原子拒絕、海洋多路',()=>{const f=getFixture('C53-2:27'),s=initialState(f),bad=reduce(f,s,{type:'trade',id:'B'});assert.equal(bad.last.accepted,false);assert.deepEqual(bad.traders,s.traders);assert.deepEqual(bad.bag,s.bag);const x=explore('C53-2:06');assert.ok(x.wins.some(w=>w.path.some(a=>a.id==='A')));assert.ok(x.wins.some(w=>w.path.some(a=>a.id==='C')));});
const actions=(f,ids)=>ids.reduce((s,id)=>reduce(f,s,id==='go'?{type:'submit'}:{type:'toggle',id}),initialState(f));
test('票數已達但否決仍失敗',()=>{const f=getFixture('C62-1:11'),s=actions(f,['H','S','L','go']);assert.equal(s.result.success,false);assert.equal(s.history[0].score,4);assert.ok(s.history[0].veto.length);});
test('跨輪鎖定及互斥、下一輪實際票權',()=>{const f=getFixture('C62-2:35'),s=actions(f,['L','O','go']);assert.equal(s.round,1);assert.deepEqual(s.committed,['L','O']);const r=reduce(f,s,{type:'toggle',id:'B'});assert.equal(r.last.accepted,false);assert.match(r.last.text,/互斥/);assert.deepEqual(r.committed,s.committed);const l=reduce(f,s,{type:'toggle',id:'O'});assert.equal(l.last.accepted,false);assert.deepEqual(l.committed,s.committed);const n=reduce(f,reduce(f,s,{type:'toggle',id:'P'}),{type:'submit'});assert.equal(n.result.success,false);assert.equal(n.history[1].score,1);});
test('非法提早提案、缺主條款、額度與附加上限',()=>{const f=getFixture('C62-2:36'),s=initialState(f);assert.equal(reduce(f,s,{type:'toggle',id:'P'}).last.accepted,false);assert.equal(reduce(f,s,{type:'submit'}).last.accepted,false);const n=actions(f,['T','V']);assert.equal(n.last.accepted,false);assert.deepEqual(n.selected,['T']);});

test('立即公開交易全部無法成交時真失敗並保留盤面',()=>{const f=getFixture('C53-2:27'),s=initialState(f),n=reduce(f,s,{type:'trade',id:'C'});assert.equal(n.status,'complete');assert.equal(n.result.success,false);assert.equal(marketHasLegalTrade(f,n),false);assert.match(n.result.reason,/已無任何可成交.*紅榫.*金扣/);assert.equal(n.bag.r,0);assert.equal(n.bag.s,1);assert.equal(n.traders.C.stock.r,2);});
