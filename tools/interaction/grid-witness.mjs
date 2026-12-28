/** Offline M11: representative fixture witnesses and an independent enumerator
 * for binary boards. Never imported by runtime or published to player tools. */
import { listFixtures,getFixture,flipLamp,lampSuccess,rotatePipe,evaluatePipe } from '../../src/interaction/challenge/batch1-grid.mjs';
import { pathToFileURL } from 'node:url';
const PIPE_WITNESSES={
 'C05-1:04':[6,6,6,7,7,7,9,9,11,11,11,12,12,16,16,16],
 'C05-1:35':[2,2,2,4,4,4,6,6],
 'C05-2:05':[0,0,0,6,6,6,7,7,7,12,12,12,8,8,8,13,13,13,17,17,17,21,21,21],
 'C05-2:31':[6,6,6,7,7,7,9,9,12,12,12,17,17,17,19,19,22,22,22],
};
export function solveLamp(f){
 const allowed=f.initial.map((v,i)=>v!==null&&!f.locked.includes(i)?i:-1).filter(i=>i>=0);
 // This bounded exhaustive verifier is for batch1's small boards only.
 if(allowed.length>20)throw RangeError('離線小盤驗證上限20個操作格；後續正式大盤另作GF(2)工具');
 let shortest=null,solutions=0;
 for(let bits=0;bits<2**allowed.length;bits++){
  let state=[...f.initial],path=[];
  for(let j=0;j<allowed.length;j++)if(bits&(1<<j)){
   const i=allowed[j];path.push(i);state=flipLamp(f,state,i);
  }
  if(lampSuccess(f,state)){solutions++;if(!shortest||path.length<shortest.length)shortest=path;}
 }
 return {witness:shortest,solutions};
}
export function witnessFor(key){
 const f=getFixture(key);
 if(key.startsWith('C14'))return solveLamp(f).witness;
 return [...PIPE_WITNESSES[key]];
}
export function verifyAll(){
 return listFixtures().map(key=>{
  const f=getFixture(key),isLamp=key.startsWith('C14'), witness=witnessFor(key);
  let state=isLamp?f.initial:f.tiles;
  let legal=true;
  for(const i of witness){
   const next=isLamp?flipLamp(f,state,i):rotatePipe(state,i);
   if(state===next)legal=false;
   state=next;
  }
  const detail=isLamp?{matches:lampSuccess(f,state),solutions:solveLamp(f).solutions}:evaluatePipe(f,state);
  return {key,legal,moves:witness.length,witness,success:legal&&(isLamp?detail.matches:detail.success),detail};
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=verifyAll();
 console.log(JSON.stringify(result,null,2));
 if(result.some(r=>!r.success))process.exitCode=1;
}
