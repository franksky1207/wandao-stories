/** M11 offline only. Explicit geometrical reconstructions and legal probe decision trees.
 * This file is never imported by the player runtime. */
import {getTangramFixture,createTangramState,tangramReduce,inspectTangram,getProbeFixture,createProbeStateD,probeReduceD,probeProgressD,codeEvidence,scaleEvidence} from '../../src/interaction/challenge/batch3-d.mjs';
export const placements={
 'C01-1:04':[['L1',1,1,4,true],['L2',1,1,0,true],['M',1,0,4,false],['S1',0,2,2,true],['S2',3,2,4,true],['Q',1,3,0,false],['P',2,3,0,true]],
 'C01-1:36':[['L1',2,0,4,true],['L2',0,0,2,true],['M',1,2,0,false],['S1',0,1,0,false],['S2',3,1,0,true],['Q',0,2,0,false],['P',3,2,0,false]],
 'C01-2:01':[['S1',0,1,0,true],['S2',1,0,4,true],['Q',0,2,0,false],['P',1,3,0,true]],
 'C01-2:36':[['S1',0,1,2,true],['S2',3,1,4,true],['Q',0,2,0,false],['P',1,3,0,true]]
};
const pan=(l,r)=>Array.from({length:9},(_,i)=>l.includes(i)?'L':r.includes(i)?'R':'-');
export const probeWitness={
 'C57-1:20':{truth:[1,0,2],queries:[[0,0,1],[0,1,0]],bad:[[0,0,1],[0,0,2]]},
 'C57-1:25':{truth:[0,1,0],queries:[[0,0,1]],bad:[[0,1,1]]},
 'C57-2:21':{truth:7,queries:[pan([0,1,2],[3,4,5]),pan([6],[7])],bad:[pan([0],[1]),pan([2],[3])]},
 'C57-2:39':{truth:4,queries:[pan([0,1,2],[3,4,5]),pan([3],[4])],bad:[pan([0],[1]),pan([2],[3])]}
};
export function enactPlacement(f,s,[id,x,y,rot,flip]){
 s=tangramReduce(f,s,{type:'select',id});let d=s.draft[id];
 for(let i=0;i<(rot-d.rot+8)%8;i++)s=tangramReduce(f,s,{type:'rotate'});
 if(flip!==s.draft[id].flip)s=tangramReduce(f,s,{type:'flip'});
 return tangramReduce(f,s,{type:'place',x,y});
}
export function enactTangram(key,sequence=placements[key]){
 const f=getTangramFixture(key);let s=createTangramState(f);for(const p of sequence)s=enactPlacement(f,s,p);return {state:s,stats:inspectTangram(f,s)};
}
export function enactQuery(key,s,query,truth=null){
 for(let i=0;i<query.length;i++){
  for(let n=0;s.draft[i]!==query[i]&&n<4;n++)s=probeReduceD(key,s,{type:'edit',index:i},truth);
  if(s.draft[i]!==query[i])throw Error('test query not legal');
 }
 return probeReduceD(key,s,{type:'probe'},truth);
}
export function enactProbe(key,queries=probeWitness[key].queries,truth=probeWitness[key].truth,answer=truth){
 let s=createProbeStateD(key,truth);for(const q of queries)s=enactQuery(key,s,q,truth);
 s=probeReduceD(key,s,{type:'select',value:answer},truth);
 return probeReduceD(key,s,{type:'submit'},truth);
}
// Strategy uses only the first public measurement to identify group of three.
export function scaleStrategy(key,truth){
 const f=getProbeFixture(key),q=pan([0,1,2],[3,4,5]),out=scaleEvidence(q,truth,f.heavier);
 const group=out==='='?[6,7,8]:(out==='L')===f.heavier?[0,1,2]:[3,4,5];
 return [q,pan([group[0]],[group[1]])];
}
// For each possible truth, identify a query whose observations are distinct for all candidates
// compatible with the public sample. The hidden answer is not used to choose query.
export function codeStrategy(key,truth){
 const f=getProbeFixture(key),sample=codeEvidence(f.sample,truth),sig=JSON.stringify;
 const survivors=f.codes.filter(c=>sig(codeEvidence(f.sample,c))===sig(sample));
 const queries=[];for(let a=0;a<f.symbols.length;a++)for(let b=0;b<f.symbols.length;b++)for(let c=0;c<f.symbols.length;c++)queries.push([a,b,c]);
 // Choose a query that can distinguish every remaining public hypothesis within the remaining budget.
 // Use the truth only to observe its response after the query is selected.
 const pick=(set,budget,used)=>{if(set.length<=1)return null;if(!budget)return false;
  for(const query of queries){if(used.some(q=>sig(q)===sig(query)))continue;const groups=new Map();
   for(const t of set){const k=sig(codeEvidence(query,t));if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t);}
   if(groups.size===1)continue;
   if([...groups.values()].every(g=>pick(g,budget-1,[...used,query])!==false))return query;
  }return false;};
 let active=survivors,used=[f.sample],answer=[];
 while(active.length>1){const query=pick(active,f.limit-answer.length,used);if(!query)throw Error('no public distinguishing strategy');answer.push(query);used.push(query);const observation=sig(codeEvidence(query,truth));active=active.filter(t=>sig(codeEvidence(query,t))===observation);}
 return answer;
}
// Exhaustive finite legal half-grid pose search for the anchored representative.
export function anchoredSearch(key,{mirror=true}={}){
 const f=getTangramFixture(key),base=createTangramState(f),ids=placements[key].map(x=>x[0]),opts={};
 for(const id of ids){
  let list=[];
  for(let x=0;x<=f.width;x+=.5)for(let y=0;y<=f.height;y+=.5)for(let rot=0;rot<8;rot++)for(const flip of id==='P'&&!mirror?[false]:[false,true]){
   const pre={...base,selected:id,draft:{...base.draft,[id]:{rot,flip}}},s=tangramReduce(f,pre,{type:'place',x,y});
   if(!s.error)list.push([id,x,y,rot,flip]);
  }
  opts[id]=list;
 }
 const order=[...ids].sort((a,b)=>opts[a].length-opts[b].length);let visits=0;
 function search(s,i,path){
  if(i===order.length)return inspectTangram(f,s).success?path:null;
  for(const q of opts[order[i]]){
   const [id,x,y,rot,flip]=q,pre={...s,selected:id,draft:{...s.draft,[id]:{rot,flip}}};
   visits++;const n=tangramReduce(f,pre,{type:'place',x,y});
   if(n.error)continue;
   const r=search(n,i+1,[...path,q]);if(r)return r;
  }return null;
 }
 let path=search(base,0,[]);
 return {key,mirror,options:Object.fromEntries(order.map(id=>[id,opts[id].length])),visits,path};
}
