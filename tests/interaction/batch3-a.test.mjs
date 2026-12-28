import test from 'node:test';
import assert from 'node:assert/strict';
import {getFixture,listFixtures,initialState,reduceState,allowedFirst,allowedSecond,matchCard,neighbors,clueAt,mineStats,lineStats,runs,games} from '../../src/interaction/challenge/batch3-a.mjs';
import {solve} from '../../tools/interaction/batch3-a-witness.mjs';
const start={type:'start'},card=index=>({type:'card',index}),mark=(index,value)=>({type:'mark',index,value}),reveal=index=>({type:'reveal',index}),flag=(index,weight=1)=>({type:'flag',index,weight});
const act=(f,s,...actions)=>actions.reduce((state,a)=>reduceState(f,state,a),s);
for(const key of listFixtures())test(key+' actual authority success via independent M11 witness and immutable transition',()=>{
 const f=getFixture(key),first=initialState(f),w=solve(f);let s=first;
 assert.ok(w.actions.length>=9);
 for(const [i,a] of w.actions.entries()){
  const before=JSON.stringify(s),n=reduceState(f,s,a);assert.equal(n.last.accepted,true,key+': '+i+' '+JSON.stringify(n.last));assert.equal(JSON.stringify(s),before);s=n;
  if(s.status==='complete')break;
 }
 assert.equal(s.result?.success,true);assert.deepEqual(initialState(f),first);
 assert.equal(reduceState(f,s,w.actions[0]),s);
 if(f.gameId==='C10')assert.equal(w.finalModelCount,1);
 if(f.gameId==='C13')assert.equal(w.inferred.length,f.rows*f.cols);
});
test('C06 preview is not playing; repeated/same card rejection does not spend; mismatch consumes exactly a turn and preserves cards',()=>{
 const f=getFixture('C06-1:34'),s=initialState(f),pre=reduceState(f,s,card(0));assert.equal(pre.tries,0);assert.equal(pre.phase,'preview');
 const begun=act(f,s,start,card(0)),same=reduceState(f,begun,card(0));assert.equal(same.tries,0);assert.match(same.last.text,/同一張/);
 const fail=reduceState(f,begun,card(1));assert.equal(fail.tries,1);assert.equal(fail.phase,'mismatch');assert.deepEqual([fail.first,fail.second],[0,1]);assert.match(fail.last.text,/不相配/);
 const third=reduceState(f,fail,card(2));assert.equal(third.tries,1);assert.deepEqual([third.first,third.second],[0,1]);
 const close=reduceState(f,third,{type:'continue'});assert.equal(close.first,null);assert.equal(close.second,null);assert.equal(close.tries,1);
});
test('C06 complement actual sign requirement and matched cards stay; final attempt can win',()=>{
 const f=getFixture('C06-1:18'),w=solve(f).actions;
 assert.equal(matchCard(f,0,8),true);assert.equal(matchCard(f,0,1),false);
 let s=initialState(f);for(const a of w.slice(0,3))s=reduceState(f,s,a);
 assert.equal(s.matched.length,2);assert.equal(s.tries,1);
 const retry=reduceState(f,s,card(w[1].index));assert.match(retry.last.text,/已配成/);assert.equal(retry.tries,1);
 const late={...s,tries:f.limit-(w.length-3)/2};s=late;
 for(const a of w.slice(3))s=reduceState(f,s,a);
 assert.equal(s.tries,f.limit);assert.equal(s.result.success,true);
});
test('C06 cross-side same-side refusal, first position retained',()=>{
 const f=getFixture('C06-2:18'),s=act(f,initialState(f),start,card(0)),n=reduceState(f,s,card(1));
 assert.equal(allowedSecond(f,s,1),false);assert.equal(n.tries,0);assert.equal(n.first,0);assert.match(n.last.text,/另一家店/);
 assert.equal(allowedSecond(f,s,4),true);
});
test('C06 chain true orthogonal restrictions, missed route can fail with budget remaining',()=>{
 const f=getFixture('C06-2:38');let s=act(f,initialState(f),start,card(0),card(7));
 assert.equal(s.tries,1);assert.equal(s.lastPair.length,2);assert.equal(allowedFirst(f,s,1),true);
 const refusal=reduceState(f,s,card(11));assert.equal(refusal.tries,1);assert.match(refusal.last.text,/上下左右/);
 // Actual sequence A→B→C→E→D on fixed preview; last D leaves F unreachably isolated.
 for(const [i,j]of [[1,11],[2,6],[9,4],[3,10]]){s=reduceState(f,s,card(i));s=reduceState(f,s,card(j));}
 assert.equal(s.result?.success,false);assert.match(s.result.reason,/接片/);assert.ok(s.tries<f.limit);
});
test('C06 use all attempts without success, final mismatch actual loss',()=>{
 const f=getFixture('C06-1:34');let s=reduceState(f,initialState(f),start);
 for(let i=0;i<f.limit;i++){s=act(f,s,card(0),card(1));if(i<f.limit-1)s=reduceState(f,s,{type:'continue'});}
 assert.equal(s.result.success,false);assert.equal(s.tries,f.limit);assert.match(s.result.reason,/尚有/);
});
test('C10 four and eight neighborhoods differ and weighted clues count actual weights',()=>{
 const f=getFixture('C10-2:03');assert.equal(neighbors(f,6).length,4);assert.equal(neighbors({...f,adjacency:8},6).length,8);assert.ok(!neighbors(f,6).includes(0));
 const w=getFixture('C10-2:30');assert.equal(clueAt(w,5),3);assert.deepEqual(mineStats(w),{count:4,light:2,heavy:2,safe:16,weight:6});
});
test('C10 flags are player notes, never success; actual unsafe click loses after taking flag off',()=>{
 const f=getFixture('C10-2:30'),s=initialState(f),i=2;let n=reduceState(f,s,flag(i,2));
 assert.equal(n.flags[i],2);assert.match(n.last.text,/推測/);assert.equal(n.status,'active');
 n=reduceState(f,n,reveal(i));assert.match(n.last.text,/先用旗標/);assert.equal(n.status,'active');
 n=act(f,n,flag(i,2),reveal(i));assert.equal(n.result.success,false);assert.equal(n.boom,i);assert.match(n.result.reason,/1 點/);
});
test('C10 public inspect, open tile flag refusal, flagging every mine does not clear board',()=>{
 const f=getFixture('C10-1:34'),s=initialState(f),i=f.opening[0];let n=reduceState(f,s,{type:'inspect',index:i});
 assert.equal(n.inspect,i);assert.match(n.last.text,/亮框/);assert.equal(n.moves,0);
 n=reduceState(f,n,flag(i));assert.equal(n.last.accepted,false);
 for(const k of Object.keys(f.hazards))n=reduceState(f,n,flag(Number(k)));
 assert.equal(n.status,'active');assert.equal(n.revealed.length,s.revealed.length);
});
test('C13 runs separate same color by blanks, different color can touch',()=>{
 assert.deepEqual(runs([1,1,0,1,2,2,null,1]),[[1,2],[1,1],[2,2],[1,1]]);
 assert.deepEqual(runs([1,1,2]),[[1,2],[2,1]]);
 assert.deepEqual(runs([0,null]),[]);
});
test('C13 fixed filled and blank anchors cannot change; hidden clue is null not false/match',()=>{
 const f=getFixture('C13-3:33'),s=initialState(f);assert.equal(s.marks[0],0);assert.equal(s.marks[10],1);
 let n=reduceState(f,s,mark(0,1));assert.match(n.last.text,/錨點/);assert.equal(n.marks[0],0);assert.equal(n.moves,0);
 n=reduceState(f,n,mark(10,0));assert.equal(n.marks[10],1);assert.equal(n.last.accepted,false);
 const stats=lineStats(f,n);assert.equal(stats.rowOk[1],null);assert.equal(stats.colOk[4],null);
});
test('C13 mark/erase and wrong line not terminal, no hidden-answer error or unnecessary fill crosses',()=>{
 const f=getFixture('C13-2:10'),s=initialState(f);let n=act(f,s,mark(0,2));assert.equal(n.status,'active');assert.equal(n.last.accepted,true);
 n=reduceState(f,n,mark(0,2));assert.equal(n.marks[0],null);
 n=reduceState(f,n,mark(0,0));assert.equal(n.marks[0],0);n=reduceState(f,n,mark(0,null));assert.equal(n.marks[0],null);
});
test('all 14 descriptor themes have specific H1–H5 text, 7 named versions, two academies each',()=>{
 assert.equal(games.length,3);assert.equal(games.flatMap(g=>g.versions).length,7);
 for(const g of games)for(const v of g.versions){assert.equal(v.themes.length,2);assert.notEqual(v.themes[0].label,v.themes[1].label);
 for(const t of v.themes)for(const k of ['goal','controls','success','failure','rules','demo','hint'])assert.ok(t.playerGuide[k]?.length);}
});
