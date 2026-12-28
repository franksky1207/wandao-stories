import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games,listFixtures,getFixture,makePrototype,diffSet,trackPosition,puzzleChecks} from '../../src/interaction/challenge/batch3-c.mjs';
import {witnessFor,replay,enumeration} from '../../tools/interaction/batch3-c-witness.mjs';
const init=key=>({...makePrototype(key).initial(),status:'active'}),solved=key=>replay(key,witnessFor(key));
test('three cores, six named versions, twelve legal guides with H1–H5',()=>{
 assert.equal(games.length,3);assert.equal(games.flatMap(g=>g.versions).length,6);assert.equal(listFixtures().length,12);
 for(const g of games)for(const v of g.versions){assert.equal(v.themes.length,2);for(const t of v.themes)for(const k of ['goal','controls','success','failure','rules','demo','hint'])assert.ok(t.playerGuide[k]);}
});
for(const key of listFixtures())test(key+' pure authority legal witness and stable initial state',()=>{
 const start=init(key),r=solved(key);assert.equal(r.state.result?.success,true,key+JSON.stringify(r.trace));assert.deepEqual(init(key),start);assert.equal(start.result,null);
});
for(const key of listFixtures().filter(k=>k.startsWith('C52-1')))test(key+' premature switch, star wrong, wrong direction reject; only viable cut',()=>{
 const f=getFixture(key),p=makePrototype(key),s=init(key),bad=p.reduce(s,{type:'sort',side:1});assert.equal(bad.index,0);assert.match(bad.feedback,/只能送/);
 const pre=p.reduce(s,{type:'switch'});assert.match(pre.feedback,/第一件/);const early=p.reduce(p.reduce(s,{type:'sort',side:0}),{type:'switch'}),second=p.reduce(early,{type:'switch'});assert.equal(second.switches,1);assert.match(second.feedback,/用完/);
 const cuts=enumeration(key).cuts;assert.deepEqual(cuts.filter(x=>x.result?.success).map(x=>x.cut),[2]);assert.equal(cuts.find(x=>x.cut===f.items.length).result.success,false);assert.match(cuts.find(x=>x.cut===f.items.length).result.reason,/★/);
});
for(const key of listFixtures().filter(k=>k.startsWith('C52-2')))test(key+' slot atomic, deadlines exact and queue turn resource',()=>{
 const f=getFixture(key),p=makePrototype(key),s=init(key),start=p.reduce(s,{type:'start'});assert.equal(start.now,0);
 let q=p.reduce(start,{type:'dispatch',queue:0,side:f.items.find(x=>x.queue===0).a,now:0});assert.equal(q.pending.finish,5000);
 const dup=p.reduce(q,{type:'dispatch',queue:1,side:0,now:50});assert.equal(dup.pending.id,q.pending.id);assert.equal(dup.moves,q.moves);assert.match(dup.feedback,/正處理/);
 q=p.reduce(q,{type:'tick',now:5000});assert.equal(q.records.length,1);assert.equal(q.pending,null);
 q=p.reduce(q,{type:'dispatch',queue:1,side:f.items.find(x=>x.queue===1).b,now:5000});q=p.reduce(q,{type:'tick',now:8001});assert.equal(q.result.success,false);assert.match(q.feedback,/截止/);assert.match(q.feedback,/每件驗貨 5.0 秒/);assert.match(q.feedback,/最晚須於 3.0 秒/);
 const done=solved(key).state;assert.equal(done.records.length,f.items.length);assert.ok(done.records.every(r=>r.correct));assert.equal(done.switches,f.switchLimit);
});
test('C52-2: resource cap blocks extra context switches even with sufficient remaining time',()=>{
 const key='C52-2:21',p=makePrototype(key),f=getFixture(key);let s=p.reduce(init(key),{type:'start'});for(const [queue,side,now] of [[1,0,100],[0,1,5200],[1,1,10300]]){s=p.reduce(s,{type:'dispatch',queue,side,now});s=p.reduce(s,{type:'tick',now:now+f.slotMs});}const d=p.reduce(s,{type:'dispatch',queue:0,side:0,now:15400});assert.match(d.feedback,/換隊卡已用完/);assert.equal(d.pending,null);assert.equal(d.switches,2);
});
for(const key of listFixtures().filter(k=>k.startsWith('C58-1')))test(key+' exact state diff, occlusion irrelevant and failure preserves choices',()=>{
 const f=getFixture(key),p=makePrototype(key),s=init(key),a=p.reduce(s,{type:'side',value:true});assert.deepEqual(diffSet(f),diffSet(getFixture(key)));assert.equal(a.selected.length,0);
 const reject=p.reduce(s,{type:'submit'});assert.equal(reject.status,'active');assert.match(reject.feedback,/目前標記 0/);
 const diff=diffSet(f),wrong=f.before.flatMap(x=>['pos','facing','material'].map(k=>x.id+':'+k)).filter(k=>!diff.includes(k));const marks=[...diff.slice(1),wrong[0]];
 const r=replay(key,[...marks.map(k=>{const [id,attr]=k.split(':');return {type:'mark',id,attr};}),{type:'submit'}]).state;assert.equal(r.result.success,false);assert.deepEqual(r.selected,marks);assert.match(r.feedback,/1 項不符合/);
});
for(const key of listFixtures().filter(k=>k.startsWith('C58-2')))test(key+' continuous trajectories, seek/pause, real terminal identity not static color',()=>{
 const f=getFixture(key),p=makePrototype(key),s=init(key);assert.equal(new Set(f.tracks.map(t=>t.end)).size,f.tracks.length);for(const t of f.tracks){const a=trackPosition(t,0),b=trackPosition(t,1),n=trackPosition(t,.499),m=trackPosition(t,.501);assert.deepEqual(a,t.path[0]);assert.deepEqual(b,t.path.at(-1));assert.ok(Math.hypot(n[0]-m[0],n[1]-m[1])<5);}
 let out=p.reduce(s,{type:'play',now:10});out=p.reduce(out,{type:'tick',now:10+f.duration/2});assert.equal(out.playhead,.5);out=p.reduce(out,{type:'stop'});assert.equal(out.playing,false);out=p.reduce(out,{type:'tick',now:2*f.duration});assert.equal(out.playhead,.5);
 const wrong=replay(key,[{type:'seek',head:1},...Array.from({length:f.tracks.length},(_,i)=>({type:'assign',role:i,object:i})),{type:'submit'}]).state;assert.equal(wrong.result.success,false);assert.match(wrong.feedback,/身份/);
});
for(const key of listFixtures().filter(k=>k.startsWith('C70')))test(key+' independent full matching, uniqueness, duplicate rejection and no false success',()=>{
 const f=getFixture(key),p=makePrototype(key),all=enumeration(key);assert.equal(all.solutions.length,1);
 let s=p.reduce(init(key),{type:'assign',role:0,object:0});const duplicate=p.reduce(s,{type:'assign',role:1,object:0});assert.deepEqual(duplicate.assign,s.assign);assert.match(duplicate.feedback,/重複/);
 const wrong=replay(key,[...f.people.map((_,i)=>({type:'assign',role:i,object:i})),{type:'submit'}]).state;assert.equal(wrong.result.success,false);assert.equal(puzzleChecks(f,all.solutions[0]).success,true);
});
