// Formal/P4 presentation only, reading the owning C1 service; no second inventory.
import {AXES,RESOURCE_KEYS} from '../player-state/model.mjs';
import {ACQUISITION_TARGETS,readAcquisitionStatus} from './acquisition.mjs';
import {PRODUCTION_SKILL_BY_RESOURCE} from './economy.mjs';
import {getWorldMap} from '../exploration/world.mjs';
import {mountEquipmentInventory} from './equipment-ui.mjs';
import {abilityHeader,renderAbilityPresentation,ensureAbilityViewStyle} from './ability-view.mjs';
const fmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
const ranks=['未習得','I階','II階','III階','IV階'];
const labels={abilities:'能力',skills:'技能',items:'特殊道具',gear:'裝備',resources:'資源'};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b};
const css=new URL('./immersive-role.css',import.meta.url).href;
const grouped=new Map();for(const t of ACQUISITION_TARGETS){if(!grouped.has(t.abilityId))grouped.set(t.abilityId,[]);grouped.get(t.abilityId).push(t)}
const row=(label,value,cls='imm-role-row')=>{const n=el('div',null,cls);n.append(el('span',label),el('strong',value));return n};
const hint=s=>el('p',s,'imm-role-hint');
export function mountImmersiveRolePanel({container,service,onStudy,onCompetition,onTasks,onWorkshop,onLockChange,taskAvailability,taskOverview}={}){
 if(!document.querySelector('link[data-immersive-role-style]')){const link=el('link');link.rel='stylesheet';link.href=css;link.dataset.immersiveRoleStyle='';document.head.append(link)}
 const root=el('section',null,'imm-role');root.dataset.progressionPanel='';root.dataset.immersiveRole='';
 const nav=el('nav',null,'imm-role-nav');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','角色分類');root.append(nav);
 const panels=new Map(),tabs=new Map(),scrolls=new Map();let active='abilities',disposed=false,working=false,lastState=null;
 const seek=async(fn)=>{if(disposed||working||!fn||lastState?.activity||lastState?.time?.sleepNotice)return;working=true;try{await fn()}finally{working=false;refresh()}};
 function selectTab(key){if(!panels.has(key)||disposed||active===key||equipment?.isLocked())return;const body=root.closest('.imm-dialog-body');if(body)scrolls.set(active,body.scrollTop);active=key;for(const [k,p] of panels)p.hidden=k!==key;for(const [k,b] of tabs){b.setAttribute('aria-selected',String(k===key));b.tabIndex=k===key?0:-1}if(body)body.scrollTop=scrolls.get(key)??0;refresh()}
 const panelPrefix='role-'+crypto.randomUUID();for(const [key,label] of Object.entries(labels)){const b=btn(label,()=>selectTab(key)),p=el('section',null,'imm-role-panel');b.dataset.roleTab=key;b.setAttribute('role','tab');b.id=panelPrefix+'-tab-'+key;b.setAttribute('aria-controls',panelPrefix+'-'+key);b.setAttribute('aria-selected',String(key===active));b.tabIndex=key===active?0:-1;p.id=panelPrefix+'-'+key;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.dataset.rolePanel=key;p.hidden=key!==active;nav.append(b);root.append(p);tabs.set(key,b);panels.set(key,p)}
 nav.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const ks=[...tabs.keys()],i=ks.indexOf(active),k=e.key==='Home'?ks[0]:e.key==='End'?ks.at(-1):ks[(i+(e.key==='ArrowRight'?1:-1)+ks.length)%ks.length];e.preventDefault();selectTab(k);tabs.get(k).focus()});
 const abilities=panels.get('abilities');abilities.classList.add('imm-role-abilities');abilities.append(el('h3','研習能力'),hint('研習提升能力值；任務開放門檻達成後即可前往指定學院取得技能。能力值不會消耗。'));
 const axes=el('div',null,'imm-role-grid'),axisValues=new Map();for(const a of AXES){const n=row(a,'—');n.lastChild.dataset.progressionAxis=a;axisValues.set(a,n.lastChild);axes.append(n)}abilities.append(axes);
 const abilityTools=el('div',null,'imm-role-tools');const study=btn('前往研習',()=>seek(onStudy)),tasks=btn('查看能力任務',()=>seek(onTasks));study.dataset.progressionAction='study';tasks.dataset.progressionAction='tasks';abilityTools.append(study,tasks);abilities.append(abilityTools);
 function collectionPanel(key,title){const p=panels.get(key),tools=el('div',null,'imm-role-tools'),academy=el('select'),filter=el('select'),count=el('span',null,'imm-role-count'),cards=el('div',null,'imm-role-cards');academy.setAttribute('aria-label',title+'學院');filter.setAttribute('aria-label',title+'篩選');for(const [v,l] of [['all','所有學院'],...Array.from({length:40},(_,i)=>{const id=String(i+1).padStart(2,'0');return [id,getWorldMap('academy-'+id).label]})]){const o=el('option',l);o.value=v;academy.append(o)}for(const [v,l] of [['all','全部'],['owned',key==='skills'?'已習得':'已有碎片'],['missing',key==='skills'?'未習得':'尚未集齊']]){const o=el('option',l);o.value=v;filter.append(o)}const al=el('label','學院'),fl=el('label','狀態');al.append(academy);fl.append(filter);tools.append(al,fl);p.append(el('h3',title),count,tools,cards);const expanded=new Set(),selected=new Map(),detailsOpen=new Map();let cached='';
  ensureAbilityViewStyle();
  function render(s,force=false){
   const source=key==='skills'?s.skills:s.fragments,progress=key==='skills'?Object.values(source).filter(v=>v>0).length:Object.values(source).reduce((a,b)=>a+b,0);
   count.textContent=key==='skills'?`已習得 ${progress}／80 種技能`:`已取得 ${progress}／160 片，完整道具 ${s.items.length}／40 件`;
   const signature=JSON.stringify([source,s.abilities,s.tasks,academy.value,filter.value]);if(signature===cached&&!force)return;cached=signature;
   for(const old of cards.querySelectorAll('details[data-ability-id]')){
    if(old.open)expanded.add(old.dataset.abilityId);else expanded.delete(old.dataset.abilityId);
    const extra=old.querySelector('[data-ability-detail]');if(extra)detailsOpen.set(old.dataset.abilityId,extra.open);
   }
   cards.replaceChildren();let total=0;const overview=taskOverview?new Map(taskOverview(s).map(x=>[x.target.id,x])):null;
   for(const [id,stages] of grouped){
    const t=stages[0],isItem=t.kind==='fragment',value=source[id]??0;
    if((key==='items')!==isItem||(academy.value!=='all'&&academy.value!==t.academyId)||(filter.value==='owned'&&!value)||(filter.value==='missing'&&(key==='skills'?value>0:value===4)))continue;
    total++;
    const card=el('details',null,'imm-role-card'),summary=el('summary'),stateLabel=el('span',isItem?(value===4?'已生效':value+'／4 碎片'):ranks[value],'imm-role-card-state');
    card.dataset.abilityId=id;card.dataset.owned=String(isItem?value===4:value>0);
    // Summary icon represents the actual held stage, not a previewed stage.
    summary.append(...abilityHeader(id,isItem?1:Math.max(1,value),{name:t.academyId+' '+t.name,category:isItem?'特殊道具':t.skillType==='combat'?'戰鬥技能':'生產技能'}),stateLabel);card.append(summary);
    const body=el('div',null,'imm-role-details');card.append(body);let mounted=false;
    function mountBody(){
     if(mounted)return;mounted=true;
     const controls=el('div',null,'ability-view-ranks'),slot=el('div',null,'imm-role-preview'),stageList=el('div',null,'imm-role-stage-list'),rankButtons=[],stageNodes=[];
     if(!isItem){
      controls.setAttribute('role','group');controls.setAttribute('aria-label','預覽階級');
      for(let i=1;i<=4;i++){
       const b=btn(null,()=>{const extra=slot.querySelector('[data-ability-detail]');if(extra)detailsOpen.set(id,extra.open);selected.set(id,i);renderSelected();});
       b.dataset.abilityRank=String(i);b.append(el('strong',ranks[i]),el('small',i===value?'目前習得':i<value?'已習得':'預覽'));controls.append(b);rankButtons.push(b);
      }
      body.append(controls);
     }
     body.append(slot);
     if(isItem)body.append(hint(value===4?'已集齊四片，永久生效，不占裝備欄。':'集齊四片才永久生效；碎片本身沒有能力。'));
     body.append(stageList);
     for(const target of stages){
      const a=readAcquisitionStatus(s,target.id),actual=overview?.get(target.id)??taskAvailability?.(s,target.id);
      const stage=el('section',null,'imm-role-target');stage.dataset.targetId=target.id;stageNodes.push(stage);
      const status=a.completed?'已取得':!a.available?'未達條件':actual?.contentConnected===false?'條件已達・任務內容尚未開放':actual?.status==='ongoing'?'進行中':actual?.contentConnected?'可承接':'條件已達';
      stage.append(el('strong',(isItem?'第 '+target.stage+' 片':ranks[target.stage])+'・'+status));
      if(a.requirements.length)stage.append(hint(a.requirements.map(q=>q.label+' '+q.actual+'／'+q.required+(q.met?' ✓':' 未達')).join('、')));
      const actions=el('div',null,'imm-role-stage-actions');
      const go=btn(isItem?'查看碎片任務':'查看此階任務',()=>seek(()=>onTasks?.(t.academyId,target.id)));go.className='imm-role-go';go.dataset.progressionAction='tasks';actions.append(go);
      if(a.missing.some(q=>q.type==='ability')&&!a.missing.some(q=>q.type!=='ability')&&onStudy){const study=btn('規劃研習',()=>seek(()=>onStudy({kind:'skill',id:target.id})));study.className='imm-role-go imm-role-primary';study.dataset.progressionAction='study';actions.append(study);}
      for(const b of actions.querySelectorAll('button'))b.disabled=Boolean(s.activity||s.time?.sleepNotice||working);
      stage.append(actions);stageList.append(stage);
     }
     function renderSelected(){
      const tier=isItem?1:selected.get(id)??Math.max(1,value);
      rankButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===tier)));
      stageNodes.forEach((stage,i)=>stage.hidden=!isItem&&i+1!==tier);
      slot.replaceChildren(renderAbilityPresentation(id,tier,{detailOpen:detailsOpen.get(id)??false}));
     }
     renderSelected();
    }
    card.open=expanded.has(id);if(card.open)mountBody();
    card.addEventListener('toggle',()=>{if(card.open){expanded.add(id);mountBody();}else {expanded.delete(id);const extra=body.querySelector('[data-ability-detail]');if(extra)detailsOpen.set(id,extra.open);}});
    cards.append(card);
   }
   if(!total)cards.append(hint('此條件沒有對應項目。'));
  }
  academy.addEventListener('change',()=>{if(lastState)render(lastState,true)});filter.addEventListener('change',()=>{if(lastState)render(lastState,true)});return {render};
 }
 const skills=collectionPanel('skills','技能'),items=collectionPanel('items','特殊道具');
 const equipment=mountEquipmentInventory({container:panels.get('gear'),service,onWorkshop,onLockChange});
 const resources=panels.get('resources'),groups=el('div',null,'imm-role-groups'),resourceRows=new Map();resources.append(el('h3','持有資源與產率'),hint('材料、金錢按現實時間累積。離線未滿72小時，最多生產12小時；達72小時整段休眠。'),groups);
 for(const [title,keys] of [['金錢',['gold']],['製作材料',RESOURCE_KEYS.filter(x=>x!=='gold'&&!['定相砂','映靈露'].includes(x))],['洗煉材料',['定相砂','映靈露']]]){const group=el('section',null,'imm-role-group');if(title!=='金錢')group.append(el('h4',title));for(const key of keys){const n=row(key==='gold'?'金錢':key,'—','imm-role-row imm-role-resource'),value=n.lastChild,rate=el('small');value.dataset.progressionBalance=key;rate.dataset.progressionRate=key;n.append(rate);resourceRows.set(key,{value,rate});group.append(n)}groups.append(group)}
 const comp=btn('前往校內競賽',()=>seek(onCompetition));comp.className='imm-role-go';comp.dataset.progressionAction='competition';resources.append(comp);
 function refresh(){if(disposed)return;const s=service.getSnapshot()?.state;if(!s)return;lastState=s;const locked=Boolean(s.activity||s.time?.sleepNotice||working);for(const b of root.querySelectorAll('[data-progression-action]'))b.disabled=locked;for(const [a,n] of axisValues){const v=fmt.format(s.abilities[a]);if(n.textContent!==v)n.textContent=v}if(active==='skills')skills.render(s);if(active==='items')items.render(s);if(active==='gear')equipment.refresh();for(const [k,{value,rate}] of resourceRows){const balance=fmt.format(s.resources[k]),rank=s.skills[PRODUCTION_SKILL_BY_RESOURCE[k]]??0,rateText=fmt.format(s.production.rates[k])+'／時 · '+(rank?ranks[rank]:'基礎產量');if(value.textContent!==balance)value.textContent=balance;if(rate.textContent!==rateText)rate.textContent=rateText}}
 container.append(root);refresh();return {refresh,selectTab,isLocked:equipment.isLocked,dispose(){if(!disposed){disposed=true;equipment.dispose();root.remove()}}};
}
