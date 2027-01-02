// C2 presentation: equipment quotes, rolls, locks, ownership and receipts come
// exclusively from the player service and the equipment domain.
import {renderAbilityPresentation,disclosureAbilityPresentation} from './ability-view.mjs';
import {getAffixPresentation} from './ability-presentation.mjs';
import {EQUIPMENT_BASES,FORMAL_AFFIXES,craftQuote,washQuote,salvageQuote,createEquipmentActions,describeEquipment,compareEquipment} from './equipment.mjs';
import {renderEquipmentComparison,equipmentQualityText,equipmentDisplayName} from './equipment-comparison.mjs';
const types={weapon:'武器',armor:'防具',accessory:'飾品'};
const tierNames=['','I 階','II 階','III 階','IV 階'];
const fmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
const affixFmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:3});
const shortName=equipmentDisplayName;
const nameOf=id=>getAffixPresentation(id,1).name;
const css=new URL('./equipment-ui.css',import.meta.url).href;
const tag=(n,text,cls)=>{const e=document.createElement(n);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const button=(text,action,disabled=false,cls='')=>{const e=tag('button',text,'imm-btn eq-button '+cls);e.type='button';e.disabled=disabled;e.onclick=action;return e};
const hint=(text)=>tag('p',text,'eq-muted');
const title=(text)=>tag('h3',text);
const opt=(label,value)=>{const e=tag('option',label);e.value=value;return e};
function field(label,values,value,change,key){
 const l=tag('label',label,'eq-field'),s=tag('select');
 s.setAttribute('aria-label',label);s.dataset.eqKey=key;
 for(const [v,t] of values)s.append(opt(t,v));
 s.value=String(value);s.onchange=()=>change(s.value);l.append(s);return l;
}
function ensureStyle(){
 if(document.querySelector('link[data-equipment-ui-style]'))return;
 const link=tag('link');link.rel='stylesheet';link.href=css;link.dataset.equipmentUiStyle='';document.head.append(link);
}
function readableValue(line,value=line.value){
 if(line.id==='hp'||line.id==='qty')return '+'+affixFmt.format(value);
 return '+'+affixFmt.format(value*100)+'%';
}
function materials(cost,resources,{refund=false}={}){
 const list=tag('dl',null,'eq-materials');
 for(const [key,amount] of Object.entries(cost??{})){
  const dt=tag('dt',key),dd=tag('dd',refund?'+'+fmt.format(amount):fmt.format(amount)+' / '+fmt.format(resources[key]??0));
  if(!refund&&amount>(resources[key]??0)){dd.dataset.insufficient='true';dd.append(tag('small',' 不足 '+fmt.format(amount-(resources[key]??0))));}
  list.append(dt,dd);
 }
 return list;
}
function equipmentDetails(raw,{lockSet=null,onToggle=null,disabled=false}={}){
 const item=describeEquipment(raw),box=tag('div',null,'eq-lines');
 for(const line of item.lines){
  const row=tag('div',null,'eq-affix');row.dataset.affixId=line.id;row.dataset.lineId=line.lineId;row.dataset.main=String(line.main);
  const left=tag('button',null,'eq-affix-name');left.type='button';left.append(tag('small',line.main?'主':'副','eq-line-kind'),tag('span',nameOf(line.id)),tag('span','▾','eq-affix-arrow'));left.setAttribute('aria-label',nameOf(line.id)+'・效果及基準');
  const val=tag('strong',readableValue(line),'eq-number');
  const quality=tag('span',equipmentQualityText(line.quality.ratio),'eq-quality');quality.title='此詞綴相對階級基準的比率';
  val.setAttribute('aria-label','本件裝備實際加值 '+readableValue(line));row.append(left,val,quality);
  if(lockSet){const l=tag('label',null,'eq-lockline'),input=tag('input');input.type='checkbox';input.checked=lockSet.has(line.lineId);input.disabled=disabled;input.setAttribute('aria-label',(line.main?'鎖定主詞綴 ':'鎖定副詞綴 ')+(nameOf(line.id)));input.dataset.washLock=line.lineId;input.dataset.eqKey='wash-lock-'+line.lineId;l.append(input,tag('span','鎖定'));input.onchange=()=>onToggle(line.lineId,input.checked);row.append(l);}
  box.append(row);
  const info=tag('div',null,'eq-affix-info');info.dataset.affixInfoKey=item.id+':'+line.lineId;info.id='eq-info-'+crypto.randomUUID();left.setAttribute('aria-controls',info.id);Object.defineProperty(info,'open',{get:()=>!info.hidden,set:(open)=>{info.hidden=!open;left.setAttribute('aria-expanded',String(open));left.lastChild.textContent=open?'▴':'▾';if(open&&!info.firstChild)info.append(renderAbilityPresentation(line.id,item.tier,{affix:true,actualValue:readableValue(line),main:line.main,actualAlreadyVisible:true}));}});info.open=false;left.onclick=()=>{info.open=!info.open};box.append(info);
 }
 return box;
}
const defaultFilter=()=>({type:'all',tier:'all',main:'all',sub:'all',sort:'tier-quality'});
function filteredInventory(state,filter){
 const items=Object.values(state.gear.inventory).filter(item=>(filter.type==='all'||item.kind===filter.type)&&(filter.tier==='all'||String(item.tier)===filter.tier)&&(filter.main==='all'||item.main===filter.main)&&(filter.sub==='all'||item.lines.some(x=>!x.main&&x.id===filter.sub)));
 return items.sort((a,b)=>compareEquipment(a,b,filter.sort));
}
function panelRuntime({container,service,onLockChange,includeResources=true},render){
 ensureStyle();
 const root=tag('div',null,'equipment-ui'),meta=tag('p',null,'eq-message'),content=tag('div',null,'eq-body');
 root.dataset.equipmentUi='';meta.setAttribute('role','status');meta.setAttribute('aria-live','polite');meta.hidden=true;
 root.append(meta,content);container.append(root);
 const actions=createEquipmentActions(service);
 let disposed=false,busy=false,lastKey='',lastLock=false,message='',bad=false;const affixExpanded=new Set(),viewPending=new Set();
 const state=()=>service.getSnapshot()?.state;
 const locked=()=>busy||Boolean(state()?.gear.pending);
 const canAct=(s)=>!busy&&!s.activity&&!s.time?.sleepNotice&&service.isWritable();
 function status(text='',isBad=false){message=text;bad=isBad;meta.hidden=!message;meta.textContent=message;meta.dataset.error=String(bad);}
 function refresh(force=false){
  if(disposed)return;const s=state();if(!s)return;
  const key=JSON.stringify([s.gear,includeResources?s.resources:null,s.skills,s.items,s.activity?.id,s.time?.sleepNotice,service.isWritable(),busy]);
  const next=locked();if(next!==lastLock){lastLock=next;onLockChange?.(next);}
  if(!force&&key===lastKey)return;lastKey=key;
  // Keep selected filters/lock values on redraw and restore focused control
  // where possible; avoid the entire environment being replaced.
  const oldFocus=document.activeElement,focusKey=root.contains(oldFocus)?oldFocus.dataset.eqKey:null;
  const wasPending=root.dataset.pending==='true',oldView=content.dataset.eqView;root.dataset.pending=String(!!s.gear.pending);root.setAttribute('aria-busy',String(busy));for(const n of content.querySelectorAll('[data-affix-info-key]')){if(n.open)affixExpanded.add(n.dataset.affixInfoKey);else affixExpanded.delete(n.dataset.affixInfoKey);}content.replaceChildren();
  render(s,content,{actions,redraw:()=>refresh(true),run,markViewed,canAct:canAct(s),status});
  for(const n of content.querySelectorAll('[data-affix-info-key]'))if(affixExpanded.has(n.dataset.affixInfoKey))n.open=true;
  if(busy)for(const control of content.querySelectorAll('button,input,select'))control.disabled=true;
  if(focusKey)for(const c of root.querySelectorAll('[data-eq-key]'))if(c.dataset.eqKey===focusKey){if(!c.disabled)c.focus({preventScroll:true});break;}
  if(s.gear.pending&&!wasPending||oldView&&oldView!==content.dataset.eqView){const host=root.closest('.imm-dialog-body');if(host)host.scrollTop=0;}
 }
 async function run(action,success){
  if(busy||disposed)return;busy=true;status('');refresh(true);
  try{
   const result=await action();if(disposed)return;
   if(result?.result?.result?.status==='blocked-by-sleep')status('學園休眠待確認，操作未完成。',true);
   else if(success)status(typeof success==='function'?success(result):success);
  }catch(e){if(!disposed)status(e?.message??'操作未完成，請稍後再試。',true);}
  finally{busy=false;refresh(true);}
 }
 // Only a real inventory summary activation calls this. Read receipts
 // serialize alongside other player commands without locking the whole
 // inventory; rapidly opening different cards can mark each one exactly once.
 async function markViewed(equipmentId){
  const s=state();if(disposed||viewPending.has(equipmentId)||!s?.gear.inventory[equipmentId]?.newUnread||!service.isWritable()||s.activity||s.time?.sleepNotice||s.gear.pending)return;
  viewPending.add(equipmentId);try{const response=await actions.markViewed(equipmentId);if(response?.result?.result?.status==='blocked-by-sleep'&&!disposed)status('請先確認休眠回歸。',true);}
  catch(error){if(!disposed)status(error?.message??'未能記錄已讀狀態，請再次開啟。',true);}
  finally{viewPending.delete(equipmentId);refresh(true);}
 }
 return {root,refresh:()=>refresh(),isLocked:locked,dispose(){if(!disposed){disposed=true;root.remove();if(lastLock)onLockChange?.(false);}}};
}
function inventoryRenderer({allowSalvage=false,onWorkshop}={}){
 const filter=defaultFilter(),expanded=new Set();let confirmation=null,capsExpanded=false,guideExpanded=false,guideId=FORMAL_AFFIXES[0].id,guideTier=1;
 return (s,box,ctx)=>{
  const {actions,redraw,run,markViewed,canAct,status}=ctx;
  const requestSalvage=ids=>{const q=salvageQuote(s,ids);if(!q.allowed){status(q.reason,true);return;}confirmation={ids:[...ids],expectedRevisions:{...q.expectedRevisions},refund:{...q.refund}};redraw();};
  if(s.gear.pending){box.append(hint('請先回工坊完成裝備選擇。'));return;}
  const slots=tag('div',null,'eq-slots');
  for(const [kind,label] of Object.entries(types)){
   const current=s.gear.equipped[kind],slot=tag('div',null,'eq-slot');slot.dataset.equipmentSlot=kind;slot.append(tag('span',label,'eq-eyebrow'));
   if(current){const item=describeEquipment(s.gear.inventory[current]);slot.append(tag('strong',shortName(item)+' · '+tierNames[item.tier]));const q=tag('small','整體品質 '+equipmentQualityText(item.quality),'eq-slot-quality');q.dataset.eqOverallQuality=String(item.quality);slot.append(q);slot.append(button('卸下',()=>run(()=>actions.equip(kind,null),'已卸下'+label+'。'),!canAct));}
   else slot.append(tag('strong','未穿戴'));
   slots.append(slot);
  }
  box.append(title('穿戴中'),slots);
  if(Object.keys(s.gear.inventory).length){const caps=tag('details',null,'eq-cap-note');caps.append(tag('summary','詞綴有效上限'),hint('裝備顯示的是原始加值；實際戰鬥合計有效值上限：'+FORMAL_AFFIXES.filter(a=>a.cap!=null).map(a=>nameOf(a.id)+' '+fmt.format(a.cap*100)+'%').join('、')+'。'));caps.open=capsExpanded;caps.ontoggle=()=>{capsExpanded=caps.open};box.append(caps);}
  // All nineteen affixes are discoverable even before a player owns gear.
  const guide=tag('details',null,'eq-affix-guide');guide.dataset.affixGuide='';guide.append(tag('summary','裝備詞綴介紹'));
  const guideBody=tag('div',null,'eq-affix-guide-body'),choiceRow=tag('div',null,'eq-fields'),slot=tag('div',null,'eq-affix-guide-slot');guide.append(guideBody);guideBody.append(choiceRow,slot);
  function showGuide(){
   if(!guide.open)return;const open=slot.querySelector('[data-ability-detail]')?.open??false;
   slot.replaceChildren(renderAbilityPresentation(guideId,guideTier,{affix:true,detailOpen:open}));
  }
  choiceRow.append(field('詞綴',FORMAL_AFFIXES.map(a=>[a.id,nameOf(a.id)]),guideId,v=>{guideId=v;showGuide()},'affix-guide-id'),field('基準階級',[1,2,3,4].map(t=>[String(t),tierNames[t]]),guideTier,v=>{guideTier=Number(v);showGuide()},'affix-guide-tier'));
  guide.open=guideExpanded;guide.ontoggle=()=>{guideExpanded=guide.open;if(guide.open&&!slot.firstChild)showGuide()};if(guide.open)showGuide();box.append(guide);
  if(onWorkshop)box.append(button('前往工坊',onWorkshop,!canAct,'eq-primary'));
  if(!Object.keys(s.gear.inventory).length){box.append(title('持有裝備 0 件'),hint('尚未持有裝備。到工坊製作你的第一件裝備。'));return;}
  const filterBar=tag('div',null,'eq-fields');
  const set=(k,v)=>{filter[k]=v;confirmation=null;redraw()};
  const mainOptions=FORMAL_AFFIXES.filter(a=>a.pool!=='副').map(a=>[a.id,nameOf(a.id)]),subOptions=FORMAL_AFFIXES.filter(a=>a.pool!=='主').map(a=>[a.id,nameOf(a.id)]);
  filterBar.append(
   field('類別',[['all','所有裝備'],...Object.entries(types)],filter.type,v=>set('type',v),'filter-type'),
   field('階級',[['all','所有階級'],...[1,2,3,4].map(t=>[String(t),tierNames[t]])],filter.tier,v=>set('tier',v),'filter-tier'),
   field('主詞綴',[['all','不限'],...mainOptions],filter.main,v=>set('main',v),'filter-main'),
   field('副詞綴',[['all','不限'],...subOptions],filter.sub,v=>set('sub',v),'filter-sub'),
   field('排序',[['tier-quality','階級優先'],['quality-tier','品質優先']],filter.sort,v=>set('sort',v),'filter-sort')
  );
  const list=filteredInventory(s,filter),eligible=list.filter(i=>!i.locked&&s.gear.equipped[i.kind]!==i.id).map(i=>i.id);
  box.append(tag('h3','持有裝備 '+Object.keys(s.gear.inventory).length+' 件'),filterBar);
  if(allowSalvage){
   const tools=tag('div',null,'eq-tools');
   const batch=button('分解符合篩選的 '+eligible.length+' 件',()=>requestSalvage(eligible),!eligible.length||!canAct,'eq-danger');batch.dataset.eqAction='batch-salvage';
   tools.append(batch,hint('穿戴中或收藏鎖定的裝備不會分解。'));box.append(tools);
   if(confirmation){
    const q=salvageQuote(s,confirmation.ids),unchanged=q.allowed&&confirmation.ids.every(id=>q.expectedRevisions?.[id]===confirmation.expectedRevisions[id]),card=tag('section',null,'eq-confirm'),controls=tag('div',null,'eq-tools');card.dataset.salvageConfirm='';card.append(title('確定分解 '+confirmation.ids.length+' 件？'),hint('裝備將永久消失，僅返還原製作材料，不返還洗煉材料。'));
    card.append(materials(confirmation.refund,s.resources,{refund:true}));if(!unchanged)card.append(tag('p',q.reason??'裝備已變更，請取消並重新確認分解。','eq-reason'));
    const yes=button('確定分解',()=>{const {ids,expectedRevisions}=confirmation;confirmation=null;return run(()=>actions.salvage(ids,{expectedRevisions}),'已分解 '+ids.length+' 件裝備。');},!unchanged||!canAct,'eq-danger');yes.dataset.eqAction='confirm-salvage';
    controls.append(yes,button('取消',()=>{confirmation=null;redraw()},!canAct));card.append(controls);box.append(card);
   }
  }
  if(!list.length){box.append(hint(Object.keys(s.gear.inventory).length?'此篩選條件沒有裝備。':'尚未持有裝備。到工坊製作你的第一件裝備。'));return;}
  const cards=tag('div',null,'eq-inventory');
  for(const raw of list){
   const item=describeEquipment(raw),equipped=s.gear.equipped[item.kind]===item.id,card=tag('details',null,'eq-card eq-owned');
   card.dataset.equipmentId=item.id;
   const summary=tag('summary',null,'eq-owned-head'),head=tag('span',null,'eq-owned-name'),meta=tag('span',null,'eq-owned-meta');
   head.append(tag('small',tierNames[item.tier],'eq-tier'),tag('strong',shortName(item)));
   if(item.newUnread){const fresh=tag('span','New','eq-new');fresh.dataset.eqNew='';head.append(fresh);}
   const q=tag('span','整體品質 '+equipmentQualityText(item.quality),'eq-owned-quality');q.dataset.eqOverallQuality=String(item.quality);meta.append(q);
   if(equipped||item.locked)meta.append(tag('small',[equipped?'穿戴中':'',item.locked?'收藏鎖定':''].filter(Boolean).join('・'),'eq-owned-state'));
   summary.append(head,meta);card.append(summary);
   const details=tag('div',null,'eq-details');card.append(details);
   const mount=()=>{if(details.firstChild)return;
    const other=s.gear.inventory[s.gear.equipped[item.kind]],baseline=other&&other.id!==item.id?other:null;
    details.append(renderEquipmentComparison(s,{comparisonKey:'inventory:'+item.id,baseline,baselineLabel:'目前穿戴',alternatives:[{label:equipped?'目前穿戴':'所選裝備',item:raw}],slot:item.kind,emptyBaseline:!other,caption:!other?'此部位目前未穿戴裝備。':undefined}));
    const tools=tag('div',null,'eq-tools');
    const wear=button(equipped?'卸下':'穿戴',()=>run(()=>actions.equip(item.kind,equipped?null:item.id),equipped?'已卸下裝備。':'已穿戴 '+item.name+'。'),!canAct,equipped?'':'eq-primary');wear.dataset.eqAction='equip';tools.append(wear);
    const lock=button(item.locked?'解除收藏鎖':'收藏鎖定',()=>run(()=>actions.lock(item.id,!item.locked),item.locked?'已解除收藏鎖。':'已收藏鎖定，分解時將保留。'),!canAct);lock.dataset.eqAction='collection-lock';tools.append(lock);
    if(allowSalvage){const one=button('分解',()=>{requestSalvage([item.id]);box.querySelector('[data-salvage-confirm]')?.scrollIntoView({block:'nearest'});},equipped||item.locked||!canAct,'eq-danger');one.dataset.eqAction='single-salvage';tools.append(one);}
    details.append(tools);
   };
   card.open=expanded.has(item.id);if(card.open)mount();
   card.ontoggle=()=>{
    if(!card.isConnected)return;
    if(card.open){expanded.add(item.id);mount();}
    else expanded.delete(item.id);
   };
   summary.onclick=event=>{
    // Native summary click also covers the accessible keyboard activation.
    // Set our open state synchronously before any service redraw.
    event.preventDefault();card.open=!card.open;
    if(card.open){expanded.add(item.id);mount();if(item.newUnread)void markViewed(item.id);}
    else expanded.delete(item.id);
   };
   cards.append(card);
  }
  box.append(cards);
 };
}
export function mountEquipmentInventory({container,service,onWorkshop,onLockChange}={}){
 const view=panelRuntime({container,service,onLockChange,includeResources:false},inventoryRenderer({onWorkshop}));
 view.refresh();return view;
}
export function mountEquipmentWorkshop({container,service,onLockChange}={}){
 const craftChoices={kind:'weapon',tier:1,main:null};
 let mode='craft',resultId=null,washId=null,washRevision=null,wasPending=false;const lockedLines=new Set();
 const inventory=inventoryRenderer({allowSalvage:true});
 const view=panelRuntime({container,service,onLockChange},(s,box,ctx)=>{
  const {actions,redraw,run,canAct,status}=ctx;
  const pending=s.gear.pending;
  // The authoritative command receipt names the exact acquired equipment.
  // Never infer the result from inventory ordering or roll values.
  function craftResult(response){
   const r=response?.result?.result;
   if(r?.status==='pending')return '';
   if(!['created','selected'].includes(r?.status)||!r.equipmentId||!response.state?.gear.inventory[r.equipmentId])throw Error('未能讀取本次製作的新裝備。');
   resultId=r.equipmentId;mode='result';return '';
  }
  if(pending){
   box.dataset.eqView='choice';mode=pending.kind==='wash'?'wash':'craft';wasPending=true;
   const paid=tag('section',null,'eq-paid'),kind=pending.kind,craft=kind==='craft';
   paid.append(title(craft?'選擇要取得的裝備':'選擇洗煉結果'),
    hint(craft?'本次材料已消耗，選擇其中一件後立即取得。':'本次材料已消耗，可保留原裝備或採用一組洗煉結果。'));
   const choices=tag('div',null,'eq-candidates');choices.dataset.candidateKind=kind;choices.dataset.candidateCount=String(pending.candidates.length);
   const baseline=craft?s.gear.inventory[s.gear.equipped[pending.candidates[0].kind]]??null:pending.candidates[0];
   const makeChoice=(index)=>{
    const label=craft?'取得裝備 '+(index+1):index===0?'保留原裝備':pending.candidates.length===2?'採用結果':'採用結果 '+index;
    const choose=button(label,()=>run(()=>actions.choose(pending.id,index),craft?craftResult:index===0?'已保留原裝備，材料已消耗。':'已完成洗煉。'),!canAct,'eq-primary');choose.dataset.eqAction='choose';choose.dataset.candidateIndex=String(index);return choose;
   };
   const alternatives=pending.candidates.flatMap((item,index)=>craft?[{label:'新裝備 '+(index+1),item,control:makeChoice(index)}]:index?[{label:pending.candidates.length===2?'洗煉結果':'洗煉結果 '+index,item,control:makeChoice(index)}]:[]);
   if(!craft){
    // Decision for the original belongs in its left column, alongside the two results.
    const originalControl=makeChoice(0);
    const comparison=renderEquipmentComparison(s,{comparisonKey:'wash:'+pending.id,baseline,baselineLabel:'原裝備',alternatives,slot:baseline.kind,fullBodyLabel:'全身有效數值（假設穿戴該件）'});
    const originalCell=comparison.querySelector('tfoot tr td');if(originalCell)originalCell.append(originalControl);
    choices.append(comparison);
   }else{
    choices.append(renderEquipmentComparison(s,{comparisonKey:'craft:'+pending.id,baseline,baselineLabel:'目前穿戴',alternatives,slot:pending.candidates[0].kind,emptyBaseline:!baseline,caption:!baseline?'此部位目前未穿戴裝備。':undefined}));
   }
   paid.append(choices);box.append(paid);return;
  }
  if(wasPending){wasPending=false;lockedLines.clear();washRevision=null;}
  box.dataset.eqView=mode;
  const nav=tag('nav',null,'eq-tabs');nav.setAttribute('aria-label','工坊功能');
  for(const [id,label] of [['craft','製作'],['wash','洗煉'],['inventory','裝備管理']]){
   const b=button(label,()=>{mode=id;status('');redraw()},!canAct);b.dataset.eqMode=id;b.setAttribute('aria-pressed',String(mode===id||mode==='result'&&id==='craft'));nav.append(b);
  }
  box.append(nav);
  if(mode==='result'){
   const item=s.gear.inventory[resultId];
   if(!item){mode='craft';resultId=null;redraw();return;}
   const equipped=s.gear.equipped[item.kind]===item.id,worn=s.gear.inventory[s.gear.equipped[item.kind]];
   const section=tag('section',null,'eq-result');section.dataset.eqResult=item.id;section.append(title('取得新裝備'),hint(equipped?'已穿戴這件裝備。':'已放入裝備管理。'));
   section.append(renderEquipmentComparison(s,{comparisonKey:'result:'+item.id,baseline:worn&&!equipped?worn:null,alternatives:[{label:equipped?'新裝備・已穿戴':'新裝備',item}],slot:item.kind,emptyBaseline:!worn,caption:!worn?'此部位目前未穿戴裝備。':undefined}));
   const tools=tag('div',null,'eq-tools eq-result-actions'),wear=button(equipped?'已穿戴':'立即穿戴',()=>run(()=>actions.equip(item.kind,item.id),'已穿戴 '+describeEquipment(item).name+'。'),equipped||!canAct,'eq-primary');
   wear.dataset.eqAction='result-equip';tools.append(wear);
   const wash=button('洗煉此裝備',()=>{mode='wash';washId=item.id;washRevision=null;lockedLines.clear();status('');redraw();},!canAct);wash.dataset.eqAction='result-wash';tools.append(wash);
   const again=button('繼續製作',()=>{mode='craft';status('');redraw()},!canAct);again.dataset.eqAction='continue-craft';tools.append(again);
   section.append(tools);box.append(section);return;
  }
  if(mode==='inventory'){inventory(s,box,ctx);return;}
  if(mode==='craft'){
   const bases=EQUIPMENT_BASES.filter(b=>b.kind===craftChoices.kind&&b.tier===craftChoices.tier);
   const selected=bases.find(b=>b.main===craftChoices.main)??bases[0];craftChoices.main=selected.main;
   const quote=craftQuote(s,selected.baseId);
   const controls=tag('div',null,'eq-fields');
   controls.append(field('類別',Object.entries(types),craftChoices.kind,v=>{craftChoices.kind=v;craftChoices.main=null;redraw()},'craft-kind'),
    field('階級',[1,2,3,4].map(x=>[String(x),tierNames[x]]),craftChoices.tier,v=>{craftChoices.tier=Number(v);redraw()},'craft-tier'),
    field('基礎裝備',bases.map(x=>[x.main,shortName(x)]),selected.main,v=>{craftChoices.main=v;redraw()},'craft-base'));
   const card=tag('section',null,'eq-card eq-recipe'),cost=tag('div',null,'eq-cost');
   const intro=hint('主詞綴固定為'+nameOf(selected.main)+'，'+selected.tier+'條不同副詞綴及各條數值隨機抽取。');intro.classList.add('eq-intro');card.append(title(shortName(selected)+' · '+tierNames[selected.tier]),intro);const mainInfo=disclosureAbilityPresentation(selected.main,selected.tier,{affix:true,main:true,label:nameOf(selected.main)+'・效果及基準'});mainInfo.dataset.affixInfoKey='craft:'+selected.baseId;card.append(mainInfo);
   cost.append(tag('h4','需要材料 / 持有'),materials(quote.cost,s.resources));card.append(cost);
   if(!quote.allowed)card.append(tag('p',quote.reason,'eq-reason'));
   else if(quote.candidateCount===2){const note=hint('特殊道具效果：本次可從兩件新裝備中選一件。');note.classList.add('eq-quote-note');card.append(note);}
   const make=button('製作裝備',()=>run(()=>actions.craft(selected.baseId),craftResult),!quote.allowed||!canAct,'eq-primary');
   make.dataset.eqAction='craft';card.append(make);box.append(controls,card);
   return;
  }
  const list=Object.values(s.gear.inventory).sort((a,b)=>compareEquipment(a,b,'tier-quality'));
  if(!list.length){box.append(hint('尚未持有可洗煉的裝備。先製作裝備，再調整其詞綴數值。'));return;}
  const item=s.gear.inventory[washId]??list[0];if(item.id!==washId||item.revision!==washRevision){lockedLines.clear();washId=item.id;washRevision=item.revision;}
  const described=describeEquipment(item),quote=washQuote(s,item.id,[...lockedLines]),card=tag('section',null,'eq-card eq-recipe');
  box.append(field('洗煉裝備',list.map(x=>{const d=describeEquipment(x);return [x.id,d.name+' · 整體品質 '+equipmentQualityText(d.quality)+(s.gear.equipped[x.kind]===x.id?' · 穿戴中':'')+(x.locked?' · 收藏鎖定':'')]}),washId,v=>{washId=v;washRevision=null;lockedLines.clear();redraw()},'wash-item'));
  const intro=hint('洗煉保留種類與階級，重抽所有未鎖定詞綴的數值。此處的詞綴鎖不會影響收藏鎖。');intro.classList.add('eq-intro');
  card.append(title(shortName(described)+' · '+tierNames[item.tier]),
   intro,
   equipmentDetails(item,{lockSet:lockedLines,disabled:!canAct,onToggle:(id,value)=>{if(value)lockedLines.add(id);else lockedLines.delete(id);redraw()}}));
  const costs=tag('div',null,'eq-cost');costs.append(tag('h4','需要材料 / 持有'),materials(quote.cost,s.resources));card.append(costs);
  if(!quote.allowed)card.append(tag('p',quote.reason,'eq-reason'));
  else{const note=hint(quote.candidateCount>2?'特殊道具效果：原值或兩組新值擇一。':'原值或一組新值擇一。');note.classList.add('eq-quote-note');card.append(note);}
  const wash=button('洗煉裝備',()=>run(()=>actions.wash(item.id,[...lockedLines])),!quote.allowed||!canAct,'eq-primary');wash.dataset.eqAction='wash';
  card.append(wash);box.append(card);
 });
 view.refresh();return view;
}
