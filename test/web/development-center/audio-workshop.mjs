// 4C audio workbench: uses the single production audio engine, never a separate player.
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';

const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!=null)node.textContent=String(txt);return node;};
const addOption=(select,value,label)=>{const o=el('option','',label);o.value=value;select.append(o);return o;};
const time=(v)=>{const n=Math.max(0,Number(v)||0);return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');};
const fmt=n=>Number.isFinite(Number(n))?String(Math.round(Number(n))):'—';
const categoryNames={general:'一般戰鬥',boss:'魔王戰鬥'};
const priorityNames=['0｜最高、關鍵','1｜重要','2｜一般','3｜裝飾'];
const getList=(x,key)=>Array.isArray(x?.[key])?x[key]:Object.values(x?.[key]||{});
function makeButton(id,label,primary=false){const z=el('button',primary?'primary-button':'secondary-button',label);z.type='button';z.id=id;return z;}
function labelControl(label,control,id){let l=el('label','audio-field');if(id)l.htmlFor=id;l.append(el('span','',label),control);return l;}
function sectionHeading(title,note=''){const div=el('div','audio-section-heading');div.append(el('h2','',title));if(note)div.append(el('small','',note));return div;}
function makeSelect(id,options){const x=el('select');x.id=id;options.forEach(([v,n])=>addOption(x,v,n));return x;}
function makeCheck(id,caption,value){const i=el('input');i.type='checkbox';i.id=id;i.checked=value;const l=el('label','audio-check');l.append(i,el('span','',caption));return {i,l};}
function normalizeFamily(a){return typeof a==='string'?a:(a?.id||a?.family||a?.code||'');}

export async function createAudioWorkshop({container,repoBase,assetBase,stage='4C'}={}){
  if(!container||!repoBase)throw new TypeError('audio workshop requires container and repoBase');
  const sourceURL=path=>new URL(path,repoBase).href;
  const initialMsg=el('p','audio-status','正在讀取正式音樂與音效索引…');container.replaceChildren(initialMsg);
  const [mres,sres]=await Promise.all([fetch(sourceURL('assets/music/music-index.json')),fetch(sourceURL('assets/sound-effects/sound-index.json'))]);
  if(!mres.ok||!sres.ok)throw new Error('正式音訊索引載入失敗：'+mres.status+'/'+sres.status);
  const [musicIndex,soundIndex]=await Promise.all([mres.json(),sres.json()]);
  const prototype=await fetch(sourceURL('assets/sound-effects/prototype/prototype-index.json')).then(r=>r.ok?r.json():Promise.reject(Error('HTTP '+r.status))).catch(e=>({pairs:[],sounds:[],error:e.message}));
  const candidateSounds=getList(prototype,'sounds'),pairList=getList(prototype,'pairs');
  const comparisonIndex={...soundIndex,sounds:[...getList(soundIndex,'sounds'),...candidateSounds]};
  const tracks=getList(musicIndex,'tracks'),sounds=getList(soundIndex,'sounds');
  const families=getList(soundIndex,'families');
  const familyMap=new Map(families.map(f=>[normalizeFamily(f),f]));
  const familyLabel=id=>familyMap.get(id)?.name||familyMap.get(id)?.label||sounds.filter(s=>(s.family||s.id)===id).map(s=>s.name||s.id).join('／')||id;
  const trackById=new Map(tracks.map(t=>[t.id,t])), soundById=new Map([...sounds,...candidateSounds].map(s=>[s.id,s]));
  if(!tracks.length||!sounds.length)throw new Error('正式音訊索引未提供可試聽曲目或音效');
  // assetBase points only to the formal source build; engine alone owns sound playback and caching.
  const engine=await createAudioEngine({musicIndex,soundIndex:comparisonIndex,assetBase:assetBase||repoBase.href});
  let disposed=false,selectedTrack=tracks[0].id,selectedSound=sounds[0].id,selectedPool='general',dragging=false,message='',stressTimer=[],unsubscribe=null;
  let stressRunning=false,previewSerial=0;
  container.replaceChildren();
  const summary=el('div','audio-summary');
  summary.append(el('span','id-badge',tracks.length+' 首正式BGM'),el('span','id-badge',sounds.length+' 個正式音效'),el('span','id-badge',new Set(sounds.map(s=>s.family||s.id)).size+' 個音效類別'),el('span','audio-meta','共用引擎 · 音訊不影響權威結算'));
  container.append(summary);
  const control=el('section','audio-control-panel');control.id='audio-controls';
  const controlHeading=sectionHeading('音訊試聽','選曲、播放、音量及停止');
  const titleGroup=el('div','audio-now-playing');const nowTitle=el('strong','','尚未播放');nowTitle.id='audio-now-title';const nowMeta=el('span','','先選擇曲目或使用曲池抽選。');nowMeta.id='audio-now-meta';titleGroup.append(nowTitle,nowMeta);
  const timeline=el('div','audio-timeline');const current=el('span','','0:00');current.id='audio-current';const seek=el('input');seek.type='range';seek.id='audio-seek';seek.min='0';seek.max='1';seek.step='.1';seek.value='0';seek.disabled=true;seek.setAttribute('aria-label','音樂播放進度');const total=el('span','','0:00');total.id='audio-duration';timeline.append(current,seek,total);
  const transport=el('div','audio-transport');
  const playSelected=makeButton('audio-play-selected','▶ 播放選中曲目',true), pause=makeButton('audio-pause','Ⅱ 暫停'), resume=makeButton('audio-resume','▷ 繼續'), stop=makeButton('audio-stop','■ 停止');
  const loop=makeCheck('audio-loop','循環播放（下一次選曲）',true);
  transport.append(pause,resume,stop,loop.l);
  const mixer=el('div','audio-mixer');
  const musicVol=el('input');musicVol.type='range';musicVol.id='audio-music-volume';musicVol.min='0';musicVol.max='100';musicVol.value='55';musicVol.step='1';
  const sfxVol=el('input');sfxVol.type='range';sfxVol.id='audio-sfx-volume';sfxVol.min='0';sfxVol.max='100';sfxVol.value='55';sfxVol.step='1';
  const musicPct=el('output','','55%'),sfxPct=el('output','','55%');musicPct.htmlFor=musicVol.id;sfxPct.htmlFor=sfxVol.id;
  const musicLabel=labelControl('音樂音量',musicVol,musicVol.id);musicLabel.append(musicPct);
  const sfxLabel=labelControl('音效音量',sfxVol,sfxVol.id);sfxLabel.append(sfxPct);
  const mute=makeCheck('audio-global-mute','全域靜音',false);mute.l.classList.add('mute-control');
  const speed=makeSelect('audio-speed',[['1','1×'],['2','2×'],['3','3×'],['4','4×（試聽）']]);
  mixer.append(musicLabel,sfxLabel,mute.l);
  const poolBar=el('div','audio-pool-controls');const normal=makeButton('audio-random-general','一般曲池・隨機'), boss=makeButton('audio-random-boss','魔王曲池・隨機'),retry=makeButton('audio-retry','重新抽選（重試）'),finishWin=makeButton('audio-finish-win','結算勝利提示'),finishLoss=makeButton('audio-finish-loss','結算失敗提示');
  poolBar.append(normal,boss,retry,finishWin,finishLoss);
  const status=el('p','audio-status','選擇任一音樂或音效並按播放。');status.id='audio-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const simpleChoices=el('div','audio-simple-choices');
  const groupControls=(category,title)=>{
    const group=tracks.filter(t=>t.category===category);
    const select=makeSelect('audio-'+category+'-select',group.map(t=>[t.id,t.title]));
    const play=makeButton('audio-'+category+'-play','▶ 播放',true);
    const box=el('div','audio-simple-choice');box.append(labelControl(title,select,select.id),play);
    return {select,play,box};
  };
  const simpleGeneral=groupControls('general','一般戰鬥音樂');
  const simpleBoss=groupControls('boss','魔王戰鬥音樂');
  const simpleSound=makeSelect('audio-sound-select',sounds.map(s=>[s.id,(s.name||s.id)+' · '+s.id]));
  const simpleSoundPlay=makeButton('audio-sound-play','▶ 播放',true);
  const simpleSfxBox=el('div','audio-simple-choice');simpleSfxBox.append(labelControl('共用音效',simpleSound,simpleSound.id),simpleSoundPlay);
  simpleChoices.append(simpleGeneral.box,simpleBoss.box,simpleSfxBox);
  const terminal=el('div','audio-terminal-preview');
  const terminalLabel=el('div','audio-terminal-label');terminalLabel.append(el('strong','','既有勝敗結算音效'),el('span','','單獨試聽，不混入戰鬥音樂；原型候選見下方。'));
  const previewWin=makeButton('audio-preview-win','▶ 勝利 G04');
  const previewLoss=makeButton('audio-preview-loss','▶ 失敗 G05');
  const terminalActions=el('div','audio-terminal-actions');terminalActions.append(previewWin,previewLoss);terminal.append(terminalLabel,terminalActions);
  const comparison=el('section','prototype-audio-comparison');comparison.id='prototype-audio-comparison';
  comparison.append(sectionHeading('新版與舊版音效比較',candidateSounds.length+' 個原型候選 · 未正式採用'));
  const pairActions=[];const expandedPairs=el('details','prototype-audio-all');expandedPairs.append(el('summary','','其餘音效逐組比較（展開全部）'));
  const sortedPairs=[...pairList].sort((a,b)=>Number(['G04','G05'].includes(b.old?.id))-Number(['G04','G05'].includes(a.old?.id)));
  for(const pair of sortedPairs){
    const name=pair.name||pair.candidate?.name||pair.old?.id||pair.id;
    const group=el('div','prototype-audio-pair');const label=el('div','prototype-audio-pair-label');label.append(el('strong','',name),el('small','',pair.candidate?.license||pair.reason||'原型候選'));
    const old=makeButton('compare-old-'+pair.id,'▶ 舊版'),next=makeButton('compare-new-'+pair.id,'▶ 新版候選',true);
    old.disabled=!soundById.has(pair.old?.id);next.disabled=!soundById.has(pair.candidate?.id);
    const choices=el('div','prototype-audio-actions');choices.append(old,next);group.append(label,choices);if(['G04','G05'].includes(pair.old?.id))comparison.append(group);else expandedPairs.append(group);
    pairActions.push({pair,old,next});
  }
  const otherPairs=sortedPairs.filter(pair=>!['G04','G05'].includes(pair.old?.id)&&soundById.has(pair.old?.id)&&soundById.has(pair.candidate?.id));
  const quickPair=makeSelect('prototype-audio-pair-select',otherPairs.map(p=>[p.id,p.name||p.candidate?.name||p.id]));
  const quickOld=makeButton('prototype-audio-old','▶ 舊版'),quickNew=makeButton('prototype-audio-new','▶ 新版候選',true);
  if(otherPairs.length){const a=el('div','prototype-audio-quick');a.append(labelControl('其他戰鬥音效',quickPair,quickPair.id),quickOld,quickNew);comparison.append(a,expandedPairs);}
  if(!pairList.length)comparison.append(el('p','field-note',prototype.error?'原型音效索引未取得，仍可試聽正式既有音效。':'本次尚無可試聽候選。'));
  comparison.append(el('p','field-note','同一音量設定，配對比較以索引所附等響度增益校正；每次只播放一個音效，原型試作未正式採用。'));
  control.append(controlHeading,comparison,simpleChoices,titleGroup,timeline,transport,mixer,status,terminal);
  const twoCol=el('div','audio-workshop-grid');
  const musicPanel=el('section','audio-list-panel');musicPanel.id='audio-music-panel';
  musicPanel.append(sectionHeading('正式戰鬥BGM','5首一般＋5首魔王'));
  const musicSearch=el('input');musicSearch.type='search';musicSearch.placeholder='搜尋曲名、作者、風格…';musicSearch.id='audio-music-search';musicSearch.setAttribute('aria-label','搜尋正式音樂');
  musicPanel.append(musicSearch);const trackList=el('div','audio-track-list');trackList.id='audio-track-list';musicPanel.append(trackList);
  const sfxPanel=el('section','audio-list-panel');sfxPanel.id='audio-sfx-panel';sfxPanel.append(sectionHeading('共用戰鬥音效','逐一試聽與篩選'));
  const sfxFilter=el('div','audio-filter-row');const sfxSearch=el('input');sfxSearch.type='search';sfxSearch.placeholder='搜尋音效、族、編號…';sfxSearch.id='audio-sfx-search';sfxSearch.setAttribute('aria-label','搜尋正式音效');
  const groupSelect=makeSelect('audio-family-filter',[['','所有音效類別'],...[...new Set(sounds.map(s=>s.family||s.id))].map(id=>[id,id+' '+familyLabel(id)])]);groupSelect.setAttribute('aria-label','音效類別');
  sfxFilter.append(sfxSearch,groupSelect);sfxPanel.append(sfxFilter);
  const sfxSettings=el('div','audio-sfx-settings');const pri=makeSelect('audio-priority',priorityNames.map((n,i)=>[String(i),n]));pri.value='2';
  const side=makeSelect('audio-side',[['player','玩家'],['enemy','敵方']]);const tier=makeSelect('audio-tier',[['1','I'],['2','II'],['3','III'],['4','IV']]);sfxSettings.append(labelControl('試聽優先權',pri,pri.id),labelControl('來源陣營',side,side.id),labelControl('階級',tier,tier.id),labelControl('戰鬥測試速度（BGM不變）',speed,speed.id));
  const sfxActions=el('div','audio-mix-actions');const one=makeButton('audio-sfx-selected','▶ 播放選中音效',true),mix=makeButton('audio-mix','音樂＋選中音效'),duck=makeButton('audio-duck-test','重要音效壓低BGM'),density=makeButton('audio-density-test','高密度混播'),densityStop=makeButton('audio-density-stop','停止排程');sfxActions.append(playSelected,one,mix,duck,density,densityStop);
  const mixNote=el('p','field-note','混播與高密度為音訊隔離測試。重要音效優先級0–1由正式共用引擎短暫壓低音樂；沒有另一套音訊混音器。');
  const sfxList=el('div','audio-sfx-list');sfxList.id='audio-sfx-list';sfxPanel.append(sfxList);
  twoCol.append(musicPanel,sfxPanel);
  const libraryDetails=el('details','audio-diagnostics audio-library-details');libraryDetails.id='audio-library-details';
  libraryDetails.append(el('summary','','完整曲目與音效列表（10首／42個，可搜尋）'),twoCol);
  const diagnostics=el('details','audio-diagnostics');diagnostics.id='audio-advanced-details';
  const sum=el('summary','','進階音訊測試與診斷');const diagGrid=el('div','audio-diag-grid');const diagKeys=[['requested','請求'],['played','實際播放'],['merged','重複合併'],['dropped','限流／丟棄'],['failed','失敗'],['activeVoices','作用音槽'],['peakVoices','音槽峰值'],['ducks','重要音效壓低次數'],['cacheBytes','解碼快取']];
  let diagNodes={};for(const [key,name] of diagKeys){const cell=el('div','audio-diag-cell');cell.append(el('span','',name));const val=el('strong','','—');val.id='audio-metric-'+key;diagNodes[key]=val;cell.append(val);diagGrid.append(cell);}
  const errorText=el('p','field-note','故障資訊：尚無。');errorText.id='audio-error-info';diagnostics.append(sum,el('p','field-note','以下只供進階混音、曲池及音效密度驗證，均使用同一正式引擎。'),poolBar,sfxSettings,sfxActions,mixNote,sectionHeading('即時音訊診斷與資源'),diagGrid,errorText);
  diagnostics.append(el('p','field-note','上述數據為目前裝置的共用音訊執行情況；不冒充真機相容性、主觀聽感或正式戰鬥結果驗收。'));
  const auditBar=el('div','audio-audit-bar');
  const auditButton=makeButton('audio-browser-audit','自動音訊驗收',true);
  auditButton.disabled=true;
  const auditNote=el('span','field-note','載入瀏覽器驗收工具…');
  const auditResult=el('pre','audio-audit-result','');auditResult.id='audio-browser-audit-result';auditResult.hidden=true;
  auditBar.append(auditButton,auditNote);diagnostics.append(auditBar,auditResult);
  // Preload the small audit module (not audio assets). Call it synchronously within
  // the click gesture so its AudioContext can be unlocked on autoplay-restricted browsers.
  let auditRunner=null,auditRunning=false;
  import('../../src/audio/browser-audit.mjs').then(mod=>{
    if(disposed)return;auditRunner=mod.runAudioBrowserAudit;
    if(typeof auditRunner!=='function')throw Error('缺少瀏覽器驗收入口');
    auditButton.disabled=false;auditNote.textContent='在此瀏覽器實際解碼與檢查共用音訊；不等同實體手機/Safari驗收。';
  }).catch(e=>{auditNote.textContent='自動驗收模組尚無法載入：'+e.message;});
  auditButton.onclick=()=>{
    if(disposed||auditRunning||!auditRunner)return;
    clearStress();engine.stop();auditRunning=true;auditButton.disabled=true;
    auditResult.hidden=false;auditResult.textContent='正在解碼正式資源並執行音訊契約驗證…';
    auditNote.textContent='驗收中，請勿同時啟動其他音訊試聽。';
    let started;
    try{started=auditRunner({musicIndex,soundIndex,assetBase:assetBase||repoBase.href,assetURL:path=>new URL(path,(assetBase||repoBase.href).endsWith('/')?(assetBase||repoBase.href):(assetBase||repoBase.href)+'/').href});}
    catch(error){started=Promise.reject(error);}
    Promise.resolve(started).then(result=>{
      if(disposed)return;const text=JSON.stringify(result,null,2);auditResult.textContent=text;
      auditNote.textContent='已取得本次瀏覽器實測結果。各項限制與失敗均依實際資料呈現。';
    }).catch(error=>{
      if(disposed)return;auditResult.textContent='未完成驗收：'+error.message;
      auditNote.textContent='此次自動音訊驗收未完成，不代表已通過。';
    }).finally(()=>{auditRunning=false;if(!disposed)auditButton.disabled=false;});
  };

  container.append(control,libraryDetails,diagnostics);
  const activeStatus=()=>engine.getStatus?.()||{};
  function setMessage(s,error=false){message=s;status.textContent=s;status.classList.toggle('error',error);}
  function clearStress(){for(const timer of stressTimer)clearTimeout(timer);stressTimer=[];stressRunning=false;density.disabled=false;densityStop.disabled=true;}
  densityStop.disabled=true;
  function onPress(fn){
    // Calling unlock synchronously from the browser's gesture is essential for Safari and mobile autoplay.
    return event=>{
      if(disposed)return;
      if(auditRunning){setMessage('自動音訊驗收進行中，請待本次完成。');return;}
      let unlocked;try{unlocked=engine.unlock();}catch(error){setMessage('音訊解鎖失敗：'+error.message,true);return;}
      Promise.resolve(unlocked).then(async ok=>{
        if(disposed)return;if(ok===false){setMessage('音訊未解鎖，請再點一次或檢查瀏覽器播放權限。',true);return;}
        await fn(event);
      }).catch(error=>{if(!disposed)setMessage('音訊操作未完成：'+error.message,true);});
    };
  }
  function chooseTrack(id){selectedTrack=id;const chosen=trackById.get(id);if(chosen?.category==='general')simpleGeneral.select.value=id;if(chosen?.category==='boss')simpleBoss.select.value=id;for(const card of trackList.querySelectorAll('[data-track-id]')){const yes=card.dataset.trackId===id;card.classList.toggle('selected',yes);card.querySelector('.audio-select-track')?.setAttribute('aria-pressed',String(yes));}let t=trackById.get(id);if(t)setMessage('已選擇 '+t.title+'。');}
  function chooseSound(id){selectedSound=id;simpleSound.value=id;for(const card of sfxList.querySelectorAll('[data-sound-id]')){const yes=card.dataset.soundId===id;card.classList.toggle('selected',yes);card.querySelector('.audio-select-sound')?.setAttribute('aria-pressed',String(yes));}let a=soundById.get(id);if(a){if(Number.isInteger(a.priority)&&a.priority>=0&&a.priority<=3)pri.value=String(a.priority);setMessage('已選擇 '+(a.name||id)+'。');}}
  async function playTrack(id){
    let ok=await engine.playTrack(id,{loop:loop.i.checked});
    if(ok!==false)setMessage('正在試聽 '+(trackById.get(id)?.title||id)+'。');else if(activeStatus().muted)setMessage('全域靜音中；解除靜音後才會播放。');else setMessage('無法播放音樂 '+id+'；請檢查資源或音訊解鎖。',true);
  }
  async function playEffect(id,priority=Number(pri.value)){
    let ok=await engine.playEffect(id,{priority,side:side.value,tier:Number(tier.value)});
    if(ok!==false)setMessage('已請求音效 '+(soundById.get(id)?.name||id)+'（優先級'+priority+'）。');
    else setMessage('音效未播放（可能由重複合併、優先級或音槽限制處理）；請看下方診斷。');
  }
  function renderTracks(){
    trackList.replaceChildren();const q=musicSearch.value.trim().toLowerCase();
    for(const cat of ['general','boss']){
      const group=tracks.filter(t=>t.category===cat&&[t.id,t.title,t.author,t.style].join(' ').toLowerCase().includes(q));if(!group.length)continue;
      trackList.append(el('h3','audio-list-group',categoryNames[cat]||cat));
      for(const t of group){const card=el('article','audio-item '+(t.id===selectedTrack?'selected':''));card.dataset.trackId=t.id;
        const copy=el('div','audio-item-copy');copy.append(el('strong','',t.title),el('small','',[t.author,t.style,Number.isFinite(t.durationSeconds)?time(t.durationSeconds):''].filter(Boolean).join(' · ')));
        const pick=el('button','audio-select-track','選擇');pick.type='button';pick.setAttribute('aria-label','選擇 '+t.title);pick.setAttribute('aria-pressed',String(t.id===selectedTrack));pick.onclick=()=>chooseTrack(t.id);
        const btn=el('button','small-button','▶');btn.type='button';btn.setAttribute('aria-label','試聽 '+t.title);btn.onclick=onPress(async()=>{chooseTrack(t.id);await playTrack(t.id);});card.append(copy,pick,btn);trackList.append(card);}
    }
    if(!trackList.children.length)trackList.append(el('p','field-note','沒有符合搜尋的曲目。'));
  }
  function renderSounds(){
    sfxList.replaceChildren();const q=sfxSearch.value.trim().toLowerCase(),f=groupSelect.value;
    const displayed=sounds.filter(x=>(!f||x.family===f)&&[x.id,x.name,x.family,familyMap.get(x.family)?.name,familyMap.get(x.family)?.label,x.variant].join(' ').toLowerCase().includes(q));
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
  simpleGeneral.play.onclick=playSimpleTrack(simpleGeneral);
  simpleBoss.play.onclick=playSimpleTrack(simpleBoss);
  const previewCue=async (id,auditionGain)=>{const serial=++previewSerial;clearStress();engine.stop();if(sounds.some(x=>x.id===id))chooseSound(id);const sound=soundById.get(id);const ok=await engine.playEffect(id,{priority:sound?.priority??2,side:'player',tier:1,...(Number.isFinite(auditionGain)?{audition:true,auditionGain}:{})});if(serial!==previewSerial||disposed)return;setMessage(ok?'正在單獨試聽 '+(sound?.name||id)+'。':activeStatus().muted?'全域靜音中；請先解除靜音。':'音效未播放，請檢查音效音量及資源。',!ok&&!activeStatus().muted);};
  simpleGeneral.select.onchange=()=>chooseTrack(simpleGeneral.select.value);
  simpleBoss.select.onchange=()=>chooseTrack(simpleBoss.select.value);
  simpleSound.onchange=()=>chooseSound(simpleSound.value);
  simpleSoundPlay.onclick=onPress(()=>previewCue(simpleSound.value));
  for(const {pair,old,next} of pairActions){old.onclick=onPress(()=>previewCue(pair.old.id,pair.old.auditionGain));next.onclick=onPress(()=>previewCue(pair.candidate.id,pair.candidate.auditionGain));}
  const selectedPair=()=>otherPairs.find(p=>p.id===quickPair.value);
  quickOld.onclick=onPress(()=>{const p=selectedPair();return p&&previewCue(p.old.id,p.old.auditionGain)});
  quickNew.onclick=onPress(()=>{const p=selectedPair();return p&&previewCue(p.candidate.id,p.candidate.auditionGain)});
  previewWin.onclick=onPress(()=>previewCue('G04'));previewLoss.onclick=onPress(()=>previewCue('G05'));
  playSelected.onclick=onPress(()=>playTrack(selectedTrack));pause.onclick=()=>{engine.pause();setMessage('音樂與音效已暫停。');update();};
  resume.onclick=onPress(async()=>{await engine.resume();setMessage('音訊繼續。');});
  stop.onclick=()=>{previewSerial++;clearStress();engine.stop();setMessage('已停止音樂及音效。');update();};
  function scrub(){dragging=false;if(!seek.disabled){try{engine.seek(Number(seek.value));}catch(error){setMessage('跳轉失敗：'+error.message,true);}update();}}
  seek.oninput=()=>{dragging=true;current.textContent=time(seek.value);};seek.onchange=scrub;seek.onpointercancel=()=>{dragging=false;update();};
  musicVol.oninput=()=>{musicPct.textContent=musicVol.value+'%';engine.setMusicVolume(Number(musicVol.value)/100);};
  sfxVol.oninput=()=>{sfxPct.textContent=sfxVol.value+'%';engine.setSfxVolume(Number(sfxVol.value)/100);};
  mute.i.onchange=()=>{engine.setMuted(mute.i.checked);setMessage(mute.i.checked?'全域靜音。':'已解除靜音。');};
  speed.onchange=()=>{engine.setSpeed(Number(speed.value));setMessage('測試速度 '+speed.value+'×，音樂速度不受影響。');};
  loop.i.onchange=()=>setMessage(loop.i.checked?'下一次播放使用循環。':'下一次手動試聽僅播放一次（正式戰鬥永遠循環）。');
  async function begin(category){selectedPool=category;const ok=await engine.beginBattle(category);const nowId=activeStatus().trackId;if(nowId)chooseTrack(nowId);setMessage(ok===false?'曲池選曲未能播放。':categoryNames[category]+'曲池已重新抽選；可重複抽到同一首。');}
  normal.onclick=onPress(()=>begin('general'));boss.onclick=onPress(()=>begin('boss'));retry.onclick=onPress(()=>begin(selectedPool));
  finishWin.onclick=onPress(async()=>{clearStress();await engine.finishBattle('win');setMessage('勝利音訊：淡出音樂及播放結算提示；不影響任何正式遊戲結果。');});
  finishLoss.onclick=onPress(async()=>{clearStress();await engine.finishBattle('loss');setMessage('失敗音訊：淡出音樂及播放結算提示；不影響任何正式遊戲結果。');});
  one.onclick=onPress(()=>playEffect(selectedSound));
  async function ensureMusic(){const state=activeStatus();if(!state.trackId||!state.playing)await engine.playTrack(selectedTrack,{loop:true});}
  mix.onclick=onPress(async()=>{await ensureMusic();await playEffect(selectedSound);});
  duck.onclick=onPress(async()=>{await ensureMusic();await playEffect(selectedSound,0);setMessage('已請求最高優先音效；請觀察壓低次數與共用音訊診斷。');});
  density.onclick=onPress(async()=>{
    clearStress();await ensureMusic();if(disposed)return;stressRunning=true;density.disabled=true;densityStop.disabled=false;
    const batch=sounds.slice(0,Math.min(12,sounds.length));const count=48,interval=32;
    for(let i=0;i<count;i++)stressTimer.push(setTimeout(()=>{if(disposed||!stressRunning)return;const pair=Math.floor(i/2),snd=batch[pair%batch.length];const priority=i%9===0?0:2,actorSide=pair%2?'enemy':'player';Promise.resolve(engine.playEffect(snd.id,{priority,side:actorSide,tier:1+pair%4,mergeKey:'workbench:'+snd.family+':'+actorSide})).catch(e=>{if(!disposed)setMessage('壓測音效失敗：'+e.message,true);});if(i===count-1){stressRunning=false;density.disabled=false;densityStop.disabled=true;setMessage('48筆音效請求已送出；請查閱合併／丟棄／作用音槽及壓低次數。');}},i*interval));
    setMessage('高密度音訊測試：48筆音效請求，包含不同優先級及重複音效。');
  });
  densityStop.onclick=()=>{clearStress();setMessage('已停止尚未送出的混播請求。');};
  engine.setMusicVolume(.55);engine.setSfxVolume(.55);engine.setMuted(false);renderTracks();renderSounds();
  try{unsubscribe=engine.subscribe?.(update);}catch(e){/* interval keeps status usable */}
  const interval=setInterval(()=>update(),150);update();
  const api={
    getStatus:activeStatus,
    getTracks:()=>tracks.map(t=>({id:t.id,title:t.title,category:t.category})),
    getSounds:()=>sounds.map(s=>({id:s.id,name:s.name,family:s.family,variant:s.variant,priority:s.priority})),
    dispose(){if(disposed)return;disposed=true;clearStress();clearInterval(interval);if(typeof unsubscribe==='function')unsubscribe();try{Promise.resolve(engine.dispose()).catch(e=>console.warn('audio workshop dispose:',e.message));}catch(e){console.warn('audio workshop dispose:',e.message);}if(window.WandaoAudioWorkshop===api)delete window.WandaoAudioWorkshop;}
  };
  window.WandaoAudioWorkshop=api;
  return api;
}
