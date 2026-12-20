// Research-only radial/event proxy. This file is not the game engine.
// Based on archival batch-three radial adapters, but uses batches 4/5/9 formal formulae.
// The event and spatial abstractions remain research proxies, not production contracts.
import { readFileSync } from "node:fs";
const legacyCatalog = JSON.parse(readFileSync(new URL("./combat-candidates.json", import.meta.url), "utf8"));
const nextCatalogPath=new URL("./battle-integrated-candidates.json",import.meta.url);
export const battleCatalog=JSON.parse(readFileSync(nextCatalogPath,"utf8"));
const {skills}=battleCatalog,{gear:candidateGear}=legacyCatalog;
const formalIds=Object.freeze(candidateGear.detail.map(({id})=>id));
export const FORMAL_CAPS=Object.freeze({crit:.75,critd:2.5,dodge:.35,cd:.55});
export const FORMAL_AFFIXES=Object.freeze(candidateGear.detail.map(({id,kind,name,b,pool})=>Object.freeze({id,kind,name,base:id==="hp"?200:b,pool,cap:FORMAL_CAPS[id]??null})));
const tierFactors=Object.freeze([1,1.5,2,2.5]);
function bounded(x,min,max){return Math.max(min,Math.min(max,x));}
export function effectiveGear(raw={},base={}){
 check(Object.entries(raw).every(([id,v])=>formalIds.includes(id)&&Number.isFinite(v)&&v>=0),"非法裝備詞綴");
 const critBase=base.critChance??BATTLE_START.critChance, critDamageBase=base.critDamage??BATTLE_START.critDamage;
 const critRaw=critBase+(raw.crit??0), critdRaw=critDamageBase+(raw.critd??0);
 const totals={...Object.fromEntries(formalIds.map(id=>[id,raw[id]??0])),crit:critRaw,critd:critdRaw};
 const effective={...totals,crit:bounded(critRaw,0,FORMAL_CAPS.crit),critd:Math.min(critdRaw,FORMAL_CAPS.critd),dodge:Math.min(totals.dodge,FORMAL_CAPS.dodge),cd:Math.min(totals.cd,FORMAL_CAPS.cd)};
 return {raw:{...raw},totals,effective};
}
export function normalDamage({attack,coefficient,global=0,type=0,enemy=0,critical=1,vulnerability=1}){
 return attack*coefficient*(1+global)*(1+type)*(1+enemy)*critical*vulnerability;
}
export function extraQuantity(value,randomDraw){
 check(Number.isFinite(value)&&value>=0,"非法額外攻擊數量");
 const whole=Math.floor(value),frac=value-whole;
 return whole+(frac>0&&randomDraw()<frac?1:0);
}
export function affixBaseline(id,tier,main=false){
 const a=FORMAL_AFFIXES.find(x=>x.id===id);check(a&&tier>=1&&tier<=4&&Number.isInteger(tier),"非法詞綴或階級");
 check(main?a.pool!=="副":a.pool!=="主","詞綴欄位不合法");
 return a.base*tierFactors[tier-1]*(main&&id!=="hp"?2:1);
}
export function sampleAffix(id,tier,main,rng){
 const b=affixBaseline(id,tier,main);let z;do{z=Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng());}while(Math.abs(z)>3);
 return b*(1+z/12);
}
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
 for(const slots of [w,a,x])for(let j=0;j<=tier;j++)set(slots[j],affixBaseline(slots[j],tier,j===0)*quality*scalar);
 return out;
}
// Same provisional source coefficients used by archival proxy. Updated structured
// candidates may override these stage values with explicit coefficientPct entries.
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
const FALLBACK_CONTROL=Object.freeze({hardWindow:8,hardMultipliers:Object.freeze([1,.5,.25,0]),bossSlowFactor:.4,displacementFactor:1,displacementMax:2,arenaEdge:14});
const BATCH_PERIODIC={
  "26B":[2,4],"36B":[1,4],"40A":[0,5],"07B":[1,3],"11A":[1,3],"35A":[1,4],"14B":[1,4],"10A":[0,4],"18A":[0,4],"20A":[0,4]
};
const SUMMON_QUANTITY=new Set(["10A","14B","18A","20A","35A"]);
const MULTI_LAUNCH={"17B":3,"24B":5,"37B":3};
export function simulateBattle({player={}, encounter, seed=1, step=.25, speed=1, trace=false, timeline=trace, mode="formal", catalog, control={}}){
 check(["formal","legacy-gate"].includes(mode),"未知戰鬥模式");
 check(Number.isFinite(step)&&step>0&&[90,120,180].every(t=>Math.abs(t/step-Math.round(t/step))<1e-8),"步長必須對齊90／120／180秒");
 check([1,2,3,4,5].includes(speed),"倍速必須為1～5");
 const legacy=mode==="legacy-gate", DT=step, q=x=>Math.max(0,Math.ceil(x/DT-1e-9)), at=tick=>Math.round(tick*DT*1e9)/1e9;
 const last=q(legacy?120:180), critRoll=random((seed^0x58d2f4ac)>>>0), placement=random((seed^0x351cc347)>>>0);
 const quantityRoll=random((seed^0x48bf4f2b)>>>0), dodgeRoll=random((seed^0x2ed428d6)>>>0);
 const rules={...FALLBACK_CONTROL,...control};
 check(Number.isFinite(rules.hardWindow)&&rules.hardWindow>0&&rules.hardMultipliers?.every(x=>x>=0&&x<=1)&&rules.hardMultipliers.length>=1
   &&rules.bossSlowFactor>=0&&rules.bossSlowFactor<=1&&rules.displacementFactor>=0&&rules.displacementFactor<=1
   &&rules.displacementMax>=0&&Number.isFinite(rules.displacementMax)&&rules.arenaEdge>=.25&&Number.isFinite(rules.arenaEdge),"非法控制候選");
 const setup=player, armor=effectiveGear(setup.gear??{},setup), stat=id=>armor.effective[id]??0, A=setup.attack??BATTLE_START.attack;
 const H=((setup.hp??BATTLE_START.hp)+stat("hp"))*(1+stat("hpp"));const crit=stat("crit"), mult=stat("critd");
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
     slows:[],stun:0,rooted:0,hards:[],vuln:0,marks:{},alive:true};
 });
 const spawns=E.slice().sort((a,b)=>a.spawn-b.spawn||Number(a.boss)-Number(b.boss)||a.id-b.id);
 let si=0, t=0, end=null, pending=0, peak=0, bossDeath=null, lastMobDeath=null, spawnedMobs=0, killedMobs=0;
 const active=new Map(), Q=new Map(), ids=new Set(setup.items??[]), next={}, cast={}, itemUsed={}, itemAttempt={};
 const allowedItems=new Set(Array.from({length:40},(_,i)=>String(i+1).padStart(2,"0")+"D"));
 check([...ids].every(id=>allowedItems.has(id)),"非法道具識別碼");
 const evt={roots:0,P:0,S:0,T:0,R:0,Q:0,I:0,K:0,C:0,heal:0,miss:0,dupe:0,peakPerTick:0,pendingPeak:0,quantityEligible:0,quantityExtras:0,projectilePendingPeak:0,summonPeak:0,unsupportedConditionalSegments:0};
 const dmg={P:0,S:0,T:0,I:0,execute:0};
 const ranks=setup.ranks??{}, actualCatalog=setup.skills??catalog?.skills??skills;
 check(Object.entries(ranks).every(([id,r])=>actualCatalog.some(s=>s.id===id)&&Number.isInteger(r)&&r>=0&&r<=4),"非法技能階級");
 const selected=actualCatalog.filter(s=>ranks[s.id]>0).map(s=>setup.skills?{affix:"",aim:"",role:"",cc:"-",heal:0,...s}:s);
 const itemCatalog=new Map((catalog?.items??battleCatalog.items).map(x=>[x.id,x.numeric??{}]));
 const N=(id,key,old)=>itemCatalog.get(id)?.[key]??old, pct=(id,key,old)=>N(id,key,old)/100;
 const noteItem=(id,kind,target=null)=>{itemUsed[id]=(itemUsed[id]??0)+1;if(events)log("item-effect",{id,kind,target});};let at90=null,at120=null;
 const blank=()=>({spawned:0,spawnedMobs:0,killed:0,killedMobs:0,peak:0,damage:0,taken:0,heal:0,regen:0,casts:0,occupied:0,samples:0,enemiesAtLastSample:0});
 const phases=[blank(),blank(),blank()], seconds=timeline?Array.from({length:(legacy?120:180)+1},blank):null, events=trace?[]:null;
 const record=(kind,size=1)=>{const n=at(t),p=phases[n<90?0:n<120?1:2];p[kind]+=size;if(seconds)seconds[Math.floor(n)][kind]+=size;};
 let idleTicks=0,idleBefore90Ticks=0,projectilePending=0,summonNext=0,qtyEvent=0;
 const summons=new Map();
 const markPeak=()=>{const n=at(t),count=active.size,p=phases[n<90?0:n<120?1:2];peak=Math.max(peak,count);p.peak=Math.max(p.peak,count);if(seconds)seconds[Math.floor(n)].peak=Math.max(seconds[Math.floor(n)].peak,count);};
 const log=(type,extra={})=>{if(events)events.push({type,t:at(t),...extra});};
 const snapshot=()=>({hp:HP,active:active.size,mobs:active.size-(E.at(-1).alive&&si>0&&E.at(-1).spawn<=t?1:0),remaining:spawns.length-si+active.size,spawned:si,planned:spawns.length});
 const hasAffix=(s,tag)=>(s.numeric?.supportedAffixes??s.affix).includes(tag);
 const val=(id,s,tag)=>hasAffix(s,tag)?stat(id):0;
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
   if(!Q.has(tm))Q.set(tm,[]);Q.get(tm).push(e);pending++;evt.pendingPeak=Math.max(evt.pendingPeak,pending);
   if(e.projectile){projectilePending++;evt.projectilePendingPeak=Math.max(evt.projectilePendingPeak,projectilePending);} };
 function slow(e,strength,durationSeconds,source){
   const effective=strength*(e.boss?rules.bossSlowFactor:1);
   if(effective<=0)return;
   const expires=t+q(durationSeconds);
   e.slows.push({strength:effective,expires});
   if(events)log("slow",{id:e.id,source,strength,effective,until:at(expires)});
 }
 function move(e,amount){
   if(e.boss||e.moveTick===t)return false;
   const after=clamp(e.d+clamp(amount*rules.displacementFactor,-rules.displacementMax,rules.displacementMax),.25,rules.arenaEdge);
   e.moveTick=t;e.d=after;return true;
 }
 function quantity(source,statValue,units){
   const result=[];
   for(let u=0;u<units;u++){
     const extras=extraQuantity(statValue,quantityRoll);evt.quantityEligible++;evt.quantityExtras+=extras;result.push(extras);
     if(events)log("quantity",{id:source,ordinal:qtyEvent++,unit:u,value:statValue,extras});
   }
   return result;
 }
 const healing=(x,source)=>{if(HP<=0)return;const y=Math.min(H-HP,x);if(y>0){HP+=y;evt.heal+=y;record("heal",y);
   if(source==="regen")record("regen",y);if(ids.has(source))noteItem(source,"heal");if(events)log("heal",{amount:y,hp:HP,source});}};
 const terminal=(key,tm,hits,amount)=>{if(!ids.has(key))return;itemAttempt[key]=(itemAttempt[key]??0)+1;if(!hits.length||amount<=0)return;
   for(const e of hits)push(tm,{type:"I",enemy:e,power:amount,src:key,nested:false});};
 const from=(center,n,rad=3,skip=false)=>alive().filter(e=>(!skip||e!==center)&&Math.abs(e.d-center.d)<=rad).sort((a,b)=>Math.abs(a.d-center.d)-Math.abs(b.d-center.d)||a.id-b.id).slice(0,n);
 let lastP=null,charge=0;
 function kill(e,source,category){
   check(e.alive&&active.has(e.id),"重複或提前擊倒");e.alive=false;active.delete(e.id);e.hp=0;
   if(e.boss)bossDeath=at(t);else {killedMobs++;if(killedMobs===ordered.length)lastMobDeath=at(t);}
   record("killed");if(!e.boss)record("killedMobs");if(events)log("kill",{id:e.id,boss:e.boss,source,category});
 }
 function status(root, e, x, final=false, explicit){
   if(!explicit&&(x.cc==="-"||x.cc==="none"||!x.value||x.value==="-"))return;
   const ctrl=explicit?.effect??(final?"push":x.cc),v=explicit?(explicit.distance??explicit.seconds):parseFloat(final?x.value.split("/")[1]:x.value);
   // A valid taunt requires true alternate targets, which this radial proxy lacks.
   if(ctrl==="taunt"){if(root.rank>=2&&events)log("control-unmodelled",{id:e.id,source:x.id,control:ctrl});return;}
   if((x.id==="23A"&&root.rank<3)||(x.id==="30A"&&root.rank<2)||(x.id==="30B"&&root.rank<3)||(x.id==="35A"&&root.rank<2))return;
   const token=explicit?("numeric-control:"+ctrl+":"):(final?"final-control":"first-control"); const ctrlKey=token+e.id;
   if(root.flags.has(ctrlKey))return;root.flags.add(ctrlKey);
   if(e.boss){evt.Q++;if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:false});terminal("30D",t,[e],pct("30D","attackPct",35)*A);return;}
   if(/^(push|pull|fold|move)/.test(ctrl)){if(move(e,ctrl.startsWith("pull")?-v:v)&&events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:true});return;}
   e.hards=e.hards.filter(x=>x>t-q(rules.hardWindow));
   const m=rules.hardMultipliers[Math.min(rules.hardMultipliers.length-1,e.hards.length)];if(m>0)e.hards.push(t);
   if(m<=0){evt.Q++;if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:false});terminal("30D",t,[e],pct("30D","attackPct",35)*A);return}
   const time=t+q(Math.min(2,(v||.8)*(1+(!explicit||explicit.affectedByDuration?val("dur",x,"持"):0)))*m);if(ctrl==="root")e.rooted=Math.max(e.rooted,time);else e.stun=Math.max(e.stun,time);if(events)log("control",{id:e.id,source:x.id,control:ctrl,accepted:true});
 }
 function nativeBurst(root,tm,e,frame){
   const id=root.s.id, meta=root.s, wood=(key,sides,n,rad)=>terminal(key,tm,from(e,n,rad),sides*A), key=id.slice(0,2)+"D";
   if(!ids.has(key))return;
   const last=frame.i===frame.n-1, first=frame.i===0;
   if(id==="04B"&&root.rank<3)return;
   const once=()=>{const k=key+(first?":f":":l");if(root.flags.has(k))return false;root.flags.add(k);return true;};
   if(id==="05A"){if(once()&&move(e,N(key,"distance",.65)))noteItem(key,"displace",e.id);return}
   if(id==="06A"){if(!e.boss&&from(e,5,.85).length>=2&&last&&once())wood(key,pct(key,"attackPct",45),N(key,"targetCap",5),N(key,"radius",1.25));return}
   if(key==="07D"&&first){dot(key,e,N(key,"ticks",3),pct(key,"attackPctPerTick",12));return}
   if(key==="10D"&&frame.type==="S"){terminal(key,tm,from(e,1,N(key,"searchRadius",2.25),true).length?from(e,1,N(key,"searchRadius",2.25),true):[e],pct(key,"attackPct",30)*A);return}
   if(key==="12D"&&first){dot(key,e,N(key,"ticks",4),pct(key,"attackPctPerTick",12));return}
   if(key==="14D"){dot(key,e,N(key,"ticks",4),pct(key,"attackPctPerTick",11));return}
   if(key==="18D"&&(frame.type==="S"||first)){wood(key,pct(key,"attackPct",28),N(key,"targetCap",2),N(key,"maxDistance",2.4));return}
   if(key==="20D"&&frame.type==="S"){terminal(key,tm,from(e,N(key,"targetCap",3),N(key,"radius",1.1),true),pct(key,"attackPct",22)*A);return}
   if(key==="21D"&&first&&once()){for(let i=0;i<N(key,"ticks",3);i++)terminal(key,tm+q(i*N(key,"tickSeconds",1)),from(e,N(key,"targetCapPerTick",6),N(key,"radius",1.45)),pct(key,"attackPctPerTick",13)*A);return}
   if(key==="23D"&&first&&once()){for(let i=0;i<N(key,"ticks",3);i++)terminal(key,tm+q(i*N(key,"tickSeconds",1)),from(e,N(key,"targetCapPerTick",6),N(key,"siteRadius",.75)*2),pct(key,"attackPctPerTick",13)*A);return}
   if(key==="26D"&&first&&once()){if(move(e,N(key,"distance",.55)))noteItem(key,"displace",e.id);return}
   if(key==="29D"){if((e.marks[key]??-1)<=t){e.marks[key]=t+q(N(key,"delaySeconds",.65));terminal(key,e.marks[key],from(e,N(key,"targetCap",5),N(key,"radius",1.45)),pct(key,"attackPct",42)*A);}return}
   if(key==="40D"){if(move(e,-N(key,"distance",.50)))noteItem(key,"displace",e.id);return}
   const params={ "04D":[.38,2,2.5],"16D":[.42,3,3],"22D":[.40,4,2.8],"27D":[.55,4,1.35],"28D":[.40,3,1.1],"32D":[.52,5,2.2],"33D":[.38,5,1.5],"35D":[.69,1,2],"36D":[.44,5,3]};
   if((last||key==="04D"&&first)&&params[key]&&once()){const [x,n,r]=params[key];if(key!=="27D"||e.d<=root.u+.8)wood(key,pct(key,"attackPct",100*x),N(key,"targetCap",n),N(key,"radius",N(key,"maxDistance",r)));}
 }
 function dot(key,e,n,x){
   if((e.marks[key]??-1)>t)return; // prototype only; does not implement continuous refresh/transfer 12D
   const gap=N(key,"tickSeconds",1);e.marks[key]=t+q(gap*n);for(let i=1;i<=n;i++)terminal(key,t+q(i*gap),[e],x*A);
 }
 function impact(e,power,type,root,frame){
   if(!e.alive||e.spawn>t||power<=0){evt.miss++;return;}
   const src=frame?.src;
   if(src)itemUsed[src]=(itemUsed[src]??0)+1;
   evt[type]++;
   const base=e.hp, d=Math.min(base,power);e.hp-=d;dmg[type]+=d;record("damage",d);
   const source=src??root.s.id; if(events)log("hit",{id:e.id,amount:d,enemyHp:e.hp,source,category:type,crit:frame.isCrit??false,legalDamage:power});
   if(type==="I"){if(e.hp<=0)kill(e,source,type);else if(source==="36D")slow(e,pct(source,"slowPct",25),N(source,"slowSeconds",1.3),source);return;}
   const x=root.s;
   if(type==="P"){lastP={when:t,x:frame.raw,u:root.u};healing(ids.has("38D")?Math.min(N("38D","actualOutgoingFraction",.025)*d,pct("38D","maxHpPercentCap",1.2)*H):0,"38D");if(ids.has("17D")&&(!root.flags.has("charge"))){root.flags.add("charge");if(++charge===N("17D","validNativeRoots",6)){charge=0;terminal("17D",t,from(e,N("17D","targetCap",6),N("17D","maxDistance",3.5)),pct("17D","attackPct",52)*A);}}if(ids.has("19D"))e.marks["19D"]=t+q(N("19D","markSeconds",4));if(ids.has("08D")){e.vuln=t+q(N("08D","durationSeconds",3));noteItem("08D","vulnerability",e.id);}; }
   if(e.hp<=0){
     kill(e,source,type);evt.K++;healing(H*stat("onkill"),"onkill");if(ids.has("13D"))healing(pct("13D","healMaxHpPct",1.6)*H,"13D");
     if((e.marks["19D"]??-1)>t)terminal("19D",t,from(e,N("19D","targetCap",5),N("19D","radius",1.6),true),pct("19D","attackPct",42)*A);
     if(type==="P")terminal("31D",t,from(e,N("31D","targetCap",1),N("31D","radius",2.25),true),Math.min(N("31D","overkillFraction",.45)*Math.max(0,power-base),pct("31D","attackPercentCap",90)*A));
     terminal("37D",t,from(e,N("37D","targetCap",4),N("37D","maxDistance",3),true),pct("37D","attackPct",28)*A);
   } else {
     if(type==="P"&&ids.has("34D")&&!e.boss&&e.hp/e.max<(e.type==="tank"?pct("34D","eliteHpBelowPct",4):pct("34D","ordinaryHpBelowPct",8))){dmg.execute+=e.hp;evt.I++;noteItem("34D","execute",e.id);record("damage",e.hp);if(events)log("hit",{id:e.id,amount:e.hp,enemyHp:0,source:"34D",category:"I"});kill(e,"34D","I");}
     if(e.alive&&frame.native){
       if(frame.controls)for(const c of frame.controls)status(root,e,x,false,c);
       else {
         if(frame.i===0)status(root,e,x);
         if(x.id==="07B"&&root.rank===4&&frame.i===frame.n-1&&frame.i>0)status(root,e,x,true);
       }
     }
   }
   nativeBurst(root,t,e,frame);
 }
 function emit(f0){
   const B=f0.root,s=B.s;
   const key=f0.c;
   if(!B.first?.alive&&f0.sameTarget)return;
   let caseTargets=alive().filter(e=>e.d<=B.u);
   let pivot=f0.i===0&&B.first?.alive?B.first:s.aim.includes("最高")&&B.first?.alive?B.first:caseTargets[0];
   if(!pivot){evt.miss++;return;}
   const phase=caseTargets.filter(e=>((f0.hasArea&&Math.abs(e.d-pivot.d)<=f0.rad)||(!f0.hasArea&&Math.abs(Math.atan2(Math.sin(e.ang-pivot.ang),Math.cos(e.ang-pivot.ang)))<.8)));
   const pool=[pivot,...phase.filter(e=>e!==pivot)].slice(0,f0.cap);
   if(f0.kind==="control"){
     for(const e of pool)for(const c of f0.controls??[])status(B,e,s,false,c);
     return;
   }
   if(s.id==="38B"||s.id==="09B"){if(!B.first?.alive||!caseTargets.includes(B.first))return;}

   let hitCount=0, top=0;
   for(let i=0;i<pool.length;i++){
     const enemy=pool[i], dkey=key+"-"+enemy.id;
     const shared=f0.sharedLimit??(s.id==="24B"?(f0.i<5?3:2):null);
     if(shared){const k=(f0.kind??(f0.i<5?"bolt":"stone"))+":"+enemy.id, seen=B.counts.get(k)??0;
       if(seen>=shared)continue;B.counts.set(k,seen+1);}
     if(B.seen.has(dkey)){evt.dupe++;continue}B.seen.add(dkey);
     const category=(f0.type==="P"?"直擊":f0.type==="S"?"召喚":"持續");
     const typeCond=(setup.spec??"直擊")===category?stat("typ"):0;
     const enemyBonus=enemy.boss?stat("boss"):stat("mob");
     const decay=f0.decay??(/穿|貫/.test(s.role)?.9:/連鎖|彈射/.test(s.role)?.8:1);
     const raw=f0.raw*A*(decay**i), isCrit=critRoll()<crit, amount=normalDamage({attack:A,coefficient:f0.raw*decay**i,global:stat("dmg"),type:typeCond,enemy:enemyBonus,critical:isCrit?mult:1,vulnerability:enemy.vuln>t?1+pct("08D","increaseDamagePct",8):1});
     const actual=Math.min(enemy.hp,amount);if(actual>0){hitCount++;top=Math.max(top,actual);}
     f0.isCrit=isCrit;impact(enemy,amount,f0.type,B,f0);
   }
   if(f0.type==="P"&&hitCount>=N("01D","minDistinctDamageTargets",2))terminal("01D",t,pool.filter(x=>x.alive).sort((a,b)=>b.max-a.max).slice(0,N("01D","targetCap",1)),pct("01D","attackPct",36)*A);
   if(f0.type==="P"&&hitCount)terminal("25D",t,from(pivot,12,N("25D","radius",2),true).filter(e=>!pool.includes(e)).slice(0,N("25D","targetCap",1)),Math.min(N("25D","actualOutgoingFraction",.24)*top,pct("25D","attackPercentCap",55)*A));
 } for(t=0;t<=last;t++){
   while(si<spawns.length&&spawns[si].spawn===t){
     const e=spawns[si++];active.set(e.id,e);if(!e.boss){spawnedMobs++;record("spawnedMobs");}
     record("spawned");if(events)log("spawn",{id:e.id,boss:e.boss,hp:e.hp,mobType:e.type});markPeak();
   }
   if(t===q(90))at90=snapshot();
   if(t===q(120))at120=snapshot();
   markPeak();
   if(si===E.length&&!active.size&&(legacy||t>=q(120))){end="win";break;}
   const legal=alive();const before=evt.P+evt.S+evt.T+evt.I+evt.R+evt.roots;
   const n=at(t), p=phases[n<90?0:n<120?1:2], second=seconds?.[Math.floor(n)];
   p.samples++;p.enemiesAtLastSample=legal.length;
   if(second){second.samples++;second.enemiesAtLastSample=legal.length;}
   if(legal.length){p.occupied++;if(second)second.occupied++;}
   else if(t<last){idleTicks++;if(n<90)idleBefore90Ticks++;}
   for(const [id,expires] of summons)if(expires<t)summons.delete(id);
   for(const e of legal){
     if(e.stun>t)continue;
     e.slows=e.slows.filter(x=>x.expires>t);
     let maxSlow=0;for(const x of e.slows)maxSlow=Math.max(maxSlow,x.strength);
     if(t>e.spawn&&e.rooted<=t)e.d=Math.max(.25,e.d-e.speed*DT*(1-maxSlow));
   }
   // Candidate ordering within the locked player-first rule: passive recovery,
   // independent clock triggers, native casts/eligible heals and queued player
   // effects; then attacks by surviving enemies. Immediate legal R reactions
   // settle after their enemy hit and before the next surviving enemy.
   if(t>0)healing(H*stat("regen")*DT,"regen");
   for(const [id,secs] of [["02D",10],["03D",9],["15D",10],["39D",11]]){
     if(!ids.has(id)||t%(q(N(id,"intervalSeconds",secs)))||!legal.length)continue;evt.C++;
     const e=select(10)[0];if(!e)continue;
     if(id==="02D"){const [core,frags]=N(id,"segments",[{attackPct:85,targetCap:1},{attackPct:30,targetCap:5,radius:2.2}]);terminal(id,t,[e],core.attackPct*A/100);terminal(id,t,from(e,frags.targetCap,frags.radius??2.2,true),frags.attackPct*A/100);}
     if(id==="03D")for(const e0 of from(e,6,N(id,"radius",2.3))){slow(e0,pct(id,"slowPct",30),N(id,"durationSeconds",3),"03D");if(!e0.boss||rules.bossSlowFactor>0)noteItem("03D","slow",e0.id);}
     if(id==="15D"&&lastP&&t-lastP.when<=q(N(id,"lookbackSeconds",6)))terminal(id,t,select(lastP.u,N(id,"targetCap",5)),Math.min(lastP.x*pct(id,"sourceBasePct",40),pct(id,"attackPercentCap",85))*A);
     if(id==="39D"){const [core,...frags]=N(id,"segments",[{attackPct:55,targetCap:4},{attackPct:23,targetCap:1},{attackPct:23,targetCap:1}]);terminal(id,t,from(e,core.targetCap,N(id,"maxDistance",3.5)),core.attackPct*A/100);const tails=from(e,frags.length,2,true);for(const [j,f] of frags.entries())if(tails[j])terminal(id,t+q(.5),[tails[j]],f.attackPct*A/100);}
   }
   for(const s of selected){
     let rank=setup.ranks[s.id]??0;if(!rank||t<(next[s.id]??0))continue;
     const reach=(s.range||s.area||1)*(1+val("reach",s,"距")), radius=s.area*(1+val("area",s,"範"));
     const target=selectRoot(s,reach);if(!s.heal&&!target||s.heal&&HP>=H)continue;
     const id=s.id, r={s,rank,u:reach,first:target,flags:new Set(),seen:new Set(),counts:new Map()};
     evt.roots++;record("casts");if(events)log("cast",{id,target:target?.id??null,rank});cast[id]=(cast[id]??0)+1;next[id]=t+Math.max(1,q(s.cd*(1-val("cd",s,"冷"))));
     if(s.heal){
       const rawCandidate=s.numeric?.tiers?.[rank-1]?.segments?.filter(x=>x.eventFamily==="heal").map(x=>({maxHpRatio:x.healMaxHpPct/100,delaySeconds:x.delaySeconds}));
       const splits=id==="36A"?[[.03,.05],[.03,.09],[.03,.04,.09],[.03,.04,.09,.04]][rank-1]:[[.08],[.12],[.11,.05],[.12,.08]][rank-1];
       const heals=rawCandidate??splits.map((x,i)=>({maxHpRatio:x,delaySeconds:i*(id==="36A"?.45:.4)}));
       heals.forEach(({maxHpRatio,delaySeconds})=>push(t+q(delaySeconds),{type:"heal",power:maxHpRatio*H,src:id}));
       if(id==="36A"&&ids.has("36D"))push(t+q(Math.max(...heals.map(x=>x.delaySeconds))),{type:"serveWave"});
       continue;
     }
     const [coeff,n0,cap]=s.rank[rank-1], tierNumeric=s.numeric?.tiers?.[rank-1], numeric=tierNumeric?.segments;
     const legacyWeights=detailWeights[id]?.slice(0,n0)??Array.from({length:n0},()=>1/n0);
     const interval=s.tick||.24, [pulseStart,pulseCount]=BATCH_PERIODIC[id]??[0,s.tick?n0:0];
     const usable=(id!=="26B"||rank>=3)&&s.tick>0, isSummon=SUMMON_QUANTITY.has(id)||s.affix.includes("召");
     const freq=usable?(isSummon?val("summonrate",s,"召"):val("dotrate",s,"頻")):0, longer=usable?val("dur",s,"持"):0;
     const launchTime=.22/(1+val("speed",s,"速"));
     const skipKeys=new Set(["killLink","dotTransfer"]);
     let native=(numeric??legacyWeights.map((w,i)=>{
       const period=usable&&i>=pulseStart&&i<pulseStart+pulseCount;
       const adjust=(id==="34A"&&rank===1&&i===1?.75:1)*(id==="38A"&&rank>=2&&i<2?1.12:1);
       return {index:i,coefficientPct:coeff*w*adjust,targetCap:cap,delaySeconds:i*interval,eventFamily:period?(isSummon?"S":hasAffix(s,"頻")?"T":"P"):"P"};
     })).filter((x,i)=>{
       if(skipKeys.has(x.kind)){evt.unsupportedConditionalSegments++;return false;}
       return (!x.everyValidRoots||cast[id]%x.everyValidRoots===0)&&(id!=="31A"||cast[id]%3===0||i===0);
     });
     const pulseNative=native.filter(x=>x.eventFamily==="S"||x.eventFamily==="T");
     const summonQuantity=numeric?s.numeric.summon?.quantityEligible:SUMMON_QUANTITY.has(id);
     const launchUnits=numeric?native.filter(x=>x.qualifiesForQuantity):native.slice(0,MULTI_LAUNCH[id]??1);
     const repeated=hasAffix(s,"數")?quantity(id,val("qty",s,"數"),summonQuantity?(s.numeric?.summon?.initialCount??1):launchUnits.length):[];
     let tag=0,lastOffset=0;
     function schedule(segment,copy=0,offset=null){
       const {coefficientPct,targetCap,delaySeconds,eventFamily,kind}=segment,index=segment.index;
       const periodic=eventFamily==="S"||eventFamily==="T";
       const projectile=hasAffix(s,"速")&&(numeric?/projectile|penetration|chain|bounce|split|sameTarget|return/i.test(kind)||id==="20A"&&eventFamily==="S":true);
       const tm=q((projectile?launchTime:0)+(offset??(periodic?delaySeconds/(1+freq):delaySeconds)));
       lastOffset=Math.max(lastOffset,tm);
       const controls=tierNumeric?.controlEffects.filter(c=>c.segmentIndex===index||c.segmentKind===kind);
       push(t+tm,{type:"segment",root:r,i:index,n:native.length,raw:coefficientPct/100,cap:targetCap??cap,rad:radius,hasArea:radius>0,c:tag++,style:eventFamily==="control"?"P":eventFamily??"P",
         native:copy===0,controls,projectile:projectile&&tm>0,kind,decay:numeric?(segment.decay??1):undefined,
         sameTarget:kind==="sameTarget",sharedLimit:segment.sharedRootTargetLimit??segment.sharedRootTargetLimitByKind});
     }
     native.forEach(x=>schedule(x));
     if(summonQuantity){
       const repeats=repeated.reduce((acc,v)=>acc+v,0);
       for(let z=0;z<repeats;z++)native.filter(x=>numeric?x.quantityBySummonSpawn:x.eventFamily==="S").forEach(x=>schedule(x,z+1));
     } else if(repeated.length){
       repeated.forEach((count,i)=>{const seg=launchUnits[i];if(seg)for(let z=0;z<count;z++)schedule(seg,z+1);});
     }
     if(pulseNative.length&&(freq||longer)){
       const extra=Math.floor(pulseNative.length*((1+freq)*(1+longer)-1)+1e-9);
       const lastPulse=Math.max(...pulseNative.map(x=>x.delaySeconds/(1+freq))), sample=pulseNative[0];
       for(let j=0;j<extra;j++){
         const offset=lastPulse+(j+1)*interval/(1+freq);
         schedule(sample,1,offset);
         if(summonQuantity)for(let z=0;z<repeated.reduce((acc,v)=>acc+v,0);z++)schedule(sample,z+2,offset);
       }
     }
     if(summonQuantity){
       for(let z=0;z<(s.numeric?.summon?.initialCount??1)+repeated.reduce((acc,v)=>acc+v,0);z++)summons.set(summonNext++,t+lastOffset);
       evt.summonPeak=Math.max(evt.summonPeak,summons.size);
     }
   }
   const batch=Q.get(t)??[];if(!Q.has(t))Q.set(t,batch);
   let cursor=0;
   function drain(){
     for(;cursor<batch.length;cursor++){
       const e=batch[cursor];pending--;if(e.projectile)projectilePending--;
       if(e.type==="segment")emit({...e,type:e.style});
       else if(e.type==="heal")healing(e.power,e.src);
       else if(e.type==="serveWave"){
         const source="36D", reach=N(source,"maxDistance",3), cap=N(source,"targetCap",5);
         terminal(source,t,select(reach,cap),pct(source,"attackPct",44)*A);
       }
       else {check(e.type==="I"&&!e.nested,"非法衍生入口");impact(e.enemy,e.power,"I",null,e);}
     }
   }
   drain();
   for(const e of legal){
     if(!e.alive||e.stun>t||e.d>e.reach||t<e.due)continue;
     e.due=t+q(e.cd);if(e.attack===0||dodgeRoll()<stat("dodge"))continue;
     const hp0=HP;HP=Math.max(0,HP-e.attack);evt.R++;
     const real=hp0-HP;record("taken",real);if(events)log("hurt",{id:e.id,amount:real,hp:HP});
     if(HP<=0){end="death";break;}
     if(hp0>=pct("09D","triggerMaxHpPct",30)*H&&HP<pct("09D","triggerMaxHpPct",30)*H&&ids.has("09D"))healing(pct("09D","healMaxHpPct",12)*H,"09D");
     terminal("24D",t,[e],Math.min(N("24D","actualIncomingFraction",.30)*real,pct("24D","attackPercentCap",100)*A));if(ids.has("11D"))dot("11D",e,N("11D","ticks",4),pct("11D","attackPctPerTick",10));
     drain();
   }
   if(end==="death")break;
   Q.delete(t);
   if(si===E.length&&!active.size&&(legacy||t>=q(120))){end="win";break;}
   evt.peakPerTick=Math.max(evt.peakPerTick,evt.P+evt.S+evt.T+evt.I+evt.R+evt.roots-before);
 }
 t=Math.min(t,last);
 const outcome=end??"timeout", time=at(t);
 if(events)log("finish",{outcome,hp:HP});
 const result={outcome,time,hp:HP,maxHp:H,healthRatio:HP/H,bossDeath,lastMobDeath,
   planned:E.length,spawned:si,killed:si-active.size,remaining:E.length-si+active.size,active:active.size,
   plannedMobs:ordered.length,spawnedMobs,killedMobs,peak,at90,at120,phases,damage:dmg,evt,cast,itemUsed,itemAttempt,
   idleSeconds:idleTicks*DT,idleBefore90Seconds:idleBefore90Ticks*DT,catalogBasis:catalog?.basis??battleCatalog.basis};
 if(timeline)result.seconds=seconds;
 if(trace)result.events=events;
 return result;
}
// Candidate archived entry point, useful for driver-side fidelity checks.
export { skills as battleSkills };
