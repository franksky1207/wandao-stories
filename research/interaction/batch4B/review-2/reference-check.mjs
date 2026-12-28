// Independent audit of finite fictional board/card resources, no real-world counterpart.
import assert from 'node:assert/strict';
import {getFixture as marketFixture,listFixtures as marketKeys,initialState,reduce,tally} from '../../../../src/interaction/challenge/batch4b-a.mjs';
import {getDraftFixture,listDraftFixtures,createDraftState,reduceDraft} from '../../../../src/interaction/challenge/batch4b-d.mjs';
import {getFixture as boardFixture,listFixtures as boardKeys,makePrototype} from '../../../../src/interaction/challenge/batch4b-c.mjs';
import {witnessFor as boardWitness,alternateFor} from '../../../../tools/interaction/batch4b-c-witness.mjs';
const rows=[];
for(const key of marketKeys()){
 const f=marketFixture(key);
 if(f.gameId==='C53'){
  const initial=initialState(f),quant=s=>Object.fromEntries(Object.keys(f.items).map(k=>[k,(s.bag[k]||0)+Object.values(s.traders).reduce((t,x)=>t+(x.stock[k]||0),0)])),quantity=quant(initial);
  const available=s=>Object.fromEntries(f.offers.map(o=>[o.id,!!((o.prices.length?s.traders[o.id].used<o.prices.length:s.traders[o.id].used===0)&&s.cash>=(o.prices[s.traders[o.id].used]??0)&&Object.entries(o.take).every(([k,n])=>(s.bag[k]||0)>=n)&&Object.entries(o.prices.length?{[Object.keys(o.give)[0]]:1}:o.give).every(([k,n])=>(s.traders[o.id].stock[k]||0)>=n))]));
  const seen=new Set();let edges=0,rejections=0,wins=0,dead=0;
  function check(s){
   const sig=JSON.stringify([s.bag,s.cash,s.traders]);if(seen.has(sig))return;seen.add(sig);
   assert.deepEqual(quant(s),quantity);assert.equal(s.cash+Object.values(s.traders).reduce((t,x)=>t+x.cash,0),f.cash);
   const ok=Object.entries(f.goal).every(([k,n])=>(s.bag[k]||0)>=n)&&s.cash>=f.minCash;
   if(s.result){assert.equal(s.result.success,ok);if(ok)wins++;else dead++;return;}
   if(!Object.values(available(s)).some(Boolean)){dead++;}
   for(const o of f.offers){
    edges++;const before=structuredClone(s),n=reduce(f,s,{type:'trade',id:o.id});
    if(!available(s)[o.id]){assert.deepEqual([n.cash,n.bag,n.traders],[s.cash,s.bag,s.traders]);rejections++;continue}
    assert.ok(n.last.accepted);assert.deepEqual(s,before);assert.equal(n.traders[o.id].used,s.traders[o.id].used+1);assert.deepEqual(quant(n),quantity);
    assert.ok(n.cash>=0&&Object.values(n.bag).every(v=>v>=0));check(n);
   }
  }check(initial);rows.push({key,states:seen.size,edges,rejections,wins,dead});
 }else{
  let checks=0;
  for(let round=0;round<f.rounds.length;round++)for(let mask=0;mask<2**f.cards.length;mask++){
   const ids=f.cards.filter((c,i)=>(mask>>i)&1).map(c=>c.id),selected=new Set(ids);
   const scores=f.rounds[round].people.map(p=>({score:p.all.every(x=>selected.has(x))&&(!p.any.length||p.any.some(x=>selected.has(x)))&&!p.not.some(x=>selected.has(x))?p.weight:0,veto:p.veto.some(x=>selected.has(x))}));
   const got=tally(f,{round},ids);assert.equal(got.score,scores.reduce((n,p)=>n+p.score,0));assert.equal(got.veto.length,scores.filter(x=>x.veto).length);checks++;
  }rows.push({key,checks});
 }
}
for(const key of listDraftFixtures()){
 const f=getDraftFixture(key);let edges=0,negative=0,wins=0,losses=0;
 function check(s){
  const all=[...s.pool,...s.bans.player,...s.bans.opponent,...s.picks.player,...s.picks.opponent];assert.equal(new Set(all).size,f.cards.length);assert.equal(all.length,f.cards.length);
  if(s.status!=='active'){const tags=s.picks.player.flatMap(id=>f.cards.find(c=>c.id===id).tags);const win=f.goals.every(g=>tags.includes(g));assert.equal(s.result.success,win);assert.equal(s.picks.player.length,3);if(win)wins++;else losses++;return;}
  const unavailable=f.cards.find(c=>!s.pool.includes(c.id));if(unavailable){const n=reduceDraft(f,s,{type:'choose',id:unavailable.id});assert.deepEqual([n.pool,n.picks,n.bans],[s.pool,s.picks,s.bans]);negative++}
  for(const id of s.pool){const rank=s.phase==='ban'?f.banOrder:f.draftOrder,remain=s.pool.filter(x=>x!==id),opp=rank.find(x=>remain.includes(x)),field=s.phase==='ban'?'bans':'picks';
   const n=reduceDraft(f,s,{type:'choose',id});assert.equal(n[field].opponent.at(-1),opp);assert.deepEqual(n.pool,remain.filter(x=>x!==opp));edges++;check(n)}
 }check(createDraftState(f));rows.push({key,edges,negative,wins,losses});
}
for(const key of boardKeys()){
 const f=boardFixture(key),p=makePrototype(key);let checks=0;
 for(const actions of [boardWitness(key),alternateFor(key)]){
  let s=p.initial();
  for(const a of actions){
   if(a.type==='resolve'){
    while(s.phase==='running'){
     const previous=structuredClone(s),expected=structuredClone(previous.barriers),events=[];
     for(const g of previous.guests){if(g.status!=='moving')continue;const node=g.path[g.position+1],q=expected[node];let kind='moved';if(q?.hp>0){q.hp--;kind='blocked';}else if(f.nodes.find(x=>x.id===node).goal)kind='breached';events.push([g.id,node,kind]);}
     s=p.reduce(s,{type:'step'});assert.deepEqual(s.barriers,expected);assert.deepEqual(s.lastEvents.map(e=>[e.id,e.node,e.kind]),events);assert.equal(s.budget,previous.budget);checks++;
    }
   }else{s=p.reduce(s,a);assert.ok(s.budget>=0&&Object.values(s.barriers).every(q=>q.hp>=0&&q.hp<=q.cap));checks++}
  }
  assert.equal(s.result.success,true);
 }rows.push({key,checks});
}
console.log(JSON.stringify(rows,null,2));
