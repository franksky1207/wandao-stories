// C third-round structural feasibility study; only temporary outputs adjacent to this script.
// Run: node /tmp/wandao-r3-C/reproduce.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const dir=path.dirname(fileURLToPath(import.meta.url));
const input=JSON.parse(fs.readFileSync(path.join(dir,'input.json'),'utf8'));
const {routes,versions:v,scenes,collegeVectors:colleges,skillRequirements:req}=input;
const H=str=>{let h=2166136261;for(let ch of str)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const pairPatterns=[[[6,10,17,23],[10,14,15,17]],[[7,13,17,19],[9,11,15,21]],[[8,14,15,19],[8,10,17,21]],[[7,11,17,21],[9,13,15,19]],[[8,12,16,20],[8,12,16,20]]];
let countType={S:0,P:0,D:0},targets=[];
for(let r of routes){
 let k=countType[r.type]++,lens=pairPatterns[Math.floor(k/2)%pairPatterns.length][k%2];
 for(let i=0;i<4;i++){
  let positive=r.type==='D'||(r.type==='S'&&i>0)||(r.type==='P'&&i===3);
  targets.push({...r,stage:i+1,L:lens[i],key:r.route+':'+(i+1),positive,h:H(r.route+':'+i)});
 }
}

const qFriendly=new Set('01 02 03 04 05 06 07 08 09 11 12 20 21 23 25 26 28 29 30 31 39'.split(' '));
// N is allocated at school level: diverse independent-event counts, largest residual correction, same in every candidate.
// Category and stage do not establish hard quotas. Count is a synthetic extent, not a claim of existing narrative events.
let nQuota={};let scored=targets.map(t=>{
 const narrative=t.L*(0.20+((t.h>>>7)%11)/100)+(t.type==='D'?.35:0);
 const n=Math.max(1,Math.floor(narrative));
 return {t,n,r:narrative-n};
});
let totalN=scored.reduce((a,b)=>a+b.n,0);
let d=1680-totalN;
scored.sort((a,b)=>d>=0?b.r-a.r:a.r-b.r);
for(let i=0;d!==0;i++){let a=scored[i%scored.length];if(d>0&&a.n<a.t.L-1){a.n++;d--}else if(d<0&&a.n>1){a.n--;d++}}
for(let {t,n} of scored)nQuota[t.key]=n;
function countsFor(t,profile){
 let L=t.L,h=t.h,k=t.stage,kind=t.type,N=nQuota[t.key],Q=0,C=0,B=0;
 // Minimal-B stress: one meaningful conflict per target in positive difficulty. Higher-B stress gives more battles
 // to artifact routes and high-stage combat abilities. No battle in all 112 prohibited targets.
 if(t.positive){
   if(profile==='challenge'||profile==='quiz') B=1;
   else if(profile==='mixed') B=1+(kind==='D'||k>=3?((h>>>4)%3===0?1:0):0)+(kind==='D'&&k>=3&&((h>>>10)%3===0)?1:0);
   else B=1+Math.floor(k/2)+(kind==='D'?1:0)+((h>>>8)%2);
 }
 B=Math.min(B,L-N-1);
 let rem=L-N-B;
 let qRatio=(qFriendly.has(t.home)?.48:.25)-(kind==='P'?.13:0)+(kind==='D'?.06:0);
 qRatio+=profile==='challenge'?-0.12:profile==='mixed'?0.06:profile==='quiz'?0.27:0.02;
 qRatio+=((h>>>15)%5-2)*.055;
 if(h%11===0)qRatio=0; // C-led event: no contrived quiz
 else if(h%17===0)qRatio=.95; // Q-led event: no mandatory C
 // occasional valid N+B-only arc, only where all actual gameplay has a battle purpose and rhythm can be woven.
 if(profile==='battle'&&t.key==='01:3:1'){
  const bAll=L-N;if(bAll<=Math.min(6,3*(N+1)))return {N,Q:0,C:0,B:bAll,mode:'NB-stress'};
 }
 Q=Math.round(rem*Math.max(0,Math.min(1,qRatio)));C=rem-Q;
 // Same-type run <=3 is only a quality-oriented witness; transfer overflow to other gameplay type.
 const cap=Math.floor(3*(L+1)/4);
 if(C>cap){let overflow=C-cap; C-=overflow;Q+=overflow;}
 if(Q>cap){let overflow=Q-cap;Q-=overflow;C+=overflow;}
 return {N,Q,C,B,mode:B&&Q===0&&C===0?'NB':Q===0?'NC'+(B?'B':''):C===0?'NQ'+(B?'B':''):B?'NQCB':'NQC'}
}
function makeSequence(c,t){
 let r={Q:c.Q,C:c.C,N:c.N,B:c.B},seq=[],last=null,run=0;
 function feasible(rem,last,run){let n=Object.values(rem).reduce((a,b)=>a+b,0);return Object.entries(rem).every(([x,k])=>k<=3*(n-k)+(x===last?3-run:3))}
 while(Object.values(r).some(n=>n>0)){
  let opts=Object.keys(r).filter(x=>r[x]&&!(x===last&&run===3)).map(x=>{
   let z={...r,[x]:r[x]-1},nr=x===last?run+1:1;
   return {x,z,nr,ok:feasible(z,x,nr),score:r[x]*10+(seq.length===0&&x==='N'?1000:0)+(x===last?-2:0)};
  }).filter(y=>y.ok).sort((a,b)=>b.score-a.score||a.x.localeCompare(b.x));
  if(!opts.length)throw Error('cannot weave '+t.key);
  let o=opts[0];r=o.z;last=o.x;run=o.nr;seq.push(o.x)
 }
 return seq;
}
let byAcademy={};for(let i=1;i<=40;i++){let id=String(i).padStart(2,'0');byAcademy[id]=v.filter(x=>x.applicableAcademies.includes(id))}
function createAllocation(profile){
 let uses={},coreUses={},pairs={},all=[],visited={},modes={},cross={home:0,one:0,two:0},travel=0,runViol=0;
 for(let t of targets){
  let c=countsFor(t,profile),seq=makeSequence(c,t),host=[t.home],h=t.h,k=t.stage;
  if(!(k===1&&t.type!=='D')&&(h>>>8)%10<4){
   host.push(t.milestones[k-1]);if(k>1&&(h>>>12)%7===0){let second=t.milestones[(k+1)%4];if(!host.includes(second))host.push(second)}
  }
  host=[...new Set(host)];cross[host.length===1?'home':host.length===2?'one':'two']++;
  let locs=host.length===2&&((h>>>15)%3===0)?[...host,t.home]:host;travel+=locs.length-1;
  let targetCores=new Set(),lastC=[];
  let points=seq.map((x,j)=>{
   let part=Math.min(locs.length-1,Math.floor(j*locs.length/seq.length)),academy=locs[part];
   let spaces=['map-'+academy,...scenes.filter(y=>y.academyNumber===academy).map(y=>y.id)],space=spaces[(Math.floor(j/3)+(h>>>18)+part)%spaces.length];visited[space]=(visited[space]||0)+1;
   if(x==='C'){
    let cand=byAcademy[academy],filtered=cand.filter(z=>!targetCores.has(z.core)&&!lastC.includes(z.core));if(!filtered.length)filtered=cand.filter(z=>!lastC.includes(z.core));if(!filtered.length)filtered=cand;
    let best=filtered.slice().sort((a,b)=>(uses[a.id]||0)-(uses[b.id]||0)||(coreUses[a.core]||0)-(coreUses[b.core]||0)||(H(t.key+':'+j+':'+a.id)%100000-H(t.key+':'+j+':'+b.id)%100000))[0];
    if(!best)throw Error('missing applicable C '+academy);uses[best.id]=(uses[best.id]||0)+1;coreUses[best.core]=(coreUses[best.core]||0)+1;pairs[academy+':'+best.id]=(pairs[academy+':'+best.id]||0)+1;targetCores.add(best.core);lastC.push(best.core);
    return {kind:x,academy,space,version:best.id,core:best.core,represented:best.implementedAcademies.includes(academy)}
   }
   return {kind:x,academy,space};
  });
  if(/(.)\1{3}/.test(seq.join('')))runViol++;
  modes[c.mode]=(modes[c.mode]||0)+1;
  all.push({key:t.key,type:t.type,stage:t.stage,home:t.home,L:t.L,positive:t.positive,counts:{Q:c.Q,C:c.C,N:c.N,B:c.B},mode:c.mode,hosts:locs,points});
 }
 let totals=all.reduce((a,t)=>{for(let k of ['Q','C','N','B'])a[k]+=t.counts[k];return a},{Q:0,C:0,N:0,B:0});
 let cc=all.flatMap(t=>t.points).filter(p=>p.kind==='C');
 let stats={profile,totals,targets:all.length,points:Object.values(totals).reduce((a,b)=>a+b),runViol,cross,travel,spaces:Object.keys(visited).length,spaceMin:Math.min(...Object.values(visited)),spaceMax:Math.max(...Object.values(visited)),modes,uniqueVersions:Object.keys(uses).length,uniqueCores:Object.keys(coreUses).length,maxVersionCount:Math.max(...Object.values(uses)),minVersionCount:Math.min(...Object.values(uses)),maxCoreCount:Math.max(...Object.values(coreUses)),uniqueVersionAcademyPairs:Object.keys(pairs).length,representedNodes:cc.filter(x=>x.represented).length,nonrepresentedNodes:cc.filter(x=>!x.represented).length,maxPairUse:Math.max(...Object.values(pairs)),positives:all.filter(t=>t.positive).length,zeroB:all.filter(t=>!t.positive&&t.counts.B!==0).length,actualGameplayMissing:all.filter(t=>t.counts.Q+t.counts.C+t.counts.B<1).length,NBtargets:all.filter(t=>t.counts.Q===0&&t.counts.C===0&&t.counts.B>0).length,nonbattleNoQ:all.filter(t=>!t.positive&&t.counts.Q===0).length,nonbattleNoC:all.filter(t=>!t.positive&&t.counts.C===0).length};
 return {stats,all,uses,coreUses,pairs,visited}
}

const profiles=Object.fromEntries(['challenge','quiz','mixed','battle'].map(x=>[x,createAllocation(x)]));
const bRange=(type,k)=>type==='D'?[[30,50,60],[80,100,110],[130,150,160],[160,170,180]][k-1]:type==='S'?[[0,0,0],[30,50,60],[80,100,110],[130,150,160]][k-1]:k===4?[130,150,160]:[0,0,0];
const bounds=[[6,10],[9,15],[12,20],[15,25]];
const vmap=new Map(v.map(x=>[x.id,x])),smap=new Map(scenes.map(s=>[s.id,s.academyNumber]));
const blank=()=>({Q:0,C:0,N:0,B:0,L:0});
function tally(group,key,kind){let g=group[key]??=blank();g[kind]++;g.L++}
let results={};
for(const [name,o] of Object.entries(profiles)){
 let issues=[],byType={},byStage={},byHome={},byVisit={},byDifficulty={},byTargetLength={},bHistogram={},bHeavy=[],qHome={},coreDuplicateTargets=0,maxRun=0;
 for(let r of routes){let ts=o.all.filter(t=>t.key.startsWith(r.route+':'));assert.equal(ts.length,4);for(let i=0;i<ts.length;i++)assert(ts[i].L>=bounds[i][0]&&ts[i].L<=bounds[i][1]&&(!i||ts[i].L>ts[i-1].L));}
 for(let t of o.all){
  let counts=blank(), seq=t.points.map(x=>x.kind).join(''), b=t.counts.B;
  let run=Math.max(...seq.match(/(.)\1*/g).map(x=>x.length));maxRun=Math.max(maxRun,run);
  if(run>3)issues.push('run '+t.key);
  if(!t.counts.N||!t.counts.Q&&!t.counts.C&&!b)issues.push('no story/play '+t.key);
  if((!t.positive&&b)||(t.positive&&!b))issues.push('B band '+t.key);
  if(t.positive){bHistogram[b]=(bHistogram[b]||0)+1;if(b>=5)bHeavy.push(t.key)}
  const bands=bRange(t.type,t.stage),chosen=bands[H(t.key+':difficulty')%3];
  let seen=new Set();
  for(let p of t.points){
   tally(byType,t.type,p.kind);tally(byStage,t.stage,p.kind);tally(byHome,t.home,p.kind);tally(byVisit,p.academy,p.kind);counts[p.kind]++;counts.L++;
   if(p.space!=='map-'+p.academy&&smap.get(p.space)!==p.academy)issues.push('space '+t.key);
   if(p.kind==='C'){if(!vmap.get(p.version)?.applicableAcademies.includes(p.academy))issues.push('bad version '+t.key);if(seen.has(p.core))coreDuplicateTargets++;seen.add(p.core)}
   if(p.kind==='B'){p.equivalentBandSample=chosen;byDifficulty[chosen]=(byDifficulty[chosen]||0)+1;assert(chosen>=bands[0]&&chosen<=bands[2])}
  }
  assert.equal(counts.L,t.L);for(let k of ['Q','C','N','B'])assert.equal(t.counts[k],counts[k]);
 }
 assert.equal(o.all.length,480);assert.equal(o.stats.points,6720);assert.equal(o.stats.totals.N,1680);assert.equal(maxRun,3);assert.equal(issues.length,0);assert.equal(coreDuplicateTargets,0);
 assert.equal(o.stats.zeroB,0);assert.equal(o.stats.actualGameplayMissing,0);
 results[name]={...o.stats,byType,byStage,byHome,byVisit,byDifficulty,bHistogram,bHeavyCount:bHeavy.length,maxRun,coreDuplicateTargets,issues,versionMean:o.stats.totals.C/v.length,coreMean:o.stats.totals.C/70,maxBattlePerTarget:Math.max(...o.all.map(t=>t.counts.B)),examples:o.all.filter(t=>['01:1:1','02:2:1','04:3:2','38:3:4'].includes(t.key))};
 fs.writeFileSync(path.join(dir,name+'-configuration.json'),JSON.stringify(o.all));
}
let edges=[];for(let r of routes){for(let i=2;i<=4;i++)edges.push([r.route+':'+(i-1),r.route+':'+i]);if(r.type==='D')for(let c=1;c<=2;c++)edges.push([r.home+':'+c+':3',r.route+':4'])}
let nodes=targets.map(t=>t.key), incoming=new Map(nodes.map(x=>[x,0]));for(let [a,b] of edges)incoming.set(b,incoming.get(b)+1);let queue=nodes.filter(n=>incoming.get(n)===0),roots=queue.length,done=[],depth=new Map(nodes.map(n=>[n,1]));while(queue.length){let n=queue.shift();done.push(n);for(let [a,b] of edges)if(a===n){depth.set(b,Math.max(depth.get(b),depth.get(a)+1));incoming.set(b,incoming.get(b)-1);if(!incoming.get(b))queue.push(b)}}
let DAG={nodes:nodes.length,edges:edges.length,roots,depth:Math.max(...depth.values()),acyclic:done.length===nodes.length};assert(DAG.acyclic);assert.equal(DAG.edges,440);
let report={scope:'Third-round synthetic witness, not formal content or new battle test.',source:input.round3VerifiedMain,sourceDesignBlob:input.round3DesignBlob,previousInputSource:input.sourceMain,sourceBlob:input.sourceBlob,results,DAG,quota:{initial:100,regenerationMinutes:10,points:6720,minMinutes:66200}};
fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(report,null,2));
for(let [k,r] of Object.entries(results))console.log(k,JSON.stringify({totals:r.totals,byType:r.byType,byStage:r.byStage,bHistogram:r.bHistogram,bHeavyCount:r.bHeavyCount,maxBattlePerTarget:r.maxBattlePerTarget,uniqueVersions:r.uniqueVersions,uniqueCores:r.uniqueCores,versionRange:[r.minVersionCount,r.maxVersionCount],maxCoreCount:r.maxCoreCount,uniqueVersionAcademyPairs:r.uniqueVersionAcademyPairs,maxPairUse:r.maxPairUse,representedNodes:r.representedNodes,nonrepresentedNodes:r.nonrepresentedNodes,NBtargets:r.NBtargets,nonbattleNoQ:r.nonbattleNoQ,nonbattleNoC:r.nonbattleNoC,cross:r.cross,spaces:r.spaces,spaceMin:r.spaceMin,spaceMax:r.spaceMax}));

