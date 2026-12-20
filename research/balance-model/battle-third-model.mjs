// Research-only radial/event proxy. This file is not the game engine.
// Candidate magnitudes, native weights and item adapters follow the historical models.mjs;
// the time gates, ledgers and battle flows below apply the third formal decision.
import { readFileSync } from "node:fs";
const {skills, gear: candidateGear} = JSON.parse(readFileSync(new URL("./combat-candidates.json", import.meta.url), "utf8"));
const defaultCaps = Object.fromEntries(candidateGear.detail.map(({id,cap})=>[id,cap??Infinity]));
const check=(x,m)=>{if(!x)throw Error(m)};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function random(seed){let x=seed>>>0||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2**32}}

export const BATTLE_START = Object.freeze({hp:1150, attack:108, critChance:.05, critDamage:1.5});
export function makeRandom(seed){return random(seed);}
export function makeGear(tier=0, mode="hybrid", quality=1, scalar=1){
 const out={}; if(!tier)return out;const set=(id,v)=>out[id]=(out[id]??0)+v;
 let w=mode==="crit"?["crit","critd","dmg","boss","typ"]:mode==="boss"?["dmg","boss","crit","critd","typ"]:["dmg","mob","typ","crit","critd"];
 let a=["hp","hpp","regen","dodge","onkill"];
 let x=mode==="tempo"?["cd","dur","dotrate","summonrate","area"]:mode==="coverage"?["area","area","qty","reach","speed"]:["qty","cd","area","reach","dur"];
 for(const slots of [w,a,x])for(let j=0;j<=tier;j++)set(slots[j],candidateGear.detail.find(z=>z.id===slots[j]).b*[1,1.5,2,2.5][tier-1]*(j===0?2:1)*quality*scalar);
 return out;
}
const detailWeights={
 "21A":[1,.24,.24,.24,.18,.18,.18],"22A":[1,.8,.64,.512,.26,.26,.26,.45],"22B":[.5,.5,.35,.35,.18,.18,.18,.18,.65],"23A":[1,.36,.36,.60],
 "24A":[1,.60,.48,.22,.22],"24B":[.24,.24,.24,.24,.24,.12,.12,.12,.12,.12],"25A":[1,.55,.28,.52],"25B":[1,.55,.42],
 "26A":[1,.45,.35,.32],"26B":[1,.58,.16,.16,.16,.16,.58],"27A":[1,.23,.23,.28,.28,.62],"28A":[1,.58,.50],"28B":[1,.48,.36,.58],
 "29A":[1,.60,.28,.28],"29B":[1,.42,.30,.58],"30A":[1,.45,.60],"30B":[1,.52,.28,.28],"31A":[1,1.05,.28,.48],
 "32A":[1,.55,.30,.30,.55],"32B":[1,.50,.26,.26,.55],"33A":[1,.16,.16,.16,.16,.24,.24,.42],"34A":[.60,1,.28,.28,.55],
 "34B":[1,.55,.42,.58],"35A":[.48,.22,.22,.22,.22,.42,.45],"35B":[1,.34,.54,.24,.24],"36B":[1,.16,.16,.16,.16,.32,.62],
 "37A":[1,.55,.45],"37B":[.34,.34,.34,.24,.24,.24,.60],"38A":[.72,.62,.32,.46],"38B":[1,.30,.28,.50],"39A":[1,.55,.20,.20,.58],
 "40A":[.21,.21,.21,.21,.21,.52,.36,.36,.65],"40B":[1,.55,.25,.25,.75]
};export const enemyTypes={
 mob:{hp:1,atk:1,speed:2.0,cd:2.6,hit:1,delay:4}, pack:{hp:.58,atk:.55,speed:2.6,cd:2.9,hit:1,delay:3},
 tank:{hp:3.1,atk:1.25,speed:1.15,cd:3.2,hit:1.2,delay:3}, striker:{hp:.78,atk:2.15,speed:2.7,cd:3.5,hit:1.1,delay:4},
 caster:{hp:1.18,atk:1.15,speed:1.75,cd:3.1,hit:3.4,delay:5}, boss:{hp:14,atk:3.8,speed:1.45,cd:2.8,hit:2.2,delay:5}
};
// Fixed encounter records separate deterministic enemy generation from combat rolls.
// For step sensitivity, exact semantic boundaries are always tick-aligned.
export function simulateBattle({player={}, encounter, seed=1, step=.25, speed=1, trace=false, timeline=trace, mode="formal"}){
 check(["formal","legacy-gate"].includes(mode),"未知戰鬥模式");
 check(Number.isFinite(step)&&step>0&&[90,120,180].every(t=>Math.abs(t/step-Math.round(t/step))<1e-8),"步長必須對齊90／120／180秒");
 check([1,2,3,4,5].includes(speed),"倍速必須為1～5");
 const legacy=mode==="legacy-gate", DT=step, q=x=>Math.max(0,Math.ceil(x/DT-1e-9)), at=tick=>Math.round(tick*DT*1e9)/1e9;
 const last=q(legacy?120:180), randomPick=random((seed^0x58d2f4ac)>>>0), placement=random((seed^0x351cc347)>>>0);
 const setup=player, G=setup.gear??{}, statValues=Object.fromEntries(Object.entries(G).map(([id,v])=>[id,Math.min(v,defaultCaps[id]??Infinity)]));
 check(Object.entries(G).every(([id,v])=>Object.hasOwn(defaultCaps,id)&&Number.isFinite(v)&&v>=0),"非法裝備詞綴");
 const stat=id=>statValues[id]??0, A=setup.attack??BATTLE_START.attack;
 const H=((setup.hp??BATTLE_START.hp)+stat("hp"))*(1+stat("hpp"));
 const crit=clamp((setup.critChance??BATTLE_START.critChance)+stat("crit"),0,.75), mult=Math.min(2.5,(setup.critDamage??BATTLE_START.critDamage)+stat("critd"));
 check(Number.isFinite(A)&&A>=0&&Number.isFinite(H)&&H>0&&Number.isFinite(crit)&&Number.isFinite(mult)&&mult>=1,"非法玩家數值");let HP=H;
 check(encounter?.boss&&Array.isArray(encounter.mobs),"情境缺少固定魔王或小怪清單");
 const ordered=encounter.mobs.map((e,i)=>({...e,input:i,boss:false})).sort((a,b)=>a.at-b.at||a.input-b.input);
 const bossAt=legacy?(encounter.legacyBossAt??0):90;
 const E=[...ordered,{...encounter.boss,at:bossAt,boss:true}].map((e,id)=>{
   check(Number.isFinite(e.at)&&e.at>=0&&e.at<=180&&(e.boss||e.at<120),"非法敵人生成秒數");
   let defaults=enemyTypes[e.boss?"boss":e.type]??enemyTypes.mob;
   const cd=e.cd??e.attackInterval??defaults.cd, reach=e.reach??defaults.hit, move=e.speed??defaults.speed;
   const d=e.distance??(e.approach!==undefined?reach+move*e.approach:10+placement()*2);
   check([e.hp,e.attack,cd,reach,move,d].every(Number.isFinite)&&e.hp>0&&e.attack>=0&&cd>0&&reach>=0&&move>=0&&d>=0,"非法敵人參數");
   let spawn=q(e.at);
   // A pre-cutoff scheduled small enemy must still arrive before the gate
   // if its fractional timestamp straddles a coarse sampling interval.
   if(!e.boss)spawn=Math.min(spawn,q(120)-1);
   return {...e,id,cd,reach,speed:move,hp:e.hp,max:e.hp,d,ang:e.angle??placement()*Math.PI*2,spawn,due:spawn,
     slow:0,slowed:0,stun:0,rooted:0,hards:[],vuln:0,marks:{},alive:true};
 });
 const spawns=E.slice().sort((a,b)=>a.spawn-b.spawn||Number(a.boss)-Number(b.boss)||a.id-b.id);
 let si=0, t=0, end=null, pending=0, peak=0, bossDeath=null, lastMobDeath=null, spawnedMobs=0, killedMobs=0;
 const active=new Map(), Q=new Map(), ids=new Set(setup.items??[]), next={}, credit={}, cast={}, itemUsed={}, itemAttempt={};
 const allowedItems=new Set(Array.from({length:40},(_,i)=>String(i+1).padStart(2,"0")+"D"));
 check([...ids].every(id=>allowedItems.has(id)),"非法道具識別碼");
 const evt={roots:0,P:0,S:0,T:0,R:0,Q:0,I:0,K:0,C:0,heal:0,miss:0,dupe:0,peakPerTick:0,pendingPeak:0};
 const dmg={P:0,S:0,T:0,I:0,execute:0};
 const ranks=setup.ranks??{}, catalog=setup.skills??skills;
 check(Object.entries(ranks).every(([id,r])=>catalog.some(s=>s.id===id)&&Number.isInteger(r)&&r>=0&&r<=4),"非法技能階級");
 const selected=catalog.filter(s=>ranks[s.id]>0).map(s=>setup.skills?{affix:"",aim:"",role:"",cc:"-",heal:0,...s}:s);let at90=null,at120=null;
 const blank=()=>({spawned:0,spawnedMobs:0,killed:0,killedMobs:0,peak:0,damage:0,taken:0,heal:0,regen:0,casts:0});
 const phases=[blank(),blank(),blank()], seconds=timeline?Array.from({length:(legacy?120:180)+1},blank):null, events=trace?[]:null;
 const record=(kind,size=1)=>{const n=at(t),p=phases[n<90?0:n<120?1:2];p[kind]+=size;if(seconds)seconds[Math.floor(n)][kind]+=size;};
 const markPeak=()=>{const n=at(t),count=active.size,p=phases[n<90?0:n<120?1:2];peak=Math.max(peak,count);p.peak=Math.max(p.peak,count);if(seconds)seconds[Math.floor(n)].peak=Math.max(seconds[Math.floor(n)].peak,count);};
 const log=(type,extra={})=>{if(events)events.push({type,t:at(t),...extra});};
 const snapshot=()=>({hp:HP,active:active.size,mobs:active.size-(E.at(-1).alive&&si>0&&E.at(-1).spawn<=t?1:0),remaining:spawns.length-si+active.size,spawned:si,planned:spawns.length});
 const val=(id,s,tag)=>s.affix.includes(tag)?stat(id):0;
 const alive=()=>Array.from(active.values());
 function select(u,n=1){
   if(n!==1)return alive().filter(e=>e.d<=u).sort((a,b)=>a.d-b.d||a.id-b.id).slice(0,n);
   let best;for(const e of active.values()){if(e.d<=u&&(!best||e.d<best.d||e.d===best.d&&e.id<best.id))best=e;}
   return best?[best]:[];
 }
 function selectRoot(s,u){
   if(/血|厚|重靶/.test(s.aim)&&!/血不足/.test(s.aim)){
     let best;for(const e of active.values())if(e.d<=u&&(!best||e.hp>best.hp||e.hp===best.hp&&e.id<best.id))best=e;
     return best;
   }
   // Dense targets approximate nearest shared lane; no runtime uses real 2D collision.
   if(/密集|密點|最密/.test(s.aim)){
     const es=alive().filter(e=>e.d<=u);let picked, top=0;
     for(const e of es){let k=0;for(const b of es) if(Math.abs(e.d-b.d)<Math.max(s.area,1.3))k++;
       if(k>top||k===top&&e.id<picked.id){top=k;picked=e;}}
     return picked;
   }
   return select(u)[0];
 }
 const push=(tm,e)=>{if(e.type==="I")check(!e.nested,"終端遞迴");if(tm>last)return;
   if(!Q.has(tm))Q.set(tm,[]);Q.get(tm).push(e);pending++;evt.pendingPeak=Math.max(evt.pendingPeak,pending);};
 const healing=(x,source)=>{if(HP<=0)return;const y=Math.min(H-HP,x);if(y>0){HP+=y;evt.heal+=y;record("heal",y);
   if(source==="regen")record("regen",y);if(events)log("heal",{amount:y,hp:HP,source});}};
 const terminal=(key,tm,hits,amount)=>{if(!ids.has(key))return;itemAttempt[key]=(itemAttempt[key]??0)+1;if(!hits.length||amount<=0)return;
   for(const e of hits)push(tm,{type:"I",enemy:e,power:amount,src:key,nested:false});};
 const from=(center,n,rad=3,skip=false)=>alive().filter(e=>(!skip||e!==center)&&Math.abs(e.d-center.d)<=rad).sort((a,b)=>Math.abs(a.d-center.d)-Math.abs(b.d-center.d)||a.id-b.id).slice(0,n);
 let lastP=null,charge=0;
 function kill(e,source,category){
   check(e.alive&&active.has(e.id),"重複或提前擊倒");e.alive=false;active.delete(e.id);e.hp=0;
   if(e.boss)bossDeath=at(t);else {killedMobs++;if(killedMobs===ordered.length)lastMobDeath=at(t);}
   record("killed");if(!e.boss)record("killedMobs");if(events)log("kill",{id:e.id,boss:e.boss,source,category});
 }
 function status(root, e, x, final=false){
   if(x.cc==="-"||x.cc==="none"||!x.value||x.value==="-")return;
   const ctrl=final?"push":x.cc,v=parseFloat(final?x.value.split("/")[1]:x.value);
   // A valid taunt requires true alternate targets, which this radial proxy lacks.
   if(ctrl==="taunt"){if(root.rank>=2&&events)log("control-unmodelled",{id:e.id,source:x.id,control:ctrl});return;}
   if((x.id==="23A"&&root.rank<3)||(x.id==="30A"&&root.rank<2)||(x.id==="30B"&&root.rank<3)||(x.id==="35A"&&root.rank<2))return;
   const token=final?"final-control":"first-control"; const ctrlKey=token+e.id;
   if(root.flags.has(ctrlKey))return;root.flags.add(ctrlKey);
   if(e.boss){evt.Q++;if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:false});terminal("30D",t,[e],.35*A);return;}
   if(/^(push|pull|fold)/.test(ctrl)){if(e.moveTick!==t){e.moveTick=t;e.d=clamp(e.d+(ctrl.startsWith("pull")?-v:v),.25,14);if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:true});}return;}
   e.hards=e.hards.filter(x=>x>=t-q(8));
   const m=[1,.5,.25,0][Math.min(3,e.hards.length)];e.hards.push(t);
   if(m<=0){evt.Q++;if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:false});terminal("30D",t,[e],.35*A);return}
   const time=t+q(Math.min(2,(v||.8)*(1+val("dur",x,"持")))*m);if(ctrl==="root")e.rooted=Math.max(e.rooted,time);else e.stun=Math.max(e.stun,time);if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:true});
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
   if(!e.alive||e.spawn>t||power<=0){evt.miss++;return;}
   const src=frame?.src;
   if(src)itemUsed[src]=(itemUsed[src]??0)+1;
   evt[type]++;
   const base=e.hp, d=Math.min(base,power);e.hp-=d;dmg[type]+=d;record("damage",d);
   const source=src??root.s.id; if(events)log("hit",{id:e.id,amount:d,enemyHp:e.hp,source,category:type,crit:frame.isCrit??false,legalDamage:power});
   if(type==="I"){if(e.hp<=0)kill(e,source,type);return;}
   const x=root.s;
   if(type==="P"){lastP={when:t,x:frame.raw,u:root.u};healing(ids.has("38D")?Math.min(.025*d,.012*H):0,"38D");if(ids.has("17D")&&(!root.flags.has("charge"))){root.flags.add("charge");if(++charge===6){charge=0;terminal("17D",t,from(e,6,3.5),.52*A);}}if(ids.has("19D"))e.marks["19D"]=t+q(4);if(ids.has("08D"))e.vuln=t+q(3); }
   if(e.hp<=0){
     kill(e,source,type);evt.K++;healing(H*stat("onkill"),"onkill");if(ids.has("13D"))healing(.016*H,"13D");
     if((e.marks["19D"]??-1)>t)terminal("19D",t,from(e,5,1.6,true),.42*A);
     if(type==="P")terminal("31D",t,from(e,1,2.25,true),Math.min(.45*Math.max(0,power-base),.9*A));
     terminal("37D",t,from(e,4,3,true),.28*A);
   } else {
     if(type==="P"&&ids.has("34D")&&!e.boss&&e.hp/e.max<(e.type==="tank"?.04:.08)){dmg.execute+=e.hp;record("damage",e.hp);if(events)log("hit",{id:e.id,amount:e.hp,enemyHp:0,source:"34D",category:"I"});kill(e,"34D","I");}
     if(e.alive&&frame.i===0)status(root,e,x);
     if(e.alive&&x.id==="07B"&&root.rank===4&&frame.i===frame.n-1&&frame.i>0&&frame.c<100)status(root,e,x,true);
   }
   nativeBurst(root,t,e,frame);
 }
 function emit(f0){
   const B=f0.root,s=B.s;
   const key=f0.c;
   let caseTargets=alive().filter(e=>e.d<=B.u);
   let pivot=f0.i===0&&B.first?.alive?B.first:s.aim.includes("最高")&&B.first?.alive?B.first:caseTargets[0];
   if(!pivot){evt.miss++;return;}
   const phase=caseTargets.filter(e=>((f0.hasArea&&Math.abs(e.d-pivot.d)<=f0.rad)||(!f0.hasArea&&Math.abs(Math.atan2(Math.sin(e.ang-pivot.ang),Math.cos(e.ang-pivot.ang)))<.8)));
   const pool=[pivot,...phase.filter(e=>e!==pivot)].slice(0,f0.cap);
   if(s.id==="38B"||s.id==="09B"){if(!B.first?.alive||!caseTargets.includes(B.first))return;}
   if(s.id==="24B"){if((B.counts.get(pivot.id)??0)>=(f0.i<5?3:5))return;B.counts.set(pivot.id,(B.counts.get(pivot.id)??0)+1)}
   let hitCount=0, top=0;
   for(let i=0;i<pool.length;i++){
     const enemy=pool[i], dkey=key+"-"+enemy.id;
     if(B.seen.has(dkey)){evt.dupe++;continue}B.seen.add(dkey);
     const category=(f0.type==="P"?"直擊":f0.type==="S"?"召喚":"持續");
     const typeCond=(setup.spec??"直擊")===category?stat("typ"):0;
     const v=stat("dmg")+typeCond+(enemy.boss?stat("boss"):stat("mob"));
     const decay=/穿|貫/.test(s.role)?.9:/連鎖|彈射/.test(s.role)?.8:1;
     const raw=f0.raw*A*(decay**i), isCrit=randomPick()<crit, amount=raw*(1+v)*(isCrit?mult:1)*(enemy.vuln>t?1.08:1);
     const actual=Math.min(enemy.hp,amount);if(actual>0){hitCount++;top=Math.max(top,actual);}
     f0.isCrit=isCrit;impact(enemy,amount,f0.type,B,f0);
   }
   if(f0.type==="P"&&hitCount>=2)terminal("01D",t,pool.filter(x=>x.alive).sort((a,b)=>b.max-a.max).slice(0,1),.36*A);
   if(f0.type==="P"&&hitCount)terminal("25D",t,from(pivot,12,2,true).filter(e=>!pool.includes(e)).slice(0,1),Math.min(.24*top,.55*A));
 } for(t=0;t<=last;t++){
   while(si<spawns.length&&spawns[si].spawn===t){
     const e=spawns[si++];active.set(e.id,e);if(!e.boss){spawnedMobs++;record("spawnedMobs");}
     record("spawned");if(events)log("spawn",{id:e.id,boss:e.boss,hp:e.hp,mobType:e.type});markPeak();
   }
   if(t===q(90))at90=snapshot();
   if(t===q(120))at120=snapshot();
   markPeak();
   if(si===E.length&&!active.size&&(legacy||t>=q(120))){end="win";break;}
   const legal=alive(); const before=evt.P+evt.S+evt.T+evt.I+evt.R+evt.roots;
   for(const e of legal){
     if(e.stun>t)continue;
     if(t>e.spawn&&e.rooted<=t)e.d=Math.max(.25,e.d-e.speed*DT*(e.slow>t?1-e.slowed:1));
     if(e.d<=e.reach&&t>=e.due){
       e.due=t+q(e.cd);
       if(e.attack===0||randomPick()<stat("dodge"))continue;
       const hp0=HP;HP=Math.max(0,HP-e.attack);evt.R++;
       const real=hp0-HP;record("taken",real);if(events)log("hurt",{id:e.id,amount:real,hp:HP});
       if(HP>0&&hp0>=.30*H&&HP<.30*H&&ids.has("09D"))healing(.12*H,"09D");
       if(real>0){terminal("24D",t,[e],Math.min(.30*real,A));if(ids.has("11D"))dot("11D",e,4,.10);}
       if(HP<=0)break;
     }
   }
   if(HP<=0){end="death";break;}
   if(t>0)healing(H*stat("regen")*DT,"regen");
   for(const [id,secs] of [["02D",10],["03D",9],["15D",10],["39D",11]]){
     if(!ids.has(id)||t%(q(secs))||!legal.length)continue;evt.C++;
     const e=select(10)[0];if(!e)continue;
     if(id==="02D"){terminal(id,t,[e],.85*A);terminal(id,t,from(e,5,2.2,true),.30*A);}
     if(id==="03D"){for(const e0 of from(e,6,2.3)){e0.slow=t+q(3);e0.slowed=.30*(e0.boss?.4:1);}}
     if(id==="15D"&&lastP&&t-lastP.when<=q(6))terminal(id,t,select(lastP.u,5),Math.min(lastP.x*.4,.85)*A);
     if(id==="39D"){terminal(id,t,from(e,4,3.5),.55*A);terminal(id,t+2,from(e,2,2,true),.23*A);}
   }
   for(const s of selected){
     let rank=setup.ranks[s.id]??0;if(!rank||t<(next[s.id]??0))continue;
     const reach=(s.range||s.area||1)*(1+val("reach",s,"距")), radius=s.area*(1+val("area",s,"範"));
     const target=selectRoot(s,reach);if(!s.heal&&!target||s.heal&&HP>=H)continue;
     const id=s.id, r={s,rank,u:reach,first:target,flags:new Set(),seen:new Set(),counts:new Map()};
     evt.roots++;record("casts");if(events)log("cast",{id,target:target?.id??null,rank});cast[id]=(cast[id]??0)+1;next[id]=t+q(Math.max(1.6,s.cd*(1-val("cd",s,"冷"))));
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
   const batch=Q.get(t)??[];
   for(let i=0;i<batch.length;i++){
     const e=batch[i];pending--;
     if(e.type==="segment")emit({...e,type:e.style});
     else if(e.type==="heal")healing(e.power,e.src);
     else {check(e.type==="I"&&!e.nested,"非法衍生入口");impact(e.enemy,e.power,"I",null,e);}
   }
   Q.delete(t);
   if(si===E.length&&!active.size&&(legacy||t>=q(120))){end="win";break;}
   evt.peakPerTick=Math.max(evt.peakPerTick,evt.P+evt.S+evt.T+evt.I+evt.R+evt.roots-before);
 }
 t=Math.min(t,last);
 const outcome=end??"timeout", time=at(t);
 if(events)log("finish",{outcome,hp:HP});
 const result={outcome,time,hp:HP,maxHp:H,healthRatio:HP/H,bossDeath,lastMobDeath,
   planned:E.length,spawned:si,killed:si-active.size,remaining:E.length-si+active.size,active:active.size,
   plannedMobs:ordered.length,spawnedMobs,killedMobs,peak,at90,at120,phases,damage:dmg,evt,cast,itemUsed,itemAttempt};
 if(timeline)result.seconds=seconds;
 if(trace)result.events=events;
 return result;
}
// Candidate archived entry point, useful for driver-side fidelity checks.
export { skills as battleSkills };
