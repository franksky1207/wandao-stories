import {AXES} from '../player-state/model.mjs';
import {layouts} from '../study/layouts.mjs';
import {ACQUISITION_TARGETS,readAcquisitionStatus} from './acquisition.mjs';
import {contestEligibility} from '../contest/live-authority.mjs';
import {OFFICIAL_CONTESTS} from '../contest/authority.mjs';
import {createQuotaBlockReason} from '../immersive/quota.mjs';
import {minimumStudy} from './study-solver.mjs';

const byLayout=id=>layouts.find(x=>x.id===id);
export function plannedStudyGains(segments){const gains=Object.fromEntries(AXES.map(a=>[a,0]));for(const {academyId,count} of segments)byLayout(academyId).axes.forEach((a,i)=>gains[a]+=count*(i===0?3:1));return gains;}
export function studyRecommendations(state,segments=[]){
 const gains=plannedStudyGains(segments),abilities=Object.fromEntries(AXES.map(a=>[a,state.abilities[a]+gains[a]])),remaining=state.quotas.study.points-segments.reduce((n,x)=>n+x.count,0);
 const projected={...state,abilities};
 const make=(target,axes,required)=>{const needs=axes.map(a=>Math.max(0,Math.ceil(required-abilities[a])));if(!needs.some(Boolean))return null;const solved=minimumStudy(axes,needs);if(solved.count===null)throw Error('study target unexpectedly infeasible');return {...target,axes,required,needs,count:solved.count,affordable:solved.count<=remaining,segments:Object.entries(solved.plan).map(([academyId,count])=>({academyId,count}))};};
 const skills=ACQUISITION_TARGETS.filter(t=>t.kind==='skill'&&t.stage===(state.skills[t.abilityId]??0)+1).map(t=>{const s=readAcquisitionStatus(projected,t.id),req=s.requirements.filter(r=>r.type==='ability');return make({id:t.id,name:t.name+' '+['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'][t.stage]+'階',kind:'skill'},req.map(r=>r.id),req[0].required);}).filter(Boolean);
 const contests=OFFICIAL_CONTESTS.map(c=>{const e=contestEligibility(projected,c.id);if(e.used)return null;return make({id:String(c.id),name:c.name,kind:'contest'},c.axes,e.threshold);}).filter(Boolean);
 const cmp=(a,b)=>a.count-b.count||a.id.localeCompare(b.id);
 const newlyMet=[...ACQUISITION_TARGETS.filter(t=>t.kind==='skill'&&readAcquisitionStatus(projected,t.id).available&&!readAcquisitionStatus(state,t.id).available).map(t=>t.name+' '+['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'][t.stage]+'階'),...OFFICIAL_CONTESTS.filter(c=>!contestEligibility(state,c.id).qualified&&contestEligibility(projected,c.id).qualified).map(c=>c.name+'參賽資格')];
 return {skills:skills.sort(cmp),contests:contests.sort(cmp),gains,remaining,newlyMet};
}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
function button(label,fn,disabled=false){const b=el('button',label);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;}
export function ensureStudyPlannerStyle(){const css=new URL('./study-planner.css',import.meta.url).href;if(!document.querySelector('link[data-study-planner-style]')){const link=el('link');link.rel='stylesheet';link.href=css;link.dataset.studyPlannerStyle='';document.head.append(link);}}
/** Dialog content only; host owns modal, command and navigation. */
export function mountStudyPlanner(host,{getState,onConfirm,onCancelPlan,onResumePlan,onDue,initialTarget=null}){
 let segments=[],mode='recommended',category=initialTarget?.kind==='contest'?'contests':'skills',selectedAxis=AXES[0],closed=false,busy=false;
 let worker=null,recKey='',computed=null,error=null,fallbackTimer=null,confirmError='',prefillDone=false,initialWitness=null;
 const shortage=createQuotaBlockReason({kind:'study',onDue});
 ensureStudyPlannerStyle();
 let lastOptionsKey='';
 function renderComputed(){const f=document.activeElement;const index=Number(f?.dataset?.studyIndex);if(host.contains(f)&&Number.isInteger(index)&&segments[index]&&f.value!==String(segments[index].count))return;render();}
 function applyInitialTarget(){
  if(prefillDone||!computed||!initialTarget)return;
  prefillDone=true;initialWitness=computed[initialTarget.kind==='contest'?'contests':'skills'].find(x=>x.id===String(initialTarget.id))??null;
  // The player chose '規劃研習' from this target's details. Populate only a
  // legal draft; confirmation remains the sole authoritative action.
  if(initialWitness?.affordable)segments.push(...initialWitness.segments.map(x=>({...x})));
 }
 try{worker=new Worker(new URL('./study-planner-worker.mjs',import.meta.url),{type:'module'});worker.onmessage=({data})=>{if(closed||data.key!==recKey)return;computed=data.result??null;error=data.error??null;applyInitialTarget();renderComputed();};worker.onerror=()=>{worker?.terminate();worker=null;recKey='';render();};}catch{}
 function requestRecommendations(s){
  const key=JSON.stringify([s.abilities,s.skills,s.contest.q,s.contest.used,s.quotas.study.points,segments]);
  if(key===recKey)return;recKey=key;computed=null;error=null;
  if(worker){worker.postMessage({key,state:s,segments});return;}
  clearTimeout(fallbackTimer);const frozen=segments.map(x=>({...x}));fallbackTimer=setTimeout(()=>{if(closed||recKey!==key)return;try{computed=studyRecommendations(s,frozen);applyInitialTarget();}catch(e){error=String(e.message??e);}renderComputed();},0);
 }
 function render(){
  if(closed)return;const s=getState(),optionsKey=mode+':'+(mode==='recommended'?category:selectedAxis),priorScroll=lastOptionsKey===optionsKey?(host.querySelector('.study-planner-options')?.scrollTop??0):0;lastOptionsKey=optionsKey;host.replaceChildren();
  const root=el('div',undefined,'study-planner');host.append(root);
  root.append(el('h2','研習規劃'));if(initialWitness)root.append(el('p',initialWitness.affordable?'已為「'+initialWitness.name+'」預排最少 '+initialWitness.count+' 次，確認前可調整。':'「'+initialWitness.name+'」目前最少需要 '+initialWitness.count+' 次，額度不足，尚未加入行程。'));
  const p=s.collections.studyPlan;
  if(p){
   root.append(el('p','已安排 '+p.done+'／'+p.segments.reduce((n,x)=>n+x.count,0)+' 次研習'));
   for(const seg of p.segments)root.append(el('p',byLayout(seg.academyId).academy+' × '+seg.count));
   root.append(button('繼續行程',()=>onResumePlan?.(p.id)),button('取消剩餘行程',()=>onCancelPlan?.(p.id)));return;
  }
  requestRecommendations(s);const rec=computed??{gains:plannedStudyGains(segments),remaining:s.quotas.study.points-segments.reduce((n,x)=>n+x.count,0),skills:[],contests:[]},stats=el('div',undefined,'study-axis-grid study-planner-current');
  for(const a of AXES){const cell=el('span',undefined,'study-axis-stat');cell.append(el('small',a,'study-axis-name'),el('strong',String(s.abilities[a]),'study-axis-value'));if(rec.gains[a])cell.append(el('small','＋'+rec.gains[a],'study-axis-gain'));stats.append(cell);}
  root.append(stats,el('p','尚可安排 '+rec.remaining+' 次（保證成長另列，大成功不預計）','study-plan-balance'));
 const target=initialTarget&&computed?.[initialTarget.kind==='contest'?'contests':'skills'].find(x=>x.id===String(initialTarget.id));
 const required=Math.max(1,segments.reduce((n,x)=>n+x.count,0)+(target?.count??0));shortage.setRequired(Math.min(100,required));shortage.project(s);if(required>100)root.append(el('p','這項門檻所需研習超過單次可安排的100點，請分次規劃。'));else root.append(shortage.root);
  const workspace=el('div',undefined,'study-planner-workspace'),optionsPane=el('section',undefined,'study-options-pane'),draftPane=el('section',undefined,'study-draft-pane');workspace.append(optionsPane,draftPane);root.append(workspace);
  const toggle=(label,fn,chosen)=>{const b=button(label,fn,chosen);b.classList.toggle('study-choice-active',chosen);b.setAttribute('aria-pressed',String(chosen));return b;};
  const tabs=el('div',undefined,'study-planner-tabs');tabs.append(toggle('推薦研習',()=>{mode='recommended';render();},mode==='recommended'),toggle('依能力研習',()=>{mode='axis';render();},mode==='axis'));optionsPane.append(tabs);
  function add(items){segments.push(...items.map(x=>({...x})));render();}
  if(mode==='recommended'){
   const cats=el('div',undefined,'study-planner-tabs');cats.append(toggle('技能解鎖',()=>{category='skills';render();},category==='skills'),toggle('競賽資格',()=>{category='contests';render();},category==='contests'));optionsPane.append(cats);
   const list=el('div',undefined,'study-planner-options');
   for(const r of rec[category]){const row=el('article',undefined,'study-planner-option');if(initialTarget&&String(initialTarget.id)===r.id)row.classList.add('study-target-focus');row.append(el('strong',r.name+'・最少 '+r.count+' 次'),el('p',r.axes.map((a,i)=>a+' 尚缺 '+r.needs[i]).join('、')),el('p',r.segments.map(x=>byLayout(x.academyId).academy+' × '+x.count).join('、')),button(r.affordable?'加入行程':r.count>100?'需分次研習':'額度尚缺 '+(r.count-rec.remaining)+' 點',()=>add(r.segments),!r.affordable));list.append(row);}if(error)list.append(el('p','目前無法計算推薦：'+error));else if(!computed)list.append(el('p','正在計算最少研習次數…'));else if(!rec[category].length)list.append(el('p','目前沒有尚缺研習能力的目標'));optionsPane.append(list);list.scrollTop=priorScroll;
  }else{
   const axes=el('div',undefined,'study-axis-grid');for(const a of AXES)axes.append(toggle(a,()=>{selectedAxis=a;render();},a===selectedAxis));optionsPane.append(axes);const list=el('div',undefined,'study-planner-options');
   for(const l of layouts.filter(x=>x.axes[0]===selectedAxis)){const row=el('article',undefined,'study-planner-option');row.append(el('strong',l.academy),el('p',l.axes[0]+' +3、'+l.axes.slice(1).map(a=>a+' +1').join('、')),button('加入 1 次',()=>add([{academyId:l.id,count:1}]),rec.remaining<1));list.append(row);}optionsPane.append(list);list.scrollTop=priorScroll;
  }
  draftPane.dataset.empty=String(!segments.length);draftPane.append(el('h3','已安排的行程'));if(!segments.length)draftPane.append(el('p','尚未安排行程。選擇推薦方案或學院加入。','study-empty'));
 if(computed?.newlyMet.length){const goals=el('details',undefined,'study-planned-goals');goals.append(el('summary','預計達到 '+computed.newlyMet.length+' 項門檻'),el('p',computed.newlyMet.join('、')));draftPane.append(goals);}
  const planList=el('div',undefined,'study-planner-draft');
  segments.forEach((seg,i)=>{const row=el('div',undefined,'study-planner-segment'),field=el('input');field.type='number';field.dataset.studyIndex=String(i);field.min='1';field.max=String(seg.count+rec.remaining);field.value=String(seg.count);field.setAttribute('aria-label',byLayout(seg.academyId).academy+' 研習次數');field.addEventListener('change',()=>{const n=Math.trunc(Number(field.value));if(Number.isFinite(n))seg.count=Math.max(1,Math.min(seg.count+rec.remaining,n));render();});row.append(el('span',byLayout(seg.academyId).academy),field,button('上移',()=>{[segments[i-1],segments[i]]=[segments[i],segments[i-1]];render();},i===0),button('下移',()=>{[segments[i+1],segments[i]]=[segments[i],segments[i+1]];render();},i===segments.length-1),button('移除',()=>{segments.splice(i,1);render();}));planList.append(row);});draftPane.append(planList);
  const total=segments.reduce((n,x)=>n+x.count,0);const confirm=button('確認並開始研習（'+total+' 次）',async()=>{if(busy)return;busy=true;try{confirmError='';await onConfirm(segments.map(x=>({...x})));}catch(e){confirmError=String(e?.message??e);render();}finally{busy=false;}},total===0||rec.remaining<0);confirm.classList.add('study-plan-confirm');draftPane.append(confirm);if(confirmError)draftPane.append(el('p',confirmError,'study-plan-error'));
 }
 render();return {refresh:render,dispose(){closed=true;worker?.terminate();clearTimeout(fallbackTimer);shortage.dispose();host.replaceChildren();}};
}
