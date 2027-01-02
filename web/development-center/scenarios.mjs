// P4 test-center catalogue: one named function per initial scenario. Nothing
// here opens the formal namespace or produces gameplay results.
// One public card per canonical capability. Old hashes resolve to a canonical
// entry and a legal initial state or internal studio tab.
export const categories=Object.freeze([
 {id:'play',title:'遊戲流程',description:'依正式規則試玩代表性流程'},
 {id:'content',title:'玩法與演出',description:'直接查看各玩法及測試配置'},
 {id:'inspect',title:'美術與檢視工具',description:'素材、演出與開發檢視，不算遊戲成果'}
]);
const list=[
 {id:'exploration',group:'play',title:'自由探索與傳送',hint:'從萬道廣場出發，查看地圖、40院、NPC與120個場景。',kind:'authority',icon:'⌖'},
 {id:'role',group:'play',title:'角色、任務與能力取得',hint:'在角色資訊、任務、工坊及館舍中選擇試玩起點。',kind:'authority',icon:'♙',picker:true},
 {id:'study',group:'play',title:'學院研習',hint:'規劃多院研習行程，觀察能力成長與結算。',kind:'authority',icon:'✺'},
 {id:'contest',group:'play',title:'校內競賽',hint:'直接進入競賽館，參加13種競賽，查看結果與獎勵。',kind:'authority',icon:'♜'},
 {id:'off-campus',group:'play',title:'校外戰鬥流程',hint:'合法挑戰下一關，驗收每日突破、成果保存與返回。',kind:'authority',icon:'◎'},
 {id:'save-recovery',group:'play',title:'保存、離線與恢復',hint:'唯一保留試玩進度的入口，測試重新載入、匯出及匯入。',kind:'authority',icon:'▣',persistent:true},
 {id:'interaction',group:'content',title:'問答、挑戰與劇情',hint:'直接試玩問答、158種挑戰版本與劇情演出。',kind:'legacy',icon:'✧',load:()=>import('./interaction-workshop.mjs').then(m=>m.createInteractionWorkshop)},
 {id:'chronicle',group:'content',title:'紀事錄閱讀',hint:'試閱短、中、長篇文章與翻頁效果。',kind:'legacy',icon:'▤',load:()=>import('../../src/main-city/chronicle-reader.mjs').then(m=>options=>m.createChronicleReader({...options,assetURL:p=>new URL(p,options.repoBase).href}))},
 {id:'battle',group:'content',title:'關卡與戰力配置',hint:'任選200關與戰力配置，正常挑戰或觀察戰鬥演出。',kind:'legacy',icon:'◎',load:()=>import('./battle-workshop.mjs').then(m=>m.createBattleWorkshop)},
 {id:'art',group:'inspect',title:'美術與視覺工作室',hint:'統一檢閱人物、場景、館舍、環景、競賽演出及戰鬥特效。',kind:'legacy',icon:'▧',load:()=>import('./art-studio.mjs').then(m=>m.createArtStudio)},
 {id:'audio',group:'inspect',title:'音樂與音效試聽',hint:'試聽正式音樂、音效，調整共用音量。',kind:'page',icon:'♫',load:()=>import('./audio-workshop.mjs').then(m=>m.createAudioWorkshop)}
];
export const scenarios=Object.freeze(list);
export const scenarioById=new Map(list.map(x=>[x.id,x]));
// These variants share the same formal task workshop and isolated session
// adapter. The picker chooses an initial state, not a second public route.
export const roleVariants=Object.freeze([
 {id:'role',title:'角色資訊',hint:'從萬道廣場開啟角色視窗，查看能力、技能、特殊道具、裝備及資源。已習得一項示範技能。',icon:'♙'},
 {id:'progression',title:'任務追蹤與取得',hint:'從天文學院開始，已達第一階門檻；跨院追蹤、承接並完成示範任務。',icon:'◆'},
 {id:'task-battle',title:'任務戰鬥',hint:'已習得一項示範技能，可驗收調查、任務戰鬥及故事額度。',icon:'✦'},
 {id:'workshop',title:'工坊與館舍',hint:'從工坊出發，已習得Ⅰ階製作與洗煉，備有試玩材料及金錢。可製作、洗煉、穿戴與分解。使用「測試」可切換進階裝備及雙結果試玩。',icon:'⚒'}
]);
export const artTabs=Object.freeze(['gallery','city','panorama','locations','contest-visual','effects']);
export const routeAliases=Object.freeze({
 progression:{id:'role',variant:'progression'},'task-battle':{id:'role',variant:'task-battle'},
 'visual-prototype':{id:'art',variant:'effects'},
 ...Object.fromEntries(artTabs.filter(x=>x!=='gallery').map(variant=>[variant,{id:'art',variant}]))
});
export const existingRouteIds=Object.freeze(['home','city','exploration','progression','locations','panorama','study','contest','battle','interaction','effects','visual-prototype','art','audio','task-battle','contest-visual','role','off-campus','chronicle','save-recovery']);
export function parseRoute(hash=''){
 const [id,search='']=hash.replace(/^#/,'').split('?'),params=new URLSearchParams(search);
 if(Object.hasOwn(routeAliases,id))return {...routeAliases[id]};
 if(!scenarioById.has(id))return {id:'home'};
 if(id==='role'){const variant=params.get('scenario');return roleVariants.some(x=>x.id===variant)?{id,variant}:{id};}
 if(id==='art'){const variant=params.get('view');return {id,variant:artTabs.includes(variant)?variant:'gallery'};}
 return {id};
}
export const initialRoute=hash=>parseRoute(hash).id;
export function routeHash({id,variant}){return '#'+id+(variant?(id==='role'?'?scenario=':id==='art'?'?view=':'')+encodeURIComponent(variant):'');}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
function button(text,handler,className='imm-btn'){const b=el('button',className,text);b.type='button';b.addEventListener('click',handler);return b}
function links(id,title){const a=el('a','',title);a.href='#'+id;return a}
export const catalogueGroups=Object.freeze(list.map(x=>({id:x.id,group:x.group,title:x.title,links:[[x.id,x.title,x.hint]]})));
function cardFor(item,href,title=item.title,hint=item.hint){
 const card=el('a','p4-card');card.href=href;card.dataset.nav=item.id;
 const icon=el('span','p4-icon',item.icon);icon.setAttribute('aria-hidden','true');
 const detail=el('div','p4-card-detail');detail.append(el('strong','',title),el('small','',hint));
 const action=el('span','p4-card-action','›');action.setAttribute('aria-hidden','true');
 card.append(icon,detail,action);return card;
}
export function renderCatalogue(container){
 const intro=el('section','p4-intro');intro.append(el('h1','','選擇試玩功能'),el('p','','一般試玩重整即回起點；只有保存與恢復會留進度。所有入口均與正式存檔隔離。'));
 const sections=el('div','p4-categories');
 for(const group of categories){
  const section=el('section','p4-category'),h=el('header','p4-category-head');
  h.append(el('h2','',group.title),el('p','',group.description));section.append(h);section.id='group-'+group.id;
  const cards=el('div','p4-cards');
  for(const item of list.filter(x=>x.group===group.id))cards.append(cardFor(item,'#'+item.id));
  section.append(cards);sections.append(section);
 }
 container.replaceChildren(intro,sections);
}
export function renderRolePicker(container){
 const root=el('section','p4-role-picker'),head=el('header','p4-role-picker-head');head.append(el('h1','','角色、任務與能力取得'),el('p','','選擇適合的起點。每次切換都建立新的隔離試玩，原有正式存檔不受影響。'));
 const cards=el('div','p4-cards');
 for(const item of roleVariants){const card=cardFor(item,routeHash({id:'role',variant:item.id}));delete card.dataset.nav;card.dataset.scenarioVariant=item.id;cards.append(card);}
 const back=links('home','← 返回測試中心');back.className='secondary-button return-link';root.append(head,cards,back);container.replaceChildren(root);
}
export function attachTestControls({frame,spec,settings,onReset,onHome,onChooseScenario,academyChoices=[]}){
 frame.root.dataset.testMode=spec.persistent?'persistent':'ordinary';
 const chrome=frame.root.querySelector('.imm-controls');if(!chrome)throw Error('共用框架未提供控制區');
 const panel=el('div','p4-test-panel'),intro=el('p','',spec.hint);
 const note=el('p','p4-test-note',spec.persistent?'此試玩會獨立保存進度，不影響正式遊戲。':'重新試玩會回到所選起點，只保留設定，不保留遊玩進度。');
 panel.append(intro,note);
 const current={...settings},fields={};
 function field(key,label,{value,min,max,step=1,choices}={}){
  const wrap=el('label','p4-field',label),input=choices?el('select'):el('input');
  if(choices)for(const [v,t] of choices){const option=el('option','',t);option.value=v;input.append(option)}
  else{input.type='number';input.min=min;input.max=max;input.step=step;input.required=true;}
  input.value=value;input.name=key;input.addEventListener('input',()=>input.setCustomValidity(''));input.setAttribute('aria-label',label);wrap.append(input);fields[key]=input;return wrap;
 }
 const grid=el('div','p4-fields');
 if(spec.kind==='authority'&&!spec.persistent){
  grid.append(field('ability','十項初始能力',{value:current.ability,min:current.earnedDemo?40:0,max:100000}),field('gold','初始金錢',{value:current.gold??0,min:0,max:100000000}),field('materials','每種材料初始數量',{value:current.materials??0,min:0,max:1000000,step:.25}));
  for(const [k,label] of [['story','故事'],['study','研習']]){
   grid.append(field(k,label+'初始額度',{value:current[k]??100,min:0,max:100}),
    field(k+'Seconds',label+'下一點恢復秒數',{value:current[k+'Seconds']??600,min:1,max:600}));
  }
  if(spec.id==='workshop'){
   grid.prepend(field('workshopLoadout','工坊試玩配置',{value:current.workshopLoadout??'standard',choices:[['standard','一般製作與洗煉（I 階）'],['advanced','四階製作與洗煉、特殊道具']]}));
   const syncWorkshop=()=>{
    const advanced=fields.workshopLoadout.value==='advanced';
    fields.ability.min=advanced?'1080':'40';
    if(advanced){fields.ability.value=Math.max(1080,Number(fields.ability.value)||0);fields.materials.value=Math.max(25600,Number(fields.materials.value)||0);}
   };fields.workshopLoadout.addEventListener('change',syncWorkshop);
  }
  if(spec.id==='study')grid.prepend(field('mapId','研習學院',{value:current.mapId,choices:academyChoices.map(x=>[x.mapId,x.label])}));
  if(spec.id==='contest')grid.append(field('contestQ','各競賽初始對手強度',{value:current.contestQ??24,min:24,max:100000}));
  if(spec.id==='off-campus')grid.append(field('battleLoadout','初始戰力',{value:current.battleLoadout??'multi',choices:[['beginner','單一I階技能'],['multi','十種I階技能']]}),field('battleCleared','已成功突破關卡',{value:current.battleCleared??0,min:0,max:200}),field('battleToday','今日已通過新關數',{value:current.battleToday??0,min:0,max:10}));
  if(['exploration','study','role','workshop'].includes(spec.id))grid.prepend(field('gender','人物造型',{value:current.gender??'male',choices:[['male','男性'],['female','女性']]}));
  if(current.earnedDemo)panel.append(el('p','p4-test-note',spec.id==='workshop'?'試玩起點已有合法能力及取得紀錄；進階配置包含四種製作／洗煉特殊道具，可比較雙件製作與雙組洗煉結果。初始材料與金錢只供隔離試玩。':spec.id==='off-campus'?'所選技能在開始試玩前已習得，不算本次任務成果。':'已習得「折線截擊」作為試玩起點。'));
  panel.append(grid);
 }
 let acting=false;
 const actions=el('div','p4-test-actions');
 const reset=button(spec.persistent?'重新載入目前存檔':'重新試玩',()=>{if(!acting){acting=true;reset.disabled=true;apply&&(apply.disabled=true);void onReset(current);}});
 reset.dataset.testReset='';
 const home=button('返回測試中心',()=>{if(!acting){acting=true;onHome()}});
 home.dataset.testHome='';
 let apply=null;
 if(Object.keys(fields).length){
  apply=button('套用設定並開始',()=>{
   if(acting)return;
   const values={};for(const [key,input] of Object.entries(fields)){if(!input.reportValidity())return;values[key]=input.tagName==='SELECT'?input.value:Number(input.value);}
   if(spec.id==='off-campus'&&values.battleToday>values.battleCleared){fields.battleToday.setCustomValidity('今日通過數不能超過已通關數');fields.battleToday.reportValidity();return;}
   acting=true;apply.disabled=true;reset.disabled=true;void onReset(values);
  });apply.dataset.testApply='';actions.append(apply);
 }
 if(Object.keys(fields).length){const defaults=button('還原預設起點',()=>{if(!acting){acting=true;void onReset({})}});defaults.dataset.testDefault='';actions.append(defaults)}
 if(onChooseScenario)actions.append(button('切換測試起點',()=>{if(!acting){acting=true;onChooseScenario()}}));actions.append(reset,home);panel.append(actions);
 const unregister=frame.registerPanel({id:'test-tools',label:'測試工具',content:panel});
 const toggle=button('測試',()=>frame.openPanel('test-tools'),'imm-btn p4-test-toggle');toggle.setAttribute('aria-label','測試工具');toggle.dataset.testTools='';chrome.prepend(toggle);
 return {dispose(){unregister();toggle.remove()}};
}
