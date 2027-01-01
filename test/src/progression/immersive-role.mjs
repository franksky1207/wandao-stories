// Formal/P4 presentation only, reading the owning C1 service; no second inventory.
import {AXES,RESOURCE_KEYS} from '../player-state/model.mjs';
import {ACQUISITION_TARGETS,readAcquisitionStatus} from './acquisition.mjs';
import {PRODUCTION_SKILL_BY_RESOURCE} from './economy.mjs';
import {getWorldMap} from '../exploration/world.mjs';
const fmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2});
const ranks=['未習得','I階','II階','III階','IV階'];
const labels={abilities:'能力',skills:'技能',items:'特殊道具',gear:'裝備',resources:'資源'};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b};
const css=new URL('./immersive-role.css',import.meta.url).href;
const grouped=new Map();for(const t of ACQUISITION_TARGETS){if(!grouped.has(t.abilityId))grouped.set(t.abilityId,[]);grouped.get(t.abilityId).push(t)}
const row=(label,value,cls='imm-role-row')=>{const n=el('div',null,cls);n.append(el('span',label),el('strong',value));return n};
const hint=s=>el('p',s,'imm-role-hint');
const slotNames={weapon:'武器',armor:'防具',accessory:'飾品'};
const gearLabel=(g,id)=>g?.name??g?.label??id;
export function mountImmersiveRolePanel({container,service,onStudy,onCompetition,onTasks,taskAvailability,taskOverview}={}){
 if(!document.querySelector('link[data-immersive-role-style]')){const link=el('link');link.rel='stylesheet';link.href=css;link.dataset.immersiveRoleStyle='';document.head.append(link)}
 const root=el('section',null,'imm-role');root.dataset.progressionPanel='';root.dataset.immersiveRole='';
 const nav=el('nav',null,'imm-role-nav');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','角色分類');root.append(nav);
 const panels=new Map(),tabs=new Map(),scrolls=new Map();let active='abilities',disposed=false,working=false,lastState=null;
 const seek=async(fn)=>{if(disposed||working||!fn||lastState?.activity||lastState?.time?.sleepNotice)return;working=true;try{await fn()}finally{working=false;refresh()}};
 function selectTab(key){if(!panels.has(key)||disposed||active===key)return;const body=root.closest('.imm-dialog-body');if(body)scrolls.set(active,body.scrollTop);active=key;for(const [k,p] of panels)p.hidden=k!==key;for(const [k,b] of tabs){b.setAttribute('aria-selected',String(k===key));b.tabIndex=k===key?0:-1}if(body)body.scrollTop=scrolls.get(key)??0;refresh()}
 const panelPrefix='role-'+crypto.randomUUID();for(const [key,label] of Object.entries(labels)){const b=btn(label,()=>selectTab(key)),p=el('section',null,'imm-role-panel');b.dataset.roleTab=key;b.setAttribute('role','tab');b.id=panelPrefix+'-tab-'+key;b.setAttribute('aria-controls',panelPrefix+'-'+key);b.setAttribute('aria-selected',String(key===active));b.tabIndex=key===active?0:-1;p.id=panelPrefix+'-'+key;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.dataset.rolePanel=key;p.hidden=key!==active;nav.append(b);root.append(p);tabs.set(key,b);panels.set(key,p)}
 nav.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const ks=[...tabs.keys()],i=ks.indexOf(active),k=e.key==='Home'?ks[0]:e.key==='End'?ks.at(-1):ks[(i+(e.key==='ArrowRight'?1:-1)+ks.length)%ks.length];e.preventDefault();selectTab(k);tabs.get(k).focus()});
 const abilities=panels.get('abilities');abilities.classList.add('imm-role-abilities');abilities.append(el('h3','研習能力'),hint('研習提升能力值；任務開放門檻達成後即可前往指定學院取得技能。能力值不會消耗。'));
 const axes=el('div',null,'imm-role-grid'),axisValues=new Map();for(const a of AXES){const n=row(a,'—');n.lastChild.dataset.progressionAxis=a;axisValues.set(a,n.lastChild);axes.append(n)}abilities.append(axes);
 const abilityTools=el('div',null,'imm-role-tools');const study=btn('前往研習',()=>seek(onStudy)),tasks=btn('查看能力任務',()=>seek(onTasks));study.dataset.progressionAction='study';tasks.dataset.progressionAction='tasks';abilityTools.append(study,tasks);abilities.append(abilityTools);
 function collectionPanel(key,title){const p=panels.get(key),tools=el('div',null,'imm-role-tools'),academy=el('select'),filter=el('select'),count=el('span',null,'imm-role-count'),cards=el('div',null,'imm-role-cards');academy.setAttribute('aria-label',title+'學院');filter.setAttribute('aria-label',title+'篩選');for(const [v,l] of [['all','所有學院'],...Array.from({length:40},(_,i)=>{const id=String(i+1).padStart(2,'0');return [id,getWorldMap('academy-'+id).label]})]){const o=el('option',l);o.value=v;academy.append(o)}for(const [v,l] of [['all','全部'],['owned',key==='skills'?'已習得':'已有碎片'],['missing',key==='skills'?'未習得':'尚未集齊']]){const o=el('option',l);o.value=v;filter.append(o)}const al=el('label','學院'),fl=el('label','狀態');al.append(academy);fl.append(filter);tools.append(al,fl);p.append(el('h3',title),count,tools,cards);const expanded=new Set();let cached='';
  function render(s,force=false){const source=key==='skills'?s.skills:s.fragments,progress=key==='skills'?Object.values(source).filter(v=>v>0).length:Object.values(source).reduce((a,b)=>a+b,0);count.textContent=key==='skills'?`已習得 ${progress}／80 種技能`:`已取得 ${progress}／160 片，完整道具 ${s.items.length}／40 件`;const signature=JSON.stringify([source,s.abilities,s.tasks,academy.value,filter.value]);if(signature===cached&&!force)return;cached=signature;cards.replaceChildren();let total=0;const overview=taskOverview?new Map(taskOverview(s).map(x=>[x.target.id,x])):null;
   for(const [id,stages] of grouped){const t=stages[0],isItem=t.kind==='fragment',value=source[id]??0;if((key==='items')!==isItem||(academy.value!=='all'&&academy.value!==t.academyId)||(filter.value==='owned'&&!value)||(filter.value==='missing'&&(key==='skills'?value>0:value===4)))continue;total++;const card=el('details',null,'imm-role-card'),summary=el('summary'),heading=el('strong',t.academyId+' '+t.name),stateLabel=el('span',isItem?(value===4?'已生效':value+'／4 碎片'):ranks[value]);card.dataset.abilityId=id;card.dataset.owned=String(value>0);summary.append(heading,stateLabel);card.append(summary);const body=el('div',null,'imm-role-details');body.append(hint(isItem?'特殊道具：集齊四片永久生效；不占裝備欄。':(t.skillType==='combat'?'戰鬥技能':'生產技能')+'；最高習得階覆蓋低階。'));if(isItem)body.append(el('p',t.description));if(!isItem&&value===0)body.append(hint('技能效果可預覽，未習得時不可使用。'));for(const target of stages){
    const a=readAcquisitionStatus(s,target.id),actual=overview?.get(target.id)??taskAvailability?.(s,target.id);
    const stage=el('section',null,'imm-role-target');stage.dataset.targetId=target.id;
    const status=a.completed?'已取得':!a.available?'未達條件':actual?.contentConnected===false?'條件已達・任務內容尚未開放':actual?.status==='ongoing'?'進行中':actual?.contentConnected?'可承接':'條件已達';
    stage.append(el('strong',(isItem?'第 '+target.stage+' 片':ranks[target.stage])+'・'+status));if(!isItem)stage.append(hint(target.description));
    if(a.requirements.length)stage.append(hint(a.requirements.map(q=>q.label+' '+q.actual+'／'+q.required+(q.met?' ✓':' 未達')).join('、')));
    const go=btn('查看此階任務',()=>seek(()=>onTasks?.(t.academyId,target.id)));go.className='imm-role-go';go.dataset.progressionAction='tasks';stage.append(go);
    if(a.missing.some(q=>q.type==='ability')&&!a.missing.some(q=>q.type!=='ability')&&onStudy){const study=btn('規劃研習',()=>seek(()=>onStudy({kind:'skill',id:target.id})));study.className='imm-role-go imm-role-primary';study.dataset.progressionAction='study';stage.append(study);}
    body.append(stage);
   }card.append(body);card.open=expanded.has(id);card.addEventListener('toggle',()=>{if(card.open)expanded.add(id);else expanded.delete(id)});cards.append(card)}
   if(!total)cards.append(hint('此條件沒有對應項目。'));
  }
  academy.addEventListener('change',()=>{if(lastState)render(lastState,true)});filter.addEventListener('change',()=>{if(lastState)render(lastState,true)});return {render};
 }
 const skills=collectionPanel('skills','技能'),items=collectionPanel('items','特殊道具');
 const gear=panels.get('gear'),slots=el('div',null,'imm-role-slots'),inventory=el('div',null,'imm-role-cards');gear.append(el('h3','穿戴中'),slots,el('h3','持有裝備'),inventory,hint('工坊的製作、洗煉與分解等裝備操作尚未開放；目前顯示實際持有及穿戴資料。'));let lastGear='';
 function renderGear(s){const k=JSON.stringify(s.gear);if(k===lastGear)return;lastGear=k;slots.replaceChildren();inventory.replaceChildren();for(const [key,label] of Object.entries(slotNames)){const id=s.gear.equipped[key],n=el('div',null,'imm-role-slot');n.append(el('h4',label),el('strong',id===null?'未穿戴':gearLabel(s.gear.inventory[id],id)));slots.append(n)}for(const [id,g] of Object.entries(s.gear.inventory)){const n=row(gearLabel(g,id),Object.values(s.gear.equipped).includes(id)?'穿戴中':'未穿戴');inventory.append(n)}if(!Object.keys(s.gear.inventory).length)inventory.append(hint('目前沒有持有裝備。'));}
 const resources=panels.get('resources'),groups=el('div',null,'imm-role-groups'),resourceRows=new Map();resources.append(el('h3','持有資源與產率'),hint('材料、金錢按現實時間累積。離線未滿72小時，最多生產12小時；達72小時整段休眠。'),groups);
 for(const [title,keys] of [['金錢',['gold']],['製作材料',RESOURCE_KEYS.filter(x=>x!=='gold'&&!['定相砂','映靈露'].includes(x))],['洗煉材料',['定相砂','映靈露']]]){const group=el('section',null,'imm-role-group');if(title!=='金錢')group.append(el('h4',title));for(const key of keys){const n=row(key==='gold'?'金錢':key,'—','imm-role-row imm-role-resource'),value=n.lastChild,rate=el('small');value.dataset.progressionBalance=key;rate.dataset.progressionRate=key;n.append(rate);resourceRows.set(key,{value,rate});group.append(n)}groups.append(group)}
 const comp=btn('前往校內競賽',()=>seek(onCompetition));comp.className='imm-role-go';comp.dataset.progressionAction='competition';resources.append(comp);
 function refresh(){if(disposed)return;const s=service.getSnapshot()?.state;if(!s)return;lastState=s;const locked=Boolean(s.activity||s.time?.sleepNotice||working);for(const b of root.querySelectorAll('[data-progression-action]'))b.disabled=locked;for(const [a,n] of axisValues){const v=fmt.format(s.abilities[a]);if(n.textContent!==v)n.textContent=v}if(active==='skills')skills.render(s);if(active==='items')items.render(s);if(active==='gear')renderGear(s);for(const [k,{value,rate}] of resourceRows){const balance=fmt.format(s.resources[k]),rank=s.skills[PRODUCTION_SKILL_BY_RESOURCE[k]]??0,rateText=fmt.format(s.production.rates[k])+'／時 · '+(rank?ranks[rank]:'基礎產量');if(value.textContent!==balance)value.textContent=balance;if(rate.textContent!==rateText)rate.textContent=rateText}}
 container.append(root);refresh();return {refresh,selectTab,dispose(){if(!disposed){disposed=true;root.remove()}}};
}
