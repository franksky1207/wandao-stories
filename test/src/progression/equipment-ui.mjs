// C2 presentation: equipment quotes, rolls, locks, ownership and receipts come
// exclusively from the player service and the equipment domain.
import {renderAbilityPresentation,disclosureAbilityPresentation} from './ability-view.mjs';
import {getAffixPresentation} from './ability-presentation.mjs';
import {EQUIPMENT_BASES,FORMAL_AFFIXES,craftQuote,washQuote,salvageQuote,createEquipmentActions,describeEquipment} from './equipment.mjs';
const types={weapon:'武器',armor:'防具',accessory:'飾品'};
const tierNames=['','I 階','II 階','III 階','IV 階'];
const affixes=new Map(FORMAL_AFFIXES.map(x=>[x.id,x]));
const fmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
const affixFmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:3});
const shortName=item=>item.name.replace(/・(?:I|II|III|IV)階$/,'');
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
function deltaText(line,d){return (d>=0?'+':'−')+affixFmt.format(Math.abs(d)*(line.id==='hp'||line.id==='qty'?1:100))+(line.id==='hp'||line.id==='qty'?'':'%');}
function materials(cost,resources,{refund=false}={}){
 const list=tag('dl',null,'eq-materials');
 for(const [key,amount] of Object.entries(cost??{})){
  const dt=tag('dt',key),dd=tag('dd',refund?'+'+fmt.format(amount):fmt.format(amount)+' / '+fmt.format(resources[key]??0));
  if(!refund&&amount>(resources[key]??0)){dd.dataset.insufficient='true';dd.append(tag('small',' 不足 '+fmt.format(amount-(resources[key]??0))));}
  list.append(dt,dd);
 }
 return list;
}
function equipmentDetails(raw,{compare=null,lockSet=null,onToggle=null,disabled=false}={}){
 const item=describeEquipment(raw),box=tag('div',null,'eq-lines');
 const mainMap=new Map();if(compare)for(const line of compare.lines)mainMap.set(line.main+':'+line.id,line.value);
 for(const line of item.lines){
  const row=tag('div',null,'eq-affix');row.dataset.affixId=line.id;row.dataset.lineId=line.lineId;row.dataset.main=String(line.main);
  const left=tag('button',null,'eq-affix-name');left.type='button';left.append(tag('small',line.main?'主':'副','eq-line-kind'),tag('span',nameOf(line.id)),tag('span','▾','eq-affix-arrow'));left.setAttribute('aria-label',nameOf(line.id)+'・效果及基準');
  const val=tag('strong',readableValue(line),'eq-number');
  const quality=tag('span',line.quality.label,'eq-quality');quality.dataset.quality=line.quality.label;
  val.setAttribute('aria-label','本件裝備實際加值 '+readableValue(line));row.append(left,val,quality);
  if(compare){
   const before=mainMap.get(line.main+':'+line.id);
   if(before==null){row.append(tag('small','新詞綴','eq-delta'));}
   else{
    const d=line.value-before;const dnode=tag('small',deltaText(line,d),'eq-delta');
    dnode.dataset.direction=d>0?'up':d<0?'down':'same';row.append(dnode);
   }
  }
  if(lockSet){const l=tag('label',null,'eq-lockline'),input=tag('input');input.type='checkbox';input.checked=lockSet.has(line.lineId);input.disabled=disabled;input.setAttribute('aria-label',(line.main?'鎖定主詞綴 ':'鎖定副詞綴 ')+(nameOf(line.id)));input.dataset.washLock=line.lineId;input.dataset.eqKey='wash-lock-'+line.lineId;l.append(input,tag('span','鎖定'));input.onchange=()=>onToggle(line.lineId,input.checked);row.append(l);}
  box.append(row);
  const info=tag('div',null,'eq-affix-info');info.dataset.affixInfoKey=item.id+':'+line.lineId;info.id='eq-info-'+crypto.randomUUID();left.setAttribute('aria-controls',info.id);Object.defineProperty(info,'open',{get:()=>!info.hidden,set:(open)=>{info.hidden=!open;left.setAttribute('aria-expanded',String(open));left.lastChild.textContent=open?'▴':'▾';if(open&&!info.firstChild)info.append(renderAbilityPresentation(line.id,item.tier,{affix:true,actualValue:readableValue(line),main:line.main,actualAlreadyVisible:true}));}});info.open=false;left.onclick=()=>{info.open=!info.open};box.append(info);
 }
 return box;
}
function summaryCard(raw,{label,compare=null,controls=null}={}){
 const item=describeEquipment(raw);const card=tag('article',null,'eq-card');
 if(label)card.append(tag('p',label,'eq-eyebrow'));
 const head=tag('div',null,'eq-card-head');
 head.append(tag('h4',shortName(item)),tag('span',tierNames[item.tier],'eq-tier'));
 card.append(head,equipmentDetails(raw,{compare}));if(controls)card.append(controls);return card;
}
function selectionComparison(item,other){
 if(!other||other.id===item.id)return null;
 const wrap=tag('div',null,'eq-compare');wrap.append(summaryCard(other,{label:'目前穿戴'}),summaryCard(item,{label:'此件裝備',compare:other}));
 return wrap;
}
const defaultFilter=()=>({type:'all',tier:'all',main:'all',sub:'all',sort:'recent'});
function filteredInventory(state,filter){
 const items=Object.values(state.gear.inventory).filter(item=>(filter.type==='all'||item.kind===filter.type)&&(filter.tier==='all'||String(item.tier)===filter.tier)&&(filter.main==='all'||item.main===filter.main)&&(filter.sub==='all'||item.lines.some(x=>!x.main&&x.id===filter.sub)));
 if(filter.sort==='tier')items.sort((a,b)=>b.tier-a.tier||b.createdAt-a.createdAt);
 else if(filter.sort==='quality')items.sort((a,b)=>describeEquipment(b).quality-describeEquipment(a).quality||b.createdAt-a.createdAt);
 else items.sort((a,b)=>b.createdAt-a.createdAt||String(b.id).localeCompare(a.id));
 return items;
}
function panelRuntime({container,service,onLockChange,includeResources=true},render){
 ensureStyle();
 const root=tag('div',null,'equipment-ui'),meta=tag('p',null,'eq-message'),content=tag('div',null,'eq-body');
 root.dataset.equipmentUi='';meta.setAttribute('role','status');meta.setAttribute('aria-live','polite');meta.hidden=true;
 root.append(meta,content);container.append(root);
 const actions=createEquipmentActions(service);
 let disposed=false,busy=false,lastKey='',lastLock=false,message='',bad=false;const affixExpanded=new Set();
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
  const wasPending=root.dataset.pending==='true';root.dataset.pending=String(!!s.gear.pending);root.setAttribute('aria-busy',String(busy));for(const n of content.querySelectorAll('[data-affix-info-key]')){if(n.open)affixExpanded.add(n.dataset.affixInfoKey);else affixExpanded.delete(n.dataset.affixInfoKey);}content.replaceChildren();
  render(s,content,{actions,redraw:()=>refresh(true),run,canAct:canAct(s),status});
  for(const n of content.querySelectorAll('[data-affix-info-key]'))if(affixExpanded.has(n.dataset.affixInfoKey))n.open=true;
  if(busy)for(const control of content.querySelectorAll('button,input,select'))control.disabled=true;
  if(focusKey)for(const c of root.querySelectorAll('[data-eq-key]'))if(c.dataset.eqKey===focusKey){if(!c.disabled)c.focus({preventScroll:true});break;}
  if(s.gear.pending&&!wasPending){const host=root.closest('.imm-dialog-body');if(host)host.scrollTop=0;}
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
 return {root,refresh:()=>refresh(),isLocked:locked,dispose(){if(!disposed){disposed=true;root.remove();if(lastLock)onLockChange?.(false);}}};
}
function inventoryRenderer({allowSalvage=false,onWorkshop}={}){
 const filter=defaultFilter(),expanded=new Set(),comparisonExpanded=new Set();let confirmation=null,capsExpanded=false,guideExpanded=false,guideId=FORMAL_AFFIXES[0].id,guideTier=1;
 return (s,box,ctx)=>{
  const {actions,redraw,run,canAct,status}=ctx;
  const requestSalvage=ids=>{const q=salvageQuote(s,ids);if(!q.allowed){status(q.reason,true);return;}confirmation={ids:[...ids],expectedRevisions:{...q.expectedRevisions},refund:{...q.refund}};redraw();};
  if(s.gear.pending){box.append(hint('請先回工坊完成候選選擇。'));return;}
  const slots=tag('div',null,'eq-slots');
  for(const [kind,label] of Object.entries(types)){
   const current=s.gear.equipped[kind],slot=tag('div',null,'eq-slot');slot.dataset.equipmentSlot=kind;slot.append(tag('span',label,'eq-eyebrow'));
   if(current){const item=describeEquipment(s.gear.inventory[current]);slot.append(tag('strong',shortName(item)+' · '+tierNames[item.tier]));slot.append(button('卸下',()=>run(()=>actions.equip(kind,null),'已卸下'+label+'。'),!canAct));}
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
   field('排序',[['recent','取得時間（新到舊）'],['tier','階級（高到低）'],['quality','主詞綴數值品質（高到低）']],filter.sort,v=>set('sort',v),'filter-sort')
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
   const summary=tag('summary',null,'eq-owned-head');summary.append(tag('strong',shortName(item)),tag('span',tierNames[item.tier]+' · '+readableValue(item.lines[0])+' '+item.lines[0].quality.label+(equipped?' · 穿戴中':'')+(item.locked?' · 收藏鎖定':''),'eq-tier'));card.append(summary);
   const details=tag('div',null,'eq-details');details.append(equipmentDetails(raw));
   const tools=tag('div',null,'eq-tools');
   const wear=button(equipped?'卸下':'穿戴',()=>run(()=>actions.equip(item.kind,equipped?null:item.id),equipped?'已卸下裝備。':'已穿戴 '+item.name+'。'),!canAct,equipped?'':'eq-primary');wear.dataset.eqAction='equip';tools.append(wear);
   const lock=button(item.locked?'解除收藏鎖':'收藏鎖定',()=>run(()=>actions.lock(item.id,!item.locked),item.locked?'已解除收藏鎖。':'已收藏鎖定，分解時將保留。'),!canAct);lock.dataset.eqAction='collection-lock';tools.append(lock);
   if(allowSalvage){const one=button('分解',()=>{requestSalvage([item.id]);box.querySelector('[data-salvage-confirm]')?.scrollIntoView({block:'nearest'});},equipped||item.locked||!canAct,'eq-danger');one.dataset.eqAction='single-salvage';tools.append(one);}
   details.append(tools);
   const other=s.gear.inventory[s.gear.equipped[item.kind]],comparison=selectionComparison(raw,other);
   if(comparison){const compare=tag('details',null,'eq-compare-toggle');compare.append(tag('summary','與目前穿戴比較'),comparison);compare.open=comparisonExpanded.has(item.id);compare.ontoggle=()=>{if(compare.open)comparisonExpanded.add(item.id);else comparisonExpanded.delete(item.id)};details.append(compare);}
   card.append(details);card.open=expanded.has(item.id);card.ontoggle=()=>{if(card.open)expanded.add(item.id);else expanded.delete(item.id)};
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
 let mode='craft',washId=null,washRevision=null,wasPending=false;const lockedLines=new Set();
 const inventory=inventoryRenderer({allowSalvage:true});
 const view=panelRuntime({container,service,onLockChange},(s,box,ctx)=>{
  const {actions,redraw,run,canAct,status}=ctx;
  const pending=s.gear.pending;
  if(pending){
   mode=pending.kind==='wash'?'wash':'craft';wasPending=true;
   const paid=tag('section',null,'eq-paid'),kind=pending.kind,craft=kind==='craft';
   paid.append(title(craft?'選擇要取得的裝備':'選擇洗煉結果'),
    hint(craft?'本次材料已消耗，只能取得其中一件。選定後另一件消失。':'本次材料已消耗，可保留原裝備或採用一組新數值，不能逐條挑選。'));
   const choices=tag('div',null,'eq-candidates');choices.dataset.candidateKind=kind;choices.dataset.candidateCount=String(pending.candidates.length);
   const compare=craft?null:pending.candidates[0];
   pending.candidates.forEach((item,index)=>{
    const label=craft?'候選 '+(index+1):index===0?'原裝備':'洗煉候選 '+String.fromCharCode(64+index);
    const choose=button(craft?'選擇這件裝備':index===0?'保留原裝備':'採用此結果',()=>run(()=>actions.choose(pending.id,index),craft?'已取得選擇的裝備。':index===0?'已保留原裝備，材料已消耗。':'已完成洗煉。'),!canAct,'eq-primary');
    choose.dataset.eqAction='choose';choose.dataset.candidateIndex=String(index);choose.setAttribute('aria-label',craft?'選擇候選 '+(index+1):index===0?'保留原裝備':'採用洗煉候選 '+String.fromCharCode(64+index));
    choices.append(summaryCard(item,{label,compare:craft?s.gear.inventory[s.gear.equipped[item.kind]]:index?compare:null,controls:choose}));
   });
   paid.append(choices);box.append(paid);return;
  }
  if(wasPending){wasPending=false;lockedLines.clear();washRevision=null;}
  const nav=tag('nav',null,'eq-tabs');nav.setAttribute('aria-label','工坊功能');
  for(const [id,label] of [['craft','製作'],['wash','洗煉'],['inventory','裝備管理']]){
   const b=button(label,()=>{mode=id;status('');redraw()},!canAct);b.dataset.eqMode=id;b.setAttribute('aria-pressed',String(mode===id));nav.append(b);
  }
  box.append(nav);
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
   else if(quote.candidateCount===2){const note=hint('特殊道具效果：本次可從兩件候選中選一件。');note.classList.add('eq-quote-note');card.append(note);}
   const make=button('製作裝備',()=>run(()=>actions.craft(selected.baseId),quote.candidateCount===2?null:'已取得裝備，可在裝備管理或角色裝備分頁查看。'),!quote.allowed||!canAct,'eq-primary');
   make.dataset.eqAction='craft';card.append(make);box.append(controls,card);
   return;
  }
  const list=Object.values(s.gear.inventory);
  if(!list.length){box.append(hint('尚未持有可洗煉的裝備。先製作裝備，再調整其詞綴數值。'));return;}
  const item=s.gear.inventory[washId]??list[0];if(item.id!==washId||item.revision!==washRevision){lockedLines.clear();washId=item.id;washRevision=item.revision;}
  const described=describeEquipment(item),quote=washQuote(s,item.id,[...lockedLines]),card=tag('section',null,'eq-card eq-recipe');
  box.append(field('洗煉裝備',list.map(x=>{const d=describeEquipment(x);return [x.id,d.name+' · '+readableValue(d.lines[0])+' '+d.lines[0].quality.label+(s.gear.equipped[x.kind]===x.id?' · 穿戴中':'')+(x.locked?' · 收藏鎖定':'')]}),washId,v=>{washId=v;washRevision=null;lockedLines.clear();redraw()},'wash-item'));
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
