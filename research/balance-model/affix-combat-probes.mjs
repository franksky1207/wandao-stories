// Research pair tests, not actual game play, and not a balance search.
// node research/balance-model/affix-combat-probes.mjs [pinned plan] > output.json
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {parseAffixes,slotRows} from "./affix-formal-audit.mjs";
import {simulateBattle,battleCatalog,FORMAL_CAPS,affixBaseline,effectiveGear,normalDamage,extraQuantity} from "./battle-integrated-model.mjs";
const md=fs.readFileSync(process.argv[2]??new URL("../../遊戲玩法構想.md",import.meta.url),"utf8");
const {all,caps}=parseAffixes(md);
assert.equal(battleCatalog.basis,"981ae82f43e8009b2af19a8cbc5e98c512d4145c");
const dependencies=Object.fromEntries(['battle-integrated-model.mjs','battle-integrated-candidates.json'].map(p=>[p,createHash('sha256').update(fs.readFileSync(new URL(p,import.meta.url))).digest('hex')]));
assert.deepEqual(FORMAL_CAPS,caps);
for(const r of all) {
 for(const tier of [1,2,3,4]){
  const isMain=r.mainOnly, m=[0,1,1.5,2,2.5][tier];
  assert.ok(Math.abs(affixBaseline(r.id,tier,isMain)-r.b*m)<1e-9);
 }
}
const seedFrom=i=>Math.imul(i+4800,0x045d9f3b)>>>0;
const rng=seed=>()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2**32;};
const tests=513;
for(let i=0;i<tests;i++){
 const r=rng(seedFrom(i)),f=r(),q=(i%20)+r(),d=r(), A=108, coeff=f*2, global=r()*2,type=r()*2,enemy=r()*2,critical=1+r(),vulnerability=1+r();
 const expected=(A*coeff)*(1+global+type+enemy+global*type+global*enemy+type*enemy+global*type*enemy)*critical*vulnerability;
 assert.ok(Math.abs(normalDamage({attack:A,coefficient:coeff,global,type,enemy,critical,vulnerability})-expected)<1e-9);
 assert.equal(extraQuantity(q,()=>d),Number(d<q-Math.floor(q))+Math.floor(q));
 const gear={dmg:4+r(),hp:r()*49999,cd:r()+.55,critd:1+r(),crit:r()+.75,dodge:.35+r(),qty:232+r(),area:4+r()};
 const effective=effectiveGear(gear);
 for(const k of Object.keys(caps))assert.equal(effective.effective[k],caps[k]);
 for(const k of ["dmg","hp","qty","area"])assert.equal(effective.effective[k],gear[k]);
 assert.deepEqual(effective.raw,gear);
}
const fixed = {weapon: {main:"dmg",sec:["dmg","crit","typ","boss"]},
 armor: {main:"hp",sec:["hpp","regen","dodge","onkill"]},
 accessory: {main:"cd",sec:["qty","area","dotrate","summonrate"]}};
function setup(focus,grade,tier){
 const gear={},parts={};
 for(const slot of Object.keys(fixed)){
  const ar=slotRows(all,slot,tier,1);
  const has=ar.filter(a=>focus.slot!==slot||a.main===focus.id||a.sec.includes(focus.id));
  assert.ok(has.length);
  const choice=has.toSorted((a,b)=>cost(a)-cost(b))[0];
  function cost(row){ const f=fixed[slot];return Number(f.main!==row.main)*2+row.sec.filter(k=>!f.sec.includes(k)).length;}
  parts[slot]={main:choice.main,secondary:choice.sec};
  for(const [id,v] of Object.entries(choice.sum))gear[id]=v*(id!==focus.id?1:grade);
 }
 return {gear,parts};
}
const baseScenarios=[
 {id:"潮群空間",type:"直擊",ranks:{"06A":4,"17B":4,"21A":4,"24B":4,"25A":4},n:66,hp:1850,attack:100,H:17000,A:175},
 {id:"遠排召喚",type:"召喚",ranks:{"10A":4,"14B":4,"18A":4,"20A":4,"35A":4},n:32,hp:1720,attack:98,H:26000,A:145},
 {id:"混群持傷",type:"持續",ranks:{"07B":4,"11A":4,"36A":4,"36B":4,"40A":4},n:48,hp:1550,attack:96,H:24000,A:163},
 {id:"單體重王",type:"直擊",ranks:{"01B":4,"09A":4,"09B":4,"38B":4,"40B":4},n:26,hp:1650,attack:101,H:48000,A:190}
];
const scenarios=[...baseScenarios,...baseScenarios.map(x=>({...x,id:x.id+"邊界",hp:x.hp*1.50,attack:x.attack*1.55,H:x.H*1.90,A:x.A*1.55}))];
const seeds=Array.from({length:32},(_,i)=>seedFrom(i));
const sample = (d,seed)=>{
 const r=rng(seed^721893), type=d.id==="遠排召喚"?"caster":d.id==="單體重王"?"tank":"mob";
 const mobs=Array.from({length:d.n},(_,i)=>({type:i%3===0?"pack":type,at:Math.max(0,116*(i+r()*.65)/d.n),
   hp:d.hp*(.7+.6*r())*(i%3===0?.58:1),attack:d.attack*(.8+.4*r())*(i%3===0?.65:1),
   distance:5+7*r(),angle:r()*Math.PI*2}));
 return {mobs,boss:{hp:d.H,attack:d.A,distance:9,angle:1}};
};
function select(x){const z=x.damage, s=x.phases;return [
 x.outcome,x.time,x.hp/x.maxHp,z.P+z.S+z.T+z.I+z.execute,x.peak,
 s.reduce((a,v)=>a+v.taken,0),s.reduce((a,v)=>a+v.heal,0),
 x.evt.S,x.evt.T,x.evt.P,x.evt.roots,x.bossDeath
 ];}
const fields=["outcome","time","endHpRatio","totalRealDamage","peakEnemies","totalTaken","totalHeal","S","T","P","roots","bossDeath"];
const quant=(a,p)=>a.toSorted((x,y)=>x-y)[Math.floor((a.length-1)*p)];
function wilson(k,n){
 const p=k/n,z=1.959963984540054,D=1+z*z/n,m=(p+z*z/(2*n))/D;
 const h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/D;
 return [Math.max(0,m-h),Math.min(1,m+h)].map(x=>+x.toFixed(6));
}
const paired=[];
for(const f of all) for(const d of scenarios){
 const l=setup(f,.75,4),h=setup(f,1.25,4);
 for(const id of Object.keys(l.gear))if(id!==f.id)assert.equal(l.gear[id],h.gear[id]);
 assert.deepEqual(l.parts,h.parts);
 const raw=seeds.map(seed=>{
  const encounter=sample(d,seed);const base={ranks:d.ranks,items:[],spec:d.type};
  return [select(simulateBattle({seed,encounter,player:{...base,gear:l.gear}})),
   select(simulateBattle({seed,encounter,player:{...base,gear:h.gear}}))];
 });
 const compare=Object.fromEntries(fields.slice(1).map((f,k)=>{
  const dd=raw.filter(([a,b])=>a[k+1]!=null&&b[k+1]!=null).map(([a,b])=>+(b[k+1]-a[k+1]).toFixed(6));
  return [f,dd.length?{n:dd.length,min:Math.min(...dd),p10:quant(dd,.1),p50:quant(dd,.5),p90:quant(dd,.9),max:Math.max(...dd),
   mean:+(dd.reduce((a,b)=>a+b,0)/dd.length).toFixed(6)}:null];
 }));
 const wins=[0,1].map(i=>raw.filter(p=>p[i][0]==="win").length);
 paired.push({affix:f.id,scenario:d.id,gearParts:h.parts,low:l.gear[f.id],high:h.gear[f.id],wins,wilson95:wins.map(x=>wilson(x,raw.length)),n:raw.length,
   sameOutcome:raw.filter(([a,b])=>a[0]===b[0]).length, lowOnly:raw.filter(([a,b])=>a[0]==='win'&&b[0]!=='win').length, highOnly:raw.filter(([a,b])=>b[0]==='win'&&a[0]!=='win').length,compare,raw});
}
console.log(JSON.stringify({basis:"981ae82f43e8009b2af19a8cbc5e98c512d4145c",provenFormulaChecks:tests,dependencies,fields,seeds,scenarios,
 assumptions:"IV 三槽同種同值的比較，只令合法單詞綴由下緣升至上緣；四種配置各測基準與加壓邊界。研究檔的高低值不是取得機率；先到結果天花板時只比較中間事件、血線及時間。無共通道具；配裝及技能在正式可解鎖。不代表真人/瀏覽器。",
 arenas:paired.length,runs:paired.length*2*seeds.length,paired}));
