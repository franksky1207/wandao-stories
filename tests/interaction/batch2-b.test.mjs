import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,fixtureKeys,games,makePrototype,slidePath,slideInitial,reduceSlide,slideGoals,mergeLine,compressedBoard,mergeGoals,mergeInitial,reduceMerge,canMergeMove,spawnIndex} from '../../src/interaction/challenge/batch2-b.mjs';
import {findWitness,replayWitness} from '../../tools/interaction/batch2-b-witness.mjs';
import {readFileSync} from 'node:fs';
const authority=JSON.parse(readFileSync(new URL('../../src/interaction/catalogue.json',import.meta.url),'utf8'));
test('all five named contracts and ten distinct eligible academy boards',()=>{
 assert.equal(fixtureKeys.length,10);assert.deepEqual(games.map(g=>g.id),['C16','C21']);
 for(const g of games){const row=authority.playgrounds.find(r=>r.id===g.id);assert.equal(g.name,row.name);assert.equal(g.versions.length,row.versions.length);for(const v of g.versions){const auth=row.versions.find(r=>r.id===v.id);assert.equal(v.name,auth.name);assert.equal(v.themes.length,2);for(const t of v.themes){assert(auth.applicableAcademies.includes(t.academyId));assert(['goal','controls','success','failure','rules','demo','hint'].every(k=>t.playerGuide[k]));}}}
});
for(const key of fixtureKeys)test(key+' offline legal success and unchanged initial across retries',()=>{
 const p=makePrototype(key),s=p.initial(),before=JSON.stringify(s);const w=findWitness(key);assert(w.moves>=5&&w.moves<=8);const final=replayWitness(key,w.actions);assert.equal(final.status,'complete');assert.equal(final.result.success,true);assert.equal(JSON.stringify(s),before);assert.deepEqual(p.initial(),s);assert.strictEqual(p.reduce(final,{type:'move',dir:'up'}),final);
});
test('C16 fixed path must slide all the way; merely crossing target fails',()=>{
 const f={cols:4,rows:3,blocks:[],start:[4],targets:[5],marks:[],quota:0,players:['滑件'],block:'樁'};
 const s=slideInitial(f);assert.deepEqual(slidePath(f,s.positions,0,'right'),[5,6,7]);
 const next=reduceSlide(f,s,{type:'move',dir:'right'});assert.equal(next.positions[0],7);assert.equal(next.status,'active');assert.match(next.feedback,/經過目標座但沒有停住/);
 const blocked=reduceSlide(f,next,{type:'move',dir:'right'});assert.equal(blocked.moves,next.moves);assert.equal(blocked.feedbackType,'error');
});
test('C16 borrowing is substantive and goals require both pieces; select alone is not a move',()=>{
 const f=fixture('C16-2:08'),s=slideInitial(f);const selected=reduceSlide(f,s,{type:'select',cell:0});assert.equal(selected.selected,1);assert.equal(selected.moves,0);
 const w=findWitness('C16-2:08'),p=makePrototype('C16-2:08');let state=p.initial(),borrow=false;
 for(const a of w.actions){state=p.reduce(state,a);if(state.feedback.includes('因亮晶座停在')||state.feedback.includes('因銀鏡座停在'))borrow=true;}
 assert(borrow);assert.equal(state.status,'complete');
 assert(!slideGoals(f,{positions:[f.targets[0],f.start[1]],visited:[]}).complete);
});
test('C16 collects along path once, needs quota plus exact finish',()=>{
 const f={cols:4,rows:2,blocks:[],start:[0],targets:[4],marks:[1,2],quota:2,players:['滑件'],mark:'印',block:'樁'};
 let s=slideInitial(f);s=reduceSlide(f,s,{type:'move',dir:'right'});assert.deepEqual(s.visited,[1,2]);assert.equal(s.status,'active');s=reduceSlide(f,s,{type:'move',dir:'left'});assert.equal(s.visited.length,2);s=reduceSlide(f,s,{type:'move',dir:'down'});assert.equal(s.result.success,true);
});
test('C21 canonical pairwise compression, no same-turn double merge',()=>{
 assert.deepEqual(mergeLine([2,2,4,0]),[4,4,0,0]);assert.deepEqual(mergeLine([2,2,2,2]),[4,4,0,0]);assert.deepEqual(mergeLine([4,0,4,8]),[8,8,0,0]);assert.deepEqual(mergeLine([2,4,2,4]),[2,4,2,4]);
 assert.deepEqual(compressedBoard([2,2,4,0,...Array(12).fill(0)],'right').slice(0,4),[0,0,4,4]);
});
test('C21 legal move spawns one piece at strict public order and invalid does not consume supply',()=>{
 for(const key of ['C21-1:21','C21-1:36']){
  const f=fixture(key),s=mergeInitial(f),a={type:'move',dir:'up'},c=compressedBoard(s.board,'up');const next=reduceMerge(f,s,a);assert.equal(next.nextIndex,1);assert.equal(next.spawn,spawnIndex(f,c));assert.equal(next.board[next.spawn],f.supply[0]);
  const still={...s,board:[2,0,0,0,...Array(12).fill(0)]},invalid=reduceMerge(f,still,{type:'move',dir:'left'});assert.equal(invalid.moves,still.moves);assert.equal(invalid.nextIndex,still.nextIndex);assert.deepEqual(invalid.board,still.board);assert.equal(invalid.feedbackType,'error');
 }
});
test('C21 target positions and dual goals true objective; terminal checkerboard has no moves',()=>{
 const f=fixture('C21-2:40'),b=Array(16).fill(0);b[1]=16;b[15]=8;assert.deepEqual(mergeGoals(f,b),[false,true]);b[0]=16;assert.deepEqual(mergeGoals(f,b),[true,true]);
 const stuck=[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];assert(!canMergeMove(stuck));
 // One empty square at top-left: moving right shifts a tile in, then the public first empty fills into a dead checkerboard.
 const finalFixture={initial:[0,4,2,4,...stuck.slice(4)],reverse:false,supply:[2],goals:[{value:32}]};
 // Move left: top row becomes 4 2 4 0; spawn 2 at final cell, alternating checkerboard.
 const base={...finalFixture,initial:[0,4,2,4,2,4,2,4,4,2,4,2,2,4,2,4]};
 const final=reduceMerge(base,mergeInitial(base),{type:'move',dir:'left'});assert.equal(final.status,'complete');assert.equal(final.result.success,false);assert.match(final.feedback,/16格都滿/);
});

test('C21 finite fixed supply exhausts without respawning; legal moves can continue',()=>{const f=fixture('C21-1:21'),s={...mergeInitial(f),nextIndex:f.supply.length};const next=reduceMerge(f,s,{type:'move',dir:'up'});assert.equal(next.moves,s.moves+1);assert.equal(next.nextIndex,f.supply.length);assert.equal(next.spawn,-1);assert.deepEqual(next.board,compressedBoard(s.board,'up'));assert.match(next.feedback,/用完/);});
