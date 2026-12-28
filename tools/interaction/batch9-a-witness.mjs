// M11 offline strategies. Every public possible hidden world is verified, actual target not read from state.
import {getFixture,listFixtures,initialState,reduce,compatibleWorlds} from '../../src/interaction/challenge/batch9-a.mjs';
import {fileURLToPath} from 'node:url';
const key=p=>p.join(','),eq=(a,b)=>key(a)===key(b),adj=p=>[[p[0]-1,p[1]],[p[0]+1,p[1]],[p[0],p[1]-1],[p[0],p[1]+1]];
function shortest(f,a,b){const q=[[a,[]]],seen=new Set([key(a)]);for(let i=0;i<q.length;i++){const [p,path]=q[i];if(eq(p,b))return path;for(const n of adj(p))if(n[0]>=0&&n[0]<f.w&&n[1]>=0&&n[1]<f.h&&!f.walls.some(w=>eq(w,n))&&!seen.has(key(n))){seen.add(key(n));q.push([n,[...path,n]]);}}throw Error('unreachable');}
function searchTrace(k,wi){
 const f=getFixture(k),path=[];let s=initialState(f);
 const act=a=>{path.push(a);s=reduce(f,s,a,wi);if(s.last?.accepted===false)throw Error(k+' '+wi+' '+JSON.stringify(a)+' '+s.last.text);};
 const walk=p=>{for(const v of shortest(f,s.p,p))act({type:'move',id:key(v)});};
 act({type:'probe'});
 if(!s.unique){walk(f.mode===1?[0,1]:f.stations[1].p);act({type:'probe'});}
 const possible=compatibleWorlds(f,s.logs);if(possible.length!==1)throw Error('ambiguous proof');
 let ids=[...possible[0]];
 if(ids.length===2){const [a,b]=ids,d=(x,y)=>shortest(f,x,y).length;const l=d(s.p,f.candidates[a])+d(f.candidates[a],f.candidates[b]),r=d(s.p,f.candidates[b])+d(f.candidates[b],f.candidates[a]);if(r<l)ids.reverse();}
 for(const id of ids){walk(f.candidates[id]);act({type:'collect'});}
 if(!s.result?.success)throw Error(k+' '+wi+' not won');
 return {path,state:s};
}
function groupTrace(k){
 const f=getFixture(k),path=[];let s=initialState(f);
 const act=a=>{path.push(a);s=reduce(f,s,a);if(s.last?.accepted===false)throw Error(k+' '+JSON.stringify(a)+' '+s.last.text);};
 if(f.mode===1){act({type:'shape',id:'file'});for(let i=0;i<5;i++)act({type:'move',id:f.axis});act({type:'shape',id:'wide'});act({type:'submit'});}
 else{const plan=k.endsWith(':06')?{A:'lower',B:'upper',C:'lower',D:'upper'}:{A:'upper',B:'lower',C:'upper',D:'upper'};
  for(let i=0;i<60&&!s.result;i++){const j=s.agents.find(a=>a.status==='travel'&&a.route===null&&a.index===f.common.length-1);if(j&&s.gate!==plan[j.id])act({type:'gate',id:plan[j.id]});act({type:'step'});}
 }
 if(!s.result?.success)throw Error(k+' not won');return {path,state:s};
}
const ACTUAL_WORLD={'C68-1:04':1,'C68-1:05':0,'C68-2:08':1,'C68-2:20':0};
export function witnessFor(k){return k.startsWith('C33')?groupTrace(k).path:searchTrace(k,ACTUAL_WORLD[k]).path;}
export const allWorlds=k=>getFixture(k).worlds.map((_,i)=>({worldIndex:i,...searchTrace(k,i)}));
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(k=>({key:k,...(k.startsWith('C33')?groupTrace(k):{allWorlds:allWorlds(k)})})),null,2));
