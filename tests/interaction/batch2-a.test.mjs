import test from 'node:test';
import assert from 'node:assert/strict';
import {getFixture,listFixtures,initialState,reduceState,sokobanSummary,trafficSummary,vehicleCells,games} from '../../src/interaction/challenge/batch2-a.mjs';
import {solve,stateKey} from '../../tools/interaction/batch2-a-witness.mjs';
const move=dir=>({type:'move',dir}),slide=(id,dir)=>({type:'slide',id,dir});
for(const key of listFixtures())test(key+' legal finite solution, actual occupancy, immutable inputs, reset',()=>{
 const f=getFixture(key),first=initialState(f),w=solve(f);assert.ok(w.actions?.length>=9);assert.equal(first.result,null);
 let s=first;for(const [i,a] of w.actions.entries()){
  const before=JSON.stringify(s),n=reduceState(f,s,a);assert.ok(n.last.accepted,[key,i,n.last.reason].join(':'));assert.equal(n.moves,i+1);assert.equal(JSON.stringify(s),before);
  if(f.gameId==='C02'){assert.equal(new Set(n.boxes.map(b=>b.pos.join(','))).size,n.boxes.length);assert.ok(!n.boxes.some(b=>b.pos.join(',')===n.player.join(',')));}
  else {const cells=n.vehicles.flatMap(vehicleCells).map(x=>x.join(','));assert.equal(new Set(cells).size,cells.length);}
  if(i<w.actions.length-1)assert.equal(n.status,'active');
  s=n;
 }
 assert.equal(s.result.success,true);assert.equal(reduceState(f,s,w.actions[0]),s);assert.deepEqual(initialState(f),first);
});
test('Sokoban wall, adjacent boxes, invalid walk, immutable rejection',()=>{
 const f=getFixture('C02-1:06'),s=initialState(f),wall=reduceState(f,s,move('left'));
 assert.equal(wall.moves,0);assert.equal(wall.last.accepted,false);assert.match(wall.last.reason,/牆/);assert.equal(stateKey(f,wall),stateKey(f,s));
 const s1=reduceState(f,s,move('right'));assert.equal(s1.last.accepted,true);
 // Explicit two-box and dead corner states as isolated authority tests, not browser wins.
 const chain={...s,player:[4,1],boxes:[{id:'a1',kind:'a',pos:[4,2]},{id:'a2',kind:'a',pos:[4,3]},{id:'a3',kind:'a',pos:[4,4]}]};
 const n=reduceState(f,chain,move('right'));assert.equal(n.last.accepted,false);assert.match(n.last.reason,/一次只能推一箱/);
 const dead={...s,boxes:[{id:'a1',kind:'a',pos:[1,1]},...s.boxes.slice(1)]};assert.equal(sokobanSummary(f,dead).dead.length,1);
 assert.equal(reduceState(f,s,{type:'move',dir:'diag'}),s);
});
test('Law material rule rejects blocked heavy rock but light crate can traverse muddy ground; wrong target not success',()=>{
 const f=getFixture('C02-2:30'),s=initialState(f),n=reduceState(f,s,move('left'));
 assert.equal(n.last.accepted,false);assert.match(n.last.reason,/泥地/);assert.equal(stateKey(f,n),stateKey(f,s));
 const light={...s,boxes:[{id:'b1',kind:'b',pos:[4,4]},{id:'a1',kind:'a',pos:[2,4]}]};
 assert.equal(reduceState(f,light,move('left')).last.accepted,true);
 const wrong={...s,boxes:f.goals.map((g,i)=>({id:'w'+i,pos:g.pos,kind:i===0?'a':'b'}))};
 assert.equal(sokobanSummary(f,wrong).matched,0);
});
test('Craft grate blocks pottery, not tool crate; compatible symbol matches',()=>{
 const f=getFixture('C02-2:27'),s=initialState(f);
 const moved={...s,player:[2,2]};const n=reduceState(f,moved,move('right'));assert.match(n.last.reason,/凸鐵網/);assert.equal(n.last.accepted,false);
 const alternative={...moved,boxes:[{id:'b1',pos:[2,3],kind:'b'},{id:'a1',pos:[4,4],kind:'a'}]};
 assert.equal(reduceState(f,alternative,move('right')).last.accepted,true);
});
test('Same-color crate matching is arbitrary in basic version',()=>{
 const f=getFixture('C02-1:36'),s=initialState(f),ordered=s.boxes.map((b,i)=>({...b,pos:f.goals[i].pos}));
 assert.equal(sokobanSummary(f,{...s,boxes:ordered.reverse()}).matched,f.goals.length);
});
test('C12 vehicle axis, obstacle, partial exit, wrong border, non-target cannot exit',()=>{
 const f=getFixture('C12-1:20'),s=initialState(f);
 const bad=reduceState(f,s,slide('T','up'));assert.equal(bad.last.accepted,false);assert.match(bad.last.reason,/只能左右/);
 const border=reduceState(f,s,slide('T','left'));assert.equal(border.last.accepted,false);assert.match(border.last.reason,/邊界/);
 const other=reduceState(f,s,slide('D','left'));assert.equal(other.last.accepted,true);
 const noExit=reduceState(f,other,slide('D','left'));assert.equal(noExit.last.accepted,false);assert.match(noExit.last.reason,/邊界/);
 const partial=reduceState(f,s,slide('T','right'));const blocked=reduceState(f,partial,slide('T','right'));assert.match(blocked.last.reason,/長幕架/);assert.equal(blocked.last.accepted,false);
 let z=s;const w=solve(f).actions;for(const a of w.slice(0,-1))z=reduceState(f,z,a);
 assert.equal(trafficSummary(f,z)[0].remaining,1);assert.equal(z.status,'active');
});
test('Dual exit first exit is not success, shared corridor changes actual occupied cells, fixed plinth',()=>{
 const f=getFixture('C12-2:33'),s=initialState(f);
 assert.match(reduceState(f,s,slide('T2','up')).last.reason,/固定柱/);
 let z=s,first=false;
 for(const a of solve(f).actions){z=reduceState(f,z,a);if(z.vehicles.length===s.vehicles.length-1&&!first){first=true;assert.equal(z.status,'active');assert.equal(trafficSummary(f,z).filter(x=>x.exited).length,1);}}
 assert.equal(first,true);assert.equal(z.result.success,true);
});
test('Every descriptor has two distinct legal-themed fixtures, white-language H1–H5',()=>{
 for(const g of games)for(const v of g.versions){assert.equal(v.themes.length,2);assert.notEqual(v.themes[0].label,v.themes[1].label);for(const t of v.themes){for(const k of ['goal','controls','success','failure','hint','demo','rules'])assert.ok(t.playerGuide[k]?.length);}}
});
test('Touch tap outside adjacent area is a real authority refusal, does not move or advance',()=>{
 const f=getFixture('C02-1:06'),s=initialState(f),bad=reduceState(f,s,{type:'tap',pos:[0,0]});
 assert.equal(bad.last.accepted,false);assert.match(bad.last.reason,/相鄰格/);assert.deepEqual(bad.last.position,[0,0]);assert.equal(stateKey(f,bad),stateKey(f,s));
 assert.deepEqual(reduceState(f,s,{type:'tap',pos:[2,2]}),reduceState(f,s,move('up')));
});
