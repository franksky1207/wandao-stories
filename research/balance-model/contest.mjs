import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';

export const axes='推理 感知 操控 構造 轉化 生命 精神 時序 協調 策略'.split(' ');
export const horizons=[100,200,300,400,500,1000,2000,5000,10000];
export const strategies=['故事優先','均衡養成','研習優先','單項專精','雙項專精','多項專精','純研習','故事完成後研習','全技能四階後持續研習','中途轉換專精','長期研習暫不參賽','停研後回歸','四週預告','自由非最佳化'];
import {PORTFOLIOS as portfolios} from './contest-portfolio.mjs';
const weights=[.34,.26,.22,.18];
const scores={
 arithmetic:(a,b,c,d)=>(a+b+c+d)/4,
 geometric:(a,b,c,d)=>Math.sqrt(Math.sqrt(a*b*c*d)),
 harmonic:(a,b,c,d)=>a&&b&&c&&d?4/(1/a+1/b+1/c+1/d):0,
 minimum:Math.min,
 weighted:(a,b,c,d)=>weights[0]*a+weights[1]*b+weights[2]*c+weights[3]*d,
 blend:(a,b,c,d)=>.75*(a+b+c+d)/4+.25*Math.min(a,b,c,d),
 rms:(a,b,c,d)=>Math.sqrt((a*a+b*b+c*c+d*d)/4)
};
const recipe=(id,extras={})=>({id,portfolio:'A',formula:'arithmetic',ladder:'hybrid',q0:26,g:21,r:.48,width:.055,spread:.24,noise:.05,dist:'triangular',...extras});
const layouts={
 additive:[[7,12],[17,24],[32,44]],
 ratio:[[.14,.22],[.33,.44],[.60,.76]],
 hybrid:[[5,9,.055,.105],[12,18,.13,.20],[22,34,.23,.34]]
};
export function rules(p,cal=1){
 const build=(Q)=>{
  assert(Q>=0);const bands=layouts[p.ladder].map(([a,b,c,d])=> {
   const guard=1+p.width-.055;let lo,hi;
   if(p.ladder==='additive') [lo,hi]=[a,b];
   else if(p.ladder==='ratio') [lo,hi]=[a*Q,b*Q];
   else [lo,hi]=[a+c*Q,b+d*Q];
   const mid=(lo+hi)/2;
   return [Q+cal*(mid-(hi-lo)*guard/2),Q+cal*(mid+(hi-lo)*guard/2)];
  });
  return {Q,bands};
 };
 return build;
}
export const qualifies=(a,b,c,d,q)=>a>=q&&b>=q&&c>=q&&d>=q;
export function rng(s){
 s=(s>>>0)||142857;
 return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};
}
export const mix=(s,w,c,k)=>{let h=s^Math.imul(w+17,0x9e3779b1)^Math.imul(c+37,0x85ebca6b)^Math.imul(k+63,0xc2b2ae35);h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return (h^(h>>>16))>>>0;};
export function drawPerformance(rand,dist,a){
 if(dist==='uniform') return 1+a*(2*rand()-1);
 if(dist==='triangular') return 1+a*(rand()+rand()-1);
 if(dist==='truncNormal'){
  for(;;){const z=.5*Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*Math.PI*rand());if(Math.abs(z)<=1)return 1+a*z;}
 }
 throw Error(dist);
}
export function npcScores(rand,Q,range,f,spread){
 const target=range[0]+(range[1]-range[0])*(rand()+rand())/2;
 // f is monotone + homogeneous, f(shape) in [1,1+amp]. Guard guarantees every scaled stat >= Q.
 const amp=Math.min(spread,Q>0?Math.max(0,(target/Q-1)*.94):spread);
 const shape=Array.from({length:4},()=>1+amp*rand());
 const scale=target/f(...shape), vals=shape.map(x=>x*scale);
 return {raw:f(...vals),vals,target};
}
export function decide(p,n,rp,rn,tie){
 const pf=p*rp,nf=n*rn;
 return pf>nf||(pf===nf&&(p>n||(p===n&&tie<.5)));
}
export const advance=(Q,p,gap,champ)=>Q+p.g+(champ?p.r*Math.max(0,gap):0);

export function readInputs(md){
 const rows=md.split('\n').map(line=>line.split('|').slice(1,-1).map(s=>s.trim()));
 const cols=rows.filter(row=>/^\d{2}$/.test(row[0])&&axes.includes(row[2])).map(([id,name,m,s])=>({id,name,values:axes.map(x=>m===x?3:+s.split('、').includes(x))}));
 const skills=rows.filter(row=>/^\d{2}[ABN]$/.test(row[0])).map(([id,title,name,main,aux])=>({id,name,academy:title,req:[main,aux].filter(x=>axes.includes(x)).map(x=>axes.indexOf(x))}));
 assert.equal(cols.length,40);assert.equal(skills.length,80);assert.equal(new Set(skills.map(x=>x.id)).size,80);assert.equal(skills.filter(x=>x.id.endsWith('N')).length,16);
 for(const [i,x] of cols.entries()){assert.equal(+x.id,i+1);assert.deepEqual(x.values.filter(Boolean).sort(),[1,1,3]);}
 for(const s of skills)assert(s.req.length===1||s.req.length===2);
 return {cols,skills};
}
export function portfolioIndices(key){
 const raw=portfolios[key];
 const sets=raw.map(([n,a])=>{assert.equal(new Set(a).size,4);return a.map(s=>{assert(axes.includes(s));return axes.indexOf(s);});});
 assert.equal(sets.length,13);
 const seats=axes.map((_,j)=>sets.filter(v=>v.includes(j)).length);
 assert(seats.every(n=>n===5||n===6));assert(sets.every((a,i)=>sets.slice(i+1).every(b=>a.filter(x=>b.includes(x)).length<=2)));
 return sets;
}
// Equivalent balanced profiles all score Q. For unequal profiles, match average excess above Q in six post-qualification
// anchor profiles (including a balanced control), then scale NPC interval offsets rather than changing the shared Q gate.
export const calibrationProfiles=[[1.20,1.20,1.20,1.20],[1.40,1.30,1.10,1],[1.60,1.20,1,1],[1.80,1,1,1],[1.35,1.25,1.15,1.05],[1.70,1.35,1.10,1.05]];
export const calibrations=Object.fromEntries(Object.entries(scores).map(([n,f])=>{
 let num=0,den=0;
 for(const p of calibrationProfiles)for(let i=0;i<4;i++){const rot=p.map((_,j)=>p[(i+j)%4]);num+=f(...rot)-1;den+=scores.arithmetic(...rot)-1;}
 return [n,num/den];
}));
const collegeIndex=new WeakMap();
export function plan(cols,skills,sets,kind,seed,count,usePreview=true){
 let idx=collegeIndex.get(cols); if(!idx){idx=cols.map(c=>[c.values.indexOf(3),...c.values.flatMap((v,i)=>v===1?[i]:[])]);collegeIndex.set(cols,idx);}
 const study=rng(seed^661321),dec=rng(seed^556783),train=rng(seed^446981),joinR=rng(seed^717913);
 const vec=axes.map(()=>0),learn=new Int32Array(count*10), joins=new Uint8Array(count), studies=new Uint16Array(count),story=new Uint16Array(count);let sessions=0,chapters=0,allIV=null;
 const primary=0,second=3,multi=[0,3,6,10];
 const percent=[.20,.48,.77,.88,.88,.84,1,0,.57,.87,.48,.48,.72,.55][kind];
 const IVaxes=[...new Set(skills.flatMap(s=>s.req))];
 for(let i=0;i<count;i++){
  const w=i+1,c=i%13,decideStudy=dec()<percent, freeChoice=train();
  const pause=kind===11&&w>=301&&w<=1300;
  const shouldStudy=!pause&&(chapters===4800||decideStudy);
  const order= kind===3?[primary]:kind===4?[primary,second]:kind===5?multi:kind===9?(w<=500?[primary]:[second]):kind===12&&usePreview?[c,(c+1)%13,(c+2)%13,(c+3)%13]:[];
  if(shouldStudy){
   const desir=vec.map(x=>1/(36+x));
   if(kind===8&&allIV===null)for(let j=0;j<10;j++)desir[j]=Math.max(0,1080-vec[j])/1080+1e-5/(1+vec[j]);
   if(order.length>0){
    for(let j=0;j<10;j++)desir[j]=.035/(36+vec[j]);
    for(const [oi,topic] of order.entries()){
     const z=sets[topic],low=Math.min(...z.map(j=>vec[j]));
     for(const j of z)desir[j]+=(kind===12?[1,.6,.42,.32][oi]:1)/((36+vec[j])*(1+(vec[j]-low)/(64+low)));
    }
   }
   let col=cols[0],value=-1,start=Math.trunc(freeChoice*40);
   if(kind===13)col=cols[start];
   else for(let d=0;d<40;d++){
    const ai=(d+start)%40,[m,s1,s2]=idx[ai],v=3*desir[m]+desir[s1]+desir[s2];
    if(v>value+1e-12){col=cols[ai];value=v;}
   }
   let grains=6;for(let d=0;d<6;d++)grains+=+(study()<.10);
   for(let j=0;j<10;j++)vec[j]+=grains*col.values[j];
   sessions++;
  } else if(chapters<4800)chapters+=30;
  if(allIV===null&&chapters===4800&&IVaxes.every(j=>vec[j]>=1080))allIV=w;
  learn.set(vec,i*10);studies[i]=sessions;story[i]=chapters;
  const enter=joinR()<[.70,.88,.90,1,1,1,1,.75,1,1,.88,.88,.94,.65][kind];
  joins[i]=+(enter&&!(kind===10&&w<=1500)&&!pause&&(kind===3?c===primary:kind===4?c===primary||c===second:kind===5?multi.includes(c):kind===9?(w<=500?c===primary:c===second):true));
 }
 return {learn,joins,studies,story,allIV};
}
const divide=(x,y)=>y?x/y:null;
function quant(arr,total=arr.length){
 const a=arr.filter(x=>x!==null&&Number.isFinite(x)).sort((a,b)=>a-b);
 return [a.length,...[.1,.5,.9].map(p=>a[Math.ceil(total*p)-1]??null)];
}
function life(pl,sets,p,s,maxW,policy='normal',trace=false){
 const bas=Array(13).fill(p.q0),f=scores[p.formula],difficulty=rules(p,calibrations[p.formula]);
 const terminal=[0,0,0,0,0],reached=[0,0,0],won=[0,0,0],first=[null,null,null,null];
 const per=Array.from({length:13},()=>({first:null,last:0,streak:0,drought:0,seen:0,tries:0,wins:0,stopGap:0}));
 let firstPost1500=null,sameContestRepeats=[],enter=0,streak=0,drought=0,repeat=[],lastTitle=0,titleDrought=0,catchup=0,gap=0,spread=0,nRounds=0,positiveChampion=0,absoluteMinLead=Infinity,lastRecovery=null,before=0,after=0,gateBefore=0,gateAfter=null;
 const out=[],timeline=[],examples=[];
 for(let i=0;i<maxW;i++){
  const w=i+1,c=i%13,co=per[c],id=10*i, [aa,bb,cc,dd]=sets[c],a=pl.learn[id+aa],b=pl.learn[id+bb],d1=pl.learn[id+cc],d2=pl.learn[id+dd];
  const Q=bas[c], P=f(a,b,d1,d2), gate=qualifies(a,b,d1,d2,Q), canEnter=pl.joins[i]&&!(policy==='avoid'&&w<=1500);
  const show=trace&&(i<260||w%13===1||horizons.includes(w));
  const bands=(gate&&canEnter)||show?difficulty(Q).bands:null;
  let place=-1,rawNPC=null,battle=[];co.seen++;
  if(canEnter){
   enter++;co.tries++;gap+=P-Q;place=0;
   if(gate){
    place=1;first[0]??=w;
    for(let k=0;k<3;k++){
     reached[k]++;
     const npc=npcScores(rng(mix(s,w,c,k+20)),Q,bands[k],f,p.spread);
     const rp=drawPerformance(rng(mix(s,w,c,k+25)),p.dist,p.noise),rn=drawPerformance(rng(mix(s,w,c,k+30)),p.dist,p.noise);
     rawNPC=npc.raw;
     const win=!(policy==='throw'&&w<=1500)&&decide(P,rawNPC,rp,rn,P*rp===rawNPC*rn&&P===rawNPC?rng(mix(s,w,c,k+35))():1);
     spread+=Math.max(...npc.vals)-Math.min(...npc.vals);nRounds++;
     if(show)battle.push({level:k+1,npcName:'NPC-'+String(1+Math.trunc(rng(mix(s,w,c,k+100))()*600)).padStart(3,'0'),npcVals:npc.vals,rawNPC,playerMultiplier:rp,npcMultiplier:rn,win});
     if(!win)break;
     won[k]++;place++;first[k+1]??=w;
    }
   }
   terminal[place]++;
  }
  if(gate&&canEnter){if(w===300)gateBefore=1;if(w>1300)gateAfter??=w;}
  if(place===4){
   if(w<=1500)before++;else {firstPost1500??=w; if(w<=2000)after++;}
   if(w>1300)lastRecovery??=w;
   if(co.last)sameContestRepeats.push(w-co.last);
   co.streak++;streak=Math.max(streak,co.streak);co.drought=0;co.first??=w;co.last=w;co.wins++;
   if(lastTitle)repeat.push(w-lastTitle);lastTitle=w;
   if(P>rawNPC)positiveChampion++;
  }else {
   co.streak=0;co.drought++;drought=Math.max(drought,co.drought);
  }
  titleDrought=Math.max(titleDrought,w-lastTitle);
  const oldQ=Q;bas[c]=advance(Q,p,P-rawNPC,place===4);catchup+=bas[c]-oldQ-p.g;
  assert(Number.isFinite(bas[c])&&bas[c]>=oldQ+p.g-1e-10);
  if(gate)absoluteMinLead=Math.min(absoluteMinLead,Math.min(a,b,d1,d2)-Q);
  if(trace)timeline.push(String(place+1));
  if(show)examples.push({week:w,competition:c+1,P,Q,stats:[a,b,d1,d2],bands,place,battle,nextQ:bas[c]});
  if(horizons.includes(w)){
   const steps=difficulty(bas[c]).bands.map(([l,h])=>(l+h)/2);
   out.push({week:w,enter,terminal:[...terminal],reached:[...reached],won:[...won],first:[...first],streak,drought,titleDrought,repeat:repeat.length?[...repeat]:[],sameContestRepeats:[...sameContestRepeats],catchup,natural:p.g*w,gap,spread,nRounds,positiveChampion,study:pl.studies[i],story:pl.story[i],allIV:pl.allIV!==null&&w>=pl.allIV?pl.allIV:null,base:[...bas],snapshot:{competition:c+1,played:canEnter,gate,minimum:Math.min(a,b,d1,d2),P,gateNext:bas[c],stageNext:steps},floorMargin:Number.isFinite(absoluteMinLead)?absoluteMinLead:null,per:per.map(z=>[z.tries,z.wins])});
  }
 }
 return {out,trace:trace?{timeline:timeline.join(''),examples}:undefined,before,after,firstPost1500,lastRecovery,gateAfter,gateBefore};
}

function aggregate(lives,ids=horizons){
 return ids.map((week,i)=>{
  const snap=lives.map(x=>x.out[i]), n=snap.length, sum=fn=>snap.reduce((a,z)=>a+fn(z),0), sample=(fn)=>quant(snap.map(fn));
  const entries=sum(z=>z.enter), held=n*week, terminal=Array.from({length:5},(_,i)=>sum(z=>z.terminal[i]));
  const win=[0,1,2].map(i=>sum(z=>z.won[i])), count=[0,1,2].map(i=>sum(z=>z.reached[i]));
  return {week,n,entries,held,attendance:divide(entries,held),qualification:divide(count[0],entries),conditionalWins:win.map((x,i)=>divide(x,count[i])),roundPlayed:count,roundWon:win,terminal,finishRate:terminal.map(x=>divide(x,entries)),champHeld:divide(terminal[4],held),champions:sample(z=>z.terminal[4]),first:[0,1,2,3].map(j=>sample(z=>z.first[j])),streak:sample(z=>z.streak),sameEventDryEditions:sample(z=>z.drought),globalDroughtWeeks:sample(z=>z.titleDrought),repeatWeeks:quant(snap.flatMap(z=>z.repeat)),sameEventRepeatWeeks:quant(snap.flatMap(z=>z.sameContestRepeats)),basePerCompetition:Array.from({length:13},(_,j)=>sample(z=>z.base[j])),base:sample(z=>z.base.reduce((a,b)=>a+b,0)/13),nextGate:sample(z=>z.snapshot.gateNext),nextOpponents:[0,1,2].map(j=>sample(z=>z.snapshot.stageNext[j])),player:sample(z=>z.snapshot.P),playerMinimum:sample(z=>z.snapshot.minimum),meanPlayerGap:divide(sum(z=>z.gap),entries),meanNpcStatSpan:divide(sum(z=>z.spread),sum(z=>z.nRounds)),linearPerCareer:sum(z=>z.natural)/n,catchupPerCareer:sum(z=>z.catchup)/n,positiveChampion:sum(z=>z.positiveChampion),study:sample(z=>z.study),story:sample(z=>z.story),allIV:sample(z=>z.allIV),perCompetition:Array.from({length:13},(_,j)=>[sum(z=>z.per[j][0]),sum(z=>z.per[j][1])])};
 });
}
const variants=[
 recipe('tolerant',{q0:20,g:14,r:.32,noise:.05}),
 recipe('reference'),
 recipe('competitive',{q0:32,g:28,r:.64,noise:.03}),
 recipe('middle60',{g:18,r:.60}),recipe('middle72',{g:18,r:.72}),recipe('streak72',{g:21,r:.72}),recipe('streak80',{g:21,r:.80}),
 ...Object.keys(scores).filter(x=>x!=='arithmetic').map(formula=>recipe('formula-'+formula,{formula})),
 ...['additive','ratio'].map(ladder=>recipe('ladder-'+ladder,{ladder})),
 ...[14,21,28,36].flatMap(g=>[0,.32,.48,.64].filter(r=>!(g===21&&r===.48)).map(r=>recipe('g'+g+'r'+r,{g,r}))),
 ...[.02,.03,.05,.08,.10].flatMap(noise=>['uniform','triangular','truncNormal'].filter(dist=>noise!==.05||dist!=='triangular').map(dist=>recipe(dist+'-'+noise,{noise,dist}))),
 ...[17,38].map(q0=>recipe('gate-'+q0,{q0})),
 recipe('wide',{width:.16}),recipe('flat-components',{spread:.08}),recipe('varied-components',{spread:.48}),
 ...['B','C'].map(portfolio=>recipe('portfolio-'+portfolio,{portfolio})),
 recipe('portfolio-C-middle72',{portfolio:'C',g:18,r:.72}),
];
export function checkModel(){
 const f=scores.arithmetic;
 assert(qualifies(10,10,10,10,10));assert(!qualifies(1000,1000,1000,9.999,10));
 assert(decide(10,10,1,1,.4));assert(!decide(10,10,1,1,.5));
 assert(decide(10,8,.8,1,.9));assert(!decide(8,10,1,.8,.1));
 assert(decide(8,10,1.08,.80,.9));
 let legal=0;
 Object.keys(portfolios).forEach(portfolioIndices);
 for(const p of variants)for(const q of [1,p.q0,100,1000,100000,10**8]){
  const rs=rules(p,calibrations[p.formula])(q),bands=rs.bands;
  assert(bands.every(([a,b],i)=>a>q&&b>a&&(!i||a>bands[i-1][1])));
  for(let j=0;j<3;j++)for(let i=0;i<24;i++){
   const f=scores[p.formula],dra=npcScores(rng(1+legal*233),q,bands[j],f,p.spread);
   assert(dra.vals.every(v=>v>=q)&&dra.raw>=bands[j][0]-1e-7&&dra.raw<=bands[j][1]+1e-7&&Math.abs(dra.raw-dra.target)<1e-6);
   legal++;
  }
 }
 const natural=recipe('test');
 assert.equal(advance(50,natural,100,false),71);
 assert.equal(advance(50,natural,-100,true),71);
 assert.equal(advance(50,natural,50,true),95);
 const xyz=rules(natural)(50),abc=rules(natural)(95);assert(abc.Q>xyz.Q);
 assert(abc.bands.every(([l,h],i)=>l>xyz.bands[i][0]&&h>xyz.bands[i][1]));
 const state=Array(13).fill(50);state[4]=advance(state[4],natural,50,true);assert(state.every((x,i)=>i===4?x===95:x===50));
 const randomChecks={};
 for(const dist of ['uniform','triangular','truncNormal']){
  let x=0,y=0,xx=0,yy=0,xy=0,win=0; const n=50000;
  for(let w=1;w<=n;w++){
   const a=(drawPerformance(rng(mix(429811,w,1,25)),dist,.05)-1)/.05,b=(drawPerformance(rng(mix(429811,w,1,30)),dist,.05)-1)/.05;
   assert(Math.abs(a)<=1+1e-12&&Math.abs(b)<=1+1e-12);x+=a;y+=b;xx+=a*a;yy+=b*b;xy+=a*b;win+=+(a>b);
  }
  const corr=(xy-x*y/n)/Math.sqrt((xx-x*x/n)*(yy-y*y/n));
  assert(Math.abs(x/n)<.02&&Math.abs(y/n)<.02&&Math.abs(win/n-.5)<.012&&Math.abs(corr)<.025);
  randomChecks[dist]={n,means:[x/n,y/n],equalWin:win/n,corr};
 }
 return {portfolios:Object.keys(portfolios),npcChecks:legal,randomChecks};
}
function run(md,dir,quick){
 if(!quick)assert(portfolios.A&&portfolios.B&&portfolios.C,'Full run requires A, B and C portfolio configurations');
 const {cols,skills}=readInputs(md), slices={}, histories={}, diagnostics={}, checks=checkModel();
 const seeds=Array.from({length:quick?2:24},(_,i)=>274327+7919*i),h=quick?500:10000;
 const active=quick?variants.slice(0,4):variants, positions=strategies.map((_,i)=>i);
 const sampleSizes=Object.fromEntries(active.map(p=>[p.id,quick?2:(['reference','competitive','tolerant','portfolio-B','portfolio-C','portfolio-C-middle72','middle72'].includes(p.id)?24:['middle60','streak72','streak80'].includes(p.id)?12:6)]));
 const localIds=horizons.filter(w=>w<=h), sharedPlans=new Map();
 for(const [key] of Object.entries(portfolios)){
  const sets=portfolioIndices(key), cmds=active.filter(x=>x.portfolio===key);
  if(cmds.length===0)continue;
  for(const j of positions){
   const mx=Math.max(...cmds.map(p=>sampleSizes[p.id]));
   const shared=![3,4,5,9,12].includes(j);const cached=sharedPlans.has(j)?sharedPlans.get(j):seeds.slice(0,mx).map(s=>plan(cols,skills,sets,j,s,h));if(shared&&!sharedPlans.has(j))sharedPlans.set(j,cached);
   for(const p of cmds){
    const nn=sampleSizes[p.id], all=cached.slice(0,nn).map((x,i)=>life(x,sets,p,seeds[i],h));
    (slices[p.id]??={})[strategies[j]]=aggregate(all,localIds);
    if(!quick&&((p.id==='reference'&&[1,3,8,9,10,11,12].includes(j))||(['middle72','portfolio-C-middle72'].includes(p.id)&&[1,3,11].includes(j)))){
     const dest=p.id==='reference'?diagnostics:(diagnostics[p.id]??={});
     histories[(p.id==='reference'?'':p.id+':')+strategies[j]]=life(cached[0],sets,p,seeds[0],h,'normal',true).trace;
     if(j===1){
      for(const policy of ['normal','avoid','throw']){
       const x=policy==='normal'?all:cached.map((pl,i)=>life(pl,sets,p,seeds[i],h,policy));
       dest[policy]={checkpoints:aggregate(x,localIds),championsThrough1500:quant(x.map(z=>z.before)),champions1501to2000:quant(x.map(z=>z.after)),firstPost1500:quant(x.map(z=>z.firstPost1500))};
      }
     }
     if(j===11)dest.pause={gateRequalifiedWeek:quant(all.map(z=>z.gateAfter)),firstCrownAfter1300:quant(all.map(z=>z.lastRecovery))};
    }
   }
  }
 }
 // Long-horizon and isolated ablations: same entry schedule/public gates with only natural or catch-up disabled.
 if(!quick){
  const sets=portfolioIndices('A'),reference=active.find(p=>p.id==='reference');
  for(const [name,change] of Object.entries({linearOff:{g:0},catchupOff:{r:0},oneAxis:{},noPreview:{},avoidOnlyOne:{}})){
   const cfg={...reference,...change};
   const series=seeds.map(s=>{
    let pl=plan(cols,skills,sets,name==='oneAxis'?6:12,s,h,name!=='noPreview');
    if(name==='oneAxis'){const a=sets[0][0],candidate=cols.find(x=>x.values[a]===3).values;let c=0,rand=rng(s^10337);
     for(let i=0;i<h;i++){c+=6;for(let k=0;k<6;k++)c+=+(rand()<.1);for(let j=0;j<10;j++)pl.learn[i*10+j]=candidate[j]*c;pl.studies[i]=i+1;pl.story[i]=0;pl.joins[i]=1;}
     pl.allIV=null;
    }
    if(name==='avoidOnlyOne')for(let i=0;i<1500;i+=13)pl.joins[i]=0;
    return life(pl,sets,cfg,s,h);
   });
   diagnostics[name]=aggregate(series,localIds);
  }
 }
 const input={axes,portfolios,horizons:localIds,seeds,strategies,variants:active,sampleSizes,calibrations,calibrationProfiles,layouts,weightedScoreWeights:weights,diagnosticReplayWeeks:quick?0:(24*(2+2+2+5)+7+3+3)*h,heldWeeks:Object.values(sampleSizes).reduce((s,n)=>s+n*positions.length*h,0),official:{baseDaily:[3,1,1],daysPerWeek:6,grandSuccess:.1,thresholds:[40,120,360,1080],storyStages:4800,storyWeek:30},checks};
 mkdirSync(dir,{recursive:true});
 const round=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toFixed(8):v;
 const write=(n,a)=>writeFileSync(resolve(dir,n),JSON.stringify(a,round)+'\n');
 const pack=a=>gzipSync(JSON.stringify(a,round)).toString('base64');
 const digest=Object.fromEntries(Object.entries(slices).map(([id,rows])=>[id,Object.fromEntries(Object.entries(rows).map(([who,values])=>[who,values.map(x=>[x.week,x.entries,x.qualification,x.champHeld,x.champions[2],x.first[3][2]])]))]));
 write('contest-results.json',{input,digestKey:'[遊戲週,參賽次數,參賽海選率,各屆奪冠率,累計冠軍中位,首次冠軍中位週；NA含未達成]',digest,packed:'gzip+base64; JSON: {slices,diagnostics}',evidence:pack({slices,diagnostics})});
 write('contest-careers.json',{traceKey:'timeline:0=缺席、1=海選未通過、2=八強落敗、3=四強落敗、4=冠亞落敗、5=冠軍；examples含抽樣週次完整階段',timelines:Object.fromEntries(Object.entries(histories).map(([n,x])=>[n,x.timeline])),packed:'gzip+base64; JSON: 各策略抽樣週次與逐場原始資料',evidence:pack(Object.fromEntries(Object.entries(histories).map(([n,x])=>[n,x.examples])))});
 return {input,resultCells:Object.values(slices).reduce((a,b)=>a+Object.values(b).length*localIds.length,0),careerLengths:Object.fromEntries(Object.entries(histories).map(([k,v])=>[k,v.timeline.length]))};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const base=dirname(fileURLToPath(import.meta.url)),spec=process.argv[2]??resolve(base,'../../研習數值系統研究.md'),out=process.argv[3]??base;
 if(process.argv.includes('--selftest'))console.log(JSON.stringify(checkModel()));
 else console.log(JSON.stringify(run(readFileSync(spec,'utf8'),out,process.argv.includes('--quick'))));
}
