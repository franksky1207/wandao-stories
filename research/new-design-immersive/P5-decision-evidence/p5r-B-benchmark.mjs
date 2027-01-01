import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const repo = resolve(process.argv[2] ?? process.cwd());
const fromRepo = p => import(pathToFileURL(resolve(repo,p)).href);
const {layouts} = await fromRepo('src/study/layouts.mjs');
const {OFFICIAL_CONTESTS} = await fromRepo('src/contest/authority.mjs');
const {skillRequirements} = await fromRepo('src/battle/engine/catalog.mjs');
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';

const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const ceildiv=(a,b)=>Math.floor((a+b-1)/b);
const det=A=>A.length===1?A[0][0]:A[0].reduce((s,x,c)=>s+(-1)**c*x*det(A.slice(1).map(r=>r.filter((_,i)=>i!==c))),0);
const gcd=(a,b)=>b===0?Math.abs(a):gcd(b,a%b);
function* choose(arr,n,start=0,prefix=[]){if(!n){yield prefix;return}for(let i=start;i<=arr.length-n;i++)yield*choose(arr,n-1,i+1,[...prefix,arr[i]])}

function dualMaker(vectors,d){
 const active=Array.from({length:d},(_,i)=>i).filter(i=>vectors.some(v=>v[i]));
 const inactive=Array.from({length:d},(_,i)=>i).filter(i=>!active.includes(i));
 if(!active.length)return r=>r.some(Boolean)?Infinity:0;
 const m=active.length, vv=vectors.map(v=>active.map(i=>v[i]));
 const constraints=vv.map(a=>({a,b:1}));for(let i=0;i<m;i++)constraints.push({a:Array.from({length:m},(_,j)=>i===j?-1:0),b:0});
 const verts=new Map();
 for(const subset of choose(constraints,m)){
  const A=subset.map(x=>x.a),rhs=subset.map(x=>x.b);let den=det(A);if(!den)continue;
  let num=active.map((_,j)=>det(A.map((r,i)=>r.map((x,k)=>k===j?rhs[i]:x))));
  if(den<0){den=-den;num=num.map(v=>-v)}
  if(num.some(x=>x<0)||vv.some(v=>dot(num,v)>den))continue;
  let g=num.reduce((g,x)=>gcd(g,x),den);num=num.map(x=>x/g);den/=g;
  let full=Array(d).fill(0);active.forEach((i,j)=>full[i]=num[j]);verts.set(full.join(',')+'/'+den,{num:full,den});
 }
 const dual=[...verts.values()];
 return r=>{if(inactive.some(i=>r[i]>0))return Infinity;let L=0;for(const {num,den} of dual){L=Math.max(L,ceildiv(dot(num,r),den));}return L}
}
function make(axes){
 const d=axes.length,map=new Map();
 for(const l of layouts){
  let v=axes.map(k=>l.axes.indexOf(k)===0?3:l.axes.includes(k)?1:0);
  if(!v.some(Boolean))continue;
  let key=v.join(',');if(!map.has(key))map.set(key,{id:l.id,v,allIds:[]});
  map.get(key).allIds.push(l.id);
 }
 const all=[...map.values()];
 const moves=all.filter(a=>!all.some(b=>a!==b&&b.v.every((x,i)=>x>=a.v[i])));
 // Fixed order: place scarce-axis-heavy moves earlier to expose infeasibility sooner.
 const cover=axes.map((_,i)=>moves.filter(m=>m.v[i]>0).length);
 moves.sort((a,b)=>dot(b.v,cover.map(x=>1/x))-dot(a.v,cover.map(x=>1/x))||a.id.localeCompare(b.id));
 const lowers=Array.from({length:moves.length+1},(_,i)=>dualMaker(moves.slice(i).map(m=>m.v),d));
 return {axes,moves,all,lowers,dual:[]};
}
function solve(model,needs,budget=100){
 const {moves,lowers}=model,r0=needs.map(x=>Math.max(0,Math.ceil(x)));
 if(r0.some(x=>x>budget*3))return {count:null,reason:'axis-cap',nodes:0,lb:Math.max(...r0.map(x=>ceildiv(x,3)))};
 let nodes=0,prune=0;const memo=Array.from({length:moves.length},()=>new Map());
 const lower=lowers[0],lb=lower(r0);
 if(lb>budget)return {count:null,reason:'dual-cap',nodes,lb};
 function dfs(i,r,n){
  if(!r.some(Boolean))return [];
  if(n<=0||i>=moves.length||lowers[i](r)>n){prune++;return null}
  const key=r.join(',');if((memo[i].get(key)??-1)>=n){prune++;return null}
  nodes++;
  const v=moves[i].v,next=lowers[i+1];let hi=Math.min(n,Math.max(...v.map((g,k)=>g?ceildiv(r[k],g):0)));
  const choices=[];
  for(let c=0;c<=hi;c++){
   const r1=r.map((x,k)=>Math.max(0,x-c*v[k]));const L=next(r1);
   if(L<=n-c)choices.push({c,r1,L: L+c});else prune++;
  }
  choices.sort((a,b)=>a.L-b.L||b.c-a.c);
  for(const a of choices){const tail=dfs(i+1,a.r1,n-a.c);if(tail!==null)return [[i,a.c],...tail];}
  memo[i].set(key,Math.max(n,memo[i].get(key)??-1));return null;
 }
 for(let n=lb;n<=budget;n++){
  const p=dfs(0,r0,n);if(p!==null){
   const count=p.reduce((s,[_,c])=>s+c,0);assert.equal(count,n);
   const out=Object.create(null);for(const [j,c] of p)if(c)out[moves[j].id]=c;
   const gains=needs.map((_,i)=>p.reduce((s,[j,c])=>s+c*moves[j].v[i],0));assert(gains.every((g,i)=>g>=r0[i]));
   return {count,plan:out,nodes,prune,lb,gains};
  }
 }
 return {count:null,reason:'exhausted',nodes,prune,lb};
}
function brute(model,needs,budget=10){
 let seen=new Set([needs.join(',')]),curr=[needs];
 for(let n=0;n<=budget;n++){
  if(curr.some(r=>r.every(x=>x===0)))return n;
  let next=[];for(let r of curr)for(const m of model.all){
   let q=r.map((x,i)=>Math.max(0,x-m.v[i])),key=q.join(',');
   if(!seen.has(key)){seen.add(key);next.push(q)}
  }curr=next;
 }
 return null;
}

const {ACQUISITION_TARGETS,readAcquisitionStatus} = await fromRepo('src/progression/acquisition.mjs');
const {freshPlayerState,AXES} = await fromRepo('src/player-state/model.mjs');
const {contestEligibility} = await fromRepo('src/contest/live-authority.mjs');
let state=77191907; const rand=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n};
const models=new Map();function get(axes){let key=axes.join('|');if(!models.has(key))models.set(key,make(axes));return models.get(key)}
const skills=[...new Map(Object.values(skillRequirements).map(axes=>[[...axes].sort().join('|'),get([...axes].sort())])).values()];
const contests=OFFICIAL_CONTESTS.map(c=>({id:c.id,name:c.name,...get(c.axes)}));
let scored=[];function score(model,d,b=100){const t=performance.now(),r=solve(model,d,b),ms=performance.now()-t;scored.push({axis:model.axes,id:model.id,d,b,r,ms});return r}
let t=performance.now(),cross=0;for(const model of [...skills,...contests])for(let i=0;i<12;i++){let d=model.axes.map(()=>rand(7)),budget=rand(5)+3;assert.equal(solve(model,d,budget).count,brute(model,d,budget));cross++}
console.log('cross',cross,(performance.now()-t).toFixed(1));
for(const model of contests){
 for(let j=0;j<100;j++){
  // Generate near boundary by selecting a random 100-action mixture then perturbing.
  let d=Array(4).fill(0);for(let i=0;i<100;i++){const v=model.moves[rand(model.moves.length)].v;d=d.map((x,k)=>x+v[k]);}
  const delta=[0,1,2,5][rand(4)];let i=rand(4);d[i]+=delta;
  let rs=score(model,d);if(delta===0)assert(rs.count!==null);
 }
}
console.log('adversarial',JSON.stringify({cases:scored.length,ms:scored.reduce((n,q)=>n+q.ms,0),maxMs:Math.max(...scored.map(q=>q.ms)),maxNodes:Math.max(...scored.map(q=>q.r.nodes)),exhausted:scored.filter(q=>q.r.reason==='exhausted').length,nontrivial:scored.filter(q=>q.r.count!==null&&q.r.count>q.r.lb).length,example:scored.filter(q=>q.r.reason==='exhausted').slice(0,2),slowest:scored.sort((a,b)=>b.ms-a.ms)[0]}))
const planned={ '01':10,'29':10 };const planGain=Object.fromEntries(AXES.map(x=>[x,0]));
for(const [id,n] of Object.entries(planned)){const l=layouts.find(x=>x.id===id);l.axes.forEach((x,i)=>planGain[x]+=(i===0?3:1)*n)}
function recs(s,plannedGain,budget){
 const skillRows=[],contestRows=[], skip={unavailable:0,met:0,used:0,unaffordable:0};
 for(const t of ACQUISITION_TARGETS){
  if(t.kind!=='skill'||t.stage!==(s.skills[t.abilityId]??0)+1)continue;
  const status=readAcquisitionStatus(s,t.id);
  if(status.missing.some(x=>x.type!=='ability')){skip.unavailable++;continue}
  let axes=status.requirements.filter(x=>x.type==='ability').map(x=>x.id);
  let d=axes.map(a=>Math.max(0,status.requirements.find(x=>x.id===a).required-s.abilities[a]-plannedGain[a]));
  if(d.every(x=>x===0)){skip.met++;continue}
  let r=solve(get(axes),d,budget);if(r.count===null){skip.unaffordable++;continue}skillRows.push([t.id,r.count]);
 }
 for(const c of OFFICIAL_CONTESTS){const status=contestEligibility(s,c.id);
  if(status.used){skip.used++;continue}
  let d=c.axes.map(a=>Math.max(0,Math.ceil(status.threshold-s.abilities[a]-plannedGain[a])));
  if(d.every(x=>x===0)){skip.met++;continue}
  let r=solve(get(c.axes),d,budget);if(r.count===null){skip.unaffordable++;continue}contestRows.push([c.id,r.count]);
 }
 return {skillRows:skillRows.sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0])),contestRows:contestRows.sort((a,b)=>a[1]-b[1]||a[0]-b[0]),skip};
}
const zero=Object.fromEntries(AXES.map(x=>[x,0]));const s=freshPlayerState(0);
let ts=performance.now(),fresh=recs(s,zero,100),dt=performance.now()-ts;
console.log('fresh',JSON.stringify({ms:dt,skillCount:fresh.skillRows.length,skillMin:fresh.skillRows[0],skillMax:fresh.skillRows.at(-1),contests:fresh.contestRows,skip:fresh.skip}));
ts=performance.now();let next=recs(s,planGain,80);dt=performance.now()-ts;console.log('planned',JSON.stringify({planGain,ms:dt,skillCount:next.skillRows.length,contests:next.contestRows,skip:next.skip}));
s.contest.q['0']=24.2;s.contest.used.push('1');s.abilities['推理']=23;
console.log('frac',JSON.stringify({ce:contestEligibility(s,0),deficit:contests[0].axes.map(a=>Math.max(0,Math.ceil(s.contest.q['0']-s.abilities[a]))),r:solve(contests[0],contests[0].axes.map(a=>Math.max(0,Math.ceil(s.contest.q['0']-s.abilities[a]))),100)}))
t=performance.now();let slow=0;for(let i=0;i<50;i++){let s=freshPlayerState(0);AXES.forEach(a=>s.abilities[a]=rand(400));Object.keys(s.contest.q).forEach(k=>s.contest.q[k]=24+rand(400)+rand(10)/10);let b=rand(101),t0=performance.now();recs(s,zero,b);slow=Math.max(slow,performance.now()-t0);}console.log('recs 50',performance.now()-t,'max',slow)

const gate=freshPlayerState(0);
gate.skills['01A']=1;gate.abilities['推理']=40;
const gateI=readAcquisitionStatus(gate,'01A-1'),gateII=readAcquisitionStatus(gate,'01A-2'),gateIII=readAcquisitionStatus(gate,'01A-3');
assert.equal(gateI.completed,true);assert.equal(gateII.missing[0].type,'ability');assert(gateIII.missing.some(x=>x.type==='rank'));
const gateRows=recs(gate,zero,100);assert(gateRows.skillRows.some(r=>r[0]==='01A-2'&&r[1]===27));assert(!gateRows.skillRows.some(r=>r[0]==='01A-1'||r[0]==='01A-3'));
const over=solve(contests.find(c=>c.id===2),[141,103,68,160],100);assert.equal(over.count,null);assert.equal(over.reason,'exhausted');assert.equal(over.lb,100);
console.log('gate and cap regressions ok',JSON.stringify({next:gateRows.skillRows.find(r=>r[0]==='01A-2'),over}));

