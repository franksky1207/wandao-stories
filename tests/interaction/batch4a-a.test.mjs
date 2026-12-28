import test from 'node:test';
import assert from 'node:assert/strict';
import {getFixture,listFixtures,initialState,reduceState,edgeChoices,flowStats,pathComplete,channelStep,physical,layerOf,games} from '../../src/interaction/challenge/batch4a-a.mjs';
import {solve,reverseRoutes} from '../../tools/interaction/batch4a-a-witness.mjs';
const edge=id=>({type:'edge',id}),cell=(index,select=false)=>({type:'cell',index,select}),act=(f,s,...moves)=>moves.reduce((q,a)=>reduceState(f,q,a),s);
const idx=(r,c,cols=5)=>(r-1)*cols+c-1;
for(const key of listFixtures())test(key+' actual legal witness through authority, immutable input, reset and terminal protection',()=>{
 const f=getFixture(key),first=initialState(f),w=solve(f),old=JSON.stringify(first);let s=first;
 for(const [i,a]of w.actions.entries()){
  const before=JSON.stringify(s),n=reduceState(f,s,a);
  assert.ok(n.last?.accepted,key+' '+i+' '+n.last?.text);assert.equal(JSON.stringify(s),before);s=n;
  if(i<w.actions.length-1)assert.equal(s.status,'active');
 }
 assert.equal(s.result.success,true);assert.equal(JSON.stringify(first),old);assert.deepEqual(initialState(f),first);assert.equal(reduceState(f,s,w.actions[0]),s);
 if(f.gameId==='C04')assert.equal(new Set(s.used).size,f.edges.length);
 else{const st=flowStats(f,s);assert.equal(st.filled,st.total);assert.equal(st.done,f.pairs.length);}
});
test('C04 actual edge must meet current, repeat denied without state change, premature bridge chain terminal loss',()=>{
 const f=getFixture('C04-1:37'),s=initialState(f),r=reduceState(f,s,edge('HI'));
 assert.equal(r.used.length,0);assert.match(r.last.text,/不接/);
 let n=act(f,s,edge('BD'));assert.equal(n.current,'D');const repeat=reduceState(f,n,edge('BD'));assert.equal(repeat.used.length,1);assert.match(repeat.last.text,/已走/);
 n=act(f,n,edge('DE'),edge('EG'),edge('GH'),edge('HI'),edge('IG'));assert.equal(n.result.success,false);assert.equal(n.used.length,6);assert.match(n.result.reason,/還有 3/);assert.equal(n.current,'G');
});
test('C04 independent parallel-edge ids are not merged and crossing non-node cannot be selected as destination',()=>{
 const f=getFixture('C04-2:37'),s=initialState(f),n=reduceState(f,s,edge('AB1'));
 assert.equal(n.current,'A');assert.ok(edgeChoices(f,n).some(e=>e.id==='AB2'));assert.ok(!edgeChoices(f,n).some(e=>e.id==='AB1'));
 const m=reduceState(f,n,edge('AB2'));assert.equal(m.current,'B');assert.deepEqual(m.used,['AB1','AB2']);
 const f2=getFixture('C04-2:15'),q=initialState(f2);assert.equal(f2.nodes.length,6);assert.ok(!f2.nodes.some(n=>n.id==='cross'));assert.match(reduceState(f2,q,edge('BE')).last.text,/不接/);
});
test('C11 no jumping or stealing other endpoint, legal backtracking/clear preserves unrelated paths',()=>{
 const f=getFixture('C11-1:14');let s=reduceState(f,initialState(f),cell(0));
 const skip=reduceState(f,s,cell(idx(4,4)));assert.match(skip.last.text,/不能跳格/);assert.equal(skip.paths.A.length,1);
 s=act(f,s,cell(idx(1,2)));const wrong=reduceState(f,s,cell(idx(2,2)));assert.match(wrong.last.text,/不是目前/);assert.equal(wrong.paths.B.length,0);
 s=act(f,s,cell(idx(1,1)));assert.equal(s.paths.A.length,1);
 s=act(f,s,cell(idx(1,2)),{type:'undo'});assert.equal(s.paths.A.length,1);
 s=act(f,s,cell(idx(2,2),true));assert.equal(s.selected,'B');assert.equal(s.paths.A.length,1);
 s=reduceState(f,s,{type:'clear'});assert.equal(s.paths.B.length,0);assert.equal(s.paths.A.length,1);
});
test('C11 all pairs connected with empty cells is not success; player can rework any path',()=>{
 const f=getFixture('C11-1:14');let s=initialState(f);
 const routes=[[11,12,13,23],[22,32,33,34,35],[45,55]];
 for(const r of routes){for(const [i,x]of r.entries())s=reduceState(f,s,cell(idx(Math.floor(x/10),x%10),i===0));}
 const stats=flowStats(f,s);assert.equal(stats.done,3);assert.ok(stats.filled<stats.total);assert.equal(s.status,'active');
 const q=reduceState(f,s,cell(idx(1,1),true));assert.equal(q.paths.A.length,1);assert.ok(pathComplete(f,f.pairs[1],q.paths.B));
});
test('C11 bridge upper crossing and lower crossing are independent; turn in bridge, same-layer collision rejected',()=>{
 const f=getFixture('C11-2:31');let s=act(f,initialState(f),cell(idx(3,2),true),cell(idx(3,3)));
 assert.equal(s.paths.A.at(-1),idx(3,3)+':h');
 const turn=reduceState(f,s,cell(idx(4,3)));assert.match(turn.last.text,/不能在橋內轉彎/);assert.equal(turn.paths.A.length,2);
 s=act(f,s,cell(idx(3,4)),cell(idx(3,5)),cell(idx(1,3),true),cell(idx(2,3)),cell(idx(3,3)));
 assert.equal(s.paths.B.at(-1),idx(3,3)+':v');assert.equal(flowStats(f,s).occupied.get(idx(3,3)+':h'),'A');assert.equal(flowStats(f,s).occupied.get(idx(3,3)+':v'),'B');
 const wrong=reduceState(f,s,cell(idx(3,4)));assert.match(wrong.last.text,/不能在橋內轉彎/);
 // isolated same-layer state, normal player authority route would also reject.
 const q={...initialState(f),selected:'D',paths:{...initialState(f).paths,A:[String(idx(3,3))+':h'],D:[String(idx(3,2))]}};
 const collision=reduceState(f,q,cell(idx(3,3)));assert.match(collision.last.text,/已被/);
});
test('C11 all legally connected pairs in any chosen order and reversed endpoints can win',()=>{
 for(const key of Object.keys(reverseRoutes)){
  const f=getFixture(key);let s=initialState(f);
  for(const p of [...f.pairs].reverse()){
   const route=[...reverseRoutes[key][p.id]].reverse();
   for(const [i,x]of route.entries())s=reduceState(f,s,cell(idx(+x[0],+x[1],f.cols),i===0));
  }
  assert.equal(s.result?.success,true,key);
 }
});
test('four named versions and eight natural representative theme fixtures have H1–H5',()=>{
 assert.equal(games.length,2);assert.equal(games.flatMap(g=>g.versions).length,4);
 for(const g of games)for(const v of g.versions){assert.equal(v.themes.length,2);assert.notEqual(v.themes[0].label,v.themes[1].label);
 for(const t of v.themes)for(const k of ['goal','controls','success','failure','rules','demo','hint'])assert.ok(t.playerGuide[k]?.length);}
});
