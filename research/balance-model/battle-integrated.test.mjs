import test from "node:test";
import assert from "node:assert/strict";
import {simulateBattle, BATTLE_START, FORMAL_AFFIXES, FORMAL_CAPS, effectiveGear, normalDamage,
  affixBaseline, sampleAffix, extraQuantity, makeRandom, battleSkills, makeGear} from "./battle-integrated-model.mjs";

const approx=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
const enemy=(options={})=>({hp:6,attack:0,distance:1,cd:2,reach:1,speed:0,...options});
const skills=(id="F1", opts={})=>[{id,cd:.5,range:3,area:3,tick:0,affix:"冷",role:"",aim:"",rank:Array.from({length:4},()=>[100,1,4]),...opts}];
const sim=(options={})=>simulateBattle({trace:true,player:{ranks:{F1:1},critChance:0,skills:skills()},encounter:{mobs:[],boss:enemy({type:"boss"})},...options});
const hit=r=>r.events.filter(e=>e.type==="hit"&&e.category!=="I");

test("19 項正式基準、三種主池、固定防具基礎 HP；只有四項有效硬上限",()=>{
 assert.equal(FORMAL_AFFIXES.length,19);
 assert.deepEqual(FORMAL_CAPS,{crit:.75,critd:2.5,dodge:.35,cd:.55});
 assert.deepEqual(Object.fromEntries(FORMAL_AFFIXES.map(x=>[x.id,x.base])),{
   dmg:.05,typ:.075,crit:.025,critd:.07,mob:.075,boss:.09,hp:200,hpp:.06,regen:.0018,dodge:.025,onkill:.0075,
   cd:.055,qty:.23,area:.065,dur:.08,speed:.12,reach:.07,dotrate:.085,summonrate:.085});
 assert.equal(affixBaseline("hp",1,true),200);assert.equal(affixBaseline("hp",4,true),500);
 assert.throws(()=>affixBaseline("hp",1,false),/欄位/);
 assert.throws(()=>affixBaseline("boss",1,true),/欄位/);
 assert.throws(()=>affixBaseline("speed",1,true),/欄位/);
 approx(affixBaseline("qty",4,true),1.15);
 for(const x of ["crit","critd","dmg","cd","qty","area"]){
   const legalMax=(affixBaseline(x,4,true)+affixBaseline(x,4,false))*1.25;
   assert.ok(legalMax>0);
 }
 const result=effectiveGear({crit:1,critd:10,dodge:1,cd:1,dmg:4,hpp:3,area:3,qty:9,regen:.1,typ:1.3});
 assert.equal(result.totals.crit,1.05);assert.equal(result.totals.critd,11.5);
 assert.equal(result.effective.crit,.75);assert.equal(result.effective.critd,2.5);
 assert.equal(result.effective.dodge,.35);assert.equal(result.effective.cd,.55);
 for(const k of ["dmg","hpp","area","qty","regen","typ"])assert.equal(result.effective[k],result.raw[k]);
});
test("合法裝備最高數量／範圍可越過舊上限；四鎖定數值在合法裝備上限下不被碰觸",()=>{
 const max=k=>1.25*FORMAL_AFFIXES.filter(a=>a.id===k).map(a=>(a.pool==="副"?0:affixBaseline(k,4,true))+(a.pool==="主"?0:affixBaseline(k,4,false)))[0];
 assert.ok(max("qty")>2&&max("area")>.50);
 const er=effectiveGear(Object.fromEntries(FORMAL_AFFIXES.map(a=>[a.id,max(a.id)])));
 for(const k of Object.keys(FORMAL_CAPS))assert.ok(er.totals[k]<FORMAL_CAPS[k]);
 approx(er.totals.crit,.284375);approx(er.totals.critd,2.15625);
 approx(er.effective.cd,.515625);
});
test("截斷常態均值、區間及可重現性以獨立樣本測試",()=>{
 const random=makeRandom(1908), arr=Array.from({length:24_000},()=>sampleAffix("dmg",4,true,random));
 const center=affixBaseline("dmg",4,true),mean=arr.reduce((a,b)=>a+b)/arr.length;
 assert.ok(arr.every(v=>v>=.75*center&&v<=1.25*center));
 assert.ok(Math.abs(mean/center-1)<.0025);
 const v=arr.reduce((a,b)=>a+(b-mean)**2,0)/arr.length;
 assert.ok(Math.abs(Math.sqrt(v)/center-.0822)<.0025);
 assert.deepEqual(Array.from({length:12},()=>sampleAffix("dmg",1,false,makeRandom(1))),Array.from({length:12},()=>sampleAffix("dmg",1,false,makeRandom(1))));
});
test("同區加算、跨區乘算，怪種增傷互斥且解析值與事件實扣一致",()=>{
 const g={dmg:.3,typ:.2,mob:.4,boss:.5}, player={ranks:{F1:1},skills:skills("F1",{cd:3}),gear:g,spec:"直擊",critChance:0};
 const r=sim({player,encounter:{mobs:[enemy({at:90,hp:100_000,type:"mob"})],boss:enemy({hp:100_000,type:"boss"})}});
 const sp=new Map(r.events.filter(e=>e.type==="spawn").map(e=>[e.id,e.boss]));
 for(const e of hit(r).slice(0,4)){
   const want=108*(1+.1+.2)*(1+.2)*(1+(sp.get(e.id)?.5:.4));
   approx(e.legalDamage,want);approx(e.amount,want);
   assert.ok(Math.abs(want-108*(1+.3+.2+(sp.get(e.id)?.5:.4)))>10);
 }
 approx(normalDamage({attack:108,coefficient:2,global:.3,type:.2,enemy:.5,critical:1.5,vulnerability:1.08}),108*2*1.3*1.2*1.5**2*1.08);
});
test("負向對照無普攻；HP分層公式、冷卻無舊下限、飾品技能資格",()=>{
 const g={hp:200,hpp:.06,cd:2,qty:5,area:.9}, no=sim({player:{gear:g}});
 approx(no.maxHp,(1150+200)*1.06);assert.equal(no.outcome,"timeout");assert.equal(hit(no).length,0);
 assert.equal(no.bossDeath,null);assert.equal(BATTLE_START.hp,1150);assert.equal(BATTLE_START.attack,108);
 const yes=sim({player:{ranks:{F1:1},gear:g,critChance:0,skills:skills("F1",{cd:1})},encounter:{mobs:[],boss:enemy({hp:300_000})}});
 const casts=yes.events.filter(e=>e.type==="cast").slice(0,6);
 assert.deepEqual(casts.map(e=>e.t),[90,90.5,91,91.5,92,92.5]);
 assert.equal(yes.evt.quantityEligible,0);
});
test("額外攻擊小數以每次合法生成獨立抽取，不累積、不重複滾動衍生段",()=>{
 let calls=0;
 assert.equal(extraQuantity(2,()=>{calls++;return 0;}),2);
 assert.equal(extraQuantity(1.725,()=>{calls++;return .99;}),1);
 assert.equal(extraQuantity(1.725,()=>{calls++;return .7;}),2);
 assert.equal(calls,2);
 const rng=makeRandom(99991), counts=Array.from({length:50_000},()=>extraQuantity(1.725,rng));
 const share=counts.filter(v=>v===2).length/counts.length;
 assert.ok(share>.719&&share<.731);
 assert.ok(counts.some((v,i)=>v===1&&counts[i+1]===1)); // impossible with systematic .725 carry
 const p={ranks:{"24B":4,"22A":4},gear:{qty:1.725},critChance:0};
 const r=sim({player:p,encounter:{mobs:[],boss:enemy({hp:9e6})}});
 const q=r.events.filter(e=>e.type==="quantity");
 assert.equal(q.filter(e=>e.id==="24B").length,r.cast["24B"]*5);
 assert.equal(q.filter(e=>e.id==="22A").length,r.cast["22A"]);
 assert.ok(q.every(e=>e.extras===1||e.extras===2));assert.equal(q.length,r.evt.quantityEligible);
});
test("暴擊每合法命中獨立；原值與實扣分開，終端傷不回觸發",()=>{
 const p={ranks:{F1:1},critChance:.5,skills:skills("F1",{cd:.5}),items:["08D","38D","31D","37D"]};
 const r=sim({player:p,encounter:{mobs:[enemy({at:90,hp:10_000,type:"tank"})],boss:enemy({hp:3000})},seed:99091});
 const hits=hit(r);assert.ok(hits.some(x=>x.crit)&&hits.some(x=>!x.crit));
 assert.ok(hits.some((x,i)=>x.crit!==hits[i+1]?.crit&&hits[i+1]?.t===x.t));
 assert.ok(hits.every(x=>x.amount<=x.legalDamage+1e-9));
 assert.ok(r.events.filter(e=>e.type==="kill").every(e=>e.category!=="I"||!["F1"].includes(e.source)));
});
test("同刻玩家先；最後一擊在 180.00 秒存活全滅算通關",()=>{
 const p={ranks:{F1:1},hp:200,critChance:0,skills:skills("F1",{cd:90})};
 const r=sim({player:p,encounter:{mobs:[],boss:enemy({hp:200,attack:150,cd:90})}});
 assert.equal(r.outcome,"win");assert.equal(r.time,180);assert.equal(r.bossDeath,180);assert.equal(r.hp,50);
 assert.equal(r.events.filter(e=>e.type==="hurt").length,1);
 assert.deepEqual(r.events.filter(e=>e.t===180).map(e=>e.type),["cast","hit","kill","finish"]);
 const fail=sim({player:{...p,skills:skills("F1",{cd:90.1})},encounter:{mobs:[],boss:enemy({hp:200,attack:150,cd:90})}});
 assert.equal(fail.outcome,"death");assert.equal(fail.time,180);assert.equal(fail.bossDeath,null);
});
test("混合小怪照表生成、90秒魔王、120秒停怪和全清最早門檻；1～5倍速事件一致",()=>{
 const encounter={mobs:[enemy({at:0,type:"pack"}),enemy({at:90,type:"mob"}),enemy({at:119.75,type:"tank"})],boss:enemy({type:"boss"})};
 const r=sim({encounter});
 assert.equal(r.time,120);assert.equal(r.bossDeath,90);
 assert.deepEqual(r.events.filter(e=>e.type==="spawn").map(e=>[e.t,e.boss]),[[0,false],[90,false],[90,true],[119.75,false]]);
 for(const speed of [2,3,4,5])assert.deepEqual(sim({encounter,speed}),r);
});
test("硬控來源共用遞減、強位移與硬控拒在王；緩速各保期限",()=>{
 const p={ranks:{F1:1,F2:1},items:["03D","30D"],
   skills:[...skills("F1",{cd:1,cc:"root",value:"1"}),...skills("F2",{cd:1,cc:"push",value:"2"})]};
 const r=sim({player:p,encounter:{mobs:[enemy({at:0,type:"pack",hp:2e6})],boss:enemy({hp:2e6})}});
 assert.ok(r.events.some(e=>e.type==="control"&&e.accepted&&e.control==="root"));
 assert.ok(r.events.some(e=>e.type==="control"&&!e.accepted&&e.control==="root"));
 assert.ok(r.events.some(e=>e.type==="control"&&!e.accepted&&e.control==="push"&&e.id===1));
 assert.ok(r.events.every(e=>e.type!=="control"||!e.accepted||e.id!==1));
 assert.ok(r.events.some(e=>e.type==="slow"&&e.id===1&&Math.abs(e.effective-.12)<1e-9));
});
test("投射／召喚壓力、T/S通道及傷害、承傷、治療、擊倒可從原始帳本重算",()=>{
 const player={ranks:Object.fromEntries(battleSkills.map(s=>[s.id,4])),items:Array.from({length:40},(_,i)=>String(i+1).padStart(2,"0")+"D"),gear:makeGear(4,"tempo",1.15)};
 const r=sim({player,encounter:{mobs:Array.from({length:72},(_,i)=>enemy({at:i*1.6,type:["tank","pack","caster"][i%3],hp:1800,attack:29})),boss:enemy({hp:45_000,attack:250})},seed:128});
 assert.ok(r.evt.projectilePendingPeak>0);assert.ok(r.evt.summonPeak>0);assert.ok(r.evt.pendingPeak>0);
 const ledger=new Map();let hp=r.maxHp;
 for(const e of r.events){
   if(e.type==="spawn")ledger.set(e.id,e.hp);
   if(e.type==="hit"){assert.ok(ledger.get(e.id)>0);ledger.set(e.id,ledger.get(e.id)-e.amount);approx(ledger.get(e.id),e.enemyHp);}
   if(e.type==="kill")approx(ledger.get(e.id),0);
   if(e.type==="hurt"){hp-=e.amount;approx(hp,e.hp);}
   if(e.type==="heal"){hp+=e.amount;approx(hp,e.hp);}
 }
 approx(hp,r.hp);
 assert.equal(r.events.filter(e=>e.type==="kill").length,r.killed);
 assert.ok(r.evt.P>0&&r.evt.S>0&&r.evt.T>0);
 assert.ok(r.events.every(x=>x.type!=="hit"||r.events.some(e=>e.type==="spawn"&&e.id===x.id&&e.t<=x.t)));
});


test("結構化候選確實驅動 T、S、段別時間、治療，紙偶否定詞不誤讀飾品",()=>{
 const user={ranks:{"14A":4,"35A":4,"26A":4,"09A":4},critChance:0,gear:{qty:2,cd:.25,dur:.25,summonrate:.2,dotrate:.20}};
 const r=sim({player:user,encounter:{mobs:[enemy({at:0,hp:300_000,attack:31})],boss:enemy({hp:600_000,attack:37})}});
 assert.ok(r.events.some(e=>e.type==="hit"&&e.source==="14A"&&e.category==="T"));
 assert.ok(r.events.some(e=>e.type==="hit"&&e.source==="14A"&&e.category==="P"));
 assert.ok(r.events.some(e=>e.type==="hit"&&e.source==="35A"&&e.category==="S"));
 assert.ok(r.events.some(e=>e.type==="heal"&&e.source==="09A"));
 assert.ok(r.events.some(e=>e.type==="hit"&&e.source==="26A"));
 assert.equal(r.events.filter(e=>e.type==="quantity"&&e.id==="26A").length,0);
 assert.equal(r.events.filter(e=>e.type==="quantity"&&e.id==="35A").length,r.cast["35A"]);
 assert.ok(r.evt.summonPeak>=3);
 for(const e of r.events.filter(e=>e.type==="hit"&&e.source==="26A"))assert.equal(e.category,"P");
});
test("終端溢額可完成唯一死亡，但不得重開另一份擊倒、溢額、回血或光芒",()=>{
 const player={ranks:{F1:1},items:["31D","37D","13D"],hp:200,critChance:0,gear:{onkill:.03},
   skills:skills("F1",{cd:10,rank:[[100,1,1],[100,1,1],[100,1,1],[100,1,1]]})};
 const r=sim({player,encounter:{mobs:[enemy({at:0,hp:80,distance:1,type:"mob"}),enemy({at:0,hp:10,distance:1.1,type:"pack"})],boss:enemy({hp:900_000,distance:80})}});
 const early=r.events.filter(e=>e.t===0);
 assert.equal(early.filter(e=>e.type==="kill"&&e.category==="I").length,1);
 assert.equal(early.filter(e=>e.type==="kill"&&e.category==="P").length,1);
 assert.equal(r.evt.K,1);
 assert.ok(early.some(e=>e.type==="hit"&&e.category==="I"&&e.source==="31D"));
 assert.equal(early.filter(e=>e.type==="hit"&&e.category==="I").length,1);
});
