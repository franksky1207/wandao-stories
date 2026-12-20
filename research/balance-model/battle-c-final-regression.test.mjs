import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateBattle, normalDamage, effectiveGear, extraQuantity, battleCatalog } from './battle-precision-model.mjs';
import { makeDenseEncounter } from './battle-dense-curves.mjs';
import { makeCurveLoadout } from './curve-loadouts.mjs';

const approx=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`${a} vs ${b}`);
const foe=(opts={})=>({hp:1e8,attack:0,type:'mob',speed:0,distance:1,reach:1,cd:6,...opts});
const seg=(index,eventFamily='P',delaySeconds=0,qualifiesForQuantity=false,kind='direct')=>({index,eventFamily,delaySeconds,qualifiesForQuantity,kind,coefficientPct:100,targetCap:1});
const skill=(id,{segments=[seg(0)], cd=1000, tick=0, affix='', controls=[],...rest}={})=>({
 id, cd, tick, affix, range:3, area:0, role:'', aim:'最近', cc:'-', value:'-', heal:0,
 rank:Array.from({length:4},()=>[100,1,1]),
 numeric:{tiers:Array.from({length:4},()=>({segments,controlEffects:controls}))},...rest});
const play=(skills,options={})=>{
 const {mobs=[foe({at:0})],boss=foe({type:'boss',distance:99}),gear={},seed=67881,speed=1,step=.125,critChance=0,hp=1150,items=[],ranks=Object.fromEntries(skills.map(x=>[x.id,1]))}=options;
 return simulateBattle({player:{skills,ranks,gear,hp,critChance,items},encounter:{mobs,boss},seed,speed,step,trace:true,timeline:true});
};
const of=(r,t)=>r.events.filter(e=>e.type===t);
const ownXor=(seed,salt)=>{let i=(seed^salt)>>>0||1;return()=>{i^=i<<13;i^=i>>>17;i^=i<<5;return (i>>>0)/4294967296;};};

test('R09：每次合法命中獨立暴擊、數量依合法原生發射獨立，兩條亂數流互不消耗',()=>{
 const seed=67881, p=skill('FX',{cd:2.137,affix:'數',segments:[seg(0,'P',0,true,'projectile'),seg(1,'P',.27,false,'sameTarget'),seg(2,'P',.51,true,'projectile')]});
 const prob=.5, value=1.725;
 const qtyOn=play([p],{seed,critChance:prob,gear:{qty:value}});
 const noCrit=play([p],{seed,gear:{qty:value}});
 assert.deepEqual(of(qtyOn,'quantity'),of(noCrit,'quantity'));
 const qty=of(qtyOn,'quantity'), casts=of(qtyOn,'cast'), all=of(qtyOn,'hit');
 // Formula checked with a separate xorshift stream and exact observed ordinal.
 const qr=ownXor(seed,0x48bf4f2b), cr=ownXor(seed,0x58d2f4ac);
 assert.equal(qty.length,2*casts.length);
 for(const [i,e] of qty.entries()){assert.equal(e.ordinal,i);assert.equal(e.extra??e.extras,1+Number(qr()<.725));}
 for(const e of all){assert.equal(e.crit,cr()<prob);approx(e.legalDamage,e.crit?162:108);}
 assert.equal(qtyOn.evt.quantityExtras,qty.reduce((a,e)=>a+e.extras,0));
 assert.deepEqual(of(play([skill('FY',{cd:2.137})],{gear:{qty:value}}),'quantity'),[]);
 for(const [value,u,want] of [[0,.1,0],[1.725,.724999,2],[1.725,.725001,1],[2,0,2]])assert.equal(extraQuantity(value,()=>u),want);
});

test('R09：同區詞綴先加算再跨區乘算，普通／王不疊、類型命中才套用',()=>{
 const mob=foe({at:0,hp:700}),boss=foe({type:'boss',hp:700,distance:1});
 const base=skill('FZ',{cd:.719});
 const g={dmg:.1+.2,typ:.2,mob:.3,boss:.4};
 const r=play([base],{gear:g,mobs:[mob],boss});
 const hits=of(r,'hit');
 assert.ok(hits.some(e=>e.id===0)&&hits.some(e=>e.id===1));
 for(const e of hits)approx(e.legalDamage,108*(1+.1+.2)*(1+.2)*(1+(e.id===0?.3:.4)));
 assert.notEqual(normalDamage({attack:108,coefficient:1,global:.3,type:.2,enemy:.4}),108*(1+.3+.2+.4));
 const capped=effectiveGear({crit:1,critd:2,cd:.8,dodge:.7,qty:3.725,hpp:.9});
 assert.deepEqual(['crit','critd','cd','dodge','qty','hpp'].map(k=>capped.effective[k]),[.75,2.5,.55,.35,3.725,.9]);
 const dot=skill('FD',{tick:1,affix:'頻',segments:[seg(0,'T')]});
 approx(of(play([dot],{gear:g,mobs:[mob]}),'hit')[0].legalDamage,108*1.3*1.3);
});

test('R09：冷卻、DoT、召喚與控制到期使用絕對邏輯時間，互斥頻率詞綴',()=>{
 const cd=skill('FC',{cd:.8137,affix:'冷'});
 const dot=skill('FD',{tick:.7,affix:'頻',segments:[seg(0,'T',.27),seg(1,'T',.97),seg(2,'T',1.67)]});
 const summon=skill('FS',{tick:.7,affix:'召',segments:[seg(0,'S',.27),seg(1,'S',.97),seg(2,'S',1.67)]});
 const r=play([cd,dot,summon],{gear:{cd:.2,dotrate:.3,summonrate:.5}});
 const casts=of(r,'cast').filter(e=>e.id==='FC');
 for(const [i,e] of casts.entries())approx(e.t,i*.65096);
 const times=(id,category)=>of(r,'hit').filter(e=>e.source===id&&e.category===category).slice(0,3).map(e=>e.t);
 for(const [i,t] of times('FD','T').entries())approx(t,(.27+i*.7)/1.3,1e-9);
 for(const [i,t] of times('FS','S').entries())approx(t,(.27+i*.7)/1.5,1e-9);
 const stun={...skill('XX'),numeric:undefined,cc:'stun',value:'.631234567'};
 const stunned=play([stun],{mobs:[foe({at:0,attack:1,cd:.37125})],hp:10000});
 assert.deepEqual(of(stunned,'hurt').slice(0,4).map(e=>e.t),[.631234567,1.002484567,1.373734567,1.744984567]);
});

test('R09：180秒同刻先結算玩家；死亡後延時治療不能復活',()=>{
 const p=skill('FF',{cd:90,affix:''}), boss=foe({type:'boss',hp:200,distance:1,attack:150,cd:90});
 const yes=play([p],{mobs:[],boss,hp:200});
 assert.deepEqual(yes.events.filter(e=>e.t===180).map(e=>e.type),['cast','hit','kill','finish']);
 assert.equal(yes.outcome,'win');assert.equal(yes.hp,50);
 const no=play([{...p,cd:90.000000001}],{mobs:[],boss,hp:200});
 assert.equal(no.outcome,'death');assert.equal(no.time,180);
 const healing=skill('FH',{heal:1,segments:[{index:0,eventFamily:'heal',delaySeconds:2,healMaxHpPct:75}]});
 const fatal=play([healing],{hp:100,mobs:[foe({at:0,attack:61,cd:1})],items:['09D']});
 assert.equal(fatal.time,1);assert.equal(fatal.outcome,'death');assert.equal(fatal.hp,0);assert.equal(of(fatal,'heal').length,0);
 const healOK=play([healing],{hp:125,mobs:[foe({at:0,attack:50,cd:20})]});
 assert.equal(of(healOK,'heal')[0].t,of(healOK,'cast')[0].t+2);assert.equal(of(healOK,'heal')[0].amount,50);assert.equal(of(healOK,'heal')[0].hp,125);
});

test('R09：密集C曲線事件紀錄、1–5倍速與觀測解析度不改權威結果',()=>{
 const stage=120,seed=67881;
 const encounter=makeDenseEncounter(stage,seed,'C');
 const player=makeCurveLoadout('ivPartial',seed).combat;
 const run=(speed,step)=>simulateBattle({player,encounter,seed,trace:true,timeline:true,speed,step,catalog:battleCatalog});
 const logical=({observation,...x})=>x;
 const base=run(1,.125);
 for(let speed=2;speed<=5;speed++)assert.deepEqual(logical(run(speed,[.0625,.25,.5,.07][speed-2])),logical(base));
 const spawns=of(base,'spawn'), kills=of(base,'kill'), hits=of(base,'hit');
 assert.ok(encounter.mobs.length>100&&spawns.length>60);
 assert.equal(new Set(spawns.map(e=>e.id)).size,spawns.length);
 assert.equal(new Set(kills.map(e=>e.id)).size,kills.length);
 assert.equal(kills.length,base.killed);
 assert.equal(base.spawned,base.active+base.killed);
 assert.equal(base.planned,base.killed+base.remaining);
 assert.equal(hits.length,base.evt.appliedHits);
 assert.equal(hits.length,base.phases.reduce((a,b)=>a+b.hits,0));
 assert.ok(base.evt.pendingPeak>0&&base.evt.projectilePendingPeak>0&&base.evt.summonPeak>0);
 assert.ok(base.events.every((e,i,a)=>i===0||a[i-1].t<=e.t));
 assert.equal(base.events.at(-1).type,'finish');
 assert.equal(base.events.at(-1).outcome,base.outcome);
 if(base.outcome==='win')assert.ok(base.time>=120&&base.time<=180&&base.hp>0&&base.remaining===0);
 assert.equal(base.evt.effectiveRoots,base.phases.reduce((a,b)=>a+b.effectiveRoots,0));
 for(const e of hits.filter(k=>k.category==='I'))assert.notEqual(e.crit,true,'terminal effects never crit');
});
