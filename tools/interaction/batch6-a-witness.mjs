// M11 offline finite enumeration. No solver or witness shipped.
import {getFixture,listFixtures,initialState,reduce} from '../../src/interaction/challenge/batch6-a.mjs';
import {fileURLToPath} from 'node:url';
const digest=(f,s)=>JSON.stringify(f.mode===1?{held:s.held,selected:s.selected}:f.mode===2?{stock:s.stock,added:s.added,values:s.values,count:s.count}:{state:s.state,resources:s.resources,mid:s.midSeen});
export function explore(key){
 const f=getFixture(key),start=initialState(f),queue=[[start,[]]],seen=new Set([digest(f,start)]),wins=[],losses=[];
 const aa=f.mode===1?f.slots.map(x=>({type:'slot',id:x.id})):f.mode===2?f.materials.map(x=>({type:'add',id:x.id})):[...f.ops.map(x=>({type:'process',id:x.id})),{type:'submit'}];
 for(let i=0;i<queue.length;i++){
  const [s,path]=queue[i];
  for(const a of aa){const n=reduce(f,s,a);if(n===s||n.last?.accepted===false)continue;const p=[...path,a];
   if(n.status==='complete'){(n.result.success?wins:losses).push({path:p,state:n});continue;}
   const k=digest(f,n);if(seen.has(k))continue;seen.add(k);queue.push([n,p]);}
 }
 return {key,visited:seen.size,wins,losses};
}
export const witnessFor=key=>explore(key).wins[0].path;
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(key=>{const x=explore(key);return {key,visited:x.visited,winStates:x.wins.length,lossStates:x.losses.length,witness:x.wins[0],sampleFailure:x.losses[0]};}),null,2));
