// Fixed order is a distinct subset: this is author analysis, NEVER sampling policy.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const dir=path.dirname(new URL(import.meta.url).pathname);
const choose=(n,k)=>{if(k<0||k>n)return 0;let v=1;for(let i=1;i<=Math.min(k,n-k);i++)v*=((n-i+1)/i);return v};
const binomTail=(n,k,p)=>{if(k<=0)return 1;if(k>n)return 0;let s=0;for(let i=k;i<=n;i++)s+=choose(n,i)*p**i*(1-p)**(n-i);return s};
export function fixedReport(counts){
 assert(counts.length===4&&counts.every(x=>Number.isInteger(x)&&x>=0));
 const n=counts.reduce((a,b)=>a+b,0),max=Math.max(...counts);
 // Exact one-position binomial tail under equal positions; Bonferroni upper
 // bound for "one of the 4 exceeds observed max". Only an audit signal,
 // not assumption that natural-order answer locations should be random.
 const upperBound=n===0?null:Math.min(1,4*binomTail(n,max,.25));
 return {n,counts,share:n?counts.map(x=>x/n):null,upperBound,
   review:n===0?'none':n<12?'small subset: inspect every fixed rationale, no distribution inference':(max/n>=.5||upperBound<.05)?'priority independent bias review; never auto alter correct/natural order':'ordinary independent fixed-order review'};
}
export function constantGuessModel(counts,shuffled){
 const fixed=counts.reduce((a,b)=>a+b,0),population=fixed+shuffled;assert(population>=10);
 const out=counts.map(good=>{
  let p=0,w=0;const bad=fixed-good;
  for(let k=0;k<=10;k++)for(let l=0;l<=10-k;l++){
   const m=10-k-l,weight=choose(good,k)*choose(bad,l)*choose(shuffled,m)/choose(population,10);
   if(weight){w+=weight;p+=weight*binomTail(m,6-k,.25);}
  }
  assert(Math.abs(w-1)<1e-10);return p;
 });
 return {population,fixed,shuffled,probability:out,model:'mathematical constant-position strategy, uniform unique draw + independent fair shuffled choices; NOT human pass rate, not a new quota'};
}
const scenarios=[
 {name:'existing U3 one ascending-number fixture (C)',counts:[0,0,1,0],shuffled:14},
 {name:'all shuffled 300 abstract identities',counts:[0,0,0,0],shuffled:300},
 {name:'balanced fixed abstract 100, shuffled 200',counts:[25,25,25,25],shuffled:200},
 {name:'biased fixed abstract 100, shuffled 200',counts:[3,7,80,10],shuffled:200},
 {name:'same biased fixed abstract 100, all fixed pool',counts:[3,7,80,10],shuffled:0},
 {name:'small fixed example 4, randomized rest',counts:[0,0,4,0],shuffled:296},
 {name:'fixed family count (separate subgroups example)',counts:[0,4,8,0],shuffled:288}
].map(({name,counts,shuffled})=>({name,fixed:fixedReport(counts),constantGuess:constantGuessModel(counts,shuffled)}));
assert(scenarios[3].fixed.review.startsWith('priority'));assert.equal(scenarios[5].fixed.review.startsWith('small'),true);assert(Math.abs(scenarios[1].constantGuess.probability[0]-.019727706909179688)<1e-14);assert.deepEqual(scenarios[2].fixed.counts,[25,25,25,25]);
fs.writeFileSync(path.join(dir,'evidence/order-audit.json'),JSON.stringify({label:'observed isolated fixed specimen plus abstract audit stress; no formal content or imposed position quota',scenarios},null,2));console.log(scenarios);
