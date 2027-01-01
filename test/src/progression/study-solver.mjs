// Exact integer covering in at most four axes. Rational LP dual lower bound plus
// rounding a basic optimum proves an upper bound ceil(LP)+axisCount-1.
// All integral counts within this interval are searched, with suffix dual and
// necessary gcd conditions only pruning provably impossible branches.
import {layouts} from "../study/layouts.mjs";
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const ceildiv=(a,b)=>Math.floor((a+b-1)/b);
const det=A=>A.length===1?A[0][0]:A[0].reduce((s,x,c)=>s+(-1)**c*x*det(A.slice(1).map(r=>r.filter((_,i)=>i!==c))),0);
const gcd=(a,b)=>b===0?Math.abs(a):gcd(b,a%b);
function* choose(arr,n,start=0,prefix=[]){if(!n){yield prefix;return}for(let i=start;i<=arr.length-n;i++)yield*choose(arr,n-1,i+1,[...prefix,arr[i]])}

function dualMaker(vectors,d){
 const active=Array.from({length:d},(_,i)=>i).filter(i=>vectors.some(v=>v[i]));
 const inactive=Array.from({length:d},(_,i)=>i).filter(i=>!active.includes(i));
 if(!active.length){const f=r=>r.some(Boolean)?Infinity:0;f.dual=[];f.inactive=inactive;return f;}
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
 const f=r=>{if(inactive.some(i=>r[i]>0))return Infinity;let L=0;for(const {num,den} of dual){L=Math.max(L,ceildiv(dot(num,r),den));}return L}; f.dual=[...new Map(dual.flatMap(({num,den})=>Array.from({length:1<<d},(_,mask)=>({num:num.map((x,i)=>(mask>>i&1)?x:0),den}))).map(x=>[x.num.join(',')+'/'+x.den,x])).values()];f.inactive=inactive;return f;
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
function solve(model,needs,budget=Infinity){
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
  let lo=0;
  for(const k of next.inactive){if(r[k]>0&&!v[k]){prune++;return null}if(r[k]>0)lo=Math.max(lo,ceildiv(r[k],v[k]))}
  for(const {num,den} of next.dual){
   const A=dot(num,v)-den,b=dot(num,r)-den*n;
   if(A>0)lo=Math.max(lo,Math.ceil(b/A));
   else if(A<0)hi=Math.min(hi,Math.floor(b/A));
   else if(b>0){prune++;return null}
   if(lo>hi){prune++;return null}
  }
  // Search interval high to low; all outside impossible, all inside still integer-search verified.
  for(let c=hi;c>=lo;c--){const r1=r.map((x,k)=>Math.max(0,x-c*v[k]));const tail=dfs(i+1,r1,n-c);if(tail!==null)return [[i,c],...tail];}
  memo[i].set(key,Math.max(n,memo[i].get(key)??-1));return null;
 }
 for(let n=lb;n<=Math.min(budget,lb+r0.length-1);n++){
  // A valid rational dual gives slack. Every excess and reduced cost are nonnegative.
  // If axis excess cannot be >=1 and only vectors with reduced cost <= slack may be used,
  // divisibility by gcd is necessary for exact equality on that axis.
  let modFail=false;
  for(const {num,den} of lowers[0].dual){
   const slack=n*den-dot(num,r0);if(slack<0){modFail=true;break}
   const can=moves.filter(m=>den-dot(num,m.v)<=slack);
   for(let i=0;i<r0.length;i++)if(num[i]>slack){
    let divisor=can.reduce((g,m)=>gcd(g,m.v[i]),0);
    if(divisor===0?r0[i]!==0:r0[i]%divisor!==0){modFail=true;break}
   }
   if(modFail)break
  }
  if(modFail){prune++;continue}
  const p=dfs(0,r0,n);if(p!==null){
   const count=p.reduce((s,[_,c])=>s+c,0);if(count!==n)throw Error("invalid exact witness");
   const out=Object.create(null);for(const [j,c] of p)if(c)out[moves[j].id]=c;
   const gains=needs.map((_,i)=>p.reduce((s,[j,c])=>s+c*moves[j].v[i],0));if(!gains.every((g,i)=>g>=r0[i]))throw Error("invalid study coverage");
   return {count,plan:out,nodes,prune,lb,gains};
  }
 }
 return {count:null,reason:'exhausted',nodes,prune,lb};
}

// Cache geometry by axis set; changing current ability or draft only changes RHS.
// 1e12 is an explicit arithmetic safety bound (small determinant denominators);
// beyond this the UI reports inability to calculate rather than a false optimum.
const models=new Map();
export function minimumStudy(axes,needs,{budget=Infinity}={}){if(axes.length<1||axes.length>4||new Set(axes).size!==axes.length||needs.length!==axes.length||needs.some(x=>!Number.isFinite(x)||Math.abs(x)>1e12))throw RangeError("unsupported or invalid study deficit");const key=axes.join(",");if(!models.has(key))models.set(key,make(axes));return solve(models.get(key),needs,budget);}
