import test from 'node:test';import assert from 'node:assert/strict';
import {getFixture,listFixtures,initialState,reduce,advance,fits,rotateCells,GRAVITY_TICKS} from '../../src/interaction/challenge/batch5a-a.mjs';
import {witnessFor,replay} from '../../tools/interaction/batch5a-a-witness.mjs';
for(const key of listFixtures())test(key+' 真實落片見證且狀態一致',()=>{
 const f=getFixture(key),w=witnessFor(key),s=replay(key,w);
 assert.equal(s.result.success,true);assert.equal(s.lines,f.target);assert.equal(s.placed,f.pieces.length);
 let n=initialState(f);for(const a of w){n=reduce(f,n,a);if(n.piece)assert.equal(fits(f,n.board,n.piece),true);}
 const occupied=n.board.flat().filter(Boolean).length;
 const initial=f.base.join('').split('').filter(x=>x==='1').length;
 assert.equal(occupied,initial+4*n.placed-f.w*n.lines);
});
test('重力固定有效tick，分段與一次推進等價',()=>{
 for(const key of listFixtures()){const f=getFixture(key),s=reduce(f,initialState(f),{type:'start'});assert.equal(advance(f,s,GRAVITY_TICKS-1).piece.y,0);assert.equal(advance(f,s,GRAVITY_TICKS).piece.y,1);
 let x=s;for(let t=1;t<=113;t++)x=advance(f,x,t);assert.deepEqual(x,advance(f,s,113));}
});
test('未開始固定tick無效，旋轉碰牆／碰塊拒絕',()=>{const f=getFixture('C07-1:01'),a=initialState(f);assert.deepEqual(advance(f,a,10000),a);let s=reduce(f,a,{type:'start'});for(let i=0;i<8;i++)s=reduce(f,s,{type:'left'});assert.equal(s.piece.x,0);assert.equal(s.last.accepted,false);assert.equal(fits(f,s.board,s.piece),true);});
test('有限供件耗完未達目標是真失敗',()=>{const f=getFixture('C07-1:01');let s=reduce(f,initialState(f),{type:'start'});s=reduce(f,s,{type:'drop'});s=reduce(f,s,{type:'drop'});assert.equal(s.result.success,false);assert.match(s.result.reason,/供件已用完/);assert.equal(s.placed,2);assert.equal(s.board.flat().filter(Boolean).length,f.base.join('').split('1').length-1+8);});
test('堆頂出生被阻擋是真失敗，沒有非法落位',()=>{const f=getFixture('C07-2:31');let s=reduce(f,initialState(f),{type:'start'});while(s.status==='active'){if(s.piece.kind==='I'){s=reduce(f,s,{type:'rotate'});s=reduce(f,s,{type:'right'});}s=reduce(f,s,{type:'drop'});}assert.equal(s.result.success,false);assert.match(s.result.reason,/出生位置被/);assert.ok(s.placed<f.pieces.length);});
test('直接落下逐格檢查，不跨越封閉孔洞',()=>{const f=getFixture('C07-1:01');let s=reduce(f,initialState(f),{type:'start'});const p=s.piece;let y=p.y;while(fits(f,s.board,{...p,y:y+1}))y++;assert.ok(y<f.h-1);s=reduce(f,s,{type:'drop'});for(const [dx,dy] of p.cells)assert.equal(s.board[y+dy][p.x+dx],p.kind);});
test('90度四轉復原',()=>{const cells=[[0,0],[0,1],[0,2],[1,1]];let x=cells;for(let i=0;i<4;i++)x=rotateCells(x);assert.deepEqual(x,cells);});
