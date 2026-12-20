// Research-only gear acquisition and literal legal progression witnesses.
import assert from 'node:assert/strict';
import {affixBaseline, sampleAffix, makeRandom, FORMAL_AFFIXES, battleCatalog, BATTLE_START} from './battle-integrated-model.mjs';

const ALL_SKILLS=battleCatalog.skills.map(s=>s.id), ALL_N=battleCatalog.nonCombat.map(s=>s.id);
const ALL_ITEMS=battleCatalog.items.map(s=>s.id);
const craftSkill={W:'20N',A:'23N',X:'27N'}, craftItem={W:'20D',A:'23D',X:'27D'};
export const inventory=Object.freeze({
 W:[['岩芯鋼','05N','05D'],['韌藤絲','12N','12D'],['隕晶砂','02N','02D']],
 A:[['耐蝕鹽','06N','06D'],['護苔絮','11N','11D'],['幻獸鱗','10N','10D']],
 X:[['偏光片','08N','08D'],['承紋坯','39N','39D'],['定彩粉','33N','33D']],
 wash:[['定相砂','03N','03D'],['映靈露','13N','13D']],
});
const recipe={iOrdinary:[1,1,1,0,'quality'],iiOrdinary:[2,2,1,0,'quality'],
 iiiFull:[3,3,1,0,'quality'], iiiIVGear:[3,4,1,0,'quality'],ivPartial:['partial',4,1,0,'quality'],
 ivInitial:[4,4,1,0,'first'],ivOrdinary:[4,4,1,0,'quality'],ivMatched:[4,4,4,0,'balanced'],
 ivWash:[4,4,4,4,'balanced'],ivHigh:[4,4,10,16,'balanced'],ivPerfect:[4,4,0,0,'ceiling'],
};
export const CURVE_LOADOUT_IDS=Object.freeze(Object.keys(recipe));
export const CURVE_LOADOUT_METHODS=Object.freeze({
 iOrdinary:'全80技 I；I階裝；每槽支付製作1次。',
 iiOrdinary:'全80技 II；II階裝；每槽支付製作1次。',
 iiiFull:'全80技 III；合法取得及啟用全40件道具；III階裝、每槽付費製作一次由合法兩件選一。',
 iiiIVGear:'64戰鬥及一般非戰鬥技能 III；僅三製作技能 IV；40道具；IV階裝，用來控制戰鬥技能階級效應。',
 ivPartial:'64戰鬥技中按固定ID交錯選32種 IV、32種 III；16非戰鬥 IV；40道具；IV階裝。',
 ivInitial:'全80技 IV及40道具；IV階固定平衡向裝備底材；每槽付費一次製作，直接接受合法兩件中的第一件，不看副詞綴或數值。',
 ivOrdinary:'同IV起始條件；每槽付費一次製作，兩件只依平均詞綴倍率選一，不另追詞綴組合或洗煉。',
 ivMatched:'每槽付費四次製作（每次合法二選一），按公開且事先固定的通用詞綴偏好選相合整件；不洗煉、不挑戰後重抽。',
 ivWash:'與 ivMatched 相同種子的製作起點；之後每槽四次付費洗煉，按已取得的公開倍率鎖至少1.07且權重至少.85的詞綴，至多兩鎖；原值／A／B整組擇一。',
 ivHigh:'每槽十次付費製作＋十六次洗煉，鎖至少1.115的高權重詞綴至多四項；取合法整組；這是投入較高的實抽策略，不保證每筆都落在同個品質區間。',
 ivPerfect:'各槽合理強力的合法固定詞綴都取理論上緣 +25%；數學上界對照，不是實抽或一般玩家養成。',
});
const axes=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
const threshold=[0,40,120,360,1080];
const baseMain={W:'dmg',A:'hp',X:'qty'};
const weight=Object.freeze({dmg:1.60,typ:.85,crit:1.05,critd:.72,mob:.90,boss:1.02,hp:1,hpp:1.12,regen:.95,dodge:.84,onkill:1.10,cd:1.42,qty:1.38,area:.95,dur:.87,speed:.7,reach:.90,dotrate:.83,summonrate:.84});
const signSalt={W:0x13d3a1a7,A:0xf1675069,X:0x9db4c383};
const types=(kind,side)=>FORMAL_AFFIXES.filter(x=>x.kind===kind&&(side==='main'?x.pool!=='副':x.pool!=='主')).map(x=>x.id);
const needKinds=['W','A','X'];
const rawQuality=x=>x.value/x.baseline;
const weights=(line)=>weight[line.id]*(line.main?1.5:1);
const score=(x,method)=>method==='quality' ? x.lines.reduce((a,t)=>a+rawQuality(t),0)/x.lines.length : x.lines.reduce((a,t)=>a+rawQuality(t)*weights(t),0);
const line=(id,rank,main,rng,max=false)=>{
 const baseline=affixBaseline(id,rank,main);
 const value=max?baseline*1.25:sampleAffix(id,rank,main,rng);
 return {id,main,baseline,value};
};
function createItem(kind,tier,rng,ceiling=false) {
 const candidates=types(kind,'sub'); assert.ok(types(kind,'main').includes(baseMain[kind]));
 if(ceiling)candidates.sort((a,b)=>weight[b]-weight[a]||a.localeCompare(b));
 const ids=Array.from({length:tier},()=>candidates.splice(ceiling?0:Math.floor(rng()*candidates.length),1)[0]);
 return {kind,tier,main:baseMain[kind],lines:[line(baseMain[kind],tier,true,rng,ceiling),...ids.map(id=>line(id,tier,false,rng,ceiling))]};
}
function reroll(item,frozen,rng) {
 return {...item,lines:item.lines.map((x,i)=>frozen.includes(i)?x:line(x.id,item.tier,x.main,rng))};
}
function choose(items,method) {
 if(method==='first')return 0;
 return items.reduce((best,item,i)=>score(item,method)>score(items[best],method)?i:best,0);
}
function cost(action,kind,rank,locked,items) {
 const base=action==='craft'?40*rank:20*(1+locked*(locked+1)/4);
 return (action==='craft'?inventory[kind]:inventory.wash).map(([material,source,discountItem])=>({material,source,original:base,paid:base*(items.includes(discountItem)?.75:1)}));
}
function witness(active,nonCombat,items) {
 const all={...active,...nonCombat};
 const max=Math.max(0,...Object.values(all));
 return {storyByRoute:Object.fromEntries([...Object.entries(all).map(([id,t])=>[id,10*t]),...items.map(id=>[id,40])]),
  attainedStudy:Object.fromEntries(axes.map(a=>[a,threshold[max]])),
  rationale:'存在性而非最短周數：各研習軸累積最高指定階門檻即可（技能另需其實際故事權限），同軸可跨院累積，不透過研習加戰力；道具都是40關且同院兩技實際≥III。'};
}
const partialSet=new Set(ALL_SKILLS.slice().sort((a,b)=>{
 const key=x=>Math.imul(Number(x.slice(0,2))+(x.endsWith('A')?100:200),0x9e3779b1)>>>0;
 return key(a)-key(b);
}).slice(0,32));
function classify(id) {
 if (id==='naked'||id.startsWith('naked:')){
  const key=id.split(':')[1];assert.ok(!key||ALL_SKILLS.includes(key),'未知單招 ID');
  return {active:key?{[key]:1}:{},nonCombat:{},items:[],tier:0,craftCount:0,washCount:0,method:'first'};
 }
 assert.ok(Object.hasOwn(recipe,id),id);
 const [skillTier,tier,craftCount,washCount,method]=recipe[id];
 const active=Object.fromEntries(ALL_SKILLS.map(a=>[a,skillTier==='partial'?(partialSet.has(a)?4:3):skillTier]));
 const nonCombat=Object.fromEntries(ALL_N.map(a=>[a,skillTier==='partial'?4:skillTier]));
 for(const id of Object.values(craftSkill))nonCombat[id]=Math.max(nonCombat[id],tier);
 const items=ALL_ITEMS.filter(id=>{
   const prefix=id.slice(0,2);
   const scoped=[...Object.entries(active),...Object.entries(nonCombat)].filter(([key])=>key.startsWith(prefix));
   return scoped.length===2&&scoped.every(([,t])=>t>=3);
 });
 return {active,nonCombat,items,tier,craftCount,washCount,method};
}
export function makeCurveLoadout(id,seed=1) {
 assert.ok(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff,'單種子須為合法32位元無號整數');
 const {active,nonCombat,items,tier,craftCount,washCount,method}=classify(id);
 const slots=[], ledger={paidCraftTransactions:0,paidWashTransactions:0,materialPaid:{},assumedRefund:0,perMaterialHours:{},record:[],theoretical:method==='ceiling'};
 const list=typeof id==='string'&&id==='ivHigh';
 const add=entry=>{
   ledger.record.push(entry);
   ledger[entry.action==='craft'?'paidCraftTransactions':'paidWashTransactions']++;
   for (const {material,source,paid} of entry.payment){
    ledger.materialPaid[material]=(ledger.materialPaid[material]??0)+paid;
    ledger.perMaterialHours[material]=ledger.materialPaid[material]/[2.5,10,20,40,80][nonCombat[source]??0];
   }
 };
 if(tier)for(const kind of needKinds){
  const craftRand=makeRandom((seed^signSalt[kind])>>>0), washRand=makeRandom((seed^signSalt[kind]^0xaed56731)>>>0);
  assert.ok(nonCombat[craftSkill[kind]]>=tier);
  let best=null;
  if (method==='ceiling')best=createItem(kind,tier,craftRand,true);
  for(let paid=0;paid<craftCount;paid++){
   const candidates=Array.from({length:items.includes(craftItem[kind])?2:1},()=>createItem(kind,tier,craftRand));
   const chosen=choose(candidates,method), item=candidates[chosen];
   add({action:'craft',kind,tier,candidates,chosen,payment:cost('craft',kind,tier,0,items)});
   if(!best||score(item,method==='first'?'quality':method)>score(best,method==='first'?'quality':method))best=item;
  }
  const initial=best;
  for(let paid=0;paid<washCount;paid++){
   assert.ok(nonCombat['21N']>=tier);
   const locks=best.lines.map((x,i)=>({i,quality:rawQuality(x),weight:weights(x)}))
     .filter(x=>x.quality>=(list?1.115:1.07)&&x.weight>=.85)
     .sort((a,b)=>b.weight*b.quality-a.weight*a.quality||a.i-b.i)
     .slice(0,list?4:2).map(x=>x.i).sort((a,b)=>a-b);
   const candidates=[best,...Array.from({length:items.includes('21D')?2:1},()=>reroll(best,locks,washRand))];
   const chosen=choose(candidates,'balanced');
   add({action:'wash',kind,tier,locks,candidates,chosen,payment:cost('wash',kind,tier,locks.length,items)});
   best=candidates[chosen];
  }
  slots.push({kind,tier,initial,selected:best});
 }
 const gear={};
 for(const slot of slots)for(const x of slot.selected.lines)gear[x.id]=(gear[x.id]??0)+x.value;
 const combat={...BATTLE_START,ranks:active,items,gear,spec:'直擊'};
 const progress=witness(active,nonCombat,items);
 return {id,seed,combat,player:combat,nonCombatRanks:nonCombat,progress,slots,ledger,counts:{
  activeByTier:[1,2,3,4].map(rank=>Object.values(active).filter(t=>t===rank).length),
  nonCombatByTier:[1,2,3,4].map(rank=>Object.values(nonCombat).filter(t=>t===rank).length),
  items:items.length,
 }};
}

