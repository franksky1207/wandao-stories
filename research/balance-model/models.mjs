
const check=(x,m)=>{if(!x)throw Error(m)};
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pct=(a,p)=>a.length?a.slice().sort((a,b)=>a-b)[Math.floor(p*(a.length-1))]:null;
function stats(a){return {n:a.length,mean:mean(a),p10:pct(a,.1),p50:pct(a,.5),p90:pct(a,.9)}}
function random(seed){let x=seed>>>0||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2**32}}
const baseRef="a8d9ace4a62e58e83a2f7aabba92fb168a9d1dd6";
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
const affixes=[
 ["W","傷害","dmg",.05,.80,"全域技能原傷，和相容增傷同一層加算","主副"],
 ["W","類型傷害","typ",.075,.55,"類型符合時；技能命中來源只分一類","副"],
 ["W","暴擊率","crit",.025,.75,"原生可暴擊傷害；機率絕不超過100%","主副"],
 ["W","暴擊傷害","critd",.07,2.5,"基砍的150%加此數值，欄位上限250%總倍率","主副"],
 ["W","一般敵人傷害","mob",.075,.55,"只對非首領，和首領增傷互斥","副"],
 ["W","魔王傷害","boss",.09,.55,"只對首領，和一般增傷互斥","副"],
 ["A","基礎生命上限","hp",100,null,"加在平值層，副基準只是倍數參照，不進副池","主"],
 ["A","額外生命加成","hpp",.06,.50,"平值層後加成","副"],
 ["A","自然生命恢復","regen",.0018,.025,"每秒最大生命值比例；只治療存活者","副"],
 ["A","閃避率","dodge",.025,.35,"僅對合法可閃避的敵攻擊；先判閃避再記R","副"],
 ["A","擊殺恢復","onkill",.0075,.03,"只算核准的唯一玩家原生擊倒；終端傷不得反覆計","副"],
 ["X","冷卻","cd",.055,.55,"縮既有CD，較高風險原型另驗；不生新根","主副"],
 ["X","數量","qty",.23,2,"只加既有基礎投射／召物；整數份＋同技能固定點數累加","主副"],
 ["X","範圍","area",.065,.50,"半徑／寬度線性縮放，非同時加目標上限","主副"],
 ["X","持續時間","dur",.08,.45,"既有效果，硬控仍受共同控抗","副"],
 ["X","投射速度","speed",.12,1.00,"只改實體彈速度，不因純演出增傷","副"],
 ["X","作用距離","reach",.07,.50,"只改該招合法索敵／命中距離","副"],
 ["X","持續傷害頻率","dotrate",.085,.65,"既有T間隔÷(1+x)，每跳傷不反向縮減","副"],
 ["X","召喚物攻擊速度","summonrate",.085,.65,"既有S間隔÷(1+x)，不新增行為","副"]
];
function gearTables(C){
 const detail=affixes.map(([kind,name,id,b,cap,formula,pool])=>({kind,name,id,b,cap,formula,pool,
   tiers:f.gear.map(t=>({sub:pool!=="主"?[.75*b*t,b*t,1.25*b*t]:null,main:pool!=="副"?[1.5*b*t,2*b*t,2.5*b*t]:null})),
   affected:kind==="X"?C.skills.filter(s=>s.affix.includes(({cd:"冷",qty:"數",area:"範",dur:"持",speed:"速",reach:"距",dotrate:"頻",summonrate:"召"})[id])).map(s=>s.id):["依合法命中、敵種或玩家狀態"]}));
 const rarity=[[0,.25],[.25,.50],[.50,.75],[.75,.90],[.90,.99],[.99,1]];
 const iir=[.0176487241,.6975093354,2.8671681643];
 return {detail,rarity,iir,formula:"raw 保留；同類先加，超限只壓作用。武器類型/條件同層加算；暴擊與道具合法易傷分層。"};
}
function armorGear(tier=0, mode="hybrid", quality=1, scalar=1){
 const out={}; if(!tier)return out;const set=(id,v)=>out[id]=(out[id]??0)+v;
 let w=mode==="crit"?["crit","critd","dmg","boss","typ"]:mode==="boss"?["dmg","boss","crit","critd","typ"]:["dmg","mob","typ","crit","critd"];
 let a=["hp","hpp","regen","dodge","onkill"];
 let x=mode==="tempo"?["cd","dur","dotrate","summonrate","area"]:mode==="coverage"?["area","area","qty","reach","speed"]:["qty","cd","area","reach","dur"];
 for(const slots of [w,a,x])for(let j=0;j<=tier;j++)set(slots[j],affixes.find(z=>z[2]===slots[j])[3]*f.gear[tier-1]*(j===0?2:1)*quality*scalar);
 return out;
}


const itemCaps=[1,6,0,2,0,5,3,0,0,1,4,4,0,4,5,3,6,2,5,3,18,4,18,1,1,0,4,6,5,1,1,5,5,0,1,5,4,0,6,0];
const detailWeights={
 "21A":[1,.24,.24,.24,.18,.18,.18],"22A":[1,.8,.64,.512,.26,.26,.26,.45],"22B":[.5,.5,.35,.35,.18,.18,.18,.18,.65],"23A":[1,.36,.36,.60],
 "24A":[1,.60,.48,.22,.22],"24B":[.24,.24,.24,.24,.24,.12,.12,.12,.12,.12],"25A":[1,.55,.28,.52],"25B":[1,.55,.42],
 "26A":[1,.45,.35,.32],"26B":[1,.58,.16,.16,.16,.16,.58],"27A":[1,.23,.23,.28,.28,.62],"28A":[1,.58,.50],"28B":[1,.48,.36,.58],
 "29A":[1,.60,.28,.28],"29B":[1,.42,.30,.58],"30A":[1,.45,.60],"30B":[1,.52,.28,.28],"31A":[1,1.05,.28,.48],
 "32A":[1,.55,.30,.30,.55],"32B":[1,.50,.26,.26,.55],"33A":[1,.16,.16,.16,.16,.24,.24,.42],"34A":[.60,1,.28,.28,.55],
 "34B":[1,.55,.42,.58],"35A":[.48,.22,.22,.22,.22,.42,.45],"35B":[1,.34,.54,.24,.24],"36B":[1,.16,.16,.16,.16,.32,.62],
 "37A":[1,.55,.45],"37B":[.34,.34,.34,.24,.24,.24,.60],"38A":[.72,.62,.32,.46],"38B":[1,.30,.28,.50],"39A":[1,.55,.20,.20,.58],
 "40A":[.21,.21,.21,.21,.21,.52,.36,.36,.65],"40B":[1,.55,.25,.25,.75]
};
function proposal(C,skills1,skills2,items){
 let p=[...skills1.trim().split("\n"),...skills2.trim().split("\n")].map(row=>{
  const [id,cd,range,area,duration,tick,cc,value,heal,stages,...notes]=row.split(";");
  const num=x=>x==="-"||x===""?0:Number(x);
  const y={id,cd:num(cd),range:num(range),area:num(area),duration:num(duration),tick:num(tick),cc,value,heal:num(heal),rank:stages.split(/[|/]/).map(a=>a.split(",").map(Number)),notes:notes.join("；")};
  const source=C.skills.find(s=>s.id===id);check(source&&y.cd>0&&y.rank.length===4&&y.rank.every(a=>a.length===3&&a.every(Number.isFinite)),"技能候選非法 "+id);
  return {...source,...y,numberKind:detailWeights[id]?"基傷":"原生序列係數包絡"};
 });
 const a=items.trim().split("\n").map(row=>{const [id,event,bonds,numeric,passive]=row.split(";");const item=C.items.find(s=>id===s.id);check(item&&numeric&&passive,"道具候選非法 "+id);return {...item,event,bonds,numeric,passive}});
 check(p.length===64&&new Set(p.map(x=>x.id)).size===64&&a.length===40&&new Set(a.map(x=>x.id)).size===40,"候選覆蓋");
 return {p,a};
}
const enemyTypes={
 mob:{hp:1,atk:1,speed:2.0,cd:2.6,hit:1,delay:4}, pack:{hp:.58,atk:.55,speed:2.6,cd:2.9,hit:1,delay:3},
 tank:{hp:3.1,atk:1.25,speed:1.15,cd:3.2,hit:1.2,delay:3}, striker:{hp:.78,atk:2.15,speed:2.7,cd:3.5,hit:1.1,delay:4},
 caster:{hp:1.18,atk:1.15,speed:1.75,cd:3.1,hit:3.4,delay:5}, boss:{hp:14,atk:3.8,speed:1.45,cd:2.8,hit:2.2,delay:5}
};
function arena(k,room,rate=1){
 const band=1.27**(k-1), pool=Array.from({length:room==="boss"?1:room==="pack"?16:room==="mix"?12:6},(_,i)=>{
   const id=room==="mix"?["mob","tank","pack","caster","striker","boss"][i%6]:room;
   const type=enemyTypes[id], boss=id==="boss";
   return {id:i,type:id,boss,hp:Math.round(700*band*type.hp*rate),attack:Math.round(38*1.16**(k-1)*type.atk*rate),cd:type.cd,reach:type.hit,speed:type.speed,spawn:room==="boss"?0:Math.floor(i/(room==="pack"?4:2))*type.delay};
 });
 return pool;
}
function fight(P, setup, k, room, seed=1, candidate={}){
 const randomPick=random(seed), DT=.25, q=x=>Math.max(0,Math.ceil(x/DT-1e-9)), last=480;
 const G=setup.gear??{}, stat=(id)=>Math.min(G[id]??0,affixes.find(a=>a[2]===id)?.[4]??Infinity);
 const A=candidate.attack??100,H=((candidate.hp??1000)+stat("hp"))*(1+stat("hpp")), crit=clamp((candidate.crit??.05)+stat("crit"),0,.75), mult=Math.min(2.5,1.5+stat("critd"));let HP=H;
 const E=arena(k,room,candidate.enemy??1).map(e=>({...e,max:e.hp,d:10+randomPick()*2,ang:randomPick()*6.28,spawn:q(e.spawn),due:0,slow:0,slowed:0,stun:0,hards:[],vuln:0,marks:{},alive:true}));
 const Q=Array.from({length:last+q(25)},()=>[]), roots=new Map(), ids=new Set(setup.items??[]), next={}, credit={}, cast={}, affected={}, itemUsed={}, itemAttempt={}, evt={roots:0,P:0,S:0,T:0,R:0,Q:0,I:0,K:0,C:0,heal:0,miss:0,dupe:0,peakPerTick:0,pendingPeak:0}, dmg={P:0,S:0,T:0,I:0,execute:0};
 let pending=0, t=0, lastP=null,charge=0, end=null, ignored=0, blocked=0;
 const val=(id,s,tag)=>s.affix.includes(tag)?stat(id):0;
 const alive=()=>E.filter(e=>e.alive&&e.spawn<=t);
 const select=(u,n=1)=>alive().filter(e=>e.d<=u).sort((a,b)=>a.d-b.d||a.id-b.id).slice(0,n);
 const push=(tm,e)=>{if(e.type==="I")check(!e.nested,"終端遞迴");if(tm>=Q.length)return;Q[tm].push(e);pending++;evt.pendingPeak=Math.max(evt.pendingPeak,pending);};
 const healing=x=>{if(HP<=0)return;const y=Math.min(H-HP,x);if(y>0){HP+=y;evt.heal+=y;}};
 const terminal=(key,tm,hits,amount)=>{if(!ids.has(key))return;itemAttempt[key]=(itemAttempt[key]??0)+1;if(!hits.length||amount<=0)return;for(const e of hits)push(tm,{type:"I",enemy:e,power:amount,src:key,nested:false})};
 const from=(center,n,rad=3,skip=false)=>alive().filter(e=>(!skip||e!==center)&&Math.abs(e.d-center.d)<=rad).sort((a,b)=>Math.abs(a.d-center.d)-Math.abs(b.d-center.d)||a.id-b.id).slice(0,n);
 function status(root, e, x){
   if(x.cc==="-"||x.cc==="none"||!x.value||x.value==="-")return;
   const ctrl=x.cc,v=parseFloat(x.value);
   if((x.id==="23A"&&root.rank<3)||(x.id==="30A"&&root.rank<2)||(x.id==="30B"&&root.rank<3)||(x.id==="35A"&&root.rank<2))return;
   if(e.boss){evt.Q++;terminal("30D",t,[e],.35*A);return;}
   if(/push|pull|fold/.test(ctrl)){e.d=clamp(e.d+(ctrl.startsWith("pull")?-v:v),.25,14);return;}
   e.hards=e.hards.filter(x=>x>=t-q(8));
   const m=[1,.5,.25,0][Math.min(3,e.hards.length)];e.hards.push(t);
   if(m<=0){evt.Q++;terminal("30D",t,[e],.35*A);return}
   const time=t+q(Math.min(2,(v||.8)*(1+val("dur",x,"持")))*m);e.stun=Math.max(e.stun,time);
 }
 function nativeBurst(root,tm,e,frame){
   const id=root.s.id, meta=root.s, wood=(key,sides,n,rad)=>terminal(key,tm,from(e,n,rad),sides*A), key=id.slice(0,2)+"D";
   if(!ids.has(key))return;
   const last=frame.i===frame.n-1, first=frame.i===0;
   if(id==="04B"&&root.rank<3)return;
   const once=()=>{const k=key+(first?":f":":l");if(root.flags.has(k))return false;root.flags.add(k);return true;};
   if(id==="05A"){if(once()&&!e.boss)e.d=Math.min(14,e.d+.65);return}
   if(id==="06A"){if(!e.boss&&from(e,5,.85).length>=2&&last&&once())wood(key,.45,5,1.25);return}
   if(key==="07D"&&first){dot(key,e,3,.12);return}
   if(key==="10D"&&frame.type==="S"){terminal(key,tm,from(e,1,2.25,true).length?from(e,1,2.25,true):[e],.30*A);return}
   if(key==="12D"&&first){dot(key,e,4,.12);return}
   if(key==="14D"){dot(key,e,4,.11);return}
   if(key==="18D"&&(frame.type==="S"||first)){wood(key,.28,2,2.4);return}
   if(key==="20D"&&frame.type==="S"){terminal(key,tm,from(e,3,1.1,true),.22*A);return}
   if(key==="21D"&&first&&once()){for(let i=0;i<3;i++)terminal(key,tm+q(i),from(e,6,1.45),.13*A);return}
   if(key==="23D"&&first&&once()){for(let i=0;i<3;i++)terminal(key,tm+q(i),from(e,6,1.5),.13*A);return}
   if(key==="26D"&&first&&once()){if(!e.boss)e.d=Math.min(14,e.d+.55);return}
   if(key==="29D"){if((e.marks[key]??-1)<=t){e.marks[key]=t+q(.65);terminal(key,t+q(.65),from(e,5,1.45),.42*A);}return}
   if(key==="40D"){if(!e.boss)e.d=Math.max(.25,e.d-.50);return}
   const params={ "04D":[.38,2,2.5],"16D":[.42,3,3],"22D":[.40,4,2.8],"27D":[.55,4,1.35],"28D":[.40,3,1.1],"32D":[.52,5,2.2],"33D":[.38,5,1.5],"35D":[.69,1,2],"36D":[.44,5,3]};
   if((last||key==="04D"&&first)&&params[key]&&once()){const [x,n,r]=params[key];if(key!=="27D"||e.d<=root.u+.8)wood(key,x,n,r);}
 }
 function dot(key,e,n,x){
   if((e.marks[key]??-1)>t)return; // prototype only; does not implement continuous refresh/transfer 12D
   e.marks[key]=t+q(n);for(let i=1;i<=n;i++)terminal(key,t+q(i),[e],x*A);
 }
 function impact(e,power,type,root,frame){
   if(!e.alive||e.spawn>t){evt.miss++;return;}
   const src=frame?.src;
   if(src)itemUsed[src]=(itemUsed[src]??0)+1;
   evt[type]++;
   const base=e.hp, d=Math.min(base,power);e.hp-=d;dmg[type]+=d;
   if(type==="I"){if(e.hp<=0)e.alive=false;return;}
   const x=root.s;
   if(type==="P"){lastP={when:t,x:frame.raw,u:root.u};healing(ids.has("38D")?Math.min(.025*d,.012*H):0);if(ids.has("17D")&&(!root.flags.has("charge"))){root.flags.add("charge");if(++charge===6){charge=0;terminal("17D",t,from(e,6,3.5),.52*A);}}if(ids.has("19D"))e.marks["19D"]=t+q(4);if(ids.has("08D"))e.vuln=t+q(3); }
   if(e.hp<=0){
     e.alive=false;evt.K++;healing(H*(stat("onkill")+(ids.has("13D")?.016:0)));
     if((e.marks["19D"]??-1)>t)terminal("19D",t,from(e,5,1.6,true),.42*A);
     if(type==="P")terminal("31D",t,from(e,1,2.25,true),Math.min(.45*Math.max(0,power-base),.9*A));
     terminal("37D",t,from(e,4,3,true),.28*A);
   } else {
     if(type==="P"&&ids.has("34D")&&!e.boss&&e.hp/e.max<(e.type==="tank"?.04:.08)){dmg.execute+=e.hp;e.hp=0;e.alive=false;}
     if(e.alive&&frame.i===0)status(root,e,x);
   }
   nativeBurst(root,t,e,frame);
 }
 function emit(f0){
   const B=f0.root,s=B.s;
   const key=f0.c;
   let caseTargets=alive().filter(e=>e.d<=B.u);
   let pivot=f0.i===0&&B.first.alive?B.first:s.aim.includes("最高")&&B.first.alive?B.first:caseTargets[0];
   if(!pivot){evt.miss++;return;}
   const phase=caseTargets.filter(e=>((f0.hasArea&&Math.abs(e.d-pivot.d)<=f0.rad)||(!f0.hasArea&&Math.abs(e.ang-pivot.ang)<.8)));
   const pool=[pivot,...phase.filter(e=>e!==pivot)].slice(0,f0.cap);
   if(s.id==="38B"||s.id==="09B"){if(!B.first.alive||!caseTargets.includes(B.first))return;}
   if(s.id==="24B"){if((B.counts.get(pivot.id)??0)>=(f0.i<5?3:5))return;B.counts.set(pivot.id,(B.counts.get(pivot.id)??0)+1)}
   let hitCount=0, top=0;
   for(let i=0;i<pool.length;i++){
     const enemy=pool[i], dkey=key+"-"+enemy.id;
     if(B.seen.has(dkey)){evt.dupe++;continue}B.seen.add(dkey);
     const category=(f0.type==="P"?"直擊":f0.type==="S"?"召喚":"持續");
     const typeCond=(setup.spec??"直擊")===category?stat("typ"):0;
     const v=stat("dmg")+typeCond+(enemy.boss?stat("boss"):stat("mob"));
     const decay=/穿|貫/.test(s.role)?.9:/連鎖|彈射/.test(s.role)?.8:1;
     const raw=f0.raw*A*(decay**i), amount=raw*(1+v)*(randomPick()<crit?mult:1)*(enemy.vuln>t?1.08:1);
     const actual=Math.min(enemy.hp,amount);if(actual>0){hitCount++;top=Math.max(top,actual);}
     impact(enemy,amount,f0.type,B,f0);
   }
   if(hitCount>=2)terminal("01D",t,pool.filter(x=>x.alive).sort((a,b)=>b.max-a.max).slice(0,1),.36*A);
   if(f0.type==="P"&&hitCount)terminal("25D",t,from(pivot,12,2,true).filter(e=>!pool.includes(e)).slice(0,1),Math.min(.24*top,.55*A));
 }
 for(t=0;t<last;t++){
   if(!E.some(e=>e.alive)){end="win";break}
   if(HP<=0){end="death";break}
   const legal=alive(); const before=evt.P+evt.S+evt.T+evt.I+evt.R+evt.roots;
   for(const e of legal){
     if(e.stun>t)continue;
     e.d=Math.max(.25,e.d-e.speed*DT*(e.slow>t?1-e.slowed:1));
     if(e.d<=e.reach&&t>=e.due){
       e.due=t+q(e.cd);
       if(randomPick()<stat("dodge"))continue;
       const hp0=HP;HP=Math.max(0,HP-e.attack);evt.R++;
       const real=hp0-HP;
       if(HP>0&&hp0>=.30*H&&HP<.30*H&&ids.has("09D"))healing(.12*H);
       if(real>0){terminal("24D",t,[e],Math.min(.30*real,A));if(ids.has("11D"))dot("11D",e,4,.10);}
       if(HP<=0)break;
     }
   }
   if(HP<=0){end="death";break;}
   healing(H*stat("regen")*DT);
   for(const [id,secs] of [["02D",10],["03D",9],["15D",10],["39D",11]]){
     if(!ids.has(id)||t%(q(secs))||!legal.length)continue;evt.C++;
     const e=select(10)[0];if(!e)continue;
     if(id==="02D"){terminal(id,t,[e],.85*A);terminal(id,t,from(e,5,2.2,true),.30*A);}
     if(id==="03D"){for(const e0 of from(e,6,2.3)){e0.slow=t+q(3);e0.slowed=.30*(e0.boss?.4:1);}}
     if(id==="15D"&&lastP&&t-lastP.when<=q(6))terminal(id,t,select(lastP.u,5),Math.min(lastP.x*.4,.85)*A);
     if(id==="39D"){terminal(id,t,from(e,4,3.5),.55*A);terminal(id,t+2,from(e,2,2,true),.23*A);}
   }
   for(const s of P.p){
     let rank=setup.ranks[s.id]??0;if(!rank||t<(next[s.id]??0))continue;
     const reach=(s.range||s.area||1)*(1+val("reach",s,"距")), radius=s.area*(1+val("area",s,"範"));
     const target=select(reach,1)[0];if(!s.heal&&!target||s.heal&&HP>=H)continue;
     const id=s.id, r={s,rank,u:reach,first:target,flags:new Set(),seen:new Set(),counts:new Map()};
     evt.roots++;cast[id]=(cast[id]??0)+1;next[id]=t+q(Math.max(1.6,s.cd*(1-val("cd",s,"冷"))));
     if(s.heal){
       const splits=id==="36A"?[[.03,.05],[.03,.09],[.03,.04,.09],[.03,.04,.09,.04]][rank-1]:[[.08],[.12],[.11,.05],[.12,.08]][rank-1];
       splits.forEach((x,i)=>push(t+q(i*(id==="36A"?.45:.4)),{type:"heal",power:x*H,src:id}));
       if(id==="36A"&&target&&ids.has("36D"))terminal("36D",t+q(1.4),from(target,5,3),.44*A);continue;
     }
     const [coeff, n0, cap]=s.rank[rank-1];
     const fw=detailWeights[id];let native=(fw?.slice(0,n0)??Array.from({length:n0},()=>1/n0)).map(x=>x*coeff/100);
     if(id==="31A"&&cast[id]%3!==0)native=native.slice(0,1);
     if(id==="24B")native=native.filter((x,i)=>i<3||i>=5);
     if(id==="34A"&&rank===1&&native.length>=2)native[1]*=.75;
     if(id==="38A"&&rank>=2)native=native.map((x,i)=>i<2?x*1.12:x);
     const isSummon=s.affix.includes("召")||/召喚|場駐/.test(s.role), isDot=s.affix.includes("頻");
     if((id==="26B"&&rank<3)||!s.tick){}
     const interval=s.tick||.24, pulseStart=id==="26B"?2:id==="36B"||id==="07B"||id==="11A"||id==="35A"?1:0;
     const pulseSlots={"26B":4,"36B":4,"40A":5,"07B":3,"11A":id==="11A"?3:0,"35A":4};
     const pulseCount= pulseSlots[id]??(s.tick?native.length:0);
     const usable=(id!=="26B"||rank>=3)&&s.tick>0;
     const freq=usable?(isSummon?val("summonrate",s,"召"):val("dotrate",s,"頻")):0, longer=usable?val("dur",s,"持"):0;
     credit[id]=(credit[id]??0)+val("qty",s,"數");
     const extras=Math.floor(credit[id]+1e-9);credit[id]-=extras;
     native.forEach((raw,i)=>{
       const periodic=usable&&i>=pulseStart&&i<pulseStart+pulseCount;
       const style=periodic&&isSummon?"S":periodic&&isDot?"T":"P";
       const travel=s.affix.includes("速")?.22/(1+val("speed",s,"速")):0;
       const offs=q(travel+i*(periodic?interval/(1+freq):interval));
       push(t+offs,{type:"segment",root:r,i,n:native.length,raw,cap,rad:radius,hasArea:radius>0,c:i,style});
       if(extras&&i===0)for(let z=0;z<extras;z++)push(t+offs+z+1,{type:"segment",root:r,i,n:native.length,raw,cap,rad:radius,hasArea:radius>0,c:100+z,style});
     });
     if((freq||longer)&&pulseCount){const extra=Math.max(0,Math.floor(pulseCount*((1+freq)*(1+longer)-1)+1e-9));for(let j=0;j<extra;j++)push(t+q((native.length+j)*interval/(1+freq)),{type:"segment",root:r,i:native.length+j,n:native.length+extra,raw:native[pulseStart]??0,cap,rad:radius,hasArea:radius>0,c:200+j,style:isSummon?"S":"T"});}
   }
   const batch=Q[t];
   for(let i=0;i<batch.length;i++){
     const e=batch[i];pending--;
     if(e.type==="segment")emit({...e,type:e.style});
     else if(e.type==="heal")healing(e.power);
     else {check(e.type==="I"&&!e.nested,"非法衍生入口");impact(e.enemy,e.power,"I",null,e);}
   }
   evt.peakPerTick=Math.max(evt.peakPerTick,evt.P+evt.S+evt.T+evt.I+evt.R+evt.roots-before);
 }
 return {end:end??(E.every(e=>!e.alive)?"win":"timeout"),sec:t*DT,hp:HP/H,remaining:E.filter(e=>e.alive).length,damage:dmg,evt,cast,itemUsed,itemAttempt,totalRoots:evt.roots};
}

function testBattle(P){
 const all=P.p.map(s=>s.id), relics=P.a.map(a=>a.id);
 const names=["mob","pack","tank","striker","caster","boss","mix"];
 const profiles=[
  ["速攻","tempo","直擊",1,["01A","03A","25A","37A"]],["群攻","coverage","持續",1,["07A","07B","14A","36B"]],
  ["單王","boss","直擊",1,["01B","09B","38B","40B"]],["生存","coverage","召喚",1,["09A","36A","10A","20A"]],
  ["混階","coverage","直擊",3,["01A","07B","17A","20A","21A","35A","36A","38B","40A","40B"]],
  ["集中連動","tempo","持續",4,["07A","07B","14A","14B","21A","22A","22B","40A","40B"]],
  ["全啟用","tempo","直擊",4,all],["全啟用上尾","tempo","直擊",4,all]];
 const candidates=[{name:"寬容快爽",hp:1150,attack:108,crit:.05,enemy:.90},{name:"折衷基準",hp:1000,attack:100,crit:.05,enemy:1},{name:"長期硬派",hp:900,attack:92,crit:.05,enemy:1.13}];
 const seeds=[77,911,1801,65093,20261220,906311,727,2027], rows=[], probes=[];
 function group(c,list,kind,k,gearQ,seedArr=seeds){
   const [label,build,spec,t,arr]=list,ranks=Object.fromEntries(arr.map((s,i)=>[s,label==="混階"?1+i%4:t]));
   const items=label.startsWith("全")?relics:label==="集中連動"?["07D","14D","21D","22D","40D"]:[];
   let gear=gearQ===0?{}:armorGear(t,build,gearQ);
   if(label.endsWith("上尾")){gear=armorGear(4,"tempo",1.25,1.6);Object.assign(gear,{qty:2,area:.50,dur:.45,cd:.55,dotrate:.65,summonrate:.65});}
   const result=seedArr.map(seed=>fight(P,{ranks,items,gear,spec},k,kind,seed,c));
   return {candidate:c.name,label,build,spec,k,kind,gearQ,win:mean(result.map(x=>+(x.end==="win"))),wins:result.filter(x=>x.end==="win").length,death:result.filter(x=>x.end==="death").length,
   timeout:result.filter(x=>x.end==="timeout").length,sec:stats(result.filter(x=>x.end==="win").map(x=>x.sec)),allSec:stats(result.map(x=>x.sec)),hp:stats(result.map(x=>x.hp)),
   native:stats(result.map(x=>x.evt.P+x.evt.S+x.evt.T)),terminal:stats(result.map(x=>x.evt.I)),peak:Math.max(...result.map(x=>x.evt.peakPerTick)),pending:Math.max(...result.map(x=>x.evt.pendingPeak)),
   seenItems:[...new Set(result.flatMap(x=>Object.keys(x.itemUsed)))],seenSkills:[...new Set(result.flatMap(x=>Object.keys(x.cast)))]};
 }
 for(const c of candidates)for(const p of profiles)for(const k of (p[3]===1?[1,3]:p[3]===3?[3,6]:[8,11]))for(const enemy of names)rows.push(group(c,p,enemy,k,1));
 for(const p of profiles.slice(0,6))for(const quality of [0,.75,1,1.19,1.25])for(const room of ["pack","boss","mix"])probes.push(group(candidates[1],p,room,p[3]===1?1:p[3]===3?5:8,quality));
 const single=P.p.flatMap(s=>[1,2,3,4].map(rank=>{
   const a=["pack","boss"].map(room=>fight(P,{ranks:{[s.id]:rank},items:[],gear:{}},1,room,seeds[0]));
   const fd=s.heal?fight(P,{ranks:{[s.id]:rank},items:[],gear:{}},1,"striker",177):null;
   return {id:s.id,rank,damage:a.map(x=>x.damage),cast:a.map(x=>x.cast[s.id]??0),heal:fd?.evt.heal??0,roots:a.map(x=>x.evt.roots),events:a.map(x=>x.evt.P+x.evt.S+x.evt.T),end:a.map(x=>x.end)};
 }));
 const high=rows.filter(x=>x.label==="全啟用上尾");
 const objective=candidates.map(c=>{const a=rows.filter(x=>x.candidate===c.name), early=a.filter(x=>x.k===1), mid=a.filter(x=>x.label==="混階"),late=a.filter(x=>x.label==="全啟用");
   const lag=early.filter(x=>["pack","mob"].includes(x.kind)), easyLoss=mean(lag.map(x=>Math.abs(x.win-.90))),
   diversity=mean(early.map(x=>x.win)), delay=mean(lag.map(x=>Math.abs((x.sec.p50??120)-42)/120)),
   shape=mean(mid.map(x=>Math.abs(x.win-.60))), extreme=mean(late.map(x=>Math.abs(x.win-.90)));
   return {name:c.name,earlyWin:mean(early.map(x=>x.win)),midWin:mean(mid.map(x=>x.win)),lateWin:mean(late.map(x=>x.win)),scores:[easyLoss,1-diversity,delay,shape,extreme]};});
 const weights=[[.28,.17,.15,.25,.15],[.40,.20,.18,.12,.10],[.15,.12,.08,.30,.35]];
 return {candidates,seeds,profiles:profiles.map(x=>x.slice(0,4)), rows, probes, single, objective,weights, ordered:weights.map(w=>objective.map(o=>({name:o.name,loss:o.scores.reduce((a,v,i)=>a+v*w[i],0)})).sort((a,b)=>a.loss-b.loss)),
   eventStress:{peak:Math.max(...high.map(a=>a.peak)),pending:Math.max(...high.map(a=>a.pending)),limits:itemCaps,seen:[...new Set(high.flatMap(a=>a.seenItems))],candidateCount:3,allPossibleRootCount:64}};
}

function auditV2(C,P,preset){
 const capStudy=C.colleges.every(row=>row[3].split("、").length===2&&!row[3].split("、").includes(row[2]));
 check(capStudy&&new Set(C.colleges.map(row=>row[2]+":"+row[3].split("、").sort().join())).size===40,"院配置");
 check(C.materials.every(([type,name,school])=>C.non.some(x=>x.name===name+"生產"&&x.school===school))&&new Set(C.materials.map(x=>x[1])).size===11,"11料映射");
 check(P.a.filter(x=>x.passive!=="—").length===16&&P.a.filter(x=>x.passive.includes("25%")).length===12,"非戰鬥道具數量");
 const checks=P.p.map(s=>{
   check(s.rank.every(([d,n,t],j)=>d>=0&&n>=0&&t>=0&&(!j||d>=s.rank[j-1][0]))&&s.stages.length===4,"不合法四階 "+s.id);
   const exact=[s.id,s.name,s.school];return {exact,rankRows:s.rank.length,finiteness:s.rank.map(([p,x,y])=>x*y)};
 });
 let itemContracts=P.a.map((x,i)=>({id:x.id,trigger:x.event,itemTerminal:true,scope:x.bonds,boundPerEligibleEvent:itemCaps[i],nonbattle:x.passive,canonical:x.lines.includes("效果")||x.lines.includes("合法")}));
 check(itemContracts.every(x=>x.canonical),"道具來源文字缺失");
 const pRank=Object.fromEntries(P.p.map(s=>[s.id,4])), setup={ranks:pRank,items:P.a.map(a=>a.id),gear:armorGear(4,"tempo")};
 const one=fight(P,setup,10,"mix",49923,preset),two=fight(P,setup,10,"mix",49923,preset);
 check(JSON.stringify(one)===JSON.stringify(two),"同種子非可重播");
 const A=100, H=1000, r=160, raw=1300, pre=200;
 const events={R:{take:r,reflection:Math.min(.3*r,A),clutchHeal:.12*H},P:{raw,actual:Math.min(raw,pre),overflowToNext:Math.min(.45*Math.max(0,raw-pre),.9*A),siphon:Math.min(.025*pre,.012*H)},I:{feedsNative:false,feedsReflection:false,feedsHealing:false,noK:true}};
 check(events.R.reflection===48&&events.P.overflowToNext===90&&events.P.siphon===5,"公式探針");
 let total=checks.reduce((a,b)=>a+b.rankRows,0);check(total===256,"256階");
 const regular=enemyTypes;
 const floors=f.craft.map(x=>({cost:x,discounted:x*.75,refund:x*.4,minNet:x*.35}));
 const supply=f.thresholds.map((T,i)=>({T,proof:{mainSolo:Math.ceil(T/18),storySolo:Math.ceil((i+1)*10/30)}}));
 const test=(qMax,seed)=>{
  let r=random(seed),sr=0;const u=[];
  for(let j=0;j<qMax;j++){let z;do{z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}while(Math.abs(z)>3);u.push(1+z/12);}
  for(let i=1;i<u.length;i+=2)sr+=+(u[i-1]*1.5>u[i]*2);
  return {seed,n:qMax/2,exceeds:sr,p:sr/(qMax/2),mean:mean(u)};
 };
 const rolls=[1913,91021,777,20261220].map(s=>test(200000,s));
 return {skills:checks,items:itemContracts,events,supply,floors,regular,replay:one,rolls};
}


function studyV2(C,trials=2048){
const axes=["推理","感知","操控","構造","轉化","生命","精神","時序","協調","策略"];
const col=C.colleges.map(([id,name,m,s])=>({id,name,v:axes.map(x=>x===m?3:s.split("、").includes(x)?1:0)}));
const skills=C.needs.map(([id,school,name,m,s])=>({id,school,name,req:[m,s].filter(x=>x!=="—").map(x=>axes.indexOf(x))}));check(skills.every(x=>x.req.every(j=>j>=0)),"非法需求");
const byId=new Map(skills.map(s=>[s.id,s]));
const vec=col.map(c=>c.v), zero=()=>axes.map(()=>0),sum=a=>a.reduce((a,b)=>a+b,0);
const bestCaps=Array.from({length:1023},(_,i)=>{let mask=axes.map((x,j)=>(i+1)>>j&1);return [mask,Math.max(...vec.map(a=>sum(a.map((x,j)=>x*mask[j]))))]});
const lower=t=>Math.max(...bestCaps.map(([m,k])=>Math.ceil(sum(m.map((x,j)=>x*t[j]))/k)));
const tids=(ss,T)=>axes.map((_,j)=>ss.some(id=>byId.get(id).req.includes(j))?T:0);
const supplied=path=>path.reduce((a,i)=>a.map((x,j)=>x+vec[i][j]),zero());
const needIV=[2,2,2,1,0,2,2,0,5,2,3,0,1,0,1,2,0,2,3,0,1,3,2,1,1,1,1,1,1,0,5,0,0,1,2,0,1,1,1,1];
const needIII=[0,0,0,0,0,0,1,0,1,1,2,1,0,1,1,0,2,0,0,0,0,1,1,1,1,1,1,1,0,1,3,0,2,1,0,1,1,2,0,0];
const solutions={}, ccount=a=>a.flatMap((n,i)=>Array(n).fill(i)); solutions[zero().map(()=>27).join()]=ccount(needIV);solutions[zero().map(()=>14).join()]=ccount(needIII);
function bfs(target){
 const ax=target.flatMap((x,i)=>x?[i]:[]), K=Math.max(...target)+1, N=K**ax.length, weights=ax.map((_,i)=>K**i);
 const a0=vec.map((a,j)=>[ax.map(i=>a[i]),j]), av=a0.filter(([x,j])=>!a0.some(([y,k])=>j!==k&&y.every((a,l)=>a>=x[l])&&(y.some((a,l)=>a>x[l])||k<j)));
 const dist=new Uint8Array(N), queue=new Int32Array(N), prev=new Int32Array(N), via=new Int8Array(N);dist[0]=1;let tail=1;
 const finish=sum(ax.map((j,k)=>target[j]*weights[k]));
 for(let n=0;n<tail&&!dist[finish];n++){let z=queue[n],a=weights.map(x=>Math.floor(z/x)%K);for(let [w,j] of av){let y=0;for(let k=0;k<ax.length;k++)y+=Math.min(target[ax[k]],a[k]+w[k])*weights[k];if(!dist[y]){dist[y]=dist[z]+1;queue[tail++]=y;prev[y]=z;via[y]=j}}}
 check(dist[finish]>0,"精確BFS不可達");let p=[],j=finish;while(j){p.push(via[j]);j=prev[j]}return {p:p.reverse(),states:tail};
}
const zNonzero=vec.map(a=>a.flatMap((n,j)=>n?[[j,n]]:[]));
function choose(d){let best=-1,win=0;for(let i=0;i<vec.length;i++){let z=0;for(const [j,n] of zNonzero[i])z+=Math.min(d[j],6*n);if(z>best){best=z;win=i}}return win}
function heuristic(t){
 let path=[],z=zero(),r=random(20261220);
 while(z.some((x,j)=>x<t[j])){let j=choose(t.map((x,k)=>6*Math.max(0,x-z[k])));path.push(j);z=z.map((x,k)=>x+vec[j][k]);}
 let best=path, lb=lower(t);
 function search(n){
  let a=best.slice(0,n), total=supplied(a);while(a.length<n)a.push(Math.floor(r()*40));
  total=supplied(a);const loss=z=>sum(z.map((x,j)=>Math.max(0,t[j]-x)**2));let m=loss(total);
  for(let j=0;j<18000&&m;j++){let k=Math.floor(r()*n), i=Math.floor(r()*40),u=total.map((x,d)=>x-vec[a[k]][d]+vec[i][d]),l=loss(u);if(l<=m||r()<Math.exp((m-l)/(.1+2*(1-j%1600/1600)))){m=l;total=u;a[k]=i}}return m?null:a;
 }
 for(let i=best.length-1;i>=lb;i--){let p=null;for(let j=0;j<5&&!p;j++)p=search(i);if(!p)break;best=p;}return best;
}
const cache=new Map();
function solve(raw,unit=6){
 const target=raw.map(x=>Math.ceil(x/unit)),key=target.join();
 if(cache.has(key)){let x=cache.get(key);return {...x,coverage:x.coverage.map(v=>v*unit)}}
 const lb=lower(target), n=target.filter(Boolean).length;
 let p=solutions[key], states=0,exact=!!p&&p.length===lb;
 if(!p&&n<=4){const z=bfs(target);p=z.p;states=z.states;exact=true;}
 if(!p){p=heuristic(target);exact=p.length===lb;}
 const result={weeks:p.length,lb,exact,states,colleges:p.map(j=>col[j].id),coverage:supplied(p)};
 check(result.coverage.every((x,i)=>x>=target[i])&&p.length>=lb,"非法研習路徑");
 cache.set(key,result);return {...result,coverage:result.coverage.map(x=>x*unit)};
}
const H=f.thresholds,skillsOne=skills.map(t=>({id:t.id,arity:t.req.length,guar:H.map(x=>solve(tids([t.id],x))),perfect:H.map(x=>solve(tids([t.id],x),12).weeks)}));
const groups=[
 ["數學雙技",["01A","01B"],3,["01D"]],["法律雙技",["30A","30B"],3,["30D"]],["續航控場",["09A","36A","07A","07B","30A"],4,[]],
 ["武器產製",["02N","05N","12N","20N"],4,[]],["防具產製",["06N","10N","11N","23N"],4,[]],["飾品產製",["08N","27N","33N","39N"],4,[]],
 ["洗煉專精",["03N","13N","21N"],4,[]],["經濟及折扣",["31N","31A"],3,["31D"]],
 ["全部非戰鬥",skills.filter(x=>x.id.endsWith("N")).map(x=>x.id),4,[]],
 ["全三階與道具",skills.map(x=>x.id),3,C.items.map(x=>x.id)],["全四階與道具",skills.map(x=>x.id),4,C.items.map(x=>x.id)]];
 const seeds=[31337,20261220,709,611953], bin=[.531441,.354294,.098415,.01458,.001215,.000054,.000001];
 const draw=r=>{let n=r();for(let j=0;j<7;j++){n-=bin[j];if(n<0)return j}return 6};
 const full=groups.map(([name,ids,K,items])=>{
   const target=tids(ids,H[K-1]), guar=solve(target), lucky=solve(target,12), path=guar.colleges.map(id=>col.findIndex(c=>c.id===id));
   const story=Math.ceil((K*10*ids.length+40*items.length)/30), fixed=[],greedy=[];
   for(let seed of seeds){const r=random(seed);for(let i=0;i<trials;i++){
     let v=zero(),w=zero(),a=0,b=0;
     for(let j=0;j<path.length;j++){const n=6+draw(r);
       if(v.some((x,k)=>x<target[k])){v=v.map((x,k)=>x+n*vec[path[j]][k]);a++}
       if(w.some((x,k)=>x<target[k])){const d=choose(w.map((x,k)=>Math.max(0,target[k]-x)));w=w.map((x,k)=>x+n*vec[d][k]);b++}
     }
     while(w.some((x,k)=>x<target[k])){const d=choose(w.map((x,k)=>Math.max(0,target[k]-x))),n=6+draw(r);w=w.map((x,k)=>x+n*vec[d][k]);b++;}
     check(v.every((x,k)=>x>=target[k]),"保證方案退步");fixed.push(a);greedy.push(b);
   }}
   return {name,ids,K,items,guar,lucky,story,joint:story+guar.weeks,fixed:stats(fixed),greedy:stats(greedy)};
 });
 const series=[1,4,13,26,52,160].map(w=>{
   let a=[];for(let k of seeds){let r=random(k);for(let j=0;j<trials;j++){let z=0;for(let i=0;i<w;i++)z+=draw(r);a.push(z)}}
   return {w,analytic:{mean:.6*w,sd:Math.sqrt(.54*w),zero:.9**(6*w)},sample:stats(a),zero:a.filter(x=>!x).length/a.length};
 });
 const joint=full.flatMap(g=>["story-first","study-first","alternate","early-milestone"].map(policy=>{
   const vals=zero(), rights={},owned={}, rank={}, isDone={},stages=[...g.ids,...g.items], p=g.guar.colleges.map(id=>col.findIndex(c=>c.id===id)), gset=new Set(g.ids);let first=null, firstItem=null, i=0,left=g.ids.length*10*g.K+40*g.items.length;
   let maxQuiet=0,tempo=0,score=0,w=0,history=[];
   while(i<p.length||left){
    w++;let story=left>0&&(i===p.length||policy==="story-first"||policy==="alternate"&&w%2===1||policy==="early-milestone"&&(w===1||w%3===0));
    if(story){let n=30;for(const id of stages){let slot=id.endsWith("D")?owned:rights,y=Math.min(n,(id.endsWith("D")?40:10*g.K)-(slot[id]??0));slot[id]=(slot[id]??0)+y;left-=y;n-=y;if(!n)break}}
    else {vec[p[i++]].forEach((x,j)=>vals[j]+=6*x);}
    let power=0;for(const id of gset){const sn=byId.get(id);rank[id]=Math.min(Math.floor((rights[id]??0)/10),H.filter(t=>sn.req.every(j=>vals[j]>=t)).length);power+=rank[id];}
    const act=g.items.filter(id=>owned[id]===40&&g.ids.filter(k=>k.slice(0,2)===id.slice(0,2)).every(k=>rank[k]>=3)).length;
    if(power&&first===null)first=w;if(act&&firstItem===null)firstItem=w;
    let s=power+act;if(score===s)tempo++;else tempo=0;score=s;maxQuiet=Math.max(maxQuiet,tempo);
    history.push([w,story?"故事":"研習",power,act]);
   }
   check(w===g.joint&&Object.values(rank).every(x=>x===g.K)&&history.at(-1)[3]===g.items.length,"聯合路徑驗證");
   return {group:g.name,policy,w,first,firstItem,maxQuiet,history};
 }));
 return {axes,col:col.length,skills:skills.length,seeds,trials,bin,skillsOne,full,series,joint};
}


function economyV2(){
 const seeds=Array.from({length:64},(_,i)=>34021+i*7013),
 kinds=['在線16h','每日3次','每日2次','每日1次','不定期','週末','暫停7日','暫停30日'];
 function rng(s){return ()=>{s=(s+0x6d2b79f5)|0;let x=Math.imul(s^s>>>15,s|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296}}
 function sessions(k,days,s){let r=rng(s),a=[];for(let d=0;d<days;d++){
 let z=k===0?[[8,16]]:k===1?[[8,.5],[13,.5],[20,.5]]:k===2?[[8,.5],[20,.5]]:k===3?[[8,.5]]:k===4?r()<.25?[]:r()<.45?[[7,.5],[19,.5]]:[[7+Math.floor(r()*13),.5]]:k===5?d%7>=5?[[10,2]]:[]:k===6?d>=30&&d<37?[]:[[8,.5]]:d>=30&&d<60?[]:[[8,.5]];for(const [t,b]of z)a.push([24*d+t,24*d+t+b]);}return a;}
 function ledger(ses,cap,opens=[0],rates=[1]){let last=0,credited=0,online=0,money=0;const result=[];function gain(l,h){if(l>=h)return;const p=[l,...opens.filter(t=>l<t&&t<h),h];for(let i=1;i<p.length;i++){const rank=opens.filter(t=>t<=p[i-1]).length-1;money+=(p[i]-p[i-1])*(rates[rank]??0)}}for(const [s,t]of ses){const l=Math.max(last,s-cap);credited+=s-l;gain(l,s);result.push([s,money]);online+=t-s;gain(s,t);result.push([t,money]);last=t;}return {effective:credited+online,offline:credited,online,money,result};}
 const craft=(a,i,cuts=0,recycle=false)=>{let q=f.craft[i],l=[0,1,2].map(j=>q*(j<cuts?.75:1)),ret=recycle?q*.4:0;return Math.min(...a.map((x,j)=>x<l[j]?0:1+Math.floor((x-l[j])/(l[j]-ret))))};
 const washing=(a,k,d=0)=>Math.min(...a.map((x,j)=>Math.floor(x/(f.wash[k]*(j<d?.75:1)))));
 const prices=[2000,6000,10000,400000,4320000,4720000,...f.homes.map(x=>x[1]),40000],opens={基礎:[0],早:[0,7,14,28,56],中:[0,14,28,56,112],晚:[0,30,60,120,240],先到I:[0,14]}, income={};
 for(let i=0;i<kinds.length;i++){
 const use=i===4?seeds:[seeds[0]], a=use.map(s=>sessions(i,365,s)), h=a.map(s=>ledger(s,12));
 let p={effective:stats(h.map(x=>x.effective)),comparison24:stats(a.map(x=>ledger(x,24).effective)),online:stats(h.map(x=>x.online)),offline:stats(h.map(x=>x.offline)),
 moneyTracks:Object.fromEntries(Object.entries(opens).map(([id,t])=>[id,stats(a.map(x=>ledger(x,12,t.map(x=>x*24),f.money).money))])),flat:[],acq:{}};
 for(let r=0;r<5;r++){let e=p.effective.mean;
 p.flat.push({rank:r,money:e*f.money[r],each:e*f.material[r],time:prices.map(q=>[q,q*.75].map(z=>z/(e*f.money[r])*365)),craft:f.craft.map((_,t)=>[craft(Array(3).fill(e*f.material[r]),t),craft(Array(3).fill(e*f.material[r]),t,3),craft(Array(3).fill(e*f.material[r]),t,3,true),craft([e*f.material[r],e*f.material[Math.max(0,r-1)],e*f.material[r]],t)]),wash:f.wash.map((_,t)=>[0,1,2].map(x=>washing([e*f.material[r],e*f.material[r]],t,x)))});
 }
 for(const [name,t] of Object.entries(opens)){const l=use.slice(0,12).map(s=>ledger(sessions(i,3650,s),12,t.map(x=>24*x),f.money));p.acq[name]=prices.map(q=>[1,.75].map(d=>{const z=l.map(x=>x.result.find(y=>y[1]>=q*d)?.[0]/24).filter(Number.isFinite);return {observed:z.length,total:l.length,days:stats(z)}}));}
 income[kinds[i]]=p;
 }
 const C=(n,k)=>n<k||k<0?0:Array.from({length:k},(_,i)=>(n-i)/(i+1)).reduce((a,b)=>a*b,1);
 const wash=[], craftOdds=[];
 for(const [p,target,k] of [[.01,1,5],[.2,3,5],[.1,5,5],[.05,5,5],[.01,5,5],[.1,2,2],[.1,3,3],[.1,4,4]])for(const budget of [120,480,1920])for(const draws of [1,2])for(const cut of [false,true]){
  const F=Array.from({length:k+1},(_,n)=>{let y=0;return Array.from({length:n+1},(_,j)=>y+=C(n,j)*p**j*(1-p)**(n-j))});
  const sample=(r,n)=>{const y=r();return F[n].findIndex((u,i)=>u>=y||i===n)}, B=2*budget,cost=f.wash.map(x=>2*x*(cut?.75:1));
  for(const policy of ["nolock","one","allgood","optimal"]){
    const d=Array.from({length:B+1},()=>new Float64Array(k+1)), a=Array.from({length:B+1},()=>new Int8Array(k+1).fill(-1));
    for(let b=0;b<=B;b++)for(let g=0;g<=k;g++){if(g>=target){d[b][g]=1;continue}
     for(let l=0;l<=Math.min(g,k-1);l++){
      if(b<cost[l]||policy==="nolock"&&l||policy==="one"&&l!==Math.min(1,g)||policy==="allgood"&&l!==g)continue;
      let val=0;for(let j=0;j<=k-l;j++)val+=(F[k-l][j]**draws-(j?F[k-l][j-1]**draws:0))*d[b-cost[l]][Math.max(g,l+j)];
      if(a[b][g]<0||val>d[b][g]+1e-12){d[b][g]=val;a[b][g]=l;}
     }
    }
    let exact=0;for(let g=0;g<=k;g++)exact+=C(k,g)*p**g*(1-p)**(k-g)*d[B][g];
    const empirical=seeds.slice(0,4).map(seed=>{const r=rng(seed);let hit=0, sum=0, uses=0;for(let i=0;i<1000;i++){
       let ok=sample(r,k), b=B;while(ok<target&&a[b][ok]>=0){let l=a[b][ok];b-=cost[l];uses++;for(let j=0;j<draws;j++)ok=Math.max(ok,l+sample(r,k-l));}
       hit+=+(ok>=target);sum+=(B-b)/2;}
       return {hit,sample:1000,avgSpent:sum/1000,avgUses:uses/1000};});
    wash.push({p,target,k,budget,draws,cut,policy,exact,empirical,decision:Array.from(a[B])});
    if(policy==="optimal")check(wash.slice(-4).every(x=>x.exact<=exact+1e-9),"DP未最佳化");
  }
  for(const rec of [false,true])for(const type of [0,2]){const raw=f.craft[k-2],paid=raw*(cut?.75:1),ret=rec?.4*raw:0,n=budget>=paid?1+Math.floor((budget-paid)/(paid-ret)):0,prob=C(6-type,k-1-type)/C(6,k-1);let tail=0;for(let i=target;i<=k;i++)tail+=C(k,i)*p**i*(1-p)**(k-i);
  craftOdds.push({p,target,k,budget,draws,cut,rec,type,n,prob,exact:n?-Math.expm1(n*draws*Math.log1p(-prob*tail)):0});}
 }
 let arbitrage=0;for(let q of f.craft)for(let mask=0;mask<8;mask++)for(let j=0;j<3;j++){check(.4*q<q*(mask&(1<<j)?.75:1),"逐料防套利");arbitrage++;}
 return {income,prices,seeds,opens,wash,craftOdds,arbitrage};
}


function npcV2(){
const ratios=[.1,.25,.4,.45,.5,.55,.6,.65,.7,.75,.8,.9,1],weeks=[4,13,52],kinds=['steady','stop','switch','burst','ahead','casual'],seeds=[270101,4511,9013,20261220],stages=[8,24,64,192],rep=48;
function trace(p,k,s,N0){let v=k==='ahead'?4*N0:0,a=[],rng=random(s);for(let j=0;j<192;j++){for(let w=j*p;w<(j+1)*p;w++){const off=k==='switch'&&w>=p*8&&w<p*24;const f=k==='casual'?.12:k==='stop'&&w>=p*8?0:off?.07:k==='burst'?(Math.floor(w/p)%7<2?.70:.04):.32;if(rng()<f){let d=6;for(let b=0;b<6;b++)d+=+(rng()<.10);v+=d*(k==='steady'?1.4:off?.35:2.2);}}a.push([v,rng()+rng()-1,rng()+rng()-1]);}return a;}
function replay(a,N0,r,noise,scale=1){let N=N0*scale,first=null,best=0,maxStreak=0,streak=0,titles=0,ties=0,at8=0,at24=0,at25=0,at40=0,wins=[],snapshots=[],quantum=.01*scale,shock=0,residual=0;
 for(let j=0;j<a.length;j++){const [v,x,y]=a[j],P=v*(1+noise*x)*scale,n=N*(1+noise*y),t=j+1,pb=Math.round(P/quantum),nb=Math.round(n/quantum),champion=pb>nb;ties+=+(pb===nb);best=Math.max(best,P);
 if(champion){titles++;streak++;if(first===null)first=t;maxStreak=Math.max(maxStreak,streak);}else streak=0;
 const next=champion&&P>N?N+r*(P-N):N;check(next>=N&&next<=Math.max(N,P)+1e-8*scale&&(champion||next===N),"追趕不變量");residual=Math.max(0,P-next)/Math.max(quantum,P);if(t===1)shock=residual;
 if(t===8)at8=titles;if(t===24)at24=titles;if(t===25)at25=titles;if(t===40)at40=titles;wins.push(+champion);
 if(stages.includes(t))snapshots.push({t,N,P,next,first,best,titles,ties,maxStreak,tail:mean(wins.slice(-9)),shock,residual,stop:t>=24?(at24-at8)/16:null,resume:t>=64?(at40-at25)/15:null});N=next;}
 return snapshots;
}
function batch(p,k,N0,noise,rr=ratios){const a=seeds.flatMap((s,i)=>Array.from({length:rep},(_,j)=>trace(p,k,(s+401*j+17*i)>>>0,N0)));
 return rr.flatMap(r=>{let run=a.map(x=>replay(x,N0,r,noise));return stages.map((t,j)=>{const s=run.map(x=>x[j]),row={p,k,N0,noise,r,t,M:s.length};for(const field of ['N','P','next','first','best','titles','ties','maxStreak','tail','shock','residual','stop','resume'])row[field]=stats(s.map(x=>x[field]).filter(v=>v!==null));row.censored=s.filter(x=>x.first===null).length;return row;});});}
const main=weeks.flatMap(p=>kinds.flatMap(k=>batch(p,k,36,.035)));
const sensitivity=[0,.08].flatMap(n=>[4,52].flatMap(p=>['stop','switch','burst','ahead'].flatMap(k=>batch(p,k,36,n))));
const initial=[12,24,36,48,60].flatMap(N=>weeks.flatMap(p=>['steady','casual'].flatMap(k=>batch(p,k,N,.035,[.75]))));
const vectors=ratios.map(r=>{const t=k=>main.filter(y=>y.r===r&&y.t===64&&y.p!==52&&y.k===k);
return {r,losses:[mean(t('steady').map(x=>Math.max(0,.78-x.tail.mean))),mean(t('stop').map(x=>Math.max(0,x.tail.mean-.18))),mean(t('switch').map(x=>Math.max(0,.80-x.resume.mean))),mean(t('ahead').map(x=>Math.max(0,x.shock.mean-.20))),mean(t('burst').map(x=>Math.max(0,.70-x.tail.mean)))]};});
const weights=[[.30,.25,.20,.10,.15],[.45,.10,.25,.05,.15],[.15,.30,.15,.25,.15]];
const loss=weights.map(w=>vectors.map(({r,losses})=>({r,loss:losses.reduce((s,x,i)=>s+x*w[i],0)})).sort((a,b)=>a.loss-b.loss));
const pareto=vectors.filter(x=>!vectors.some(z=>z!==x&&z.losses.every((a,i)=>a<=x.losses[i])&&z.losses.some((a,i)=>a<x.losses[i]))).map(x=>x.r);
for(const r of ratios){let a=trace(13,'switch',993,36),x=replay(a,36,r,.035,.01),y=replay(a,36,r,.035,100);check(!x.some((v,j)=>v.titles!==y[j].titles||Math.abs(v.N/.01-y[j].N/100)>1e-7),"量尺");}
let A={next:36,titles:0,best:0,streak:0},B={next:18,titles:0,best:0,streak:0};
const isolated=[['A',100],['B',12],['A',10],['B',30],['A',100]].map(([id,P])=>{let x=id==='A'?A:B,y=id==='A'?B:A;const before=JSON.stringify(y),N=x.next;if(P>N){x.next=N+.75*(P-N);x.titles++;x.streak++;}else x.streak=0;x.best=Math.max(x.best,P);check(JSON.stringify(y)===before,"跨項污染");return {id,P,N,...x};});
return {seeds,rep,ratios,weeks,kinds,stages,main,sensitivity,initial,vectors,weights,loss,pareto,isolated};
}


function integrated(C,P,preset){
const profiles=[
  {name:"故事優先",story:.80,mat:[],act:["01A","01B"],art:["01D"],battle:false,shop:false,craft:false,wash:false},
  {name:"研習專精",story:.32,mat:[],act:["30A","30B","09A"],art:["30D"],battle:false,shop:false,craft:false,wash:false,contest:true},
  {name:"校外戰鬥",story:.55,mat:["20N","23N"],act:["07A","07B","09A","01B","38B","40B"],art:["07D","09D"],battle:true,shop:false,craft:true,wash:false},
  {name:"裝備製作",story:.55,mat:["02N","05N","12N","20N","06N","10N","11N","23N","33N","08N","39N","27N"],act:["20A","23A","27A"],art:["20D","23D","27D"],battle:true,shop:false,craft:true,wash:false},
  {name:"極品洗煉",story:.49,mat:["20N","03N","13N","21N","02N","05N","12N"],act:["21A","03A","13A"],art:["21D","03D","13D"],battle:true,shop:false,craft:true,wash:true},
  {name:"外觀收藏",story:.52,mat:["31N"],act:["31A"],art:["31D"],battle:false,shop:true,craft:false,wash:false},
  {name:"均衡發展",story:.49,mat:["31N","20N","23N","27N","21N","02N","05N","12N"],act:["01A","01B","09A","07A","07B","38B","40B"],art:["01D","07D","31D"],battle:true,shop:true,craft:true,wash:true,contest:true},
  {name:"低頻自由",story:.62,mat:["31N"],act:["01A","03A"],art:["01D"],battle:false,shop:true,craft:false,wash:false},
];
const seeds=[1337,1907,270104,9013,50021,20261220,776653,5122901],
 axes=["推理","感知","操控","構造","轉化","生命","精神","時序","協調","策略"],
 col=C.colleges.map(a=>({id:a[0],v:axes.map(x=>x===a[2]?3:a[3].split("、").includes(x)?1:0)})),
 needs=Object.fromEntries(C.needs.map(a=>[a[0],[a[3],a[4]].filter(x=>x!=="—").map(x=>axes.indexOf(x))])),
 skillIds=Object.keys(needs), allItems=C.items.map(x=>x.id),
 materialIds=C.materials.map(([,name])=>C.non.find(n=>n.name===name+"生產")?.id);
check(materialIds.every(Boolean),"材料與技能對照");
const crafts=[["20N","20D",materialIds.slice(0,3)],["23N","23D",materialIds.slice(3,6)],["27N","27D",materialIds.slice(6,9)]];
const point=(r)=>{let z;do{z=Math.sqrt(-2*Math.log(Math.max(1e-12,r())))*Math.cos(2*Math.PI*r())}while(Math.abs(z)>3);return 1+z/12;};
const has=(x,k)=>x.includes(k);
function irun(pr,pace,login,seed){
 let r=random(seed), hours=0,weeks=0,story=0,study=0,series=[],N=36,score=0,titles=0,best=0,streak=0,wins=0,loss=0,sims=[];
 let cash=0,earned=0,spent=0,skins=0,homes=0,housingPlan=f.homes.flatMap(([n,price])=>Array(n).fill(price)),
  v=axes.map(()=>0),rights=Object.fromEntries([...skillIds,...allItems].map(id=>[id,0])),rank=Object.fromEntries(skillIds.map(k=>[k,0])),art=new Set(),
  stock=Object.fromEntries(materialIds.map(id=>[id,0])),prod={...stock},cons={...stock},gear=[null,null,null],made=0,washed=0,progress=0,quiet=0,maxQuiet=0,first={},
  active=0,last=0;
 const itemTargets=[...pr.art], priorities=[...new Set([...pr.act,...pr.mat,...itemTargets.flatMap(d=>skillIds.filter(k=>k.slice(0,2)===d.slice(0,2)))])];
 const lead=priorities.slice(0,pr.name==="研習專精"?2:1), targetA=[...new Set([...priorities,...skillIds])];
 function add(dt){
  if(dt<0)throw Error("現實時鐘倒退");
  hours+=dt;const cashIn=dt*f.money[rank["31N"]];cash+=cashIn;earned+=cashIn;
  for(const id of materialIds){const n=dt*f.material[rank[id]];stock[id]+=n;prod[id]+=n;}
 }
 function can(ids,c){return ids.every((id,i)=>stock[id]+1e-8>=c[i]);}
 function consume(ids,c){for(const [i,id] of ids.entries()){stock[id]-=c[i];cons[id]+=c[i];check(stock[id]>=-1e-7,"庫存負數");}}
 function gearScores(arr,K){return mean(arr)*f.gear[K-1]}
 function transactions(){
   if(pr.shop){
     for(let i=0;i<6;i++){
       const pick=skins<120&&(homes===0?(skins<3||cash<20000):skins%6!==0||homes===40), price=(pick?skins%3===2?6000:2000:housingPlan[homes]);
       if(price==null)break;let v=price*(art.has("31D")?.75:1);if(cash+1e-8<v)break;cash-=v;spent+=v;if(pick)skins++;else homes++;
     }
   }
   if(!pr.craft)return;
   for(const [i,[skill,box,mats]] of crafts.entries()){
     const t=rank[skill];if(!t)continue;
     const cost=mats.map(id=>f.craft[t-1]*(art.has(id.slice(0,2)+"D")?.75:1));
     if((!gear[i]||t>gear[i].tier||pr.name==="裝備製作"&&r()<.55)&&can(mats,cost)){
       consume(mats,cost);made++;let pick=null;
       for(let draw=0;draw<(art.has(box)?2:1);draw++){const arr=Array.from({length:t+1},()=>point(r)), quality=gearScores(arr,t);if(pick===null||quality>pick.quality)pick={tier:t,arr,quality};}
       const old=(!gear[i]||pick.quality>=gear[i].quality)?gear[i]:pick;
       if(old!==pick)gear[i]=pick;
       if(old)for(const id of mats){const get=.4*f.craft[old.tier-1];stock[id]+=get;cons[id]-=get;}
     }
     if(pr.wash&&gear[i]&&rank["21N"]>=gear[i].tier){
       const wash=materialIds.slice(9), old=gear[i], lock=old.arr.flatMap((x,j)=>x>=1.10629?[j]:[]).slice(0,old.tier);
       const fee=wash.map(id=>f.wash[lock.length]*(art.has(id.slice(0,2)+"D")?.75:1));
       if(can(wash,fee)){consume(wash,fee);washed++;let best=old;
        for(let draw=0;draw<(art.has("21D")?2:1);draw++){const arr=old.arr.map((x,j)=>lock.includes(j)?x:point(r)),quality=gearScores(arr,old.tier);if(quality>best.quality)best={...old,arr,quality};}
        gear[i]=best;
       }
     }
   }
 }
 for(let d=0;d<365;d++){
  const visit=login==="週末"?d%7>=5:login==="不規律"?r()<.64:true;
  if(!visit)continue;
  const times=login==="每日兩次"?[8,20]:login==="週末"?[10]:[8];
  for(let z=0;z<times.length;z++){
   const begin=d*24+times[z],online=login==="週末"?2:.5;
   add(Math.min(f.idle,begin-last));active++;last=begin+online;
   let n=z===0?(login==="週末"?pace:Math.floor((d+1)*pace/2)-Math.floor(d*pace/2)):0;
   if(pr.name==="低頻自由"&&login!=="週末"&&d%2)n=0;
   while(n-->0&&weeks<220){
     weeks++;
     const cap=Object.values(rights).reduce((a,k)=>a+k,0), agenda=[];
     if(weeks<=4)for(const id of lead)agenda.push([id,10]);
     else for(const id of priorities)agenda.push([id,pr.name==="故事優先"?40:pr.art.some(d=>id.slice(0,2)===d.slice(0,2))?30:40]);
     for(const id of itemTargets)agenda.push([id,40]);
     for(const id of targetA)agenda.push([id,40]);
     for(const id of allItems)agenda.push([id,40]);
     const blockedSkill=priorities.map(id=>[id,Math.min(4,Math.floor(rights[id]/10))]).filter(([id,k])=>k>rank[id]);
     const doStory=cap<4800&&(weeks===1||(story+1)/(weeks+1)<pr.story||!blockedSkill.length&&weeks<=8);
     if(doStory){story++;let room=30;for(const [id,tier] of agenda){let n=Math.min(room,Math.max(0,tier-rights[id]));rights[id]+=n;room-=n;if(!room)break;}}
     else {
       study++; const gap=axes.map(()=>0);
       const goal=blockedSkill.length?blockedSkill:priorities.map(id=>[id,4]);
       for(const [id,k] of goal)for(const j of needs[id])gap[j]=Math.max(gap[j],f.thresholds[k-1]-v[j]);
       if(pr.contest&&weeks>60)gap[pr.name==="研習專精"?0:7]=Math.max(gap[pr.name==="研習專精"?0:7],16);
       const g=col.map(c=>c.v.reduce((n,x,j)=>n+Math.min(6*x,Math.max(0,gap[j]))+.01*(x&&v[j]<160?x:0),0));
       const best=g.indexOf(Math.max(...g));let ds=6;for(let i=0;i<6;i++)ds+=+(r()<.10);
       for(let j=0;j<10;j++)v[j]+=ds*col[best].v[j];
     }
     for(const id of skillIds){const q=Math.min(Math.floor(rights[id]/10),f.thresholds.filter(T=>needs[id].every(i=>v[i]>=T)).length);if(rank[id]<q){first[id+(q===1?"I":q)]=[weeks,begin];if(first.skill===undefined)first.skill=[weeks,begin];}rank[id]=q;}
     for(const id of allItems){if(rights[id]===40&&skillIds.filter(x=>x.slice(0,2)===id.slice(0,2)).every(x=>rank[x]>=3)&&!art.has(id)){art.add(id);first[id]=[weeks,begin];if(first.item===undefined)first.item=[weeks,begin];}}
     if(pr.contest&&weeks%13===0){score=pr.name==="研習專精"?v[0]:.60*v[7]+.40*v[0];best=Math.max(best,score);if(Math.round(score*100)>Math.round(N*100)){titles++;streak++;N=N+.75*(score-N)}else streak=0;}
     transactions();
     if(pr.battle&&[8,20,40,80,120,180].includes(weeks)){
       const spot=["pack","boss","mix"][(sims.length)%3],tier=Math.min(6,1+Math.floor(weeks/25));
       const usable={};for(const [slot,g] of gear.entries())if(g){for(const [k,val] of Object.entries(armorGear(g.tier,pr.wash?"tempo":"coverage",mean(g.arr))))if(affixes.find(x=>x[2]===k)[0]===["W","A","X"][slot])usable[k]=val;}
       const out=fight(P,{ranks:rank,items:[...art],gear:usable},tier,spot,(seed+weeks*17003)>>>0,preset);
       sims.push({week:weeks,k:tier,spot,win:out.end==="win",seconds:out.sec,remainingHP:out.hp});wins+=+(out.end==="win");loss+=+(out.end!=="win");
     }
     const thisP=Object.values(rank).reduce((a,b)=>a+b,0)+art.size+skins+homes+made+wins+titles;
     quiet=progress===thisP?quiet+1:0;progress=thisP;maxQuiet=Math.max(maxQuiet,quiet);
     if([8,20,40,80,120,180,220].includes(weeks))series.push({weeks,realHour:begin,credited:hours,story,study,skills:Object.values(rank).filter(x=>x).length,tiers:Object.values(rank).reduce((a,b)=>a+b,0),art:art.size,earned,cash,made,washed,skins,homes,titles,wins,loss,v:[...v]});
   }
   transactions();add(online);
  }
 }
 check(Math.abs(earned-spent-cash)<1e-5,"金錢帳不平");
 for(const id of materialIds)check(Math.abs(prod[id]-cons[id]-stock[id])<1e-5,"材料帳不平");
 return {weeks,credited:hours,logins:active,story,study,done:Object.values(rights).reduce((a,b)=>a+b,0),v,rank,art:[...art],first,stock,prod,cons,earned,spent,cash,made,washed,gear,skins,homes,titles,best,streak,wins,loss,maxQuiet,series,sims};
}
const rows=[], examples=[];
for(const p of profiles)for(const pace of [1,2,4])for(const login of ["每日一次","每日兩次","不規律","週末"]){
 const a=seeds.map(seed=>irun(p,pace,login,seed)), keys=["weeks","credited","logins","story","study","done","earned","spent","made","washed","skins","homes","titles","wins","loss","maxQuiet"];
 rows.push({name:p.name,pace,login,measure:Object.fromEntries(keys.map(k=>[k,stats(a.map(x=>x[k]))])),
 activeSkills:stats(a.map(x=>Object.values(x.rank).filter(x=>x>0).length)),IV:stats(a.map(x=>Object.values(x.rank).filter(x=>x===4).length)),art:stats(a.map(x=>x.art.length)),firstItem:stats(a.flatMap(x=>x.first.item?[x.first.item[0]]:[]))});
 if(pace===2&&login==="每日一次")examples.push({name:p.name,run:a[0]});
}
return {seeds,profiles,rows,examples};
}

function splitOutputs(B,C,P,G,s,e,n,i,v){
 const {main,sensitivity,initial,...npc}=n;
 return {"combat-candidates.json":{basis:baseRef,skills:P.p,items:P.a,nonCombat:C.non,gear:G},
 "audit.json":{basis:baseRef,formal:f,...v},
 "study-results.json":s,"economy-results.json":e,"battle-results.json":B,"integrated-results.json":i,"npc-summary.json":{...npc,initial},
 "npc-core-a.json":main.filter(x=>x.p===4),"npc-core-b.json":main.filter(x=>x.p===13),"npc-core-c.json":main.filter(x=>x.p===52),
 "npc-sensitivity-a.json":sensitivity.filter(x=>x.noise===0),"npc-sensitivity-b.json":sensitivity.filter(x=>x.noise!==0)};
}
function runAll(docs,numeric){
 const C=canonical(...docs), P=proposal(C,numeric.skills1,numeric.skills2,numeric.items), G=gearTables(C);
 const B=testBattle(P), preset=B.candidates.find(x=>x.name===B.ordered[0][0].name), v=auditV2(C,P,preset);
 const s=studyV2(C),e=economyV2(),n=npcV2(),i=integrated(C,P,preset);
 return splitOutputs(B,C,P,G,s,e,n,i,v);
}
function csvOut(files){
 const hdr="scenario,pace,login,median_game_weeks,median_credited_hours,median_story_stages,median_active_skills,median_active_artifacts,median_craft_operations,median_wash_operations,median_costumes,median_homes";
 return hdr+"\n"+files["integrated-results.json"].rows.map(x=>[x.name,x.pace,x.login,x.measure.weeks.p50,x.measure.credited.p50,x.measure.done.p50,x.activeSkills.p50,x.art.p50,x.measure.made.p50,x.measure.washed.p50,x.measure.skins.p50,x.measure.homes.p50].join(",")).join("\n")+"\n";
}

export {runAll,csvOut};
