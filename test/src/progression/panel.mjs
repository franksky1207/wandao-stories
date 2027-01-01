// Read-only player-facing C1 overview. All amounts are read from the one
// committed player snapshot; no local clock or state changes here.
import {AXES,RESOURCE_KEYS} from '../player-state/model.mjs';
import {ACQUISITION_TARGETS} from './acquisition.mjs';
import {PRODUCTION_SKILL_BY_RESOURCE} from './economy.mjs';
const num=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
const fmt=v=>num.format(v);
const rankText=['未習得','I階','II階','III階','IV階'];
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const names=new Map(ACQUISITION_TARGETS.filter(t=>t.stage===1).map(t=>[t.abilityId,t.name]));
export function mountProgressionPanel({container,service}={}){
 const root=el('details',undefined,'explore-task-progress');root.dataset.progressionPanel='';
 const title=el('summary','養成與放置收益');root.append(title);
 const hint=el('p','材料與金錢隨現實時間自動累積；離線最多12小時，達72小時整段休眠不累積。','explore-muted');root.append(hint);
 const heading=(name)=>root.append(el('h3',name));
 heading('研習能力');
 const axes=el('div',undefined,'explore-task-items');root.append(axes);
 const axisValues=new Map(AXES.map(key=>{const row=el('div',undefined,'explore-task-row'),value=el('strong');row.append(el('span',key),value);value.dataset.progressionAxis=key;axes.append(row);return [key,value]}));
 heading('資源與每小時產量');
 const resources=el('div',undefined,'explore-task-items');root.append(resources);
 const resourceValues=new Map(RESOURCE_KEYS.map(key=>{
  const row=el('div',undefined,'explore-task-row'),value=el('span'),rate=el('small'),label=key==='gold'?'金錢':key;row.append(el('strong',label),value,rate);
  value.dataset.progressionBalance=key;rate.dataset.progressionRate=key;resources.append(row);return [key,{value,rate}];
 }));
 heading('已取得能力');
 const owned=el('div',undefined,'explore-task-items');root.append(owned);
 root.append(el('p','裝備製作、洗煉及分解留待後續工程；本批只接入實際技能、碎片、放置生產與競賽。','explore-muted'));
 container.append(root);
 let lastOwned=null,disposed=false;
 function refresh(){
  if(disposed)return;const s=service.getSnapshot()?.state;if(!s)return;
  const learned=Object.keys(s.skills).length,fragments=Object.values(s.fragments).reduce((a,b)=>a+b,0);
  title.textContent='養成與放置收益 · 技能 '+learned+'／80 · 碎片 '+fragments+'／160';
  for(const [axis,value] of axisValues)value.textContent=fmt(s.abilities[axis]);
  for(const [key,row] of resourceValues){row.value.textContent=fmt(s.resources[key]);const rank=s.skills[PRODUCTION_SKILL_BY_RESOURCE[key]]??0;row.rate.textContent=fmt(s.production.rates[key])+'／時 · '+(rank?rankText[rank]:'基礎');}
  const changed=JSON.stringify([s.skills,s.fragments,s.items]);
  if(lastOwned!==changed){
   lastOwned=changed;owned.replaceChildren();
   for(const [key,rank] of Object.entries(s.skills).sort())owned.append(el('div',(names.get(key)??key)+' · '+rankText[rank],'explore-task-row'));
   for(const [key,count] of Object.entries(s.fragments).sort())if(count>0)owned.append(el('div',(names.get(key)??key)+' · '+(count===4?'完整道具（已生效）':count+'／4碎片'),'explore-task-row'));
   if(!owned.childNodes.length)owned.append(el('p','尚未取得能力。完成合法能力任務才會習得。','explore-muted'));
  }
 }
 refresh();return {refresh,dispose(){if(!disposed){disposed=true;root.remove();}}};
}
