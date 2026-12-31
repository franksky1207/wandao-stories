// C fourth-round structural feasibility study; only temporary outputs adjacent to this script.
// Run: node /tmp/wandao-r4-C/reproduce.mjs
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

const bProfile={S:[[0,0,0],[1,2,3],[1,3,4],[2,3,5]],P:[[0,0,0],[0,0,0],[0,0,0],[1,2,3]],D:[[1,2,3],[1,2,4],[2,3,5],[2,4,5]]};
const bQuota={};let candidates=targets.filter(t=>t.positive).map(t=>{
 let [lo,center,hi]=bProfile[t.type][t.stage-1],N=nQuota[t.key];
 hi=Math.min(hi,t.L-N-1,Math.floor(t.L/2));
 const base=Math.max(lo,Math.min(hi,center+((t.h>>>8)%3-1)));
 // Preserve low-difficulty, lower-investment witnesses for first-IV and high-fragment progression.
 const low=(H(t.key+':band')%4===0);
 return {t,lo,hi,n:low?lo:base,score:center+((t.h>>>12)%13)/13,low};
});
let deltaB=1008-candidates.reduce((sum,a)=>sum+a.n,0);
while(deltaB!==0){let eligible=candidates.filter(a=>deltaB>0&&!a.low&&a.n<a.hi||deltaB<0&&a.n>a.lo);
 assert(eligible.length>0,'B capacity');
 eligible.sort((a,b)=>deltaB>0?(b.score-b.n)-(a.score-a.n):(a.score-a.n)-(b.score-b.n));
 eligible[0].n+=Math.sign(deltaB);deltaB-=Math.sign(deltaB)}
for(const a of candidates)bQuota[a.t.key]=a.n;
const qQuota={};let qTargets=targets.map(t=>{
 let B=bQuota[t.key]??0,N=nQuota[t.key],rem=t.L-N-B;
 let qRatio=(qFriendly.has(t.home)?.39:.20)-(t.type==='P'?.12:0)+(t.type==='D'?.04:0)+((t.h>>>15)%5-2)*.05;
 if(t.h%11===0)qRatio=0;else if(t.h%17===0)qRatio=.92;
 const cap=Math.floor(3*(t.L+1)/4),lo=Math.max(0,rem-cap),hi=Math.min(rem,cap);
 const ideal=rem*Math.max(0,Math.min(1,qRatio));
 return {t,n:Math.max(lo,Math.min(hi,Math.round(ideal))),lo,hi,ideal};
});
let deltaQ=1344-qTargets.reduce((a,b)=>a+b.n,0);
while(deltaQ!==0){let eligible=qTargets.filter(a=>deltaQ>0?a.n<a.hi:a.n>a.lo);assert(eligible.length>0,'Q capacity');
 eligible.sort((a,b)=>deltaQ>0?(b.ideal-b.n)-(a.ideal-a.n):(a.ideal-a.n)-(b.ideal-b.n));
 eligible[0].n+=Math.sign(deltaQ);deltaQ-=Math.sign(deltaQ)}
for(const a of qTargets)qQuota[a.t.key]=a.n;
function countsFor(t,profile){
 const N=nQuota[t.key], B=bQuota[t.key]??0,Q=qQuota[t.key],C=t.L-N-B-Q;
 return {N,Q,C,B,mode:[N?'N':'',Q?'Q':'',C?'C':'',B?'B':''].join('')}
}
function makeSequence(c,t){
 let r={Q:c.Q,C:c.C,N:c.N,B:c.B},seq=[],last=null,run=0;
 function feasible(rem,last,run){let n=Object.values(rem).reduce((a,b)=>a+b,0);return Object.entries(rem).every(([x,k])=>k<=3*(n-k)+(x===last?3-run:3))}
 while(Object.values(r).some(n=>n>0)){
  let opts=Object.keys(r).filter(x=>r[x]&&!(x===last&&run===3)).map(x=>{
   let z={...r,[x]:r[x]-1},nr=x===last?run+1:1;
   return {x,z,nr,ok:feasible(z,x,nr),score:r[x]*10+(seq.length===0&&x==='N'?1000:0)+(x===last?-2:0)+(x==='B'&&last==='B'?-500:0)};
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

const profiles=Object.fromEntries(['proposed'].map(x=>[x,createAllocation(x)]));
// These templates are candidate narrative functions, NOT new combat mechanics or authored plot.
// Ordered roles establish an illustrative causal arc; final resolution appears only at last battle.
const purposes={
 S:[
  ['確認並解除直接威脅','打通受阻進程','取得任務線索','處理新證據揭示的衝突','終結當階衝突'],
  ['處理首次事件','排除連帶威脅','驗證行動後果','應對反轉衝突','完成當階戰鬥目標']
 ],
 P:[
  ['解除作業現場障礙','取得任務專用物件','排除不同來源後續威脅','保全獨立作業結果','收束生產事件'],
  ['處理妨礙作業事件','找回任務專用物件','修復作業環境所需戰鬥','處理新問題','排除最後阻礙']
 ],
 D:[
  ['取得碎片相關線索','排除通行威脅','取得任務專用物品','處理線索揭示的新衝突','完成碎片取得的戰鬥條件'],
  ['介入首次碎片事件','處理新的阻礙','回收指定任務物品','排除後續守護威脅','收束當片事件的衝突']
 ]
};
function roleSequence(t,b){
 if(!b)return [];
 let p=purposes[t.type][H(t.key+':purpose')%2];
 if(b===1)return [p[4]];
 if(b===2)return [p[0],p[4]];
 if(b===3)return [p[0],p[2],p[4]];
 if(b===4)return [p[0],p[1],p[3],p[4]];
 return p;
}
const bRange=(type,k)=>type==='D'?[[30,50,60],[80,100,110],[130,150,160],[160,170,180]][k-1]:type==='S'?[[0,0,0],[30,50,60],[80,100,110],[130,150,160]][k-1]:k===4?[130,150,160]:[0,0,0];
const bounds=[[6,10],[9,15],[12,20],[15,25]];
const vmap=new Map(v.map(x=>[x.id,x])),smap=new Map(scenes.map(s=>[s.id,s.academyNumber]));
const blank=()=>({Q:0,C:0,N:0,B:0,L:0});
function tally(group,key,kind){let g=group[key]??=blank();g[kind]++;g.L++}
let results={};
for(const [name,o] of Object.entries(profiles)){
 let issues=[],byType={},byStage={},byHome={},byVisit={},byDifficulty={},byTargetLength={},bHistogram={},bHeavy=[],qHome={},purposeCounts={},sameBattlePurposeTargets=0,maxAdjacentB=0,bandByTypeStage={},allLow={},coreDuplicateTargets=0,maxRun=0;
 for(let r of routes){let ts=o.all.filter(t=>t.key.startsWith(r.route+':'));assert.equal(ts.length,4);for(let i=0;i<ts.length;i++)assert(ts[i].L>=bounds[i][0]&&ts[i].L<=bounds[i][1]&&(!i||ts[i].L>ts[i-1].L));}
 for(let t of o.all){
  let counts=blank(), seq=t.points.map(x=>x.kind).join(''), b=t.counts.B;
  let run=Math.max(...seq.match(/(.)\1*/g).map(x=>x.length));maxRun=Math.max(maxRun,run);
  if(run>3)issues.push('run '+t.key);
  if(!t.counts.N||!t.counts.Q&&!t.counts.C&&!b)issues.push('no story/play '+t.key);
  if((!t.positive&&b)||(t.positive&&!b))issues.push('B band '+t.key);
  if(t.positive){bHistogram[b]=(bHistogram[b]||0)+1;if(b>=5)bHeavy.push(t.key)}
  const bands=bRange(t.type,t.stage),chosen=bands[H(t.key+':difficulty')%3];
  let seen=new Set(),purposeSet=new Set(),bIndex=0;const low=H(t.key+':band')%4===0;const bRuns=seq.match(/B+/g)||[];maxAdjacentB=Math.max(maxAdjacentB,...bRuns.map(x=>x.length));
  for(let p of t.points){
   tally(byType,t.type,p.kind);tally(byStage,t.stage,p.kind);tally(byHome,t.home,p.kind);tally(byVisit,p.academy,p.kind);counts[p.kind]++;counts.L++;
   if(p.space!=='map-'+p.academy&&smap.get(p.space)!==p.academy)issues.push('space '+t.key);
   if(p.kind==='C'){if(!vmap.get(p.version)?.applicableAcademies.includes(p.academy))issues.push('bad version '+t.key);if(seen.has(p.core))coreDuplicateTargets++;seen.add(p.core)}
   if(p.kind==='B'){const level=low?bands[0]:bands[(H(t.key+':band')+bIndex)%3];p.equivalentBandSample=level;
      const intent=roleSequence(t,b)[bIndex];p.causalPurposeCandidate=intent;
      p.completionFamilyCandidate=/任務.*物[件品]|任務線索|碎片相關線索/.test(intent)?'任務物品取得':'指定擊倒';
      const tactics=['群敵與範圍清除','少量強敵與單體輸出','首領候選與續航壓力','混合敵群與控制價值','不同敵種或波次的節奏差異'];
      p.tacticalCandidate=tactics[(H(t.key+':tactical')+bIndex)%tactics.length];
      p.causalReviewRequired=true;p.goalLink=bIndex===0?'建立本次衝突及玩家介入責任':'前一支點的結果須造成新目的，不是再打一遍';
      if(purposeSet.has(intent))sameBattlePurposeTargets++;purposeSet.add(intent);
      purposeCounts[intent]=(purposeCounts[intent]||0)+1;
      byDifficulty[level]=(byDifficulty[level]||0)+1;let g=bandByTypeStage[t.type+t.stage]??={};g[level]=(g[level]||0)+1;assert(level>=bands[0]&&level<=bands[2]);bIndex++}
  }
  if(b&&t.points.filter(p=>p.kind==='B').every(p=>p.equivalentBandSample===bands[0])){let z=allLow[t.type+t.stage]??={targets:0,B:0};z.targets++;z.B+=b}
  assert.equal(counts.L,t.L);for(let k of ['Q','C','N','B'])assert.equal(t.counts[k],counts[k]);
 }
 assert.equal(o.all.length,480);assert.equal(o.stats.points,6720);assert.deepEqual(o.stats.totals,{Q:1344,C:2688,N:1680,B:1008});assert.equal(maxRun,3);assert.equal(issues.length,0);assert.equal(coreDuplicateTargets,0);
 assert.equal(o.stats.zeroB,0);assert.equal(o.stats.actualGameplayMissing,0);assert.equal(sameBattlePurposeTargets,0);assert.equal(maxAdjacentB,1);
 results[name]={...o.stats,byType,byStage,byHome,byVisit,byDifficulty,bHistogram,bHeavyCount:bHeavy.length,maxRun,coreDuplicateTargets,purposeCounts,sameBattlePurposeTargets,maxAdjacentB,bandByTypeStage,allLow,repeatControl:{samePurposeAllBattlesWithinTarget:o.stats.totals.B-o.stats.positives,targetsWithFourOrMore:Object.values(bHistogram).slice(3).reduce((a,b)=>a+b,0)},issues,versionMean:o.stats.totals.C/v.length,coreMean:o.stats.totals.C/70,maxBattlePerTarget:Math.max(...o.all.map(t=>t.counts.B)),examples:o.all.filter(t=>['01:1:1','02:2:1','04:3:2','38:3:4','20:2:4','01:1:4'].includes(t.key))};
 fs.writeFileSync(path.join(dir,name+'-configuration.json'),JSON.stringify(o.all));
}
let edges=[];for(let r of routes){for(let i=2;i<=4;i++)edges.push([r.route+':'+(i-1),r.route+':'+i]);if(r.type==='D')for(let c=1;c<=2;c++)edges.push([r.home+':'+c+':3',r.route+':4'])}
let nodes=targets.map(t=>t.key), incoming=new Map(nodes.map(x=>[x,0]));for(let [a,b] of edges)incoming.set(b,incoming.get(b)+1);let queue=nodes.filter(n=>incoming.get(n)===0),roots=queue.length,done=[],depth=new Map(nodes.map(n=>[n,1]));while(queue.length){let n=queue.shift();done.push(n);for(let [a,b] of edges)if(a===n){depth.set(b,Math.max(depth.get(b),depth.get(a)+1));incoming.set(b,incoming.get(b)-1);if(!incoming.get(b))queue.push(b)}}
let DAG={nodes:nodes.length,edges:edges.length,roots,depth:Math.max(...depth.values()),acyclic:done.length===nodes.length};assert(DAG.acyclic);assert.equal(DAG.edges,440);
// Small local counterfactual: replace eight B with meaningful C slots, without claiming those difficulty bands are satisfied.
let contrast=[];const template=profiles.proposed.all;let grouped={};for(let t of template.filter(t=>t.positive&&t.counts.B===1)){(grouped[t.type+t.stage]??=[]).push(t);}
for(let group of Object.keys(grouped).sort()){
 for(let t of grouped[group]){
  if(contrast.length>=8||contrast.filter(x=>x.group===group).length>=2)break;
  let j=t.points.findIndex(p=>p.kind==='B'),seq=t.points.map(p=>p.kind).join('');
  let newseq=seq.slice(0,j)+'C'+seq.slice(j+1);if(/(.)\1{3}/.test(newseq))continue;
  let old=t.points[j],used=new Set(t.points.filter(p=>p.kind==='C').map(p=>p.core));let v=byAcademy[old.academy].find(v=>!used.has(v.core));if(!v)continue;
  contrast.push({key:t.key,group,old:seq,alternative:newseq,version:v.id,academy:old.academy,space:old.space,note:'Positive battle difficulty is not verified by this no-B candidate; content and rule applicability need explicit review.'});
 }
}
assert.equal(contrast.length,8);
let report={scope:'Fourth-round synthetic witness, not formal content or new battle test.',source:input.round4VerifiedMain,sourceDesignBlob:input.round4DesignBlob,previousInputSource:input.sourceMain,sourceBlob:input.sourceBlob,results,DAG,nonBattleContrast:{changed:contrast,totals:{Q:1344,C:2696,N:1680,B:1000},positiveTargetsWithoutB:8,prohibitedTargetsStillNoB:112,scope:'Local structural contrast, NOT confirmation of formal difficulty compliance.'},quota:{initial:100,regenerationMinutes:10,points:6720,minMinutes:66200}};
fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(report,null,2));
for(let [k,r] of Object.entries(results))console.log(k,JSON.stringify({totals:r.totals,byType:r.byType,byStage:r.byStage,bHistogram:r.bHistogram,bHeavyCount:r.bHeavyCount,maxBattlePerTarget:r.maxBattlePerTarget,uniqueVersions:r.uniqueVersions,uniqueCores:r.uniqueCores,versionRange:[r.minVersionCount,r.maxVersionCount],maxCoreCount:r.maxCoreCount,uniqueVersionAcademyPairs:r.uniqueVersionAcademyPairs,maxPairUse:r.maxPairUse,representedNodes:r.representedNodes,nonrepresentedNodes:r.nonrepresentedNodes,NBtargets:r.NBtargets,nonbattleNoQ:r.nonbattleNoQ,nonbattleNoC:r.nonbattleNoC,cross:r.cross,spaces:r.spaces,spaceMin:r.spaceMin,spaceMax:r.spaceMax}));


