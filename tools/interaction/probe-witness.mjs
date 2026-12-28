// Offline-only M11: finite observation partitions, legal strategy trees, counterexamples.
import assert from "node:assert/strict";
import {probeThemes,applyProbeRule,createProbeState,toggleProbeInput,selectProbeRule,sendProbe,submitProbe} from "../../src/interaction/challenge/batch1r-probe.mjs";
const inputs=Array.from({length:8},(_,i)=>[0,1,2].map(j=>(i>>j)&1));
const key=a=>a.join("");
const partition=(theme,ids,input)=>{const buckets={};for(const id of ids){const output=key(applyProbeRule(theme,id,input));(buckets[output]??=[]).push(id);}return buckets;};
function solve(theme,ids,left){
 if(ids.length===1)return {identified:ids[0]};
 if(left===0)return null;
 for(const input of inputs){
   const bins=partition(theme,ids,input);if(Object.keys(bins).length<2)continue;
   const branches={};let ok=true;
   for(const [out,subset] of Object.entries(bins)){const t=solve(theme,subset,left-1);if(!t){ok=false;break;}branches[out]=t;}
   if(ok)return {query:input,branches};
 }
 return null;
}
function setInput(theme,state,target){for(let i=0;i<target.length;i++)if(state.input[i]!==target[i])state=toggleProbeInput(theme,state,i);return state;}
function replay(theme,hiddenId,tree){
 let state=createProbeState(theme,hiddenId),node=tree,queries=[];
 while(node.query){
   state=setInput(theme,state,node.query);const sent=sendProbe(theme,state,hiddenId);assert(sent.accepted);state=sent.state;
   const out=state.records.at(-1).output;queries.push({input:node.query,output:out});node=node.branches[key(out)];assert(node);
 }
 state=selectProbeRule(theme,state,node.identified);const result=submitProbe(theme,state,hiddenId);
 assert(result.state.result?.success&&node.identified===hiddenId);
 return {hiddenId,queries,identified:node.identified,success:true};
}
export const examples={
 "25":{hiddenId:"order-312",queries:[[1,0,0],[0,1,0]],outputs:[[0,1,0],[0,0,1]],alternative:[[0,0,1],[1,0,0]]},
 "29":{hiddenId:"fold-32",queries:[[1,1,1],[0,0,1]],outputs:[[1,0,1],[0,1,1]],alternative:[[1,1,1],[1,0,0]]}
};
export function witnessProbe(){
 return Object.values(probeThemes).map(theme=>{
   const ids=theme.rules.map(r=>r.id);
   const sample=applyProbeRule(theme,ids[0],[0,0,0]);assert(ids.every(id=>key(applyProbeRule(theme,id,[0,0,0]))===key(sample)));
   const oneQueryMax=Math.max(...inputs.map(input=>Object.keys(partition(theme,ids,input)).length));
   const depth1=solve(theme,ids,1);assert.equal(depth1,null);assert(oneQueryMax<ids.length);
   const tree=solve(theme,ids,2);assert(tree);
   const branches=ids.map(id=>replay(theme,id,tree));
   const strategy=examples[theme.academyId], success=[];
   for(const queries of [strategy.queries,strategy.alternative]){
     let s=createProbeState(theme);const rows=[];
     for(const q of queries){s=setInput(theme,s,q);s=sendProbe(theme,s).state;rows.push(s.records.at(-1));}
     if(queries===strategy.queries)assert.deepEqual(rows.map(r=>r.output),strategy.outputs);
     s=selectProbeRule(theme,s,strategy.hiddenId);const result=submitProbe(theme,s);assert(result.state.result?.success);success.push(rows);
   }
   let s=createProbeState(theme);s=selectProbeRule(theme,s,strategy.hiddenId);assert(!submitProbe(theme,s).accepted);
   for(let i=0;i<2;i++){s=setInput(theme,s,strategy.queries[0]);s=sendProbe(theme,s).state;}
   const failure=submitProbe(theme,s);assert(failure.accepted&&!failure.state.result.success&&failure.state.status==="failure");
   return {academyId:theme.academyId,sample,hiddenValues:ids.length,legalQueries:inputs.length,oneQueryMax,twoQueryTree:tree,branches,fixtureSuccess:success,repeatedQueryFailure:{records:s.records,result:failure.state.result}};
 });
}
if(process.argv[1]?.endsWith("probe-witness.mjs"))console.log(JSON.stringify({passed:true,cases:witnessProbe()},null,2));
