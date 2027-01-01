// P4 test-center catalogue: one named function per initial scenario. Nothing
// here opens the formal namespace or produces gameplay results.
// The public catalogue groups related goals; route IDs remain exact deep
// links to independently validated scenarios or observation tools.
export const categories=Object.freeze([
 {id:'play',title:'遊戲流程',description:'依正式規則試玩代表性流程'},
 {id:'content',title:'玩法與演出',description:'直接查看各玩法及測試配置'},
 {id:'inspect',title:'美術與檢視工具',description:'素材、專用檢視與改善比較，不算遊戲成果'}
]);
const list=[
 {id:'exploration',group:'play',title:'自由探索與傳送',hint:'從萬道廣場出發，查看地圖、傳送至40院、靠近人物及進入120個場景。',kind:'authority',icon:'⌖'},
 {id:'city',group:'inspect',title:'館舍與外觀展示',hint:'由主城走入八館，預覽既有住宅與男女造型；展示不代表已取得商品。',kind:'legacy',icon:'◇',load:()=>import('../../src/main-city/prototype.mjs').then(m=>m.createCityWorkshop)},
 {id:'locations',group:'inspect',title:'學院定位點檢視',hint:'選擇學院與定位點，查看適合放置NPC的位置並試走。',kind:'legacy',icon:'⌖',load:()=>import('./ab01-a.mjs').then(m=>m.createAb01A)},
 {id:'panorama',group:'inspect',title:'環景與住宅',hint:'直接查看學院三景、住宅及館舍環景，拖曳觀察視角與人物呈現。',kind:'legacy',icon:'◉',load:()=>import('./panorama-workshop.mjs').then(m=>m.createPanoramaWorkshop)},
 {id:'role',group:'play',title:'角色資訊',hint:'查看能力、80種技能、40件特殊道具、裝備與資源。已習得一項示範技能。',kind:'authority',icon:'♙'},
 {id:'progression',group:'play',title:'任務追蹤與取得',hint:'從天文學院開始，已達第一階門檻；追蹤「失準的觀測紀錄」，跨院前往發布NPC。',kind:'authority',icon:'◆'},
 {id:'interaction',group:'content',title:'問答、挑戰與劇情',hint:'直接試玩問答、158種挑戰版本與劇情演出。使用示範內容。',kind:'legacy',icon:'✧',load:()=>import('./interaction-workshop.mjs').then(m=>m.createInteractionWorkshop)},
 {id:'chronicle',group:'content',title:'紀事錄閱讀',hint:'試閱短、中、長篇文章與翻頁效果。',kind:'legacy',icon:'▤',load:()=>import('../../src/main-city/chronicle-reader.mjs').then(m=>options=>m.createChronicleReader({...options,assetURL:p=>new URL(p,options.repoBase).href}))},
 {id:'study',group:'play',title:'學院研習',hint:'直接進入研習規劃，初始額度20點；可安排多院及次數，確認後自動完成行程。',kind:'authority',icon:'✺'},
 {id:'contest',group:'play',title:'校內競賽',hint:'直接進入競賽館，參加13種競賽，查看結果與獎勵。',kind:'authority',icon:'♜'},
 {id:'contest-visual',group:'inspect',title:'競賽演出與對手造型',hint:'觀察13種競賽的演出、對手配色與配件；不計勝負及獎勵。',kind:'legacy',icon:'♜',load:()=>import('./contest-workshop.mjs').then(m=>m.createContestWorkshop)},
 {id:'battle',group:'content',title:'關卡與戰力配置',hint:'選擇200關與戰力配置，正常挑戰或觀察戰鬥演出。',kind:'legacy',icon:'◎',load:()=>import('./battle-workshop.mjs').then(m=>m.createBattleWorkshop)},
 {id:'off-campus',group:'play',title:'校外戰鬥流程',hint:'直接挑戰下一關，可選單一或十種已習得的I階技能。每日最多突破10關。',kind:'authority',icon:'◎'},
 {id:'task-battle',group:'play',title:'任務戰鬥',hint:'已習得一項示範技能，接受砂耳咕嚕調查，體驗任務戰鬥及故事額度。',kind:'authority',icon:'✦'},
 {id:'save-recovery',group:'play',title:'保存、離線與恢復',hint:'此試玩會保留進度，可測試重新載入、匯出、匯入與重新開始。',kind:'authority',icon:'▣',persistent:true},
 {id:'effects',group:'inspect',title:'戰鬥特效圖鑑',hint:'選擇技能與跨院組合，觀看效果演出。',kind:'legacy',icon:'✦',load:()=>import('./effect-workshop.mjs').then(m=>m.createEffectWorkshop)},
 {id:'visual-prototype',group:'inspect',title:'視覺改善比較',hint:'比較原版與改善後的遮擋、環境動態及戰鬥特效。',kind:'legacy',icon:'◈',load:()=>import('./visual-prototype.mjs').then(m=>m.createVisualPrototype)},
 {id:'art',group:'inspect',title:'美術資料館',hint:'分類檢閱全校正式人物、背景、住宅、造型、圖示及動畫。',kind:'page',icon:'▧',load:()=>import('./gallery.mjs').then(m=>m.createGallery)},
 {id:'audio',group:'inspect',title:'音樂與音效試聽',hint:'試聽16首正式音樂、123個音效，調整共用音量。',kind:'page',icon:'♫',load:()=>import('./audio-workshop.mjs').then(m=>m.createAudioWorkshop)}
];
export const scenarios=Object.freeze(list);
export const scenarioById=new Map(list.map(x=>[x.id,x]));
export const existingRouteIds=Object.freeze(['home','city','exploration','progression','locations','panorama','study','contest','battle','interaction','effects','visual-prototype','art','audio']);
export const initialRoute=hash=>{const id=hash.replace(/^#/,'');return scenarioById.has(id)?id:'home'};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
function button(text,handler,className='imm-btn'){const b=el('button',className,text);b.type='button';b.addEventListener('click',handler);return b}
function links(id,title){const a=el('a','',title);a.href='#'+id;return a}
// A group is a visual/function family, not a route or extra menu. Every
// child link opens exactly its existing validated scenario with one click.
export const catalogueGroups=Object.freeze([
 {id:'explore',group:'play',title:'探索',links:[['exploration','自由探索與傳送','40院、NPC、120場景']]},
 {id:'quests',group:'play',title:'角色與任務',links:[['role','角色資訊','能力、技能、裝備'],['progression','任務追蹤與取得','跨院追蹤及取得能力']]},
 {id:'save',group:'play',title:'保存與恢復',links:[['save-recovery','保存、離線與恢復','唯一保留進度的試玩']]},
 {id:'academy',group:'play',title:'學院活動',links:[['study','學院研習','能力規劃與行程'],['contest','校內競賽','每日資格、結算']]},
 {id:'combat',group:'play',title:'戰鬥流程',links:[['off-campus','校外戰鬥','下一關、每日突破'],['task-battle','任務戰鬥','故事額度與取得']]},
 {id:'interaction',group:'content',title:'任務玩法',links:[['interaction','問答、挑戰與劇情','選擇示範內容直接操作']]},
 {id:'chronicle',group:'content',title:'閱讀演出',links:[['chronicle','紀事錄閱讀','短、中、長篇翻頁']]},
 {id:'battle-tool',group:'content',title:'關卡及戰力',links:[['battle','關卡與戰力配置','任選200關、配置及不死觀察']]},
 {id:'scene-tools',group:'inspect',title:'場景與外觀',links:[['city','館舍與外觀展示','八館、住宅、造型預覽'],['panorama','環景與住宅','學院、住宅、七館168景'],['locations','學院定位點','NPC點、用途、實際尋路']]},
 {id:'contest-tool',group:'inspect',title:'競賽演出',links:[['contest-visual','競賽演出與對手造型','13賽演出、不計獎勵']]},
 {id:'fx-tools',group:'inspect',title:'特效及改善比較',links:[['effects','戰鬥特效圖鑑','技能效果及組合'],['visual-prototype','視覺改善比較','原版／改善版地圖及戰鬥']]},
 {id:'library-tools',group:'inspect',title:'素材資料館',links:[['art','美術資料館','人物、場景、圖示等'],['audio','音樂與音效試聽','共用音量及試聽']]}
]);
export function renderCatalogue(container){
 const intro=el('section','p4-intro');intro.append(el('h1','','選擇試玩功能'),el('p','','一般試玩重整即回起點；只有保存與恢復會留進度。所有入口均與正式存檔隔離。'));
 const sections=el('div','p4-categories');
 for(const group of categories){
  const section=el('section','p4-category'),h=el('header','p4-category-head');
  h.append(el('h2','',group.title),el('p','',group.description));section.append(h);section.id='group-'+group.id;
  const groups=el('div','p4-cards');
  for(const family of catalogueGroups.filter(x=>x.group===group.id)){
   const cluster=el('section','p4-feature');cluster.dataset.feature=family.id;
   if(family.links.length>1)cluster.append(el('h3','p4-feature-title',family.title));
   const grid=el('div','p4-feature-links');
   for(const [id,title,hint] of family.links){
    const item=scenarioById.get(id),card=links(item.id,'');card.className='p4-card';card.dataset.nav=item.id;
    const icon=el('span','p4-icon',item.icon);icon.setAttribute('aria-hidden','true');
    const detail=el('div','p4-card-detail');detail.append(el('strong','',title),el('small','',hint));
    const action=el('span','p4-card-action','›');action.setAttribute('aria-hidden','true');
    card.append(icon,detail,action);grid.append(card);
   }
   cluster.append(grid);groups.append(cluster);
  }
  section.append(groups);sections.append(section);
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
