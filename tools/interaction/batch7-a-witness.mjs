// M11 finite state search offline. Player runtime never imports this module.
import {getFixture,listFixtures,initialState,reduce} from '../../src/interaction/challenge/batch7-a.mjs';
import {fileURLToPath} from 'node:url';
const adjust=(ids,step)=>ids.flatMap(id=>[-step,step].map(delta=>({type:'adjust',id,delta})));
function actions(f){
 if(f.gameId==='C30'&&f.mode===2)return [...f.pins.map(id=>({type:'pin',id:String(id)})),{type:'load'},{type:'submit'}];
 if(f.gameId==='C30'&&f.mode===3)return [...f.rest.map((_,id)=>({type:'press',id:String(id)})),{type:'release'}];
 if(f.gameId==='C39'&&f.mode===2)return [...adjust(['bound'],.5),{type:'submit'}];
 if(f.gameId==='C39'&&f.mode===3)return [...adjust(['a','b','fx','fy'],1),{type:'submit'}];
 return [...adjust(['top','bottom'],.5),{type:'submit'}];
}
function digest(f,s){if(f.gameId==='C30'&&f.mode===2)return JSON.stringify([s.loaded,[...s.pins].sort()]);if(f.gameId==='C30'&&f.mode===3)return JSON.stringify([s.pressed,s.at]);if(f.gameId==='C39'&&f.mode===2)return JSON.stringify([s.bound,s.objects.map(x=>x.x)]);if(f.gameId==='C39'&&f.mode===3)return JSON.stringify([s.a,s.b,s.fx,s.fy]);return JSON.stringify([s.top,s.bottom]);}
export function explore(key){
 const f=getFixture(key),s=initialState(f),q=[[s,[]]],seen=new Set([digest(f,s)]),wins=[],losses=[];
 for(let i=0;i<q.length;i++){const [s,path]=q[i];for(const a of actions(f)){const n=reduce(f,s,a),p=[...path,a];if(n.status==='complete'){(n.result.success?wins:losses).push({path:p,state:n});continue;}if(n===s||n.last?.accepted===false)continue;const k=digest(f,n);if(seen.has(k))continue;seen.add(k);q.push([n,p]);}}
 return {key,visited:seen.size,wins,losses};
}
export const witnessFor=key=>explore(key).wins[0].path;
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(key=>{const e=explore(key);return {key,visited:e.visited,winStates:e.wins.length,lossStates:e.losses.length,witness:e.wins[0],sampleFailure:e.losses[0]};}),null,2));
