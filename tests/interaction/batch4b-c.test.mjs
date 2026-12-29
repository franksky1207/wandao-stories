import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games,listFixtures,getFixture,makePrototype} from '../../src/interaction/challenge/batch4b-c.mjs';
import {witnessFor,alternateFor,replay} from '../../tools/interaction/batch4b-c-witness.mjs';
const start=k=>({...makePrototype(k).initial(),status:'active'});
test('one official core, two versions, four natural academy pairs and H1–H5',()=>{assert.equal(games.length,1);assert.equal(games[0].versions.length,2);assert.equal(listFixtures().length,4);for(const v of games[0].versions){assert.equal(v.themes.length,2);for(const t of v.themes)for(const k of ['goal','controls','success','failure','rules','demo','hint'])assert.ok(t.playerGuide[k]);}});
for(const key of listFixtures())test(key+' actual legitimate success, second solution, skip animation equivalent',()=>{
 const f=getFixture(key),s=start(key),normal=replay(key,witnessFor(key)).state,alt=replay(key,alternateFor(key)).state,stepped=replay(key,witnessFor(key),{discrete:true}).state;
 assert.equal(normal.result?.success,true);assert.equal(alt.result?.success,true);assert.equal(stepped.result?.success,true);assert.deepEqual(normal,stepped);
 assert.equal(normal.blockedTotal,f.waves.flat().length);assert.equal(normal.breaches.length,0);assert.deepEqual(start(key),s);
 const hits=normal.events.filter(x=>x.kind==='blocked');assert.equal(new Set(hits.map(x=>x.round+':'+x.id)).size,hits.length);assert.ok(hits.every(x=>x.before===x.after+1&&x.after>=0));
});
test('same-tick order consumes actual one HP and leaves next ball moving; failure at model target',()=>{
 const key='C61-1:23',p=makePrototype(key);let s=p.reduce(start(key),{type:'place',node:'X'});s=p.reduce(s,{type:'launch'});s=p.reduce(s,{type:'step'});s=p.reduce(s,{type:'step'});assert.equal(s.barriers.X.hp,0);assert.equal(s.guests[0].status,'blocked');assert.equal(s.guests[1].status,'moving');assert.deepEqual(s.lastEvents.map(x=>[x.id,x.kind]),[['甲','blocked'],['乙','moved'],['丙','moved'],['丁','moved']]);
 s=p.reduce(s,{type:'resolve'});assert.equal(s.result.success,false);assert.match(s.feedback,/乙.*失守|乙.*展品靶/);assert.match(s.feedback,/耗盡/);assert.equal(s.breaches[0].id,'乙');
});
test('preset cannot stack, strong only allowed nodes and budget, removing refunds exactly, no building after launch',()=>{
 const key='C61-1:05',p=makePrototype(key),s=start(key),strong=p.reduce(s,{type:'tool',tool:'strong'});const wrong=p.reduce(strong,{type:'place',node:'C'});assert.match(wrong.feedback,/不能安裝/);assert.equal(wrong.budget,3);
 const x=p.reduce(strong,{type:'place',node:'X'}),stack=p.reduce(x,{type:'place',node:'X'}),poor=p.reduce(x,{type:'place',node:'G'});assert.match(stack.feedback,/疊放/);assert.match(poor.feedback,/只剩/);assert.equal(poor.budget,1);
 const remove=p.reduce(p.reduce(x,{type:'tool',tool:'remove'}),{type:'place',node:'X'});assert.equal(remove.budget,s.budget);assert.deepEqual(remove.barriers,{});
 const run=p.reduce(x,{type:'launch'}),deny=p.reduce(run,{type:'place',node:'Y'});assert.match(deny.feedback,/配置固定/);assert.deepEqual(deny.barriers,run.barriers);
});
for(const key of ['C61-2:22','C61-2:20'])test(key+' charge full really consumes resource, only one prep, depleted shield requires energy, waste creates true failure',()=>{
 const p=makePrototype(key),f=getFixture(key);let s=p.reduce(start(key),{type:'tool',tool:'charge'});s=p.reduce(s,{type:'place',node:'X'});assert.equal(s.budget,f.budget-1);assert.equal(s.barriers.X.hp,1);assert.match(s.feedback,/原本已滿/);
 const duplicate=p.reduce(s,{type:'place',node:'X'});assert.match(duplicate.feedback,/本輪已做/);assert.equal(duplicate.budget,s.budget);
 s=p.reduce(s,{type:'launch'});s=p.reduce(s,{type:'resolve'});assert.equal(s.barriers.X.hp,0);
 if(key.endsWith('20')){s=p.reduce(s,{type:'tool',tool:'strong'});s=p.reduce(s,{type:'place',node:'G'});s=p.reduce(s,{type:'launch'});s=p.reduce(s,{type:'resolve'});assert.equal(s.barriers.G.hp,0);assert.equal(s.budget,0);}
 s=p.reduce(s,{type:'tool',tool:'charge'});s=p.reduce(s,{type:'place',node:key.endsWith('20')?'G':'X'});assert.match(s.feedback,/能源不足/);s=p.reduce(s,{type:'launch'});s=p.reduce(s,{type:'resolve'});assert.equal(s.result.success,false);assert.ok(s.breaches.length);
});
