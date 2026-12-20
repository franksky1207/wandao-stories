import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
// Standalone research script. No network or package installation.
const sourceRef="5c4d87ad76d77ee09f968e25fa2cf02890941e97";
function survey(cs,rs,axes){
const U=s=>[...new Set(s)], has=(s,r)=>[...r].every(x=>s.includes(x)), avg=v=>v.reduce((a,b)=>a+b,0)/v.length, stat=v=>{const mean=avg(v);const sd=Math.sqrt(avg(v.map(x=>(x-mean)**2)));return [mean,Math.min(...v),Math.max(...v),sd,sd/mean]};
if(cs.length!==40||rs.length!==80||U(rs.map(x=>x.id)).length!==80||cs.some(c=>c.main.length!==1||c.side.length!==2||U(c.main+c.side).length!==3||!has(axes,c.main+c.side))||rs.some(r=>!has(axes,r.req)||U(r.req).length!==r.req.length||!r.req.length))throw Error("invalid");
let all=Object.fromEntries(axes.split("").map(x=>[x,{x,main:0,side:0,active:0,non:0,core:0,aux:0,cs:new Set()}]));const src=c=>c.main+c.side;
for(const c of cs){all[c.main].main++;for(const x of c.side)all[x].side++;}
for(const r of rs)for(const [i,x] of [...r.req].entries()){let a=all[x];a[r.id.endsWith("N")?"non":"active"]++;a[i?"aux":"core"]++;a.cs.add(r.camp);}
const axis=Object.values(all).map(a=>({...a,cs:a.cs.size,total:a.main+a.side,need:a.active+a.non, weighted:[1,1.5,2,3].map(m=>[m*a.main+a.side,(a.active+a.non)/(m*a.main+a.side)])}));
const pairs=[];for(let i=0;i<40;i++)for(let j=i+1;j<40;j++){const p=cs[i],q=cs[j],ps=src(p),qs=src(q),intersection=[...ps].filter(x=>qs.includes(x)).length,union=U(ps+qs);pairs.push({i,j,sim:intersection/union.length,dup:p.main===q.main&&[...p.side].sort().join()===[...q.side].sort().join(),coverage:rs.filter(r=>has(union,r.req)).length});}
const singleton=rs.map(r=>cs.filter(c=>has(src(c),r.req)).map(c=>c.name));
const local=cs.map(c=>rs.filter(r=>r.camp===c.name&&has(src(c),r.req)).length);
const solo=cs.map(c=>rs.filter(r=>has(src(c),r.req)).length);
const sources=cs.map(c=>src(c)).join("");
const weighted=[1,1.5,2,3].map(m=>{let exact=0,dominance=0;
for(const {i,j} of pairs){const w=c=>[...axes].map(x=>c.main===x?m:c.side.includes(x)?1:0),a=w(cs[i]),b=w(cs[j]);
if(a.every((v,k)=>v===b[k]))exact++;else if(a.every((v,k)=>v>=b[k])||b.every((v,k)=>v>=a[k]))dominance++;}
return {m,exact,dominance}});
return {axis,pairs,local,solo,singleton,weighted,empty:rs.filter(r=>!has(sources,r.req)).map(r=>r.id),
 totals:[rs.filter(r=>r.req.length===1).length,rs.filter(r=>r.req.length===2).length], stats:Object.fromEntries(["main","side","total","need","core","aux"].map(k=>[k,stat(axis.map(a=>a[k]))]))};
}
function validate(markdown, abilityMarkdown, overviewMarkdown) {
  const section=(s,a,b)=>s.split('id="'+a+'"')[1].split('id="'+b+'"')[0];
  const rows=(s,re)=>s.split("\n").filter(x=>x.startsWith("|")).map(x=>x.split("|").slice(1,-1).map(y=>y.trim())).filter(x=>re.test(x[0]??""));
  const ok=(x,m)=>{if(!x)throw Error(m);}, equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b), sum=x=>x.reduce((p,q)=>p+q,0);
  const axes=rows(section(markdown,"axes","colleges"),/^[LOMFTBPSCR]$/).map(x=>x.slice(0,2));
  const names=new Map(axes.map(([id,name])=>[name,id]));
  ok(axes.length===10&&names.size===10&&new Set(names.values()).size===10,"研習數值重複或不完整");
  const cRaw=rows(section(markdown,"colleges","skills"),/^\d{2}$/);
  const sRaw=rows(section(markdown,"skills","stats"),/^\d{2}[ABN]$/);
  const officialC=rows(abilityMarkdown.split("## 2. ")[1].split("## 3. ")[0],/^\d{2}$/).map(r=>r.slice(0,2));
  const officialS=rows(abilityMarkdown.split("## 4. ")[1].split("## 6. ")[0],/^\d{2}(?:[AB])? /).map(([s,name])=>{
    const [id]=s.split(" ");
    return [id+(id.length===2?"N":""),s.slice(id.length+1).split("／")[0],name];
  }).sort((a,b)=>a[0].localeCompare(b[0]));
  ok(equal(officialC,cRaw.map(c=>c.slice(0,2)))&&cRaw.length===40&&new Set(cRaw.map(c=>c[0])).size===40,"院名院號不符");
  ok(equal(officialS,sRaw.map(r=>r.slice(0,3)))&&sRaw.length===80&&new Set(sRaw.map(r=>r[0])).size===80,"技能列標、院別或名稱不符");
  const id=x=>{ok(names.has(x),"非法數值："+x);return names.get(x);};
  const cs=cRaw.map(([no,name,m,s])=>({id:no,name,main:id(m),side:s.split("、").map(id).join("")}));
  const rs=sRaw.map(([no,camp,name,core,aux,why])=>{ok(!!why,"缺需求依據");return {id:no,camp,name,req:id(core)+(aux==="—"?"":id(aux))};});
  const act=rs.filter(x=>!x.id.endsWith("N")), non=rs.filter(x=>x.id.endsWith("N"));
  ok(act.length===64&&non.length===16&&act.filter(r=>r.req.length===1).length===33&&act.filter(r=>r.req.length===2).length===31&&non.every(r=>r.req.length===1),"戰鬥／非戰鬥數量不符");
  const a=survey(cs,rs,[...names.values()].join(""));
  ok(equal(a.totals,[49,31])&&sum(a.local)===66&&rs.length-sum(a.local)===14,"本院／跨院或單雙不符");
  ok(sum(a.axis.map(x=>x.main))===40&&sum(a.axis.map(x=>x.side))===80&&sum(a.axis.map(x=>x.need))===111,"主副與需求合計不符");
  ok(a.pairs.length===780&&a.pairs.every(p=>!p.dup)&&!a.empty.length&&a.axis.every(x=>x.total>0),"配置重複或缺少來源");
  const body=section(markdown,"stats","pending");
  const observed=rows(body,new RegExp("^("+[...names.keys()].join("|")+")$")).map(r=>r.slice(1).map(Number));
  ok(equal(observed,a.axis.map(x=>[x.main,x.side,x.total,x.active,x.non,x.need,x.core,x.aux,x.cs])),"供需表不符");
  const same=a.pairs.filter(p=>p.sim===1).map(p=>cs[p.i].name+" × "+cs[p.j].name);
  ok(equal(same,rows(body,/ × /).map(x=>x[0])),"相同總集合院對不符");
  const distribution=[0,0.2,0.5,1].map(v=>a.pairs.filter(p=>p.sim===v).length).join("／");
  ok(body.includes("**"+distribution+"**"),"相似度分布不符");
  for(const c of cs){
    const available=cs.filter(x=>x!==c).map(x=>x.main+x.side).join("");
    ok(rs.every(r=>[...r.req].every(d=>available.includes(d))),"排除該院後有無法取得的需求："+c.name);
  }
  if(overviewMarkdown){
    ok(equal(cRaw,rows(section(overviewMarkdown,"study-rules","study-recommendation"),/^\d{2}$/)),"總規劃與封版院表不一致");
    ok(overviewMarkdown.includes(axes.map(x=>x[1]).join("、")),"總規劃十項名稱不一致");
  }
  return {axes,cs,rs,stats:a,same,exclusions:cs.length};
}

// console.log(validate(markdown, abilityMarkdown, overviewMarkdown));

const seeds=[20261220,112358,314159,271828];
function rng(s){return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
const sum=a=>a.reduce((x,y)=>x+y,0), avg=a=>sum(a)/Math.max(1,a.length);
function q(a,p){let s=[...a].sort((x,y)=>x-y);return s[Math.floor((s.length-1)*p)]??null}
function stat(a){return {n:a.length,min:q(a,0),p10:q(a,.1),p50:q(a,.5),p90:q(a,.9),max:q(a,1),mean:avg(a)}}
function studyModel({axes,cs,rs}){
  const ids=axes.map(x=>x[0]), idx=x=>ids.indexOf(x);
  const sources=cs.map(c=>ids.map(x=>c.main===x?3:c.side.includes(x)?1:0));
  const names=cs.map(c=>c.name);
  const skills=rs.map(r=>({...r,axes:[...r.req].map(idx),c:Number(r.id.slice(0,2))-1}));
  const arts=cs.map((c,i)=>skills.map((s,j)=>s.c===i?j:-1).filter(j=>j>=0));
  const groups={battle:skills.map((s,j)=>s.id.endsWith('N')?-1:j).filter(j=>j>=0),mat:[],craft:[],wash:[],cash:[]};
  skills.forEach((s,j)=>{if(s.id.endsWith('N')) groups[s.id==='31N'?'cash':s.id==='21N'?'wash':[20,23,27].includes(s.c+1)?'craft':'mat'].push(j)});
  const all=skills.map((s,i)=>i);
  const getrank=(v,r,H)=>[1,2,4,8].filter(n=>r.axes.every(x=>v[x]>=H*n)).length;
  const min2=(a,b,i,j)=>{
    if(j===undefined)return Math.ceil(a/3);
    let seen=new Set(['0,0']), layer=[[0,0]], shape=[...new Set(sources.map(v=>v[i]+','+v[j]))].map(s=>s.split(',').map(Number));
    for(let n=0;layer.length;n++){
      if(layer.some(([x,y])=>x===a&&y===b))return n;
      let next=[];
      for(let [x,y] of layer)for(let [u,v] of shape){let w=[Math.min(a,x+u),Math.min(b,y+v)],k=w.join(',');if(!seen.has(k)){seen.add(k);next.push(w)}}
      layer=next;
    } throw Error('unreachable');
  };
  function trajectory(H,g,B,seed=1,limit=320,scheme='alternate',options={}){
    let v=ids.map(()=>0), counts=names.map(()=>0), rank=all.map(()=>0), sTicks=all.map(()=>[null,null,null,null]), realTicks=all.map(()=>[null,null,null,null]), storyTicks=all.map(()=>[null,null,null,null]), aTicks=arts.map(()=>null), aStudy=arts.map(()=>null), goalCounts=null, story=all.map(()=>0), dStory=arts.map(()=>0), goal=g.skills, GR=g.rank??4, r=rng(seed), study=0, w=0, savings=[], history=[], rr=all.map(()=>0), doneW=null, finished=null;
    const targets=g.balance?ids.map(()=>H*8):ids.map((_,i)=>goal.some(j=>skills[j].axes.includes(i))?H*2**(GR-1):0);
    const fill=(i,h)=>Math.max(0,targets[i]-h);
    const norm=targets.map((x,i)=>goal.filter(j=>skills[j].axes.includes(i)).length||1);
    const dSet=new Set(g.arts??[]);
    function getGoal(){return goal.every(j=>rank[j]>=GR)&&v.every((x,i)=>!fill(i,x));}
    function getStoryGoal(){return goal.every(j=>story[j]>=GR*10)&&[...dSet].every(i=>dStory[i]>=40);}
    for(w=1;w<=limit;w++){
      let doingStory=scheme==='only'?false:scheme==='study-first'?!getGoal()?false:!getStoryGoal():scheme==='story-first'?!getStoryGoal(): !getStoryGoal()&&(getGoal()||w%2===0);
      if(doingStory){
        let b=B;
        for(const j of goal){let k=Math.min(b,10*GR-story[j]);story[j]+=k;b-=k;if(!b)break}
        for(const i of dSet){let k=Math.min(b,40-dStory[i]);dStory[i]+=k;b-=k;if(!b)break}
      } else {
        study++;
        const gap=targets.map((x,i)=>fill(i,v[i]));const gaps4=v.map(x=>Math.max(0,8*H-x));
        const scores=sources.map(arr=>{let primary=0,secondary=0;for(let i=0;i<10;i++){primary+=Math.min(arr[i],gap[i])*(g.weight?norm[i]:1);secondary+=Math.min(arr[i],gaps4[i]);}return primary*10+secondary;});
        let best=0;for(let i=1;i<40;i++)if(scores[i]>scores[best])best=i;
        const pri=g.exact?[...sources.keys()].sort((a,b)=>scores[b]-scores[a]||a-b):[best];
        let k=g.random?Math.floor(r()*40):g.fixed??pri[0];
        if(g.exact&&targets.filter(Boolean).length===2){
          const [i,j]=targets.map((t,i)=>t?i:-1).filter(i=>i>=0);
          let d=fill(i,v[i]), e=fill(j,v[j]);
          if(d||e) {
            const n=min2(d,e,i,j);
            k=pri.find(k=>min2(Math.max(0,d-sources[k][i]),Math.max(0,e-sources[k][j]),i,j)===n-1)??k;
          }
        }
        counts[k]++;
        v=sources[k].map((x,i)=>v[i]+x+(options.boost?.(x,r)??0));
        if(!doneW&&v.every((x,i)=>!fill(i,x))){doneW=study;goalCounts=counts.slice();}
      }
      let newly=[];
      for(const [j,s] of skills.entries()){
        rank[j]=getrank(v,s,H); rr[j]=Math.min(rank[j],Math.floor(story[j]/10));
        for(let t=0;t<4;t++){
          if(t<rank[j]&&sTicks[j][t]===null)sTicks[j][t]=study;
          if(story[j]>=10*(t+1)&&storyTicks[j][t]===null)storyTicks[j][t]=w;
          if(t<rr[j]&&realTicks[j][t]===null){realTicks[j][t]=w;newly.push(j)}
        }
      }
      for(let i=0;i<40;i++){
        if(arts[i].every(j=>rank[j]>=3)&&aStudy[i]===null)aStudy[i]=study;
        if(dStory[i]===40&&arts[i].every(j=>rr[j]>=3)&&aTicks[i]===null)aTicks[i]=w;
      }
      history.push({new: new Set(newly).size, ranks:rr.slice(), active:aTicks.map(x=>x!==null)});
      if(!finished&&getGoal()&&getStoryGoal())finished=w;
      if((scheme==='only'&&study===limit)||(finished&&(!options.continue||GR===4))||(scheme==='only'&&goal.length===80&&getGoal()))break;
    }
    return {v,counts,goalCounts,sTicks,realTicks,storyTicks,aTicks,aStudy,doneW,finished,study,history};
  }
  const players=[
    ['戰鬥', {skills:groups.battle.slice(0,8),rank:3,weight:true}],
    ['材料', {skills:groups.mat,rank:3}],
    ['製作', {skills:[...groups.craft,...groups.mat.filter(j=>!['03N','13N'].includes(skills[j].id))],rank:3}],
    ['洗煉', {skills:[...groups.wash,...groups.mat.filter(j=>['03N','13N'].includes(skills[j].id))],rank:3}],
    ['金錢收藏', {skills:[...arts[30]].sort((a,b)=>Number(skills[b].id.endsWith('N'))-Number(skills[a].id.endsWith('N'))),rank:3,arts:[30]}],
    ['指定法律完整', {skills:arts[29],rank:3,arts:[29]}],
    ['指定數學技能與道具', {skills:[...arts[0]].reverse(),rank:3,arts:[0],exact:true}],
    ['十項均衡', {skills:[],balance:true}],
    ['全技能全道具', {skills:all,arts:[...arts.keys()],rank:4}],
    ['固定數學院', {skills:all,fixed:0,rank:4}],
    ['隨機學院', {skills:all,random:true,rank:4}],
    ['目標推薦', {skills:[...arts[29],...arts[30]],rank:3,arts:[29,30],weight:false}],
  ];
  const report=[];
  for(const H of [2,4,8])for(const B of [5,10,20]){
    for(const [label,g] of players){
      const traces=label==='隨機學院'?seeds.map(x=>trajectory(H,g,B,x,8*H*5,'only')):[trajectory(H,g,B,1,8*H*5,'only')];
      const paired=(g.fixed!==undefined||g.random||g.balance)?null:trajectory(H,g,B,1,Math.ceil((g.skills.length*40+(g.arts?.length??0)*40)/B)+H*80+6);
      const one=traces[0], summarize=(is,traces,key,n)=>Array.from({length:n},(_,t)=>{let a=traces.flatMap(x=>is.map(j=>n===1?x[key][j]:x[key][j][t]));return {missing:a.filter(x=>x===null).length,...stat(a.filter(x=>x!==null))}});
      report.push({H,B,label,goal:g.skills.map(j=>skills[j].id),study:stat(traces.map(x=>x.doneW).filter(x=>x!==null)),solo: summarize(all.filter(j=>skills[j].axes.length===1),traces,'sTicks',4),dual:summarize(all.filter(j=>skills[j].axes.length===2),traces,'sTicks',4),non:summarize(all.filter(j=>skills[j].id.endsWith('N')),traces,'sTicks',4),goalStats:summarize(g.skills,traces,'sTicks',4),artStudy:summarize([...arts.keys()],traces,'aStudy',1)[0],selectedArtStudy:(g.arts??[]).map(i=>one.aStudy[i]),actual:paired?.finished??null,artifact:paired?(g.arts??[]).map(i=>paired.aTicks[i]):[],rights:paired?summarize(g.skills,[paired],'storyTicks',4):null,usable:paired?summarize(g.skills,[paired],'realTicks',4):null,peakActual:paired?Math.max(...paired.history.map(h=>h.new)):null,spread:(one.goalCounts??one.counts).map((n,i)=>[names[i],n]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),bottleneck:ids.filter((x,i)=>one.v[i]===Math.min(...one.v)),v:one.v});
    }
  }
  const best=skills.map(s=>({id:s.id,name:s.name,solo:cs.filter(c=>s.axes.every(i=>sources[cs.indexOf(c)][i])).map(c=>c.name),weeks:[1,2,4,8].map(t=>min2(t*4,t*4,...s.axes))}));
  const benchmark=[1,2,4,8].map((m,t)=>({tier:t+1,single:stat(best.filter((x,j)=>skills[j].axes.length===1).map(x=>x.weeks[t])),dual:stat(best.filter((x,j)=>skills[j].axes.length===2).map(x=>x.weeks[t])),non:stat(best.filter(x=>x.id.endsWith('N')).map(x=>x.weeks[t]))}));
  const allYears={skills:all,arts:[...arts.keys()],rank:4};
  const schedules=['alternate','study-first','story-first'].map(scheme=>{let x=trajectory(4,allYears,10,1,800,scheme);return {scheme,finished:x.finished,studyFirst:x.sTicks.map(y=>y[2]),latestArt:Math.max(...x.aTicks),actualStats:x.realTicks[0]}});
  return {ids,groups,best,benchmark,report,schedules,trajectory,players,skills,arts};
}


function audit(plan, ability, data){
 const check=(c,m)=>{if(!c)throw Error(m)}, words=(t,...p)=>p.every(x=>t.includes(x));
 check(words(plan,'主副基礎收益比例固定3：1：1','H、2H、4H、8H','不消耗','最多12小時','分解返還原始配方40%','基準值±25%','標準差為 b/12','1+n(n+1)/4','三料配比固定1：1：1','0.75b, 1.25b','| 裝備製作消耗 | 1 | 2 | 3 | 4 |','| 裝備基礎洗煉消耗 | 1 | 1 | 1 | 1 |'),'正式倍率或條文不符');
 check(words(ability,'50% 無條件捨去','R < C ≤ Q','基本收入是否獨立存在未定'),'能力規格差異標記需重核');
 const r=plan.split('| 材料用途 | 材料 | 生產學院 |')[1].split('工序分院')[0].split('\n').filter(s=>/^\| (武器|防具|飾品|洗煉) /.test(s)).map(x=>x.split('|').slice(1,4).map(y=>y.trim()));
 check(r.length===11&&new Set(r.map(x=>x[1])).size===11&&new Set(r.map(x=>x[2])).size===11,'材料配置');
 const tiers=[1,2,4,8], lock=[1,1.5,2.5,4,6];
 check(lock.every((x,i)=>x===1+i*(i+1)/4),'洗煉鎖定公式');
 const dCount=Array.from(ability.matchAll(/^### (\d{2}D) /gm)).length;
 check(dCount===40,'學院道具');
 const qset=[];let craftChecked=0,washChecked=0,minGap=Infinity,zeroUnsafe=0;
 for(let q=1;q<=10000;q++)for(let on of [false,true]){
   const R=Math.floor(4*q/10),C=Math.ceil(q*(on?3:4)/4),down=Math.floor(q*(on?3:4)/4);
   check(R<C&&C<=q,'單料套利');minGap=Math.min(minGap,C-R);craftChecked++;zeroUnsafe+=+(R>=down);
   for(let j=0;j<5;j++){const cost=Math.ceil(q*lock[j]*(on?.75:1));check(cost>=1,'洗煉零成本');washChecked++}
   if(q<=8&&on)qset.push([q,R,C,C-R,down])
 }
 const ratio=tiers.map((r,i)=>r/(i+1));
 const t = [[3,1],[7,1],[11,1]];
 for(const [step] of t)for(let a=0;a<40;a++)check(new Set(Array.from({length:40},(_,k)=>(a+k*step)%40)).size===40,'故事巡迴');
 return {materials:r,recipes:[12,4,12],dCount,craftChecked,washChecked,minGap,zeroUnsafe,qset,ratio,
 dataCounts:[data.cs.length,data.rs.length],storyRoutes:120,stages:4800};
}
function integration(M,{H=4,B=10}={}){
 const ids=M.skills.map(s=>s.id), find=id=>ids.indexOf(id);
 const forMat=[['05N','12N','02N'],['10N','11N','06N'],['08N','33N','39N'],['03N','13N'],['31N']].map(a=>a.map(find));
 const focus=[['武器優先',['05N','12N','02N','20N']],['洗煉優先',['03N','13N','21N']],['金錢與折扣',['31N','31A']],['戰鬥優先再武器',['01A','09A','16A','25A','05N','12N','02N','20N']]];
 function run(h,interval,g,seed,bonus,origin){
   const width=1200, roll=rng(seed);
   const flags=[];
   for(let n=0;n<width;n++) flags.push([roll(),roll(),roll(),roll(),roll()]);
   let t=0;
   const boost=bonus ? (x)=>{let k=Math.floor(t++/10);return x===3&&flags[k].some(f=>f<.05)?3/5:0} : undefined;
   const a=M.trajectory(H,g,B,seed,220,'alternate',{boost,continue: true});
   const v=Array(6).fill(0); let recipes=0, washes=0; const first=[]; const end=Math.round(90*24); let last=0;
   const rank=i=>[0,1,2,4,8][i||0];
   for(let hr=interval;hr<=end;hr+=interval){
     // Benchmark login instants with no modeled online time. Split any credited interval across rank changes.
     for(let j=Math.max(last,hr-12);j<hr;j++){
       const s=a.history[Math.min(a.history.length-1,Math.floor(j/h)-1)];
       for(let k=0;k<3;k++)v[k]+=rank(s?.ranks[forMat[0][k]]);
       for(let k=0;k<2;k++)v[k+3]+=rank(s?.ranks[forMat[3][k]]);
       v[5]+=rank(s?.ranks[forMat[4][0]])+.05;
     }
     last=hr;
     const s=a.history[Math.min(a.history.length-1,Math.floor(hr/h)-1)]??{ranks:[],active:[]};
     const tr=s.ranks[find('20N')], tw=s.ranks[find('21N')];
     if(tr){
       const q=4*tr,c=forMat[0].map(j=>Math.ceil(q*(s.active[M.skills[j].c]?.75:1)));
       let n=Math.min(...c.map((y,k)=>Math.floor(v[k]/y)));
       if(n&&!first[0])first[0]=hr;
       recipes+=n;c.forEach((y,k)=>v[k]-=n*y);
     }
     if(tw){
       const c=forMat[3].map(j=>Math.ceil(4*(s.active[M.skills[j].c]?.75:1)));
       let n=Math.min(...c.map((y,k)=>Math.floor(v[k+3]/y)));
       if(n&&!first[1])first[1]=hr;
       washes+=n;c.forEach((y,k)=>v[k+3]-=n*y);
     }
     if(!first[2]&&v[5]+1e-8>=Math.ceil(16*(s.active[30]?.75:1)))first[2]=hr;
     if(!first[3]&&v[5]+1e-8>=Math.ceil(160*(s.active[30]?.75:1)))first[3]=hr;
   }
   return {week:a.finished,first:Array.from({length:4},(_,i)=>first[i]??null),recipes,washes,money:v[5],artifact:origin===2?a.aTicks[30]:null};
 }
 const rows=[];
 for(const h of [12,24,48])for(const interval of [12,24])for(const [i,[name,skills]] of focus.entries()){
    const g={skills:skills.map(find),rank:4,arts:i===2?[30]:[]};let base=run(h,interval,g,seeds[0],false,i);
    const runs=seeds.flatMap(s=>Array.from({length:16},(_,j)=>run(h,interval,g,s+10007*j,true,i)));
    rows.push({h,interval,name,base,bonus:{gainCraft:stat(runs.map(x=>x.recipes-base.recipes)),gainWash:stat(runs.map(x=>x.washes-base.washes)),gainMoney:stat(runs.map(x=>x.money-base.money)),faster:stat(runs.map(x=>base.week-x.week)),first:base.first.map((v,i)=>v===null?null:stat(runs.map(x=>x.first[i]===null?0:v-x.first[i])))}})
 }
 return rows;
}

function greatSuccess(){const seeds=[4051,8923,20261220,377901],N=3000,W=104,H=30,days=[3,5,7],ps=[0,.03,.05,.10],mul=[1.5,2,3],q=[1,2,4,8];function rng(seed){let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}const avg=x=>x.reduce((a,b)=>a+b,0)/x.length,pct=(x,p)=>x[Math.floor((x.length-1)*p)],fmt=x=>+x.toFixed(6),sd=x=>{const m=avg(x);return Math.sqrt(avg(x.map(v=>(v-m)**2)))},summarize=x=>{x.sort((a,b)=>a-b);return [avg(x),pct(x,.1),pct(x,.5),pct(x,.9)].map(fmt)};const results=[];for(const d of days)for(const p of ps)for(const m of(p?mul:[1]))for(const scope of(p?['main','all']:['all']))for(const cap of(p?[false,true]:[false])){const stats=[[],[],[]],gap=[],matches=[],metrics=Array.from({length:8},()=>[]),weeklyBySeed=[];const a=m-1,b=1-(1-p)**d,k=scope==='main'?0.6:1,EX=cap?b:d*p,VX=cap?b*(1-b):d*p*(1-p),baseStudy=[Math.ceil(H/(3*d)),Math.ceil(4*H/d),Math.ceil(8*H/(3*d))];for(const seed of seeds){let sum=0;const random=rng(seed);for(let i=0;i<N;i++){let x=0,noSuccess=0,streak=0,longest=0,P=0,S=0,rt=[0,0,0,0],pt=0,at=0,gt=0,earn=0,mr=0,ar=0,sh=0;for(let w=1;w<=W;w++){let u=0;if(p)for(let j=0;j<d;j++)u+=random()<p;if(cap)u=Math.min(u,1);x+=u;if(u===0){noSuccess++;streak++;longest=Math.max(streak,longest)}else streak=0;if(w===4||w===26||w===104)stats[w===4?0:w===26?1:2].push(k*a*x/(w*d));if(w<=52){let old=mr;const rank=(t)=>q.reduce((v,y)=>v+(t>=H*y),0);if(w%2===1){let n=(w+1)>>1;if(n<=4)pt++;else if(n<=8)at++;else if(n<=12)sh++;}else{P+=3*(d+a*u);S+=d+(scope==='all'?a*u:0);gt++;if(!rt[0]&&P>=H)rt[0]=gt;if(!rt[1]&&Math.min(P,S)>=4*H)rt[1]=gt;if(!rt[2]&&P>=8*H)rt[2]=gt;}mr=Math.min(pt,rank(P));ar=Math.min(at,rank(Math.min(P,S)));if(mr>old)rt[3]=w;if(!rt[4]&&mr>=1)rt[4]=w;if(!rt[5]&&mr===4)rt[5]=w;if(!rt[6]&&mr>=3&&ar>=3&&sh===4)rt[6]=w;earn+=mr?q[mr-1]:0;}}gap.push(longest);matches.push(noSuccess);metrics.forEach((v,j)=>v.push(j===7?earn:(rt[j]||53)));sum+=x;}weeklyBySeed.push(sum/(W*N));}results.push({d,p,m,scope,cap,mean:fmt(k*a*EX/d),sd:[4,26,104].map(w=>fmt(k*a*Math.sqrt(VX/w)/d)),max:fmt(k*a*(cap?1/d:1)),weekly:fmt(b),noSuccess10:fmt((1-b)**10),noSuccess26:fmt((1-b)**26),observed:stats.map(s=>[...summarize(s),fmt(sd(s))]),longestDryStreak:summarize(gap),weeksTriggered:fmt(104-avg(matches)),baseStudy,metrics:metrics.map(summarize),weeklyBySeed:weeklyBySeed.map(fmt)});}if(results.length!==111)throw Error('factor cardinality');for(let r of results){const ex=r.cap?r.weekly:r.d*r.p;if(r.p&&r.weeklyBySeed.some(z=>Math.abs(z-ex)>.012))throw Error('MC count deviation');}return {seeds,N,W,H,results};}


function gearStudy(){
 const seeds=[211,981,6301,44107],bases=[1,1.5,2,2.5],R=100000;
 function rand(seed){return ()=>{let x=seed=(seed+0x6d2b79f5)|0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return ((x^x>>>14)>>>0)/4294967296}}
 function roll(r){for(;;){const z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());if(Math.abs(z)<=3)return 1+z/12}}
 const phi=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
 function integrate(f,a,b,n=600){let s=f(a)+f(b),h=(b-a)/n;for(let j=1;j<n;j++)s+=(j%2?4:2)*f(a+j*h);return s*h/3}
 const norm=integrate(phi,-3,3);
 const cdf=z=>z<=-3?0:z>=3?1:integrate(phi,-3,z)/norm;
 const quantile=p=>{let a=-3,b=3;for(let i=0;i<35;i++){let m=(a+b)/2;if(cdf(m)<p)a=m;else b=m}return 1+(a+b)/24};
 const probs=[.01,.05,.10,.5,.9,.95,.99], lines=probs.map(quantile),pairs=[], items=[];
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
  const a=bases[i],b=bases[j];let hits=0;
  for(let s of seeds){const r=rand(s);for(let h=0;h<R;h++)hits+=+(a*roll(r)>b*roll(r))}
  pairs.push({from:i+1,to:j+1,overlap:Math.max(0,1.25*a-.75*b),hits,N:R*4,p:hits/(R*4),exact:integrate(z=>phi(z)*cdf(12*(a*(1+z/12)/b-1)),-3,3)/norm});
 }
 for(let k=2;k<=5;k++){
  const values=[], bins=[0,.01,.05].map(step=>({step,inclusive:0,strict:0,max:0,all:0}));let any99=0,all90=0;
  for(let s of seeds){let r=rand(s);for(let i=0;i<R/2;i++){let a=Array.from({length:k},()=>roll(r));values.push(avg(a));any99+=+a.some(x=>x>=lines[6]);all90+=+a.every(x=>x>=lines[4]);
    for(let b of bins){let f=x=>b.step?Math.round(x/b.step)*b.step:x,t=f(lines[4]),z=a.map(f);b.inclusive+=+(z[0]>=t);b.strict+=+(z[0]>t);b.max+=+(z[0]>=f(1.25));b.all+=+z.every(x=>x>=t);}
  }}
  let N=values.length;for(const b of bins)for(const k of ['inclusive','strict','max','all'])b[k]/=N;
  items.push({k,N,quantiles:[.05,.5,.9,.95,.99].map(p=>q(values,p)),any99:any99/N,all90:all90/N,exact:[1-.99**k,.1**k,.05**k,.01**k],bins})
 }
 const choose=(n,k)=>k<0||n<k?0:Array.from({length:k},(_,i)=>(n-i)/(i+1)).reduce((a,b)=>a*b,1);
 const bin=(n,j,p)=>choose(n,j)*p**j*(1-p)**(n-j);
 const cp=(k,pool,req)=>req>k-1?0:choose(pool-req,k-1-req)/choose(pool,k-1);
 const strategy=[], goals=[[.01,1],[.2,3],[.1,5]];
 for(const [prob,G] of goals)for(const budget of [32,128,512])for(const alt of [1,2])for(const cut of [false,true])for(const rec of [false,true])for(const req of [0,2]){
  const N=2400, cost=cut?12:16, refund=rec?6:0, fee=(l)=>Math.ceil((cut?3:4)*(1+l*(l+1)/4)), type=cp(5,6,req);
  const n=budget<cost?0:1+Math.floor((budget-cost)/(cost-refund)), tails=Array.from({length:6},(_,j)=>bin(5,j,prob));
  for(let policy of ['craft','wash0','wash1','washStep','hybrid']){
    const locks=u=>policy==='wash0'?0:policy==='wash1'?Math.min(1,u):Math.min(4,u);
    const memo=new Map();
    const dp=(u,b)=>{
      if(u>=G)return 1;
      const k=locks(u),f=fee(k),id=u+','+b;
      if(b<f)return 0;if(memo.has(id))return memo.get(id);
      let acc=0, val=0;for(let j=0;j<=5-k;j++){let pre=acc;acc+=bin(5-k,j,prob);val+=(acc**alt-pre**alt)*dp(Math.max(u,j+k),b-f)}
      memo.set(id,val);return val;
    };
    const failType=(1-type)**alt;
    let F=0,x=0,hybrid=0; for(let j=0;j<=5;j++){let pre=F;F+=tails[j];x+=tails[j]*dp(j,budget);hybrid+=((1-type+type*F)**alt-(1-type+type*pre)**alt)*dp(j,budget)}
    const analytic=policy==='craft'?1-(1-type*tails.slice(G).reduce((a,b)=>a+b,0))**(n*alt):policy==='hybrid'?(failType===1?0:hybrid*(1-failType**n)/(1-failType)):x;
    let hits=0,cTotal=0,wTotal=0;const randBin=(r,k)=>Array.from({length:k},()=>r()<prob?1:0).reduce((a,b)=>a+b,0);
    for(let s of seeds){const r=rand(s);for(let k=0;k<N/4;k++){
      let u=-1;
      if(policy==='craft'||policy==='hybrid') {
        for(let j=0;j<n;j++){
          cTotal++;let m=-1;for(let z=0;z<alt;z++)if(r()<type)m=Math.max(m,randBin(r,5));
          if(m>=G||(policy==='hybrid'&&m>=0)){u=m;break}
        }
        if(u<0)continue;
      }else u=randBin(r,5);
      let b=budget;
      while(u<G&&policy!=='craft'&&b>=fee(locks(u))){
        const l=locks(u);b-=fee(l);wTotal++;
        for(let j=0;j<alt;j++)u=Math.max(u,l+randBin(r,5-l));
      }
      hits+=+(u>=G);
    }}
    if(Math.abs(hits/N-analytic)>6*Math.sqrt(Math.max(.0001,analytic*(1-analytic))/N)+.003)throw Error("策略解析與抽樣不一");
    strategy.push({prob,G,budget,alt,cut,rec,req,policy,analytic,mc:hits/N,N,meanCraft:cTotal/N,meanWash:wTotal/N})
  }
 }
 return {seeds,bases,lines,pairs,items,strategy,typeProbability:[2,3,4,5].map(k=>cp(k,6,2))};
}


function runEconomy({days=365,seeds=Array.from({length:64},(_,i)=>i+1),P=16}={}){
 const R=[1,2,4,8],L=[1,1.5,2.5,4,6],price=[10,20,40,80,160,320],kinds=['daily1','daily2','daily3','longOnline','weekend','irregular','return'];
 function sessions(kind,seed){const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32),a=[];for(let d=0;d<days;d++){let h=kind==='daily1'?[[8,.5]]:kind==='daily2'?[[8,.5],[20,.5]]:kind==='daily3'?[[8,.5],[13,.5],[20,.5]]:kind==='longOnline'?[[8,16]]:kind==='weekend'?(d%7>=5?[[10,2]]:[]):kind==='return'?(d>=30&&d<60?[]:[[8,.5]]):r()<.25?[]:r()<.45?[[7,.5],[19,.5]]:[[7+Math.floor(r()*13),.5]];for(const [t,b] of h)a.push([d*24+t,d*24+t+b]);}return a;}
 function ledger(a,cap,ramp=[]){let x=0,on=0,off=0,w=0;function earn(l,h){if(h<=l)return;const cuts=[l,...ramp.map(z=>z[0]).filter(t=>l<t&&t<h),h];for(let i=1;i<cuts.length;i++)w+=(cuts[i]-cuts[i-1])*(ramp.filter(z=>z[0]<=cuts[i-1]).at(-1)?.[1]??0);}for(const [s,e] of a){const l=Math.max(x,s-cap);off+=s-l;on+=e-s;earn(l,s);earn(s,e);x=e;}return {on,off,total:on+off,unsettled:Math.min(cap,24*days-x),weighted:w};}
 function stats(a){let z=[...a].sort((a,b)=>a-b),n=z.length;return {mean:z.reduce((a,b)=>a+b,0)/n,p05:z[Math.floor(.05*(n-1))],median:z[Math.floor(.5*(n-1))],p95:z[Math.floor(.95*(n-1))]};}
 const schedule={},throughput={},time={},ramps={},housing={};for(const [n,v] of Object.entries({30:[10,7,5,4,3,1],40:[12,10,7,5,4,2],50:[14,12,9,7,5,3],60:[16,14,11,9,6,4],flat30:[5,5,5,5,5,5]})){const house=v.reduce((a,b,i)=>a+b*price[i],0);housing[n]={counts:v,house,combined:house+200,discounted:.75*(house+200)};}
 function actions(a,c,b=0){return Math.min(...a.map(v=>v<c?0:1+Math.floor((v-c)/(c-b))));}
 for(const k of kinds){schedule[k]={};for(const cap of [6,12,18,24]){const z=(k==='irregular'?seeds:[seeds[0]]).map(s=>ledger(sessions(k,s),cap));schedule[k][cap]={...stats(z.map(x=>x.total)),online:stats(z.map(x=>x.on)).mean,offline:stats(z.map(x=>x.off)).mean,unsettled:stats(z.map(x=>x.unsettled)).mean};}const h=schedule[k][12].mean;throughput[k]=R.map((r,i)=>{const a=[h*r,h*r,h*r],q=4*(i+1),d=Math.ceil(.75*q),b=Math.floor(.4*q);return {material:h*r,craftKeep:actions(a,q),craftKeepLagOne:actions([h*r,h*R[Math.max(0,i-1)],h*r],q),craftKeepDiscount:actions(a,d),craftRecycle:actions(a,q,b),craftRecycleDiscount:actions(a,d,b),wash:L.slice(0,i+2).map(m=>Math.floor(h*r/Math.ceil(4*m))),washBothDiscount:L.slice(0,i+2).map(m=>Math.floor(h*r/Math.ceil(3*m)))};});time[k]={};for(const base of [0,.05])for(const [i,r] of R.entries())for(const off of [false,true])time[k][`${i+1}/${base}/${off}`]=[1,5,10,320,200,housing[30].combined].map(q=>q*P*(off?.75:1)/(h/days*(base+r)));}
 for(const delay of [0,7,30])for(const k of ['daily1','daily2','weekend'])ramps[`${k}/${delay}`]=ledger(sessions(k,1),12,[[10*24,1],[20*24,2],[40*24,4],[(70+delay)*24,8]]).weighted;
 return {params:{days,seeds,P},schedule,throughput,time,ramps,housing};
}

function calculate(plan, spec, abilities){
 const checked=validate(spec,abilities,plan);
 const data={axes:checked.axes,cs:checked.cs,rs:checked.rs};
 const fixed=audit(plan,abilities,data);
 const model=studyModel(data),{trajectory,...study}=model;
 const integrated=integration(model),dailyBonus=greatSuccess(),gear=gearStudy(),economy=runEconomy();
 const maxGap=(what,k)=>Math.max(...dailyBonus.results.flatMap(r=>r.observed.map((x,i)=>Math.abs(x[k]-(Array.isArray(r[what])?r[what][i]:r[what])))));
 const validation={maxMeanGap:maxGap('mean',0),maxSDGap:maxGap('sd',4),gearMCTrials:gear.strategy.reduce((a,x)=>a+x.N,0),studyRows:study.report.length,bonusPaths:dailyBonus.results.length*dailyBonus.seeds.length*dailyBonus.N,integratedPairs:integrated.length*64};
 if(validation.maxMeanGap>=.003||validation.maxSDGap>=.002||validation.studyRows!==108||validation.gearMCTrials!==1728000||validation.bonusPaths!==1332000||validation.integratedPairs!==1536)throw Error('研究結果驗證不符');
 const structural={rows:[checked.cs.length,checked.rs.length],fullyHome:checked.stats.local.reduce((a,b)=>a+b,0),pairCount:checked.stats.pairs.length,exactDuplicates:checked.stats.pairs.filter(p=>p.dup).length,exclusions:checked.exclusions};
 return {sourceRef,validation,structural,audit:fixed,study,dailyBonus,gear,economy,integrated};
}
const dir=process.argv[2]??'.';
const [plan,spec,abilities]=['遊戲玩法構想.md','研習數值系統研究.md','學院能力規模研究.md'].map(p=>readFileSync(resolve(dir,p),'utf8'));
process.stdout.write(JSON.stringify(calculate(plan,spec,abilities))+'\n');
