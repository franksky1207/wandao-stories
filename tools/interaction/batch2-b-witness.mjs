/** Offline only (M11): exact legal action witnesses, never imported by the runtime. */
import {fixture,fixtureKeys,makePrototype,slidePath,slideGoals,mergeGoals} from '../../src/interaction/challenge/batch2-b.mjs';
const directions=['up','right','down','left'];
function stateKey(s,slide){return slide?JSON.stringify([s.positions,[...s.visited].sort((a,b)=>a-b)]):JSON.stringify([s.board,s.nextIndex]);}
export function findWitness(key,{maxStates=300000}={}){
 const f=fixture(key),prototype=makePrototype(key),slide=key.startsWith('C16');
 const start=prototype.initial();const queue=[{state:start,actions:[]}],seen=new Set([stateKey(start,slide)]);
 for(let head=0;head<queue.length&&head<maxStates;head++){
  const {state:s,actions}=queue[head];if(s.status==='complete'){if(s.result.success)return {key,actions,visitedStates:seen.size,moves:s.moves,final:slide?{positions:s.positions,marks:s.visited}:{board:s.board}};continue;}
  for(let which=0;which<(slide?s.positions.length:1);which++)for(const dir of directions){
   if(slide&&!slidePath(f,s.positions,which,dir).length)continue;
   const a={type:'move',dir};const select=slide?{type:'select',cell:s.positions[which]}:null;
   const selected=slide?prototype.reduce(s,select):s;const next=prototype.reduce(selected,a);
   if(next.moves===s.moves)continue;
   const encoded=stateKey(next,slide);if(seen.has(encoded))continue;
   seen.add(encoded);queue.push({state:next,actions:[...actions,...(slide?[select]:[]),a]});
  }
 }
 throw Error('No witness for '+key+' within state limit; searched '+seen.size);
}
export function replayWitness(key,actions){
 const p=makePrototype(key);return actions.reduce(p.reduce,p.initial());
}
if(process.argv[1]?.endsWith('batch2-b-witness.mjs'))console.log(JSON.stringify(fixtureKeys.map(key=>findWitness(key)),null,2));
