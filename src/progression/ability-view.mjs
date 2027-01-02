// Shared read-only, progressively disclosed player information. No save or
// combat writes; all values come from the single presentation projection.
import {getAbilityPresentation,getAffixPresentation} from './ability-presentation.mjs';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n};
const css=new URL('./ability-view.css',import.meta.url).href;
let abilityAssetBase=new URL('../../',import.meta.url).href;
export function configureAbilityAssetBase(base){if(base)abilityAssetBase=new URL(String(base).replace(/\/?$/,'/'),import.meta.url).href;}
export function ensureAbilityViewStyle(){
 if(document.querySelector('link[data-ability-view-style]'))return;
 const link=el('link');link.rel='stylesheet';link.href=css;link.dataset.abilityViewStyle='';document.head.append(link);
}
export function createAbilityIcon(id,tier=1){
 ensureAbilityViewStyle();const p=getAbilityPresentation(id,tier),img=el('img',null,'ability-view-icon');img.alt='';img.width=40;img.height=40;img.loading='lazy';img.decoding='async';
 if(p.icon)img.src=new URL(p.icon,abilityAssetBase).href;
 return img;
}
export function abilityHeader(id,tier,{name,category}={}){
 const p=getAbilityPresentation(id,tier),title=el('span',null,'ability-view-title');
 title.append(el('strong',name??p.name),el('small',category??p.type.join('・')));
 return [createAbilityIcon(id,tier),title];
}
function addMetrics(box,fields){
 if(!fields?.length)return;
 const dl=el('dl',null,'ability-view-metrics');
 for(const f of fields){const row=el('div');row.append(el('dt',f.label),el('dd',f.value));if(f.note)row.append(el('small',f.note));dl.append(row);}box.append(dl);
}
const isDamage=t=>['直擊','召喚','持續','道具傷害'].includes(t);
function affixNode(names,types){const p=el('p',null,'ability-view-affixes');p.append(el('strong','適用的技能詞綴：'),document.createTextNode(names.join('、')+'。'));if(names.includes('直擊傷害')&&types?.includes('直擊')&&types.some(x=>['召喚','持續','治療'].includes(x)))p.append(el('span','直擊傷害詞綴只加成直擊段。','ability-view-mixed-note'));return p;}
export function renderAbilityPresentation(id,tier=1,{affix=false,actualValue,main,actualAlreadyVisible=false,actualLabel='此件裝備實際加值',actualNote,detailOpen=false,hideAffixes=false}={}){
 ensureAbilityViewStyle();const p=affix?getAffixPresentation(id,tier):getAbilityPresentation(id,tier);
 const root=el('section',null,'ability-view');root.dataset.abilityPresentation=id;root.dataset.abilityTier=String(tier);
 if(p.type?.length){const type=el('div',null,'ability-view-types');for(const t of p.type){const badge=el('span',t,'ability-view-type');badge.dataset.type=t;type.append(badge);}if(!affix&&p.type.some(isDamage))type.append(el('small',id.endsWith('D')?'傷害未另註時，以攻擊力百分比表示':'基礎傷害以攻擊力百分比表示','ability-view-basis'));root.append(type);}
 root.append(el('p',p.description,'ability-view-description'));
 let fields=p.fields??[];
 if(affix&&main!==undefined)fields=fields.filter(f=>!(main&&f.label.includes('副詞綴基準')||!main&&f.label.includes('主詞綴基準')));
 if(affix&&actualValue!=null&&!actualAlreadyVisible)fields=[{label:actualLabel,value:actualValue},...fields];
 addMetrics(root,fields);
 if(affix)root.append(el('small',actualNote??(actualValue!=null?'階級基準不是本件裝備的抽取數值。':'顯示階級基準；實際加值依裝備抽取結果。'),'ability-view-basis'));
 const hasDetail=(p.details?.rows?.length||p.details?.rules?.length),affixNames=hideAffixes?[]:p.affixes??[];
 if(hasDetail){
  const extra=el('details',null,'ability-view-extra');extra.dataset.abilityDetail='';extra.open=detailOpen;
  const toggle=el('summary','詳細效果');const content=el('div',null,'ability-view-extra-body');
  if(p.details.heading&&!['詳細效果','效果細節'].includes(p.details.heading))content.append(el('strong',p.details.heading,'ability-view-detail-title'));
  addMetrics(content,p.details.rows);
  if(p.details.rules?.length){const ul=el('ul',null,'ability-view-rules');for(const r of p.details.rules)ul.append(el('li',r));content.append(ul);}
  if(affixNames.length)content.append(affixNode(affixNames,p.type));
  extra.append(toggle,content);root.append(extra);
 }else if(affixNames.length)root.append(affixNode(affixNames,p.type));
 return root;
}
// An ability summary renders its numerical information only when requested.
// This keeps long task/workshop lists lightweight, including all 256 combat stages.
export function disclosureAbilityPresentation(id,tier=1,options={}){
 ensureAbilityViewStyle();const root=el('details',null,'ability-view-disclosure'),summary=el('summary',options.label??'查看能力介紹');root.append(summary);
 let body=null,currentTier=tier,currentOptions=options;
 const fill=()=>{if(!root.open||body)return;body=renderAbilityPresentation(id,currentTier,currentOptions);root.append(body);};
 root.addEventListener('toggle',fill);
 root.setTier=(t,opts={})=>{currentTier=t;currentOptions={...currentOptions,...opts};if(body){const detailOpen=body.querySelector('[data-ability-detail]')?.open??false;body.remove();body=renderAbilityPresentation(id,t,{...currentOptions,detailOpen});root.append(body);}};
 return root;
}
