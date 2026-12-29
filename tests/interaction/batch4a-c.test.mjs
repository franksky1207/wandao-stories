import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games,listFixtures,getFixture,makePrototype,flowMass,flowGoal} from '../../src/interaction/challenge/batch4a-c.mjs';
import {witnessFor,replay,enumerateDemand} from '../../tools/interaction/batch4a-c-witness.mjs';
const start=key=>({...makePrototype(key).initial(),status:'active'}),solved=key=>replay(key,witnessFor(key));
test('one core, four named versions, eight distinct academy pairs, H1–H5',()=>{assert.equal(games.length,1);assert.equal(games[0].versions.length,4);assert.equal(listFixtures().length,8);for(const v of games[0].versions){assert.equal(v.themes.length,2);for(const t of v.themes)for(const f of ['goal','controls','success','failure','rules','demo','hint'])assert.ok(t.playerGuide[f]);}});
for(const key of listFixtures())test(key+' initial stable and actual authority legal witness',()=>{const s=start(key),r=solved(key);assert.equal(s.result,null);assert.equal(r.state.result?.success,true,key+JSON.stringify(r.trace.slice(-4)));assert.deepEqual(start(key),s);});
test('whole pieces: forbidden compatibility, insufficient capacity, no repeat / no partial allocation',()=>{
 const key='C22-1:06',p=makePrototype(key),s=start(key);let x=p.reduce(s,{type:'select',id:'箱乙'});x=p.reduce(x,{type:'allocate',side:1});assert.match(x.feedback,/相容/);assert.deepEqual(x.counts,[0,0]);x=p.reduce(x,{type:'select',id:'箱甲'});x=p.reduce(x,{type:'allocate',side:0});assert.match(x.feedback,/不可拆/);assert.deepEqual(x.counts,[0,0]);x=p.reduce(x,{type:'allocate',side:1});assert.deepEqual(x.counts,[0,3]);x=p.reduce(x,{type:'select',id:'箱甲'});assert.match(x.feedback,/已送出/);assert.deepEqual(x.counts,[0,3]);
 const other='C22-1:37',w=witnessFor(other),changed=[...w.slice(0,14),...['乾梁','濕梁','四聯','三聯','單甲'].flatMap((id,i)=>[{type:'select',id},{type:'allocate',side:[0,1,1,0,0][i]}])];assert.equal(replay(other,changed).state.result?.success,true);
});
test('09 cumulative per-round prefix: legal final not enough if earlier difference failed; input = stock + consumed',()=>{
 const key='C22-2:09',r=solved(key);assert.equal(r.state.input,r.state.stock.reduce((a,b)=>a+b,0)+r.state.consumed);assert.ok(r.state.history.every(h=>Math.abs(h.stock[0]-h.stock[1])<=2));
 const bad=replay(key,[{type:'batch',side:0},{type:'batch',side:0},{type:'batch',side:0}]);assert.equal(bad.state.result?.success,false);assert.match(bad.state.feedback,/往後補平/);
});
test('07 cumulative preserves first-round water and once-only before-round clear, conservation and wrong prefix',()=>{
 const key='C22-2:07',r=solved(key);assert.equal(r.state.input,r.state.stock.reduce((a,b)=>a+b,0)+r.state.consumed);assert.equal(r.state.consumed,1);
 let w=witnessFor(key),s=replay(key,w.slice(0,6)).state,p=makePrototype(key),d=p.reduce(s,{type:'clear',side:1});assert.match(d.feedback,/一次/);assert.deepEqual(d.stock,s.stock);
 let bad=replay(key,[{type:'select',id:'普通甲'},{type:'allocate',side:0},{type:'select',id:'普通乙'},{type:'allocate',side:0}]);assert.equal(bad.state.result.success,false);assert.match(bad.state.feedback,/前綴/);
});
for(const key of ['C22-3:05','C22-3:40'])test(key+' one edge per actual pulse, exact conservation, no sink overflow, destination compatibility',()=>{
 const f=getFixture(key),base=flowMass(start(key)),r=solved(key);assert.ok(r.trace.every(t=>JSON.stringify(t.mass)===JSON.stringify(base)));assert.ok(r.trace.every(t=>new Set(t.moves.map(m=>m.id)).size===t.moves.length));assert.equal(flowGoal(f,r.state),true);assert.ok(r.state.sinks.every((q,i)=>q.every(x=>f.sinks[i].accept.includes(x.type))));
});
test('flow blocked routes preserve in-transit identity, return requires feed off, alt toggles accepted routes only',()=>{
 const key='C22-3:40',p=makePrototype(key),s=start(key),a=p.reduce(s,{type:'gate',gate:'A',value:'stop'}),b=p.reduce(a,{type:'pulse'}),c=p.reduce(b,{type:'pulse'});assert.equal(c.a.length,1);assert.equal(c.source.length,5);assert.match(c.feedback,/關閉/);assert.deepEqual(flowMass(c),flowMass(s));
 const deny=p.reduce(c,{type:'return',from:'a'});assert.match(deny.feedback,/先停止/);
 const off=p.reduce(deny,{type:'feed'}),back=p.reduce(off,{type:'return',from:'a'});assert.equal(back.a.length,0);assert.equal(back.source.length,6);assert.deepEqual(flowMass(back),flowMass(s));
 const wrong=p.reduce(b,{type:'gate',gate:'A',value:'B'}),towardB=p.reduce(wrong,{type:'pulse'}),blocked=p.reduce(towardB,{type:'pulse'});assert.match(blocked.feedback,/不收/);assert.equal(blocked.b[0].type,'芽');assert.deepEqual(flowMass(blocked),flowMass(s));
});
for(const key of ['C22-4:16','C22-4:40'])test(key+' autonomous public choices, necessary vs optional, slot capacity and plausible wrong arrangement',()=>{
 const f=getFixture(key),r=solved(key);assert.ok(r.state.occupancy.every((v,i)=>v<=f.slots[i].capacity));assert.ok(r.state.visits.filter(v=>v.required).every(v=>v.slot!==null));assert.ok(enumerateDemand(key).length>=1);
 const wrong=key.endsWith('16')?['fish','shade']:['flat','slim'],bad=replay(key,[...wrong.map((service,slot)=>({type:'place',slot,service})),{type:'start'},...f.visitors.map(()=>({type:'visit'}))]);assert.equal(bad.state.result.success,false);assert.match(bad.state.feedback,/必要訪客/);assert.ok(bad.state.visits.some(v=>v.required&&v.slot===null));
 const p=makePrototype(key),x=p.reduce(p.reduce(start(key),{type:'place',slot:0,service:f.services[0].id}),{type:'place',slot:1,service:f.services[0].id});assert.deepEqual(x.slots.slice(0,2),[null,f.services[0].id]);const launched=p.reduce(x,{type:'start'});assert.match(p.reduce(launched,{type:'place',slot:0,service:f.services[0].id}).feedback,/不能搬動/);
});

test('C22 richer last-round allocations create real alternative correct subsets and a locally legal dead end',()=>{
 for(const key of ['C22-1:37','C22-1:06']){
 const f=getFixture(key),r=f.rounds.at(-1),valid=[];
 for(let mask=0;mask<(1<<r.items.length);mask++){let sum=[0,0],all=true;r.items.forEach((x,i)=>{const side=(mask>>i)&1;sum[side]+=x.size;if(!x.accept.includes(side))all=false;});if(all&&sum.every((x,i)=>x===r.cap[i]))valid.push(mask);}
 assert(valid.length>=2);assert(valid.length<2**r.items.length);
 // Select compatible smaller pieces into conflicting lanes; no arbitrary forced solution.
 const p=makePrototype(key),prefix=witnessFor(key).slice(0,key.endsWith('37')?14:7);let state=replay(key,prefix).state;assert.equal(state.round,f.rounds.length-1);
 const moves=key.endsWith('37')?[['三聯',1],['單甲',0],['乾梁',0],['濕梁',1]]:[['箱庚',0],['箱辛',1],['箱壬',0],['箱己',0],['箱戊',1]];
 for(const[id,side] of moves){state=p.reduce(state,{type:'select',id});state=p.reduce(state,{type:'allocate',side});}
 assert.equal(state.result?.success,false);
 }
});
