import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {axes,strategies,readInputs,plan,mix,rng,drawPerformance,decide,npcScores,qualifies} from './contest.mjs';
import {PORTFOLIOS} from './contest-portfolio.mjs';

export const MATERIALS=Object.freeze({'武器':['岩芯鋼','韌藤絲','隕晶砂'],'防具':['幻獸鱗','護苔絮','耐蝕鹽'],'飾品':['偏光片','定彩粉','承紋坯'],'洗煉':['定相砂','映靈露']});
const types=Object.keys(MATERIALS), materials=Object.values(MATERIALS).flat();
const order=[0,1,3,6,4,2,9,5,10,12,8,7,11], materialOrder='洗煉 武器 防具 洗煉 飾品 武器 洗煉 防具 飾品 洗煉 武器 防具 飾品'.split(' ');
const materialById=Object.fromEntries(order.map((id,j)=>[id,materialOrder[j]]));
const oldOrder=Array.from({length:13},(_,i)=>i);
export function makeCycle(key,layout=order){
 return layout.map((id,index)=>{
  const [name,stats]=PORTFOLIOS[key][id];
  return {id,index,name,axes:[...stats],indices:stats.map(s=>axes.indexOf(s)),material:materialById[id]};
 });
}
export const OFFICIAL_CYCLE=makeCycle('A');
export const WEEKS=10000;
export const CHECKPOINTS=[13,26,52,104,156,260,500,1000,2000,5000,10000];
export const PARAMS=Object.freeze({q0:12,natural:8,chase:.6,arithmetic:true,wave:.05,distribution:'triangular',spread:.24,cashPerGrade:3200,materialPerGrade:80});
export const arith=(a,b,c,d)=>(a+b+c+d)/4;
export const modelBands=Q=>[[1.026*Q+2.7,1.074*Q+6.3],[1.094*Q+6.5,1.166*Q+12.5],[1.18*Q+13.2,1.30*Q+22.8]];

export function sealedRound({stats,Q,attend=true,week=1,eventId=0,seed=1,makeNpc,performance,tie,observeNpc}){
 const P=arith(...stats);
 if(!attend)return {place:0,P,opponentRaw:null,npcs:0,won:0};
 if(!qualifies(...stats,Q))return {place:1,P,opponentRaw:null,npcs:0,won:0};
 const bands=modelBands(Q);let place=2,opponentRaw=null;
 for(let level=0;level<3;level++){
  const args={level,Q,range:bands[level],week,eventId};
  const base=rng(mix(seed,week,eventId,level+20));
  // Exact former constrained four-axis generation, not only its algebraic target.
  const npc=makeNpc?makeNpc({...args,rand:base}):npcScores(base,Q,args.range,arith,PARAMS.spread);
  opponentRaw=npc.raw;
  observeNpc?.(npc,args);
  const pp=rng(mix(seed,week,eventId,level+25)),nn=rng(mix(seed,week,eventId,level+30));
  const a=performance?performance({...args,side:'player',rand:pp}):drawPerformance(pp,PARAMS.distribution,PARAMS.wave);
  const b=performance?performance({...args,side:'npc',rand:nn}):drawPerformance(nn,PARAMS.distribution,PARAMS.wave);
  let u=1;
  if(P*a===opponentRaw*b&&P===opponentRaw){
   const t=rng(mix(seed,week,eventId,level+35));u=tie?tie({...args,rand:t}):t();
  }
  if(!decide(P,opponentRaw,a,b,u))return {place,P,opponentRaw,npcs:level+1,won:level};
  place++;
 }
 return {place,P,opponentRaw,npcs:3,won:3};
}
export function createState(){
 return {Q:Array(13).fill(PARAMS.q0),trophies:Array.from({length:13},()=>({counts:[0,0,0,0],last:null})),lastWeek:Array(13).fill(0),lastSettledWeek:0,cash:0,materials:Object.fromEntries(materials.map(m=>[m,0]))};
}
export function settleOutcome({state,week,event,result,chase=PARAMS.chase}){
 const id=event.id, place=result.place;
 if(!Number.isSafeInteger(week)||week<1||(week-1)%13!==event.index)throw new RangeError("edition must match its scheduler slot");
 if(state.lastWeek[id]>=week||state.lastSettledWeek>=week)return {applied:false};
 const catchup=place===5?chase*Math.max(0,result.P-result.opponentRaw):0;
 state.lastWeek[id]=week;state.lastSettledWeek=week;
 state.Q[id]+=PARAMS.natural+catchup;
 const grade=Math.max(0,place-1),cash=grade*PARAMS.cashPerGrade,perMaterial=grade*PARAMS.materialPerGrade,m=event.material;
 if(grade>0){
  const tr=state.trophies[id];
  tr.counts[grade-1]++;tr.last={place,week};
  state.cash+=cash;for(const name of MATERIALS[m])state.materials[name]+=perMaterial;
 }
 const reward={cash,perMaterial,material:m,awardId:grade>0?id+':'+week:null,materialNames:[...MATERIALS[m]]};
 return {applied:true,natural:PARAMS.natural,catchup,reward};
}
export function checkDocument(md){
 const rows=md.split('\n').map(l=>l.split('|').slice(1,-1).map(s=>s.trim())).filter(r=>/^\d{1,2}$/.test(r[0])&&types.includes(r.at(-1))&&r.length===4);
 assert.equal(rows.length,13);
 for(const [i,row] of rows.entries()){
  const e=OFFICIAL_CYCLE[i];assert.equal(Number(row[0]),i+1);assert.equal(row[1],e.name);assert.deepEqual(row[2].split('、'),e.axes);assert.equal(row[3],e.material);
 }
 return true;
}
export function scheduleGaps(cycle=OFFICIAL_CYCLE){
 return Object.fromEntries(types.map(t=>{
  const s=cycle.filter(x=>x.material===t).map(x=>x.index+1);
  return [t,{slots:s,intervals:s.map((v,i)=>(s[(i+1)%s.length]-v+13)%13)}];
 }));
}
const styles={
 prior:{key:'C',formalOrder:false,chase:.8},
 chaseOnly:{key:'C',formalOrder:false,chase:.6},
 axesOnly:{key:'A',formalOrder:false,chase:.8},
 orderOnly:{key:'C',formalOrder:true,chase:.8},
 official:{key:'A',formalOrder:true,chase:.6}
};
const roots=[0,1,2,3,4,5,6,7,8,9,10,11,12,13];
const pairKinds=[0,1,2,3,12,13];
const quant=(arr)=>{
 const a=arr.filter(Number.isFinite).sort((a,b)=>a-b);
 return {observed:a.length,total:arr.length,p:[.1,.25,.5,.75,.9].map(k=>a[Math.ceil(arr.length*k)-1]??null)};
};
const by=(a,fn)=>a.map(fn);
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const zd=(a,b)=>b?a/b:null;
const rd=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toFixed(8):v;
const seeds=Array.from({length:64},(_,i)=>2533099+16057*i);
const ts=['未參賽','海選失敗','八強','四強','亞軍','冠軍'];
const bins=a=>{const c={};for(const x of a)c[x]=(c[x]??0)+1;return Object.entries(c).map(([k,v])=>[+k,v]).sort((a,b)=>a[0]-b[0]);};
const stat=a=>({...quant(a),mean:a.length?avg(a):null,min:a.length?a.reduce((s,x)=>Math.min(s,x),Infinity):null,max:a.length?a.reduce((s,x)=>Math.max(s,x),-Infinity):null});
const placementStats=(codes)=>{
 const held=codes.reduce((a,b)=>a+b,0),entries=held-codes[0],pass=entries-codes[1],sf=pass-codes[2],rf=sf-codes[3],crown=codes[5];
 return {counts:codes,countHeld:held,countEntries:entries,absenceRate:zd(codes[0],held),qualRate:zd(pass,entries),roundCounts:[pass,sf,rf],roundWins:[sf,rf,crown],
  conditional:[zd(sf,pass),zd(rf,sf),zd(crown,rf)],perHeld:codes.map(x=>zd(x,held)),perEntered:codes.slice(1).map(x=>zd(x,entries)),championHeld:zd(crown,held),championEntered:zd(crown,entries)};
};

function makeLearner(input,cfg,kind,seed,n){
 const historical=makeCycle(cfg.key,oldOrder);
 const current=cfg.formalOrder?makeCycle(cfg.key):historical;
 const usesPreview=kind===12;
 const from=plan(input.cols,input.skills,(usesPreview?current:historical).map(e=>e.indices),kind,seed,n);
 // The old simulator encoded intended specialty names by historical slots. Translate positions,
 // not intentions; deterministic attendance for 3/4/5/9 uses probability 1 in plan().
 if(cfg.formalOrder&&[3,4,5,9].includes(kind))
  for(let i=0;i<n;i++){
   const id=current[i%13].id;
   from.joins[i]=+(kind===3?id===0:kind===4?[0,3].includes(id):kind===5?[0,3,6,10].includes(id):id===(i+1<=500?0:3));
  }
 return from;
}
function runLife(learner,cycle,cfg,seed,n,snap){
 const state=createState(), seq=new Uint8Array(n), checks=[];
 const first={pass:null,r8:null,sf:null,runner:null,champion:null,reachedSf:null,reachedFinal:null};
 const natural=Array(13).fill(0),extra=Array(13).fill(0),spent={npcCount:0,upset:0,rewards:0,checkedRounds:0}, lastRec=Array(4).fill(0);
 const resourceGaps=types.map(()=>[]), trophiesTotal=[0,0,0,0];let timeline=[];
 const codes=[0,0,0,0,0,0], same=Array(13).fill(0),sameMax=Array(13).fill(0),lastTitleBy=Array(13).fill(0);
 let global=0,maxGlobal=0,prevTitle=0,maxDry=0,dry=0,recoveryQual=null,recoveryCrown=null;
 const firstPast=[];const repeat=[],sameRepeat=[];
 for(let i=0;i<n;i++){
  const week=i+1,e=cycle[i%13], id=e.id,[a,b,c,d]=e.indices,base=i*10;
  const Q=state.Q[id],stats=[learner.learn[base+a],learner.learn[base+b],learner.learn[base+c],learner.learn[base+d]];
  const outcome=sealedRound({stats,Q,attend:!!learner.joins[i],week,eventId:id,seed});
  const v=outcome.place;seq[i]=v;codes[v]++;
  if(v>=2){first.pass??=week;if(week>1300)recoveryQual??=week;}
  if(v>=3)first.reachedSf??=week;
  if(v>=4)first.reachedFinal??=week;
  if(v>=2)first[['r8','sf','runner','champion'][v-2]]??=week;
  if(v===5){
   if(week>1300)recoveryCrown??=week;
   if(outcome.P<outcome.opponentRaw)spent.upset++;
   if(prevTitle)repeat.push(week-prevTitle);prevTitle=week;
   if(lastTitleBy[id])sameRepeat.push(week-lastTitleBy[id]);lastTitleBy[id]=week;
   sameMax[id]=Math.max(sameMax[id],++same[id]);
   maxGlobal=Math.max(maxGlobal,++global);dry=0;
  }else{
   same[id]=0;global=0;maxDry=Math.max(maxDry,++dry);
  }
  const ledger=settleOutcome({state,week,event:e,result:outcome,chase:cfg.chase});
  natural[id]+=ledger.natural;extra[id]+=ledger.catchup;
  assert(Number.isFinite(state.Q[id])&&state.Q[id]>=Q&&state.Q[id]>0);
  spent.npcCount+=outcome.npcs; spent.checkedRounds+=+(outcome.npcs>0);
  if(v>=2){
   assert(ledger.reward.awardId===id+':'+week&&ledger.reward.perMaterial===(v-1)*80);
   spent.rewards++;trophiesTotal[v-2]++;
   const k=types.indexOf(e.material);
   if(lastRec[k])resourceGaps[k].push(week-lastRec[k]);lastRec[k]=week;
  }
  if(snap&&CHECKPOINTS.includes(week)){
   checks.push({week,codes:[...codes],stats:Array.from(learner.learn.subarray(base,base+10)),
     Q:[...state.Q],trophies:state.trophies.map(x=>[...x.counts]),latest:state.trophies.map(x=>x.last),natural:[...natural],extra:[...extra],totalTrophy:[...trophiesTotal],cash:state.cash,
     stock:{...state.materials},story:learner.story[i],studyWeeks:learner.studies[i],currentEvent:id,playerScore:outcome.P,preEventQ:Q});
  }
 }
 return {seq,first,checks,spent,repeat,sameRepeat,maxDry,maxGlobal,sameMax,resourceGaps,lastRec,recoveryQual,recoveryCrown,allIV:learner.allIV,studies:learner.studies[n-1],story:learner.story[n-1],cash:state.cash,stock:state.materials};
}

function yearly(seqs,cycle,groups){
 const records=[],full=Math.floor(seqs[0].seq.length/52),length=seqs[0].seq.length;
 const which=cycle.map(x=>types.indexOf(x.material));
 const N=seqs.length;
 for(let y=0;y<=full;y++){
  const start=y*52,end=Math.min((y+1)*52,length);
  if(start===end)break;
  const counts=[0,0,0,0,0,0], unit=Array.from({length:4},()=>[]), crowns=[],income=[],winsByEvent=Array(13).fill(0),materialGet=Array(4).fill(0);
  for(const life of seqs){
   let title=0,grade=0; const mat=[0,0,0,0];
   for(let i=start;i<end;i++){
    const v=life.seq[i],slot=i%13;counts[v]++;
    if(v===5){title++;winsByEvent[slot]++;}
    if(v>=2){grade+=v-1;mat[which[slot]]+=v-1;materialGet[which[slot]]++;}
   }
   crowns.push(title);income.push(grade*3200);
   for(let k=0;k<4;k++)unit[k].push(mat[k]*80);
  }
  const groupMeans=unit.map(avg);
  const materialMean=Object.fromEntries(types.flatMap((t,j)=>MATERIALS[t].map(m=>[m,groupMeans[j]])));
  const groupMean=Object.fromEntries(types.map((t,i)=>[t,groupMeans[i]*MATERIALS[t].length]));
  records.push({year:y+1,startWeek:start+1,endWeek:end,complete:end-start===52,placement:placementStats(counts),
    perCareerByPlace:counts.map(v=>v/N),crowns:stat(crowns),crownHistogram:bins(crowns),
    chanceCrown:crowns.filter(x=>x>0).length/N,crownsByEvent:winsByEvent.map(n=>n/N),
    income:{cash:stat(income),materialMean,groupMean,eachInGroup:types.map((type,j)=>[type,stat(unit[j])]),
      earnedOccurrences:materialGet.map(n=>n/N),ivEquivalent:{cash:avg(income)/3200,perMaterial:Object.fromEntries(types.map((t,j)=>[t,groupMeans[j]/80]))}}});
 }
 return {annual:records.filter(x=>x.complete),tail:records.find(x=>!x.complete)??null};
}
function pooled(items){
 const counts=new Map();let n=0,sum=0;
 for(const a of items)for(const t of a){n++;sum+=t;counts.set(t,(counts.get(t)??0)+1);}
 if(!n)return {n,mean:null,p:[null,null,null,null,null],min:null,max:null};
 const k=Array.from(counts.keys()).sort((a,b)=>a-b),p=[.1,.25,.5,.75,.9].map(f=>Math.ceil(n*f));let i=0,v=0;
 const out=p.map(pos=>{while(v<pos){v+=counts.get(k[i]);i++;}return k[i-1];});
 return {n,mean:sum/n,p:out,min:k[0],max:k.at(-1),hist:k.map(x=>[x,counts.get(x)])};
}
function yearlyDrought(seqs){
 let quarters=[0,0,0,0,0,0],yearZero=[0,0,0],ever=[0,0,0],nWindow=[0,0,0];
 for(const {seq} of seqs){
  let d=0;const Y=[];let found=0;
  const full=Math.floor(seq.length/52);
  for(let i=0;i<seq.length;i++){
   if(seq[i]===5){d++;found++;}
   if(i>=52&&seq[i-52]===5)d--;
   if(i>=51){
    quarters[0]++;quarters[1]+=+(d>0);
    if(i<260){quarters[2]++;quarters[3]+=+(d>0);}
    if(i>=260){quarters[4]++;quarters[5]+=+(d>0);}
   }
   if((i+1)%52===0&&Y.length<full){Y.push(found===0);found=0;}
  }
  for(const [j,k] of [2,3,5].entries()){
   let had=false;
   for(let a=0;a+k<=Y.length;a++){
    nWindow[j]++;if(Y.slice(a,a+k).every(Boolean)){had=true;yearZero[j]++;}
   }
   if(had)ever[j]++;
  }
 }
 return {rolling52:{any:quarters[1],total:quarters[0],p:zd(quarters[1],quarters[0]),by260:{any:quarters[3],total:quarters[2],p:zd(quarters[3],quarters[2])},after260:{any:quarters[5],total:quarters[4],p:zd(quarters[5],quarters[4])}},
   calendarAllZero:[2,3,5].map((years,j)=>({years,zero:yearZero[j],total:nWindow[j],p:zd(yearZero[j],nWindow[j]),ever:ever[j],everRate:ever[j]/seqs.length}))};
}
function summary(lives,cycle){
 const {annual,tail}=yearly(lives,cycle);const n=lives.length;
 const first=Object.fromEntries(Object.keys(lives[0].first).map(k=>{
  const arr=lives.map(x=>x.first[k]),known=arr.filter(Number.isFinite);
  return [k,{...quant(arr),weeks:bins(known),censored:n-known.length}];
 }));
 const drought=yearlyDrought(lives);
 const earnedIntervals=types.map((m,i)=>[m,{...pooled(lives.map(z=>z.resourceGaps[i])),trailing:quant(lives.map(z=>z.lastRec[i]?z.seq.length-z.lastRec[i]:null)),never:lives.filter(z=>!z.lastRec[i]).length}]);
 const coverage={
  npcs:lives.reduce((s,x)=>s+x.spent.npcCount,0),
  qualifiedCompetitions:lives.reduce((s,x)=>s+x.spent.checkedRounds,0),
  actualUpsetChampions:lives.reduce((s,x)=>s+x.spent.upset,0),
  rewards:lives.reduce((s,x)=>s+x.spent.rewards,0),
 };
 const cps=CHECKPOINTS.map((week,i)=>{
  const A=lives.map(x=>x.checks[i]), p=k=>stat(A.map(z=>z[k]));
  const competition=cycle.map(e=>{
   const id=e.id;
   const numerical=Array.from({length:3},(_,k)=>({low:stat(A.map(z=>modelBands(z.Q[id])[k][0])),high:stat(A.map(z=>modelBands(z.Q[id])[k][1]))}));
   const q=stat(A.map(x=>x.Q[id])),natural=stat(A.map(x=>x.natural[id])),catchup=stat(A.map(x=>x.extra[id]));
   const trophy=Array.from({length:4},(_,j)=>stat(A.map(x=>x.trophies[id][j])));
   const latest=Array.from({length:5},(_,j)=>A.filter(x=>(x.latest[id]?x.latest[id].place-1:0)===j).length);
   for(const x of A)assert(Math.abs(x.Q[id]-(PARAMS.q0+x.natural[id]+x.extra[id]))<1e-6);
   return {event:e.name,id,slot:e.index+1,q,tiers:numerical,natural,catchup,trophy,latest};
  });
  const counts=Array.from({length:6},(_,j)=>A.reduce((acc,x)=>acc+x.codes[j],0));
  return {week,placement:placementStats(counts),
   stats:Object.fromEntries(axes.map((name,j)=>[name,stat(A.map(x=>x.stats[j]))])),
   competition, trophies:Array.from({length:4},(_,j)=>stat(A.map(x=>x.totalTrophy[j]))),
   totalGrowth:{natural:stat(A.map(x=>x.natural.reduce((a,b)=>a+b,0))),catchup:stat(A.map(x=>x.extra.reduce((a,b)=>a+b,0)))},
   studyWeeks:p('studyWeeks'),story:p('story'),cash:p('cash'),playerScore:p('playerScore'),currentEvent:cycle[(week-1)%13].name,
   currentEventPreQ:p('preEventQ')};
 });
 return {first,annual,tail,checkpoints:cps,crowns:{...drought,
    firstToSecond:quant(lives.map(z=>z.repeat[0]??null)),repeats:pooled(lives.map(z=>z.repeat)),sameEventRepeats:pooled(lives.map(z=>z.sameRepeat)),
    longestDryWeeks:stat(lives.map(z=>z.maxDry)),startNoCrown:stat(lives.map(z=>z.first.champion===null?z.seq.length:z.first.champion-1)),
    tailCensoredDry:stat(lives.map(z=>{const i=z.seq.lastIndexOf(5);return i<0?z.seq.length:z.seq.length-i-1;})),
    longestStreakOverall:stat(lives.map(z=>z.maxGlobal)),longestStreakSameEvent:stat(lives.map(z=>Math.max(...z.sameMax))),
    recoveryQualifierAfter1300:quant(lives.map(z=>z.recoveryQual)),recoveryCrownAfter1300:quant(lives.map(z=>z.recoveryCrown))},
  rewards:{scheduled:scheduleGaps(cycle),earnedIntervals,scheduledAndEarnedDistinct:true},
  lifetime:{cash:stat(lives.map(z=>z.cash)),material:Object.fromEntries(materials.map(m=>[m,stat(lives.map(z=>z.stock[m]))])),
   educationIV:pctIV(lives)},coverage};
}
const pctIV=lives=>quant(lives.map(z=>z.allIV));

function pairedShort(lives){
 const years=[1,2,3,5,10], paired=lives.map(z=>{
  let a=[0,0,0,0,0,0], rows={},later=0;const first=z.first.champion, n=z.seq.length;
  for(let i=0;i<n;i++){
   const year=Math.floor(i/52)+1,v=z.seq[i];a[v]++;
   if(v===5&&i>=2600&&i<9984)later++;
   if((i+1)%52===0){if(years.includes(year))rows[year]=a; a=[0,0,0,0,0,0];}
  }
  const total=[0,0,0,0,0,0];for(const v of z.seq)total[v]++;
  return {first,rows,total,later};
 });
 return {firstCrown:quant(paired.map(z=>z.first)),
  year:Object.fromEntries(years.map(y=>{const a=paired.map(z=>z.rows[y]);return [y,{
    chance:a.filter(v=>v[5]>0).length/a.length,mean:avg(a.map(v=>v[5])),
    placement:placementStats(a.reduce((s,v)=>s.map((x,k)=>x+v[k]),[0,0,0,0,0,0]))}];})),
  longYears51to192:avg(paired.map(z=>z.later/142)),totalCrowns:stat(paired.map(z=>z.total[5])),
  longestStreakSameEvent:stat(lives.map(z=>Math.max(...z.sameMax))),rawForPairs:paired};
}
function comparePair(base,test){
 const d=base.rawForPairs.map((v,i)=>{
  const x=test.rawForPairs[i];
  return {by52:(+(x.first!==null&&x.first<=52))-(+(v.first!==null&&v.first<=52)),
    first:x.first!==null&&v.first!==null?x.first-v.first:null, y1:x.rows[1][5]-v.rows[1][5], untilEnd:x.total[5]-v.total[5]};
 });
 const flips=d.reduce((s,x)=>[s[0]+(x.by52>0?1:0),s[1]+(x.by52<0?1:0)],[0,0]);
 return {year1ChanceDelta:avg(d.map(x=>x.by52)),year1Gained:flips[0],year1Lost:flips[1],
    firstDeltaAmongBothAchievers:quant(d.map(x=>x.first)),meanChangeYear1Crowns:avg(d.map(x=>x.y1)),meanChangeCareerCrowns:avg(d.map(x=>x.untilEnd))};
}
function encode(seq){
 // Packed JSON uses a literal single-digit placement event for each scheduled week, not lossy indexing.
 const buffer=Buffer.from(seq);for(let i=0;i<buffer.length;i++)buffer[i]+=48;return buffer.toString('ascii');
}
function traceSamples(lives,seedList,cycle){
 const L=lives[0];
 return [[seedList[0], {checkpoints:L.checks,raw:encode(L.seq),first:L.first,recovery:[L.recoveryQual,L.recoveryCrown],cycle:cycle.map(x=>x.name)}]];
}

function selfTest(md){
 if(md)checkDocument(md);
 const gaps=scheduleGaps();
 for(const t of types)assert.deepEqual([...gaps[t].intervals].sort((a,b)=>a-b),t==='洗煉'?[3,3,3,4]:[4,4,5]);
 for(const q of [12,100,1000,100000,1000000]){
  const b=modelBands(q);
  assert(b.every(([l,h],i)=>l>=q&&h>l&&(!i||l>b[i-1][1])));
 }
 const st=createState(),e=OFFICIAL_CYCLE[0];
 const doIt=(week,place,P=60,opponentRaw=50)=>settleOutcome({state:st,week,event:e,result:{place,P,opponentRaw}});
 assert.equal(doIt(1,5).catchup,6);assert.equal(st.Q[e.id],26);assert.equal(st.cash,12800);assert.equal(st.trophies[e.id].last.place,5);
 assert.equal(doIt(1,5).applied,false);assert.equal(doIt(14,2).catchup,0);assert.equal(st.trophies[e.id].last.place,2);assert.equal(st.cash,16000);
 assert.equal(doIt(27,0).applied,true);assert.equal(st.trophies[e.id].last.place,2);assert.equal(st.materials['定相砂'],400);
 assert.equal(doIt(40,5,49,50).catchup,0);assert(st.Q.slice(1).every(x=>x===12));assert.equal(doIt(14,5).applied,false);assert.throws(()=>doIt(41,5),RangeError);
 let k=0;const fake=({Q})=>{k++;return {raw:Q,vals:[Q,Q,Q,Q]};};
 assert.equal(sealedRound({stats:[100,100,100,11],Q:12,makeNpc:fake}).place,1);assert.equal(k,0);
 assert.equal(sealedRound({stats:[100,100,100,100],Q:12,attend:false,makeNpc:fake}).place,0);assert.equal(k,0);
 assert.equal(sealedRound({stats:[1000,1000,1000,1000],Q:12,makeNpc:fake}).place,5);assert.equal(k,3);
 return {schedule:gaps,trophyOverwrite:true,idempotent:true,strictEligibility:true,cap:true,sideEffectNoFeedback:true};
}

function main(){
 const here=dirname(fileURLToPath(import.meta.url));
 const study=process.argv[2]??resolve(here,'../../研習數值系統研究.md'),doc=process.argv[3]??resolve(here,'../../遊戲玩法構想.md');
 const output=process.argv[4]??resolve(here,'contest-final-results.json'),outcomes=process.argv[5]??resolve(here,'contest-final-outcomes.json');
 const chapter=readFileSync(doc,'utf8'),checks=selfTest(chapter);
 if(process.argv.includes('--selftest')){console.log(JSON.stringify(checks));return;}
 const n=process.argv.includes('--quick')?500:WEEKS;
 if(n!==WEEKS){console.log(JSON.stringify({checks,quick:true,example:sealedRound({stats:[50,50,50,50],Q:12,seed:seeds[0]})}));return;}
 const input=readInputs(readFileSync(study,'utf8')),official={},paired={},raw={};
 const reportTrace={};
 for(const j of roots){
  const who=strategies[j],results={};
  const officialLearner=seeds.map(s=>makeLearner(input,styles.official,j,s,n));
  const own=officialLearner.map((l,i)=>runLife(l,OFFICIAL_CYCLE,styles.official,seeds[i],n,true));
  official[who]=summary(own,OFFICIAL_CYCLE);
  raw[who]=Object.fromEntries(own.map((x,i)=>[seeds[i],encode(x.seq)]));
  if([0,1,3,11].includes(j))reportTrace[who]=traceSamples(own,seeds,OFFICIAL_CYCLE);
  if(pairKinds.includes(j)){
   results.official=pairedShort(own);
   for(const [key,cfg] of Object.entries(styles)){
    if(key==='official')continue;
    const cycle=makeCycle(cfg.key,cfg.formalOrder?order:oldOrder);
    const cohort=seeds.map(s=>runLife(makeLearner(input,cfg,j,s,n),cycle,cfg,s,n,false));
    results[key]=pairedShort(cohort);
   }
   const base=results.prior;
   assert.deepEqual(base.rawForPairs.map(x=>x.first),results.chaseOnly.rawForPairs.map(x=>x.first),"chase can only begin after the first title");
   paired[who]={matchedSeedCount:seeds.length,variants:Object.fromEntries(Object.entries(results).map(([k,{rawForPairs,...v}])=>[k,v])),
     versusPrior:Object.fromEntries(Object.keys(results).filter(k=>k!=='prior').map(k=>[k,comparePair(base,results[k])]))};
  }
  console.error(JSON.stringify({done:who}));
 }
 const summarySource={
  sourceRef:'bde2a94c78698608a5247421251d1fe51cc14593',
  scriptEntry:'research/balance-model/contest-final.mjs',researchOnly:true,
  seeds,strategies,pairedStrategies:pairKinds.map(i=>strategies[i]),cycle:OFFICIAL_CYCLE,axisOrder:axes,codes:ts,params:PARAMS,
  grouping:MATERIALS,heights:CHECKPOINTS,checks,
  officialCareers:seeds.length*strategies.length,officialContestWeeks:seeds.length*strategies.length*WEEKS,
  extraPairedCareers:pairKinds.length*4*seeds.length,extraPairedWeeks:pairKinds.length*4*seeds.length*WEEKS,
  comparison:styles,baselineOldNamedCycle:makeCycle('C',oldOrder),
  notes:'固定公式不尋參。過去 C 版歷史順序與四軸追趕，以共同種子配對檢查。比較中材料類別按名字沿用正式對應只是固定控制，舊方案的歷史研究材料輪替並非正式；因獎勵不回饋研習，成績對照不受此假設。數值區間取每週結算後各項 Q；當週賽事用更新前 Q。專精以舊策略指定賽事的名稱保持固定、實際參與週位隨排程移動；四週預告採真實週序。缺席不扣養成，研究紀錄不等於正式存檔欄位。'},
  compact=Object.fromEntries(Object.entries(official).map(([who,v])=>[who,{
   first:Object.fromEntries(Object.entries(v.first).map(([k,{weeks,...x}])=>[k,x])), annual:[0,1,2,4,9].map(j=>{
    const a=v.annual[j];return {year:a.year,chanceCrown:a.chanceCrown,crowns:a.crowns,outcomes:a.placement,cash:a.income.cash.mean,material:a.income.materialMean,group:a.income.groupMean,ivHours:a.income.ivEquivalent};}),
   lateMean:avg(v.annual.slice(50).map(a=>a.crowns.mean)),
   rolling52:v.crowns.rolling52, calendarAllZero:v.crowns.calendarAllZero,streakSame:v.crowns.longestStreakSameEvent,streakOverall:v.crowns.longestStreakOverall,firstToSecond:v.crowns.firstToSecond,recoveryCrown:v.crowns.recoveryCrownAfter1300,
   rewardIntervals:v.rewards.earnedIntervals.map(([k,{hist,...x}])=>[k,x]),
   lifetime:v.lifetime,coverage:v.coverage
  }]));
 const pack=x=>gzipSync(JSON.stringify(x,rd)).toString('base64');
 writeFileSync(output,JSON.stringify({input:summarySource,compact,paired,packed:'gzip+base64; JSON: {official,representativeCheckpoints}',evidence:pack({official,representativeCheckpoints:reportTrace})},rd)+'\n');
 writeFileSync(outcomes,JSON.stringify({codec:'gzip+base64 of JSON {strategy: {seed: literal 10000 ASCII placement digits}}',codes:ts,seedCount:seeds.length,nWeeks:n,sourceRef:summarySource.sourceRef,evidence:pack(raw)})+'\n');
 console.log(JSON.stringify({output,outcomes,officialCareers:summarySource.officialCareers,officialContestWeeks:summarySource.officialContestWeeks,extraPairedWeeks:summarySource.extraPairedWeeks}));
}
if(process.argv[1]&&!process.argv.includes('--as-library')&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--selftest')){
  const here=dirname(fileURLToPath(import.meta.url));console.log(JSON.stringify(selfTest(readFileSync(resolve(here,'../../遊戲玩法構想.md'),'utf8'))));
 } else main();
}
