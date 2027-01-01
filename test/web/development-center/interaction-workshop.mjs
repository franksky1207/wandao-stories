import {createSession} from '../../src/interaction/shared/session.mjs';
import {narrativePrototype} from '../../src/interaction/shared/prototypes.mjs';
import {element,action,stageFrame,resultPanel,progressBar} from '../../src/interaction/shared/view.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';
import {quizThemes,getQuizTheme,makeThemeQuiz,quizDiagram} from '../../src/interaction/quiz/batch1-quiz.mjs';
import {games,gameById,guideFor,quizGuideFor,verifyRegistry} from '../../src/interaction/registry.mjs';
const categoryGames=()=>[...games].sort((a,b)=>a.id.localeCompare(b.id));

const kinds={
 quiz:{label:'問答型',mark:'？',title:'十題知識試驗',rules:'每題10秒・四選一・全部10題完成・至少6題正確。解析不限時；失敗免費重新抽題。'},
 challenge:{label:'挑戰型',mark:'◇',title:'挑戰玩法',rules:'只有實際達成各玩法公開目標才能通過；可以免費、同難度重試。'},
 narrative:{label:'劇情型',mark:'▤',prototype:narrativePrototype,title:'廣場相遇',rules:'一段文字完整顯示，點一次繼續推進一段。無逐字等待。'}
};
const fetchJSON=async(url,signal)=>{const r=await fetch(url,{signal});if(!r.ok)throw Error('資料載入失敗：'+r.status);return r.json();};
const scenePath='assets/backgrounds/01/01-01.webp';
const npcPaths=['assets/characters/01/01-01.webp','assets/characters/01/01-02.webp'];
const image=(path,alt,cls,assetURL)=>{const e=element('img',cls);e.alt=alt;e.decoding='async';e.src=assetURL(path);return e;};

export async function createInteractionWorkshop({container,repoBase,assetBase,isCurrent=()=>true,publicScenario=false}){
 const base=new URL(repoBase),assetURL=p=>new URL(p,assetBase||base).href;
 const [roster,schoolIndex]=await Promise.all([fetchJSON(new URL('src/interaction/catalogue.json',base)),fetchJSON(new URL('world/academies/academy-index.json',base))]);
 if(!isCurrent())return null;
 const academyNames=new Map(schoolIndex.academies.map(a=>[String(a.number).padStart(2,'0'),a.name]));
 const themeLabel=t=>{const n=academyNames.get(t.academyId);return n&&!t.label.includes(n)?n+'｜'+t.label:t.label;};
 const verified=verifyRegistry(roster);
 const pref=presentationPreferences(), settings=pref.get();
 let playing=false,session=null,gameSession=null,gameId=null,versionId=null,academyId=null,quizAcademy='01',kind='quiz',disposed=false,ui=null,previous=null,clock=null,activeToken=0,audioEpoch=0,audio=null,gameFilter='',lastChallenge=null;
 // Fetch just the public audio index at mount, not all tracks or sound binaries.
 const signal=new AbortController();
 const audioStatus=element('p','iw-sub','共用音量；測試原型不自動播放背景音樂。');
 void fetchJSON(new URL('assets/sound-effects/sound-index.json',base),signal.signal).then(soundIndex=>{
   if(disposed)return;
   const p=pref.get();audio=createAudioEngine({ownerId:'interaction-workshop',musicIndex:{tracks:[]},soundIndex,assetURL,
    settings:{musicVolume:p.music/100,sfxVolume:p.sfx/100,muted:p.muted}});
 }).catch(e=>{if(!disposed)audioStatus.textContent='音訊索引未載入；操作判定不受影響。'});
 const title=element('div','iw-title');title.append(element('h1','','任務玩法工作室'),element('p','iw-sub',`用遊戲解題，不用猜規則｜${verified.coreCount}款挑戰、${verified.implementedVersions}個正式版本可玩`));
 const tabs=element('div','iw-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','關卡類型');
 const tabButtons={};
 for(const [key,value] of Object.entries(kinds)){const b=element('button','iw-tab',value.mark+' '+value.label);b.type='button';b.setAttribute('role','tab');b.dataset.kind=key;b.onclick=()=>{if(key!==kind){select(key);if(innerWidth<860&&(key==='challenge'))picker.scrollIntoView({block:'start',behavior:'instant'});}};tabs.append(b);tabButtons[key]=b;}
 const picker=element('div','iw-picker');
 const launch=action('開始試玩',()=>showPlay(),{primary:true,id:'launch-workshop'});launch.classList.add('iw-launch');launch.hidden=!publicScenario;
 const layout=element('div','iw-layout');const stage=element('div','iw-stage');const side=element('aside','iw-side');
 side.append(element('h3','','音量設定'),audioStatus);
 const volume=element('div','iw-volume');const inputs={};
 for(const [key,label] of [['music','音樂'],['sfx','音效']]){
   const l=element('label'),slider=element('input'),number=element('output');
   slider.type='range';slider.min=0;slider.max=100;slider.value=settings[key];slider.setAttribute('aria-label',label+'音量');number.textContent=settings[key]+'%';l.append(element('span','',label),slider,number);volume.append(l);
   slider.oninput=()=>apply(pref.set({[key]:Number(slider.value)}));inputs[key]={slider,number};
 }
 const mute=element('label','iw-mute'),check=element('input');check.type='checkbox';check.checked=settings.muted;check.onchange=()=>apply(pref.set({muted:check.checked}));mute.append(check,element('span','','全域靜音'));volume.append(mute,action('恢復預設',()=>apply(pref.reset())));
 side.append(volume,element('p','','可選不同玩法、版本及學院題材。'));
 function apply(p){for(const k of ['music','sfx']){inputs[k].slider.value=p[k];inputs[k].number.textContent=p[k]+'%';}
  check.checked=p.muted;audio?.setMusicVolume(p.music/100);audio?.setSfxVolume(p.sfx/100);audio?.setMuted(p.muted);}
 const catalogue=element('details','iw-catalogue');catalogue.append(element('summary','','玩法一覽｜158個挑戰版本'));
 const rosterSearch=element('input','iw-roster-search');rosterSearch.type='search';rosterSearch.placeholder='依玩法名稱或編號篩選';rosterSearch.setAttribute('aria-label','搜尋正式玩法');
 const rosterPane=element('div','iw-roster');catalogue.append(rosterSearch,rosterPane);
 rosterSearch.oninput=()=>renderRoster();
 function renderRoster(){
   const category={quiz:'Q',challenge:'C'}[kind];
   rosterPane.replaceChildren();
   rosterSearch.hidden=kind!=='challenge';
   if(kind==='narrative'){rosterPane.append(element('p','iw-sub','示範劇情可直接試閱。'));return;}
   const q=rosterSearch.value.trim().toLowerCase();
   const rows=roster.playgrounds.filter(r=>r.id.startsWith(category)&&(!q||kind==='quiz'||(r.id+' '+r.name+' '+r.versions.map(v=>v.name).join(' ')).toLowerCase().includes(q)));
   for(const row of rows){
    const card=element('article','iw-entry');card.dataset.playgroundId=row.id;
    const g=gameById.get(row.id);const playable=!!g||row.id==='Q';
    card.append(element('h4','',row.id+' '+row.name),element('p','',playable?'可試玩':'尚未開放'));
    if(row.exception)card.append(element('p','iw-exception','僅適用指定學院'));
    if(row.id==='Q')card.append(element('p','','兩院示範題庫'));
    if(row.versions?.length){const d=element('details'),ul=element('ul');
      d.append(element('summary','',row.versions.length+'個正式版本・'+(g?g.versions.length+'個代表版本可操作':'尚未施工')));
      for(const v of row.versions){
        const dv=g?.versions.find(x=>x.id===v.id),li=element('li','',v.name+'（'+v.id+'）'+(dv?'・代表題材可玩':'・未施工'));
        if(dv){
          const a=element('div','iw-version-themes');
          for(const t of dv.themes)a.append(action(academyNames.get(t.academyId)??t.label,()=>chooseGame(g.id,v.id,t.academyId,true)));
          li.append(a);
        } else if(v.applicableAcademies?.length)li.append(element('small','','　自然適用 '+v.applicableAcademies.length+' 院（待實作／實證）'));
        ul.append(li);
      }
      d.append(ul);card.append(d);}
    const ac=row.applicableAcademies??[];
    if(ac.length){const d=element('details');d.append(element('summary','','自然適用 '+new Set(ac).size+' 院・研究適用，不等於實作'),element('p','',ac.map(id=>academyNames.get(id)??id).join('、')));card.append(d);}
    rosterPane.append(card);
   }
   if(!rows.length)rosterPane.append(element('p','iw-sub','沒有符合的玩法。'));
 }
 // The goal and first action are visible on entry; help is not a gate or solution.
 function guidePanel(guide,{quiz=false}={}){
  const panel=element('section','iw-player-guide');
  panel.setAttribute('aria-label','這關怎麼玩');
  const row=(label,value,cls='')=>{const e=element('p',cls);e.append(element('strong','',label),document.createTextNode(value));return e;};
  panel.append(row('任務','：'+guide.goal,'iw-guide-goal'),row('怎麼玩','：'+guide.controls,'iw-guide-controls'),row('過關條件','：'+guide.success,'iw-guide-success'));
  const details=element('details','iw-guide-more');
  details.append(element('summary','','規則與重試說明'),row('規則','：'+guide.failure));
  if(guide.rules)for(const v of (Array.isArray(guide.rules)?guide.rules:[guide.rules]))details.append(row('補充','：'+v));
  if(guide.demo)for(const v of (Array.isArray(guide.demo)?guide.demo:[guide.demo]))details.append(row('操作示例','：'+v));
  panel.append(details);
  if(!quiz&&guide.hint){
    const hint=element('details','iw-guide-hint');hint.append(element('summary','','卡關時，可以這樣想'));
    for(const v of (Array.isArray(guide.hint)?guide.hint:[guide.hint]))hint.append(element('p','',v));
    panel.append(hint);
  }
  return panel;
 }
 layout.append(stage,side);if(publicScenario){side.hidden=true;layout.classList.add('iw-layout-single')}container.replaceChildren(title,tabs,picker,launch,layout,catalogue);
 function showSelection(){
  playing=false;clearSession();stage.replaceChildren();
  if(publicScenario){title.hidden=false;tabs.hidden=false;picker.hidden=false;catalogue.hidden=false;launch.hidden=false;layout.hidden=true;renderPicker();title.scrollIntoView({block:'start',behavior:'instant'});}
 }
 function showPlay(){
  if(!publicScenario||playing||disposed)return;
  playing=true;title.hidden=true;tabs.hidden=true;picker.hidden=true;launch.hidden=true;catalogue.hidden=true;layout.hidden=false;
  if(kind==='challenge')chooseGame(gameId,versionId,academyId,false);else renderSelected();
  stage.scrollIntoView({block:'start',behavior:'instant'});
 }
 function clearSession(){activeToken++;audioEpoch++;audio?.stop();session?.leave();gameSession?.dispose();gameSession=null;session=null;previous=null;clock=null;}
 function playSound(cue='interaction',token=activeToken){
  if(!audio||disposed||token!==activeToken)return;
  const epoch=audioEpoch;
  const id=({success:'G04',failure:'G05',error:'P-S14-a',interaction:'AV-WOOD-CLICK',click:'AV-WOOD-CLICK',hit:'P-S04-a',complete:'G04'})[cue]??cue;
  void audio.unlock().then(ok=>{if(ok&&!disposed&&token===activeToken&&epoch===audioEpoch)void audio.playEffect(id,{priority:(id==='G04'||id==='G05')?0:2});});
 }
 function choiceRow(label,items,current,choose,kindName){
  const row=element('div','iw-choice-row');row.append(element('span','iw-choice-label',label));const buttons=element('div','iw-choice-buttons');
  for(const item of items){const b=action(item.label,()=>choose(item.id));b.classList.add('iw-choice');b.dataset[kindName]=item.id;b.setAttribute('aria-pressed',String(item.id===current));buttons.append(b);}
  row.append(buttons);return row;
 }
 const initialKey='wandao.p4.interaction.initial-options.v1';
 function rememberInitial(){if(publicScenario)try{sessionStorage.setItem(initialKey,JSON.stringify({kind,gameId,versionId,academyId,quizAcademy}));}catch{}}
 function chooseGame(id,vid=null,aid=null,jump=false){
  const g=gameById.get(id);if(!g)return;const v=g.versions.find(x=>x.id===vid)??g.versions[0];const t=v.themes.find(x=>x.academyId===aid)??v.themes[0];
  clearSession();gameId=id;versionId=v.id;academyId=t.academyId;lastChallenge={id,versionId,academyId};rememberInitial();renderPicker();
  if(publicScenario&&!playing){layout.hidden=true;return;}
  ui=stageFrame({title:g.name+'・'+v.name,category:publicScenario?'挑戰型':g.id+' '+g.name+'・'+v.name,academy:themeLabel(t),story:publicScenario?'':'示範關卡',progress:'遊玩中',rules:'查看玩法及過關條件。'});
  ui.details.open=false;if(publicScenario)ui.details.hidden=true;ui.frame.classList.add('iw-game-frame');stage.replaceChildren(ui.frame);
  const status=ui.tags.children[2];status.classList.add('iw-round-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const back=action('回玩法選擇',()=>{if(publicScenario){showSelection();return;}picker.scrollIntoView({block:'start',behavior:'instant'});const selected=picker.querySelector('[data-game='+JSON.stringify(gameId)+']');(selected??picker.querySelector('.iw-game-search'))?.focus({preventScroll:true});});back.classList.add('iw-back-types','iw-game-back');ui.tags.append(back);
  const mount=element('div','iw-game-mount');ui.area.append(guidePanel(guideFor(g,v,t)),mount);const token=activeToken;let terminal=false;
  gameSession=g.mount({container:mount,versionId:v.id,academyId:t.academyId,assetURL,playSound:cue=>playSound(cue,token),onReset:()=>{if(disposed||token!==activeToken)return;audioEpoch++;terminal=false;audio?.stop();delete ui.frame.dataset.result;status.textContent='遊玩中';},onResult:result=>{if(disposed||token!==activeToken||terminal||typeof result?.success!=='boolean')return;terminal=true;ui.frame.dataset.result=result.success?'success':'failure';status.textContent=result.success?'✓ 通關':'○ 未通關';}});
  if(jump&&innerWidth<860)ui.frame.scrollIntoView({block:'start',behavior:'instant'});
  const selected=picker.querySelector('[data-game='+JSON.stringify(gameId)+']'),list=selected?.parentElement;
  if(selected&&list){const box=list.getBoundingClientRect(),item=selected.getBoundingClientRect();if(item.top<box.top||item.bottom>box.bottom)list.scrollTop=Math.max(0,list.scrollTop+item.top-box.top-list.clientHeight/2);}
 }
 function renderPicker(){
  picker.replaceChildren();
  if(kind==='quiz'){picker.append(choiceRow('學院題材',quizThemes.map(t=>({id:t.academyId,label:t.label})),quizAcademy,id=>{quizAcademy=id;select('quiz');},'academy'));return;}
  if(kind==='narrative')return;
  const list=categoryGames();
  const filtered=()=>{const q=gameFilter.trim().toLowerCase();return list.filter(g=>!q||(g.id+' '+g.name+' '+g.versions.map(v=>v.name).join(' ')).toLowerCase().includes(q));};
  const makeGameChoices=()=>{const items=filtered();const row=choiceRow('玩法',items.map(g=>({id:g.id,label:g.id+' '+g.name})),gameId,id=>chooseGame(id,null,null,true),'game');row.classList.add('iw-game-choice-row');if(!items.length)row.querySelector('.iw-choice-buttons').append(element('span','iw-sub','找不到符合的玩法。'));return row;};
  if(list.length>20){
   const find=element('input','iw-game-search');find.type='search';find.placeholder='輸入玩法名稱、編號或版本';find.setAttribute('aria-label','搜尋可玩玩法');find.value=gameFilter;
   const findRow=element('div','iw-game-find');findRow.append(find,action('清除搜尋',()=>{gameFilter='';find.value='';picker.querySelector('.iw-game-choice-row')?.replaceWith(makeGameChoices());find.focus();}));
   find.oninput=()=>{gameFilter=find.value;picker.querySelector('.iw-game-choice-row')?.replaceWith(makeGameChoices());};
   picker.append(findRow);
  }
  picker.append(makeGameChoices());
  const g=gameById.get(gameId);if(!g)return;
  picker.append(choiceRow('正式版本',g.versions.map(v=>({id:v.id,label:v.name})),versionId,id=>chooseGame(g.id,id,academyId,true),'version'));
  const v=g.versions.find(x=>x.id===versionId);if(v)picker.append(choiceRow('學院題材',v.themes.map(t=>({id:t.academyId,label:themeLabel(t)})),academyId,id=>chooseGame(g.id,v.id,id,true),'academy'));
 }
 function select(key){
  if(disposed||!kinds[key])return;
  clearSession();kind=key;
  for(const [k,b] of Object.entries(tabButtons)){b.setAttribute('aria-selected',String(k===key));}
  renderRoster();gameId=null;versionId=null;academyId=null;
  if(key==='challenge'){const first=categoryGames()[0];if(first){const prior=lastChallenge;chooseGame(prior?.id??first.id,prior?.versionId,prior?.academyId);return;}stage.replaceChildren(element('p','','尚無可操作的挑戰版本。'));return;}
  renderPicker();rememberInitial();
  if(publicScenario&&!playing){layout.hidden=true;return;}
  renderSelected();
 }
 function renderSelected(){
  const key=kind,spec=kinds[key];
  ui=stageFrame({title:spec.title,category:spec.label,academy:key==='quiz'?getQuizTheme(quizAcademy).label:'數學學院',story:publicScenario?'':key==='quiz'?'示範問答':'示範劇情',progress:'示範關卡',rules:spec.rules});
  stage.replaceChildren(ui.frame);
  const browse=action('回類型選擇',()=>publicScenario?showSelection():tabs.scrollIntoView({block:'center',behavior:'instant'}),{id:'types'});browse.classList.add('iw-back-types');ui.tags.append(browse);
  if(key==='quiz'){
    if(publicScenario)ui.details.hidden=true;
    ui.area.append(guidePanel(quizGuideFor(quizAcademy),{quiz:true}),element('h3','iw-question','準備好再開始十題問答'),element('p','iw-sub','從示範題庫隨機抽取10題。'));
    ui.footer.append(action('開始問答',()=>{start(key);ui.details.open=false;ui.frame.scrollIntoView({block:'start',behavior:'instant'});},{primary:true,id:'start'}));
  }else start(key);
 }
 function start(key){
   clearSession();const current=activeToken;
   session=createSession({prototype:key==='quiz'?makeThemeQuiz(quizAcademy):kinds[key].prototype,context:{gameplayId:key==='quiz'?'Q':'prototype-'+key,versionId:key==='quiz'?'Q':'batch0-interface',academyId:key==='quiz'?quizAcademy:'01',fixtureId:'test-only'},onChange:s=>{
     if(!disposed&&current===activeToken&&s.status!=='idle')render(s);
   }});
   session.start();
 }
 function replay(){if(!session)return;audioEpoch++;audio?.stop();previous=null;session.reset();if(kind==='quiz'){ui.details.open=false;ui.frame.scrollIntoView({block:'start',behavior:'instant'});}}
 function dispatch(type,info={}){
   if(!session)return;
   const s=session.getState();const before=s.status; const focused=document.activeElement?.dataset?.action;
   const accepted=session.dispatch({type,sessionId:s.sessionId,...info});
   const after=session?.getState();
   if(accepted&&type==='answer')playSound('AV-WOOD-CLICK');
   if(accepted&&type==='next'&&kind==='quiz'&&after?.status==='active')ui.frame.scrollIntoView({block:'start',behavior:'instant'});
   if(accepted&&focused&&type!=='finish')ui.frame.querySelector('[data-action='+JSON.stringify(focused)+']')?.focus({preventScroll:true});
   if(accepted&&before==='active'&&after?.status==='complete'&&audio){
     const token=activeToken,sessionId=after.sessionId;
     void audio.unlock().then(ok=>{if(ok&&!disposed&&token===activeToken&&session?.getState().sessionId===sessionId)void audio.playEffect(after.result?.success===false?'G05':'G04',{priority:0});});
   }
 }
 function render(s){
   // Timer ticks update only the actual counter, preserving focus and click targets.
   if(s.kind==='quiz'&&previous&&s.status==='active'&&!s.review&&!previous.review&&s.index===previous.index&&s.sessionId===previous.sessionId&&clock){
      clock.update(s.remainingMs);previous=s;return;
   }
   previous=s;ui.area.replaceChildren();ui.footer.replaceChildren();clock=null;
   if(s.status==='complete'){
     const text=s.kind==='quiz'?('答對 '+s.result.correct+'／10 題。'+(s.result.success?'已達至少6題的通關條件。':'還差 '+(6-s.result.correct)+' 題才通過。可以免費重新抽題再試，不會降低難度。')):'測試段落已結束。';
     const panel=resultPanel(s.kind==='quiz'?(s.result.success?'通過':'未通過'):'完成',text,{success:s.result.success});
     if(s.kind==='quiz'){const d=element('div','iw-distribution');for(const [i,a] of s.answers.entries()){const c=element('span',a.correct?'':'wrong',(i+1)+(a.correct?'✓':'×'));c.setAttribute('aria-label','第'+(i+1)+'題'+(a.correct?'正確':'錯誤'));d.append(c);}panel.append(d);}
     ui.area.append(panel);ui.footer.append(action(s.kind==='quiz'?'免費重抽重試':'重新體驗',replay,{primary:true,id:'retry'}));return;
   }
   if(s.kind==='quiz'){
     const top=element('div','iw-quiz-top');top.append(image(getQuizTheme(quizAcademy).scene,getQuizTheme(quizAcademy).label,'iw-quiz-thumb',assetURL));
     if(!s.review){clock=progressBar();clock.update(s.remainingMs);top.append(clock.outer);}
     else top.append(element('span','iw-chip','解析不計時'));
     const info=element('div','iw-quiz-progress');info.append(element('span','iw-chip','第 '+(s.index+1)+'／10 題'),element('span','iw-chip','已答對 '+(s.answers??[]).filter(a=>a.correct).length+' 題｜目標至少6題'));ui.area.append(top,info,element('h3','iw-question',s.question.prompt));
     const diagram=quizDiagram(s.question.diagram);if(diagram)ui.area.append(diagram);
     const opts=element('div','iw-options');
     for(const [i,answer] of s.question.options.entries()){
       const b=action('',()=>dispatch('answer',{index:i,expectedIndex:s.index}),{disabled:!!s.review,id:'answer-'+i});
       b.classList.add('iw-option');b.append(element('strong','',String.fromCharCode(65+i)),element('span','',answer));
       if(s.review&&i===s.review.correctIndex)b.classList.add('iw-correct');
       if(s.review&&!s.review.correct&&i===s.review.selectedIndex)b.classList.add('iw-wrong');opts.append(b);
     }ui.area.append(opts);
     if(s.review){const review=element('div','iw-review');review.setAttribute('role','status');review.append(element('strong','',s.review.timeout?'時間到，這題未答對':s.review.correct?'答對了':'這題未答對'),element('div','',s.review.timeout?'你沒有在10秒內選答案。':'你的答案：'+s.question.options[s.review.selectedIndex]),element('div','','正確答案：'+s.question.options[s.review.correctIndex]),element('div','','為什麼：'+s.review.explanation),element('small','','看完解析再繼續，不計時。'));ui.area.append(review);
       ui.footer.append(action(s.index===9?'查看結算':'下一題',()=>dispatch('next',{expectedIndex:s.index}),{primary:true,id:'next'}));
     }
     return;
   }
   const p=s.paragraphs[s.index],grid=element('div','iw-narrative'),scene=element('div','iw-scene');
   scene.append(image(scenePath,'空王廣場','iw-scene-bg',assetURL));
   p.visibleNpcIndices.forEach((idx,j)=>{const npc=image(npcPaths[idx],s.npcNames[idx],'iw-npc'+(idx===p.speakerIndex?' speaking':''),assetURL);
     npc.style.left=p.visibleNpcIndices.length===1?'50%':(j===0?'29%':'73%');scene.append(npc);});
   const dialogue=element('div','iw-dialogue');dialogue.append(element('span','iw-chip','第 '+(s.index+1)+'／'+s.paragraphs.length+' 段'),element('strong','',p.speaker),element('p','',p.text));
   const next=action(s.index===s.paragraphs.length-1?'結束這段劇情':'下一段',()=>dispatch('next',{expectedIndex:s.index}),{primary:true,id:'next'});dialogue.append(next);grid.append(scene,dialogue);ui.area.append(grid);
 }
 let firstKind='quiz';
 if(publicScenario){try{const initial=JSON.parse(sessionStorage.getItem(initialKey)||'null');if(initial&&kinds[initial.kind]){
  firstKind=initial.kind;if(quizThemes.some(t=>t.academyId===initial.quizAcademy))quizAcademy=initial.quizAcademy;
  if(gameById.has(initial.gameId))lastChallenge={id:initial.gameId,versionId:initial.versionId,academyId:initial.academyId};
 }}catch{}}
 select(firstKind);if(publicScenario)showSelection();
 return {applyAudio:apply,async dispose(){disposed=true;signal.abort();clearSession();await audio?.dispose();audio=null;container.replaceChildren();},
 getState:()=>({kind,gameId,versionId,academyId,quizAcademy,game:gameSession?.getState()??null,session:session?.getState()??null,rosterCount:roster.playgrounds.length,versionCount:158,implemented:verified,preferences:pref.get(),audio:audio?.getStatus()??null})};
}
