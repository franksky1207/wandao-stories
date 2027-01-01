// Read-only task overview and guidance presentation. All commands are passed
// back to the existing exploration authority: this file cannot mutate saves.
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
const button=(label,fn)=>{const x=el('button','explore-btn',label);x.type='button';x.addEventListener('click',fn);return x};
const statuses={locked:'未開放',available:'可承接',ongoing:'進行中',completed:'已完成'};
const roman=['','I','II','III','IV'];
const levelText={exact:'精確指引',range:'範圍指引',clue:'線索指引'};
const stageText=t=>roman[t.stage]+(t.kind==='fragment'?' 碎片':'階');
export function createTaskGuide({mapName,onNavigate,onTrack,onShowOverview,onReturn,onDismiss}){
 const root=el('section','explore-guide');root.dataset.explorationGuidance='';root.tabIndex=-1;root.hidden=true;
 const style=el('style');style.textContent=`
.explore-world .explore-guide{min-width:0;display:grid;gap:.65rem;padding:.9rem;background:linear-gradient(135deg,#223640,#162b35);border:1px solid #8a805b;border-radius:12px;color:#f9edda}
.explore-world .explore-guide[hidden]{display:none!important}
.explore-guide h3,.explore-guide p{margin:0;overflow-wrap:anywhere}.explore-guide-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem}
.explore-guide-title{display:grid;gap:.25rem;min-width:0;flex:1 1 180px}.explore-guide-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.5rem}
.explore-guide-action{min-width:0;display:grid;gap:.45rem;padding:.65rem;border:1px solid #526a70;border-radius:8px;background:#142a32;align-content:start}.explore-guide-action small{color:#d3e0db;line-height:1.45;overflow-wrap:anywhere}
.explore-guide-action button{width:100%;white-space:normal;min-height:44px;line-height:1.3}.explore-guide-action strong{line-height:1.4;color:#fff0c8}.explore-guide-badge{color:#bce0d6;font-size:.8rem}
.explore-task-tools{display:flex;gap:.5rem;flex-wrap:wrap;align-items:end;margin:.65rem 0;min-width:0}.explore-task-tools label{flex:1 1 140px;display:grid;gap:.2rem;min-width:0}.explore-task-tools select{width:100%;min-width:0;min-height:40px;background:#213846;color:#f6e2bb;border:1px solid #68808b;border-radius:6px;padding:.35rem .5rem;font:inherit}
.explore-task-route{border:1px solid #4f6870;border-radius:10px;padding:.7rem;display:grid;gap:.45rem;min-width:0}.explore-task-route h4{margin:0;color:#f4dda6;font-weight:700;overflow-wrap:anywhere}.explore-world[data-formal-tasks] .explore-task-items{align-items:start;gap:.7rem}.explore-task-route+.explore-task-route{margin-top:0}.explore-world .explore-task-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.35rem .6rem;border:1px solid #405861;border-radius:8px;padding:.65rem;align-items:start;min-width:0}
.explore-world[data-formal-tasks] .explore-task-row strong{grid-column:1;align-self:center}.explore-world .explore-task-row strong,.explore-world .explore-task-row small,.explore-world .explore-task-row span{min-width:0;overflow-wrap:anywhere;line-height:1.45;white-space:normal}.explore-world .explore-task-row small,.explore-world .explore-task-row .explore-task-detail{grid-column:1/-1}.explore-world .explore-task-row .explore-btn{grid-column:1/-1;justify-self:start;min-height:42px;background:#d8bb7f;color:#1c2833;border-color:#e6cf9c}.explore-task-status{color:#d2cdb8}.explore-task-row[data-task-status=ongoing] .explore-task-status{color:#ffdf91}.explore-task-row[data-task-status=completed] .explore-task-status{color:#8bdfb1}
 .imm-dialog-body .explore-task-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.35rem .65rem;padding:.65rem;border:1px solid #405861;border-radius:8px;align-items:start;min-width:0}.imm-dialog-body .explore-task-row strong,.imm-dialog-body .explore-task-row small,.imm-dialog-body .explore-task-row span{min-width:0;line-height:1.45;white-space:normal;overflow-wrap:break-word}.imm-dialog-body .explore-task-row small,.imm-dialog-body .explore-task-detail,.imm-dialog-body .explore-task-row .explore-btn{grid-column:1/-1}.imm-dialog-body .explore-task-row .explore-btn{justify-self:start;min-height:42px;background:#d8bb7f;color:#1c2833;border-color:#e6cf9c}.imm-dialog-body .explore-task-items{display:grid;gap:8px}
.imm-dialog-body .explore-task-route{display:block;padding:0;overflow:hidden;background:#ffffff06}.imm-dialog-body .explore-task-route summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:10px 12px;min-height:52px;border-radius:7px}.imm-dialog-body .explore-task-route summary::after{content:'▾';color:#f2d7a0;grid-column:3}.imm-dialog-body .explore-task-route[open] summary::after{content:'▴'}.imm-dialog-body .explore-task-route summary strong{font-size:1rem;line-height:1.3;overflow-wrap:break-word}.explore-route-kind,.explore-route-count{font-size:.82rem;color:#d6c7a8;white-space:nowrap}.imm-dialog-body .explore-task-route[open]>.explore-task-row{margin:0 8px 8px}.explore-requirements{display:flex;flex-wrap:wrap;gap:3px 8px;font-size:.79rem}.explore-condition-met{color:#abd8a7}.explore-condition-missing{color:#ffbf96}.imm-dialog-body .explore-task-tools [hidden]{display:none!important}
.imm-track [data-guide-overview]{display:none!important}.imm-track .explore-guide{display:grid;gap:5px}.imm-track .explore-guide-header{gap:5px;align-items:start;flex-wrap:nowrap}.imm-track .explore-guide-title{flex:1 1 auto;gap:2px}.imm-track .explore-guide-title h3{font-size:14px;line-height:1.3}.imm-track .explore-guide-badge{font-size:11px;line-height:1.25}.imm-track .explore-guide-header>.explore-btn{flex:0 0 auto;min-height:36px;padding:4px 7px;font-size:11px;white-space:nowrap}.imm-track .explore-guide-action{gap:3px;padding:6px}.imm-track .explore-guide-action small{font-size:11px;line-height:1.35}.imm-track .explore-guide-action strong{font-size:13px;line-height:1.35}.imm-track .explore-guide-action button{min-height:36px;font-size:12px;padding:4px 8px}.imm-track .explore-guide-actions{gap:5px;grid-template-columns:minmax(0,1fr)}
@media(max-width:560px){.imm-dialog-body .explore-task-route summary{padding:9px 8px;grid-template-columns:minmax(0,1fr) auto;gap:3px}.imm-dialog-body .explore-task-route summary strong{grid-column:1/-1}.imm-dialog-body .explore-task-route summary::after{grid-column:2;grid-row:1;justify-self:end}.explore-route-kind,.explore-route-count{font-size:.78rem}.explore-guide{padding:.7rem}.explore-guide-header>.explore-btn{flex:1 1 120px}.explore-task-tools label{flex:1 1 110px}.explore-world .explore-task-row{padding:.55rem}}
`;
 root.append(style);let old='';
 const clear=()=>{for(const n of [...root.children])if(n!==style)n.remove()};
 function render({hint,completion,location,enabled,notice}){
  const signature=JSON.stringify([hint,completion,location?.mapId,location?.sceneId,enabled,notice]);if(signature===old)return;old=signature;clear();
  root.hidden=!hint&&!completion;if(root.hidden)return;
  const header=el('div','explore-guide-header'),title=el('div','explore-guide-title');
  if(hint){
   title.append(el('span','explore-guide-badge',hint.accepted?'正在追蹤的任務':'尚未承接・正在追蹤'),el('h3','',hint.title));
   if(hint.progress)title.append(el('p','explore-muted','已完成 '+hint.progress.done+'／'+hint.progress.total+' 個支點'));
   const overview=button('任務總覽',()=>onShowOverview());overview.dataset.guideOverview='';header.append(title,overview,button('取消追蹤',()=>onTrack(null)));root.append(header);
   if(notice){const p=el('p','explore-guide-badge',notice);p.setAttribute('role','status');root.append(p);}
   const actions=el('div','explore-guide-actions');
   if(!hint.actions.length)actions.append(el('p','explore-muted','目前沒有可推進的支點。請確認已有進度與前置條件。'));
   for(const a of hint.actions){
    const card=el('div','explore-guide-action');card.dataset.guideLevel=a.level;card.append(el('span','explore-guide-badge',levelText[a.level]),el('strong','',a.label));
    let actionLabel=null;
    if(a.level==='clue'){
     card.append(el('small','',a.clue.replace(/[。！？]$/,'')+'。請依線索自行探索；不標示隱藏位置。'));
     if(location?.sceneId)actionLabel='返回探索地圖';
    }else if(a.level==='range'){
     card.append(el('small','',mapName(a.academy)+'｜在指定學院自行尋找目標，不標示人物或確切位置。'));
     if(location?.sceneId)actionLabel='返回探索地圖';
     else if(location?.mapId!==a.academy)actionLabel='前往 '+mapName(a.academy);
    }else{
     const name=a.npc?.name??a.point?.name??a.sceneLabel??'目標';
     const detail=a.npc?.pointName??a.point?.description??'';
     card.append(el('small','',mapName(a.mapId)+'｜'+name+(detail?' · '+detail:'')));
     if(location?.sceneId&&(location.mapId!==a.mapId||location.sceneId!==a.sceneId))actionLabel='返回探索地圖';
     else if(location?.mapId!==a.mapId)actionLabel='前往 '+mapName(a.mapId);
     else if(a.sceneId&&location?.sceneId===a.sceneId)card.append(el('small','','已抵達任務場景，使用場景內的任務操作繼續。'));
     else actionLabel=a.npc?'步行前往 '+a.npc.name:a.point?'步行前往 '+a.point.name:'步行前往 '+a.sceneLabel;
    }
    if(a.blockedReason)card.append(el('small','',a.blockedReason+'；仍可自由探索。'));
    if(actionLabel){const b=button(actionLabel,()=>actionLabel==='返回探索地圖'?onReturn():onNavigate(a));b.dataset.guideAction='';b.disabled=!enabled;card.append(b);}
    actions.append(card);
   }
   root.append(actions);
  }else if(completion){
   title.append(el('span','explore-guide-badge','任務已完成'),el('h3','',completion.title),el('p','explore-muted','已取得 '+completion.target.name+' '+stageText(completion.target)));
   header.append(title,button('關閉完成提示',onDismiss));root.append(header);
   if(completion.next){const r=completion.next,card=el('div','explore-guide-action');card.append(el('strong','','下一階：'+r.target.name+' '+stageText(r.target)+' · '+statuses[r.status]));
    if(r.requirements?.length)card.append(el('small','',r.requirements.map(q=>q.label+' '+q.actual+'／'+q.required+(q.met?' ✓':' 未達')).join('、')));
    if(r.status==='available'&&r.taskId){const b=button('追蹤下一階',()=>onTrack(r.taskId));b.disabled=!enabled;card.append(b);}
    else if(r.status==='available'&&!r.contentConnected)card.append(el('small','','條件已達成，正式任務內容尚未接入。'));
    root.append(card);
   }else root.append(el('p','explore-muted','此能力路線的最高階段已完成。'));
   root.append(button('查看任務總覽',()=>onShowOverview(completion.target.academyId)));
  }
 }
 return {root,render};
}
export function createTaskFilter(academyPicker,onChange,{immersive=false}={}){
 const root=el('div','explore-task-tools'),academy=el('label','','學院'),status=el('label','','任務狀態'),select=el('select');
 select.setAttribute('aria-label','任務狀態篩選');for(const [v,label] of [['all','全部狀態'],...Object.entries(statuses)]){const o=el('option','',label);o.value=v;select.append(o)}
 academy.append(academyPicker);status.append(select);const type=el('select');type.setAttribute('aria-label','任務分類');for(const [v,label] of [['academy','依學院'],['combat','戰鬥技能'],['production','生產技能'],['fragment','特殊道具']]){const o=el('option','',label);o.value=v;type.append(o)}
 if(immersive){const label=el('label','','分類');label.append(type);root.append(label);type.addEventListener('change',()=>{academy.hidden=type.value!=='academy';onChange()});}
 root.append(academy,status);select.addEventListener('change',onChange);return {root,select,type};
}
const openRouteMemory=new WeakMap();
export function renderTaskOverview(host,rows,{filter='all',state,enabled,onTrack,immersive=false}={}){
 let remembered=openRouteMemory.get(host);if(!remembered){remembered={prior:new Set(),seen:new Set()};openRouteMemory.set(host,remembered)}const {prior,seen}=remembered;for(const n of host.querySelectorAll('details[data-route-id]')){seen.add(n.dataset.routeId);if(n.open)prior.add(n.dataset.routeId);else prior.delete(n.dataset.routeId)}host.replaceChildren();const filtered=rows.filter(r=>filter==='all'||r.status===filter);
 if(!filtered.length){host.append(el('p','explore-muted','此學院目前沒有符合篩選條件的取得目標。'));return;}
 const groups=new Map();for(const r of filtered){const id=r.target.abilityId;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(r);}
 for(const list of groups.values()){
  const route=el(immersive?'details':'section','explore-task-route'),first=list[0].target,head=el(immersive?'summary':'h4','explore-route-heading');
  const routeType=first.kind==='fragment'?'特殊道具':first.skillType==='production'?'生產技能':'戰鬥技能';
  head.append(el('strong','',first.academyId+' '+first.name),el('span','explore-route-kind',routeType));
  if(immersive){const all=rows.filter(r=>r.target.abilityId===first.abilityId);head.append(el('span','explore-route-count',all.filter(r=>r.status==='completed').length+'／4 已取得'));route.dataset.routeId=first.abilityId;route.open=prior.has(first.abilityId)||(!seen.has(first.abilityId)&&list.some(r=>r.taskId&&['available','ongoing'].includes(r.status)));seen.add(first.abilityId);if(route.open)prior.add(first.abilityId);}
  route.append(head);
  for(const r of list){
   const row=el('div','explore-task-row');row.dataset.targetId=r.target.id;row.dataset.taskStatus=r.status;
   row.append(el('strong','',stageText(r.target)),el('span','explore-task-status',statuses[r.status]));
   if(r.target.description)row.append(el('small','',r.target.description));
   if(r.requirements.length){const requirements=el('div','explore-task-detail explore-requirements');for(const q of r.requirements){const req=el('span',q.met?'explore-condition-met':'explore-condition-missing',q.label+' '+q.actual+'／'+q.required+(q.met?' ✓':' 未達'));requirements.append(req)}row.append(requirements)}
   if(r.progress)row.append(el('small','','已完成 '+r.progress.done+'／'+r.progress.total+' 支點'));
   else if(r.status!=='locked')row.append(el('small','',r.contentConnected?'代表性內容已接入':'內容尚未接入'));
   // A locked task must never reveal title or publisher.
   if(r.publisher&&r.status!=='locked')row.append(el('small','',r.title+' · 發布人物：'+r.publisherLabel));
   if(r.taskId&&['available','ongoing'].includes(r.status)){
    const active=state.collections.trackedTask===r.taskId,b=button(active?'取消追蹤':immersive&&r.status==='available'?'追蹤並前往發布人物':'追蹤',()=>onTrack(active?null:r.taskId));b.disabled=!enabled;row.append(b);
   }
   route.append(row);
  }
  host.append(route);
 }
}

// Permanent UI marker priority, not a task-state authority. Hidden-mark
// actions intentionally have no map marker even when their quest is tracked.
export const TASK_MARKERS=Object.freeze({tracked:{glyph:'◆',color:'#ffdb78',label:'追蹤目標',priority:4},report:{glyph:'?',color:'#87e9ae',label:'可回報',priority:3},continue:{glyph:'…',color:'#8acbff',label:'可繼續',priority:2},available:{glyph:'!',color:'#ffdb78',label:'可承接',priority:1}});
export function taskMarkerForNpc(npc,state){const visible=(npc?.actions??[]).filter(a=>!a.hiddenMark&&a.type?.startsWith('task-'));if(state?.collections?.trackedTask&&visible.some(a=>a.taskId===state.collections.trackedTask))return 'tracked';if(visible.some(a=>a.type==='task-report'||(a.type==='task-item'&&a.action==='deliver')))return 'report';if(visible.some(a=>a.type!=='task-accept'))return 'continue';if(visible.some(a=>a.type==='task-accept'))return 'available';return null;}
