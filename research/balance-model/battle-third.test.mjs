import assert from 'node:assert/strict';
import { test } from 'node:test';
import { simulateBattle } from './battle-third-model.mjs';

const passive = { hp:1150, attack:108, critChance:0, critDamage:1.5, ranks:{}, skills:[] };
const attack = { id:'QA', cd:1, range:50, area:0, duration:0, tick:0, cc:'-', value:'-', heal:0,
  rank:Array.from({length:4},()=>[100,1,1]), affix:'', role:'直接傷害', aim:'最近' };
const striker = { ...passive, ranks:{QA:1}, skills:[attack] };
const enemy = (type, opts={}) => ({ type, hp:1, attack:0, reach:2, speed:0, cd:1000,
  approach:0, distance:1, attackInterval:1000, ...opts });
const mob = (at, type, opts={}) => ({ ...enemy(type, opts), at });
const run = (player, mobs, boss=enemy('boss'), opts={}) =>
  simulateBattle({player, encounter:{mobs,boss}, seed:123, step:.25, trace:true, ...opts});
const events = (r, type) => r.events.filter(x=>(x.type ?? x.kind)===type);
const almost = (x,y) => assert.ok(Math.abs(x-y)<1e-7, `${x} ≠ ${y}`);

// Replay the authoritative trace independently, without using engine targeting or aggregation.
function recompute(r, playerMaxHp) {
  const live=new Map(), dead=new Set();
  let hp=playerMaxHp, spawned=0, killed=0, bossDeath=null, prev=-Infinity;
  for(const e of r.events) {
    assert.ok(e.t>=prev, 'event timestamps cannot rewind');
    prev=e.t;
    switch(e.type ?? e.kind) {
      case 'spawn':
        assert.ok(!live.has(e.id)&&!dead.has(e.id));
        live.set(e.id,e.hp);
        ++spawned;
        break;
      case 'hit':
        assert.ok(live.has(e.id), 'cannot hit absent/dead enemy');
        assert.ok(e.amount>=0);
        live.set(e.id,Math.max(0,live.get(e.id)-e.amount));
        almost(Math.max(0,e.enemyHp),live.get(e.id));
        break;
      case 'kill':
        assert.equal(live.get(e.id),0);
        live.delete(e.id);
        dead.add(e.id);
        ++killed;
        if(e.boss) bossDeath=e.t;
        break;
      case 'hurt':
        hp=Math.max(0,hp-e.amount);
        almost(e.hp,hp);
        break;
      case 'heal':
        assert.ok(hp>0,'no resurrection by healing');
        hp=Math.min(playerMaxHp,hp+e.amount);
        almost(e.hp,hp);
        break;
      case 'finish':
        almost(e.hp,hp);
        break;
    }
  }
  return { hp,spawned,killed,remaining:live.size,bossDeath };
}

test('混合小怪不等清場；魔王固定第90秒；119.75秒最後一隻可出生', () => {
  const mobs=[mob(3,'close'),mob(5,'ranged'),mob(88,'fast'),mob(119.75,'close')];
  const r=run(passive,mobs);
  assert.equal(events(r,'cast').length,0);
  assert.equal(events(r,'hit').length,0,'沒有技能不能觸發普攻');
  assert.deepEqual(events(r,'spawn').map(e=>[e.t,e.boss]),[[3,false],[5,false],[88,false],[90,true],[119.75,false]]);
  assert.equal(new Set(events(r,'spawn').filter(e=>!e.boss).map(e=>e.mobType)).size,3);
  assert.equal(r.time,180);
  assert.equal(r.remaining,5);
  assert.ok(r.at90);
  assert.ok(r.at120);
});

test('早殺魔王不結算；有未出場晚波與仍存活的小怪不能獲勝', () => {
  const r=run(striker,[mob(0,'close'),mob(105,'close'),mob(119.75,'close',{hp:1000000})]);
  assert.ok(r.bossDeath>=90&&r.bossDeath<120);
  assert.equal(r.time,180);
  assert.equal(r.remaining,1);
  const success=run(striker,[mob(1,'close'),mob(104,'close')]);
  assert.ok(success.bossDeath>=90&&success.bossDeath<120);
  assert.equal(success.time,120);
  assert.equal(success.remaining,0);
  assert.notEqual(success.outcome,r.outcome);
});

test('未出場敵人仍屬預定總數；提早死亡不能獲勝', () => {
  const r=run({...striker,hp:1},[mob(0,'danger',{attack:10,cd:.5,attackInterval:.5}),mob(119,'future')]);
  assert.ok(r.time<90);
  assert.equal(r.hp,0);
  assert.equal(events(r,'spawn').some(e=>e.boss),false);
  assert.ok(r.planned>r.spawned);
});

test('代表性戰鬥獨立重算所有敵人生死、生命與結算摘要', () => {
  const r=run(striker,[mob(1,'close',{hp:210,cd:.5,attackInterval:.5,attack:7}),
    mob(25,'fast',{hp:160}),mob(105,'late',{hp:160})],enemy('boss',{hp:350,cd:.5,attackInterval:.5,attack:9}));
  assert.ok(events(r,'hit').length>0);
  assert.ok(events(r,'hurt').length>0);
  const ledger=recompute(r,striker.hp);
  almost(ledger.hp,r.hp);
  for(const k of ['spawned','killed','remaining','bossDeath']) assert.equal(ledger[k],r[k],k);
  assert.equal(r.spawned,r.killed+r.remaining);
  assert.equal(r.planned,r.spawned);
});

test('同種子1至5倍速保留完整邏輯事件；非瀏覽器播放引擎驗收', () => {
  const mobs=[mob(0,'close',{hp:234}),mob(15.25,'fast',{hp:438}),mob(117.75,'late',{hp:303})];
  const player={...striker,critChance:.5};
  const boss=enemy('boss',{hp:711});
  const reference=run(player,mobs,boss,{speed:1});
  for(let speed=2;speed<=5;++speed) assert.deepEqual(run(player,mobs,boss,{speed}),reference);
  assert.deepEqual(run(player,mobs,boss,{speed:1}),reference);
  assert.notDeepEqual(run(player,mobs,boss,{seed:333}).events,reference.events);
});

test('同一邏輯刻先判死亡，180秒存活可決出最後一擊，逾界不處理', () => {
  const player={...striker,skills:[{...attack,range:1.5}]};
  const atDeadline={distance:91.5,speed:1,reach:0};
  const win=run(player,[],enemy('boss',atDeadline));
  assert.equal(win.outcome,'win');
  assert.equal(win.bossDeath,180);
  assert.equal(win.time,180);
  const tooLate=run(player,[],enemy('boss',{...atDeadline,distance:91.75}));
  assert.equal(tooLate.outcome,'timeout');
  assert.equal(tooLate.bossDeath,null);
  const death=run(player,[],enemy('boss',{...atDeadline,reach:1.5,attack:player.hp}));
  assert.equal(death.outcome,'death');
  assert.equal(death.time,180);
  assert.equal(death.bossDeath,null);
  assert.equal(events(death,'heal').filter(e=>e.t===180).length,0);
});

test('過截止生成與非法研究參數拒絕執行', () => {
  assert.throws(()=>run(passive,[mob(120,'late')]),/生成秒數/);
  assert.throws(()=>run(passive,[],enemy('boss'),{step:.17}),/步長/);
  assert.throws(()=>run(passive,[],enemy('boss'),{speed:6}),/倍速/);
  assert.throws(()=>run({...passive,gear:{defense:20}},[]),/詞綴/);
  assert.throws(()=>run({...passive,ranks:{notASkill:1}},[]),/技能階級/);
});

test('整齊時間的安靜夾具在0.125／0.25／0.5秒均遵守 90、120、180 邊界', () => {
  for (const step of [.125,.25,.5]) {
    const r=run(striker,[mob(3,'close'),mob(119.5,'late')],enemy('boss'),{step});
    assert.equal(r.outcome,'win');
    assert.equal(r.time,120);
    assert.equal(events(r,'spawn').find(e=>e.boss).t,90);
    assert.equal(r.remaining,0);
    assert.equal(run(passive,[],enemy('boss'),{step}).time,180);
  }
});

test('正式基礎、候選裝備生命層與爆擊分層保留', () => {
  const r=simulateBattle({encounter:{mobs:[],boss:enemy('boss')},trace:true});
  assert.equal(r.maxHp,1150);
  assert.equal(r.hp,1150);
  assert.equal(events(r,'hit').length,0);
  const stats={hp:200,hpp:.2,dmg:.1,mob:.2,boss:.3};
  const probe=run({...striker,gear:stats},[mob(0,'close',{hp:120})],enemy('boss',{hp:200}));
  almost(probe.maxHp,(1150+200)*1.2);
  assert.equal(events(probe,'hit')[0].amount,120,'trace reports actual capped damage, not overkill');
  almost(events(probe,'hit').find(e=>e.t>=90).amount,108*1.4);
  const hit=run({...striker,critChance:.75,critDamage:1.5},[],enemy('boss',{hp:14000}),{seed:48294});
  assert.deepEqual(new Set(events(hit,'hit').map(e=>e.amount)),new Set([108,162]));
});

test('候選技能實際走 T/S/治療管線；加快週期不是新增施放', () => {
  const base={...passive,skills:undefined,ranks:{'11A':1,'10A':1,'09A':1}};
  const foes=[mob(0,'fixture',{hp:1000000,attack:2,cd:1})];
  const boss=enemy('boss',{hp:1000000});
  const slow=run(base,foes,boss);
  const fast=run({...base,gear:{dotrate:.65,summonrate:.65}},foes,boss);
  assert.ok(events(slow,'hit').some(e=>e.category==='T'&&e.source==='11A'));
  assert.ok(events(slow,'hit').some(e=>e.category==='S'&&e.source==='10A'));
  assert.ok(events(slow,'heal').some(e=>e.source==='09A'));
  assert.equal(slow.evt.roots,fast.evt.roots);
  assert.ok(fast.evt.T>slow.evt.T);
  assert.ok(fast.evt.S>slow.evt.S);
});

test('控抗拒絕持續硬控；王仍可受傷；終端擊殺不能續觸或擊殺回復', () => {
  const controlled={...passive,skills:[{...attack,cc:'freeze',value:'1.5s'}],ranks:{QA:1}};
  const r=run(controlled,[mob(0,'close',{hp:1000000,attack:1,cd:.5})],enemy('boss',{hp:1000000,distance:.25}));
  assert.ok(events(r,'control').some(e=>e.accepted===true));
  assert.ok(events(r,'control').some(e=>e.accepted===false&&e.id===0));
  assert.ok(events(r,'control').some(e=>e.accepted===false&&e.id===1));
  assert.ok(events(r,'hit').some(e=>e.id===1));
  const gear={onkill:.03};
  const phantom=run({...passive,items:['02D','37D'],gear},[mob(0,'close',{attack:1,cd:.25})]);
  assert.ok(events(phantom,'kill').some(e=>e.category==='I'));
  assert.equal(events(phantom,'heal').some(e=>e.source==='onkill'),false);
  assert.equal(events(phantom,'hit').some(e=>e.source==='37D'),false);
});

test('秒表與三分區可由實際事件獨立重建所有次數與傷害', () => {
  const r=run(striker,[mob(1,'close',{hp:210,cd:.5,attack:7}),mob(91,'fast',{hp:160}),
    mob(119.75,'late',{hp:300})],enemy('boss',{hp:350,cd:.5,attack:9}));
  const sumRows=(arr,key)=>arr.reduce((a,b)=>a+b[key],0);
  const counts=(ev)=>({spawned:ev.filter(e=>e.type==='spawn').length,killed:ev.filter(e=>e.type==='kill').length,
    damage:ev.filter(e=>e.type==='hit').reduce((a,e)=>a+e.amount,0),
    taken:ev.filter(e=>e.type==='hurt').reduce((a,e)=>a+e.amount,0)});
  const include=[e=>e.t<90,e=>e.t>=90&&e.t<120,e=>e.t>=120];
  for(const [i,f] of include.entries()) {
    const tally=counts(r.events.filter(f)), seconds=r.seconds.filter((_,t)=>f({t}));
    for(const [k,v] of Object.entries(tally)) {
      almost(r.phases[i][k],v);
      almost(sumRows(seconds,k),v);
    }
  }
});
