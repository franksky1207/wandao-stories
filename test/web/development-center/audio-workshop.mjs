// 4C audio workbench: uses the single production audio engine, never a separate player.
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';

const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!=null)node.textContent=String(txt);return node;};
const addOption=(select,value,label)=>{const o=el('option','',label);o.value=value;select.append(o);return o;};
const time=(v)=>{const n=Math.max(0,Number(v)||0);return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');};
const fmt=n=>Number.isFinite(Number(n))?String(Math.round(Number(n))):'—';
const categoryNames={general:'一般戰鬥',boss:'魔王戰鬥','contest-light':'競賽輕快','contest-heat':'競賽熱血'};
const priorityNames=['0｜最高、關鍵','1｜重要','2｜一般','3｜裝飾'];
const getList=(x,key)=>Array.isArray(x?.[key])?x[key]:Object.values(x?.[key]||{});
function makeButton(id,label,primary=false){const z=el('button',primary?'primary-button':'secondary-button',label);z.type='button';z.id=id;return z;}
function labelControl(label,control,id){let l=el('label','audio-field');if(id)l.htmlFor=id;l.append(el('span','',label),control);return l;}
function sectionHeading(title,note=''){const div=el('div','audio-section-heading');div.append(el('h2','',title));if(note)div.append(el('small','',note));return div;}
function makeSelect(id,options){const x=el('select');x.id=id;options.forEach(([v,n])=>addOption(x,v,n));return x;}
function makeCheck(id,caption,value){const i=el('input');i.type='checkbox';i.id=id;i.checked=value;const l=el('label','audio-check');l.append(i,el('span','',caption));return {i,l};}
function normalizeFamily(a){return typeof a==='string'?a:(a?.id||a?.family||a?.code||'');}

export async function createAudioWorkshop({container,repoBase,assetBase,stage='4C',isCurrent=()=>true,publicScenario=false}={}){
  if(!container||!repoBase)throw new TypeError('audio workshop requires container and repoBase');
  const sourceURL=path=>new URL(path,repoBase).href;
  const initialMsg=el('p','audio-status','正在讀取正式音樂與音效索引…');container.replaceChildren(initialMsg);
  const [mres,sres]=await Promise.all([fetch(sourceURL('assets/music/music-index.json')),fetch(sourceURL('assets/sound-effects/sound-index.json'))]);
  if(!mres.ok||!sres.ok)throw new Error('正式音訊索引載入失敗：'+mres.status+'/'+sres.status);
  const [musicIndex,soundIndex]=await Promise.all([mres.json(),sres.json()]);
  if(!isCurrent())return null;
  const tracks=getList(musicIndex,'tracks'),sounds=getList(soundIndex,'sounds');
  const trackNumber=new Map(tracks.map((t,i)=>[t.id,String(i+1).padStart(2,'0')]));
  const numbered=t=>trackNumber.get(t.id)+' · '+t.title;
  const families=getList(soundIndex,'families');
  const familyMap=new Map(families.map(f=>[normalizeFamily(f),f]));
  const familyLabel=id=>familyMap.get(id)?.name||familyMap.get(id)?.label||sounds.find(s=>(s.family||s.id)===id)?.name||id;
  const trackById=new Map(tracks.map(t=>[t.id,t])), soundById=new Map(sounds.map(s=>[s.id,s]));
  if(!tracks.length||!sounds.length)throw new Error('正式音訊索引未提供可試聽曲目或音效');
  // assetBase points only to the formal source build; engine alone owns sound playback and caching.
  const engine=createAudioEngine({ownerId:'audio-workshop',musicIndex,soundIndex,assetBase:assetBase||repoBase.href});
  const prefs=presentationPreferences();
  let disposed=false,selectedTrack=tracks[0].id,selectedSound=sounds[0].id,selectedPool='general',dragging=false,message='',stressTimer=[],unsubscribe=null;
  let stressRunning=false,previewSerial=0;
  container.replaceChildren();
  const summary=el('div','audio-summary');
  summary.append(el('span','id-badge',tracks.length+' 首正式BGM'),el('span','id-badge',sounds.length+' 個正式音效'),el('span','audio-meta','音樂與音效可分別調整'));
  if(!publicScenario)container.append(summary);
  const control=el('section','audio-control-panel');control.id='audio-controls';
  const controlHeading=sectionHeading('音訊試聽','選曲、播放、音量及停止');
  const titleGroup=el('div','audio-now-playing');const nowTitle=el('strong','','尚未播放');nowTitle.id='audio-now-title';const nowMeta=el('span','','先選擇曲目或使用曲池抽選。');nowMeta.id='audio-now-meta';titleGroup.append(nowTitle,nowMeta);
  const timeline=el('div','audio-timeline');const current=el('span','','0:00');current.id='audio-current';const seek=el('input');seek.type='range';seek.id='audio-seek';seek.min='0';seek.max='1';seek.step='.1';seek.value='0';seek.disabled=true;seek.setAttribute('aria-label','音樂播放進度');const total=el('span','','0:00');total.id='audio-duration';timeline.append(current,seek,total);
  const transport=el('div','audio-transport');
  const playSelected=makeButton('audio-play-selected','▶ 播放選中曲目',true), pause=makeButton('audio-pause','Ⅱ 暫停'), resume=makeButton('audio-resume','▷ 繼續'), stop=makeButton('audio-stop','■ 停止');
  const loop=makeCheck('audio-loop','循環播放（下一次選曲）',true);
  transport.append(pause,resume,stop,loop.l);
  const mixer=el('div','audio-mixer');
  const musicVol=el('input');musicVol.type='range';musicVol.id='audio-music-volume';musicVol.min='0';musicVol.max='100';musicVol.value='70';musicVol.step='1';
  const sfxVol=el('input');sfxVol.type='range';sfxVol.id='audio-sfx-volume';sfxVol.min='0';sfxVol.max='100';sfxVol.value='35';sfxVol.step='1';
  const musicPct=el('output','','70%'),sfxPct=el('output','','35%');musicPct.htmlFor=musicVol.id;sfxPct.htmlFor=sfxVol.id;
  const musicLabel=labelControl('音樂音量',musicVol,musicVol.id);musicLabel.append(musicPct);
  const sfxLabel=labelControl('音效音量',sfxVol,sfxVol.id);sfxLabel.append(sfxPct);
  const mute=makeCheck('audio-global-mute','全域靜音',false);mute.l.classList.add('mute-control');
  const speed=makeSelect('audio-speed',[['1','1×'],['2','2×'],['3','3×'],['4','4×（試聽）']]);
  const restore=makeButton('audio-volume-defaults','恢復預設');restore.title='恢復音樂、音效、靜音與震動預設';mixer.append(musicLabel,sfxLabel,mute.l,restore);
  const poolBar=el('div','audio-pool-controls');const normal=makeButton('audio-random-general','一般曲池・隨機'), boss=makeButton('audio-random-boss','魔王曲池・隨機'),retry=makeButton('audio-retry','重新抽選（重試）'),finishWin=makeButton('audio-finish-win','結算勝利提示'),finishLoss=makeButton('audio-finish-loss','結算失敗提示');
  poolBar.append(normal,boss,retry,finishWin,finishLoss);
  const status=el('p','audio-status','選擇任一音樂或音效並按播放。');status.id='audio-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const simpleChoices=el('div','audio-simple-choices');
  const groupControls=(category,title)=>{
    const group=tracks.filter(t=>t.category===category);
    const select=makeSelect('audio-'+category+'-select',group.map(t=>[t.id,numbered(t)]));
    const play=makeButton('audio-'+category+'-play','▶ 播放',true);
    const box=el('div','audio-simple-choice');box.append(labelControl(title,select,select.id),play);
    return {select,play,box};
  };
  const simpleGeneral=groupControls('general','一般戰鬥音樂');
  const simpleBoss=groupControls('boss','魔王戰鬥音樂');
  const simpleContestLight=groupControls('contest-light','競賽輕快音樂');
  const simpleContestHeat=groupControls('contest-heat','競賽熱血音樂');
  const trackGroups={general:simpleGeneral,boss:simpleBoss,'contest-light':simpleContestLight,'contest-heat':simpleContestHeat};
  const simpleSound=makeSelect('audio-sound-select',[]);
  const sortSounds=[...sounds].sort((a,b)=>String(a.name||a.id).localeCompare(String(b.name||b.id),'zh-Hant'));
  for(const key of [...new Set(sortSounds.map(s=>s.family||'其他'))]){const group=el('optgroup');group.label=familyLabel(key);for(const snd of sortSounds.filter(s=>(s.family||'其他')===key))addOption(group,snd.id,snd.name||snd.id);simpleSound.append(group);}
  const simpleSoundPlay=makeButton('audio-sound-play','▶ 播放',true);
  const simpleSfxBox=el('div','audio-simple-choice');simpleSfxBox.append(labelControl('戰鬥音效',simpleSound,simpleSound.id),simpleSoundPlay);
  simpleChoices.append(...Object.values(trackGroups).map(g=>g.box),simpleSfxBox);
  const terminal=el('div','audio-terminal-preview');
  const terminalLabel=el('div','audio-terminal-label');terminalLabel.append(el('strong','','勝敗結算音效'),el('span','','單獨試聽，不混入戰鬥音樂。'));
  const previewWin=makeButton('audio-preview-win','▶ 勝利');
  const previewLoss=makeButton('audio-preview-loss','▶ 失敗');
  const terminalActions=el('div','audio-terminal-actions');terminalActions.append(previewWin,previewLoss);terminal.append(terminalLabel,terminalActions);
  control.append(controlHeading,simpleChoices,terminal,titleGroup,timeline,transport,mixer,status);
  const twoCol=el('div','audio-workshop-grid');
  const musicPanel=el('section','audio-list-panel');musicPanel.id='audio-music-panel';
  musicPanel.append(sectionHeading('全遊戲正式BGM','戰鬥10首＋競賽6首'));
  const musicSearch=el('input');musicSearch.type='search';musicSearch.placeholder='搜尋曲名、作者、風格…';musicSearch.id='audio-music-search';musicSearch.setAttribute('aria-label','搜尋正式音樂');
  musicPanel.append(musicSearch);const trackList=el('div','audio-track-list');trackList.id='audio-track-list';musicPanel.append(trackList);
  const sfxPanel=el('section','audio-list-panel');sfxPanel.id='audio-sfx-panel';sfxPanel.append(sectionHeading('共用戰鬥音效','逐一試聽與篩選'));
  const sfxFilter=el('div','audio-filter-row');const sfxSearch=el('input');sfxSearch.type='search';sfxSearch.placeholder='搜尋音效、族、編號…';sfxSearch.id='audio-sfx-search';sfxSearch.setAttribute('aria-label','搜尋正式音效');
  const groupSelect=makeSelect('audio-family-filter',[['','所有音效類別'],...[...new Set(sounds.map(s=>s.family||s.id))].map(id=>[id,id+' '+familyLabel(id)])]);groupSelect.setAttribute('aria-label','音效類別');
  sfxFilter.append(sfxSearch,groupSelect);sfxPanel.append(sfxFilter);
  const sfxSettings=el('div','audio-sfx-settings');const pri=makeSelect('audio-priority',priorityNames.map((n,i)=>[String(i),n]));pri.value='2';
  const side=makeSelect('audio-side',[['player','玩家'],['enemy','敵方']]);const tier=makeSelect('audio-tier',[['1','I'],['2','II'],['3','III'],['4','IV']]);sfxSettings.append(labelControl('試聽優先權',pri,pri.id),labelControl('來源陣營',side,side.id),labelControl('階級',tier,tier.id),labelControl('音效試聽速度（音樂不變）',speed,speed.id));if(publicScenario)sfxSettings.lastElementChild.remove();
  const sfxActions=el('div','audio-mix-actions');const one=makeButton('audio-sfx-selected','▶ 播放選中音效',true),mix=makeButton('audio-mix','音樂＋選中音效'),duck=makeButton('audio-duck-test','重要音效壓低BGM'),density=makeButton('audio-density-test','高密度混播'),densityStop=makeButton('audio-density-stop','停止混播');sfxActions.append(playSelected,one,mix,duck,density,densityStop);
  const mixNote=el('p','field-note','試聽音樂與多個音效同時播放的效果。重要提示音效會短暫壓低音樂。');
  const sfxList=el('div','audio-sfx-list');sfxList.id='audio-sfx-list';sfxPanel.append(sfxList);
  twoCol.append(musicPanel,sfxPanel);
  const libraryDetails=el('details','audio-diagnostics audio-library-details');libraryDetails.id='audio-library-details';
  libraryDetails.append(el('summary','','完整曲目與音效列表（'+tracks.length+'首／'+sounds.length+'個，可搜尋）'),twoCol);
  const diagnostics=el('details','audio-diagnostics');diagnostics.id='audio-advanced-details';
  const sum=el('summary','',publicScenario?'混音效果試聽':'進階音訊測試與診斷');const diagGrid=el('div','audio-diag-grid');const diagKeys=[['requested','請求'],['played','實際播放'],['merged','重複合併'],['dropped','限流／丟棄'],['failed','失敗'],['activeVoices','作用音槽'],['peakVoices','音槽峰值'],['ducks','重要音效壓低次數'],['cacheBytes','解碼快取']];
  let diagNodes={};for(const [key,name] of diagKeys){const cell=el('div','audio-diag-cell');cell.append(el('span','',name));const val=el('strong','','—');val.id='audio-metric-'+key;diagNodes[key]=val;cell.append(val);diagGrid.append(cell);}
  const errorText=el('p','field-note','故障資訊：尚無。');errorText.id='audio-error-info';diagnostics.append(sum,poolBar,sfxSettings,sfxActions,mixNote);if(!publicScenario)diagnostics.append(sectionHeading('即時音訊診斷與資源'),diagGrid,errorText);
  // The automated browser audio audit is an engineering test module, not
  // a public listener control. Its standalone implementation remains under
  // src/audio/browser-audit.mjs for isolated automated verification.

  container.append(control,libraryDetails,diagnostics);
  const activeStatus=()=>engine.getStatus?.()||{};
  function setMessage(s,error=false){message=s;status.textContent=s;status.classList.toggle('error',error);}
  function clearStress(){for(const timer of stressTimer)clearTimeout(timer);stressTimer=[];stressRunning=false;density.disabled=false;densityStop.disabled=true;}
  densityStop.disabled=true;
  function onPress(fn){
    // Calling unlock synchronously from the browser's gesture is essential for Safari and mobile autoplay.
    return event=>{
      if(disposed)return;

      let unlocked;try{unlocked=engine.unlock();}catch(error){setMessage('音訊解鎖失敗：'+error.message,true);return;}
      Promise.resolve(unlocked).then(async ok=>{
        if(disposed)return;if(ok===false){setMessage('音訊未解鎖，請再點一次或檢查瀏覽器播放權限。',true);return;}
        await fn(event);
      }).catch(error=>{if(!disposed)setMessage('音訊操作未完成：'+error.message,true);});
    };
  }
  function chooseTrack(id){selectedTrack=id;const chosen=trackById.get(id);if(trackGroups[chosen?.category])trackGroups[chosen.category].select.value=id;for(const card of trackList.querySelectorAll('[data-track-id]')){const yes=card.dataset.trackId===id;card.classList.toggle('selected',yes);card.querySelector('.audio-select-track')?.setAttribute('aria-pressed',String(yes));}let t=trackById.get(id);if(t)setMessage('已選擇 '+t.title+'。');}
  function chooseSound(id){selectedSound=id;simpleSound.value=id;for(const card of sfxList.querySelectorAll('[data-sound-id]')){const yes=card.dataset.soundId===id;card.classList.toggle('selected',yes);card.querySelector('.audio-select-sound')?.setAttribute('aria-pressed',String(yes));}let a=soundById.get(id);if(a){if(Number.isInteger(a.priority)&&a.priority>=0&&a.priority<=3)pri.value=String(a.priority);setMessage('已選擇 '+(a.name||id)+'。');}}
  async function playTrack(id){
    const serial=++previewSerial;let ok=await engine.playTrack(id,{loop:loop.i.checked});
    if(disposed||serial!==previewSerial)return;
    if(ok!==false)setMessage('正在試聽 '+(trackById.get(id)?.title||id)+'。');else if(activeStatus().muted)setMessage('全域靜音中；解除靜音後才會播放。');else setMessage('無法播放音樂 '+id+'；請檢查資源或音訊解鎖。',true);
  }
  async function playEffect(id,priority=Number(pri.value)){
    let ok=await engine.playEffect(id,{priority,side:side.value,tier:Number(tier.value)});
    if(ok!==false)setMessage('正在試聽 '+(soundById.get(id)?.name||id)+'。');
    else setMessage('音效未播放，請稍後重試。');
  }
  function renderTracks(){
    trackList.replaceChildren();const q=musicSearch.value.trim().toLowerCase();
    for(const cat of Object.keys(categoryNames)){
      const group=tracks.filter(t=>t.category===cat&&[t.id,t.title,t.author,t.style,trackNumber.get(t.id)].join(' ').toLowerCase().includes(q));if(!group.length)continue;
      trackList.append(el('h3','audio-list-group',categoryNames[cat]||cat));
      for(const t of group){const card=el('article','audio-item '+(t.id===selectedTrack?'selected':''));card.dataset.trackId=t.id;
        const copy=el('div','audio-item-copy');copy.append(el('strong','',numbered(t)),el('small','',[t.author,t.style,Number.isFinite(t.durationSeconds)?time(t.durationSeconds):''].filter(Boolean).join(' · ')));
        const pick=el('button','audio-select-track','選擇');pick.type='button';pick.setAttribute('aria-label','選擇 '+t.title);pick.setAttribute('aria-pressed',String(t.id===selectedTrack));pick.onclick=()=>chooseTrack(t.id);
        const btn=el('button','small-button','▶');btn.type='button';btn.setAttribute('aria-label','試聽 '+t.title);btn.onclick=onPress(async()=>{chooseTrack(t.id);await playTrack(t.id);});card.append(copy,pick,btn);trackList.append(card);}
    }
    if(!trackList.children.length)trackList.append(el('p','field-note','沒有符合搜尋的曲目。'));
  }
  function renderSounds(){
    sfxList.replaceChildren();const q=sfxSearch.value.trim().toLowerCase(),f=groupSelect.value;
    const displayed=sounds.filter(x=>(!f||x.family===f)&&[x.id,x.name,x.family,familyMap.get(x.family)?.name,familyMap.get(x.family)?.label,x.variant,...(Array.isArray(x.requirementLabels)?x.requirementLabels:[])].join(' ').toLowerCase().includes(q));
    const grouped=new Map();for(const x of displayed){let k=x.family||x.id;if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(x);}
    for(const [fid,group] of grouped){
      const cat=familyLabel(fid);
      sfxList.append(el('h3','audio-list-group',fid+' · '+cat));
      for(const snd of group){const card=el('article','audio-item '+(snd.id===selectedSound?'selected':''));card.dataset.soundId=snd.id;
        const copy=el('div','audio-item-copy');copy.append(el('strong','',snd.name||snd.id),el('small','',[snd.id,snd.variant?'變體 '+snd.variant.toUpperCase():'',Number.isFinite(snd.duration)?snd.duration.toFixed(2)+'s':Number.isFinite(snd.durationSeconds)?snd.durationSeconds.toFixed(2)+'s':'',Number.isFinite(snd.priority)?'P'+snd.priority:''].filter(Boolean).join(' · ')));
        const pick=el('button','audio-select-sound','選擇');pick.type='button';pick.setAttribute('aria-label','選擇 '+(snd.name||snd.id));pick.setAttribute('aria-pressed',String(snd.id===selectedSound));pick.onclick=()=>chooseSound(snd.id);
        const btn=el('button','small-button','▶');btn.type='button';btn.setAttribute('aria-label','試聽 '+(snd.name||snd.id));btn.onclick=onPress(async()=>{chooseSound(snd.id);await playEffect(snd.id);});card.append(copy,pick,btn);sfxList.append(card);}
    }
    if(!displayed.length)sfxList.append(el('p','field-note','沒有符合搜尋的音效。'));
  }
  function update(state=activeStatus()){
    if(disposed)return;
    const tr=trackById.get(state.trackId);nowTitle.textContent=tr?.title||'尚未播放音樂';
    nowMeta.textContent=tr?[categoryNames[tr.category]||tr.category,tr.author,state.paused?'暫停':state.playing?'播放中':'停止',state.metrics?.ducking?'重要音效壓低音樂':''].filter(Boolean).join(' · '):'選擇曲目或使用曲池抽選。';
    seek.disabled=!state.trackId||!Number.isFinite(state.duration)||state.duration<=0;
    if(!dragging){seek.max=String(Math.max(1,state.duration||1));seek.value=String(Math.min(state.position||0,Number(seek.max)));}
    current.textContent=time(dragging?seek.value:state.position);total.textContent=time(state.duration);
    pause.disabled=!state.playing||Boolean(state.paused);resume.disabled=!state.trackId||!state.paused;stop.disabled=false; // Also cancels a still-decoding audition; do not strand pending playback.
    const metrics=state.metrics||{};
    for(const [key] of diagKeys){const val=key==='activeVoices'?state.activeVoices:metrics[key];diagNodes[key].textContent=key==='cacheBytes'&&Number.isFinite(val)?(val/1048576).toFixed(2)+' MiB':fmt(val);}
    if(state.lastError)errorText.textContent='最近錯誤：'+String(state.lastError);
    else if(Number(metrics.failed)>0)errorText.textContent='有音訊失敗，請查看瀏覽器資源與解鎖狀態；正式戰鬥不會被音訊阻擋。';
    else errorText.textContent='故障資訊：目前未回報錯誤。';
    if(!message&&state.unlocked)status.textContent='音訊已解鎖，可開始試聽。';
  }
  musicSearch.oninput=renderTracks;sfxSearch.oninput=renderSounds;groupSelect.onchange=renderSounds;
  function playSimpleTrack(group){return onPress(async()=>{previewSerial++;clearStress();chooseTrack(group.select.value);await playTrack(selectedTrack);});}
  for(const g of Object.values(trackGroups)){g.play.onclick=playSimpleTrack(g);g.select.onchange=()=>chooseTrack(g.select.value);}
  const previewCue=async (id,auditionGain)=>{const serial=++previewSerial;clearStress();engine.stop();if(sounds.some(x=>x.id===id))chooseSound(id);const sound=soundById.get(id);const ok=await engine.playEffect(id,{priority:sound?.priority??2,side:'player',tier:1,...(Number.isFinite(auditionGain)?{audition:true,auditionGain}:{})});if(serial!==previewSerial||disposed)return;setMessage(ok?'正在單獨試聽 '+(sound?.name||id)+'。':activeStatus().muted?'全域靜音中；請先解除靜音。':'音效未播放，請檢查音效音量及資源。',!ok&&!activeStatus().muted);};
  simpleSound.onchange=()=>chooseSound(simpleSound.value);
  simpleSoundPlay.onclick=onPress(()=>previewCue(simpleSound.value));
  previewWin.onclick=onPress(()=>previewCue('G04'));previewLoss.onclick=onPress(()=>previewCue('G05'));
  playSelected.onclick=onPress(()=>playTrack(selectedTrack));pause.onclick=()=>{engine.pause();setMessage('音樂與音效已暫停。');update();};
  resume.onclick=onPress(async()=>{await engine.resume();setMessage('音訊繼續。');});
  stop.onclick=()=>{previewSerial++;clearStress();engine.stop();setMessage('已停止音樂及音效。');update();};
  function scrub(){dragging=false;if(!seek.disabled){try{engine.seek(Number(seek.value));}catch(error){setMessage('跳轉失敗：'+error.message,true);}update();}}
  seek.oninput=()=>{dragging=true;current.textContent=time(seek.value);};seek.onchange=scrub;seek.onpointercancel=()=>{dragging=false;update();};
  let appliedPrefs=null;
  function applyPresentationPrefs(p){
    musicVol.value=String(p.music);sfxVol.value=String(p.sfx);musicPct.textContent=p.music+'%';sfxPct.textContent=p.sfx+'%';mute.i.checked=p.muted;
    if(appliedPrefs?.music!==p.music)engine.setMusicVolume(p.music/100);
    if(appliedPrefs?.sfx!==p.sfx)engine.setSfxVolume(p.sfx/100);
    if(appliedPrefs?.muted!==p.muted)engine.setMuted(p.muted);
    appliedPrefs=p;
  }
  musicVol.oninput=()=>applyPresentationPrefs(prefs.set({music:Number(musicVol.value)}));
  sfxVol.oninput=()=>applyPresentationPrefs(prefs.set({sfx:Number(sfxVol.value)}));
  mute.i.onchange=()=>{applyPresentationPrefs(prefs.set({muted:mute.i.checked}));setMessage(mute.i.checked?'全域靜音。':'已解除靜音。');};
  restore.onclick=()=>{applyPresentationPrefs(prefs.reset());setMessage('已恢復音量與震動預設。');};
  speed.onchange=()=>{engine.setSpeed(Number(speed.value));setMessage('測試速度 '+speed.value+'×，音樂速度不受影響。');};
  loop.i.onchange=()=>setMessage(loop.i.checked?'下一次播放使用循環。':'下一次手動試聽僅播放一次（正式戰鬥與競賽循環）。');
  async function begin(category){selectedPool=category;const ok=await engine.beginBattle(category);const nowId=activeStatus().trackId;if(nowId)chooseTrack(nowId);setMessage(ok===false?'曲池選曲未能播放。':categoryNames[category]+'曲池已重新抽選；可重複抽到同一首。');}
  normal.onclick=onPress(()=>begin('general'));boss.onclick=onPress(()=>begin('boss'));retry.onclick=onPress(()=>begin(selectedPool));
  finishWin.onclick=onPress(async()=>{clearStress();await engine.finishBattle('win');setMessage('勝利音訊：淡出音樂及播放結算提示；不影響任何正式遊戲結果。');});
  finishLoss.onclick=onPress(async()=>{clearStress();await engine.finishBattle('loss');setMessage('失敗音訊：淡出音樂及播放結算提示；不影響任何正式遊戲結果。');});
  one.onclick=onPress(()=>playEffect(selectedSound));
  async function ensureMusic(){const state=activeStatus();if(!state.trackId||!state.playing)await engine.playTrack(selectedTrack,{loop:true});}
  mix.onclick=onPress(async()=>{await ensureMusic();await playEffect(selectedSound);});
  duck.onclick=onPress(async()=>{await ensureMusic();await engine.playEffect('G03',{priority:0,side:'player',tier:1});setMessage('已播放魔王登場提示，請聆聽音樂音量的變化。');});
  density.onclick=onPress(async()=>{
    clearStress();await ensureMusic();if(disposed)return;stressRunning=true;density.disabled=true;densityStop.disabled=false;
    const batch=sounds.slice(0,Math.min(12,sounds.length));const count=48,interval=32;
    for(let i=0;i<count;i++)stressTimer.push(setTimeout(()=>{if(disposed||!stressRunning)return;const pair=Math.floor(i/2),snd=batch[pair%batch.length];const priority=i%9===0?0:2,actorSide=pair%2?'enemy':'player';Promise.resolve(engine.playEffect(snd.id,{priority,side:actorSide,tier:1+pair%4,mergeKey:'workbench:'+snd.family+':'+actorSide})).catch(e=>{if(!disposed)setMessage('部分音效未播放：'+e.message,true);});if(i===count-1){stressRunning=false;density.disabled=false;densityStop.disabled=true;setMessage('密集混播已結束。');}},i*interval));
    setMessage('正在試聽密集音效。');
  });
  densityStop.onclick=()=>{clearStress();setMessage('已停止混播。');};
  applyPresentationPrefs(prefs.get());simpleSound.value=selectedSound;renderTracks();renderSounds();
  try{unsubscribe=engine.subscribe?.(update);}catch(e){/* interval keeps status usable */}
  const interval=setInterval(()=>update(),150);update();
  const api={
    getStatus:activeStatus,
    getTracks:()=>tracks.map(t=>({id:t.id,title:t.title,category:t.category})),
    getSounds:()=>sounds.map(s=>({id:s.id,name:s.name,family:s.family,variant:s.variant,priority:s.priority})),
    async dispose(){if(disposed)return;disposed=true;clearStress();clearInterval(interval);if(typeof unsubscribe==='function')unsubscribe();try{await engine.dispose();}catch(e){console.warn('audio workshop dispose:',e.message);}if(window.WandaoAudioWorkshop===api)delete window.WandaoAudioWorkshop;}
  };
  window.WandaoAudioWorkshop=api;
  return api;
}
