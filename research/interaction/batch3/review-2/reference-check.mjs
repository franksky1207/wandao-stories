/** Independent offline mathematical reference checks after first-play. No UI solver. */
import assert from 'node:assert/strict';
import {fixtureKeys,fixture,makePrototype as makeB,findMatches,resolveSwap,fullLines,checkLinePlacement,checkCoverPlacement,rotatePiece} from '../../../../src/interaction/challenge/batch3-b.mjs';
import {witnessFor as witnessB} from '../../../../tools/interaction/batch3-b-witness.mjs';
import {listFixtures,getFixture,makePrototype as makeC,diffSet,puzzleChecks,trackPosition} from '../../../../src/interaction/challenge/batch3-c.mjs';
import {witnessFor as witnessC} from '../../../../tools/interaction/batch3-c-witness.mjs';
const range=n=>Array.from({length:n},(_,i)=>i),sort=a=>[...a].sort((x,y)=>x-y),rows=[];
function matches(b,r,c){
 const h=new Set(),v=new Set();
 for(let y=0;y<r;y++)for(let x=0;x<c-2;x++){let i=y*c+x;if(b[i]&&b[i]===b[i+1]&&b[i]===b[i+2])for(let k=0;k<3;k++)h.add(i+k);}
 for(let x=0;x<c;x++)for(let y=0;y<r-2;y++){let i=y*c+x;if(b[i]&&b[i]===b[i+c]&&b[i]===b[i+2*c])for(let k=0;k<3;k++)v.add(i+k*c);}
 return {h,v,union:sort(new Set([...h,...v]))};
}
function refSwap(f,b,q,i,j){
 if(!b[i]||!b[j]||b[i]===b[j]||Math.abs(Math.floor(i/f.cols)-Math.floor(j/f.cols))+Math.abs(i%f.cols-j%f.cols)!==1)return null;
 b=b.slice();q=q.map(x=>x.slice());[b[i],b[j]]=[b[j],b[i]];const rounds=[];let achieved=false;
 while(true){let m=matches(b,f.rows,f.cols);if(!m.union.length)break;const counts={};for(const k of m.union)counts[b[k]]=(counts[b[k]]||0)+1;
  const before=b.slice(),removed=new Set(m.union),next=Array(b.length).fill(null);
  for(let x=0;x<f.cols;x++){
    const remaining=range(f.rows).map(y=>y*f.cols+x).filter(k=>b[k]&&!removed.has(k)).map(k=>b[k]);
    const add=q[x].splice(0,Math.min(q[x].length,f.rows-remaining.length)).reverse();
    const filled=[...add,...remaining];filled.forEach((v,y)=>next[(f.rows-filled.length+y)*f.cols+x]=v);
  }
  b=next;rounds.push({indices:m.union,before,after:b.slice(),by:counts});
  achieved=f.chain?f.chain.length<=rounds.length&&f.chain.every((g,k)=>(rounds[k].by[g.symbol]||0)>=g.quota):(counts[f.target]||0)>=f.quota&&(!f.needCross||[...m.h].some(k=>m.v.has(k)&&before[k]===f.target));if(achieved)break;
 }
 return rounds.length?{board:b,queues:q,rounds,achieved}:null;
}
function anchorCells(shape,i,reg){const x=i%reg.cols,y=Math.floor(i/reg.cols),cells=shape.map(([dy,dx])=>[y+dy,x+dx]);if(cells.some(([r,c])=>r<0||r>=reg.rows||c<0||c>=reg.cols))return null;return cells.map(([r,c])=>r*reg.cols+c);}
function refLines(board,f){const h=range(f.rows).filter(r=>board.slice(r*f.cols,(r+1)*f.cols).every(c=>c!=null)),v=range(f.cols).filter(c=>range(f.rows).every(r=>board[r*f.cols+c]!=null));const cells=range(board.length).filter(i=>h.includes(Math.floor(i/f.cols))||v.includes(i%f.cols));return{horizontal:h,vertical:v,cells};}
function refRotate(p,turn){
 const transform=([y,x])=>[[y,x],[x,-y],[-y,-x],[-x,y]][turn];
 const all=[...p.shape,...p.air].map(transform),y0=Math.min(...all.map(x=>x[0])),x0=Math.min(...all.map(x=>x[1]));
 const norm=pts=>pts.map(transform).map(([y,x])=>[y-y0,x-x0]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 return{shape:norm(p.shape),air:norm(p.air)};
}
for(const key of fixtureKeys){
 const f=fixture(key),p=makeB(key),w=witnessB(key);let s=p.initial(),checks=0,invalid=0;
 if(key.startsWith('C03')){
  const b=f.initial,q=f.queues;
  for(const i of range(b.length))for(const j of [i+1,i+f.cols].filter(x=>x<b.length)){
   const ref=refSwap(f,b,q,i,j),actual=resolveSwap(f,b,q,i,j);checks++;
   if(!ref){assert.equal(actual,null);invalid++;}else {
    assert.deepEqual(actual.board,ref.board);assert.deepEqual(actual.queues,ref.queues);assert.equal(actual.achieved,ref.achieved);assert.deepEqual(actual.rounds.map(({indices,before,after,by})=>({indices,before,after,by})),ref.rounds);
   }
  }
 }else if(key.startsWith('C24')){
  for(const a of w){
   if(a.type==='place'){
    for(const i of range(s.board.length)){
     const cells=anchorCells(f.groups[s.group][s.selected].shape,i,f),legal=cells!==null&&cells.every(k=>s.board[k]===null)&&!s.used.includes(s.selected);
     assert.equal(checkLinePlacement(f,s,s.selected,i).ok,legal);checks++;if(!legal)invalid++;
    }
    const cells=anchorCells(f.groups[s.group][s.selected].shape,a.i,f),board=s.board.slice();cells.forEach(i=>board[i]='new');assert.deepEqual(fullLines(board,f.rows,f.cols),refLines(board,f));checks++;
   }s=p.reduce(s,a);
  }
  assert(s.result?.success);
 }else{
  for(const [idx,part]of f.pieces.entries())for(const turn of range(4)){assert.deepEqual(rotatePiece(part,turn),refRotate(part,turn));checks++;}
  for(const a of w){
   if(a.type==='place'){
    const piece=refRotate(f.pieces[s.selected],s.turns[s.selected]);
    for(const [z,reg]of f.regions.entries())for(const i of range(reg.rows*reg.cols)){
      const cells=anchorCells(piece.shape,i,reg),air=anchorCells(piece.air,i,reg),occupied=s.placements.filter(x=>x&&x.zone===z),legal=!!cells&&!!air&&!s.placements[s.selected]&&cells.every(k=>!reg.holes.includes(k)&&!occupied.some(x=>x.cells.includes(k)))&&air.every(k=>reg.high.includes(k)&&!occupied.some(x=>x.air.includes(k)));
      assert.equal(checkCoverPlacement(f,s,s.selected,z,i).ok,legal);checks++;if(!legal)invalid++;
    }
   }s=p.reduce(s,a);
  }
  assert(s.result?.success);
  for(const [z,reg]of f.regions.entries()){const all=s.placements.filter(x=>x.zone===z).flatMap(x=>x.cells);assert.equal(new Set(all).size,all.length);assert.deepEqual(sort(all),range(reg.rows*reg.cols).filter(i=>!reg.holes.includes(i)));}checks++;
 }
 if(key.startsWith('C03')){s=w.reduce(p.reduce,s);assert(s.result?.success);}
 rows.push({key,checks,invalid,success:true});
}
function permutations(n,prefix=[],rest=range(n)){return rest.length?rest.flatMap(i=>permutations(n,[...prefix,i],rest.filter(j=>j!==i))):[prefix];}
for(const key of listFixtures()){
 const f=getFixture(key),p=makeC(key),w=witnessC(key),initial={...p.initial(),status:'active'};let checks=0,invalid=0;
 if(f.mode==='sort'){
  for(let cut=1;cut<=f.items.length;cut++){
   const route=f.items.map((x,i)=>i<cut?x.a:x.b),counts=[route.filter(x=>x===0).length,route.filter(x=>x===1).length],ok=counts.every((n,i)=>n===f.caps[i])&&f.items.every((x,i)=>!x.star||route[i]===1);
   let s=initial;for(const [i,side]of route.entries()){if(i===cut)s=p.reduce(s,{type:'switch'});s=p.reduce(s,{type:'sort',side});}
   assert.equal(s.result?.success===true,ok);checks++;if(!ok)invalid++;
  }assert.equal(p.reduce(initial,{type:'switch'}).switches,0);checks++;
 }else if(f.mode==='timed'){
  let s=initial,last=null,switches=0,pending=null,records=[];
  for(const a of w){if(a.type==='dispatch'){
    const it=f.items.find(x=>x.queue===a.queue&&!records.includes(x.id));assert(a.now>=it.arrival&&a.now+f.slotMs<=it.due);assert.equal(a.side,a.queue?it.b:it.a);assert(pending===null);if(last!==null&&a.queue!==last)switches++;assert(switches<=f.switchLimit);last=a.queue;pending={id:it.id,finish:a.now+f.slotMs};checks++;
   }else if(a.type==='tick'){assert(pending&&a.now>=pending.finish);records.push(pending.id);pending=null;checks++;}
   s=p.reduce(s,a);
  }assert(s.result?.success);assert.equal(records.length,f.items.length);
 }else if(f.mode==='diff'){
  const original=new Map(f.before.map(x=>[x.id,x])),found=new Set();
  for(const cur of f.after){const old=original.get(cur.id);for(const k of ['facing','material','pos'])if(old[k]!==cur[k])found.add(cur.id+':'+k);checks+=3;}
  assert.deepEqual([...found].sort(),diffSet(f).sort());
 }else if(f.mode==='track'){
  for(const t of f.tracks){for(const [idx,point]of t.path.entries()){const k=idx/(t.path.length-1);assert.deepEqual(trackPosition(t,k).map(Math.round),point);checks++;}}
  assert.equal(new Set(f.tracks.map(t=>t.end)).size,f.tracks.length);
 }else{
  let n=0;
  for(const map of permutations(f.people.length)){
   const truth=t=>t.equal?map[t.role]===t.object:map[t.role]!==t.object;
   const ok=f.proofs.every(truth)&&(f.mode!=='testimony'||f.statements.filter(truth).length===f.trueCount);
   assert.equal(puzzleChecks(f,map).success,ok);checks++;if(ok)n++;else invalid++;
  }assert(n>0);
 }
 assert(w.reduce(p.reduce,initial).result?.success);rows.push({key,checks,invalid,success:true});
}
console.log(JSON.stringify({rows,totalChecks:rows.reduce((n,r)=>n+r.checks,0),invalid:rows.reduce((n,r)=>n+r.invalid,0)},null,2));
