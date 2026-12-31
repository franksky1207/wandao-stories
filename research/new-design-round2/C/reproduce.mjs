// C second-round structural feasibility study; only temporary outputs adjacent to this script.
// Run: node /tmp/wandao-c-round2/reproduce.mjs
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
function countsFor(t,profile){
 let L=t.L,h=t.h,k=t.stage,skill=t.type,B=0,N=0,Q=0,C=0,m=h%7;
 if(t.positive){
  if(profile==='B1')B=1;
  else if(profile==='balanced')B=1+((h>>>4)%Math.max(1,skill==='P'?2:Math.min(k,4)));
  else B=Math.max(1,Math.round(L*(0.27+((h>>>5)%3)*0.03)));
 }
 let nb=profile!=='B1'&&t.positive&&k>=2&&(h%19===0);
 if(nb){B=Math.max(B,Math.ceil((L-3)/4));N=L-B;return {N,Q,C,B,mode:'NB'}}
 N=Math.round(L*(m===0||m===1?.54:m===2||m===3?.36:m===4?.43:m===5?.47:.5));
 N=Math.max(1,Math.min(L-B-1,N));let rem=L-B-N;
 if(m===5){Q=0;C=rem}
 else if(m===6&&L<=10){C=0;Q=rem}
 else if(m===4){Q=Math.round(rem*.56);C=rem-Q}
 else{Q=Math.min(Math.max(1,Math.round(rem*.32)),rem);C=rem-Q}
 return {N,Q,C,B,mode:m===5?'NC':m===6&&L<=10?'NQ':m===4?'Q-led':m<=1?'N-led':'C-led'};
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
let profiles=Object.fromEntries(['B1','balanced','heavy'].map(x=>[x,createAllocation(x)]));
let o=profiles.balanced,vmap=new Map(v.map(x=>[x.id,x])),smap=new Map(scenes.map(s=>[s.id,s.academyNumber]));let issues=[];let bounds=[[6,10],[9,15],[12,20],[15,25]];
const bRange=(type,k)=>type==='D'?[[30,50,60],[80,100,110],[130,150,160],[160,170,180]][k-1]:type==='S'?[[0,0,0],[30,50,60],[80,100,110],[130,150,160]][k-1]:k===4?[130,150,160]:[0,0,0];
let totalsByDiff={},taskBands={},countsByAcademy={},qByAcademy={},coreDuplicateTargets=0,onlyN=0,emptyN=0,maxRun=0,maxB=0,byType={};
for(let r of routes){let ts=o.all.filter(t=>t.key.startsWith(r.route+':'));if(ts.length!==4)issues.push('route targets '+r.route);for(let i=0;i<ts.length;i++)if(ts[i].L<bounds[i][0]||ts[i].L>bounds[i][1]||(i>0&&ts[i].L<=ts[i-1].L))issues.push('invalid stage '+ts[i].key)}
for(let t of o.all){
 if(t.points.length!==t.L||Object.values(t.counts).reduce((a,b)=>a+b)!==t.L)issues.push('node count '+t.key);
 let sr=t.points.map(x=>x.kind).join(''),runs=sr.match(/(.)\1*/g).map(x=>x.length);maxRun=Math.max(maxRun,...runs);if(runs.some(x=>x>3))issues.push('run >3 '+t.key);
 if(t.counts.Q+t.counts.C+t.counts.B===0)onlyN++;if(t.counts.N===0)emptyN++;
 let cores=t.points.filter(p=>p.kind==='C').map(p=>p.core);if(new Set(cores).size!==cores.length)coreDuplicateTargets++;
 let bands=bRange(t.type,t.stage),band=bands[H(t.key+':difficulty')%3];if(!t.positive&&t.counts.B!==0)issues.push('prohibited B '+t.key);if(t.positive&&t.counts.B===0)issues.push('missing assumed B '+t.key);
 if(t.counts.B){let k=t.type+':'+t.stage;taskBands[k]??={};taskBands[k][band]=(taskBands[k][band]||0)+1;maxB=Math.max(maxB,t.counts.B)}
 let g=byType[t.type]??={Q:0,C:0,N:0,B:0,L:0};g.L+=t.L;for(let k of ['Q','C','N','B'])g[k]+=t.counts[k];
 for(let p of t.points){
  countsByAcademy[p.academy]=(countsByAcademy[p.academy]||0)+1;if(p.space!=='map-'+p.academy&&smap.get(p.space)!==p.academy)issues.push('invalid scene '+t.key);
  if(p.kind==='C'&&!vmap.get(p.version)?.applicableAcademies.includes(p.academy))issues.push('invalid C mapping '+t.key);
  if(p.kind==='Q')qByAcademy[p.academy]=(qByAcademy[p.academy]||0)+1;
  if(p.kind==='B'){p.equivalentBandSample=band;totalsByDiff[band]=(totalsByDiff[band]||0)+1;if(band<bands[0]||band>bands[2])issues.push('B range '+t.key)}
 }
}
let serial=o.all.map(t=>[t.key,t.L,t.counts,t.hosts,t.points.map(p=>[p.kind,p.academy,p.space,p.version??null,p.equivalentBandSample??null])]);let fnv=H(JSON.stringify(serial)).toString(16).padStart(8,'0');
let audit={issues,onlyN,emptyN,maxRun,coreDuplicateTargets,maxBPerTarget:maxB,countsByAcademy,qByAcademy,academyRange:[Math.min(...Object.values(countsByAcademy)),Math.max(...Object.values(countsByAcademy))],qRange:[Math.min(...Object.values(qByAcademy)),Math.max(...Object.values(qByAcademy))],taskBands,totalsByDiff,byType,fnv};
let edges=[];for(let r of routes){for(let i=2;i<=4;i++)edges.push([r.route+':'+(i-1),r.route+':'+i]);if(r.type==='D')for(let c=1;c<=2;c++)edges.push([r.home+':'+c+':3',r.route+':4'])}
let nodes=o.all.map(t=>t.key),incoming=new Map(nodes.map(x=>[x,0]));for(let [a,b] of edges)incoming.set(b,incoming.get(b)+1);let Q=nodes.filter(n=>incoming.get(n)===0),done=[],depth=new Map(nodes.map(n=>[n,1]));let roots=Q.length;while(Q.length){let n=Q.shift();done.push(n);for(let [a,b] of edges)if(a===n){depth.set(b,Math.max(depth.get(b),depth.get(a)+1));incoming.set(b,incoming.get(b)-1);if(!incoming.get(b))Q.push(b)}}
let DAG={nodes:nodes.length,edges:edges.length,acyclic:done.length===nodes.length,longest:Math.max(...depth.values()),roots};
let study=[];for(let T of [40,120,360,1080]){
 let val=input.axes.map(()=>0),count=colleges.map(()=>0);
 while(val.some(x=>x<T)){
  let best=-1,score=-Infinity;
  for(let k=0;k<colleges.length;k++){let sc=colleges[k].v.reduce((a,x,i)=>a+Math.min(x,Math.max(0,T-val[i])),0),urgency=colleges[k].v.reduce((a,x,i)=>a+x*Math.max(0,T-val[i]),0);sc=sc*1e8+urgency;if(sc>score){score=sc;best=k}}
  count[best]++;val=val.map((x,i)=>x+colleges[best].v[i])
 }
 let n=count.reduce((a,b)=>a+b,0);study.push({T,n,val,lower:Math.ceil(T*10/5),perfectGreatLower:Math.ceil(T*10/10),animationMinutes:n*5/60,quotaMinimumMinutes:Math.max(0,n-100)*10,good:Array.from(count.entries()).filter(x=>x[1]).map(([k,n])=>[colleges[k].id,n])});
}
let quota=[5040,6720,8400].map(s=>({s,min:(s-100)*10,h:(s-100)*10/60,d:(s-100)*10/1440}));let stages=targets.reduce((a,t)=>(a[t.stage]=(a[t.stage]||0)+t.L,a),{});
let summary={sourceMain:input.sourceMain,sourceBlob:input.sourceBlob,scope:'Temporary synthetic structural witness, no formal content, no combat simulation, no repo writes. Not a prescriptive Q/C/N/B allocation.',routes:routes.length,types:countType,stages,profiles:Object.values(profiles).map(x=>x.stats),audit,DAG,study,quota};
assert.deepEqual(Object.values(countType).sort((a,b)=>a-b),[16,40,64]);assert.equal(o.all.length,480);assert.equal(o.stats.points,6720);assert.deepEqual(stages,{1:960,2:1440,3:1920,4:2400});assert.deepEqual(o.stats.totals,{Q:958,C:1861,N:3193,B:708});assert.equal(fnv,'d4e064a8');assert.equal(issues.length,0);assert.equal(coreDuplicateTargets,0);assert.equal(onlyN,0);assert.equal(emptyN,0);assert.equal(maxRun,3);assert.equal(DAG.acyclic,true);assert.equal(DAG.edges,440);assert.equal(DAG.longest,4);
fs.writeFileSync(path.join(dir,'balanced-configuration.json'),JSON.stringify(o.all,null,2));
fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify({profiles:summary.profiles,audit:{fnv,issues,maxRun,coreDuplicateTargets,academyRange:audit.academyRange,qRange:audit.qRange,byType:audit.byType},DAG,study:study.map(x=>({T:x.T,n:x.n})),quota},null,2));
