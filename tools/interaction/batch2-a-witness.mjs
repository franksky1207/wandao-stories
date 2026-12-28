/** M11 only. Finite BFS on exact legal public transitions; never imported by browser.
 * Fixtures can have multiple valid routes. The returned witness is a test path, not a player hint.
 */
import {getFixture,listFixtures,initialState,reduceState} from '../../src/interaction/challenge/batch2-a.mjs';
const dirs=['up','right','down','left'];
export function stateKey(f,s){
 return f.gameId==='C02'?[s.player.join(','),...s.boxes.map(b=>[b.kind,...b.pos].join(',')).sort()].join('|'):
 s.vehicles.map(b=>[b.id,...b.pos].join(',')).sort().join('|');
}
const acts=(f,s)=>f.gameId==='C02'?dirs.map(dir=>({type:'move',dir})):
 s.vehicles.flatMap(v=>(v.axis==='h'?['right','left']:['up','down']).map(dir=>({type:'slide',id:v.id,dir})));
export function solve(f,{limit=180000}={}){
 const first=initialState(f),root=stateKey(f,first);let visited=new Map([[root,{state:first,from:null,action:null}]]),queue=[root];
 for(let head=0;head<queue.length;head++){
  const key=queue[head],cur=visited.get(key);
  if(cur.state.status==='complete'&&cur.state.result?.success){
   const actions=[];let v=cur;
   while(v.from!==null){actions.unshift(v.action);v=visited.get(v.from);}
   return {actions,expanded:head+1,seen:visited.size};
  }
  for(const a of acts(f,cur.state)){
   const n=reduceState(f,cur.state,a);
   if(!n.last?.accepted||n.moves===cur.state.moves)continue;
   const k=stateKey(f,n);
   if(visited.has(k))continue;
   if(visited.size>=limit)throw Error('M11 bounded search exceeded '+limit+' for '+f.key);
   visited.set(k,{state:n,from:key,action:a});queue.push(k);
  }
 }
 return {actions:null,expanded:queue.length,seen:visited.size};
}
export function witnessFor(key){const s=solve(getFixture(key));if(!s.actions)throw Error('No legal solution '+key);return s.actions;}
if(import.meta.url===new URL(process.argv[1], 'file:').href){
 for(const key of listFixtures()){const result=solve(getFixture(key));console.log(key,result.actions?.length??'unsolved',result.expanded,result.seen,JSON.stringify(result.actions));}
}
