/** M11 only. C04 finite Euler DFS; C11 reverse-built disjoint covering paths
 * validated through the same input and exact independent occupancy assertions.
 * Not imported in runtime or accessible as player hints.
 */
import {getFixture,listFixtures,initialState,reduceState,edgeChoices,flowStats,pathComplete,channelStep,physical,layerOf} from '../../src/interaction/challenge/batch4a-a.mjs';
export const reverseRoutes={
 'C11-1:14':{A:['11','12','13','14','15','25','24','23'],B:['22','21','31','32','33','34','35'],C:['45','44','43','42','41','51','52','53','54','55']},
 'C11-1:34':{A:['11','12','22','21'],B:['13','14','15','25','24','23'],C:['31','32','33','43','42','41','51','52','53'],D:['34','35','45','44','54','55']},
 'C11-2:31':{A:['32','33h','34','35'],B:['13','23','33v','43','53'],C:['22','12','11','21','31','41','42','52','51'],D:['14','15','25','24'],E:['44','45','55','54']},
 'C11-2:03':{A:['11','21','22h','23','33','34','44v','54'],B:['12','22v','32','42','52'],C:['53','43','44h','45','55'],D:['31','41','51'],E:['13','14','24'],F:['15','25','35']},
};
const decode=(f,r)=>((Number(r[0])-1)*f.cols+Number(r[1])-1);
const logical=(f,r)=>String(decode(f,r))+(r.length===3?':'+r[2]:'');
function euler(f){
 const memo=new Set();let visited=0;
 function dfs(s){
  visited++;
  if(s.status==='complete')return s.result.success?[]:null;
  const sig=s.current+'|'+s.used.slice().sort().join(',');
  if(memo.has(sig))return null;memo.add(sig);
  for(const e of edgeChoices(f,s)){const a={type:'edge',id:e.id},n=reduceState(f,s,a),tail=dfs(n);if(tail)return [a,...tail];}
  return null;
 }
 const actions=dfs(initialState(f));
 if(!actions)throw Error('No Euler success '+f.key);
 let q=initialState(f);for(const a of actions)q=reduceState(f,q,a);
 const degrees=Object.fromEntries(f.nodes.map(n=>[n.id,f.edges.filter(e=>e.a===n.id||e.b===n.id).length]));
 const odd=Object.keys(degrees).filter(k=>degrees[k]%2);
 if(odd.length!==2||!odd.includes(f.start)||!odd.includes(f.end))throw Error('Odd degree issue '+f.key);
 return {actions,visited,odd,trail:q.trail,method:'有限具名邊DFS，實邊各一次及指定終點；奇度核對'};
}
function reversed(f){
 const data=reverseRoutes[f.key],actions=[],seen=new Set();
 let state=initialState(f);
 const proof={};
 for(const p of f.pairs){
  const xs=data[p.id].map(x=>logical(f,x));proof[p.id]=xs;
  if(physical(xs[0])!==p.a||physical(xs.at(-1))!==p.b)throw Error('Endpoints disagree '+f.key+' '+p.id);
  for(let i=0;i<xs.length;i++){
   const node=xs[i];if(seen.has(node))throw Error('Overlap '+f.key+' '+node);
   if(i&&channelStep(f,xs[i-1],physical(node))!==node)throw Error('Invalid channel '+f.key+' '+node);
   seen.add(node);
   const a={type:'cell',index:physical(node),...(i===0?{select:true}:{})};actions.push(a);state=reduceState(f,state,a);
   if(!state.last?.accepted)throw Error(state.last?.text??'not accepted');
  }
  if(!pathComplete(f,p,state.paths[p.id]))throw Error('Unconnected '+f.key+' '+p.id);
 }
 const stat=flowStats(f,state);
 if(seen.size!==stat.total||stat.filled!==stat.total||stat.done!==f.pairs.length||!state.result?.success)throw Error('No full cover '+f.key);
 for(const i of f.bridges){if(!seen.has(i+':h')||!seen.has(i+':v'))throw Error('Unused bridge '+f.key+' '+i);}
 return {actions,proof,uniqueOccupied:seen.size,required:stat.total,connected:stat.done,bridgeLayers:f.bridges.flatMap(i=>[i+':h',i+':v']),method:'反構獨立路線，逐格鄰接、層向、全覆、節點唯一及端點真實操作驗證（不宣稱唯一解）'};
}
export function solve(f){return f.gameId==='C04'?euler(f):reversed(f);}
export const witnessFor=key=>solve(getFixture(key)).actions;
if(import.meta.url===new URL(process.argv[1], 'file:').href){for(const key of listFixtures())console.log(JSON.stringify({key,...solve(getFixture(key))}));}
