import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listFixtures,getFixture,makePrototype,goalState,axisShift,slideTile,rollFaces,games} from '../../src/interaction/challenge/batch2-c.mjs';
import {witnessFor,replay,diceSearch} from '../../tools/interaction/batch2-c-witness.mjs';
const solved=key=>replay(key,witnessFor(key));
const start=key=>({...makePrototype(key).initial(),status:'active'});
test('3 core / 7 named versions / 14 academy pairs, unique keys and guides',()=>{
 assert.equal(games.length,3);assert.equal(games.flatMap(g=>g.versions).length,7);assert.equal(listFixtures().length,14);
 for(const g of games)for(const v of g.versions){assert.equal(v.themes.length,2);for(const t of v.themes)assert.ok(t.playerGuide.goal&&t.playerGuide.controls&&t.playerGuide.success&&t.playerGuide.failure&&t.playerGuide.demo&&t.playerGuide.hint);}
});
for(const key of listFixtures())test(key+' initial unsolved; actual legal witness; no injected success; reset fixture unchanged',()=>{
 const f=getFixture(key),initial=start(key);assert.equal(goalState(f,initial).success,false);const {state,trace,goal}=solved(key);
 assert.ok(trace.length>=3);assert.equal(goal.success,true);assert.equal(state.status,'complete');assert.equal(state.result.success,true);assert.ok(trace.every(t=>t.accepted||t.status==='complete'));assert.deepEqual(start(key),initial);
 if(f.mode!=='die'){assert.deepEqual(state.board,f.target);assert.equal(initial.board.slice().sort().join(''),state.board.slice().sort().join(''));}
});
test('C23: cyclic axis only, inverse moves, no tile swap, locked axes not locked tiles',()=>{
 for(const key of listFixtures().filter(k=>k.startsWith('C23'))){const f=getFixture(key),p=makePrototype(key),s=start(key),a=witnessFor(key)[0],m=p.reduce(s,a);assert.notDeepEqual(m.board,s.board);assert.deepEqual(p.reduce(m,{...a,dir:-a.dir}).board,s.board);assert.strictEqual(p.reduce(s,{type:'tile',index:0}),s);
  const i=f.lockedRows[0];if(i!==undefined){const deny=p.reduce(s,{type:'axis',axis:'r',index:i,dir:1});assert.deepEqual(deny.board,s.board);assert.equal(deny.moves,0);assert.match(deny.feedback,/鎖/);const c=[0,1,2,3].find(c=>c<f.cols&&!f.lockedCols.includes(c));const moved=axisShift(f,s.board,'c',c,1);assert.ok(moved.affected.includes(i*f.cols+c));}}
});
test('C25: one blank, only orthogonal neighbour, fixed obstacles immovable and identical symbols equivalent',()=>{
 for(const key of listFixtures().filter(k=>k.startsWith('C25'))){const f=getFixture(key),p=makePrototype(key),s=start(key),blank=s.board.indexOf('_');assert.equal(s.board.filter(x=>x==='_').length,1);const denied=p.reduce(s,{type:'tile',index:blank});assert.equal(denied.moves,0);assert.match(denied.feedback,/空位/);const locked=s.board.indexOf('#');if(locked!==-1){const d=p.reduce(s,{type:'tile',index:locked});assert.match(d.feedback,/固定/);assert.deepEqual(d.board,s.board);assert.equal(solved(key).state.board[locked],'#');}assert.ok(slideTile(f,s.board,witnessFor(key)[0].index).board);
 if(key.includes('C25-3'))assert.equal(goalState(f,{...s,board:f.target.slice()}).success,true);}
});
test('rigid cube: 24 attitudes, reverse every rotation, four turns return, faces remain unique/opposite',()=>{
 const f=getFixture('C59-1:20'),start=f.initialFaces,encode=s=>JSON.stringify(s),seen=new Set([encode(start)]),queue=[start];
 for(let i=0;i<queue.length;i++){const s=queue[i];assert.equal(new Set(Object.values(s)).size,6);
  for(const d of ['U','D','L','R']){const r=rollFaces(s,d),inverse={U:'D',D:'U',L:'R',R:'L'}[d];assert.deepEqual(rollFaces(r,inverse),s);let q=s;for(let k=0;k<4;k++)q=rollFaces(q,d);assert.deepEqual(q,s);assert.equal(Number(r.top)+Number(r.bottom),7);if(!seen.has(encode(r))){seen.add(encode(r));queue.push(r);}}
 }assert.equal(seen.size,24);
});
for(const key of listFixtures().filter(k=>k.startsWith('C59')))test(key+' goal reached but facing wrong not success; gates use post-roll bottom, denial leaves state',()=>{
 const wrong=diceSearch(key,{target:'wrongGoal'});assert.ok(wrong.actions.length);const wrongReplay=replay(key,wrong.actions);assert.match(wrongReplay.state.feedback,/已到終點/);assert.equal(wrongReplay.state.status,'active');assert.equal(wrongReplay.goal.success,false);
 const f=getFixture(key);if(Object.keys(f.gates).length){const reject=diceSearch(key,{target:'gateReject'});const before=replay(key,reject.actions.slice(0,-1)),after=replay(key,reject.actions);assert.equal(after.state.position,before.state.position);assert.deepEqual(after.state.faces,before.state.faces);assert.deepEqual(after.state.visited,before.state.visited);assert.equal(after.state.moves,before.state.moves);assert.match(after.state.feedback,/翻後底面/);assert.equal(solved(key).state.visited.length,Object.keys(f.gates).length);}
});
