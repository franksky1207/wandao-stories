import {createSession} from '../../src/interaction/shared/session.mjs';
import {quizPrototype,participationPrototype,challengePrototype,narrativePrototype} from '../../src/interaction/shared/prototypes.mjs';
import {element,action,stageFrame,resultPanel,progressBar} from '../../src/interaction/shared/view.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';

const kinds={
 quiz:{label:'問答型',mark:'？',prototype:quizPrototype,title:'十題知識試驗',rules:'每題10秒・四選一・全部10題完成・至少6題正確。解析不限時；失敗免費重新抽題。'},
 participation:{label:'參與型',mark:'✦',prototype:participationPrototype,title:'光紋試驗',rules:'點按光球可改變光紋。從進場就可完成，不限制時間、次數或分數。'},
 challenge:{label:'挑戰型',mark:'◇',prototype:challengePrototype,title:'格紋試驗',rules:'點按格子切換亮暗，與公開目標完全相同即可成功。可暫停、重置及免費同盤重試。'},
 narrative:{label:'劇情型',mark:'▤',prototype:narrativePrototype,title:'廣場相遇',rules:'一段文字完整顯示，點一次繼續推進一段。無逐字等待。'}
};
const fetchJSON=async(url,signal)=>{const r=await fetch(url,{signal});if(!r.ok)throw Error('資料載入失敗：'+r.status);return r.json();};
const scenePath='assets/backgrounds/01/01-01.webp';
const npcPaths=['assets/characters/01/01-01.webp','assets/characters/01/01-02.webp'];
const image=(path,alt,cls,assetURL)=>{const e=element('img',cls);e.alt=alt;e.decoding='async';e.src=assetURL(path);return e;};

export async function createInteractionWorkshop({container,repoBase,assetBase}){
 const base=new URL(repoBase),assetURL=p=>new URL(p,assetBase||base).href;
 const roster=await fetchJSON(new URL('src/interaction/catalogue.json',base));
 if(roster.playgrounds?.length!==49)throw Error('正式玩法名冊未完整載入');
 const pref=presentationPreferences(), settings=pref.get();
 let session=null,kind='quiz',disposed=false,ui=null,previous=null,clock=null,activeToken=0,audio=null;
 // Fetch just the public audio index at mount, not all tracks or sound binaries.
 const signal=new AbortController();
 const audioStatus=element('p','iw-sub','共用音量；測試原型不自動播放背景音樂。');
 void fetchJSON(new URL('assets/sound-effects/sound-index.json',base),signal.signal).then(soundIndex=>{
   if(disposed)return;
   const p=pref.get();audio=createAudioEngine({musicIndex:{tracks:[]},soundIndex,assetURL,
    settings:{musicVolume:p.music/100,sfxVolume:p.sfx/100,muted:p.muted}});
 }).catch(e=>{if(!disposed)audioStatus.textContent='音訊索引未載入；操作判定不受影響。'});
 const title=element('div','iw-title');title.append(element('h1','','關卡玩法工作室'),element('p','iw-sub','第0批・四類介面原型｜49種玩法、110個正式互動版本'));
 const tabs=element('div','iw-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','關卡類型');
 const tabButtons={};
 for(const [key,value] of Object.entries(kinds)){const b=element('button','iw-tab',value.mark+' '+value.label);b.type='button';b.setAttribute('role','tab');b.dataset.kind=key;b.onclick=()=>{if(key!==kind){select(key);if(innerWidth<860&&(key==='participation'||key==='challenge'))ui.frame.scrollIntoView({block:'start',behavior:'instant'});}};tabs.append(b);tabButtons[key]=b;}
 const layout=element('div','iw-layout');const stage=element('div','iw-stage');const side=element('aside','iw-side');
 side.append(element('h3','','音量設定'),audioStatus);
 const volume=element('div','iw-volume');const inputs={};
 for(const [key,label] of [['music','音樂'],['sfx','音效']]){
   const l=element('label'),slider=element('input'),number=element('output');
   slider.type='range';slider.min=0;slider.max=100;slider.value=settings[key];slider.setAttribute('aria-label',label+'音量');number.textContent=settings[key]+'%';l.append(element('span','',label),slider,number);volume.append(l);
   slider.oninput=()=>apply(pref.set({[key]:Number(slider.value)}));inputs[key]={slider,number};
 }
 const mute=element('label','iw-mute'),check=element('input');check.type='checkbox';check.checked=settings.muted;check.onchange=()=>apply(pref.set({muted:check.checked}));mute.append(check,element('span','','全域靜音'));volume.append(mute,action('恢復預設',()=>apply(pref.reset())));
 side.append(volume,element('p','','這些是介面原型測資，不是正式故事、題庫或49種玩法的成品。後續玩法未施工，不會開放虛假遊玩。'));
 function apply(p){for(const k of ['music','sfx']){inputs[k].slider.value=p[k];inputs[k].number.textContent=p[k]+'%';}
  check.checked=p.muted;audio?.setMusicVolume(p.music/100);audio?.setSfxVolume(p.sfx/100);audio?.setMuted(p.muted);}
 const catalogue=element('details','iw-catalogue');catalogue.append(element('summary','','正式玩法名冊｜49種、110個互動版本（展開檢閱）'));
 const rosterPane=element('div','iw-roster');catalogue.append(rosterPane);
 function renderRoster(){
   const category={quiz:'Q',participation:'P',challenge:'C'}[kind];
   rosterPane.replaceChildren();
   if(kind==='narrative'){rosterPane.append(element('p','iw-sub','劇情型不是49種操作玩法之一；完整共用演出及四類銜接於第10批施工。'));return;}
   const rows=roster.playgrounds.filter(r=>r.id.startsWith(category));
   for(const row of rows){
    const card=element('article','iw-entry');card.dataset.playgroundId=row.id;
    card.append(element('h4','',row.name),element('p','','第'+row.batch+'批 ・ 正式玩法未施工'));
    if(row.id==='Q')card.append(element('p','','問答共用介面原型可操作；正式題庫未施工'));
    if(row.versions?.length){const d=element('details'),ul=element('ul');
      d.append(element('summary','',row.versions.length+'個正式版本・尚未施工'));
      for(const v of row.versions)ul.append(element('li','',v.name+'（'+v.id+'）'));
      d.append(ul);card.append(d);}
    const ac=row.applicableAcademies??[...(row.originalAcademies??[]),...(row.extensionAcademies??[])];
    if(ac.length)card.append(element('p','','自然適用 '+new Set(ac).size+' 院；後續各版驗證'));
    rosterPane.append(card);
   }
 }
 layout.append(stage,side);container.replaceChildren(title,tabs,layout,catalogue);
 function clearSession(){activeToken++;audio?.stop();session?.leave();session=null;previous=null;clock=null;}
 function select(key){
  if(disposed||!kinds[key])return;
  clearSession();kind=key;
  for(const [k,b] of Object.entries(tabButtons)){b.setAttribute('aria-selected',String(k===key));}
  renderRoster();
  const spec=kinds[key];
  ui=stageFrame({title:spec.title,category:spec.label,academy:'數學學院',story:'第0批・隔離測試故事（非正式內容）',progress:'測試關卡 1／1',rules:spec.rules});
  stage.replaceChildren(ui.frame);
  const browse=action('回類型選擇',()=>tabs.scrollIntoView({block:'center',behavior:'instant'}),{id:'types'});browse.classList.add('iw-back-types');ui.tags.append(browse);
  if(key==='quiz'){
    ui.area.append(element('h3','iw-question','準備好再開始十題問答'),element('p','iw-sub','正式題庫未接入；以12個測試用題目抽10題驗證介面。'));
    ui.footer.append(action('開始問答',()=>{start(key);ui.details.open=false;ui.frame.scrollIntoView({block:'start',behavior:'instant'});},{primary:true,id:'start'}));
  }else start(key);
 }
 function start(key){
   clearSession();const current=activeToken;
   session=createSession({prototype:kinds[key].prototype,context:{gameplayId:'prototype-'+key,versionId:'batch0-interface',academyId:'01',fixtureId:'test-only'},onChange:s=>{
     if(!disposed&&current===activeToken&&s.status!=='idle')render(s);
   }});
   session.start();
   if(key==='challenge')session.bindFocus(document,window);
 }
 function replay(){if(!session)return;audio?.stop();previous=null;session.reset();}
 function dispatch(type,info={}){
   if(!session)return;
   const s=session.getState();const before=s.status; const focused=document.activeElement?.dataset?.action;
   const accepted=session.dispatch({type,sessionId:s.sessionId,...info});
   const after=session?.getState();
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
     const text=s.kind==='quiz'?('答對 '+s.result.correct+'／10 題'):s.kind==='challenge'?(s.result.success?'格紋完全符合目標。':'格紋與公開目標不同。'):s.kind==='participation'?'已完成；操作次數不影響結果。':'測試段落已結束。';
     const panel=resultPanel(s.kind==='quiz'||s.kind==='challenge'?(s.result.success?'通過':'未通過'):'完成',text,{success:s.result.success});
     if(s.kind==='quiz'){const d=element('div','iw-distribution');for(const [i,a] of s.answers.entries()){const c=element('span',a.correct?'':'wrong',(i+1)+(a.correct?'✓':'×'));c.setAttribute('aria-label','第'+(i+1)+'題'+(a.correct?'正確':'錯誤'));d.append(c);}panel.append(d);}
     ui.area.append(panel);ui.footer.append(action(s.kind==='quiz'?'免費重抽重試':s.kind==='challenge'?'免費同盤重試':'重新體驗',replay,{primary:true,id:'retry'}));return;
   }
   if(s.kind==='quiz'){
     const top=element('div','iw-quiz-top');top.append(image(scenePath,'數學學院學院識別','iw-quiz-thumb',assetURL));
     if(!s.review){clock=progressBar();clock.update(s.remainingMs);top.append(clock.outer);}
     else top.append(element('span','iw-chip','解析不計時'));
     ui.area.append(top,element('div','iw-chip','第 '+(s.index+1)+'／10 題'),element('h3','iw-question',s.question.prompt));
     const opts=element('div','iw-options');
     for(const [i,answer] of s.question.options.entries()){
       const b=action('',()=>dispatch('answer',{index:i,expectedIndex:s.index}),{disabled:!!s.review,id:'answer-'+i});
       b.classList.add('iw-option');b.append(element('strong','',String.fromCharCode(65+i)),element('span','',answer));
       if(s.review&&i===s.review.correctIndex)b.classList.add('iw-correct');
       if(s.review&&!s.review.correct&&i===s.review.selectedIndex)b.classList.add('iw-wrong');opts.append(b);
     }ui.area.append(opts);
     if(s.review){const review=element('div','iw-review');review.setAttribute('role','status');review.append(element('strong','',s.review.timeout?'時間到・答錯':s.review.correct?'答對了':'答錯了'),element('div','','正確答案：'+s.question.options[s.review.correctIndex]),element('div','',s.review.explanation));ui.area.append(review);
       ui.footer.append(action(s.index===9?'查看結算':'下一題',()=>dispatch('next',{expectedIndex:s.index}),{primary:true,id:'next'}));
     }
     return;
   }
   if(s.kind==='participation'){
     const board=element('div','iw-demo-board');const orb=action('✦',()=>dispatch('interact'),{id:'interact'});orb.className='iw-orb';orb.setAttribute('aria-label','點亮光紋');orb.dataset.phase=String(s.intensity);orb.textContent=['✦','✧','❖','✺'][s.intensity];
     orb.style.filter='hue-rotate('+(s.intensity*45)+'deg) saturate('+(1+s.intensity*.18)+')';
     const rings=element('div','iw-orb-rings');rings.setAttribute('aria-hidden','true');for(let i=0;i<s.intensity;i++){const ring=element('i');ring.style.setProperty('--ring',String(i+1));rings.append(ring);}board.append(rings,orb);ui.area.append(board,element('p','iw-part-info',s.actions?'光紋變化 '+s.actions+' 次（不影響完成資格）':'試著點按光球，或直接完成。'));
     ui.footer.append(action('重置光紋',replay,{id:'reset'}),action('完成',()=>dispatch('finish'),{primary:true,id:'finish'}));return;
   }
   if(s.kind==='challenge'){
     if(s.paused){ui.area.append(element('div','iw-paused','已暫停；盤面暫時隱藏。切回本頁後可繼續。'));ui.footer.append(action('繼續',()=>session.resume('user'),{primary:true,id:'resume'}));return;}
     const board=element('div','iw-demo-board'),box=element('div');box.style.width='100%';
     const target=element('div','iw-target');const mini=element('div','iw-target-mini');mini.setAttribute('aria-label','公開目標：四角與中心亮起');for(const x of s.target)mini.append(element('i',x?'on':''));
     target.append(element('span','','目標：四角與中心亮起'),mini);const grid=element('div','iw-grid');
     for(const [i,on] of s.cells.entries()){const b=action(on?'✦':'◇',()=>dispatch('toggle',{index:i}),{id:'cell-'+i});b.classList.add('iw-cell');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label','第'+(i+1)+'格 '+(on?'亮':'暗'));grid.append(b);}
     box.append(target,grid);board.append(box);ui.area.append(board);
     ui.footer.append(action('暫停',()=>session.pause('user'),{id:'pause'}),action('重置',replay,{id:'reset'}),action('確認結果',()=>dispatch('finish'),{primary:true,id:'finish'}));return;
   }
   const p=s.paragraphs[s.index],grid=element('div','iw-narrative'),scene=element('div','iw-scene');
   scene.append(image(scenePath,'空王廣場','iw-scene-bg',assetURL));
   p.visibleNpcIndices.forEach((idx,j)=>{const npc=image(npcPaths[idx],s.npcNames[idx],'iw-npc'+(idx===p.speakerIndex?' speaking':''),assetURL);
     npc.style.left=p.visibleNpcIndices.length===1?'50%':(j===0?'29%':'73%');scene.append(npc);});
   const dialogue=element('div','iw-dialogue');dialogue.append(element('strong','',p.speaker),element('p','',p.text));
   const next=action('繼續',()=>dispatch('next',{expectedIndex:s.index}),{primary:true,id:'next'});dialogue.append(next);grid.append(scene,dialogue);ui.area.append(grid);
 }
 select('quiz');
 return {dispose(){disposed=true;signal.abort();clearSession();void audio?.dispose();audio=null;container.replaceChildren();},
 getState:()=>({kind,session:session?.getState()??null,rosterCount:roster.playgrounds.length,preferences:pref.get(),audio:audio?.getStatus()??null})};
}
