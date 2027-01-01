// P4 test-center catalogue: one named function per initial scenario. Nothing
// here opens the formal namespace or produces gameplay results.
export const categories=Object.freeze([
 {id:'world',title:'探索與場景',description:'行走、出入口、人物及環景'},
 {id:'progression',title:'角色與任務',description:'查閱能力、追蹤任務及完成目標'},
 {id:'activity',title:'研習、競賽與戰鬥',description:'從對應場所開始活動'},
 {id:'persistence',title:'存檔與恢復',description:'可保留進度並重新載入'},
 {id:'presentation',title:'視聽與素材',description:'比較演出效果及查閱素材'}
]);
const list=[
 {id:'exploration',group:'world',title:'自由探索與傳送',hint:'從萬道廣場出發，查看地圖、傳送至40院、靠近人物及進入120個場景。',kind:'authority',icon:'⌖'},
 {id:'city',group:'world',title:'館舍與外觀展示',hint:'由主城走入八館，預覽既有住宅與男女造型；展示不代表已取得商品。',kind:'legacy',icon:'◇',load:()=>import('../../src/main-city/prototype.mjs').then(m=>m.createCityWorkshop)},
 {id:'locations',group:'world',title:'學院定位點檢視',hint:'選擇學院與定位點，查看適合放置NPC的位置並試走。',kind:'legacy',icon:'⌖',load:()=>import('./ab01-a.mjs').then(m=>m.createAb01A)},
 {id:'panorama',group:'world',title:'環景與住宅',hint:'直接查看學院三景、住宅及館舍環景，拖曳觀察視角與人物呈現。',kind:'legacy',icon:'◉',load:()=>import('./panorama-workshop.mjs').then(m=>m.createPanoramaWorkshop)},
 {id:'role',group:'progression',title:'角色視窗',hint:'查看能力、80種技能、40件特殊道具、裝備與資源。已習得一項示範技能。',kind:'authority',icon:'♙'},
 {id:'progression',group:'progression',title:'任務追蹤與取得',hint:'從天文學院開始，已達第一階門檻；追蹤「失準的觀測紀錄」，跨院前往發布NPC。',kind:'authority',icon:'◆'},
 {id:'interaction',group:'progression',title:'問答、挑戰與劇情',hint:'直接試玩問答、158種挑戰版本與劇情演出。使用示範內容。',kind:'legacy',icon:'✧',load:()=>import('./interaction-workshop.mjs').then(m=>m.createInteractionWorkshop)},
 {id:'chronicle',group:'progression',title:'紀事錄閱讀',hint:'試閱短、中、長篇文章與翻頁效果。',kind:'legacy',icon:'▤',load:()=>import('../../src/main-city/chronicle-reader.mjs').then(m=>options=>m.createChronicleReader({...options,assetURL:p=>new URL(p,options.repoBase).href}))},
 {id:'study',group:'activity',title:'學院研習',hint:'直接進入研習規劃，初始額度20點；可安排多院及次數，確認後自動完成行程。',kind:'authority',icon:'✺'},
 {id:'contest',group:'activity',title:'校內競賽',hint:'直接進入競賽館，參加13種競賽，查看結果與獎勵。',kind:'authority',icon:'♜'},
 {id:'contest-visual',group:'presentation',title:'競賽演出與對手造型',hint:'觀察13種競賽的演出、對手配色與配件；不計勝負及獎勵。',kind:'legacy',icon:'♜',load:()=>import('./contest-workshop.mjs').then(m=>m.createContestWorkshop)},
 {id:'battle',group:'activity',title:'戰鬥關卡與戰力配置',hint:'選擇200關與戰力配置，正常挑戰或觀察戰鬥演出。',kind:'legacy',icon:'◎',load:()=>import('./battle-workshop.mjs').then(m=>m.createBattleWorkshop)},
 {id:'off-campus',group:'activity',title:'校外戰鬥日常流程',hint:'直接挑戰下一關，可選單一或十種已習得的I階技能。每日最多突破10關。',kind:'authority',icon:'◎'},
 {id:'task-battle',group:'activity',title:'任務戰鬥',hint:'已習得一項示範技能，接受砂耳咕嚕調查，體驗任務戰鬥及故事額度。',kind:'authority',icon:'✦'},
 {id:'save-recovery',group:'persistence',title:'保存、離線與恢復',hint:'此試玩會保留進度，可測試重新載入、匯出、匯入與重新開始。',kind:'authority',icon:'▣',persistent:true},
 {id:'effects',group:'presentation',title:'戰鬥特效圖鑑',hint:'選擇技能與跨院組合，觀看效果演出。',kind:'legacy',icon:'✦',load:()=>import('./effect-workshop.mjs').then(m=>m.createEffectWorkshop)},
 {id:'visual-prototype',group:'presentation',title:'視覺改善比較',hint:'比較原版與改善後的遮擋、環境動態及戰鬥特效。',kind:'legacy',icon:'◈',load:()=>import('./visual-prototype.mjs').then(m=>m.createVisualPrototype)},
 {id:'art',group:'presentation',title:'美術資料館',hint:'分類檢閱全校正式人物、背景、住宅、造型、圖示及動畫。',kind:'page',icon:'▧',load:()=>import('./gallery.mjs').then(m=>m.createGallery)},
 {id:'audio',group:'presentation',title:'音樂與音效試聽',hint:'試聽16首正式音樂、123個音效，調整共用音量。',kind:'page',icon:'♫',load:()=>import('./audio-workshop.mjs').then(m=>m.createAudioWorkshop)}
];
export const scenarios=Object.freeze(list);
export const scenarioById=new Map(list.map(x=>[x.id,x]));
export const existingRouteIds=Object.freeze(['home','city','exploration','progression','locations','panorama','study','contest','battle','interaction','effects','visual-prototype','art','audio']);
export const initialRoute=hash=>{const id=hash.replace(/^#/,'');return scenarioById.has(id)?id:'home'};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
function button(text,handler,className='imm-btn'){const b=el('button',className,text);b.type='button';b.addEventListener('click',handler);return b}
function links(id,title){const a=el('a','',title);a.href='#'+id;return a}
export function renderCatalogue(container){
 const intro=el('section','p4-intro');intro.append(el('h1','','選擇要試玩的功能'),el('p','','直接選擇功能開始試玩。除「保存、離線與恢復」外，重新整理會回到試玩起點；不影響正式遊戲的存檔。'));
 const sections=el('div','p4-categories');
 for(const group of categories){
  const section=el('section','p4-category'),h=el('header','p4-category-head');h.append(el('h2','',group.title),el('p','',group.description));section.append(h);section.id='group-'+group.id;
  const grid=el('div','p4-cards');
  for(const item of list.filter(x=>x.group===group.id)){
   const card=links(item.id,'');card.className='p4-card';card.dataset.nav=item.id;
   const icon=el('span','p4-icon',item.icon);icon.setAttribute('aria-hidden','true');
   const detail=el('div','p4-card-detail');detail.append(el('h3','',item.title),el('p','',item.hint));
   const action=el('span','p4-card-action',item.kind==='page'?'查閱 →':'進入 →');
   card.append(icon,detail,action);grid.append(card);
  }
  section.append(grid);sections.append(section);
 }
 container.replaceChildren(intro,sections);
}
export function attachTestControls({frame,spec,settings,onReset,onHome,academyChoices=[]}){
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
  if(spec.id==='study')grid.prepend(field('mapId','研習學院',{value:current.mapId,choices:academyChoices.map(x=>[x.mapId,x.label])}));
  if(spec.id==='contest')grid.append(field('contestQ','各競賽初始對手強度',{value:current.contestQ??24,min:24,max:100000}));
  if(spec.id==='off-campus')grid.append(field('battleLoadout','初始戰力',{value:current.battleLoadout??'multi',choices:[['beginner','單一I階技能'],['multi','十種I階技能']]}),field('battleCleared','已成功突破關卡',{value:current.battleCleared??0,min:0,max:200}),field('battleToday','今日已通過新關數',{value:current.battleToday??0,min:0,max:10}));
  if(['exploration','study','role'].includes(spec.id))grid.prepend(field('gender','人物造型',{value:current.gender??'male',choices:[['male','男性'],['female','女性']]}));
  if(current.earnedDemo)panel.append(el('p','p4-test-note',spec.id==='off-campus'?'所選技能在開始試玩前已習得，不算本次任務成果。':'已習得「折線截擊」作為試玩起點。'));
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
 actions.append(reset,home);panel.append(actions);
 const unregister=frame.registerPanel({id:'test-tools',label:'測試工具',content:panel});
 const toggle=button('測試',()=>frame.openPanel('test-tools'),'imm-btn p4-test-toggle');toggle.setAttribute('aria-label','測試工具');toggle.dataset.testTools='';chrome.prepend(toggle);
 return {dispose(){unregister();toggle.remove()}};
}
