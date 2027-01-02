// C2 equipment authority. The engine remains the only affix baseline and roll
// authority; no battle math, weekly progression or client-supplied values here.
import {FORMAL_AFFIXES,affixBaseline,sampleAffix,normalizeGear} from '../battle/engine/catalog.mjs';
import {CRAFT_MATERIAL_COST,WASH_MATERIAL_COST} from './economy.mjs';
import {assertWorldLocation} from '../exploration/world.mjs';
import {copy,id,integer,invariant,plain,sameKeys,validResourceAmount} from '../player-state/model.mjs';
export {FORMAL_AFFIXES};
const byAffix=new Map(FORMAL_AFFIXES.map(a=>[a.id,a]));
const SLOTS=Object.freeze(['weapon','armor','accessory']);
const KIND=Object.freeze({weapon:'W',armor:'A',accessory:'X'});
const LABEL=Object.freeze({weapon:'武器',armor:'防具',accessory:'飾品'});
const CRAFT_SKILL=Object.freeze({weapon:'20N',armor:'23N',accessory:'27N'});
const DOUBLE_CRAFT=Object.freeze({weapon:'20D',armor:'23D',accessory:'27D'});
const MATERIALS=Object.freeze({weapon:Object.freeze(['岩芯鋼','韌藤絲','隕晶砂']),armor:Object.freeze(['幻獸鱗','護苔絮','耐蝕鹽']),accessory:Object.freeze(['偏光片','定彩粉','承紋坯']),wash:Object.freeze(['定相砂','映靈露'])});
const DISCOUNT=Object.freeze({岩芯鋼:'05D',韌藤絲:'12D',隕晶砂:'02D',幻獸鱗:'10D',護苔絮:'11D',耐蝕鹽:'06D',偏光片:'08D',定彩粉:'33D',承紋坯:'39D',定相砂:'03D',映靈露:'13D'});
const ROMAN=['','I','II','III','IV'];
const ITEM_KEYS=['id','baseId','kind','tier','main','lines','locked','createdAt','revision','newUnread'];
const LINE_KEYS=['lineId','id','main','value'];
const PENDING_KEYS=['id','kind','cost','lockedLineIds','originalId','originalRevision','candidates'];
const uuid=()=>globalThis.crypto.randomUUID();
const owned=(s,i)=>s.items.includes(i);
export const EQUIPMENT_BASES=Object.freeze(SLOTS.flatMap(kind=>FORMAL_AFFIXES.filter(a=>a.kind===KIND[kind]&&a.pool.includes('主')).flatMap(a=>[1,2,3,4].map(tier=>Object.freeze({baseId:kind+'-'+a.id+'-'+tier,kind,tier,main:a.id,name:a.name+LABEL[kind]+'・'+ROMAN[tier]+'階'})))));
const BASES=new Map(EQUIPMENT_BASES.map(x=>[x.baseId,x]));
invariant(BASES.size===28,'28 formal equipment bases required');
const checkItem=(item)=>{
 invariant(sameKeys(item,ITEM_KEYS)&&id(item.id)&&typeof item.locked==='boolean'&&typeof item.newUnread==='boolean'&&integer(item.createdAt)&&integer(item.revision),'invalid equipment identity');
 const base=BASES.get(item.baseId);
 invariant(base&&base.kind===item.kind&&base.tier===item.tier&&base.main===item.main,'equipment base/slot/tier mismatch');
 invariant(Array.isArray(item.lines)&&item.lines.length===item.tier+1&&item.lines.every(l=>sameKeys(l,LINE_KEYS)&&id(l.lineId)&&typeof l.main==='boolean'&&typeof l.value==='number'),'invalid equipment lines');
 invariant(new Set(item.lines.map(l=>l.lineId)).size===item.lines.length&&item.lines[0]?.main===true&&item.lines[0]?.id===item.main,'invalid main/id ordering');
 normalizeGear([engineItem(item)]);
 return item;
};
const engineItem=g=>({kind:g.kind,tier:g.tier,main:g.main,lines:g.lines.map(({id,main,value})=>({id,main,value}))});
const costFor=(s,materials,base)=>Object.fromEntries(materials.map(key=>[key,base*(owned(s,DISCOUNT[key]) ? .75 : 1)]));
const refundFor=(item)=>Object.fromEntries(MATERIALS[item.kind].map(key=>[key,CRAFT_MATERIAL_COST[item.tier]*.4]));
const sameCost=(a,b)=>sameKeys(a,Object.keys(b))&&Object.entries(b).every(([key,value])=>a[key]===value);
const checkSkill=(s,g)=>invariant((s.skills[CRAFT_SKILL[g.kind]]??0)>=g.tier,'equipment lacks learned production tier');
const sameItem=(a,b)=>ITEM_KEYS.every(key=>key==='lines'?a.lines.length===b.lines.length&&a.lines.every((l,i)=>LINE_KEYS.every(k=>l[k]===b.lines[i][k])):a[key]===b[key]);

// Repository invokes this only for authoritative progression namespaces.
// AB01 performance fixtures are not legitimate owned equipment.
export function validateEquipmentState(s){
 const g=s.gear;
 invariant(sameKeys(g,['inventory','equipped','pending'])&&plain(g.inventory)&&sameKeys(g.equipped,SLOTS),'invalid equipment store');
 const usedIds=new Set(),usedLines=new Set();
 for(const [key,item] of Object.entries(g.inventory)){
  checkItem(item);checkSkill(s,item);
  invariant(item.id===key&&!usedIds.has(key),'equipment identity mismatch');usedIds.add(key);
  for(const l of item.lines){invariant(!usedLines.has(l.lineId),'duplicated permanent line identity');usedLines.add(l.lineId);}
 }
 for(const slot of SLOTS){const key=g.equipped[slot];invariant(key===null||(Object.hasOwn(g.inventory,key)&&g.inventory[key].kind===slot),'invalid equipped slot reference');}
 const p=g.pending;
 if(p===null)return s;
 invariant(sameKeys(p,PENDING_KEYS)&&id(p.id)&&['craft','wash'].includes(p.kind)&&Array.isArray(p.lockedLineIds)&&new Set(p.lockedLineIds).size===p.lockedLineIds.length&&p.lockedLineIds.every(id)&&Array.isArray(p.candidates)&&!s.activity&&!workshopReason(s),'invalid equipment selection');
 if(p.kind==='craft'){
  invariant(p.originalId===null&&p.originalRevision===null&&p.lockedLineIds.length===0&&p.candidates.length===2,'invalid craft selection');
  const one=p.candidates[0],two=p.candidates[1];
  for(const candidate of p.candidates){
   checkItem(candidate);checkSkill(s,candidate);
   invariant(candidate.baseId===one.baseId&&!candidate.locked&&candidate.newUnread&&candidate.revision===0&&!usedIds.has(candidate.id),'invalid craft candidate identity');
   usedIds.add(candidate.id);
   for(const l of candidate.lines){invariant(!usedLines.has(l.lineId),'duplicated candidate line identity');usedLines.add(l.lineId);}
  }
  invariant(one.id!==two.id&&one.createdAt===two.createdAt&&owned(s,DOUBLE_CRAFT[one.kind]),'illegal craft double candidate');
  invariant(sameCost(p.cost,costFor(s,MATERIALS[one.kind],CRAFT_MATERIAL_COST[one.tier])),'illegal craft charge');
 }else{
  const original=Object.hasOwn(g.inventory,p.originalId)?g.inventory[p.originalId]:null;
  invariant(original&&original.revision===p.originalRevision&&(s.skills['21N']??0)>=original.tier&&p.candidates.length===(owned(s,'21D')?3:2),'invalid wash source');
  const locked=new Set(p.lockedLineIds);
  invariant(locked.size<original.lines.length&&[...locked].every(key=>original.lines.some(l=>l.lineId===key)),'invalid wash locks');
  checkItem(p.candidates[0]);invariant(sameItem(p.candidates[0],original),'wash original must be unchanged');
  for(const item of p.candidates.slice(1)){
   checkItem(item);
   invariant(item.id===original.id&&item.baseId===original.baseId&&item.kind===original.kind&&item.tier===original.tier&&item.main===original.main&&item.createdAt===original.createdAt&&item.locked===original.locked&&item.newUnread===original.newUnread&&item.revision===original.revision+1,'wash cannot replace equipment identity or type');
   invariant(item.lines.every((l,i)=>l.lineId===original.lines[i].lineId&&l.id===original.lines[i].id&&l.main===original.lines[i].main&&(!locked.has(l.lineId)||l.value===original.lines[i].value)),'wash cannot change line identity or locked value');
  }
  invariant(sameCost(p.cost,costFor(s,MATERIALS.wash,WASH_MATERIAL_COST[locked.size])),'illegal wash charge');
 }
 return s;
}
export function readEquippedGear(s){
 validateEquipmentState(s);invariant(!s.gear.pending,'裝備選擇尚未完成');
 return SLOTS.map(slot=>s.gear.equipped[slot]).filter(key=>key!==null).map(key=>engineItem(s.gear.inventory[key]));
}

// Truncated normal CDF on [-3, 3]. Approximation is only a presentational
// percentile; original exact values and authority's roll distribution remain.
function cdf(z){const x=Math.abs(z),t=1/(1+.2316419*x),pdf=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI),p=1-pdf*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z<0?1-p:p;}
export function affixQuality(line,tier){const baseline=affixBaseline(line.id,tier,line.main),ratio=line.value/baseline;
 const percentile=Math.min(1,Math.max(0,(cdf((ratio-1)*12)-cdf(-3))/(cdf(3)-cdf(-3))));
 const label=percentile>=.99?'極品':percentile>=.9?'傳說':percentile>=.75?'史詩':percentile>=.5?'稀有':percentile>=.25?'優良':'普通';
 return {percentile,label,ratio};
}
// Equip quality is a presentation ratio, not damage or the percentile of
// any single affix. Every actual line compares against its own tier and
// main/sub baseline; keep the complete ratio until the UI formats it.
export function equipmentQuality(item){
 checkItem(item);return item.lines.reduce((total,line)=>total+line.value/affixBaseline(line.id,item.tier,line.main),0)/item.lines.length;
}
export function compareEquipment(a,b,mode='tier-quality'){
 invariant(['tier-quality','quality-tier'].includes(mode),'unknown equipment sort');
 const tier=b.tier-a.tier,quality=equipmentQuality(b)-equipmentQuality(a);
 const primary=mode==='tier-quality'?(tier||quality):(quality||tier);
 return primary||b.createdAt-a.createdAt||String(a.id).localeCompare(String(b.id));
}
export function describeEquipment(item){
 return {...copy(item),name:BASES.get(item.baseId)?.name,quality:equipmentQuality(item),
  lines:item.lines.map(l=>({...copy(l),name:byAffix.get(l.id).name,baseline:affixBaseline(l.id,item.tier,l.main),quality:affixQuality(l,item.tier)}))};
}
const blockReason=s=>s.gear.pending?'請先完成裝備選擇':s.activity?'目前活動尚未完成':s.time.sleepNotice?'請先確認休眠回歸':null;
const workshopReason=s=>{
 if(s.location.mapId!=='radial'||s.location.sceneId!=='city-hall-workshop')return '請先前往主城工坊';
 try{assertWorldLocation(s.location);return null;}catch{return '工坊所在位置無效，請重新進入';}
};
const lacking=(s,cost)=>Object.entries(cost).filter(([key,v])=>v>s.resources[key]).map(([key,v])=>({key,amount:v-s.resources[key]}));
const quote=(s,cost,candidateCount,reason)=>{const missing=lacking(s,cost);reason=reason??(missing.length?'材料不足':null);return {allowed:reason===null,reason,cost,missing,candidateCount};};
export function craftQuote(s,baseId){
 const base=BASES.get(baseId);if(!base)return quote(s,{},0,'未知的裝備款式');
 return quote(s,costFor(s,MATERIALS[base.kind],CRAFT_MATERIAL_COST[base.tier]),owned(s,DOUBLE_CRAFT[base.kind])?2:1,blockReason(s)??workshopReason(s)??((s.skills[CRAFT_SKILL[base.kind]]??0)<base.tier?'尚未習得此階製作技能':null));
}
export function washQuote(s,equipmentId,lockedLineIds=[]){
 const item=Object.hasOwn(s.gear.inventory,equipmentId)?s.gear.inventory[equipmentId]:null;if(!item)return quote(s,{},0,'裝備不存在');
 const count=owned(s,'21D')?3:2;
 if(!Array.isArray(lockedLineIds)||new Set(lockedLineIds).size!==lockedLineIds.length||!lockedLineIds.every(key=>item.lines.some(l=>l.lineId===key)))return quote(s,{},count,'詞綴鎖定無效');
 if(lockedLineIds.length===item.lines.length)return quote(s,{},count,'無法洗煉全部鎖定的詞綴');
 return quote(s,costFor(s,MATERIALS.wash,WASH_MATERIAL_COST[lockedLineIds.length]),count,blockReason(s)??workshopReason(s)??((s.skills['21N']??0)<item.tier?'尚未習得此階洗煉技能':null));
}
export function salvageQuote(s,ids){
 const refund={},expectedRevisions={},result={allowed:false,reason:null,ids:Array.isArray(ids)?[...ids]:[],refund,expectedRevisions};
 const reason=blockReason(s);if(reason)return {...result,reason};
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return {...result,reason:'沒有可分解的裝備'};
 for(const key of ids){
  const item=Object.hasOwn(s.gear.inventory,key)?s.gear.inventory[key]:null;
  if(!item)return {...result,refund:{},expectedRevisions:{},reason:'裝備不存在'};
  if(item.locked||Object.values(s.gear.equipped).includes(key))return {...result,refund:{},expectedRevisions:{},reason:'穿戴中或收藏鎖定的裝備不得分解'};
  expectedRevisions[key]=item.revision;
  for(const [mat,v] of Object.entries(refundFor(item))){
   const next=(refund[mat]??0)+v;
   invariant(validResourceAmount(mat,next)&&validResourceAmount(mat,s.resources[mat]+next),'材料回收超過精確存檔範圍');refund[mat]=next;
  }
 }
 return {...result,allowed:true};
}
function debit(s,cost){
 for(const [key,qty] of Object.entries(cost)){
  invariant(validResourceAmount(key,qty)&&qty>0&&s.resources[key]>=qty,'材料不足');
  s.resources[key]-=qty;
 }
}
// Injectable RNG/ID source belongs to domain tests, not UI input or a saved
// alternative draw. It runs only inside the owning repository mutator.
function draw(base,createdAt,rng,makeId){
 const pool=FORMAL_AFFIXES.filter(a=>a.kind===KIND[base.kind]&&a.pool.includes('副')).map(a=>a.id);
 for(let j=0;j<base.tier;j++){const i=j+Math.floor(rng()*(pool.length-j));[pool[j],pool[i]]=[pool[i],pool[j]];}
 const item={id:makeId(),baseId:base.baseId,kind:base.kind,tier:base.tier,main:base.main,lines:[base.main,...pool.slice(0,base.tier)].map((id,i)=>({lineId:makeId(),id,main:i===0,value:sampleAffix(id,base.tier,i===0,rng)})),locked:false,createdAt,revision:0,newUnread:true};
 return checkItem(item);
}
const assertQuote=q=>invariant(q.allowed,q.reason??'此操作不可執行');
export function beginCraft(s,baseId,{rng=Math.random,makeId=uuid}={}){
 const q=craftQuote(s,baseId);assertQuote(q);const base=BASES.get(baseId),createdAt=s.time.wallMs;
 const candidates=Array.from({length:q.candidateCount},()=>draw(base,createdAt,rng,makeId));
 debit(s,q.cost);
 if(candidates.length===1){const item=candidates[0];invariant(!Object.hasOwn(s.gear.inventory,item.id),'duplicate equipment identity');s.gear.inventory[item.id]=item;return {status:'created',equipmentId:item.id};}
 const pendingId=makeId();s.gear.pending={id:pendingId,kind:'craft',cost:q.cost,lockedLineIds:[],originalId:null,originalRevision:null,candidates};
 return {status:'pending',pendingId};
}
export function beginWash(s,equipmentId,lockedLineIds,{rng=Math.random,makeId=uuid}={}){
 const q=washQuote(s,equipmentId,lockedLineIds);assertQuote(q);
 const original=s.gear.inventory[equipmentId],locked=new Set(lockedLineIds);
 const candidates=[copy(original),...Array.from({length:q.candidateCount-1},()=>{
  const item=copy(original);item.revision++;
  item.lines=item.lines.map(l=>locked.has(l.lineId)?l:{...l,value:sampleAffix(l.id,item.tier,l.main,rng)});
  return checkItem(item);
 })];
 debit(s,q.cost);const pendingId=makeId();
 s.gear.pending={id:pendingId,kind:'wash',cost:q.cost,lockedLineIds:[...lockedLineIds],originalId:original.id,originalRevision:original.revision,candidates};
 return {status:'pending',pendingId};
}
export function chooseEquipment(s,txId,index){
 invariant(!s.activity&&!s.time.sleepNotice,'目前無法完成裝備選擇');
 const p=s.gear.pending;invariant(p&&p.id===txId&&integer(index,0,p.candidates.length-1),'這次裝備選擇已失效，請重新操作');
 validateEquipmentState(s);const item=p.candidates[index];
 if(p.kind==='craft'||index!==0)s.gear.inventory[item.id]=copy(item);
 s.gear.pending=null;return {status:'selected',equipmentId:item.id};
}
export function equipEquipment(s,slot,equipmentId){
 invariant(!blockReason(s),blockReason(s));invariant(SLOTS.includes(slot),'未知裝備欄位');
 invariant(equipmentId===null||Object.hasOwn(s.gear.inventory,equipmentId)&&s.gear.inventory[equipmentId].kind===slot,'裝備不能放入此欄位');
 const prior=s.gear.equipped[slot];
 if(prior!==equipmentId){
  if(prior!==null)s.gear.inventory[prior].revision++;
  if(equipmentId!==null)s.gear.inventory[equipmentId].revision++;
  s.gear.equipped[slot]=equipmentId;
 }
 return {status:'equipped',slot,equipmentId};
}
export function lockEquipment(s,equipmentId,locked){
 invariant(!blockReason(s),blockReason(s));const item=Object.hasOwn(s.gear.inventory,equipmentId)?s.gear.inventory[equipmentId]:null;
 invariant(item&&typeof locked==='boolean','收藏鎖定無效');
 if(item.locked!==locked){item.locked=locked;item.revision++;}
 return {status:'locked',equipmentId,locked};
}
// Viewing does not affect a piece's values, equipment revision or cost.
// Explicit UI inspection alone calls this operation; previews and washing do
// not make a new piece read, and a later wash cannot make it new again.
export function markEquipmentViewed(s,equipmentId){
 invariant(!blockReason(s),blockReason(s));const item=Object.hasOwn(s.gear.inventory,equipmentId)?s.gear.inventory[equipmentId]:null;
 invariant(item,'裝備不存在');const changed=item.newUnread;
 item.newUnread=false;
 return {status:'viewed',equipmentId,changed};
}
export function salvageEquipment(s,ids,{expectedRevisions}={}){
 const q=salvageQuote(s,ids);assertQuote(q);
 // The pure current-state helper may use an immediate quote, but a formal
 // service caller must pass the revisions from the confirmed selection.
 if(expectedRevisions!==undefined)invariant(sameKeys(expectedRevisions,q.ids)&&q.ids.every(key=>integer(expectedRevisions[key])&&expectedRevisions[key]===q.expectedRevisions[key]),'裝備已變更，請重新確認分解');
 for(const key of ids)delete s.gear.inventory[key];
 for(const [key,value] of Object.entries(q.refund))s.resources[key]+=value;
 return {status:'salvaged',ids:[...ids],refund:q.refund};
}
const actionCache=new WeakMap();
export function createEquipmentActions(service){
 invariant(service&&typeof service.command==='function','missing owning player service');
 if(actionCache.has(service))return actionCache.get(service);
 let active=null;
 function run(kind,input,mutator,options={}){
  const fingerprint=JSON.stringify([kind,input,options.operationId??null]);
  if(active){if(active.fingerprint===fingerprint)return active.promise;return Promise.reject(new Error('裝備操作處理中'));}
  let promise;
  try{promise=Promise.resolve(service.command(kind,input,mutator,options));}catch(error){return Promise.reject(error);}
  const ticket={fingerprint,promise:null};active=ticket;
  ticket.promise=promise.finally(()=>{if(active===ticket)active=null;});return ticket.promise;
 }
 const actions=Object.freeze({
  craft:(baseId,opts)=>run('equipment-craft',{baseId},s=>beginCraft(s,baseId),opts),
  wash:(equipmentId,lockedLineIds,opts)=>{const locks=copy(lockedLineIds);return run('equipment-wash',{equipmentId,lockedLineIds:locks},s=>beginWash(s,equipmentId,locks),opts);},
  choose:(txId,index,opts)=>run('equipment-choice',{txId,index},s=>chooseEquipment(s,txId,index),opts),
  equip:(slot,equipmentId,opts)=>run('equipment-equip',{slot,equipmentId},s=>equipEquipment(s,slot,equipmentId),opts),
  lock:(equipmentId,locked,opts)=>run('equipment-lock',{equipmentId,locked},s=>lockEquipment(s,equipmentId,locked),opts),
  // Non-economic UI metadata still passes through the same owning service,
  // whose transaction queue serializes rapid views with craft/wash/salvage.
  // Do not reserve the in-flight economic action slot for a read flag.
  markViewed:(equipmentId,opts)=>service.command('equipment-view',{equipmentId},s=>markEquipmentViewed(s,equipmentId),opts),
  salvage:(ids,opts={})=>{
   const keys=copy(ids),{expectedRevisions,operationId}=opts;
   if(!Array.isArray(keys)||!sameKeys(expectedRevisions,keys)||!keys.every(key=>integer(expectedRevisions[key])))return Promise.reject(new Error('請先確認分解裝備及版本'));
   const revisions=copy(expectedRevisions);
   return run('equipment-salvage',{ids:keys,expectedRevisions:revisions},s=>salvageEquipment(s,keys,{expectedRevisions:revisions}),{operationId});
  }
 });
 actionCache.set(service,actions);return actions;
}
