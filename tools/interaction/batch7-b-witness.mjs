/** M11 exhaustive finite configurations / pressure states. Not published to players. */
import * as g from '../../src/interaction/challenge/batch7-b.mjs';
const a=(type,id)=>({type,id,i:Number(id)});
export const prototype=k=>{const f=g.fixture(k);return {f,initial:()=>f.kind==='light'?g.initialLight(f):f.kind==='laminate'?g.initialLaminate(f):g.initialStamp(f),reduce:(s,a)=>f.kind==='light'?g.reduceLight(f,s,a):f.kind==='laminate'?g.reduceLaminate(f,s,a):g.reduceStamp(f,s,a)};};
export const authored={
 'C41-1:02':[['add'],['select','Y'],['add'],['select','Z'],['add'],['check']],
 'C41-1:40':[['add'],['select','Y'],['add'],['select','Z'],['add'],['check']],
 'C41-2:21':[['peel'],['peel'],['peel'],['select','M'],['add'],['select','W'],['add'],['check']],
 'C41-2:27':[['peel'],['peel'],['peel'],['select','M'],['add'],['select','N'],['add'],['select','W'],['add'],['check']],
 'C41-3:05':[['anchor',0],['apply'],['select','Y'],['depth',2],['anchor',1],['apply'],['check']],
 'C41-3:39':[['depth',2],['anchor',0],['apply'],['select','Y'],['depth',3],['anchor',3],['apply'],['check']]
};
export const counter={
 'C41-1:02':[['select','Y'],['add'],['select','X'],['add'],['select','Z'],['add'],['check']],
 'C41-1:40':[['select','Y'],['add'],['select','X'],['add'],['select','Z'],['add'],['check']],
 'C41-2:21':[['check']],
 'C41-2:27':[['check']],
 'C41-3:05':[['anchor',1],['apply']],
 'C41-3:39':[['anchor',1],['apply']]
};
export function witnessFor(k,win=true){const p=prototype(k),actions=(win?authored:counter)[k].map(([t,v])=>a(t,v));let s=p.initial();for(const x of actions)s=p.reduce(s,x);return {key:k,actions,state:s};}
const permutations=(keys,n,paths=[],prefix=[])=>{paths.push(prefix);if(prefix.length===n)return paths;for(const k of keys)if(!prefix.includes(k))permutations(keys,n,paths,[...prefix,k]);return paths;};
export function enumerate(k){
 const p=prototype(k),f=p.f;
 if(f.kind==='light'){let count=0,win=0,fails=0,witnesses=[];const keys=Object.keys(f.plates);
  for(const stack of permutations(keys,f.max))for(let bits=0;bits<(1<<stack.length);bits++){const s=p.initial();s.stack=stack;s.flipped=Object.fromEntries(keys.map(x=>[x,false]));stack.forEach((k,i)=>s.flipped[k]=!!(bits&(1<<i)));const e=g.evaluateLight(f,s);count++;if(e.success){win++;if(witnesses.length<12)witnesses.push({stack,flipped:s.flipped,...e});}else fails++;}
  return {key:k,configurations:count,wins:win,nonwinning:fails,witnesses};
 }
 if(f.kind==='laminate'){let count=0,win=0,fails=0,witnesses=[];for(const stack of permutations(Object.keys(f.plates),f.max)){const s={...p.initial(),stack},e=g.evaluateLaminate(f,s);count++;if(e.success){win++;witnesses.push({stack,...e});}else fails++;}return {key:k,configurations:count,wins:win,nonwinning:fails,witnesses};}
 const key=s=>JSON.stringify([s.marks,s.remaining,s.status]);
 const initial=p.initial(),queue=[{s:initial,path:[]}],seen=new Set([key(initial)]);let edges=0,win=0,failed=0,nonwinning=0,witnesses=[];
 for(let i=0;i<queue.length;i++){const {s,path}=queue[i];if(s.status==='complete'){failed++;continue;}if(JSON.stringify(s.marks)===JSON.stringify(f.target)){win++;if(witnesses.length<8)witnesses.push({path,marks:s.marks,remaining:s.remaining});}else nonwinning++;
  for(const [id,t] of Object.entries(f.tools)){if(!s.remaining[id])continue;for(const depth of t.scrape?[f.depths[0]]:f.depths)for(const rotation of f.size[0]>1?[false,true]:[false])for(let i=0;i<s.marks.length;i++){const n={...s,selected:id,depth,rotated:rotation,anchor:i};if(!g.footprint(f,n).length)continue;edges++;const next=p.reduce(n,a('apply')),sig=key(next);if(seen.has(sig))continue;seen.add(sig);queue.push({s:next,path:[...path,{id,depth,rotation,anchor:i}]});}}
 }
 return {key:k,states:seen.size,edges,wins:win,terminalForbidden:failed,nonwinning,witnesses};
}
if(process.argv[1]?.endsWith('batch7-b-witness.mjs'))console.log(JSON.stringify({search:g.fixtureKeys.map(enumerate),cases:g.fixtureKeys.flatMap(k=>[witnessFor(k,true),witnessFor(k,false)])},null,2));
