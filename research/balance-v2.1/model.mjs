const check=(x,m)=>{if(!x)throw Error(m)};
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pct=(a,p)=>a.length?a.slice().sort((a,b)=>a-b)[Math.floor(p*(a.length-1))]:null;
function stats(a){return {n:a.length,mean:mean(a),p10:pct(a,.1),p50:pct(a,.5),p90:pct(a,.9)}}
function random(seed){let x=seed>>>0||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2**32}}
const f={
 daily:[3,1,1], days:6, success:.10, thresholds:[20,40,80,160],storyDay:5,storyWeek:30,tracks:120,stages:40,
 idle:12,money:[25,100,200,400,800],material:[2.5,10,20,40,80],craft:[40,80,120,160],wash:[20,30,50,80,120],refund:.4,discount:.25,
 normal:2000,advanced:6000,houses:[12000,10000],homes:[[12,20000],[10,40000],[8,80000],[5,160000],[3,320000],[2,640000]],gender:40000,
 gear:[1,1.5,2,2.5],atkTier:[1,1.5,2,2.5]
};
delete f.houses;
const mdrows=(s,re)=>s.split("\n").filter(l=>l.startsWith("|")).map(l=>l.split("|").slice(1,-1).map(x=>x.trim())).filter(a=>re.test(a[0]??""));
function canonical(plan, ability, study){
 const chapter=plan.slice(plan.indexOf("## 十一"));
 for(const word of ["獨立10%","20／40／80／160","25／100／200／400／800","40／80／120／160","20／30／50／80／120","4,720,000","主詞綴可與**其中一條**副詞綴同類","1：1.5：2：2.5","N_next = N + r × (P − N)","1,200／2,400／4,800／9,600","4,800關"])check(chapter.includes(word),"正式條目須重新核對："+word);
 const section=(a,b)=>study.split('id="'+a+'"')[1].split('id="'+b+'"')[0];
 const colleges=mdrows(section("colleges","skills"),/^\d\d$/);
 const needs=mdrows(section("skills","stats"),/^\d\d[ABN]$/);
 check(JSON.stringify(colleges)===JSON.stringify(mdrows(plan.split('id="study-rules"')[1].split("### 研習額外收益")[0],/^\d\d$/)),"兩份院表不同");
 const abilitySections=ability.split("\n## ");
 const skills=mdrows(abilitySections.find(x=>x.startsWith("4.")),/^\d\d[AB] /).map(a=>({
  id:a[0].slice(0,3),school:a[0].slice(4),name:a[1],role:a[2],aim:a[3],stages:a.slice(4,8),use:a[8],affix:a[9],effect:a[10],guard:a[11]
 }));
 const non=mdrows(abilitySections.find(x=>x.startsWith("5.")),/^\d\d /).map(a=>({
  id:a[0].slice(0,2)+"N",school:a[0].slice(3).split("／")[0],name:a[1],function:a[2],stages:a.slice(3,7),item:a[7]
 }));
 const raw=ability.split("\n### ").filter(x=>/^\d\dD /.test(x));
 const items=raw.map(a=>{const t=a.split("\n");return {id:t[0].slice(0,3),school:t[0].slice(4).split("｜")[0],name:t[0].split("｜")[1],lines:t.slice(1).join("\n").split("\n## ")[0].trim()}});
 const materials=mdrows(plan.split("### 非戰鬥能力與材料分工")[1].split("工序分院")[0],/^(武器|防具|飾品|洗煉)$/);
 check(skills.length===64&&non.length===16&&items.length===40&&colleges.length===40&&needs.length===80&&materials.length===11,"封版表完整性");
 const ids=a=>new Set(a.map(x=>x.id)).size;check(ids(skills)===64&&ids(non)===16&&ids(items)===40,"重複正式 ID");
 for(const s of [...skills,...non])check(needs.some(r=>r[0]===s.id&&r[1]===s.school&&r[2]===s.name),"名稱／學院／識別不一致："+s.id);
 check(needs.filter(r=>r[4]==="—").length===49&&colleges.every(x=>x[3].split("、").length===2),"主副需求");
 check(non.filter(n=>n.name.endsWith("生產")).length===11,"生產分工");
 check(f.homes.reduce((s,[n,p])=>s+n*p,0)+80*f.normal+40*f.advanced===4720000,"收藏總價");
 for(let i=0;i<4;i++)check(f.craft[i]*(1-f.discount)>f.craft[i]*f.refund,"正淨成本");
 return {colleges,needs,skills,non,items,materials};
}


const milestones=[1,3,7,14,30,45,60,90,120,180,270,365,730,1095];
const axes=["推理","感知","操控","構造","轉化","生命","精神","時序","協調","策略"];
const scenarios={A:{H:[20,40,80,160],cash:[25,100,200,400,800]},B:{H:[40,120,360,1080],cash:[25,100,200,400,800]},C:{H:[20,40,80,160],cash:[100,400,800,1600,3200]},D:{H:[40,120,360,1080],cash:[100,400,800,1600,3200]}};
const profiles=[
["故事優先",.88,["01A","01B"],[],[],true,false,false,0],
["研習優先",.24,["30A","30B","09A","32A"],[],[],true,false,false,3],
["戰鬥優先",.40,["09A","07A","01B","38B","40B","20N","23N","27N"],["07D","09D"],[],true,true,false,5],
["裝備製作",.40,["20N","23N","27N","05N","12N","02N","10N","11N","06N","08N","33N","39N"],["20D","23D","27D"],[],true,true,false,2],
["極品裝備",.38,["20N","23N","27N","21N","03N","13N","02N","05N","12N"],["21D","03D","13D"],[],true,true,true,2],
["收藏優先",.40,["31N","31A"],["31D"],[],true,false,false,0],
["均衡養成",.42,["31N","20N","23N","27N","21N","09A","07A","01B"],["31D","07D","20D","23D","27D","21D","03D","13D"],[],true,true,true,3],
["休閒自由",.60,["01A","03A","31N"],["01D"],[],true,true,false,4]
];
const logins=["在線16小時","每日一次","每日兩次","每日三次","不規律","僅週末","停一月回歸"];
const seeds=[1337,1907,270104,20261220,776653,5122901,9013,50021];
const GP={stage:1,study:2,overhead:1,minutes:90,discount:true,gender:false,days:1095,luck:.1};
const geo=(rng)=>{let z;do{z=Math.sqrt(-2*Math.log(Math.max(1e-12,rng())))*Math.cos(2*Math.PI*rng())}while(Math.abs(z)>3);return z;};
function normalCDF(x){const a=Math.abs(x), t=1/(1+.2316419*a), y=1-Math.exp(-a*a/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x<0?1-y:y;}
const qualityLevels=[.75,.9,.99].map(p=>{let lo=-3,hi=3;for(let i=0;i<42;i++){let m=(lo+hi)/2;if((normalCDF(m)-normalCDF(-3))/(normalCDF(3)-normalCDF(-3))>=p)hi=m;else lo=m;}return (lo+hi)/2;});
function visits(d,fac,r){
 return fac===0?[[8,16]]:fac===1?[[8,0]]:fac===2?[[8,0],[20,0]]:fac===3?[[8,0],[14,0],[20,0]]:
 fac===4?(r()<.28?[]:r()<.42?[[8,0],[20,0]]:[[7+Math.floor(12*r()),0]]):fac===5?(d%7>=5?[[10,0]]:[]):d>=30&&d<60?[]:[[8,0]];
}
function simulate(C,scenario,p,l,seed,P=GP){
 const {H,cash:rates}=scenarios[scenario],pr=profiles[p],rng=random(seed), sr=random(seed^912171), gr=random(seed^89643),lr=random(seed^362313);
 const ids=C.needs.map(r=>r[0]), items=C.items.map(x=>x.id), all=[...ids,...items], vi=Object.fromEntries(all.map((v,i)=>[v,i]));
 const req=C.needs.map((a)=>a.slice(3,5).filter(q=>q!=="—").map(q=>axes.indexOf(q)));
 const mates=items.map(k=>ids.map((v,i)=>v.slice(0,2)===k.slice(0,2)?i:-1).filter(i=>i>=0));
 const materials=C.materials.map(([,name])=>C.non.find(n=>n.name===name+"生產").id);
 const mId=materials.map(x=>vi[x]), money=vi["31N"], wash=vi["21N"], make=["20N","23N","27N"].map(x=>vi[x]);
 const materialItems=materials.map(x=>Number(x.slice(0,2))-1), craftItems=[19,22,26];
 const schools=C.colleges.map(a=>axes.map(x=>x===a[2]?3:a[3].split("、").includes(x)?1:0));
 const lead=pr[2].map(x=>vi[x]), ar=pr[3].map(x=>items.indexOf(x));check(!lead.includes(undefined)&&!ar.includes(-1),"非法優先目標");
 const cats=Array.from({length:3},(_,i)=>[3*i,3*i+1,3*i+2]),th=[0,...H], homes=f.homes.flatMap(([n,price])=>Array(n).fill(price));
 let now=0,last=0, online=0,off=0,lost=0, op=0, side=0, logins=0, current=null, job=null, week=0, sw=0, tw=0, gameDay=0, freedom=0, camp=0, done=0;
 let v=axes.map(()=>0), story=all.map(()=>0), rank=ids.map(()=>0), a=items.map(()=>false), rights=ids.map(()=>[null,null,null,null]), unlock=ids.map(()=>[null,null,null,null]), itemGot=items.map(()=>null), itemOn=items.map(()=>null);
 let balance=0,earned=0,spent=0,genderPaid=0,stock=materials.map(()=>0),prod=materials.map(()=>0),cons=materials.map(()=>0),refund=materials.map(()=>0);
 let skins=0,house=0,gn=Array(3).fill(null),first={}, gs=Array.from({length:4},()=>Array(3).fill(null)), gearQ=Array.from({length:3},()=>Array(3).fill(null)),made=0,washed=0, snapshots=[],daily=[],clockChanges=[];
 const mark=(x)=>{if(first[x]==null)first[x]=now/24;};
 const cashLedger=Array(5).fill(0), matLedger=materials.map(()=>Array(5).fill(0));
 function credit(t,on){
   const dt=t-now;check(dt>=-1e-8,"時鐘倒退");if(dt<=0){now=t;return;}
   if(on)online+=dt;else off+=dt;
   const inc=dt*rates[rank[money]];earned+=inc;balance+=inc;cashLedger[rank[money]]+=dt;
   for(let j=0;j<materials.length;j++){const k=rank[mId[j]],n=dt*f.material[k];prod[j]+=n;stock[j]+=n;matLedger[j][k]+=dt;}
   now=t;
 }
 function arrive(t){
   check(t>=last-1e-7,"session 重疊");
   const left=Math.max(last,t-12);
   lost+=left-last;now=left;credit(t,false);logins++;
 }
 function recalc(i){
   const was=rank[i], cap=Math.min(4,Math.floor(story[i]/10));let r=was;
   for(let j=was+1;j<=cap&&req[i].every(k=>v[k]>=th[j]);j++){r=j;unlock[i][j-1]=now/24;mark("firstSkill");if(i===money||mId.includes(i))clockChanges.push([now/24,ids[i],j]);}
   rank[i]=r;
   if(r>was) activate(Number(ids[i].slice(0,2))-1);
 }
 function activate(i){
   if(!a[i]&&story[80+i]===40&&mates[i].every(k=>rank[k]>=3)){a[i]=true;itemOn[i]=now/24;mark("firstEnabledItem");}
 }
 function pay(ix,c){
   if(!ix.every((j,k)=>stock[j]>=c[k]-1e-8))return false;
   ix.forEach((j,k)=>{stock[j]-=c[k];cons[j]+=c[k];check(stock[j]>=-1e-7,"欠料")});return true;
 }
 const cut=(i)=>a[i]&&P.discount?.75:1;
 const maxOK=(g,q)=>g.z.every(x=>x>=q);
 function shop(){
   if(!pr[5])return;
   if(P.gender&&genderPaid===0&&balance>=40000&&now>=30*24){balance-=40000;spent+=40000;genderPaid=40000;mark("gender");}
   for(let n=0;n<160&&(skins<120||house<40);n++){
     const sp=skins<120?(skins%3===2?6000:2000):Infinity,hp=homes[house]??Infinity;
     const hc=(house===0&&skins>=3&&balance>=hp*cut(30))||skins===120;
     const price=(hc?hp:sp)*cut(30);
     if(balance+1e-8<price)break;
     balance-=price;spent+=price;if(P.tx)camp+=P.tx.shop;
     if(hc){house++;mark("firstHouse");if(house===1||hp!==homes[house-2])mark("house"+hp);if(house===40)mark("allHouses");}
     else {skins++;mark("firstNormal");if(skins%3===0){mark("firstAdvanced");mark("oneSchool");}if(skins===120)mark("allSkins");}
   }
   if(skins===120&&house===40)mark("allCollection");
 }
 function gear(step){
   if(!pr[6])return;
   for(let i=0;i<3;i++){
     const t=rank[make[i]],g=gn[i];
     if(t&&(!g||g.t<t)&&pay(cats[i],cats[i].map(j=>f.craft[t-1]*cut(materialItems[j])))){
       let best=null;const pool=[6,4,8][i]; // canonical V2 legal subsidiary whitelist
       for(let d=0;d<(a[craftItems[i]]?2:1);d++){
         const poolList=Array.from({length:pool},(_,j)=>j),sub=[];
         for(let q=0;q<t;q++)sub.push(poolList.splice(Math.floor(gr()*poolList.length),1)[0]);
         const z=Array.from({length:t+1},()=>geo(gr)),cand={t,z,sub};if(!best||z.reduce((a,b)=>a+b,0)>best.z.reduce((a,b)=>a+b,0))best=cand;
       }
       made++;gn[i]=best;if(P.tx)camp+=P.tx.craft+(g?P.tx.recycle:0);
       if(g)cats[i].forEach(j=>{const n=f.craft[g.t-1]*f.refund;stock[j]+=n;refund[j]+=n;});
       for(let k=0;k<t;k++)if(gs[k][i]==null)gs[k][i]=now/24; // reached at least tier k+1
     }
     const cur=gn[i];
     if(pr[7]&&cur?.t===4&&rank[wash]>=4&&step){
       const target=qualityLevels.find(q=>!maxOK(cur,q));
       if(target!=null){
        const locked=cur.z.map((z,j)=>z>=target?j:-1).filter(j=>j!==-1);
        if(pay([9,10],[9,10].map(j=>f.wash[locked.length]*cut(materialItems[j])))){
         washed++;if(P.tx)camp+=P.tx.wash;let best=cur.z;
         for(let d=0;d<(a[20]?2:1);d++){
           const z=cur.z.map((x,j)=>locked.includes(j)?x:geo(gr));
           const score=b=>b.filter(x=>x>=target).length*100+b.reduce((s,x)=>s+x,0);
           if(score(z)>score(best))best=z;
         }
         cur.z=best;
        }
       }
     }
     if(cur?.t===4)qualityLevels.forEach((q,k)=>{if(maxOK(cur,q)&&gearQ[k][i]==null)gearQ[k][i]=now/24;});
   }
 }
 const target4=Array.from({length:80},(_,i)=>i), itemMate=new Set(ar.flatMap(i=>mates[i]));
 const leadSet=new Set([...lead,...itemMate]), ld=Array.from(leadSet);
 const storyLists=[...Array.from({length:4},(_,k)=>[...ld.map(i=>[i,10*(k+1)]),...(k===2?ar.map(i=>[i+80,40]):[])]).flat(),...target4.map(i=>[i,40]),...items.map((_,i)=>[i+80,40])];
 const remaining=(idx,t)=>req[idx].map(j=>Math.max(0,th[t]-v[j]));
 function nextWeek(){
   if(done===4800&&rank.every(x=>x===4))return false;
   week++;freedom++;
   const pending=ld.some(i=>rank[i]<4)||ar.some(i=>!a[i]), active=ld.concat(target4.filter(i=>!leadSet.has(i)));
   const blocked=active.filter(i=>rank[i]<Math.floor(story[i]/10));
   const ratio=pr[1], hasPriorityReady=ld.some(i=>rank[i]<Math.floor(story[i]/10)&&rank[i]<4);
   const getStory=done<4800&&(!blocked.length|| (pending?(p===0?sw/(week||1)<ratio:!hasPriorityReady&&storyLists.some(([i,q])=>i<80&&leadSet.has(i)&&story[i]<q)||sw/(week||1)<ratio):sw/(week||1)<ratio));
   if(getStory){
     sw++;current={kind:"story",count:0,setup:false};
   }else{
     tw++;let goal=blocked[0]; if(p!==0&&hasPriorityReady)goal=blocked.find(i=>leadSet.has(i));
     check(goal!==undefined,"研習不存在合法目標");
     const q=rank[goal]+1, needed=remaining(goal,q), minBy=new Map(req[goal].map((j,k)=>[j,needed[k]]));
     const util=Array(10).fill(0);for(const i of blocked)for(const j of req[i])if(v[j]<th[rank[i]+1])util[j]+=1;
     let best=0, bst=-Infinity;
     schools.forEach((x,i)=>{let gain=0,current=0,future=0, count=0;
       for(let j=0;j<10;j++){const n=minBy.get(j)??0;const g=x[j]*6;gain+=Math.min(n,g);count+=+(n>0&&g>=n);current+=n>0?Math.min(n,g)/n:0;future+=Math.min(Math.max(0,H[3]-v[j]),g)*(1+Math.min(util[j],8)*.08);}
       const s=count*100+current*25+gain*.1+future*.003;
       if(s>bst){best=i;bst=s;}
     });
     current={kind:"study",count:0,school:best};
   }
   return true;
 }
 function chooseJob(){
  if(!current&&!nextWeek())return null;
  if(current.kind==="story"){
    if(!current.setup&&P.overhead>0){current.setup=true;return {left:P.overhead,kind:"setup"};}
    return {left:P.stage,kind:"story"};
  }
  return {left:P.study/6,kind:"study"};
 }
 function finish(kind){
   if(kind==="setup")return;
   if(kind==="story"){
      const [i,q]=storyLists.find(([i,q])=>story[i]<q);story[i]++;done++;current.count++;
      if(i<80){if(story[i]%10===0)rights[i][story[i]/10-1]=now/24;recalc(i);}
      else if(story[i]===40){itemGot[i-80]=now/24;activate(i-80);}
      if(current.count%5===0||done===4800)gameDay++;
      if(done===4800){mark("allStory");first.allStoryCollection=[skins,house,now/24];}
      if(current.count>=30||done===4800){current=null;camp+=pr[8];}
   }else{
     const s=schools[current.school], mult=sr()<P.luck?2:1;
     v=v.map((x,j)=>x+mult*s[j]);current.count++;gameDay++;
     for(let i=0;i<80;i++)recalc(i);
     if(current.count===6){current=null;camp+=pr[8];}
   }
   if(rank.every(x=>x===4)&&first.allIV==null){mark("allIV");first.allIVCollection=[skins,house,now/24];}
 }
 function state(day){
   return {day,opMinutes:op,optionalMinutes:side,weeks:week,storyWeeks:sw,studyWeeks:tw,gameDays:gameDay,freeOpportunities:freedom,
    story:done,storyPct:done/48,completeRoutes:story.filter(x=>x===40).length,v:[...v],tiers:Array.from({length:5},(_,k)=>rank.filter(x=>x===k).length),moneyRank:rank[money],
    earned,cash:balance,spent,genderPaid,materialRanks:mId.map(i=>rank[i]),stock:[...stock],prod:[...prod],cons:[...cons],refund:[...refund],gear:gn.map(x=>x&&{tier:x.t,score:x.z.reduce((n,y)=>n+y,0)/x.z.length,allQuality:qualityLevels.map(q=>maxOK(x,q))}),made,washed,skins,house,
    online,offlineCredited:off,offlineLost:lost,logins,itemsOwned:itemGot.filter(x=>x!=null).length,itemsEnabled:a.filter(Boolean).length,
    remain:{story:4800-done,skillsIV:rank.filter(x=>x<4).length,collection:160-skins-house,gearIV:gn.filter(x=>x?.t!==4).length}};
 }
 let prev=null,lastCoreDay=0,lastAnyDay=0,quietLongest=0,quietNow=0;
 for(let d=0;d<P.days;d++){
   const allv=visits(d,l,lr);let dailyBudget=P.minutes;
   for(let k=0;k<allv.length;k++){
     const [hr,open]=allv[k], t=d*24+hr;
     arrive(t);shop();gear(true);
     const room=(allv[k+1]?.[0]??24)-hr;
     const budget=k===0?Math.min(dailyBudget,room*60):l===4?Math.min(dailyBudget,room*60):0;
     const utilLimit=now+budget/60;
     while(now<utilLimit-1e-8){
       if(camp>0){const n=Math.min(camp,(utilLimit-now)*60);camp-=n;op+=n;side+=n;credit(now+n/60,true);continue;}
       if(!job)job=chooseJob();
       if(!job)break;
       const mins=Math.min(job.left,(utilLimit-now)*60);credit(now+mins/60,true);op+=mins;job.left-=mins;
       if(job.left<=1e-7){const kind=job.kind;job=null;finish(kind);shop();gear(false);}
     }
     credit(Math.max(now,t+Math.min(room,Math.max(open,.05))),true);last=now;shop();gear(false);
   }
   const s=state(d+1);
   if(prev){
     const core=s.story!==prev.story||s.v.some((x,j)=>x!==prev.v[j]);
     const hasProgress=core||s.skins!==prev.skins||s.house!==prev.house||s.made!==prev.made||s.gear.some((g,i)=>g?.allQuality.some((q,k)=>q&&!prev.gear[i]?.allQuality[k]));
     if(core)lastCoreDay=d+1;if(hasProgress)lastAnyDay=d+1;
     if(first.allIV!=null&&first.allCollection==null){quietNow=hasProgress?0:quietNow+1;quietLongest=Math.max(quietNow,quietLongest);}
   }
   for(const key of ["allStory","allIV"])if(first[key]!=null&&first[key+"Collection"]==null)first[key+"Collection"]=[skins,house,d+1];
   if(milestones.includes(d+1))snapshots.push(s);
   if(P.dailySnapshots)daily.push(s);
   prev=s;
 }
 check(Math.abs(earned-balance-spent)<1e-4,"現金守恆");
 check(prod.every((x,j)=>Math.abs(x-stock[j]-cons[j]+refund[j])<1e-4),"材料守恆");
 check(online+off+lost<=P.days*24+1e-6&&Math.abs(online+off+lost-last)<1e-6,"時數守恆");
 check(Math.abs(cashLedger.reduce((s,x,k)=>s+x*rates[k],0)-earned)<1e-4,"金錢分階");
 check(matLedger.every((z,j)=>Math.abs(z.reduce((s,x,k)=>s+x*f.material[k],0)-prod[j])<1e-4),"各材料分階");
 check(unlock.every((u,i)=>u.every((t,k)=>t==null||rights[i][k]!=null&&t>=rights[i][k]-1e-8)),"技能提前啟用");
 check(itemOn.every((t,i)=>t==null||itemGot[i]!=null&&t>=itemGot[i]-1e-8&&mates[i].every(j=>unlock[j][2]!=null&&t>=unlock[j][2]-1e-8)),"道具提前啟用");
 check(done<=30*sw&&done<=4800,"故事額度或里程碑"); 
 return {...(P.dailySnapshots?{daily}:{}),first,snapshots,rights,unlock,itemGot,itemOn,cashLedger,matLedger,gs,gearQ,milestones:prev,lastCoreDay,lastAnyDay,quietLongest,clockChanges,seed,scenario,p,l};
}

function study(sealed,trials=512){
 const sets={old:[20,40,80,160],new:[40,120,360,1080]}, B4=[12,13,16,24,28,32,33,35],B7=[9,11,13,18,20,24,24,28,30,31,32,35,38,39],B10=[2,5,9,11,12,14,16,17,19,21,24,25,25,31,32,35,37,38,39,40],rep=(x,n)=>Array.from({length:n},()=>x).flat();
 function wit(t){if(t===2)return [19,32,11,27,16];if(t===4)return B4;if(t===7)return B7;if(t===14)return rep(B7,2);if(t===27)return [...B7,...rep(B10,2)];return rep(B10,t/10);}
 const rows=sealed.split("\n").filter(x=>x.startsWith("|")).map(l=>l.split("|").slice(1,-1).map(x=>x.trim()));
 const col=rows.filter(a=>/^\d{2}$/.test(a[0])).slice(0,40).map(([id,name,m,s])=>({id,name,v:axes.map(x=>m===x?3:s.split("、").includes(x)?1:0)}));
 const sk=rows.filter(a=>/^\d{2}[ABN]$/.test(a[0])).slice(0,80).map(([id,school,name,m,s])=>({id,school,name,req:[m,s].filter(x=>x!=="—").map(x=>axes.indexOf(x))}));
 check(col.length===40&&sk.length===80&&sk.every(x=>x.req.every(y=>y>=0)),"研習表封版");
 const st=a=>{let s=a.slice().sort((x,y)=>x-y),q=p=>s[Math.floor((s.length-1)*p)];return {n:s.length,mean:mean(s),min:s[0],p10:q(.1),p25:q(.25),p50:q(.5),p75:q(.75),p90:q(.9),max:s.at(-1)};};
 const acts=req=>{const r=col.map((x,i)=>({i,v:req.map(j=>x.v[j])}));return r.filter((x,i)=>x.v.some(Boolean)&&!r.some((y,j)=>y.v.every((n,k)=>n>=x.v[k])&&(y.v.some((n,k)=>n>x.v[k])||j<i)));};
 function exact(a,T,u){const t=Math.ceil(T/u),b=t+1,goal=b*b-1,dist=new Int16Array(goal+1).fill(-1),prev=new Int32Array(goal+1),choice=new Int8Array(goal+1),q=[0];if(a[0].v.length===1){const x=a.reduce((x,y)=>x.v[0]>=y.v[0]?x:y),n=Math.ceil(t/x.v[0]);return {weeks:n,path:Array(n).fill(col[x.i].id)};}dist[0]=0;for(let p=0;p<q.length&&dist[goal]<0;p++){const s=q[p],x=Math.floor(s/b),y=s%b;for(const a1 of a){const n=Math.min(t,x+a1.v[0])*b+Math.min(t,y+a1.v[1]);if(dist[n]>=0)continue;dist[n]=dist[s]+1;prev[n]=s;choice[n]=a1.i;q.push(n);}}check(dist[goal]>=0,"技能需求不可能");const path=[];for(let s=goal;s;s=prev[s])path.push(col[choice[s]].id);return {weeks:dist[goal],path:path.reverse()};}
 const seed=i=>(0x55e0a117+Math.imul(i+1,0x9e3779b9))>>>0, sample=(n,f)=>st(Array.from({length:n},(_,i)=>f(seed(i))));
 function once(a,T,seed,cert){let d=Array(a[0].v.length).fill(T),r=random(seed),w=0;for(;d.some(x=>x>0);w++){let c,score=-Infinity;if(cert)c={v:col[cert[w]-1].v};else for(const x of a){const z=x.v.reduce((s,n,j)=>s+d[j]**2-Math.max(0,d[j]-6.6*n)**2,0);if(z>score){c=x;score=z;}}let gain=6;for(let i=0;i<6;i++)gain+=+(r()<.10);d=d.map((x,j)=>Math.max(0,x-gain*c.v[j]));check(w<1500,"研習截尾");}return w;}
 const all={},perSkill=[],allA=acts(axes.map((_,i)=>i)),n=Math.max(128,trials>>1),cache=new Map();
 for(const [label,hh] of Object.entries(sets))all[label]=hh.map(T=>{const w=[6,12].map(u=>{const q=Math.ceil(T/u),p=wit(q),final=axes.map((_,j)=>p.reduce((z,i)=>z+col[i-1].v[j]*u,0)),lower=2*q+(q===2?1:0);check(p.length===lower&&final.every(v=>v>=T),"不可行的證書");return {u,lower,path:p.map(i=>col[i-1].id),final,studyWeeks:p.length,totalAllStories:p.length+160};});return {T,guaranteed:w[0],perfect:w[1],expectedThroughput:10*T/33,balancedBlock:sample(trials,s=>once(allA,T,s,w[0].path.map(Number))),adaptiveGreedy:sample(trials,s=>once(allA,T,s))};});
 for(const s of sk){const a=acts(s.req),key=s.req.join();if(!cache.has(key)){const r={};for(const [label,hh] of Object.entries(sets))r[label]=hh.map((T,k)=>{const g=exact(a,T,6),p=exact(a,T,12),story=Math.ceil((10*(k+1))/30);return {T,story,guaranteed:g,perfect:p,guaranteedTotal:g.weeks+story,perfectTotal:p.weeks+story,adaptiveGreedy:sample(n,z=>once(a,T,z)+story)};});cache.set(key,r);}perSkill.push({...s,requirements:s.req.map(i=>axes[i]),...cache.get(key)});}
 const nonCombatPriority=perSkill.filter(s=>s.id.endsWith("N")).map(({id,school,name,requirements,new:n})=>({id,school,name,requirements,firstTierSchool:n[0].guaranteed.path[0],newGuaranteedTotal:n.map(t=>t.guaranteedTotal),newAdaptiveP50:n.map(t=>t.adaptiveGreedy.p50)}));
 return {all,perSkill,nonCombatPriority,input:{axes,thresholds:sets,allAxisSeeds:trials,perDistinctOrderedRequirementSeeds:n,distinctOrderedRequirements:cache.size}};
}

const choose=(n,k)=>n<k||k<0?0:Array.from({length:k},(_,i)=>(n-i)/(i+1)).reduce((a,b)=>a*b,1);
function Bcdf(n,p){let s=0;return Array.from({length:n+1},(_,j)=>Math.min(1,s+=choose(n,j)*p**j*(1-p)**(n-j)));}
function washDP(p,max,{cut,draws,policy}){
 const unit=cut?7.5:10,M=Math.floor(max/unit),cost=[2,3,5,8,12], d=new Float64Array((M+1)*6), f=Array.from({length:6},(_,n)=>Bcdf(n,p));
 const pmf=f.map(a=>a.map((x,j)=>x**draws-(j?a[j-1]**draws:0)));
 for(let b=0;b<=M;b++){ d[b*6+5]=1;for(let g=0;g<5;g++)for(let k=0;k<=g;k++){
  if(b<cost[k]||policy==="none"&&k!==0||policy==="all"&&k!==g)continue;
  let x=0;for(let j=0;j<=5-k;j++)x+=pmf[5-k][j]*d[(b-cost[k])*6+Math.max(g,k+j)];
  d[b*6+g]=Math.min(1,Math.max(d[b*6+g],x));
 }}
 return {unit,M,d};
}
function gearCDF({p,stock,wash,typed,craftCuts,craftDraw,refundable=true,dp}){
 const ds=typed?[15,1,70].map(x=>1/x):[1,1,1], f=Bcdf(5,p);
 const n=Math.min(dp.M,Math.floor(wash/dp.unit+1e-9)), v=dp.d.subarray(n*6,n*6+6);
 const slots=ds.map((q,i)=>{
  const a=Math.min(...stock.slice(3*i,3*i+3).map((x,j)=>{const paid=160*(craftCuts[3*i+j]?.75:1);return x<paid?0:1+Math.floor((x-paid)/(paid-(refundable?64:0)));}));
  const k=craftDraw[i],y=(1-q)**k,m=-Math.expm1(k*Math.log1p(-q));
  const tcdf=f.map(x=>(1-q+q*x)**k), good=Math.min(1,tcdf.reduce((s,x,j)=>s+(x-(j?tcdf[j-1]:y))/m*v[j],0));
  const seen=a===0?0:m>=1?1:-Math.expm1(a*Math.log1p(-m));
  return {attempts:a,typeSeen:seen,qualityGivenType:good,joint:seen*good};
 });
 return {slots,three:slots.reduce((s,x)=>s*x.joint,1),budgetClipped:wash>dp.unit*dp.M};
}
function gearBench(){
 const results=[];
 for(const p of [.25,.10,.01])for(const typed of [false,true])for(const cut of [false,true])for(const draws of [1,2])for(const policy of ["none","all","optimal"])for(const refundable of [false,true]){
   const dp=washDP(p,400000,{cut,draws,policy}), target=[.1,.25,.5,.75,.9], qs=Array.from({length:4},()=>[]);
   const at=(day)=>gearCDF({p,stock:Array(9).fill(day*960),wash:day*320,typed,craftCuts:Array(9).fill(cut),craftDraw:Array(3).fill(draws),refundable,dp});
   for(let i=0;i<4;i++)for(const z of target){
     const val=d=>{let r=at(d);return i===3?r.three:r.slots[i].joint;};let lo=0,hi=1095;
     if(val(hi)<z){qs[i].push(null);continue;}
     while(lo<hi){const m=(lo+hi)>>1;if(val(m)>=z)hi=m;else lo=m+1;}qs[i].push(lo);
   }
   results.push({p,typed,cut,draws,policy,refundable,qs,d30:at(30).three,d365:at(365).three});
 }
 return results;
}
function accountGear(rows){
 const out=[];
 for(const l of [1,2,4,5])for(const p of [.25,.10,.01])for(const typed of [false,true]){
  const rs=rows.filter(r=>r.l===l), vals=[];
  const cache={};const get=(cut,draws)=>cache[[cut,draws]]??(cache[[cut,draws]]=washDP(p,400000,{cut,draws,policy:"optimal"}));
  for(const d of milestones){
    const c=rs.map(r=>{
      const s=r.snapshots.find(z=>z.day===d), ht=d; const have=i=>r.itemOn[i]!=null&&r.itemOn[i]<=ht;
      const ready=[19,22,26].map((i,j)=>r.unlock[[r.id20,r.id23,r.id27][j]][3]).map(x=>x!=null&&x<=d);
      const w=r.unlock[r.id21][3];const washed=w!=null&&w<=d;
      const cuts=r.materialItems.map(i=>have(i));
      const stock=s.prod.slice(0,9).map((x,i)=>ready[Math.floor(i/3)]?x:0);
      const wash=washed?Math.min(s.prod[9]/(cuts[9]?.75:1),s.prod[10]/(cuts[10]?.75:1))/3:0;
      return gearCDF({p,stock,wash,typed,craftCuts:cuts.slice(0,9),craftDraw:[19,22,26].map(i=>have(i)?2:1),dp:get(false,have(20)?2:1)});
    });
    vals.push({d,n:c.length,three:mean(c.map(x=>x.three)),slots:[0,1,2].map(i=>mean(c.map(x=>x.slots[i].joint))),budgetClipped:c.filter(x=>x.budgetClipped).length});
  }
  out.push({l,p,typed,vals});
 }
 return out;
}

const round=(n)=>n==null?null:Math.round(n*1e6)/1e6;
function dist(sample,t){
 const w=sample.filter(Number.isFinite).sort((a,b)=>a-b), N=sample.length;
 const q=p=>{const k=Math.max(0,Math.ceil(p*N)-1);return k<w.length?round(w[k]):null;};
 return {n:N,events:w.length,censored:N-w.length,horizon:t,min:q(0),p10:q(.1),p25:q(.25),p50:q(.5),p75:q(.75),p90:q(.9),max:w.length?round(w.at(-1)):null,mean:round(w.length===N?mean(w):null),rmst:round(mean(sample.map(x=>Number.isFinite(x)?x:t)))};
}
const mainEvents=["firstSkill","firstNormal","firstAdvanced","oneSchool","firstHouse","house20000","house40000","house80000","house160000","house320000","house640000","allSkins","allHouses","allCollection","firstEnabledItem","allStory","allIV","gender"];
function aggregate(rs,h){
 const am=(f)=>round(mean(rs.map(f))), at=(f)=>dist(rs.map(f),h);
 const es=Object.fromEntries(mainEvents.map(k=>[k,at(r=>r.first[k])]));
 const dx=k=>{
  const eligible=rs.filter(r=>r.first[k]!=null), vals=eligible.map(r=>r.first.allCollection==null?[Math.max(0,h-r.first[k]),Infinity]:[Math.max(0,r.first.allCollection-r.first[k]),Math.max(0,r.first.allCollection-r.first[k])]);
  const v=(j,p)=>{const t=vals.map(x=>x[j]).sort((a,b)=>a-b)[Math.max(0,Math.ceil(p*vals.length)-1)];return Number.isFinite(t)?round(t):null;};
  return {n:vals.length,event:vals.filter(x=>Number.isFinite(x[1])).length,originNotReached:rs.length-vals.length,p10:[v(0,.1),v(1,.1)],p50:[v(0,.5),v(1,.5)],p90:[v(0,.9),v(1,.9)]};
 };
 return {n:rs.length,events:es,spans:{afterStory:dx("allStory"),afterIV:dx("allIV"),
    eventPairs:rs.map(r=>[r.first.allStory??null,r.first.allIV??null,r.first.allCollection??null]),longestNoNewMilestoneAfterIV:am(r=>r.quietLongest)},
   progressAtCore:Object.fromEntries(["allStory","allIV"].map(k=>[k,rs.map(r=>r.first[k+"Collection"]??null)])),
   firstEach:rs[0].gs.map((_,t)=>({slots:[0,1,2].map(i=>at(r=>r.gs[t][i])),full:at(r=>r.gs[t].every(x=>x!=null)?Math.max(...r.gs[t]):null)})),
   fullIVQuality:qualityLevels.map((_,t)=>({slots:[0,1,2].map(i=>at(r=>r.gearQ[t][i])),full:at(r=>r.gearQ[t].every(x=>x!=null)?Math.max(...r.gearQ[t]):null)})),
   days:milestones.filter(d=>d<=h).map(d=>{
    const m=rs.map(r=>r.snapshots.find(s=>s.day===d)), f0=m[0];
    const cell=k=>Array.isArray(f0[k])?f0[k].map((x,j)=>round(mean(m.map(q=>q[k][j])))):round(mean(m.map(q=>q[k])));
    return {d,...Object.fromEntries(["opMinutes","optionalMinutes","weeks","storyWeeks","studyWeeks","gameDays","freeOpportunities","story","storyPct","completeRoutes","v","tiers","moneyRank","earned","cash","spent","materialRanks","stock","prod","cons","refund","made","washed","skins","house","online","offlineCredited","offlineLost","logins","itemsOwned","itemsEnabled"].map(k=>[k,cell(k)])),
     gear:m[0].gear.map((_,i)=>({iv:m.filter(s=>s.gear[i]?.tier===4).length,quality:qualityLevels.map((_,k)=>m.filter(s=>s.gear[i]?.tier===4&&s.gear[i]?.allQuality[k]).length)})),
     remain:Object.fromEntries(Object.keys(f0.remain).map(k=>[k,round(mean(m.map(x=>x.remain[k])))]))};
   })
 };
}
function speedGrid(st){
 const studyMid=st.all.new[3].adaptiveGreedy.p50, oldMid=st.all.old[3].adaptiveGreedy.p50,Grid=[];
 for(const stage of [.5,1,2,3,5])for(const study of [.5,1,2,5])for(const minutes of [15,30,60,90,120,240])for(const overhead of [.5,1,2]){
   const story=4800*stage+160*overhead, active=story+study*studyMid, legacy=story+study*oldMid;
   Grid.push({stage,study,minutes,overhead,storyMinutes:story,newMedianStudyScaledActive:active,legacyMedianStudyScaledActive:legacy,
      newDaysIfDailyBudget:round(active/minutes),oldDaysIfDailyBudget:round(legacy/minutes),
      noBonusDays:round((story+study*360)/minutes),allBonusDays:round((story+study*180)/minutes)});
 }
 return Grid;
}

function studyFile(res){
 const index=new Map(), distinct=[];
 const skills=res.perSkill.map(({old,new:n,...a})=>{const k=a.req.join("/");if(!index.has(k)){index.set(k,distinct.length);distinct.push({key:k,old,new:n});}return {...a,key:k};});
 return {...res,perSkill:skills,perSkillThresholdGroups:distinct};
}
function scenarioFiles(raw,letter){
 const event={}, days={}, active=[];
 for(let p=0;p<8;p++)for(let l=0;l<7;l++){
  const k=p+"/"+l, rs=raw[p].filter(r=>r.l===l);check(rs.length===8,"少軌跡");
  const z=aggregate(rs,GP.days), ds=z.days;delete z.days;event[k]=z;
  for(const x of rs)active.push([p,l,x.seed,x.first.allStory??null,x.first.allIV??null,x.first.allCollection??null,x.milestones.opMinutes,x.lastCoreDay,x.lastAnyDay,x.quietLongest]);
  days[k]=ds.map(s=>Object.values(s));
 }
 const dayFields=Object.keys(aggregate(raw[0].slice(0,8),GP.days).days[0]);
 return {event:{scenario:letter,profiles:profiles.map(x=>x[0]),logins,seeds,data:event,
    perSeedFields:["profile","login","seed","storyRealDay","allIVRealDay","collectionRealDay","finalOpMinutes","lastCoreDay","lastSubstantialProgressDay","quietLongestAfterIV"],perSeed:active},
  day:{scenario:letter,dayFields,axes,data:days}};
}
function controlAudits(C,studyRes,gearRes,docs){
 const checks=[];const assert=(ok,tag)=>{check(ok,tag);checks.push(tag);};
 const pairs=C.colleges.flatMap((a,i)=>C.colleges.slice(i+1).map(b=>[a,b]));const sig=a=>a[2]+a[3].split("、").sort().join("/");
 assert(pairs.length===780&&pairs.every(([a,b])=>sig(a)!==sig(b)),"40院｜780配對｜0重複");
 const used=C.needs.flatMap(x=>x.slice(3,5).filter(y=>y!=="—"));assert(used.length===111&&used.every(n=>axes.includes(n)),"80技能｜111門檻");
 assert(C.needs.filter(x=>x[4]==="—").length===49&&C.needs.filter(x=>x[0].endsWith("N")).length===16,"49單31雙；16非戰鬥技");
 assert(C.needs.every(x=>x.slice(3,5).filter(y=>y!=="—").every(y=>C.colleges.filter(row=>row[2]===y||row[3].split("、").includes(y)).length>1)),"移除任一院仍有來源");
 assert(studyRes.all.new.map(x=>x.guaranteed.studyWeeks).join()==="14,40,120,360","新門檻四組下界與證書");
 assert(studyRes.all.old.map(x=>x.guaranteed.studyWeeks).join()==="8,14,28,54","舊門檻四組下界與證書");
 assert(studyRes.all.new.map(x=>x.perfect.studyWeeks).join()==="8,20,60,180","新門檻全大成功四組證書");
 const a=simulate(C,"D",6,1,1337,{...GP,days:3,luck:0}),b=simulate(C,"C",6,1,1337,{...GP,days:3,luck:0});
 assert(a.milestones.offlineCredited<=8+2*12+1e-8&&a.milestones.offlineCredited>=32-1e-8,"首次8h，其後每日12h");
 assert(a.clockChanges.every(([at,id,k])=>a.unlock[C.needs.findIndex(r=>r[0]===id)][k-1]===at),"分段變速點和啟用對齊");
 assert(a.first.firstSkill>=b.first.firstSkill,"定向舊新初期比較");
 const multi=simulate(C,"D",6,2,1337,{...GP,days:14,luck:0});assert(multi.milestones.offlineLost<1e-8,"間隔12小時雙次登入無漏算");
 const noReturn=simulate(C,"D",6,6,1337,{...GP,days:60,luck:0});assert(noReturn.milestones.logins===30&&noReturn.milestones.earned===noReturn.snapshots.find(s=>s.day===30).earned,"離線跨月未回歸不入帳");
 const returns=simulate(C,"D",6,6,1337,{...GP,days:61,luck:0});assert(returns.milestones.offlineCredited-noReturn.milestones.offlineCredited<=12+1e-8,"回歸只計12小時");
 for(const c of f.craft)assert(c*.75-c*.4>0,"拆選中物每料淨成本正："+c);
 assert(f.wash[1]*.75===22.5&&f.wash[2]*.75===37.5,"小數洗料守恆");
 assert(gearRes.length===144,"品質、類型、折扣、新候選數、鎖法、回收策略 144格");
 assert(gearRes.every(r=>r.qs.every(a=>a.every((x,i)=>!i||x==null||a[i-1]<=x))),"裝備品質累積達成分位次序");
 assert(Math.abs(washDP(.1,20,{cut:false,draws:2,policy:"none"}).d[12]-(1-(1-1e-5)**2))<1e-10,"兩組新洗候選單步解析核對");
 const one=washDP(.1,80,{cut:false,draws:1,policy:"all"});assert(one.d[8*6+3]>=.01-1e-10,"保留三好詞綴、兩條重抽的解析下限");
 const keys=[...new Set(C.non.map(x=>x.id))];assert(keys.length===16&&C.materials.length===11,"16工序、11材料");
 return {checks,mainTrajectories:4*8*7*8,dayCheckpoints:milestones,timeGridCells:5*4*6*3,
  perTrajectoryAssertions:["素材本金與購買／拆解分帳","現金收入減支出等於庫存","投入時數不超日曆","四階解鎖必須不早於故事權限","道具集齊且雙技III","逐階金錢及11材料時數乘產速＝總收入","故事總額及各週控制","線上+離線認列+未計入時間=最後結算時刻"],
  versionBase:"7bb499b5f852c9d766fe8ee828ef97ac4ed97be4"};
}

const docsPaths=["遊戲玩法構想.md","學院能力規模研究.md","研習數值系統研究.md"];
function arm(C,r){const ids=C.needs.map(x=>x[0]);return {...r,...Object.fromEntries(["20","23","27","21"].map(id=>["id"+id,ids.indexOf(id+"N")])),
 materialItems:C.materials.map(([,n])=>Number(C.non.find(x=>x.name===n+"生產").id.slice(0,2))-1)};}
const also=[
 ["noDiscount",{discount:false}],["gender",{gender:true}],
 ["pricedOperations",{tx:{shop:.25,craft:1,recycle:.25,wash:.5}}],["baseline",{}]];
const researchInput={scenarios,profiles,profileFields:["name","storyShareTarget","prioritySkillIds","priorityItemIds","reserved","shop","craft","wash","optionalMinsPerWeek"],logins,seeds,GP,milestones,axes,
 ratesMaterial:f.material,craft:f.craft,wash:f.wash,refund:f.refund,discount:f.discount,homes:f.homes,skinPrices:[f.normal,f.advanced],genderCost:f.gender,percentileZ:qualityLevels,
 sensitivity:also,accountDP:{capEachWashMaterial:400000,reservationPerSlot:1/3,checkpoints:milestones},officialStudySource:"研習數值系統研究.md"};
function dailyLedger(r){
 const fields=["day","online","offlineCredited","offlineLost","opMinutes","story","weeks","moneyRank","materialRanks","newMoney","earned","spent","cash","newMaterials","prod","cons","refund","stock","enabledItems","made","washed","skins","houses"];
 let prev=null;const rows=r.daily.map(s=>{const arr=[s.day,s.online,s.offlineCredited,s.offlineLost,s.opMinutes,s.story,s.weeks,s.moneyRank,s.materialRanks,s.earned-(prev?.earned??0),s.earned,s.spent,s.cash,s.prod.map((x,i)=>x-(prev?.prod?.[i]??0)),s.prod,s.cons,s.refund,s.stock,s.itemsEnabled,s.made,s.washed,s.skins,s.house];prev=s;return arr.map(x=>Array.isArray(x)?x.map(round):round(x));});
 return {fields,seed:r.seed,profile:r.p,login:r.l,scenario:r.scenario,rows};
}
export {dailyLedger,canonical,study,studyFile,simulate,GP,profiles,seeds,logins,scenarios,milestones,scenarioFiles,speedGrid,gearBench,accountGear,arm,controlAudits,docsPaths,researchInput,also};
