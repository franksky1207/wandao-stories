// M11 offline finite state exploration. Never shipped to player.
import {listFixtures,getFixture,initialState,reduce} from '../../src/interaction/challenge/batch4b-a.mjs';
import {fileURLToPath} from 'node:url';
const keyState=s=>JSON.stringify(s.traders?{bag:s.bag,cash:s.cash,traders:s.traders}:{round:s.round,selected:[...s.selected].sort(),committed:[...s.committed].sort(),status:s.status});
export function explore(key){
 const f=getFixture(key),start=initialState(f),queue=[[start,[]]],seen=new Set([keyState(start)]),wins=[],losses=[];
 for(let i=0;i<queue.length;i++){
  const [s,path]=queue[i];
  const actions=f.gameId==='C53'?f.offers.map(o=>({type:'trade',id:o.id})):[...f.cards.map(c=>({type:'toggle',id:c.id})),{type:'submit'}];
  for(const a of actions){const n=reduce(f,s,a);if(!n.last?.accepted)continue;const p=[...path,a];
   if(n.status==='complete'){(n.result.success?wins:losses).push({path:p,state:n});continue;}
   const k=keyState(n);if(seen.has(k))continue;seen.add(k);queue.push([n,p]);
  }
 }
 return {key,visited:seen.size,wins,losses};
}
export const witnessFor=key=>explore(key).wins[0].path;
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(k=>{const x=explore(k);return {key:k,visited:x.visited,winStates:x.wins.length,lossStates:x.losses.length,witness:x.wins[0],representativeLoss:x.losses[0]};}),null,2));
