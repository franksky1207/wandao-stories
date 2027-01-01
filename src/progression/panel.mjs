// Read-only player-facing C1 overview. The host owns navigation and all
// authoritative activity/state changes; this view only reads committed state.
import {AXES,RESOURCE_KEYS} from '../player-state/model.mjs';
import {ACQUISITION_TARGETS} from './acquisition.mjs';
import {PRODUCTION_SKILL_BY_RESOURCE} from './economy.mjs';
const num=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
const fmt=v=>num.format(v);
const rankText=['未習得','I階','II階','III階','IV階'];
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
let panelSequence=0;
const targets=new Map(ACQUISITION_TARGETS.filter(t=>t.stage===1).map(t=>[t.abilityId,t]));
const CSS=`
.progression-panel{grid-column:1/-1;flex:1 1 100%;display:block;min-inline-size:0;inline-size:100%;max-inline-size:100%;margin:0;scroll-margin-block-start:5.5rem;border:1px solid #788a9d70;border-radius:.8rem;background:rgba(16,27,42,.58);color:inherit;box-sizing:border-box;text-align:start;line-height:1.55}
.progression-panel *{box-sizing:border-box;min-inline-size:0}
.progression-panel summary{cursor:pointer;padding:.75rem .95rem;line-height:1.45;font-weight:700;overflow-wrap:normal;word-break:normal}
.progression-panel summary::marker{color:#d4b47b}
.progression-panel summary:focus-visible,.progression-panel button:focus-visible{outline:2px solid #f1c883;outline-offset:3px}
.progression-panel .pp-summary-count{display:inline-flex;flex-wrap:wrap;gap:.16rem .7rem;margin-inline-start:.65rem;font-size:.85em;font-weight:500;color:#d9e3ef}
.progression-panel .pp-summary-count span,.progression-panel .pp-value,.progression-panel .pp-rate{white-space:nowrap;font-variant-numeric:tabular-nums}
.progression-panel .pp-body{display:grid;gap:.75rem;padding:0 .95rem .95rem;min-inline-size:0}
.progression-panel .pp-muted{font-size:.86rem;line-height:1.55;color:#c2d0de;margin:.2rem 0;overflow-wrap:break-word}
.progression-panel .pp-next{display:grid;gap:.55rem;padding:.8rem;border:1px solid #dbb57467;border-radius:.65rem;background:linear-gradient(110deg,#6b4d242e,#253b5229)}
.progression-panel h3,.progression-panel h4,.progression-panel p{margin:0}
.progression-panel h3{font-size:1.03rem;line-height:1.4;color:#f1d9a9}
.progression-panel h4{font-size:.93rem;color:#d9e3ef}
.progression-panel .pp-actions{display:flex;flex-wrap:wrap;gap:.55rem}
.progression-panel button{min-block-size:44px;padding:.5rem .85rem;border-radius:.5rem;white-space:normal;word-break:normal;overflow-wrap:normal;max-inline-size:100%;font:inherit;font-size:.9rem;font-weight:650;line-height:1.35;border:1px solid #9caec0a3;background:#344960;color:#f3f7fc;cursor:pointer}
.progression-panel button.pp-primary{background:#d8bb7f;border-color:#e6cf9c;color:#1c2833}
.progression-panel button:hover:not(:disabled){filter:brightness(1.12)}
.progression-panel button:disabled{opacity:.65;cursor:not-allowed}
.progression-panel .pp-feedback:empty{display:none}
.progression-panel .pp-overview-counts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));gap:.45rem}
.progression-panel .pp-stat{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5rem;padding:.6rem .65rem;border:1px solid #7d8ca250;border-radius:.5rem;background:#ffffff07}
.progression-panel .pp-stat .pp-value{font-size:1.08rem;font-weight:700;color:#fff5dc}
.progression-panel .pp-section{border:1px solid #7d8ca247;border-radius:.6rem;min-inline-size:0;background:#ffffff05}
.progression-panel .pp-section-toggle{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:44px;padding:.55rem .7rem;border:0;background:transparent;text-align:start;color:inherit;font-weight:700;border-radius:.55rem}.progression-panel .pp-section-toggle::after{content:"＋";color:#d4b47b}.progression-panel .pp-section-toggle[aria-expanded="true"]::after{content:"－"}.progression-panel [hidden]{display:none!important}
.progression-panel .pp-section-body{display:grid;gap:.7rem;padding:0 .7rem .7rem}
.progression-panel .pp-axis-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.4rem}
.progression-panel .pp-axis{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.45rem;padding:.42rem .55rem;border-radius:.4rem;background:#ffffff08}
.progression-panel .pp-axis span,.progression-panel .pp-resource-name{word-break:normal;overflow-wrap:normal;white-space:nowrap}
.progression-panel .pp-axis .pp-value{font-weight:700;color:#f1deba}.progression-panel .pp-axis .pp-value,.progression-panel .pp-stat .pp-value{max-inline-size:100%;white-space:normal;overflow-wrap:anywhere}
.progression-panel .pp-resource-group{display:grid;gap:.4rem}
.progression-panel .pp-resource-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16.7rem),1fr));gap:.45rem}
.progression-panel .pp-resource{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:.12rem .5rem;padding:.5rem .65rem;border-radius:.45rem;background:#ffffff08}
.progression-panel .pp-resource-name{font-size:.91rem;font-weight:650}
.progression-panel .pp-resource .pp-value{text-align:end;font-weight:700;color:#fff5dc}
.progression-panel .pp-resource .pp-rate{grid-column:1/-1;font-size:.8rem;color:#c5d2df;white-space:normal;word-break:normal}
.progression-panel .pp-owned-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:.35rem}
.progression-panel .pp-owned{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.2rem .65rem;padding:.45rem .55rem;border-radius:.4rem;background:#ffffff08}
.progression-panel .pp-owned-name{overflow-wrap:break-word;word-break:normal}
.progression-panel .pp-owned-state{font-size:.82rem;color:#f0dcb0;white-space:nowrap;font-weight:650}
@media(max-width:700px){.progression-panel .pp-axis-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.progression-panel summary{padding:.65rem .7rem}.progression-panel .pp-summary-count{display:flex;margin:.2rem 0 0}.progression-panel .pp-body{padding:0 .65rem .7rem;gap:.6rem}.progression-panel .pp-section-body{padding:0 .55rem .55rem}.progression-panel .pp-next{padding:.65rem}.progression-panel .pp-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.progression-panel .pp-actions .pp-primary{grid-column:1/-1}.progression-panel .pp-actions button{inline-size:100%}.progression-panel .pp-overview-counts{grid-template-columns:repeat(3,minmax(0,1fr))}.progression-panel .pp-stat{display:grid;align-items:start;gap:.1rem;padding:.45rem}.progression-panel .pp-stat span{font-size:.76rem;white-space:nowrap}.progression-panel .pp-stat .pp-value{font-size:1rem;white-space:normal;overflow-wrap:anywhere}.progression-panel .pp-resource-list{grid-template-columns:repeat(2,minmax(0,1fr))}.progression-panel .pp-resource-list.pp-single{grid-template-columns:1fr}.progression-panel .pp-resource{display:flex;align-items:baseline;flex-wrap:wrap;gap:.12rem .35rem;padding:.4rem .5rem}.progression-panel .pp-resource-name{flex:1 0 auto}.progression-panel .pp-resource .pp-value{white-space:normal;overflow-wrap:anywhere}.progression-panel .pp-resource .pp-rate{flex-basis:100%}}
@media(prefers-reduced-motion:reduce){.progression-panel button{transition:none}}
`;
export function mountProgressionPanel({container,service,onStudy,onCompetition,onTasks}={}){
 const root=el('details',undefined,'progression-panel');root.dataset.progressionPanel='';
 const title=el('summary');const titleLabel=el('span','養成與放置收益'),summaryCount=el('span',undefined,'pp-summary-count'),skillCount=el('span'),fragCount=el('span');
 summaryCount.append(skillCount,fragCount);title.append(titleLabel,summaryCount);root.append(title);
 const style=el('style',CSS);root.append(style);
 const body=el('div',undefined,'pp-body');root.append(body);
 // Guidance is short and contextual. Its buttons only request navigation
 // from the exploration host; they never begin an activity or grant progress.
 const next=el('section',undefined,'pp-next'),nextTitle=el('h3','接下來可以做什麼'),nextText=el('p',undefined,'pp-muted'),actions=el('div',undefined,'pp-actions'),feedback=el('p',undefined,'pp-muted pp-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 next.append(nextTitle,nextText,actions,feedback);body.append(next);
 const buttonDefs=[['tasks','查看能力任務',onTasks],['study','前往研習',onStudy],['competition','前往校內競賽',onCompetition]];
 let disposed=false,working=false;
 const navButtons=new Map();
 for(const [key,label,hook] of buttonDefs){
  if(typeof hook!=='function')continue;
  const b=el('button',label,key==='tasks'?'pp-primary':'');b.type='button';b.dataset.progressionAction=key;actions.append(b);navButtons.set(key,b);
  b.addEventListener('click',async()=>{
   if(disposed||working||b.disabled)return;working=true;feedback.textContent='';refresh();
   try{if(await hook()===false&&!disposed)feedback.textContent='目前無法前往，請回到自由探索或完成正在進行的活動。';}
   catch{if(!disposed)feedback.textContent='目前無法前往，請回到自由探索後再試。';}
   finally{working=false;if(!disposed)refresh();}
  });
 }
 if(!navButtons.size)actions.hidden=true;
 const overview=el('div',undefined,'pp-overview-counts');body.append(overview);
 const stat=(label)=>{const row=el('div',undefined,'pp-stat'),v=el('strong',undefined,'pp-value');row.append(el('span',label),v);overview.append(row);return v;};
 const goldValue=stat('目前金錢'),studyQuota=stat('研習額度'),contestQuota=stat('剩餘競賽');
 const panelId='progression-'+(++panelSequence);let sectionId=0;const section=(label,open=false,key='')=>{const wrap=el('section',undefined,'pp-section'),summary=el('button',label,'pp-section-toggle'),inside=el('div',undefined,'pp-section-body');summary.type='button';summary.dataset.progressionSection=key;inside.id=panelId+'-section-'+(++sectionId);summary.setAttribute('aria-controls',inside.id);summary.setAttribute('aria-expanded',String(open));inside.hidden=!open;summary.addEventListener('click',()=>{inside.hidden=!inside.hidden;summary.setAttribute('aria-expanded',String(!inside.hidden));});wrap.append(summary,inside);body.append(wrap);return {wrap,summary,inside};};
 const abilitySection=section('研習能力 · 10種',true,'abilities');const axes=el('div',undefined,'pp-axis-grid');abilitySection.inside.append(axes,el('p','研習提升能力值；達到相應門檻才開放技能任務。能力值不會因取得技能而消耗。','pp-muted'));
 const axisValues=new Map(AXES.map(key=>{const row=el('div',undefined,'pp-axis'),value=el('strong',undefined,'pp-value');row.append(el('span',key),value);value.dataset.progressionAxis=key;axes.append(row);return [key,value]}));
 const resourceSection=section('放置資源與每小時產量',false,'resources');resourceSection.inside.append(el('p','材料與金錢按現實時間累積。離線未滿72小時最多累積12小時；達72小時整段休眠，不計算離線產量。','pp-muted'));
 const resourceValues=new Map();
 for(const [label,keys] of [['金錢',['gold']],['製作材料',RESOURCE_KEYS.filter(key=>key!=='gold'&&!['定相砂','映靈露'].includes(key))],['洗煉材料',['定相砂','映靈露']]]){
  const group=el('section',undefined,'pp-resource-group'),list=el('div',undefined,'pp-resource-list'+(keys.length===1?' pp-single':''));if(keys.length>1)group.append(el('h4',label));group.append(list);resourceSection.inside.append(group);
  for(const key of keys){const row=el('div',undefined,'pp-resource'),value=el('strong',undefined,'pp-value'),rate=el('small',undefined,'pp-rate');row.append(el('span',key==='gold'?'金錢':key,'pp-resource-name'),value,rate);value.dataset.progressionBalance=key;rate.dataset.progressionRate=key;resourceValues.set(key,{value,rate});list.append(row);}
 }
 const ownedSection=section('已取得能力',false,'owned');const ownedGroups=[];
 for(const [key,label] of [['combat','戰鬥技能'],['production','生產技能'],['fragment','道具碎片']]){
  const group=el('section',undefined,'pp-resource-group'),header=el('h4',label),list=el('div',undefined,'pp-owned-list');group.append(header,list);ownedSection.inside.append(group);ownedGroups.push({key,label,header,list});
 }
 ownedSection.inside.append(el('p','取得技能或道具碎片，必須完成相應的能力任務。裝備製作、洗煉及分解尚未接入本次試玩。','pp-muted'));
 container.append(root);
 let lastOwned=null;
 function refresh(){
  if(disposed)return;const s=service.getSnapshot()?.state;if(!s)return;
  const learned=Object.values(s.skills).filter(rank=>rank>0).length,fragments=Object.values(s.fragments).reduce((a,b)=>a+b,0);
  skillCount.textContent='技能 '+learned+'／80';fragCount.textContent='碎片 '+fragments+'／160';
  const locked=!!(s.activity||s.time?.sleepNotice);
  nextTitle.textContent=learned===0&&fragments===0?'初次冒險，建議從這裡開始':'選擇下一步';
  nextText.textContent=locked?'目前有活動尚未結束，請依活動規則完成或返回後再前往其他地方。':learned===0&&fragments===0?'先查看能力任務與開放條件；研習能提升能力值，校內競賽則提供材料與金錢。':'能力值不足時前往研習；想取得新技能或道具，查看能力任務及其開放條件。';
  for(const b of navButtons.values())b.disabled=locked||working;
  goldValue.textContent=fmt(s.resources.gold);
  studyQuota.textContent=s.quotas?.study?.points!==undefined?fmt(s.quotas.study.points)+'／100':'—';
  contestQuota.textContent=Array.isArray(s.contest?.used)?fmt(13-s.contest.used.length)+'／13':'—';
  for(const [axis,value] of axisValues)value.textContent=fmt(s.abilities[axis]);
  for(const [key,row] of resourceValues){row.value.textContent=fmt(s.resources[key]);const rank=s.skills[PRODUCTION_SKILL_BY_RESOURCE[key]]??0;row.rate.textContent=fmt(s.production.rates[key])+'／時 · '+(rank?rankText[rank]:'基礎產量');}
  const changed=JSON.stringify([s.skills,s.fragments,s.items]);
  if(lastOwned!==changed){
   lastOwned=changed;
   const skills=Object.entries(s.skills).filter(([,rank])=>rank>0).sort(([a],[b])=>a.localeCompare(b,'zh-TW'));const itemFragments=Object.entries(s.fragments).filter(([,count])=>count>0).sort(([a],[b])=>a.localeCompare(b,'zh-TW'));
   for(const group of ownedGroups){
    const entries=group.key==='fragment'?itemFragments:skills.filter(([id])=>targets.get(id)?.skillType===group.key);group.header.textContent=group.label+'（'+entries.length+'）';group.list.replaceChildren();
    for(const [id,value] of entries){const row=el('div',undefined,'pp-owned'),label=targets.get(id)?.name??id,detail=group.key==='fragment'?(value===4?'完整道具（已生效）':value+'／4碎片'):rankText[value];row.append(el('span',label,'pp-owned-name'),el('span',detail,'pp-owned-state'));group.list.append(row);}
    if(!entries.length)group.list.append(el('p',group.key==='fragment'?'尚未取得道具碎片。':'尚未習得'+group.label+'。','pp-muted'));
   }
   ownedSection.summary.textContent='已取得能力 · '+learned+'種技能 · '+fragments+'個碎片';
  }
 }
 refresh();return {refresh,dispose(){if(!disposed){disposed=true;root.remove();}}};
}
