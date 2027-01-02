// One read-only comparison surface for crafting, washing and selecting gear.
// All rolls, ratios and effective caps are read from the equipment/engine
// authorities. Nothing displayed here can mutate ownership or combat stats.
import {describeEquipment,FORMAL_AFFIXES} from './equipment.mjs';
import {effectiveGear} from '../battle/engine/catalog.mjs';
import {getAffixPresentation} from './ability-presentation.mjs';
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n};
const fmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:3});
const qualityFmt=new Intl.NumberFormat('zh-TW',{minimumFractionDigits:1,maximumFractionDigits:1});
const affixById=new Map(FORMAL_AFFIXES.map(a=>[a.id,a]));
const flat=id=>id==='hp'||id==='qty';
const tierNames=['','I 階','II 階','III 階','IV 階'];
export const equipmentQualityText=ratio=>qualityFmt.format(ratio*100)+'%';
export const equipmentValueText=(id,value,{signed=true}={})=>(signed?'+':'')+fmt.format(value*(flat(id)?1:100))+(flat(id)?'':'%');
export const equipmentDisplayName=item=>item.name.replace(/・(?:I|II|III|IV)階$/,'');
export function itemAffixGroups(item){
 const groups=new Map();for(const line of item?.lines??[]){const row=groups.get(line.id)??{total:0,lines:[]};row.total+=line.value;row.lines.push(line);groups.set(line.id,row);}return groups;
}
function fullBody(state,item,slot){
 const raw={};
 for(const key of Object.keys(state.gear.equipped)){
  const eq=key===slot?item:state.gear.inventory[state.gear.equipped[key]];
  for(const l of eq?.lines??[])raw[l.id]=(raw[l.id]??0)+l.value;
 }
 return effectiveGear(raw);
}
const compareDelta=(before,after)=>{
 const value=after-before;if(!before&&after)return {kind:'new',value};if(before&&!after)return {kind:'lost',value};
 return {kind:Math.abs(value)<1e-12?'same':value>0?'up':'down',value};
};
/** Explicit columns, baseline left when present. No fabricated empty gear. */
export function buildEquipmentComparison(state,{baseline=null,baselineLabel='目前穿戴',alternatives,slot,emptyBaseline=false}){
 const input=baseline?[{label:baselineLabel,item:baseline,baseline:true},...alternatives]:alternatives;
 const columns=input.map(c=>({...c,item:describeEquipment(c.item),groups:itemAffixGroups(c.item),full:fullBody(state,c.item,slot??c.item.kind)}));
 const compareTo=baseline?columns[0]:emptyBaseline?{groups:new Map(),full:fullBody(state,null,slot??columns[0]?.item.kind)}:null;
 const present=new Set(columns.flatMap(c=>[...c.groups.keys()]));
 const ordered=[...new Set(columns.map(c=>c.item.main).concat(FORMAL_AFFIXES.map(a=>a.id)))].filter(id=>present.has(id));
 const rows=ordered.map(id=>({id,values:columns.map(c=>{const g=c.groups.get(id),before=compareTo?.groups.get(id)?.total??0;return {group:g??null,delta:!compareTo||c.baseline?null:compareDelta(before,g?.total??0)};})}));
 const capRows=ordered.filter(id=>affixById.get(id)?.cap!=null).map(id=>({id,cap:affixById.get(id).cap,values:columns.map(c=>({total:c.full.totals[id],effective:c.full.effective[id],delta:!compareTo||c.baseline?null:compareDelta(compareTo.full.effective[id],c.full.effective[id])}))}));
 return {columns,rows,capRows,baseline:!!baseline,emptyBaseline};
}
function deltaNode(id,delta){
 if(!delta)return null;
 const d=delta.value*(flat(id)?1:100),kind=delta.kind;
 if(kind==='same')return node('small','不變','eq-table-delta');
 const rounded=fmt.format(Math.abs(d)),v=node('small',null,'eq-table-delta');v.dataset.eqDelta=kind;v.dataset.deltaValue=String(delta.value);
 // Explicit signs + text prevent color-only distinctions; percentage stat
 // differences are percentage points, not multiplicative improvements.
 const direction=delta.value>0?'+':'−';v.append(node('span',direction+(Number(rounded.replace(/,/g,''))===0?'<0.001':rounded),'eq-table-delta-number'),node('span',flat(id)?(id==='hp'?' 點':' 個'):' 百分點','eq-table-unit'));
 if(kind==='new'||kind==='lost')v.append(node('span',kind==='new'?'新增':'失去','eq-table-change-label'));
 return v;
}
function effectDisclosure(id,key,colspan,tier){
 const summary=node('button',getAffixPresentation(id,1).name,'eq-table-affix-name');summary.type='button';summary.append(node('span',' ▾','eq-table-arrow'));
 const row=node('tr',null,'eq-table-affix-info');row.dataset.affixInfoKey=key;row.id='eq-comparison-info-'+crypto.randomUUID();summary.setAttribute('aria-controls',row.id);
 const td=node('td');td.colSpan=colspan;row.append(td);
 Object.defineProperty(row,'open',{get:()=>!row.hidden,set:open=>{row.hidden=!open;summary.setAttribute('aria-expanded',String(open));summary.lastChild.textContent=open?' ▴':' ▾';if(open&&!td.firstChild){const p=getAffixPresentation(id,tier);td.append(node('p',p.description));if(p.details?.rules?.length){const ul=node('ul');for(const rule of p.details.rules)ul.append(node('li',rule));td.append(ul);}}}});
 row.open=false;summary.onclick=()=>{row.open=!row.open};return {summary,row};
}
export function renderEquipmentComparison(state,{comparisonKey='gear-comparison',caption,fullBodyLabel,baseline=null,baselineLabel='目前穿戴',alternatives,slot,emptyBaseline=false}){
 const model=buildEquipmentComparison(state,{baseline,baselineLabel,alternatives,slot,emptyBaseline});
 const wrap=node('section',null,'eq-table-wrap');wrap.dataset.eqComparison=comparisonKey;wrap.dataset.eqComparisonColumns=String(model.columns.length);
 if(caption)wrap.append(node('p',caption,'eq-table-note'));
 const table=node('table',null,'eq-compare-table');table.style.setProperty('--eq-column-count',model.columns.length);table.setAttribute('aria-label','裝備詞綴對照');table.setAttribute('role','table');
 const head=node('thead'),hdr=node('tr'),rowName=node('th','詞綴');rowName.scope='col';hdr.append(rowName);
 for(const [index,c] of model.columns.entries()){
  const th=node('th',null,'eq-table-heading');th.scope='col';th.dataset.eqCompareColumn=String(index);th.dataset.eqColumnRole=c.baseline?'baseline':'alternative';
  th.append(node('strong',c.label,'eq-table-label'),node('span',equipmentDisplayName(c.item),'eq-table-item-name'),node('small',tierNames[c.item.tier],'eq-table-tier'),node('small','整體品質','eq-table-quality-label'));
  const q=node('strong',equipmentQualityText(c.item.quality),'eq-table-quality');q.dataset.eqOverallQuality=String(c.item.quality);th.append(q);hdr.append(th);
 }
 head.append(hdr);table.append(head);const body=node('tbody');
 for(const row of model.rows){
  const tr=node('tr',null,'eq-table-affix-row');tr.dataset.eqCompareAffix=row.id;
  const th=node('th');th.scope='row';const info=effectDisclosure(row.id,comparisonKey+':'+row.id,model.columns.length+1,model.columns[0].item.tier);th.append(info.summary);tr.append(th);
  for(const [index,v] of row.values.entries()){
   const td=node('td',null,'eq-table-value');td.dataset.eqCompareValue=String(index);
   const total=node('strong',v.group?equipmentValueText(row.id,v.group.total):'—','eq-table-total');if(v.group)total.dataset.eqRawValue=String(v.group.total);td.append(total);
   if(v.group){
    if(v.group.lines.length===1)td.append(node('small',v.group.lines[0].main?'主詞綴':'副詞綴','eq-table-raw'));
    else for(const l of v.group.lines){const raw=node('small',(l.main?'主 ':'副 ')+equipmentValueText(l.id,l.value),'eq-table-raw');raw.dataset.eqRawLine=l.main?'main':'sub';raw.dataset.eqRawLineValue=String(l.value);td.append(raw);}
   }
   const d=deltaNode(row.id,v.delta);if(d)td.append(d);tr.append(td);
  }
  body.append(tr,info.row);
 }
 if(model.capRows.length){
  const title=node('tr',null,'eq-table-cap-heading'),th=node('th',fullBodyLabel??'全身有效數值（假設穿戴該件）');th.colSpan=model.columns.length+1;title.append(th);body.append(title);const note=node('tr',null,'eq-table-cap-note'),noteCell=node('td','暴擊率與暴擊傷害含角色基礎值；以下不計技能、道具及其他臨場效果。');noteCell.colSpan=model.columns.length+1;note.append(noteCell);body.append(note);
  for(const row of model.capRows){
   const tr=node('tr',null,'eq-table-cap-row');tr.dataset.eqCompareCap=row.id;const name=node('th');name.scope='row';name.append(node('span',getAffixPresentation(row.id,1).name),node('small','上限 '+equipmentValueText(row.id,row.cap,{signed:false}),'eq-table-cap-limit'));tr.append(name);
   for(const [index,v] of row.values.entries()){
    const td=node('td',null,'eq-table-value');td.dataset.eqCompareValue=String(index);const value=node('strong',equipmentValueText(row.id,v.effective,{signed:false}),'eq-table-total');value.dataset.eqEffectiveValue=String(v.effective);td.append(value);
    if(v.total>v.effective+1e-12){const clip=node('small','原合計 '+equipmentValueText(row.id,v.total,{signed:false}),'eq-table-cap-over');clip.dataset.eqRawFullValue=String(v.total);td.append(clip);}
    const d=deltaNode(row.id,v.delta);if(d)td.append(d);tr.append(td);
   }body.append(tr);
  }
 }
 table.append(body);
 if(model.columns.some(c=>c.control)){
  const foot=node('tfoot'),tr=node('tr',null,'eq-table-actions'),label=node('th','選擇裝備');label.scope='row';tr.append(label);
  for(const c of model.columns){const td=node('td');if(c.control)td.append(c.control);tr.append(td);}foot.append(tr);table.append(foot);
 }
 for(const n of table.querySelectorAll('thead,tbody,tfoot'))n.setAttribute('role','rowgroup');
 for(const n of table.querySelectorAll('tr'))n.setAttribute('role','row');
 for(const n of table.querySelectorAll('th'))n.setAttribute('role',n.scope==='col'?'columnheader':'rowheader');
 for(const n of table.querySelectorAll('td'))n.setAttribute('role','cell');
 wrap.append(table);return wrap;
}
