// Formal presentation is read-only, not a second combat/economy authority.
// This contract compares all authored entries against the owning catalogs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalog,skillAffixSupport,FORMAL_AFFIXES,affixBaseline} from '../../src/battle/engine/catalog.mjs';
import {ACQUISITION_TARGETS} from '../../src/progression/acquisition.mjs';
import {MATERIAL_RATE,GOLD_RATE,CRAFT_MATERIAL_COST,WASH_MATERIAL_COST,PRODUCTION_SKILL_BY_RESOURCE} from '../../src/progression/economy.mjs';
import {getAbilityPresentation as ability,getAffixPresentation as affix,formatAffixValue} from '../../src/progression/ability-presentation.mjs';
import early from '../../src/progression/ability-copy-01-20.mjs';
import late from '../../src/progression/ability-copy-21-40.mjs';
const root = new URL('../../',import.meta.url);
const iconIndex = JSON.parse(fs.readFileSync(new URL('assets/ui/icons/icon-index.json',root),'utf8'));
const format=x=>new Intl.NumberFormat('zh-TW',{maximumFractionDigits:8}).format(x);
const pct=x=>format(x)+'%';
const fields=p=>[...p.fields,...p.details?.rows??[]];
const allText=p=>[p.description,...p.type,...fields(p).flatMap(f=>[f.label,f.value,f.note??'']),...p.details?.rules??[]].join(' ');
const nameByFamily={P:'直擊',S:'召喚',T:'持續'};
const roman=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const assertProjection=(p,key)=>{
 assert.ok(p.description?.trim()&&p.description.length<=60,key+' natural compact basic text');
 assert.ok(p.type.length&&p.fields.length,key+' missing category/core fields');
 assert.ok(fields(p).every(f=>f.label&&typeof f.value==='string'&&f.value.trim()&&!/NaN|undefined|Infinity/.test(f.value)),key+' bad field');
 const labels=fields(p).map(f=>f.label);assert.equal(new Set(labels).size,labels.length,key+' repeated field labels');
 for (const r of p.details?.rules??[]) assert.notEqual(r,p.description,key+' duplicate summary');
 assert.equal(new Set(p.affixes).size,p.affixes.length,key+' repeated affix');
 assert.doesNotMatch(allText(p),/原生序列|合法靶|係數包絡|同根|權威事件/,key+' engineering terms in player copy');
 if(p.details) assert.ok(p.details.rows?.length||p.details.rules?.length,key+' no-content disclosure');
};
const field=(p,label)=>fields(p).find(f=>f.label===label);
test('all 379 introductions, unique copy, formal acquisition keys, exact icon authority (320/40/19)',()=>{
 const skillTargets=ACQUISITION_TARGETS.filter(x=>x.kind==='skill');
 const itemTargets=ACQUISITION_TARGETS.filter(x=>x.kind==='fragment'&&x.stage===1);
 const expected=[...skillTargets.map(x=>x.id),...itemTargets.map(x=>x.abilityId)].sort();
 assert.deepEqual(Object.keys({...early,...late}).sort(),expected);
 assert.equal(Object.keys(early).length+Object.keys(late).length,360);
 assert.equal(skillTargets.length,320);assert.equal(itemTargets.length,40);assert.equal(FORMAL_AFFIXES.length,19);
 const keys=new Set();
 for(const t of [...skillTargets,...itemTargets]){
  const p=ability(t.abilityId,t.stage);assertProjection(p,t.id);assert.equal(p.name,t.name);
  if(t.kind==='skill')assert.equal(t.description,p.description,t.id+' shared quest copy');
  const icon=iconIndex.items.find(x=>x.abilityName===t.name&&x.academy===t.academyId&&(t.kind==='fragment'?x.type==='item-icon':x.tier===t.stage));
  assert.ok(icon,t.id+' missing existing icon');assert.equal(p.icon,icon.path,t.id+' wrong tier icon');
  assert.ok(fs.existsSync(new URL(p.icon,root)),t.id+' missing asset');keys.add(p.id+'-'+p.tier);
 }
 for(const a of FORMAL_AFFIXES){keys.add('affix-'+a.id);for(const tier of [1,2,3,4])assertProjection(affix(a.id,tier),a.id+'-'+tier)}
 assert.equal(keys.size,379);
 for(const fragment of ACQUISITION_TARGETS.filter(t=>t.kind==='fragment')){
  assert.equal(fragment.description,fragment.stage<4?'集齊四片後永久生效。':ability(fragment.abilityId).description,fragment.id+' activated only at four fragments');
 }
});
test('256 actual combat tiers expose positive family, actual per-tier affixes, individual base damage/heal coefficients and legal targeting/cooldown',()=>{
 const names=(ids)=>ids.map(id=>affix(id).name);
 const byTier=[0,0,0,0],counts={};
 for(const s of catalog.skills){
  const p=ability(s.id,s.tier),meta=skillAffixSupport(s.id,s.tier);
  const key=s.effectId;
  const positive=s.segments.filter(x=>x.coefficientPct>0&&nameByFamily[x.eventFamily]);
  const damage=[...new Set(positive.map(x=>nameByFamily[x.eventFamily]))];
  assert.deepEqual(p.type,damage.length?damage:['治療'],key+' damage family classification');
  const expected=[...(damage.length?names(['dmg','crit','critd','mob','boss','onkill']):[]),...(damage.includes('直擊')?names(['typ']):[]),...names(meta.specialAffixIds)];
  assert.deepEqual([...p.affixes].sort(),expected.sort(),key+' per-tier actual support');
  if(damage.includes('直擊'))byTier[s.tier-1]++;
  assert.equal(field(p,'冷卻')?.value,format(s.cd)+' 秒',key+' cooldown');
  if(s.range>0)assert.equal(field(p,'基礎距離')?.value,format(s.range)+' 單位',key+' range');
  else assert.equal(field(p,'基礎距離'),undefined,key+' zero targeting range');
  if(s.numeric.summon){
   assert.equal(field(p,'召喚數量')?.value,s.numeric.summon.initialCount+' 隻',key+' min summon count');
   assert.equal(field(p,'協戰時間')?.value,format(s.numeric.summon.lifespanCandidateSeconds)+' 秒',key+' actual lifetime');
  }
  const supplied=fields(p).map(x=>x.value);
  // Compare one value per distinct segment coefficient; math's conditional total
  // is accompanied by individual stage values. No raw envelope is asserted as hit total.
  for(const seg of s.segments){
   const v=seg.eventFamily==='heal'?seg.healMaxHpPct:seg.coefficientPct;
   if(v>0)assert.ok(supplied.includes(pct(v)),key+' missing actual segment coefficient '+v);
  }
  if(damage.length>1){
   // Every base or detailed damage-family row is labeled with its family.
   for(const family of damage)assert.ok(fields(p).some(f=>f.note?.includes(family+'傷害')),key+' ambiguous mixed damage '+family);
  }
  const k=damage.slice().sort().join('/')||'heal';counts[k]=(counts[k]??0)+1;
 }
 assert.deepEqual(byTier,[57,60,61,62]);
 assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),256);
});
test('64 production tiers use economy authority; wash cost by number locked, not gear stage',()=>{
 const bySkill=Object.fromEntries(Object.entries(PRODUCTION_SKILL_BY_RESOURCE).map(([r,s])=>[s,r]));
 for(const s of catalog.nonCombat)for(let tier=1;tier<=4;tier++){
  const p=ability(s.id,tier),resource=bySkill[s.id];
  if(resource){const gold=resource==='gold',rate=gold?GOLD_RATE:MATERIAL_RATE;assert.equal(field(p,gold?'每小時收入':'每小時產量').value,format(rate[tier])+(gold?' 金錢':' 份'));assert.ok(field(p,'未習得時').value.startsWith(format(rate[0])+' '));}
  else if(s.id==='21N'){
   assert.equal(field(p,'可洗煉階級').value,tier===1?'Ⅰ階':'Ⅰ～'+roman[tier-1]+'階');
   for(let locks=0;locks<=tier;locks++)assert.equal(field(p,'鎖定 '+locks+' 項').value,format(WASH_MATERIAL_COST[locks])+' 份');
  }else{
   assert.equal(field(p,'本階每種材料').value,format(CRAFT_MATERIAL_COST[tier])+' 份');assert.equal(field(p,'主／副詞綴').value,'1／'+tier+' 項');
  }
 }
});
test('40 item effects independent of fragment tier; all noncombat discounts and candidate-choice benefits present',()=>{
 let discounts=0,craft=0,wash=0;
 for(const s of catalog.items){
  const p=ability(s.id,1);assert.deepEqual(ability(s.id,4),p,s.id+' item must not gain separate fragment effect');
  assert.ok(!p.type.some(x=>['直擊','召喚','持續'].includes(x)),s.id+' item not a skill damage family');
  assert.deepEqual(p.affixes,[],s.id+' no misleading source affix list');
  // Independently walk numeric source for every meaningful damage, heal,
  // debuff, execute threshold and ratio. Every positive value must appear
  // in either a concise field or genuinely relevant detail, not just a tag.
  const numericPercentages=[];
  function walk(o){for(const [k,v] of Object.entries(o??{})){
    if(v&&typeof v==='object')walk(v);
    else if(typeof v==='number'&&v>0&&/(attackPct|PctPerTick|maxHpPct|sourceBasePct|attackPercentCap|triggerMaxHpPct|healMaxHpPct|increaseDamagePct|slowPct|HpBelowPct|Fraction|maxHpPercentCap)/i.test(k)){
     numericPercentages.push([k,/Fraction/i.test(k)?v*100:v]);
    }
  }}
  walk(s.numeric);
  const visible=[...allText(p).matchAll(/([0-9]+(?:\.[0-9]+)?)%/g)].map(m=>Number(m[1]));
  for(const [k,v] of numericPercentages)assert.ok(visible.some(n=>Math.abs(n-v)<1e-8),s.id+' omitted authority '+k+' '+v);
  const nc=s.numeric.noncombat;
  if(nc.kind==='costDiscount'){discounts++;
   assert.ok(fields(p).some(f=>f.value===pct(nc.fraction*100)),s.id+' omitted noncombat discount');
   assert.ok(p.type.some(x=>x.endsWith('加成')),s.id+' omitted noncombat category');
   if(nc.resource)assert.ok(allText(p).includes(nc.resource),s.id+' wrong material');
   else assert.match(allText(p),/住宅.*造型|造型.*住宅/);
  }else if(nc.kind==='craftChoice'){craft++;assert.match(allText(p),/二選一/);assert.match(allText(p),/意外中斷.*第一件/);}
  else if(nc.kind==='washChoice'){wash++;assert.match(allText(p),/三選一|兩組新數值/);assert.match(allText(p),/意外中斷.*原|中斷.*保留原/);}
 }
 assert.deepEqual([discounts,craft,wash],[12,3,1]);
});
test('19 affixes x four tiers: exact weights, legal slot, distinction between baseline and rolled actual',()=>{
 for(const a of FORMAL_AFFIXES)for(let tier=1;tier<=4;tier++){
  const p=affix(a.id,tier),expected=a.id==='hp'?' 點':a.id==='qty'?'':'%';
  for(const [main,label] of [[true,'主詞綴基準'],[false,'副詞綴基準']]){
   if(main&&a.pool==='副'||!main&&a.pool==='主'){assert.equal(field(p,label),undefined);continue;}
   const val=affixBaseline(a.id,tier,main),factor=expected==='%'?100:1;
   assert.equal(field(p,label).value,format(val*factor)+expected);
   assert.equal(formatAffixValue(a.id,val),format(val*factor)+expected);
   assert.equal(formatAffixValue(a.id,val*.875),format(val*.875*factor)+expected);
  }
  if(a.cap)assert.ok(fields(p).some(f=>/上限/.test(f.label)&&f.value===pct(a.cap*100)));
 }
 const direct=affix('typ',4);assert.equal(direct.name,'直擊傷害');assert.match(direct.description,/不加成召喚、持續或道具/);
});
