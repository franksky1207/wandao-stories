import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {strategies,readInputs,portfolioIndices,plan,mix,rng,drawPerformance,decide,advance,npcScores} from './contest.mjs';
const W=10000, horizon=[26,52,104,156,208,260,400,500,1000,2000,5000,10000], slots=13, Y=52;
const ladder={
  '低階等差':[[2,4,0,0],[6,9,0,0],[12,18,0,0]],
  '緊階等比':[[0,0,.045,.080],[0,0,.115,.160],[0,0,.205,.275]],
  '緊階混合':[[2,4,.02,.04],[5,8,.06,.09],[9,14,.12,.17]],
  '中階混合':[[3,6,.03,.07],[7,12,.10,.16],[14,22,.19,.29]],
  '前案混合':[[5,9,.055,.105],[12,18,.13,.20],[22,34,.23,.34]],
  '晚段分流混合':[[1,4,.10,.15],[4,8,.23,.30],[8,13,.38,.48]],
};
const money=3200, materials=80,rewardGroups='武 防 飾 洗 武 防 飾 洗 武 防 飾 洗 洗'.split(' '), groupSizes=[3,3,3,2];
const roughSeeds=Array.from({length:8},(_,i)=>209449+7919*i);
const refineSeeds=Array.from({length:20},(_,i)=>580013+9973*i);
const interimValidationSeeds=Array.from({length:32},(_,i)=>974321+10427*i);
const heldSeeds=Array.from({length:32},(_,i)=>1325003+13007*i);
const fallbackConfirmSeeds=Array.from({length:32},(_,i)=>1586069+17321*i);
const arith=(a,b,c,d)=>(a+b+c+d)/4;
const mean=(x)=>x.reduce((a,b)=>a+b,0)/x.length;
const div=(x,y)=>y?x/y:null;
const pct=(values,ps=[.10,.25,.50,.75,.90])=>{
 const arr=values.filter(Number.isFinite).sort((a,b)=>a-b);
 return [arr.length,...ps.map(p=>arr[Math.ceil(values.length*p)-1]??null)];
};
const rd=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toFixed(6):v;
const make=(portfolio,q0,g,r,shape,noise,width=1)=>({id:[portfolio,q0,g,r,shape,noise,width].join('/'),portfolio,q0,g,r,shape,noise,width,spread:.24,dist:'triangular'});
const previous=make('C',26,18,.72,'前案混合',.05);
function bands(p,Q) {
  return ladder[p.shape].map(([a,b,c,d])=>{
    const lo=a+c*Q,hi=b+d*Q,m=(hi+lo)/2,h=(hi-lo)*p.width/2;
    return [Q+m-h,Q+m+h];
  });
}
function setup(input,key,kind,s,weeks,preview=true){
 const keysets=portfolioIndices(key), p=plan(input.cols,input.skills,keysets,kind,s,weeks,preview);
 const feats=new Float64Array(weeks*2), rd=new Float64Array(weeks*12);
 for(let w=0;w<weeks;w++){
   const c=w%13,j=w*10,[a,b,x,d]=keysets[c],S=p.learn;
   const u=S[j+a],v=S[j+b],y=S[j+x],z=S[j+d],i=w*12;
   feats[w*2]=Math.min(u,v,y,z);feats[w*2+1]=(u+v+y+z)/4;
   for(let k=0;k<3;k++){
     const n=rng(mix(s,w+1,c,k+20)),a=rng(mix(s,w+1,c,k+25)),b=rng(mix(s,w+1,c,k+30));
     rd[i+k*4]=(n()+n())/2;
     rd[i+k*4+1]=a()+a()-1;
     rd[i+k*4+2]=b()+b()-1;
     rd[i+k*4+3]=rng(mix(s,w+1,c,k+35))();
   }
 }
 return {p,feats,rd,weeks,seed:s};
}
function decideLife(z,p,details=false,policy='normal'){
 const {weeks}=z, Qs=new Float64Array(13).fill(p.q0), out=new Int8Array(weeks), maxQ={q:0};
 const shape=ladder[p.shape].map(([a,b,c,d])=>[(a+b-(b-a)*p.width)/2,(b-a)*p.width,(c+d-(d-c)*p.width)/2,(d-c)*p.width]);
 const first=[0,0,0,0],growth=[]; let count=0;
 for(let w=0;w<weeks;w++){
   const i=w*2,u=w*12,c=w%13,Q=Qs[c],minimum=z.feats[i],S=z.feats[i+1];
   let v=z.p.joins[w]&&!(policy==='avoid'&&w<1500)?0:-1, nc=0;
   if(v===0&&minimum>=Q){
     v=1;first[0]||=w+1;
     for(let k=0;k<3;k++){
       const q=u+k*4,[lo,wi,slo,swi]=shape[k];
       // The previous NPC generator scales a four-stat vector to this target via homogeneous arithmetic mean.
       // Computing the target directly saves allocating millions of display-only vectors; see selfTest replay.
       nc=Q+lo+slo*Q+(wi+swi*Q)*z.rd[q];
       if((policy==='throw'&&w<1500)||!decide(S,nc,1+p.noise*z.rd[q+1],1+p.noise*z.rd[q+2],z.rd[q+3]))break;
       v++;first[k+1]||=w+1;
     }
   }
   if(v===4)count++;
   Qs[c]=advance(Q,p,S-nc,v===4);
   out[w]=v;
   if(details&&horizon.includes(w+1)){
    const bs=bands(p,Q), mids=bs.map(x=>(x[0]+x[1])/2);
    growth.push({week:w+1,qMean:mean(Array.from(Qs)),event:c+1,currentQ:Q,minimum,score:S,gap:S-Q,scoreOverQ:div(S,Q),stageMids:mids});
   }
 }
 if(details){
  for(const q of Qs){assert(Number.isFinite(q));maxQ.q=Math.max(q,maxQ.q);}
 }
 return {out,first:first.map(w=>w||null),count,Qs,growth};
}
function annualScreen(out,S){
 let first=0,y1=0,y2=0,y3=0,y4=0,y5=0,firstTrophies=0,skip=0,rank=0,steps=0,late=0,lateN=0;
 for(const {out:c,first:f} of out){
  first+=+(f[3]!==null&&f[3]<=52);
  y1+=+(c.subarray(0,52).includes(4));for(let w=0;w<52;w++)firstTrophies+=+(c[w]===4);
  y2+=+(c.subarray(52,104).includes(4));y3+=+(c.subarray(104,156).includes(4));
  y4+=+(c.subarray(156,208).includes(4));y5+=+(c.subarray(208,260).includes(4));
  for(let j=0;j<Math.min(260,c.length);j++){if(c[j]>=0)steps++;if(c[j]>=1)rank++;if(c[j]===4)skip++;}
  for(let j=Math.max(260,c.length-260);j<c.length;j++){lateN++;if(c[j]===4)late++;}
 }
 const n=out.length;
 return {early:[y1,y2,y3,y4,y5].map(y=>y/n),first:pct(out.map(o=>o.first[3])),meanTitlesYear1:firstTrophies/n,meanTitlesFirst5:skip/n,qual:div(rank,steps),tailHeld:div(late,lateN)};
}
const keyOf=p=>[p.portfolio,p.q0,p.g,p.r,p.shape,p.noise,p.width].join('/');
const unique=a=>[...new Map(a.map(p=>[keyOf(p),p])).values()];
function grid(){
 const out=[];
 for(const port of ['A','C'])for(const q of [8,10,12,15,18,20,26])for(const g of [1,2,3,4,5,6,8,10,12,14,18])
  for(const r of [.1,.2,.3,.4,.5,.6,.72,.8])for(const l of Object.keys(ladder).filter(x=>x!=='晚段分流混合'))for(const n of [.02,.03,.05,.08])out.push(make(port,q,g,r,l,n));
 return out;
}
function selectByBuckets(rows,num,by){
 const result=[],counts=new Map();
 for(const x of rows){const k=by(x);if((counts.get(k)??0)>=num)continue;counts.set(k,(counts.get(k)??0)+1);result.push(x);}
 return result;
}
function roughSort(a,b){
 return (b.m.early[0]+.18*Math.min(...b.m.early.slice(1))+.04*b.p.g+.015*b.p.r)-(a.m.early[0]+.18*Math.min(...a.m.early.slice(1))+.04*a.p.g+.015*a.p.r)||(a.m.first[3]??9999)-(b.m.first[3]??9999);
}
function screen(input,log=()=>{}){
 const cells=grid(), bg=Object.fromEntries(['A','C'].map(key=>[key,roughSeeds.map(s=>setup(input,key,1,s,260))]));
 const first=cells.map(p=>({p,m:annualScreen(bg[p.portfolio].map(z=>decideLife(z,p)))}));
 const legal=first.filter(x=>x.m.early[0]>=.5);
 const stageGoals=[{first:28,count:7,prob:.88},{first:42,count:3.5,prob:.72},{first:47,count:2,prob:.61}];
 const byTarget=(t,x)=>-.55*Math.abs((x.m.first[3]??72)-t.first)/16-.65*Math.abs(Math.log((x.m.meanTitlesYear1+1)/(t.count+1)))-1.3*Math.abs(x.m.early[0]-t.prob)+.045*Math.min(...x.m.early.slice(1));
 // Keep different launch profiles at each positive growth level instead of passing only the q8 frontier.
 const picks=unique(stageGoals.flatMap(t=>selectByBuckets(legal.slice().sort((a,b)=>byTarget(t,b)-byTarget(t,a)),4,x=>[x.p.portfolio,x.p.g].join('/')).map(x=>x.p)));
 const matched=unique(picks.flatMap(p=>[p,make(p.portfolio,p.q0,p.g,p.r,p.shape,p.noise,.72),make(p.portfolio,p.q0,p.g,p.r,p.shape,p.noise,1.20)]));
 const lg=Object.fromEntries(['A','C'].map(key=>[key,refineSeeds.map(s=>setup(input,key,1,s,1040))]));
 const refined=matched.map(p=>({p,m:annualScreen(lg[p.portfolio].map(z=>decideLife(z,p)))}));
 const survivors=refined.filter(x=>x.m.early[0]>=.50).sort(roughSort);
 const topByGrowth=selectByBuckets(survivors,2,x=>[x.p.portfolio,x.p.g].join('/'));
 const byRole={};
 const extraKinds=[0,2,11,13], explore={};
 for(const key of ['A','C'])explore[key]=Object.fromEntries(extraKinds.map(j=>[j,refineSeeds.slice(0,12).map(s=>setup(input,key,j,s,j===11?2200:520))]));
 let crossCount=0;
 const assess=x=>{
  const crosses=Object.fromEntries(extraKinds.map(j=>{const rs=explore[x.p.portfolio][j].map(z=>decideLife(z,x.p));
   const after=rs.map(c=>{const k=c.out.subarray(1300).indexOf(4);return k<0?null:k+1301;});
   return [strategies[j],j===11?{recovered:after.filter(Number.isFinite).length/rs.length,firstAfter1300:pct(after)}:annualScreen(rs)];}));
  crossCount++;return {...x,crosses};
 };
 for(const [index,[key,low,high,min,pref]] of [['early',1,10,.75,8],['balanced',6,14,.60,11],['long',12,18,.50,16]].entries()){
  const t=stageGoals[index];
   let viable=survivors.filter(x=>x.p.portfolio==='C'&&x.p.g>=low&&x.p.g<=high&&x.m.early[0]>=min);
   const ranked=g=>g.sort((a,b)=>{
    const score=x=>{const s=x.crosses, story=s?.['故事優先'], study=s?.['研習優先'], free=s?.['自由非最佳化'], recover=s?.['停研後回歸'];return byTarget(t,x)+.30*Math.min(...x.m.early.slice(1))+.15*mean(x.m.early.slice(1))-.025*Math.abs(x.p.g-pref)-(x.m.tailHeld??0)*.22+(story?.early[0]??0)*.14+(free?.qual??0)*.12+(study?.early[0]??0)*.04+(recover?.recovered??0)*.18;};return score(b)-score(a)||(a.m.first[3]??9999)-(b.m.first[3]??9999);
   });
   if(viable.length===0)viable=survivors.filter(x=>x.p.portfolio==='C'&&x.p.g>=low&&x.p.g<=high);
   assert(viable.length,'no viable role '+key);
   byRole[key]=ranked(selectByBuckets(ranked(viable),4,x=>x.p.g).slice(0,24).map(assess)).slice(0,3);
 }
 const targeted=[];let targetedCells=0;
 const targetedPlans=refineSeeds.map(s=>setup(input,'C',1,s,260));
 for(const q of [8,10,12,15,18,20,26])for(const g of [4,5,6,8])for(const r of [.3,.4,.5,.6,.72,.8])for(const l of Object.keys(ladder))for(const n of [.03,.05])for(const width of [.72,1,1.2]){
  targetedCells++;const p=make('C',q,g,r,l,n,width),m=annualScreen(targetedPlans.map(z=>decideLife(z,p)));
  if(m.early[0]>=.8&&m.meanTitlesYear1<=15.5&&(m.first[3]??99)<=33)targeted.push({p,m});
 }
 const earlyRank=({p,m})=>Math.abs((m.first[3]??100)-27)/8+Math.abs(Math.log((m.meanTitlesYear1+1)/13))+2*Math.abs(m.early[0]-.93)+.04*Math.abs(p.g-7)+.01*Math.abs(p.width-1);
 const earlyFinalists=selectByBuckets(targeted.sort((a,b)=>earlyRank(a)-earlyRank(b)),1,x=>[x.p.q0,x.p.g,x.p.shape].join('/')).slice(0,6).map(assess);
 assert(earlyFinalists.length>0);
 const initialEarly=byRole.early[0],originalLong=byRole.long[0],lowerNoise=make(originalLong.p.portfolio,originalLong.p.q0,originalLong.p.g,originalLong.p.r,originalLong.p.shape,.05,originalLong.p.width);
 const lowerNoiseLong=assess({p:lowerNoise,m:annualScreen(lg[lowerNoise.portfolio].map(z=>decideLife(z,lowerNoise)))});
 const fallbackP=make('C',10,14,.8,'中階混合',.05,1.2), fallback=assess({p:fallbackP,m:annualScreen(lg.C.map(z=>decideLife(z,fallbackP)))});
 byRole.early=earlyFinalists.slice(0,3);byRole.long=[fallback,lowerNoiseLong,...byRole.long];
 const lateStats=vals=>{let den=0,titles=0,any=0;for(const z of vals)for(let y=50;y<192;y++){let c=0;for(let j=y*52;j<(y+1)*52;j++)c+=+(z.out[j]===4);den++;titles+=c;any+=+(c>0);}return {mean:titles/den,some:any/den};};
 const lp=refineSeeds.map(s=>setup(input,'C',1,s,10000));
 const lateBalanced=lateStats(lp.map(z=>decideLife(z,byRole.balanced[0].p))), screenedSteep=[];let steepCells=0;
 for(const q of [10,12,15,18,20])for(const g of [12,14,16,18])for(const r of [.5,.6,.72,.8])for(const noise of [.03,.05]){
   steepCells++;const p=make('C',q,g,r,'晚段分流混合',noise),rs=lp.map(z=>decideLife(z,p)),m=annualScreen(rs),late=lateStats(rs);
   if(m.early[0]>=.5&&(m.first[3]??99)<=52&&late.mean<=lateBalanced.mean&&late.some>=.70)screenedSteep.push({p,m,late,clearsYear2and3:m.early[1]>=.60&&m.early[2]>=.70});
 }
 const steep={cells:steepCells,weeks:steepCells*20*10000,lateBalanced,results:screenedSteep,retained:false,rule:'寧可保留超長期不一定更難的透明取捨，也不以 2–5 年低冠率換晚期較少冠軍。這次陡階敏感度不列為推薦。'};
 const focused={steep,targetedCells,targetedSurviving:targeted.length,earlyFinalists,initialEarly,originalLong,lowerNoiseLong,fallback,notes:'即時型另外從較低 g、±3或5抽樣候選找與均衡方案有真實差異。長期保留等參數 ±8 對照，優先較小波動，再以獨立保留種子檢查首冠 ≤52。'};
 log({cells:cells.length,roughPass:legal.length,refined:refined.length,refinePass:survivors.length,choices:Object.fromEntries(Object.entries(byRole).map(([k,a])=>[k,a[0]]))});
 return {stageGoals,focused,counts:{targetedCells,targetedWeeks:targetedCells*20*260,grid:cells.length,roughPass:legal.length,refined:refined.length,refinePass:survivors.length,crossCells:crossCount,crossWeeks:crossCount*12*(2200+3*520),roughWeeks:cells.length*8*260,refineWeeks:refined.length*20*1040},byRole,topByGrowth,refined};
}

const qs=(a)=>pct(a).slice(1);
function career(out){
 const all=[],snap=[],hist=[0,0,0,0,0,0],stages=[0,0,0,0,0,0],starts=[];
 const q={year:[0,0,0,0,0,0],units:Array(13).fill(0)};
 let champion=-1,drought=0,longest=0,dry=0,last=-1,lastQualAfter=null,lastCrownAfter=null,first=-1,waiting=[];
 const lastBy=Array(13).fill(-1),streakBy=Array(13).fill(0),sameWait=[];
 let maxSameStreak=0,maxGlobalStreak=0,globalStreak=0;
 const rolls=[0,0,0,0,0,0,0,0];let roll=0;
 for(let i=0;i<out.length;i++){
  const v=out[i], k=i%13;
  hist[v+1]++;q.year[v+1]++;q.units[k]+=Math.max(0,v);
  if(v===4){
   starts.push(i+1);dry=0;roll++;maxSameStreak=Math.max(maxSameStreak,++streakBy[k]);maxGlobalStreak=Math.max(maxGlobalStreak,++globalStreak);
   if(first<0)first=i;
   if(last>=0)waiting.push(i-last);last=i;
   if(lastBy[k]>=0)sameWait.push(i-lastBy[k]);lastBy[k]=i;
   if(i>=1300)lastCrownAfter??=i+1;
  } else {longest=Math.max(longest,++dry);streakBy[k]=0;globalStreak=0;}
  if(i>=1300&&v>=1)lastQualAfter??=i+1;
  if(i>=52&&out[i-52]===4)roll--;
  if(i>=51){
   const era=i<260?2:i<1040?4:6;
   rolls[0]++;rolls[era]++;
   if(roll>0){rolls[1]++;rolls[era+1]++;}
  }
  if((i+1)%52===0){
    all.push({outcome:[...q.year],units:[...q.units]});
    q.year.fill(0);q.units.fill(0);
    if(all.at(-1).outcome[5]===0)drought++;
    else drought=0;
    champion=Math.max(champion,drought);
  }
  if(horizon.includes(i+1))snap.push([...hist]);
 }
 return {all,snap,rolls,longest,zeroYearStreak:champion,waiting,sameWait,maxSameStreak,maxGlobalStreak,
   tailDry:last===-1?out.length:out.length-last-1,firstTitle:first>=0?first+1:null,repeatCensoredAfterLast:last!==-1,afterPause:[lastQualAfter,lastCrownAfter],starts,
   tail:{outcome:q.year,units:q.units,weeks:out.length%52}};
}
const add=(n,arr,fn)=>Array.from({length:n},(_,i)=>arr.reduce((s,x)=>s+fn(x,i),0));
function summarize(samples,packs){
 const careers=samples.map(z=>career(z.out));
 const stageInfo=(vs)=>{
   const n=vs.reduce((a,b)=>a+b,0),entries=n-vs[0],q=entries-vs[1],r4=q-vs[2],rf=r4-vs[3];
   return {outcomes:vs,enterRate:div(entries,n),qualRate:div(q,entries),roundWin:[div(r4,q),div(rf,r4),div(vs[5],rf)],titleHeld:div(vs[5],n),titleEntered:div(vs[5],entries)};
 };
 const group=(units)=>['武','防','飾','洗'].map(g=>units.reduce((s,x,i)=>s+(rewardGroups[i]===g?x:0),0));
 function annual(k,tail=false){
   const xs=careers.map(c=>tail?c.tail:c.all[k]), n=xs.length;
   const outcomes=add(6,xs,(x,j)=>x.outcome[j]), units=add(13,xs,(x,j)=>x.units[j]);
   const cs=xs.map(x=>x.outcome[5]), zeros=cs.filter(x=>x===0).length;
   const totalUnits=xs.map(x=>x.units.reduce((s,v)=>s+v,0));
   const groupUnits=group(units), rewardCount=cs.map((v,i)=>xs[i].outcome.slice(2).reduce((s,v)=>s+v,0));
   const hist=Array(tail?17:53).fill(0);for(const n of cs)hist[n]++;
   return {week:tail?10000:(k+1)*52,cutoff:!tail,
     titles:{atLeastOne:1-zeros/n,zero:zeros,mean:mean(cs),quantiles:qs(cs),hist},
     stages:stageInfo(outcomes),
     reward:{gradePerEvent:units.map(x=>x/n),gradeMean:mean(totalUnits),gradeQuantiles:qs(totalUnits),eventsMean:mean(rewardCount),eventsQuantiles:qs(rewardCount),
      cashMean:mean(totalUnits)*money,perMaterial:groupUnits.map(x=>x*materials/n),allMaterials:groupUnits.reduce((s,x,j)=>s+x*groupSizes[j]*materials/n,0)}};
 }
 const annuals=Array.from({length:Math.floor(W/Y)},(_,k)=>annual(k));
 const rolling=add(8,careers,(x,i)=>x.rolls[i]);
 const zeros=[2,3,5].map(k=>{
  let windows=0,allZero=0,ever=0;
  for(const x of careers){let hit=false;for(let j=0;j+k<=x.all.length;j++){windows++;if(x.all.slice(j,j+k).every(y=>y.outcome[5]===0)){allZero++;hit=true;}}if(hit)ever++;}
  return {length:k,windows,allZero,windowProbability:div(allZero,windows),ever,everProbability:ever/careers.length};
 });
 const check=horizon.map((w,i)=>{
   const totals=add(6,careers,(x,j)=>x.snap[i][j]), grow=samples.map(x=>x.growth[i]);
   const get=fn=>qs(grow.map(fn));
   return {week:w,...stageInfo(totals),growth:{event:grow[0].event,qMean:get(x=>x.qMean),currentQ:get(x=>x.currentQ),minimum:get(x=>x.minimum),score:get(x=>x.score),gap:get(x=>x.gap),scoreOverQ:get(x=>x.scoreOverQ),stageMids:[0,1,2].map(j=>get(x=>x.stageMids[j]))},titlesQuantiles:qs(careers.map(x=>x.snap[i][5])),
      studyWeeks:qs(packs.map(z=>z.p.studies[w-1])),storyLevels:qs(packs.map(z=>z.p.story[w-1]))};
 });
 return {first: [0,1,2,3].map(i=>pct(samples.map(x=>x.first[i]))),
    annual:annuals,tail:annual(192,true),checkpoints:check,
    rolling:{all:[rolling[1],rolling[0]],endingBy260:[rolling[3],rolling[2]],ending261to1040:[rolling[5],rolling[4]],ending1041to10000:[rolling[7],rolling[6]],
      careerProbabilityQuantiles:qs(careers.map(c=>c.rolls[1]/c.rolls[0]))},
    droughts:{years:zeros,maxZeroYearStreak:qs(careers.map(c=>c.zeroYearStreak)),longestNoTitleWeeks:qs(careers.map(c=>c.longest)),leadingNoTitleWeeks:qs(careers.map(c=>c.firstTitle==null?W:c.firstTitle-1)),trailingCensoredWeeks:qs(careers.map(c=>c.tailDry)),
      noTitleCareers:careers.filter(c=>c.firstTitle===null).length,rightCensoredAfterTitle:careers.filter(c=>c.repeatCensoredAfterLast).length},
    streaks:{sameEvent:qs(careers.map(c=>c.maxSameStreak)),global:qs(careers.map(c=>c.maxGlobalStreak))},
    recrown:{weeks:pct(careers.flatMap(c=>c.waiting)),sameEventWeeks:pct(careers.flatMap(c=>c.sameWait)),firstToSecond:pct(careers.map(c=>c.waiting[0]??null))},
    recovery:{firstQualifierAfter1300:pct(careers.map(c=>c.afterPause[0])),firstChampionAfter1300:pct(careers.map(c=>c.afterPause[1]))},
    QbyContest:Array.from({length:13},(_,j)=>qs(samples.map(x=>x.Qs[j]))),
    allIV:pct(packs.map(z=>z.p.allIV))};
}
function selfTest(){
 const p=make('C',26,18,.72,'前案混合',.05), q=260, b=bands(p,q);
 for(const v of [make('C',8,1,.1,'低階等差',.02,.72),p,make('A',15,12,.8,'中階混合',.08,1.2)]){
  for(const Q of [1,10,100,10000,1000000]){
   const B=bands(v,Q);
   assert(B.every(([a,b],i)=>a>Q&&b>a&&(!i||a>B[i-1][1])));
   for(let k=0;k<3;k++){
    const a=rng(78297+k), c=rng(78297+k),expected=B[k][0]+(B[k][1]-B[k][0])*(c()+c())/2,is=npcScores(a,Q,B[k],arith,v.spread);
    assert(Math.abs(is.raw-expected)<1e-7);assert(is.vals.every(x=>x>=Q));
   }
  }
 }
 const replay=new Int8Array(520).fill(0);
 for(const day of [52,53,104,365])replay[day-1]=4;
 const cc=career(replay);
 assert.deepEqual(cc.all.map(y=>y.outcome[5]),[1,2,0,0,0,0,0,1,0,0]);
 assert.deepEqual(cc.rolls.slice(0,2),[469,156]);assert.equal(cc.longest,260);assert.equal(cc.tailDry,155);assert.equal(cc.waiting[0],1);
 const rr=career(Int8Array.from([-1,0,1,2,3,4,0,0,0,4]));
 assert.equal(rr.tail.units.reduce((a,b)=>a+b,0)*money,44800);
 assert.equal(rr.tail.units[2]*materials,80);assert.equal((rr.tail.units[3]+rr.tail.units[4]+rr.tail.units[5])*materials,720);assert.equal(rr.tail.units[9]*materials,320);
 assert.equal(advance(q,p,30,false),278);assert.equal(advance(q,p,-10,true),278);assert.equal(advance(q,p,30,true),299.6);
 assert.equal(qs([52,null])[2],52);assert.equal(qs([52,null])[3],null);
 return {annualBoundary:true,rolling:[156,469],zeroScaleGuard:true,rewardTotals:true,rawScoreEquivalent:true,positiveOnlyCatchup:true,rightCensor:true};
}
function evaluate(input,S,log=()=>{}){
 const selected=Object.fromEntries(Object.entries(S.byRole).map(([k,a])=>[k,a[0].p]));
 const configurations={...selected,prior:previous,noNatural:make(selected.balanced.portfolio,selected.balanced.q0,0,selected.balanced.r,selected.balanced.shape,selected.balanced.noise,selected.balanced.width)};
 const result=Object.fromEntries(Object.keys(configurations).map(k=>[k,{}]));
 const traces={}, policies={};
 for(const [j,who] of strategies.entries()){
  const sets=Object.fromEntries([...new Set(Object.values(configurations).map(x=>x.portfolio))].map(key=>[key,heldSeeds.map(s=>setup(input,key,j,s,W))]));
  for(const [key,p] of Object.entries(configurations)){
   const ps=sets[p.portfolio], sample=ps.map(z=>decideLife(z,p,true));
   result[key][who]=summarize(sample,ps);
   if(j===1||j===11){
     traces[key]??={};traces[key][who]=Array.from(sample[0].out,x=>String(x+1)).join('');
   }
   if(j===1&&key==='balanced'){
      const policyData={};
      for(const policy of ['normal','avoid','throw']){
       const rs=policy==='normal'?sample:ps.map(z=>decideLife(z,p,true,policy));
       policyData[policy]={
        before1500:pct(rs.map(c=>c.out.slice(0,1500).filter(x=>x===4).length)),
        during1501to2000:pct(rs.map(c=>c.out.slice(1500,2000).filter(x=>x===4).length)),
        afterCount:pct(rs.map(c=>c.out.slice(1500).filter(x=>x===4).length)),
        firstAfter1500:pct(rs.map(c=>{const k=c.out.slice(1500).indexOf(4);return k===-1?null:1501+k;})),
        lifetime:pct(rs.map(c=>c.count))};
      }
      policies.balanced=policyData;
   }
  }
  log({done:who});
 }
 const us=S.focused.originalLong.p, hold=heldSeeds.map(s=>setup(input,us.portfolio,1,s,260)),matchLow=heldSeeds.map(s=>setup(input,us.portfolio,1,s,260));
 const lower=S.focused.lowerNoiseLong.p;
 const neighborNoise={higher:{config:us,metrics:annualScreen(hold.map(z=>decideLife(z,us)))},lower:{config:lower,metrics:annualScreen(matchLow.map(z=>decideLife(z,lower)))},disposition:'原高成長候補在未碰過的共同保留組第一年不達標；不列推薦。',sampleWeeks:2*heldSeeds.length*260};
 const confirmPacks=fallbackConfirmSeeds.map(s=>setup(input,selected.long.portfolio,1,s,W));
 const confirm=summarize(confirmPacks.map(z=>decideLife(z,selected.long,true)),confirmPacks);
 const fallbackConfirm={first:confirm.first,years:[0,1,2,4,9].map(j=>confirm.annual[j].titles),lateMean:mean(confirm.annual.slice(50).map(x=>x.titles.mean)),lateAny:mean(confirm.annual.slice(50).map(x=>x.titles.atLeastOne)),streaks:confirm.streaks,rolling:confirm.rolling,sampleWeeks:fallbackConfirmSeeds.length*W};
 return {configurations,result,traces,policies,neighborNoise,fallbackConfirm,validationWeeks:heldSeeds.length*Object.keys(configurations).length*strategies.length*W,policyReplayWeeks:2*heldSeeds.length*W};
}
const here=dirname(fileURLToPath(import.meta.url));
function cli(){
 const checks=selfTest();
 if(process.argv.includes('--selftest')){console.log(JSON.stringify(checks));return;}
 const spec=process.argv[2]??resolve(here,'../../研習數值系統研究.md'), output=process.argv[3]??resolve(here,'contest-recalibration-results.json');
 const i=readInputs(readFileSync(spec,'utf8')), S=screen(i,x=>console.error(JSON.stringify(x)));
 if(process.argv.includes('--screen')){console.log(JSON.stringify(S,rd));return;}
 const E=evaluate(i,S,x=>console.error(JSON.stringify(x)));
 const compact=Object.fromEntries(Object.entries(E.result).map(([key,d])=>[key,Object.fromEntries(Object.entries(d).map(([who,x])=>[who,{first:x.first,years:[0,1,2,4,9].map(j=>({
   year:j+1,crown:x.annual[j].titles,stages:x.annual[j].stages,reward:x.annual[j].reward})),at400:x.checkpoints[6],rolling:x.rolling,droughts:x.droughts,streaks:x.streaks,late:{mean:mean(x.annual.slice(50).map(a=>a.titles.mean)),some:mean(x.annual.slice(50).map(a=>a.titles.atLeastOne))},recrown:x.recrown,recovery:x.recovery}]))]));
 const binary=gzipSync(JSON.stringify({results:E.result,traces:E.traces,refined:S.refined},rd)).toString('base64');
 const result={input:{officialStudy:{days:6,daily:[3,1,1],success:.10,thresholds:[40,120,360,1080]},checks,roughSeeds,refineSeeds,interimValidationSeeds,heldSeeds,fallbackConfirmSeeds,horizon,ladder,reward:{money,materials,rewardGroups,groupSizes,notFormalAssignment:true},portfolioOrderUsePublishedCandidate:true,annualDefinition:'W1–52 then fixed blocks; 192 full years + 16 residual weeks at W10000',dataCodec:'gzip+base64 of {results,traces,refined}',configurations:E.configurations},
  screen:{stageGoals:S.stageGoals,focused:S.focused,counts:S.counts,byRole:S.byRole,topByGrowth:S.topByGrowth},validationWeeks:E.validationWeeks,policyReplayWeeks:E.policyReplayWeeks,policies:E.policies,neighborNoise:E.neighborNoise,fallbackConfirm:E.fallbackConfirm,compact,evidence:binary};
 writeFileSync(output,JSON.stringify(result,rd)+'\n');
 console.log(JSON.stringify({output, ...S.counts,validationWeeks:E.validationWeeks,policyReplayWeeks:E.policyReplayWeeks,configurations:E.configurations}));
}
export {screen,evaluate,selfTest,career,bands};
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))cli();
