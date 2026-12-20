// Batches 6/7: runs every declared skill/rank and paired individual item probes.
// Enemy fixtures here are controlled tests, not proposed stages or the stage-1 gate.
// Run from repository root: node research/balance-model/battle-integrated-candidate-probes.mjs [output]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {simulateBattle} from './battle-integrated-model.mjs';
const catalog=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url),'utf8'));
const flag=process.argv.includes('--edge-only');
const output=process.argv.slice(2).find(x=>x!=='--edge-only')??new URL(flag?'./battle-integrated-candidate-edge.json':'./battle-integrated-candidate-probes.json',import.meta.url);
const gear={}; // Legal, unequipped; isolate the skill/item contribution.
const seeds=[934597,776120,310419,9907121,63857942,404679012,447125512,4215560921];
const scopes=['heavy','wave','pressure'];
const scenarios={
 heavy:{small:0,enemyAttack:0,bossHp:48000,bossAttack:15,bossCd:1.5,bossDistance:3.5},
 wave:{small:44,enemyAttack:4,bossHp:26000,bossAttack:10,bossCd:2.5,bossDistance:2},
 pressure:{small:36,enemyAttack:21,bossHp:16000,bossAttack:28,bossCd:1.7,bossDistance:3},
};
const presets={
 'maySpawnBonus':{'02A':4,'10A':3,'20A':3,'37B':4},'support':{'09A':4,'36A':3,'04B':3,'26A':2},'blended':{'03A':2,'07B':4,'13A':3,'20A':4,'24B':2,'40B':3},'late':Object.fromEntries(catalog.skills.map((s,i)=>[s.id,3+(i%2)])),
};
function wave(scope,seed) {
 const config=scenarios[scope];
 const rand=i=>((Math.imul(seed^i,1664525)+1013904223)>>>0)/4294967296;
 const mobs=Array.from({length:config.small},(_,i)=>({
  at:(scope==='pressure'?2:0)+Math.floor(i/(scope==='wave'?4:3))*9+Math.floor(i%3)*.125,
  type:i%9===0?'tank':i%5===0?'caster':i%3===0?'striker':'pack',
  hp:scope==='wave'?[38,59,95,185,320][i%5]:[85,120,150,235,340][i%5],
  attack:config.enemyAttack*(1+(i%5)*.18),cd:2.4+(i%4)*.3,
  speed:1.05+(i%4)*.38,reach:i%5===0?3.2:1.2,
  distance:2.2+rand(i+1)*2.2,angle:.12+(i%4)*.21+rand(i+33)*.2,
 }));
 const boss={type:'boss',hp:config.bossHp,attack:config.bossAttack,cd:config.bossCd,speed:.5,reach:2.3,distance:config.bossDistance,angle:.31};
 return {mobs,boss};
}
function battle(id,ranks,items,scope,seed,indices={},trace=false){
 const {gearOverride,...metadata}=indices;
 const p={hp:1150,attack:108,critChance:.05,critDamage:1.5,gear:gearOverride??gear,ranks,items,spec:'直擊'};
 const result=simulateBattle({player:p,catalog,encounter:wave(scope,seed),seed,step:.125,trace});
 const {outcome,time,hp,damage,evt,cast,itemUsed,itemAttempt,peak,maxHp}=result;
 const heal=result.phases.reduce((n,x)=>n+x.heal,0);
 const taken=result.phases.reduce((n,x)=>n+x.taken,0);
 const d=Object.values(damage).reduce((n,x)=>n+x,0);
 assert.ok(Number.isFinite(d)&&d>=0&&hp>=0&&hp<=maxHp&&['win','death','timeout'].includes(outcome));
 if (id?.endsWith('D')) assert.ok(!Object.keys(itemUsed??{}).some(k=>k!==id),id);
 return {id,scope,seed,outcome,time,hp,damage:d,source:{...damage},heal,taken,cast:cast??{},itemUsed:itemUsed??{},itemAttempt:itemAttempt??{},evt,peak, ...metadata,
  ...(trace?{events:result.events}:{}),
 };
}
if(flag){
 const boss={hp:12000,attack:4,cd:4,distance:2.2,speed:.5,reach:2,angle:0};
 const mob=(i,hp=194,attack=5)=>({type:'mob',at:0,hp,attack,cd:3,distance:1.1+i*.15,speed:1,reach:1.25,angle:.16+i*.12});
 const cases=[];
 function trace(id,ranks,items,mobs){
  const r=simulateBattle({player:{ranks,items},catalog,encounter:{mobs,boss},step:.125,seed:9907121,trace:true});
  const kills=r.events.filter(x=>x.type==='kill'),I=kills.filter(x=>x.category==='I'), D=r.events.filter(x=>x.category==='I'&&x.type==='hit');
  assert.ok(!D.some(x=>x.source==null));assert.equal(kills.length,r.evt.K+I.length);
  const c={id,ranks,items,mobs,boss,seed:9907121,step:.125,outcome:r.outcome,attempt:r.itemAttempt,use:r.itemUsed,terminalHits:D.length,terminalDeaths:I.length,legalK:r.evt.K,source:r.damage,events:r.events};
  cases.push(c);return c;
 }
 const heal=trace('09D-跨線存活',{'09A':3,'09B':3},['09D'],[{...mob(0,9500,890),cd:30}]);
 const save=heal.events.find(x=>x.type==='heal'&&x.source==='09D');
 assert.ok(save);assert.equal(save.amount,138);assert.equal(save.hp,398);
 const dead=trace('09D-致死不能救回',{'09A':3,'09B':3},['09D'],[{...mob(0,9500,1300),cd:30}]);
 assert.equal(dead.outcome,'death');assert.equal(dead.use['09D'],undefined);
 const periodic=trace('02D-獨立終端',{'02A':3},['02D'],[mob(0,74),mob(1,84)]); assert.ok(periodic.use['02D']>0);
 const execute=trace('34D-處決不計原生擊倒',{'34A':3,'34B':3,'38B':1},['34D'],[mob(0),mob(1,308),mob(2,420)]);
 assert.equal(execute.use['34D'],1);assert.equal(execute.source.I,0);assert.ok(execute.source.execute>0);
 const reject=trace('30D-合法拒控',{'30A':3,'30B':3,'17A':3},['30D'],[mob(0,380),mob(1,140)]);assert.ok(reject.use['30D']>0);
 const collide=trace('06D-多靶位移',{'06A':3},['06D'],[mob(0,400),mob(1,420)]);assert.ok(collide.use['06D']>0);
 const lonely=trace('06D-單靶不假造聚撞',{'06A':3},['06D'],[mob(0,400)]);assert.equal(lonely.use['06D'],undefined);
 writeFileSync(output,JSON.stringify({basis:catalog.basis,scope:'刻意構造的邊界，不是場上自然頻率；06D 是徑向近似',cases})+'\n');
 console.log(JSON.stringify(cases.map(({id,outcome,use})=>({id,outcome,use})),null,2));
 process.exit(0);
}
const metrics=['damage','hp','time','heal','taken','peak'];
function quantize(xs){
 if(!xs.length)return null;
 xs.sort((a,b)=>a-b);
 const pick=q=>xs[Math.floor((xs.length-1)*q)];
 return {mean:xs.reduce((s,y)=>s+y,0)/xs.length,p10:pick(.1),p50:pick(.5),p90:pick(.9),min:xs[0],max:xs.at(-1)};
}
function sums(xs){
 return {n:xs.length,win:xs.filter(x=>x.outcome==='win').length,death:xs.filter(x=>x.outcome==='death').length,timeout:xs.filter(x=>x.outcome==='timeout').length,stats:Object.fromEntries(metrics.map(k=>[k,quantize(xs.map(x=>x[k]))]))};
}
const skills=[];
for (const s of catalog.skills){
 const rows=s.numeric.tiers.map(t=>{
  const configs=scopes.map(scope=>{
   const raw=seeds.map(seed=>battle(s.id,{[s.id]:t.tier},[],scope,seed));
   return {scope,...sums(raw),casts:raw.reduce((n,x)=>n+(x.cast[s.id]??0),0),raw:raw.map(({seed,outcome,time,damage,heal,taken,hp,cast,source})=>[seed,outcome,time,damage,heal,taken,hp,cast[s.id]??0,source])};
  });
  return {tier:t.tier,combination:'單招，無裝備與道具',configs};
 });
 skills.push({id:s.id,name:s.name,rows});
}
const nativeIds=Object.fromEntries(catalog.items.map(d=>[d.id,catalog.skills.filter(s=>s.id.slice(0,2)===d.id.slice(0,2)).map(s=>s.id)]));
const matchedContexts={
 '01D':['25A','33A'],'02D':[],'03D':[],'08D':['01B','07B'],'09D':['06A'],'11D':[],'13D':['25A'],'15D':['15A'],'17D':['09B','25A'],'19D':['19A','25A'],'24D':[],'25D':['25A','33A'],'30D':['04B','12A','07B'],'31D':['09B','25A'],'34D':['01B','09B'],'37D':['25A','07B'],'38D':['01B','25A'],'39D':[]
};
const items=[];
for (const d of catalog.items){
 const ids=[...new Set([...nativeIds[d.id],...(matchedContexts[d.id]??[])])];
 // Give both academy skills associated proof at III; noncombat gate does not enter battle.
 const ranks=Object.fromEntries(ids.map(id=>[id,3]));
 const scopeRows=scopes.map(scope=>{
  const pairs=seeds.map(seed=>[battle(null,ranks,[],scope,seed),battle(d.id,ranks,[d.id],scope,seed)]);
  const active=pairs.map(x=>x[1]);
  const seen=active.reduce((n,x)=>n+(x.itemUsed[d.id]??0),0);
  const attempted=active.reduce((n,x)=>n+(x.itemAttempt[d.id]??0),0);
  const delta=Object.fromEntries(metrics.map(k=>[k,quantize(pairs.map(([a,b])=>b[k]-a[k]))]));
  const tally=z=>[z.seed,z.outcome,z.time,z.damage,z.heal,z.taken,z.hp,z.itemUsed[d.id]??0,z.itemAttempt[d.id]??0,z.source.I??0];
  return {scope,n:pairs.length,seen,attempted,observedEffect:seen>0||pairs.some(([a,b])=>metrics.some(k=>a[k]!==b[k])),delta,bare:sums(pairs.map(x=>x[0])),with:sums(active),pairs:pairs.map(([a,b])=>[tally(a),tally(b)])};
 });
 items.push({id:d.id,name:d.name,ranks,enablement:'本院兩技皆實際達III階且道具故事40關；非戰鬥技能不加入戰鬥技能集合',scopes:scopeRows});
}
const combinations=Object.entries(presets).map(([id,ranks])=>{
 const all=id==='late'?catalog.items.map(x=>x.id):[];
 const scopes=['wave','pressure'].map(scope=>{
  const a=seeds.map(seed=>battle(null,ranks,all,scope,seed));
  return {scope,...sums(a),activity:{allItemsEquipped:all.length,skillsSeen:[...new Set(a.flatMap(x=>Object.keys(x.cast)))].sort(),itemsSeen:[...new Set(a.flatMap(x=>Object.keys(x.itemUsed)))].sort()},maxima:{peak:Math.max(...a.map(x=>x.peak)),maxPerTick:Math.max(...a.map(x=>x.evt.peakPerTick)),maxPending:Math.max(...a.map(x=>x.evt.pendingPeak))}};
 });
 return {id,ranks,items:all,scopes};
});
const recoveryArmor={hp:500,hpp:.15,regen:.0045,dodge:.0625,onkill:.01875};
const recoveryRanks={'09A':4,'09B':3,'36A':4,'13A':3,'38A':3,'38B':3};
const recoveryItems=['09D','13D','38D'];
const recoveryRigs=[
 ['noRecovery',{'09B':3,'13A':3,'38A':3,'38B':3},[],{}],
 ['twoSkills',recoveryRanks,[],{}],
 ['twoSkillsArmor',recoveryRanks,[],recoveryArmor],
 ['twoSkillsArmorThreeItems',recoveryRanks,recoveryItems,recoveryArmor],
];
const recovery=recoveryRigs.map(([id,ranks,items,gearOverride])=>{
 const raw=seeds.map(seed=>battle(null,ranks,items,'pressure',seed,{gearOverride}));
 return {id,ranks,items,gear:gearOverride,...sums(raw),itemUsed:Object.fromEntries(items.map(i=>[i,raw.reduce((a,x)=>a+(x.itemUsed[i]??0),0)])),raw:raw.map(x=>[x.seed,x.outcome,x.hp,x.heal,x.taken,x.damage])};
});
const total=skills.length*4*3*seeds.length+items.length*3*2*seeds.length+combinations.length*2*seeds.length+recoveryRigs.length*seeds.length;
const evidence={basis:catalog.basis,modality:'研究探針，不是正式瀏覽器、場景或戰力承諾',sourceData:'battle-integrated-candidates.json',seeds,scenarios,skills,items,combinations,recovery,total,
 legend:{soloRaw:['種子','結果','秒','傷害','治療','承傷','生命','施放數','各傷害通道'],itemPairRaw:['種子','結果','秒','傷害','治療','承傷','生命','道具生效計數','道具嘗試計數','I傷害'],itemUse:'模型實際記錄，可能僅為代理；尚無擊發證據不是正式無效果。正負差也可能源於同一種子日後走訪不同臨場事徑。',gear:'無裝備；有裝／完整壓力見逐關代理資料。每個預設以可達權限集合表示，不測固定最快開局。',coverage:'合格實際命中才可列道具結算; 原型才能確認碰撞、誘導、佈局、完整場景機制。'}};
assert.equal(skills.flatMap(x=>x.rows).length,256);
assert.equal(items.length,40);
writeFileSync(output,JSON.stringify(evidence)+'\n');
console.log(JSON.stringify({skills:skills.length,tiers:256,items:items.length,total,observedItems:items.filter(x=>x.scopes.some(s=>s.observedEffect)).map(x=>x.id),unobservedItems:items.filter(x=>x.scopes.every(s=>!s.observedEffect)).map(x=>x.id)},null,2));
