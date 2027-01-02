// UI-only read projection. No gameplay values, ranks, ownership or roll authority
// are changed here. Per-tier descriptions are curated separately; all skill
// damage coefficients, timing and production/affix values come from the engine.
import {catalog,skill,skillAffixSupport,FORMAL_AFFIXES,affixBaseline} from '../battle/engine/catalog.mjs';
import {PRODUCTION_SKILL_BY_RESOURCE,MATERIAL_RATE,GOLD_RATE,CRAFT_MATERIAL_COST,WASH_MATERIAL_COST} from './economy.mjs';
import early from './ability-copy-01-20.mjs';
import late from './ability-copy-21-40.mjs';
const copy={...early,...late};
const combats=new Map(catalog.skills.map(s=>[s.id,s]));
const production=new Map(catalog.nonCombat.map(s=>[s.id,s]));
const items=new Map(catalog.items.map(s=>[s.id,s]));
const productionResource=Object.fromEntries(Object.entries(PRODUCTION_SKILL_BY_RESOURCE).map(([k,v])=>[v,k]));
const roman=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const format=(n,dec=6)=>(Math.abs(n-Number(n.toFixed(dec)))>1e-9?'約 ':'')+new Intl.NumberFormat('zh-TW',{maximumFractionDigits:dec}).format(n);
const pct=n=>format(n)+'%';
const seconds=n=>format(n)+' 秒';
const distance=n=>format(n)+' 單位';
const field=(label,value,note)=>({label,value,...(note?{note}:{})});
const typeName={P:'直擊',S:'召喚',T:'持續',heal:'治療'};
const labels={
 arc:'弧線',archLeg:'拱腳',beatEcho:'回音',beatEnd:'末拍',beatOuter:'外圈重拍',betweenBounce:'跳點切線',blast:'爆發',bottle:'瓶擊',bounce:'彈跳',branch:'分枝',center:'中心',chain:'連鎖',chainMark:'雷印',chisel:'刻擊',closing:'收束',closingWord:'末筆',corner:'角落',cover:'覆蓋',cross:'交叉',diagonal:'對角',diagonalPair:'斜線',direct:'主攻',dot:'持續攻擊',dotTransfer:'轉移傷害',drawWave:'拉潮',edge:'邊緣',edgeCut:'切邊',ending:'收尾',endingBurst:'末段爆發',endingFault:'末段裂地',endingFlank:'末段側擊',endingLight:'終光',endingShatter:'末段碎冰',exitPressure:'出口衝擊',expand:'擴散',fault:'裂縫',faultLine:'裂線',finger:'指擊',finisher:'終擊',finishingPalm:'終掌',fixedReplay:'延遲重擊',flameEnd:'收火',flank:'側擊',floorCrack:'地裂',floorTile:'地磚爆發',folded:'折線',frame:'畫框',freezeImpact:'冰雹',grapple:'擒拿',grappleImpact:'落點震擊',heal:'回復',heart:'核心',imitation:'仿擊',impact:'衝擊',inner:'內圈',intersection:'交會',judgmentSeal:'判印',judgmentShock:'裁決震擊',killLink:'擊倒連擊',lastBounce:'末跳',ledgerExit:'結算重擊',ledgerRebate:'追加砝碼',ledgerThreshold:'重砝碼',letterBlade:'字刃',letterEnd:'末字',merge:'合擊',mergeImpact:'合流衝擊',narrowReturn:'窄線回擊',needleCore:'核心刺擊',noteEnd:'弦端震擊',orbitContact:'巡軌接觸',orbitEntry:'進場攻擊',orbitExit:'退場攻擊',orbitFlare:'巡軌爆發',outbound:'去程',outerSweep:'外圈掃擊',packetEnd:'末段',packetTail:'尾擊',palm:'掌擊',palmSeal:'掌印',penetration:'貫穿',portal:'傳送門攻擊',projectile:'投射攻擊',punctuation:'標點',referenceSegment:'末印',refraction:'折射',relay:'接續攻擊',relayPiece:'接續飛片',repeat:'重擊',return:'回擊',returnChain:'返雷',returnSound:'回聲',returnSweep:'回掃',returnWave:'回潮',reverseRow:'反向斬',ridgeCenter:'岩脊',ridgeCollapse:'岩脊崩落',rootCore:'根心',sameTarget:'補擊',scar:'傷痕',seal:'封印',secondRow:'第二列',secondaryProjectile:'追加投射',shatter:'碎裂',shortFlame:'火舌',sidePalm:'側掌',sideSeal:'側印',soundline:'弦線',splinter:'碎片',splitDrop:'分滴',splitEndpoint:'端點分擊',splitNote:'裂弦',splitSide:'側光',splitWord:'裂字',sporeBurst:'孢子爆發',stunEcho:'震盪',summary:'總結攻擊',summon:'召喚物攻擊',summonEntry:'召喚出場',summonExit:'召喚離場',summonLash:'鞭擊',summonPounce:'撲擊',summonSweep:'橫掃',sweep:'掃擊',tail:'尾擊',teachingPiece:'示範攻擊',tooth:'齒擊',vertical:'縱擊',voice:'聲波',wall:'牆擊',wallMerge:'牆體合擊',waveCenter:'潮心',waveExit:'反向掃擊',waveStop:'終點爆發',wordBreak:'破字',wordPin:'墨字',writtenBlade:'字刃'
};
const affixNames={dmg:'全域傷害',typ:'直擊傷害',cd:'冷卻縮減',qty:'額外攻擊數量',regen:'每秒生命恢復',onkill:'每次擊殺恢復'};
const affixText={
 typ:'提高技能造成的直擊傷害，不加成召喚、持續或道具附加傷害。',
 dmg:'提高直擊、召喚與持續技能傷害，不增加治療或道具附加傷害。',
 crit:'提高技能傷害命中時的暴擊機率。',critd:'提高暴擊時的總傷害倍率。',
 mob:'提高技能對一般敵人的傷害。',boss:'提高技能對首領的傷害。',
 hp:'增加基礎生命上限，再計算額外生命加成。',hpp:'依基礎生命與裝備基礎生命合計提高最大生命。',
 regen:'每秒恢復最大生命的一部分，滿血時不累積。',dodge:'提高避開可閃避攻擊的機率。',
 onkill:'由自己的技能擊倒敵人時，恢復部分最大生命；道具附加傷害擊倒不觸發。',
 cd:'縮短技能再次可發動的時間，不保證立即有目標。',
 qty:'增加適用的起始攻擊或召喚物數量，不增加所有攻擊段。',
 area:'擴大適用技能的作用區域，不等同攻擊距離。',
 dur:'延長可調整的技能效果時間，不一定增加傷害次數。',
 speed:'加快實際飛行的投射物，不等同冷卻縮減。',
 reach:'增加可調整的攻擊距離，不一定擴大爆炸區域。',
 dotrate:'讓適用的週期傷害更頻繁，不加快普通多段直擊。',
 summonrate:'讓可調整的召喚物攻擊更頻繁，不延長召喚物生命期。'
};
const affixMap=new Map(FORMAL_AFFIXES.map(a=>[a.id,a]));
const affixName=id=>affixNames[id]??affixMap.get(id)?.name;
const tierCheck=t=>{if(!Number.isInteger(t)||t<1||t>4)throw Error('Unknown tier: '+t)};
function curated(id,t){
 const row=copy[id.endsWith('D')?id:id+'-'+t];
 if(!row?.description)throw Error('Missing player presentation '+id+'/'+t);
 return row;
}
function iconFor(id,t){return 'assets/ui/icons/'+id.slice(0,2)+'/'+(id.endsWith('D')?'item':(id.endsWith('A')?'a':'b')+'-0'+t)+'.webp'}
function combatFields(s,meta){
 const xs=s.segments.filter(x=>x.coefficientPct>0||x.healMaxHpPct>0);
 const type=meta.damageTypes.length?meta.damageTypes:['治療'];
 const group=new Map();
 // Exact repeated coefficients are grouped, never summed as guaranteed hits.
 for(const x of xs){
  const v=x.eventFamily==='heal'?x.healMaxHpPct:x.coefficientPct;
  const key=[x.kind,x.eventFamily,v,x.decay??1].join('|');
  const g=group.get(key)??{x,v,count:0,delays:[]};g.count++;g.delays.push(x.delaySeconds);group.set(key,g);
 }
 const rows=[...group.values()].map(({x,v,count,delays},i)=>{
  const tag=typeName[x.eventFamily],name=s.id==='01B'?'落印 '+(i+1):s.id==='01A'?(i?'折返':'去程'):labels[x.kind]??('攻擊 '+(i+1));
  const notes=[];
  if(x.eventFamily==='heal')notes.push('最大生命');
  else if(type.length>1)notes.push(tag+'傷害');
  if(count>1){
   const interval=delays[1]-delays[0],regular=interval>0&&delays.every((a,i)=>!i||Math.abs(a-delays[i-1]-interval)<1e-8);
   notes.push((x.eventFamily==='S'?'每隻，':'')+'基礎 '+count+' 次'+(regular&&['S','T'].includes(x.eventFamily)?'，每 '+seconds(interval):''));
  }
  if(x.targetCap>1&&x.decay!=null&&x.decay<1)notes.push('後續每名／每跳為前次 '+pct(x.decay*100));
  // Specific delayed intervals are documented only when reliable; a catalogue
  // schedule need not equal an actual flying projectile's impact time.
  return {family:x.eventFamily,label:name,value:pct(v),note:notes.filter(Boolean).join('・')||undefined,count};
 });
 const totals=new Map(),ordinals=new Map();for(const r of rows)totals.set(r.label,(totals.get(r.label)??0)+1);
 for(const r of rows){const name=r.label;if(totals.get(name)>1){const n=(ordinals.get(name)??0)+1;ordinals.set(name,n);r.label=name+' '+n}}
 const first=[],rest=[],seen=new Set();
 for(const r of rows){if(!seen.has(r.family)){seen.add(r.family);first.push(r)}else rest.push(r)}
 let rowFields=first.map(r=>field(rows.length===1?(r.family==='heal'?'回復量':'單段傷害'):r.label,r.value,r.note));
 // Keep the basic view short. Show cooldown and positive base targeting range.
 let detailRows=rest.map(({label,value,note})=>field(label,value,note));
 if(xs.every(x=>x.eventFamily==='heal')&&xs.length>1){
  rowFields=[field('合計最多回復',pct(xs.reduce((a,x)=>a+x.healMaxHpPct,0)),'最大生命值')];
  detailRows=xs.map((x,i)=>field('回復 '+(i+1),pct(x.healMaxHpPct),x.delaySeconds?seconds(x.delaySeconds)+' 後':'立即'));
 }else if(s.id==='01A'){
  rowFields=xs.map((x,i)=>field(i?'折返首擊':'去程首擊',pct(x.coefficientPct)));
  rowFields.push(field('每條路徑','最多 '+xs[0].targetCap+' 名'));
  detailRows=xs.filter(x=>x.targetCap>1).map((x,i)=>field(i?'折返後續目標':'去程後續目標',Array.from({length:x.targetCap-1},(_,j)=>pct(x.coefficientPct*x.decay**(j+1))).join('／'),i?seconds(x.delaySeconds)+' 後反斬':undefined));
 }else if(s.id==='01B'&&xs.length>1){
  rowFields=[field('全段命中合計',pct(xs.reduce((a,x)=>a+x.coefficientPct,0)),'同一敵人、各段全中'),field('攻擊段數',xs.length+' 段')];
  detailRows=xs.map((x,i)=>field('落印 '+(i+1),pct(x.coefficientPct),x.delaySeconds?seconds(x.delaySeconds)+' 後':'起手'));
 }
 const fields=[...rowFields,field('冷卻',seconds(s.cd)),...(s.range>0?[field('基礎距離',distance(s.range))]:[])];
 if(s.numeric.summon&&meta.damageTypes.includes('召喚')){
  const sum=s.numeric.summon;
  fields.push(field('召喚數量',sum.initialCount+' 隻'),field('協戰時間',seconds(sum.lifespanCandidateSeconds)));
  if(sum.hpAsPlayerHpFraction)fields.push(field('召喚物生命',pct(sum.hpAsPlayerHpFraction*100),'自身最大生命'));
 }
 // The copy explains meaningful actual hit caps and conditions. Do not turn
 // nominal geometry or study envelope totals into promises about real hits.
 return {type,fields,rows:detailRows};
}
function productionFields(id,t){
 const material=productionResource[id];
 if(material){const gold=material==='gold',r=gold?GOLD_RATE:MATERIAL_RATE;
  return {type:['生產'],fields:[field('每小時'+(gold?'收入':'產量'),format(r[t])+(gold?' 金錢':' 份')),field('未習得時',format(r[0])+(gold?' 金錢／時':' 份／時'))]};
 }
 if(id==='21N'){
  return {type:['洗煉'],fields:[field('可洗煉階級',t===1?'Ⅰ階':'Ⅰ～'+roman[t-1]+'階'),field('本階最多鎖定',t+' 項')],rows:WASH_MATERIAL_COST.slice(0,t+1).map((n,i)=>field('鎖定 '+i+' 項',format(n)+' 份','定相砂、映靈露各扣'))};
 }
 const mats={'20N':'岩芯鋼、韌藤絲、隕晶砂','23N':'幻獸鱗、護苔絮、耐蝕鹽','27N':'偏光片、定彩粉、承紋坯'}[id];
 if(!mats)throw Error('Unknown production skill '+id);
 return {type:['製作'],fields:[field('可製作階級',t===1?'Ⅰ階':'Ⅰ～'+roman[t-1]+'階'),field('本階每種材料',format(CRAFT_MATERIAL_COST[t])+' 份'),field('主／副詞綴','1／'+t+' 項')],rows:[field('消耗材料',mats)]};
}
const cache=new Map();
export function getAbilityPresentation(id,tier=1){
 tierCheck(tier);const isItem=items.has(id),t=isItem?1:tier,key=id+'-'+t;
 if(cache.has(key))return cache.get(key);
 const c=curated(id,t);let p,name,affixes=[],notes=[];
 if(isItem){name=items.get(id).name;p={type:c.type??['特殊道具'],fields:c.fields??[],rows:[]};}
 else if(combats.has(id)){
  const s=skill(id,t),meta=skillAffixSupport(id,t);name=s.name;p=combatFields(s,meta);
  affixes=[...(meta.damageTypes.length?['dmg','crit','critd','mob','boss','onkill']:[]),...(meta.hasDirectDamage?['typ']:[]),...meta.specialAffixIds].map(affixName);
  notes=meta.notes.map(n=>n.effect);
 }else if(production.has(id)){name=production.get(id).name;p=productionFields(id,t)}
 else throw Error('Unknown ability '+id);
 const rows=[...(p.rows??[]),...(c.details?.rows??[])],rules=[...new Set([...(c.details?.rules??[]),...notes])];
 // Item copy fields are explicitly curated; combat/production base numbers
 // remain authoritative rather than repeated in descriptions.
 const result={id,tier:t,name,type:p.type,description:c.description,fields:[...p.fields,...(!isItem?(c.fields??[]):[]),...(c.targetSummary?[field('命中上限',c.targetSummary)]:[])],details:rows.length||rules.length?{heading:c.details?.heading??'詳細效果',rows,rules}:null,affixes,icon:iconFor(id,t)};
 cache.set(key,result);return result;
}
function affixValue(a,v){return a.id==='hp'?format(v)+' 點':a.id==='qty'?format(v):pct(v*100)}
export function getAffixPresentation(id,tier=1){
 tierCheck(tier);const a=affixMap.get(id);if(!a)throw Error('Unknown affix '+id);
 const fields=[...(a.pool!=='副'?[field('主詞綴基準',affixValue(a,affixBaseline(id,tier,true)))]:[]),...(a.pool!=='主'?[field('副詞綴基準',affixValue(a,affixBaseline(id,tier,false)))]:[]),...(a.cap?[field(a.id==='critd'?'暴擊總倍率上限':'有效總上限',pct(a.cap*100))]:[])];
 return {id,tier,name:affixName(id),type:[a.pool==='主副'?'主、副皆可':a.pool==='主'?'僅主詞綴':'僅副詞綴'],description:affixText[id],fields,details:id==='qty'?{heading:'數量如何增加',rows:[],rules:['整數固定增加，小數部分按機率多一個。例：+1.725 為固定多一個，另有 72.5% 機率再多一個。']}:null,affixes:[],icon:null};
}
export function formatAffixValue(id,value){const a=affixMap.get(id);if(!a||!Number.isFinite(value))throw Error('Invalid affix value');return affixValue(a,value)}
