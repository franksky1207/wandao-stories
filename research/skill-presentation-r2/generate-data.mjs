// Research-only projection. The numbers are read from the current authority; only the
// representative copy and layout are candidates. No player service is imported or written.
import fs from 'node:fs';
import { catalog, skill, FORMAL_AFFIXES, affixBaseline } from '../../src/battle/engine/catalog.mjs';
import { ACQUISITION_TARGETS } from '../../src/progression/acquisition.mjs';
import { MATERIAL_RATE, CRAFT_MATERIAL_COST, WASH_MATERIAL_COST } from '../../src/progression/economy.mjs';
const here=new URL('./',import.meta.url), root=new URL('../../',here);
const axes=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const doc=JSON.parse(fs.readFileSync(new URL('assets/ui/icons/icon-index.json',root),'utf8'));
const icons=doc.items.filter(x=>x.abilitySourceKey).reduce((a,x)=>(a[/^\d\d[ABND]$/.test(x.abilitySourceKey)?x.abilitySourceKey:x.academy+'N']??=[],a[/^\d\d[ABND]$/.test(x.abilitySourceKey)?x.abilitySourceKey:x.academy+'N'][(x.tier??1)-1]=x.path,a),{});
const groups=new Map();for(const t of ACQUISITION_TARGETS){if(!groups.has(t.abilityId))groups.set(t.abilityId,[]);groups.get(t.abilityId).push(t)}
// Three discrete percentage decimal places are enough for this sample; any rounding is signaled.
const fmt=(v,max=2)=>new Intl.NumberFormat('zh-TW',{maximumFractionDigits:max}).format(v);
const num=(v,max=2)=>Math.abs(v-Number(v.toFixed(max)))>1e-8?'約 '+fmt(v,max):fmt(v,max);
const pct=(v)=>num(v)+'%';
const sec=v=>num(v)+' 秒';
const dist=v=>num(v)+' 單位';
const field=(label,value,note)=>({label,value,...(note?{note}:{})});
const names={P:'直擊',S:'召喚',T:'持續'};
const affixes=['直擊傷害','冷卻縮減','作用距離'];
const classify=s=>[...new Set(s.segments.filter(x=>['P','S','T'].includes(x.eventFamily)&&x.coefficientPct>0).map(x=>names[x.eventFamily]))];
const groupKinds={weapon:'武器',armor:'防具',accessory:'飾品'};
function skillSample(id,t){
 const s=skill(id,t),xs=s.segments,parts=classify(s),base=[field('冷卻',sec(s.cd)),...(s.range?[field('攻擊距離',dist(s.range))]:[])],segment=(x,label)=>({label,value:pct(x.coefficientPct),note:[names[x.eventFamily],x.delaySeconds?sec(x.delaySeconds)+'後':'起手',x.targetCap>1?'最多 '+x.targetCap+' 名':'單體'].join('・')});
 if(id==='01A'){
  const x=xs[0],main=[field(t===4?'去程首擊':'首擊傷害',pct(x.coefficientPct)),...(t===4?[field('折返首擊',pct(xs[1].coefficientPct))]:[]),field('每條路徑',x.targetCap+' 名敵人以內')];
  return {description:['向最近敵人切出直線。','向最近敵人切出貫穿直線。','以折線攻擊側方敵人。','切出貫穿折線，稍後沿原路反斬。'][t-1],fields:[...main,...base],type:parts,details:t===1?null:{heading:'穿透與折返',rows:xs.map((x,i)=>({label:i?'折返後續目標':'去程後續目標',value:Array.from({length:x.targetCap-1},(_,j)=>pct(x.coefficientPct*Math.pow(x.decay,j+1))).join('／'),note:i?sec(x.delaySeconds)+' 後反斬':'依命中順序遞減'})),rules:['按命中順序，每名敵人的倍率為上一名的 '+pct(x.decay*100)+'（不含其他加成）。',...(t===4?['敵人仍在折返路徑中，才可能再被打中。']:[])]},affixes};
 }
 if(['01B','09B'].includes(id)){
  const label=id==='01B'?'落印':'切割',sum=xs.reduce((a,x)=>a+x.coefficientPct,0);
  return {description:id==='01B'?(xs.length===1?'鎖定目前生命最高的敵人，落下一枚重印。':'鎖定目前生命最高的敵人，依序落印；目標倒下時可轉向附近敵人。'):(xs.length===1?'切割目前生命最高的敵人。':'切割目前生命最高的敵人，再補擊原目標。'),type:parts,fields:[field(xs.length===1?'單次傷害':'全段命中合計',pct(sum),xs.length===1?undefined:'同一敵人、各段全中'),...(xs.length>1?[field('攻擊段數',xs.length+' 段')]:[]),...base],details:xs.length>1?{heading:'各段傷害',rows:xs.map((x,i)=>segment(x,label+' '+(i+1))),rules:[id==='01B'?'原目標倒下，後續可轉向其最後位置 2.4 單位內最近的敵人；找不到則該印不命中。':'後續補擊不會轉移至其他敵人。',...(id==='01B'&&t===4?['末印倍率固定，不複製前兩印的實際暴擊傷害。']:[])]}:null,affixes};
 }
 if(id==='09A'){
  const sum=xs.reduce((a,x)=>a+x.healMaxHpPct,0);
  return {description:'自己受傷時自動回復生命，不會復活。',type:['治療'],fields:[field(xs.length===1?'回復量':'合計最多回復',pct(sum),'最大生命值'),...base],details:xs.length>1?{heading:'各段療傷',rows:xs.map((x,i)=>({label:'回復 '+(i+1),value:pct(x.healMaxHpPct),note:x.delaySeconds?sec(x.delaySeconds)+'後、仍存活且未滿血':'立即回復'})),rules:[]}:null,affixes:['冷卻縮減']};
 }
 if(id==='10A'){
  const bites=xs.filter(x=>x.eventFamily==='S'),extra=xs.filter(x=>x.eventFamily==='P'),summon=s.numeric.summon;
  return {description:'召喚獵獸自行接近敵人、撕咬協戰。'+(extra.length?'離場前追加攻擊。':''),type:parts,fields:[field('獵獸數量',summon.initialCount+' 隻'),field('協戰時間',sec(summon.lifespanCandidateSeconds)),field('每次咬擊',pct(bites[0].coefficientPct),'召喚傷害'),...base],details:{heading:'獵獸攻擊',rows:[{label:'咬擊間隔',value:sec(summon.biteIntervalSeconds),note:'最多 '+bites.length+' 次咬擊／每隻；需碰中敵人'},...extra.map(x=>segment(x,({summonSweep:'橫掃',summonPounce:'撲擊',summonExit:'離場爪擊'})[x.kind]))],rules:['獵獸未能接近敵人時可能落空。','數量只增加逐獸咬擊；不複製橫掃、撲擊或離場攻擊。',...(extra.length?['直擊傷害詞綴只加成上述追加直擊，不加成咬擊。']:[])]},affixes:[...(extra.length?['直擊傷害']:[]),'冷卻縮減','額外攻擊數量','作用距離','持續時間','召喚物攻擊速度']};
 }
 if(id==='14A'){
  const dots=xs.filter(x=>x.eventFamily==='T'),extra=xs.filter(x=>x.eventFamily==='P');
  return {description:'朝密集敵群放出移動夢塵，沿途傷害敵人。'+(extra.length?'於原定終點追加爆發。':''),type:parts,fields:[field('每次夢塵傷害',pct(dots[0].coefficientPct),'持續傷害'),field('夢塵半徑',dist(s.area)),...base.map(x=>x.label==='攻擊距離'?{...x,label:'鎖定距離'}:x)],details:{heading:'夢塵與追加攻擊',rows:[{label:'夢塵間隔',value:sec(dots[1].delaySeconds-dots[0].delaySeconds),note:dots.length+' 次、每次最多 '+dots[0].targetCap+' 名敵人'},...extra.map(x=>segment(x,x.kind==='waveStop'?'終點爆發':'反向掃擊'))],rules:['敵人離開夢塵作用區時，可能避開後續傷害。',...(extra.some(x=>x.kind==='waveExit')?['反掃沿原路反方向的短線判定。']:[]),...(extra.length?['終點爆發與反掃（如有）是直擊，夢塵是持續；直擊傷害詞綴只加成直擊。']:[])]},affixes:[...(extra.length?['直擊傷害']:[]),'冷卻縮減','範圍','持續時間','持續傷害頻率']};
 }
}
function productionSample(id,t){
 if(id==='05N')return {description:'自動產出岩芯鋼，供武器製作使用。',fields:[field('每小時產量',fmt(MATERIAL_RATE[t])+' 份'),field('未習得時',fmt(MATERIAL_RATE[0])+' 份／時')],type:['生產']};
 if(id==='20N')return {description:'在主城工坊製作已開放階級的武器。',fields:[field('可製作階級',t===1?'Ⅰ階':'Ⅰ～'+axes[t-1]+'階'),field('本階每種材料',fmt(CRAFT_MATERIAL_COST[t])+' 份'),field('主／副詞綴','1／'+t+' 項')],type:['製作'],details:{heading:'材料與款式',rows:[{label:'消耗材料',value:'岩芯鋼、韌藤絲、隕晶砂',note:'每種各扣上方基礎數量'},{label:'主詞綴款式',value:'傷害、暴擊率、暴擊傷害'}],rules:['對應道具可以減少指定材料消耗；校射扳輪另提供武器二選一。']}};
 if(id==='21N')return {description:'洗煉武器、防具與飾品的未鎖定詞綴，不改變詞綴種類。',fields:[field('可洗煉階級',t===1?'Ⅰ階':'Ⅰ～'+axes[t-1]+'階'),field('本階最多鎖定',t+' 項')],type:['洗煉'],details:{heading:'每種洗煉材料費',rows:WASH_MATERIAL_COST.slice(0,t+1).map((n,i)=>({label:'鎖定 '+i+' 項',value:fmt(n)+' 份',note:'定相砂、映靈露各扣'})),rules:['至少一項不鎖定；材料費只依鎖定數量計算，與裝備階級無關。','可保留原裝備或選新結果；特殊道具可增加候選或減少指定材料消耗。']}};
}
const itemMap=new Map(catalog.items.map(x=>[x.id,x]));
function itemSample(id){
 const n=itemMap.get(id).numeric;
 if(id==='01D')return {description:'一次直擊技能同時打傷多名敵人時，對其中仍存活且最大生命最高的敵人補上一擊。',type:['道具傷害'],fields:[field('追加傷害',pct(n.attackPct)),field('觸發門檻',n.minDistinctDamageTargets+' 名以上')],details:{heading:'觸發條件',rules:['一次符合條件的攻擊只追加一次，不合併不同段傷害。','單獨首領不觸發；若同時打傷其他敵人，則可能觸發。','不需搭配數學技能。追加為道具傷害，不受直擊傷害詞綴加成。']}};
 if(id==='02D')return {description:'戰鬥中定時墜星，優先攻擊密集敵群；製作武器可減少隕晶砂消耗。',type:['道具傷害','製作加成'],fields:[field('墜星中心',pct(n.segments[0].attackPct)),field('碎光傷害',pct(n.segments[1].attackPct)),field('間隔',sec(n.intervalSeconds)),field('隕晶砂減耗',pct(n.noncombat.fraction*100))],details:{heading:'戰鬥條件',rules:['有敵人時可自動墜星，首次可在第一個合法節拍。','中心只攻擊一名；碎光在半徑 '+num(n.segments[1].radius)+' 內最多打傷 '+n.segments[1].targetCap+' 名其他敵人，中心敵不再受碎光傷害。','墜星與碎光都是道具傷害，不受直擊傷害詞綴加成。']}};
 if(id==='20D')return {description:'協助自動砲座失去目標時改派砲彈，命中後散出碎片；武器製作多一件候選。',type:['道具傷害','製作加成'],fields:[field('碎片傷害',pct(n.attackPct)),field('武器製作','二選一')],details:{heading:'戰鬥與製作限制',rules:['每枚砲彈只嘗試改派一次，不增加原射程。','砲擊召喚傷害實際命中時，半徑 '+num(n.radius)+' 內最多 '+n.targetCap+' 名其他敵人受碎片傷害；原敵不重吃同一筆碎片。','額外碎片屬道具傷害，不受直擊傷害詞綴加成。','付一份材料製作兩件完整候選，正常需選一件；意外中斷直接取得第一件。']}};
}
const samples=new Set(['01A','01B','09A','09B','10A','14A','05N','20N','21N','01D','02D','20D']);
const fixture={'01A':2,'01B':4,'09A':1,'09B':3,'10A':1,'14A':2,'05N':2,'20N':1,'21N':0,'01D':2,'02D':4,'20D':0};
const cards=[...groups].map(([id,targets])=>{
 const t=targets[0],school=doc.items.find(x=>x.abilitySourceKey===id||x.abilityName===t.name&&x.academy===t.academyId)?.academyName??t.academyId,kind=t.kind==='fragment'?'item':t.skillType==='production'?'production':'combat',owned=fixture[id]??0;
 return {id,name:t.name,school,academyId:t.academyId,kind,icons:icons[id]??[],sample:samples.has(id),owned,stages:kind==='item'?[itemSample(id)??{description:t.description}]:targets.map(x=>((kind==='combat'?skillSample:productionSample)(id,x.stage))??{description:x.description})};
});
const affixNames={dmg:'全域傷害',typ:'直擊傷害',cd:'冷卻縮減',qty:'額外攻擊數量',regen:'每秒生命恢復',onkill:'每次擊殺恢復'};
const affixText={
 typ:'提高技能造成的直擊傷害。不加成召喚、持續或道具附加傷害。',
 dmg:'提高直擊、召喚與持續技能傷害，不增加治療或道具附加傷害。',
 crit:'提升每次一般技能傷害命中發生暴擊的機率。',
 critd:'提高暴擊時的總傷害倍率。',
 mob:'提高技能命中一般敵人時的傷害。',
 boss:'提高技能命中魔王時的傷害。',
 hp:'增加基礎生命上限，再計算額外生命加成。',
 hpp:'依基礎生命與裝備基礎生命合計提高最大生命。',
 regen:'每秒恢復最大生命值的一部分，滿血時不累積。',
 dodge:'提高避開可閃避攻擊的機率。',
 onkill:'由自己的技能擊倒敵人時，恢復一部分最大生命；道具傷害擊倒不觸發。',
 cd:'縮短技能再次可發動的時間，不保證立即有合法目標。',
 qty:'增加支援數量加成的起始攻擊或召喚物；不增加所有攻擊段。',
 area:'擴大適用技能的作用區域，不等同攻擊距離。',
 dur:'延長可調整的技能效果時間，不一定增加傷害次數。',
 speed:'加快具有實際飛行判定的投射物，不等同冷卻縮減。',
 reach:'增加可調整的攻擊距離，不必然擴大爆炸區域。',
 dotrate:'讓適用的週期傷害更頻繁，不加快普通多段直擊。',
 summonrate:'讓可調整的召喚物攻擊更頻繁，不延長召喚物生命期。'
};
const representativeAffix=new Set(['typ','dmg','crit','critd','hp','cd','qty','dotrate','summonrate']);
const units=(a,v)=>a.id==='hp'?fmt(v)+' 點':a.id==='qty'?num(v,3):pct(v*100);
const affixCards=FORMAL_AFFIXES.map(a=>{
 const kind={W:'武器',A:'防具',X:'飾品'}[a.kind];return {id:a.id,name:affixNames[a.id]??a.name,kind:'affix',school:kind,sample:representativeAffix.has(a.id),icons:[],owned:0,stages:axes.map((_,i)=>{
  const main=a.pool!=='副',sub=a.pool!=='主',f=[...(main?[field('主詞綴基準',units(a,affixBaseline(a.id,i+1,true)))]:[]),...(sub?[field('副詞綴基準',units(a,affixBaseline(a.id,i+1,false)))]:[]),...(a.cap?[field('有效總上限',pct(a.cap*100))]:[])];
  return {description:affixText[a.id],fields:f,type:[a.pool==='主副'?'主、副皆可':a.pool==='主'?'僅主詞綴':'僅副詞綴'],details:a.id==='qty'?{heading:'數量如何增加',rules:['整數部分固定增加，小數部分按機率額外增加一個。例如 +1.725 表示固定多一個，另有 72.5% 機率再多一個。']}:null};
 })};
});
const sampleCount=cards.filter(c=>c.sample).length,skillStages=cards.filter(c=>c.sample&&c.kind!=='item').length*4;
const output={cards,affixCards,sampleCount,skillStages,axis:axes,basis:'第一輪研究 f0ab6d65；直擊傷害已正式裁決，本研究不接正式玩家狀態'};
if(cards.length!==120||affixCards.length!==19||sampleCount!==12||skillStages!==36)throw Error('研究範圍不符');
for(const c of cards)if(!c.icons.length||c.icons.some(path=>!fs.existsSync(new URL(path,root))))throw Error('圖示未找到 '+c.id);
fs.writeFileSync(new URL('preview-data.js',here),'// Generated research snapshot. Do not use as formal game authority.\nwindow.CAPABILITY_PREVIEW = '+JSON.stringify(output)+';\n');
console.log('research projection:',cards.length,'能力列表、',sampleCount,'代表能力、',skillStages,'技能階、',affixCards.length,'詞綴');
