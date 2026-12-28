import assert from 'node:assert/strict';
import {listFixtures,getFixture,axisShift,slideTile,rollFaces,rollStep,goalState,makePrototype} from '../../../..//src/interaction/challenge/batch2-c.mjs';
import {witnessFor} from '../../../..//tools/interaction/batch2-c-witness.mjs';
const rows=[];
const pos={top:[0,0,1],bottom:[0,0,-1],north:[0,1,0],south:[0,-1,0],east:[1,0,0],west:[-1,0,0]};
const rotation=(v,d)=>{const [x,y,z]=v;switch(d){case 'R':return[z,y,-x];case 'L':return[-z,y,x];case 'U':return[x,z,-y];case 'D':return[x,-z,y];}};
function independentFaces(s,d){
 const dest={};
 for(const [name,vector] of Object.entries(pos)){
  const rotated=rotation(vector,d).join(',');
  const key=Object.keys(pos).find(k=>pos[k].join(',')===rotated);
  dest[key]=s[name];
 }
 return dest;
}
function independentStep(f,s,d){
 const [r,c]=[Math.floor(s.position/f.cols),s.position%f.cols], [rr,cc]=({U:[r-1,c],D:[r+1,c],L:[r,c-1],R:[r,c+1]})[d];
 if(rr<0||rr>=f.rows||cc<0||cc>=f.cols)return null;
 const p=rr*f.cols+cc;
 if(f.walls.includes(p))return null;
 const faces=independentFaces(s.faces,d);
 if(f.gates[p]&&f.gates[p]!==faces.bottom)return null;
 return {position:p,faces,visited:[...new Set([...s.visited,...(f.gates[p]?[p]:[])])]};
}
function independentAxis(f,board,axis,index,dir){
 if((axis==='r'?f.lockedRows:f.lockedCols).includes(index))return null;
 const matrix=Array.from({length:f.rows},(_,r)=>board.slice(r*f.cols,(r+1)*f.cols));
 if(axis==='r')dir>0?matrix[index].unshift(matrix[index].pop()):matrix[index].push(matrix[index].shift());
 else{
  const col=matrix.map(row=>row[index]);dir>0?col.unshift(col.pop()):col.push(col.shift());matrix.forEach((row,r)=>{row[index]=col[r]});
 }
 return matrix.flat();
}
function independentSlide(f,board,i){
 const b=board.indexOf('_');
 const ok=Math.abs(Math.floor(b/f.cols)-Math.floor(i/f.cols))+Math.abs(b%f.cols-i%f.cols)===1&&board[i]!=='#';
 if(!ok)return null;
 const out=board.slice();[out[i],out[b]]=[out[b],out[i]];return out;
}
const eq=(a,b)=>assert.deepEqual(a,b);
for(const key of listFixtures()){
 const f=getFixture(key),proto=makePrototype(key),w=witnessFor(key);
 let state={...proto.initial(),status:'active'},compared=0,reject=0;
 for(const a of w){
  if(f.mode==='axis'){
   for(const ax of ['r','c'])for(let i=0;i<(ax==='r'?f.rows:f.cols);i++)for(const d of [-1,1]){const x=independentAxis(f,state.board,ax,i,d),y=axisShift(f,state.board,ax,i,d);if(x)eq(x,y.board);else{assert(y.error);reject++}compared++;}
  }else if(f.mode==='slide'){
   for(let i=0;i<f.rows*f.cols;i++){const x=independentSlide(f,state.board,i),y=slideTile(f,state.board,i);if(x)eq(x,y.board);else{assert(y.error);reject++}compared++;}
  }else{
   for(const d of ['U','D','L','R']){const x=independentStep(f,state,d),y=rollStep(f,state,d);if(x){eq(x.faces,y.faces);eq(x.position,y.position);eq(x.visited,y.visited)}else{assert(y.error);reject++}compared++;}
  }
  const before=state;state=proto.reduce(state,a);assert(state.moves===before.moves+1);
 }
 assert(state.result?.success);
 if(f.mode!=='die')eq(state.board,f.target);
 else{eq(state.position,f.goal);eq(state.faces.top,f.goalTop);eq(state.faces.north,f.goalNorth);eq([...state.visited].sort((a,b)=>a-b),Object.keys(f.gates).map(Number).sort((a,b)=>a-b));}
 rows.push({key,witnessMoves:w.length,comparisons:compared,rejected:reject,success:true})
}
const initial={top:'1',bottom:'6',north:'2',south:'5',east:'3',west:'4'},canon=s=>Object.keys(pos).map(k=>s[k]).join(''),queue=[initial],seen=new Set([canon(initial)]);
for(let i=0;i<queue.length;i++)for(const d of ['L','R','U','D']){const a=independentFaces(queue[i],d),b=rollFaces(queue[i],d);eq(a,b);if(!seen.has(canon(a))){seen.add(canon(a));queue.push(a);}}
assert.equal(seen.size,24);console.log(JSON.stringify({rows,rigidOrientationCount:seen.size,rigidTransitions:seen.size*4},null,2));
