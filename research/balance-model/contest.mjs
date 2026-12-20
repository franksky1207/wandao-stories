import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {resolve} from "node:path";
const axes="推理 感知 操控 構造 轉化 生命 精神 時序 協調 策略".split(" "), horizons=[100,200,300,400,500,1000,2000,5000,10000];
const definitions=[[[0,1]],[[1,1]],[[2,1]],[[5,1]],[[6,1]],[[7,1]],[[3,.6],[4,.4]],[[8,.6],[9,.4]],[[1,.55],[7,.45]],[[2,.6],[5,.4]],[[0,.4],[3,.35],[9,.25]],[[4,.4],[5,.35],[8,.25]],[[6,.4],[7,.3],[9,.3]]];
function rng(s){return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/2**32;}}
const choices=["故事優先","均衡養成","研習優先","單項專精","多項專精","純研習極限","故事後研習","全IV後研習","中途改向","持續研究但暫不參賽","停研後回歸"];
const seeds=Array.from({length:16},(_,i)=>270104+7919*i+1337);
const colleges=md=>md.split("\n").map(x=>x.split("|").slice(1,-1).map(y=>y.trim())).filter(x=>/^\d{2}$/.test(x[0])&&axes.includes(x[2])).slice(0,40).map(([id,name,m,s])=>axes.map(x=>x===m?3:s.split("、").includes(x)?1:0));
const mix=(i,c=3)=>definitions[i].reduce((x,[j,w])=>x+w*c[j],0);
function player(cols,kind,seed,method){
 const r=rng(seed),scores=[],vs=axes.map(()=>0);let sessions=0,story=0, allIV=null;const reached=[null,null,null,null];
 for(let week=1;week<=10000;week++){
  const pref=[.18,.5,.78,.83,.77,1,1,1,.68,.55,.62][kind], single=kind===3?0:kind===8?(week<=500?0:7):null;
  const study=kind===10&&week>=301&&week<=1300?false:kind===6&&story<4800?false:kind===7&&story<4800?week%2===0:story===4800?true:r()<pref;
  if(study){
    sessions++; const e=kind===5?vs.indexOf(Math.min(...vs)):null;
    const goals=kind===4?[0,6,10]:single!==null?[single]:null;
    function get(c){if(kind===7&&allIV===null)return c.reduce((a,x,j)=>a+x*Math.max(0,1080-vs[j]),0);
      if(e!==null)return c[e]*100+c.reduce((a,x,j)=>a+x/(1+vs[j]),0);
      if(goals)return goals.reduce((s,j)=>s+mix(j,c),0)+.001*c.reduce((a,x,j)=>a+x/(1+vs[j]),0);
      return c.reduce((a,x,j)=>a+x/(20+vs[j]),0);
    }
    let v=cols[0],max=-1;for(const c of cols){const s=get(c);if(s>max){max=s;v=c;}}
    let d=6;for(let k=0;k<6;k++)d+=+(r()<.1);
    for(let i=0;i<10;i++)vs[i]+=d*v[i];
  }else if(story<4800)story+=30;
  for(const [k,T] of [40,120,360,1080].entries())if(reached[k]===null&&vs.every(x=>x>=T))reached[k]=week;
  if(allIV===null&&story===4800&&reached[3]!==null)allIV=week;
  const c=(week-1)%13,weights=definitions[c],raw=mix(c,vs),min=Math.min(...weights.map(([j])=>vs[j]));
  const P=method==="balance"?.8*raw+.2*min:method==="geometric"?(weights.reduce((p,[j,w])=>p*Math.exp(w*Math.log(vs[j]+1)),1)-1):raw;
  const joins=kind===9?week>1500:kind===10?week<301||week>1300:r()<[.67,.85,.88,1,.95,1,.64,.9,.85,1,1][kind];
  scores.push({P,joins:joins&&(kind===3?c===0:kind===4?[0,6,10].includes(c):true),sessions,story,allIV,vs:horizons.includes(week)?[...vs]:undefined});
 }
 scores.milestones=reached;return scores;
}
const variants=[
["baseline",60,.82,34,.35,.13,.08,"random","weighted",0],
["g18",60,.82,18,.35,.13,.08,"random","weighted",0],
["g50",60,.82,50,.35,.13,.08,"random","weighted",0],
["r15",60,.82,34,.15,.13,.08,"random","weighted",0],
["r60",60,.82,34,.60,.13,.08,"random","weighted",0],
["r0",60,.82,34,0,.13,.08,"random","weighted",0],
["g0",60,.82,0,.35,.13,.08,"random","weighted",0],
["B40",40,.82,34,.35,.13,.08,"random","weighted",0],
["B90",90,.82,34,.35,.13,.08,"random","weighted",0],
["qual70",60,.70,34,.35,.13,.08,"random","weighted",0],
["qual95",60,.95,34,.35,.13,.08,"random","weighted",0],
["spread6",60,.82,34,.35,.06,.08,"random","weighted",0],
["spread20",60,.82,34,.35,.20,.08,"random","weighted",0],
["noise0",60,.82,34,.35,.13,0,"random","weighted",0],
["noise14",60,.82,34,.35,.13,.14,"random","weighted",0],
["seeded",60,.82,34,.35,.13,.08,"seeded","weighted",0],
["balanceScore",60,.82,34,.35,.13,.08,"random","balance",0],
["geoScore",60,.82,34,.35,.13,.08,"random","geometric",0],
["fixedAudition",60,.82,34,.35,.13,.08,"random","weighted",1],
...[18,34,50].flatMap(g=>[.15,.35,.60].filter(r=>g!==34&&r!==.35).map(r=>["g"+g+"r"+r,60,.82,g,r,.13,.08,"random","weighted",0]))
];
function tournament(list,v,seed,policy="normal",trace=false){
 const [name,B0,q,g,r,spread,noise,draw,method,gate]=v, rand=rng(seed^912171), B=definitions.map(()=>B0), names=Array.from({length:600},(_,i)=>("NPC-"+String(i+1).padStart(3,"0")));
 const count=()=>({held:0,entries:0,qualified:0,finish:[0,0,0,0,0],played:[0,0,0],won:[0,0,0],gap:0,span:0,growth:{linear:0,catchup:0}});
 let s=count(), first=Array(5).fill(null), last=Array(13).fill(null), streak=Array(13).fill(0), max=0, gaps=[], dry=Array(13).fill(0), longest=0, history=[], check=[], windows=[];
 const snapshot=(w)=>({week:w,...JSON.parse(JSON.stringify(s)),first:[...first],maxStreak:max,longestDryEditions:longest,repeatWeeks:[...gaps],B:[...B],payload:list[w-1]});
 for(let w=1;w<=list.length;w++){
  const c=(w-1)%13, base=B[c], {P,joins}=list[w-1], tri=()=>rand()+rand()-1;
  const pool=Array.from({length:7},(_,i)=>({i:i+1,score:base*(1+spread*tri()),id:null}));
  if(draw==="seeded")for(let j=7;j>0;j--)rand();
  const range=Math.max(...pool.map(x=>x.score))-Math.min(...pool.map(x=>x.score)), threshold=q*(gate?B0:base);
  const attend=joins&&!(policy==="avoid"&&w<=1500), in8=attend&&P>=threshold;
  let finalists=[{i:0,score:P},...pool];
  if(draw==="seeded"){const a=finalists.sort((a,b)=>b.score-a.score);finalists=[0,7,3,4,1,6,2,5].map(j=>a[j]);}
  else for(let j=7;j>0;j--){let k=Math.floor(rand()*(j+1));[finalists[j],finalists[k]]=[finalists[k],finalists[j]];}
  let place=attend?(in8?1:0):-1, match=[];
  for(let k=0;k<3;k++){
   const next=[];
   for(let j=0;j<finalists.length;j+=2){const a=finalists[j],b=finalists[j+1],as=a.score*(1+noise*tri()),bs=b.score*(1+noise*tri());let win=as>bs?a:b;
    if(in8&&(a.i===0||b.i===0)&&place===k+1){s.played[k]++;if(policy==="throw"&&w<=1500)win=a.i===0?b:a;
      if(win.i===0){s.won[k]++;place++;}if(trace)match.push([a.i,b.i,as,bs,win.i]);}
    next.push(win);
   } finalists=next;
  }
  if(attend){s.entries++;s.gap+=P-base;s.span+=range;s.finish[place]++;if(in8)s.qualified++;for(let k=0;k<=place;k++)if(first[k]===null)first[k]=w;}
  if(place===4){streak[c]++;max=Math.max(max,streak[c]);if(last[c]!==null)gaps.push(w-last[c]);last[c]=w;dry[c]=0;}
  else {streak[c]=0;dry[c]++;longest=Math.max(longest,dry[c]);}
  const add=place===4?r*Math.max(P-base,0):0; B[c]=base+g+add;if(!Number.isFinite(B[c])||B[c]<base||place< -1||place>4)throw Error("entry/finite/growth");s.held++;s.growth.linear+=g;s.growth.catchup+=add;
  if(trace){
   const nr=rng(seed^(w*15511)),taken=new Set();for(const x of pool){let j;do{j=Math.floor(nr()*names.length);}while(taken.has(j));taken.add(j);x.id=names[j];}
   history.push([w,c+1,attend,P,base,threshold,place,pool.map(x=>[x.id,x.score]),match,B[c],dry[c]]);
  }
  if(horizons.includes(w))check.push(snapshot(w));
 }
 return {name,policy,check,history};
}
function quant(vals){const x=vals.filter(Number.isFinite).sort((a,b)=>a-b); return [x.length,...[.1,.5,.9].map(p=>Math.ceil(p*vals.length)>x.length?null:x[Math.max(0,Math.ceil(p*vals.length)-1)]??null)];}
function summarize(tr){return horizons.map((week,i)=>{const a=tr.map(t=>t.check[i]),sum=fn=>a.reduce((s,z)=>s+fn(z),0), entries=sum(z=>z.entries),held=sum(z=>z.held),den=(x,n)=>n?x/n:null,
 first=Array.from({length:5},(_,j)=>quant(a.map(z=>z.first[j]))),repeats=a.flatMap(z=>z.repeatWeeks);return {week,entries,held,qual:den(sum(z=>z.qualified),entries),place:[0,1,2,3,4].map(j=>den(sum(z=>z.finish[j]),entries)),match:[0,1,2].map(j=>den(sum(z=>z.won[j]),sum(z=>z.played[j]))),champ:quant(a.map(z=>z.finish[4])),first,streak:quant(a.map(z=>z.maxStreak)),dry:quant(a.map(z=>z.longestDryEditions)),repeat:quant(repeats),Bmean:sum(z=>z.B.reduce((x,y)=>x+y,0)/13)/a.length,gap:den(sum(z=>z.gap),entries),span:den(sum(z=>z.span),entries),allIV:quant(a.map(z=>z.payload.allIV)),study:quant(a.map(z=>z.payload.sessions)),story:quant(a.map(z=>z.payload.story))};});}
function run(md){
 const cols=colleges(md);if(cols.length!==40)throw Error("sealed college rows");const data={}, tails={}, histories={};
 for(const method of ["weighted","balance","geometric"])for(let j=0;j<choices.length;j++){
  const players=seeds.map(s=>player(cols,j,s,method));
  for(const v of variants.filter(v=>v[8]===method)){const a=players.map((p,s)=>tournament(p,v,seeds[s]));(data[v[0]]??={})[choices[j]]=summarize(a);}
  if(method==="weighted"&&[1,3,8,9,10].includes(j)){
    histories[choices[j]]=tournament(players[0],variants[0],seeds[0],"normal",true).history;
    if(j===1){for(const p of ["normal","avoid","throw"])tails[p]=summarize(players.map((x,i)=>tournament(x,variants[0],seeds[i],p)));}
  }
 }
 return {input:{axes,definitions,horizons,choices,seeds,variants},data,tails,histories};
}

function writeEvidence(z,dx,dir){
 const rounded=(k,v)=>typeof v==="number"&&!Number.isInteger(v)?+v.toFixed(6):v;
 const put=(filename,value)=>writeFileSync(resolve(dir,filename),JSON.stringify(value,rounded)+"\n");
 const sem=["week","entries","held","qual","place","match","champ","first","streak","dry","repeat","Bmean","gap","span","allIV","study","story"];
 const table=Object.fromEntries(Object.entries(z.data).map(([k,p])=>[k,Object.fromEntries(Object.entries(p).map(([c,rows])=>[c,rows.map(x=>sem.map(f=>x[f]))]))]));
 put("contest-results.json",{...z.input,fields:sem,table,policyTails:z.tails});
 const histories={},examples={};
 for(const [label,H] of Object.entries(z.histories)){
  for(let i=0;i<H.length;i++){const h=H[i], [w,j,on,P,B,q,phase,opponents,play,next]=h,
    expected=B+34+(phase===4?.35*Math.max(P-B,0):0);
   if(w!==i+1||j!==(i%13)+1||(!on&&phase!==-1)||phase<0&&play.length||phase===4&&play.length!==3||Math.abs(expected-next)>1e-8||i>=13&&Math.abs(H[i-13][9]-B)>1e-8||new Set(opponents.map(x=>x[0])).size!==7)throw Error("career replay audit "+label+" "+w);
  }
  histories[label]={outcomes:H.map(x=>x[6]+1).join(""),checkpoint:[]};
  const fc=H.find(x=>x[6]===4);
  const weekSet=new Set([1,100,200,300,400,500,1000,2000,5000,10000,...(fc?[fc[0],fc[0]+13]:[])]);
  const focus=H.map((x,i)=>weekSet.has(i+1)?x:null).filter(Boolean);examples[label]=focus;
  histories[label].checkpoint=H.map(x=>x[0]%13===0?[x[0],x[3],x[4],x[9]]:null).filter(Boolean);
 }
 put("contest-careers.json",{scenario:"baseline (g34)",seed:z.input.seeds[0],outcomesLegend:"0未報名1海選落選2八強止3四強止4亞軍5冠軍，每個字元為一週；樣本研究用",checkpointFields:["week","P","B","Bnext"],histories,
 exampleFields:["week","contest","attended","P","B","qualification","stage","NPC[id,strength]","match[A,B,scoreA,scoreB,winner]","B_next","dryEditions"],examples});
 put("contest-diagnostics.json",dx);
}
function trainingMilestones(cols){
 return Object.fromEntries(choices.map((x,i)=>{const r=seeds.map(s=>player(cols,i,s,"weighted").milestones);return [x,[0,1,2,3].map(k=>quant(r.map(y=>y[k])))];}));
}

function compareStrategies(cols){
 const out={};
 for(const v of variants.filter(v=>['baseline','g18','g18r0.6'].includes(v[0]))){
 out[v[0]]={};for(const [j,policies,threshold] of [[1,['normal','avoid','throw'],1500],[9,['normal'],1500],[10,['normal'],1300]]){
 const k=choices[j];out[v[0]][k]={};
 for(const policy of policies){
  const a=seeds.map(s=>{const p=player(cols,j,s,'weighted'),h=tournament(p,v,s,policy,true).history;const won=h.filter(x=>x[6]===4).map(x=>x[0]),after=won.filter(w=>w>threshold);return {
   pre:won.length-after.length,total:won.length,post500:after.filter(w=>w<=threshold+500).length,postFirst:after.length?after[0]-threshold:null,
   drought:Math.max(...[0,...won,10001].slice(1).map((x,i)=>x-([0,...won][i])-1))
  };});
  const d=x=>quant(a.map(z=>z[x]));out[v[0]][k][policy]={threshold,pre:d('pre'),total:d('total'),post500:d('post500'),postFirst:d('postFirst'),drought:d('drought')};
 }
 }
 }
 return out;
}

const [md="研習數值系統研究.md",dir="/tmp/wandao-contests",detail]=process.argv.slice(2);
const source=readFileSync(md,"utf8"), cols=colleges(source);
const z=run(source), dx=compareStrategies(cols);dx.trainingMilestones=trainingMilestones(cols);
mkdirSync(dir,{recursive:true}); writeEvidence(z,dx,dir);
if(detail==="--detail")writeFileSync(resolve(dir,"contest-careers-detail.json"),JSON.stringify(z.histories)+"\n");
console.log("23 settings × 11 strategies × 16 seeds × 10000 weeks; 5 full audit careers passed");
