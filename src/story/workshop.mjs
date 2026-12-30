// Batch 10 isolated integration. Each play attempt has one progress token.
// No official rewards, player save, collection unlock, or authored storyline.
import {createStoryProgress} from './progress.mjs';
import {STORY_FIXTURES,STORY_PRESETS} from './fixtures.mjs';
import {createStorySceneView} from './scene-view.mjs';
import {mountLevel} from './level-adapter.mjs';
import {getStorySession,setStorySession,consumeStoryLaunch,queueCityReturn} from './city-bridge.mjs';
import {createAudioEngine} from '../audio/audio-engine.mjs';
import {presentationPreferences} from '../audio/preferences.mjs';

const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x;};
const btn=(label,fn,cls='story-btn')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b;};
const names={'N':'劇情','Q':'問答','C':'挑戰',narrative:'劇情',quiz:'問答',challenge:'挑戰'};
const days=['','一','二','三','四','五','六','日'];
export async function createStoryWorkshop({container,repoBase,assetBase,isCurrent=()=>true}={}){
 const base=new URL(repoBase),assetURL=p=>new URL(p,assetBase||base).href;
 const abort=new AbortController(),read=async p=>{const r=await fetch(new URL(p,base),{signal:abort.signal});if(!r.ok)throw Error('索引讀取失敗 '+p+' '+r.status);return r.json()};
 const [academyIndex,musicIndex,soundIndex,iconIndex]=await Promise.all([
  read('world/academies/academy-index.json'),read('assets/music/music-index.json'),read('assets/sound-effects/sound-index.json'),read('assets/ui/icons/icon-index.json')]);
 if(!isCurrent())return null;
 const academies=new Map(academyIndex.academies.map(a=>[String(a.number).padStart(2,'0'),a.name]));
 const school=id=>academies.get(id)||id;
 let progress=getStorySession()||setStorySession(createStoryProgress({stories:STORY_FIXTURES,initial:STORY_PRESETS.normal}));
 const launch=consumeStoryLaunch();
 let disposed=false,active=null,adapter=null,view=null,phase='select',paragraph=0,stageRows=[],generation=0,reviewSelection=false,gameWon=false,leaving=false,selectedAcademy=null;
 const pref=presentationPreferences(),initialPrefs=pref.get();
 const audio=createAudioEngine({ownerId:'story-workshop',musicIndex,soundIndex,assetURL,settings:{musicVolume:initialPrefs.music/100,sfxVolume:initialPrefs.sfx/100,muted:initialPrefs.muted}});
 // One existing track, only as an explicitly isolated presentation sample.
 // Future story BGM selection is content data, not a formal new rule.
 const trackId=musicIndex.pools?.['contest-light']?.[0];
 let musicStarted=false;
 function ensureMusic(){if(disposed||musicStarted||!trackId)return;musicStarted=true;void audio.playTrack(trackId,{loop:true}).catch(()=>{});}
 function sound(cue='interaction'){if(disposed)return;const id=({success:'G04',failure:'G05',error:'P-S14-a',interaction:'AV-WOOD-CLICK',click:'AV-WOOD-CLICK',hit:'P-S04-a',complete:'G04'})[cue]??cue,own=generation;
  void audio.unlock().then(ok=>{if(ok&&!disposed&&own===generation)void audio.playEffect(id,{priority:2});});}
 function visibility(){if(document.hidden)audio.pause();else if(musicStarted)void audio.resume();}
 document.addEventListener('visibilitychange',visibility);
 const root=el('section','story-workshop'),header=el('header','story-header'),heading=el('div','story-heading'),label=el('p','story-kicker','萬道學園｜故事試玩'),title=el('h1','','故事活動');
 heading.append(label,title);
 const headActions=el('div','story-header-actions'),exit=btn('返回主城',()=>cityReturn()),volume=el('details','story-volume');
 volume.append(el('summary','','音量'),el('p','story-small','共用音量設定・本頁暫用既有曲目'));
 const sliders={};
 for(const [k,name] of [['music','音樂'],['sfx','音效']]){const l=el('label','story-volume-row',name),i=el('input'),out=el('output','',initialPrefs[k]+'%');i.type='range';i.min=0;i.max=100;i.value=initialPrefs[k];i.setAttribute('aria-label',name+'音量');i.oninput=()=>apply(pref.set({[k]:Number(i.value)}));l.append(i,out);volume.append(l);sliders[k]=[i,out];}
 const mute=el('input');mute.type='checkbox';mute.checked=initialPrefs.muted;const ml=el('label','story-volume-row','全域靜音');ml.append(mute);mute.onchange=()=>apply(pref.set({muted:mute.checked}));volume.append(ml,btn('恢復預設',()=>apply(pref.reset())));
 function apply(p){for(const [k,[i,out]] of Object.entries(sliders)){i.value=p[k];out.textContent=p[k]+'%'}mute.checked=p.muted;audio.setMusicVolume(p.music/100);audio.setSfxVolume(p.sfx/100);audio.setMuted(p.muted)}
 const home=el('a','story-btn','測試中心');home.href='#home';headActions.append(home,volume,exit);header.append(heading,headActions);
 const meter=el('div','story-meter'),picker=el('section','story-picker'),sceneHost=el('div','story-scene-host'),gameHost=el('div','story-game-host'),feedback=el('div','story-feedback'),actions=el('div','story-round-actions');
 const diagnostics=el('details','story-diagnostics');diagnostics.append(el('summary','','隔離驗收工具（不屬正式玩家介面）'),el('p','story-small','僅切換記憶體測試初態，不讀寫正式存檔或實際獎勵。'));
 const presets=el('div','story-preset-row');
 for(const [key,name] of Object.entries({normal:'正常起始',daily:'每日邊界：已完成4關',weekly:'每週邊界：已完成29關',last:'全校剩餘1關',all:'全校已完成'}))presets.append(btn(name,()=>{clearRound();if(progress.snapshot().mode==='review')progress.leaveReview();progress=setStorySession(createStoryProgress({stories:STORY_FIXTURES,initial:STORY_PRESETS[key]}));reviewSelection=false;selectedAcademy=null;renderPicker();}));
 diagnostics.append(presets);
 headActions.append(actions);root.append(header,meter,picker,sceneHost,gameHost,feedback,diagnostics);container.replaceChildren(root);
 function refreshMeter(){
  const s=progress.snapshot(),a=s.active;
  root.dataset.round=a?'active':'picker';title.textContent=s.mode==='review'||reviewSelection?'故事回顧':a?.story.title||'故事活動';
  label.textContent=s.mode==='review'||reviewSelection?'資料館｜隔離回顧，不計收益':'萬道學園｜隔離試玩，不寫正式存檔';
  meter.replaceChildren(el('span','story-pill',s.phase==='sunday'?(s.week?'第 '+s.week+' 週・週日自由活動':'週日自由活動'):'第 '+s.week+' 週・週'+days[s.day]),
   ...(s.phase==='story'?[el('span','story-pill','今日 '+s.daySuccesses+'/5'),el('span','story-pill','本週 '+s.weekSuccesses+'/30')]:[]),
   el('span','story-pill','測試未完成 '+s.remainingTotal+' 關'));
  if(a)meter.append(el('span','story-pill',school(a.level.academyId)+'・'+names[a.level.type]+(phase==='after'?'・後續劇情':'')),el('span','story-pill','第 '+(a.index+1)+'／'+a.story.length+' 關'));
  exit.textContent=s.mode==='review'||reviewSelection?'返回資料館':'返回主城';
  // No direct city escape while actively playing: formal exit goes through
  // explicit abandonment -> current academy choices -> return.
  exit.hidden=!!a&&s.mode==='story';
 }
 function showPane(which){picker.hidden=which!=='picker';sceneHost.hidden=which!=='scene';gameHost.hidden=which!=='game';view?.setActive(which==='scene');}
 function clearRound(){generation++;adapter?.dispose();adapter=null;active=null;gameWon=false;gameHost.replaceChildren();feedback.replaceChildren();actions.replaceChildren();view?.setActive(false);}
 function buttonRow(label,choices){const section=el('section','story-choice-section');section.append(el('h2','',label));if(!choices.length)section.append(el('p','story-small','目前沒有可進行的故事。'));for(const row of choices){
  const card=btn('',()=>begin(progress.enter(row.story.id)),'story-card');card.append(el('strong','',row.story.title),el('span','',school(row.story.academyId)+'｜第 '+(row.index+1)+'／'+row.story.length+' 關'));section.append(card);
 }return section;}
 function academyChoice(rows,onChoose){const groups=[...new Set(rows.map(r=>r.story?.academyId??r.academyId))].sort();const box=el('div','story-school-grid');for(const id of groups){const b=btn(school(id),()=>onChoose(id));b.setAttribute('aria-pressed',String(selectedAcademy===id));box.append(b);}return box;}
 function renderPicker({local=null,settled=null}={}){
  clearRound();phase='select';showPane('picker');picker.replaceChildren();refreshMeter();diagnostics.hidden=false;
  const s=progress.snapshot(),lists=progress.choices(local?{academyId:local}:{});
  if(reviewSelection){
   picker.append(el('h2','','選擇已完成的故事'),el('p','story-small','從第一關開始，每關可正常遊玩或跳過；不保存回顧進度。'));
   const rows=lists.review;picker.append(academyChoice(rows,id=>{selectedAcademy=id;renderPicker()}));
   if(selectedAcademy)for(const row of rows.filter(r=>!selectedAcademy||r.academyId===selectedAcademy)){const card=btn('',()=>begin(progress.enterReview(row.id)),'story-card');
    const icon=iconIndex.items.find(x=>x.academy===row.academyId&&x.type==='skill-icon');if(icon){const im=el('img','story-review-icon');im.src=assetURL(icon.path);im.alt='測試能力圖示';card.append(im)}
    card.append(el('strong','',row.title),el('span','',row.summary||'已完成40關'));picker.append(card);}
   picker.append(btn('返回故事活動',()=>{reviewSelection=false;selectedAcademy=null;renderPicker()}));return;
  }
  if(s.phase==='sunday'){
   picker.append(el('h2','',settled?'本週故事活動完成':'週日自由活動'),el('p','story-small',s.remainingTotal===0?'全部測試關卡已完成，本次不再提供故事週。':'自由活動不消耗故事額度；確認開始故事週才推進週次。'));
   if(s.canStartStoryWeek)picker.append(btn('確認開始故事週',()=>{if(progress.startWeek()){ensureMusic();renderPicker()}},'story-btn story-primary'));
   if(lists.review.length)picker.append(btn('故事回顧',()=>{reviewSelection=true;selectedAcademy=null;renderPicker()}));
   picker.append(btn('回到主城',()=>cityReturn()));return;
  }
  if(s.paused){picker.append(el('h2','','故事週已暫停'),btn('繼續原故事活動',()=>{if(progress.resume()){ensureMusic();renderPicker()}},'story-btn story-primary'));return;}
  ensureMusic();
  if(settled){
   picker.append(el('h2','','這一關完成了'),el('p','story-small',settled.endedStory?'目前故事已完成。':settled.endedDay?'今天的5關已完成，進入下一日。':'正式流程測試額度已記錄一次。'));
   if(settled.nextLevel)picker.append(btn('繼續目前故事',()=>begin(progress.enter(settled.completedLevel.story.id)),'story-btn story-primary'));
   if(lists.local.length)picker.append(btn('留在本院',()=>renderPicker({local:settled.completedLevel.level.academyId})));
   picker.append(btn('選擇其他故事',()=>{selectedAcademy=null;renderPicker()}),btn('返回主城',()=>cityReturn()));return;
  }
  if(local){picker.append(el('h2','',school(local)+'｜選擇故事'),buttonRow('本院可進行的關卡',lists.local),btn('全校故事選擇',()=>{selectedAcademy=null;renderPicker()}));return;}
  picker.append(buttonRow('繼續故事',lists.continue));const fresh=el('section','story-choice-section');fresh.append(el('h2','','開啟新故事'),el('p','story-small','選擇故事所屬學院'));
  fresh.append(academyChoice(lists.newStories,id=>{selectedAcademy=id;renderPicker()}));
  if(selectedAcademy)fresh.append(buttonRow(school(selectedAcademy),lists.newStories.filter(r=>r.story.academyId===selectedAcademy)));
  picker.append(fresh);
 }
 function turnActions(){
  actions.replaceChildren();
  if(!active)return;
  if(active.mode==='review')actions.append(btn('跳過本關',()=>{const result=progress.skip(active.token);if(result)afterSettlement(result)}));
  else actions.append(btn('放棄當前關卡',()=>{const result=progress.abandon(active.token);if(result)renderPicker({local:result.academyId})}));
 }
 async function displayStep(){
  const own=generation,step=stageRows[paragraph];
  if(!step||!active||disposed)return false;
  showPane('scene');refreshMeter();turnActions();
  const end=paragraph===stageRows.length-1;
  const nextLabel=end?(phase==='intro'&&names[active.level.type]!=='劇情'?'進入'+names[active.level.type]:'完成本關'):'繼續';
  const ok=await view.show(step,{storyName:active.story.title,levelNumber:active.index+1,totalLevels:active.story.length,levelType:active.level.type,academyName:school(active.level.academyId),phase:phase==='after'?'after':names[active.level.type]==='劇情'?'narrative':'intro',nextLabel});
  return !disposed&&own===generation&&ok;
 }
 function begin(attempt){
  if(!attempt)return false;
  clearRound();active=attempt;phase='intro';paragraph=0;stageRows=active.level.steps||[];diagnostics.hidden=true;
  reviewSelection=false; ensureMusic();refreshMeter();turnActions();
  if(stageRows.length)void displayStep();
  else if(names[active.level.type]==='劇情')throw Error('純劇情不可沒有演出段落');
  else startGame();
  return true;
 }
 function advance(){
  if(!active||!['intro','after'].includes(phase))return false;
  sound('interaction');
  if(paragraph+1<stageRows.length){paragraph++;return displayStep();}
  if(phase==='intro'&&names[active.level.type]!=='劇情'){startGame();return true;}
  settle();return true;
 }
 function choose(id,step,choice){
  if(!active||!['intro','after'].includes(phase)||step!==stageRows[paragraph]||choice?.id!==id)return false;
  if(typeof choice.nextText==='string'&&stageRows[paragraph+1])stageRows[paragraph+1]={...stageRows[paragraph+1],text:choice.nextText};
  return advance();
 }
 function startGame(){
  if(!active||phase!=='intro')return;
  phase='game';showPane('game');refreshMeter();turnActions();feedback.replaceChildren();
  const own=generation;
  try{adapter=mountLevel({container:gameHost,level:active.level,assetURL,playSound:sound,onResult:result=>{
    if(disposed||own!==generation||!active||phase!=='game')return;
    if(!result.success){progress.fail(active.token);active=progress.snapshot().active;feedback.replaceChildren(el('p','story-result-note','未通過：不扣除額度，可免費重試或放棄。'));return;}
    gameWon=true;feedback.replaceChildren(el('p','story-result-note success','通關條件已達成。'));
    feedback.append(btn('繼續後續劇情',()=>{if(!gameWon||phase!=='game')return;adapter?.dispose();adapter=null;gameHost.replaceChildren();feedback.replaceChildren();phase='after';stageRows=active.level.after||[];paragraph=0;if(stageRows.length)void displayStep();else settle()},'story-btn story-primary'));
  },onRetry:()=>{if(disposed||own!==generation||!active||gameWon)return false;const next=progress.retry(active.token);if(!next)return false;active=next;feedback.replaceChildren();return true}});
  }catch(e){feedback.replaceChildren(el('p','story-result-note','載入關卡失敗：'+e.message));}
 }
 function settle(){
  if(!active||(!gameWon&&names[active.level.type]!=='劇情'))return;
  const result=progress.succeed(active.token);
  if(result)afterSettlement(result);
 }
 function afterSettlement(result){
  if(result.mode==='review'){if(result.next){begin(result.next);return;}clearRound();queueCityReturn('library');leaving=true;location.hash='city';return;}
  renderPicker({settled:result});
 }
 function cityReturn(){
  if(leaving)return;
  const s=progress.snapshot();
  if(s.mode==='review')progress.leaveReview();
  else if(s.active)return;
  if(s.phase==='story'&&!s.paused)progress.pause();
  clearRound();queueCityReturn(s.mode==='review'||reviewSelection?'library':'activity');leaving=true;location.hash='city';
 }
 function cleanup(){
  if(disposed)return;disposed=true;abort.abort();generation++;
  const s=progress.snapshot();
  if(s.mode==='review')progress.leaveReview();
  else{if(s.active)progress.abandon(s.active.token);if(progress.snapshot().phase==='story'&&!progress.snapshot().paused)progress.pause();}
  adapter?.dispose();view?.dispose();document.removeEventListener('visibilitychange',visibility);void audio.dispose();root.remove();
 }
 try{
  view=await createStorySceneView({container:sceneHost,repoBase,assetBase,signal:abort.signal,onAdvance:advance,onChoice:choose,onError:()=>{}});
  if(!isCurrent()){cleanup();return null;}
 }catch(e){cleanup();throw e;}
 if(launch?.mode==='review'){reviewSelection=true;selectedAcademy=null;}
 else if(launch?.mode==='story'){const s=progress.snapshot();if(s.phase==='sunday')progress.startWeek();else if(s.paused)progress.resume();}
 renderPicker();
 return {dispose:cleanup,getStats:()=>({progress:progress.snapshot(),phase,scene:view?.getStats(),game:adapter?.getState(),audio:audio.getStatus()})};
}
