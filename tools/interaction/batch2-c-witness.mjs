/** M11 offline only. Inverse scramble for cyclic/sliding puzzles; finite BFS for dice.
 * No witness or solution is imported by the player runtime.
 */
import {getFixture,makePrototype,goalState,rollStep} from '../../src/interaction/challenge/batch2-c.mjs';
const cycle={
 'C23-1:27':[['c',2,-1],['r',2,-1],['c',0,1],['r',1,1]],
 'C23-1:09':[['c',2,-1],['r',0,1],['c',3,1],['r',1,-1],['c',0,-1]],
 'C23-2:07':[['c',0,-1],['r',0,-1],['c',3,1],['r',2,1],['c',1,-1]],
 'C23-2:15':[['c',3,1],['r',0,-1],['c',0,-1],['r',1,1]],
};
const slides={
 'C25-1:04':[6,3,4,7,8,5,2,1,4],
 'C25-1:09':[4,5,6,2,1,5,6,10,11],
 'C25-2:27':[9,8,4,0,1,2,6,10,11],
 'C25-2:14':[10,7,6,3,0,1,2,5,8,11],
 'C25-3:09':[1,0,3,4,7,8],
 'C25-3:28':[9,10,6,5,1,2,6,7,11],
};
export function diceSearch(key,{target='success'}={}){
 const f=getFixture(key),proto=makePrototype(key),start={...proto.initial(),status:'active'};
 const encode=s=>JSON.stringify([s.position,s.faces,s.visited.slice().sort((a,b)=>a-b)]);
 const queue=[{state:start,actions:[]}],seen=new Set([encode(start)]);
 for(let i=0;i<queue.length;i++){const {state,actions}=queue[i],g=goalState(f,state);
  if(target==='success'?g.success:target==='wrongGoal'?g.reached&&!g.success:false)return {actions,visitedStates:seen.size,state};
  for(const d of ['U','D','R','L']){
    const a={type:'roll',dir:d},step=rollStep(f,state,d);
    if(step.error){if(target==='gateReject'&&step.error.includes('底印門'))return {actions:[...actions,a],error:step.error,visitedStates:seen.size,state};continue;}
    const next=proto.reduce(state,a);
    if(seen.has(encode(next)))continue;seen.add(encode(next));if(next.status!=='complete'||target==='success')queue.push({state:next,actions:[...actions,a]});
  }
 }
 throw Error('No '+target+' path for '+key);
}
export function witnessFor(key){
 if(cycle[key])return cycle[key].map(([axis,index,dir])=>({type:'axis',axis,index,dir}));
 if(slides[key])return slides[key].map(index=>({type:'tile',index}));
 return diceSearch(key).actions;
}
export function replay(key,actions){
 const p=makePrototype(key),f=getFixture(key);let state={...p.initial(),status:'active'},trace=[];
 for(const action of actions){const before=state;state=p.reduce(state,action);trace.push({action,accepted:state.moves>before.moves,feedback:state.feedback,status:state.status});}
 return {state,trace,goal:goalState(f,state)};
}
