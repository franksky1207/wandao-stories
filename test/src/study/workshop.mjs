import {layouts} from './layouts.mjs';
import {AXES,actionCounts,STUDY_TEST_KEY,STUDY_MS,readStudy,persistStudy,beginStudy,settleStudy,playbackAt,freshState} from './session.mjs';
import {CHARACTERS} from '../main-city/characters.mjs';
import {createStudyPresentation,finishedStudyRolls} from './presentation.mjs';
import {createAudioEngine} from '../audio/audio-engine.mjs';
import {presentationPreferences} from '../audio/preferences.mjs';
import {createQuotaMeter,formatQuotaRemaining} from '../immersive/quota.mjs';
import {playerMessage} from '../immersive/player-copy.mjs';
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el};
const choice=(label,options)=>{const w=make('label','study-field'),s=make('select');s.setAttribute('aria-label',label);for(const [v,t] of options){const o=make('option','',t);o.value=v;s.append(o)}w.append(make('span','',label),s);return [w,s]};
const lock=async fn=>globalThis.navigator?.locks?.request?navigator.locks.request(STUDY_TEST_KEY,fn):fn();
// An embedding host may supply the single authoritative player-state port. The original independent
// study route intentionally retains its test namespace and controls.
export async function createStudyWorkshop({container,repoBase,assetBase,isCurrent=()=>true,integration=null}){
 const state=integration?integration.state:()=>readStudy(localStorage);
 const url=p=>new URL(p,assetBase||repoBase).href;
 const abort=new AbortController();
 const shell=make('section','study-shell');container.replaceChildren(shell);
 // The activity's shared immersive frame uses the same authored square
 // composition; only its display arrangement differs from legacy workrooms.
 if(integration?.sharedControls)shell.dataset.studyPresentation='';
 const header=make('header','study-heading');header.append(make('div','study-kicker','萬道學園・研習演出'),make('h1','',integration?'學院研習':'研習系統試玩'),make('p','study-note',integration?'完成所選次數後，可取得對應研習能力。':'40院研習演出試玩，不會修改遊戲進度。'));
 const grid=make('div','study-grid'),visual=make('div','study-visual'),stage=make('canvas','study-stage');stage.width=720;stage.height=720;stage.setAttribute('aria-label','當前研習動畫');
 const caption=make('div','study-caption'),result=make('output','study-result study-progress',integration?.autoPlay?'正在準備研習…':integration?'選擇研習次數，開始研習。':'請選擇研習學院。');result.setAttribute('aria-live','polite');
 const gainsSection=make('section','study-gains'),gainsTitle=make('h3','study-gains-title'),gainsGrid=make('div','study-gains-grid');
 gainsSection.hidden=true;gainsGrid.setAttribute('aria-live','polite');gainsSection.append(gainsTitle,gainsGrid);visual.append(stage,caption,result);
 const panel=make('aside','study-panel'),[academyField,academy]=choice('研習學院',layouts.map(x=>[x.id,x.id+' '+x.academy])),
 [genderField,gender]=choice('人物',[['male','男主角'],['female','女主角']]),
 [countField,count]=choice('研習次數',Array.from({length:10},(_,i)=>[String(i+1),String(i+1)+'次'])),
 [modeField,mode]=choice('隔離結果',[['random','正常隨機（10%大成功）'],['normal','普通成功'],['great','大成功']]);
 const controls=[academy,gender,count,mode],quotaMeter=integration?.sharedControls?createQuotaMeter({kind:'study',label:'研習額度'}):null,quota=quotaMeter?.root??make('p','study-quota'),axes=make('div','study-axes'),start=make('button','primary-button','開始研習'),reset=make('button','secondary-button','重置隔離試玩資料'),loadInfo=make('p','study-note','載入研習素材…');
 quota.classList.add('study-quota');start.type=reset.type='button';
 const back=make(integration?'button':'a','secondary-button',integration?'返回探索':'返回測試中心');if(integration){back.type='button';back.onclick=()=>{if(!beginning&&!playing&&!ending&&!state().pending)integration.exit();};}else back.href='#home';
 const prefs=presentationPreferences(),settings=make('details','study-settings');settings.append(make('summary','','共用音量'));
 let audio;const sliders={};for(const [k,label] of [['music','音樂音量'],['sfx','音效音量']]){
  const w=make('label','study-field'),input=make('input'),out=make('output');input.type='range';input.min=0;input.max=100;input.value=prefs.get()[k];input.setAttribute('aria-label',label);out.textContent=input.value+'%';
  input.oninput=()=>{out.textContent=input.value+'%';prefs.set({[k]:Number(input.value)});applyAudio()};w.append(make('span','',label),input,out);settings.append(w);sliders[k]=input;
 }
 const mute=make('label','study-check'),muted=make('input');muted.type='checkbox';muted.checked=prefs.get().muted;muted.onchange=()=>{prefs.set({muted:muted.checked});applyAudio()};mute.append(muted,make('span','','全域靜音'));settings.append(mute);
 function applyAudio(){const p=prefs.get();audio?.setMusicVolume(p.music/100);audio?.setSfxVolume(p.sfx/100);audio?.setMuted(p.muted)}
 if(integration){
  academy.value=integration.academy;gender.value=integration.gender??'male';mode.value='random';
  // Hide fixture-only author controls, not merely disable them; no test-result selectors in exploration.
  academyField.hidden=genderField.hidden=modeField.hidden=reset.hidden=true;
  panel.append(...(integration.sharedControls?[caption,result]:[]),quota,countField,start,gainsSection,axes,loadInfo,...(integration.sharedControls?[]:[settings]),back);
 }else panel.append(quota,academyField,genderField,countField,modeField,start,gainsSection,axes,loadInfo,settings,reset,back);
 grid.append(visual,panel);shell.append(header,grid);
 const modal=make('dialog','study-recover');modal.append(make('h2','','尚有未完成的研習'),make('p','','先回到原研習場景，完成這次研習，再繼續其他冒險。'));const resume=make('button','primary-button','繼續研習');resume.type='button';modal.append(resume);shell.append(modal);modal.addEventListener('cancel',e=>e.preventDefault());
 let disposed=false,loading=false,beginning=false,playing=false,elapsed=0,last=0,raf=0,token=0,loaded=null,current=layouts[0],announced=-1,ending=false,batch=null,sceneCount=0,projector=null,preview=null;
 const ctx=stage.getContext('2d');if(!ctx)throw Error('無法建立研習畫面');
 const loadedImages=new Map(),pendingImages=new Set();let inflightScene=null;
 function clear(){for(const im of pendingImages)im.removeAttribute('src');pendingImages.clear();for(const im of loadedImages.values()){im.onload=im.onerror=null;im.removeAttribute('src')}loadedImages.clear();loaded=null;}
 async function picture(p,t){
  if(loadedImages.has(p))return loadedImages.get(p);
  const im=new Image();im.decoding='async';pendingImages.add(im);im.src=url(p);
  try{await im.decode()}finally{pendingImages.delete(im)}
  if(disposed||t!==token){im.removeAttribute('src');throw Error('已切換場景');}
  loadedImages.set(p,im);return im;
 }
 function framePath(g,a,i){return 'assets/study/'+g+'/'+a+'/'+String(i).padStart(2,'0')+'.webp'}
 // Project the committed plan prefix plus only fully played 5-second locked
 // rolls. This is a read-only view: it never increments the durable values.
 function clearPreview(){projector=null;preview=null;gainsSection.hidden=true;axes.hidden=false;}
 function showPreview(next){
  const previous=preview;
  preview=next;result.textContent='研習中・第 '+next.academyNumber+'／'+next.academyTotal+' 次';
  axes.hidden=true;gainsSection.hidden=!next.positive.length;
  gainsTitle.textContent=next.planId?'行程累計能力增加':'累計能力增加';
  const key=JSON.stringify(next.positive);
  if(gainsGrid.dataset.values!==key){gainsGrid.dataset.values=key;gainsGrid.replaceChildren(...next.positive.map(({axis,value})=>{const row=make('span','study-gain',axis+' +'+value);if(next.completedBatch>0&&value>(previous?.gains?.[axis]??0))row.classList.add('study-gain-updated');return row;}));}
 }
 function startPreview(locked){
  projector=createStudyPresentation(locked,state().authorityState);
  showPreview(projector.at(0));
 }
 function advancePreview(time){if(projector&&preview&&finishedStudyRolls(time,preview.batchSize)!==preview.completedBatch)showPreview(projector.at(time));}
 function refresh(){
  const s=state(),pending=s.pending;if(quotaMeter)quotaMeter.project(s.authorityState);else {const countdown=formatQuotaRemaining(Math.max(0,(s.nextAt??Date.now())-Date.now()));const next='研習額度 '+s.quota+'／100'+(s.nextAt&&s.quota<100?'・下次恢復 '+countdown:'・已滿');if(quota.textContent!==next)quota.textContent=next;}

  axes.hidden=Boolean(preview);
  const axisKey=JSON.stringify([current.id,s.values]);if(!preview&&axes.dataset.values!==axisKey){axes.dataset.values=axisKey;axes.replaceChildren(...AXES.map(k=>make('span',current.axes.includes(k)?'study-axis selected':'study-axis',k+' '+s.values[k])));}
  const busy=Boolean(pending||playing||loading||ending||beginning);for(const c of controls)c.disabled=busy;
  start.disabled=busy||s.quota<Number(count.value)||!loaded;reset.disabled=busy;back.hidden=Boolean(pending||playing||ending||beginning);if(integration){const active=Boolean(pending||playing||ending||beginning);start.hidden=active;countField.hidden=active;if(!busy&&s.quota<Number(count.value)){loadInfo.hidden=false;loadInfo.dataset.ready='false';loadInfo.textContent='額度不足。請減少研習次數，或等待額度恢復。';}else if(!busy&&loaded){loadInfo.textContent='';loadInfo.dataset.ready='true';}}
  shell.dataset.busy=String(Boolean(pending||playing||ending||beginning));if(!integration)document.body.classList.toggle('study-batch-locked',Boolean(pending));
 }
 function draw(phase={action:'idle',frame:1,result:false},local=0,great=false){
  if(!loaded)return;const size=stage.width,h=current.h*size,x=current.x*size,y=current.y*size;ctx.clearRect(0,0,size,size);ctx.drawImage(loaded.background,0,0,size,size);
  const sunny=current.lighting.endsWith('S'),shade=current.lighting.endsWith('T'),alpha=sunny?.30:shade?.18:.22;
  ctx.save();ctx.fillStyle='rgba(18,21,26,'+alpha+')';ctx.beginPath();ctx.ellipse(x,y-1,h*.18,h*.055,0,0,Math.PI*2);ctx.fill();
  const idle=phase.action==='idle',im=idle?loaded.idle:loaded.frames.get(phase.action+':'+phase.frame);
  if(im){
   const c=CHARACTERS[gender.value];const unitHeight=phase.action==='H'?164:162;
   const scale=h/(idle?(c.visibleHeight||110):unitHeight);
   ctx.filter=/冷|夜藍|藍反光|灰天/.test(current.lighting)?'saturate(.91) brightness(.95)':/暗暖|暖陰|樹陰|冷影/.test(current.lighting)?'brightness(.90) saturate(.96)':'brightness(.98) saturate(.98)';
   ctx.drawImage(im,x-(idle?c.footX:96)*scale,y-(idle?c.footY:180)*scale,im.width*scale,im.height*scale);
  }
  ctx.restore();
  // Shared, deliberately small hand-space effect; it distinguishes spell
  // shaping from meditation without obscuring either hand or baking a new asset.
  if(phase.action==='F'&&phase.frame>=5&&phase.frame<=12){
   const cy=y-h*.55,r=h*(.055+.025*Math.sin(local/180));ctx.save();ctx.globalAlpha=.82;
   const glow=ctx.createRadialGradient(x,cy,0,x,cy,r*2.2);glow.addColorStop(0,'rgba(251,221,137,.65)');glow.addColorStop(.4,'rgba(172,214,249,.48)');glow.addColorStop(1,'rgba(139,190,240,0)');ctx.fillStyle=glow;ctx.fillRect(x-r*2.2,cy-r*2.2,r*4.4,r*4.4);
   ctx.translate(x,cy);ctx.rotate(local/1400);ctx.strokeStyle='#d7eafd';ctx.lineWidth=1.4;ctx.beginPath();for(let j=0;j<4;j++){const a=Math.PI*j/2;const px=Math.cos(a)*r,py=Math.sin(a)*r;j?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.stroke();ctx.restore();
  }
  if(phase.result&&local>=3700&&local<4950){
   const p=(local-3700)/1250,centerY=y-h*.60;ctx.save();ctx.globalAlpha=(1-p)*.8;const r=h*(.28+p*(great?.8:.42));const g=ctx.createRadialGradient(x,centerY,0,x,centerY,r);g.addColorStop(0,great?'rgba(255,222,105,.12)':'rgba(198,244,217,.09)');g.addColorStop(.6,great?'rgba(255,216,100,.24)':'rgba(186,246,213,.13)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,centerY-r,r*2,r*2);
   ctx.strokeStyle=great?'#ffe5a3':'#d3f2dc';ctx.lineWidth=great?2.4:1.4;for(let i=0;i<(great?10:4);i++){const a=i*Math.PI*2/(great?10:4),px=x+Math.cos(a)*r*.7,py=centerY+Math.sin(a)*r*.7;ctx.beginPath();ctx.moveTo(px-4,py);ctx.lineTo(px+4,py);ctx.moveTo(px,py-4);ctx.lineTo(px,py+4);ctx.stroke()}ctx.restore();
  }
 }
 // Mandatory recovery and initial mount can race. Reuse the same pending
 // decode when both request the same academy/gender; removing the source of
 // an in-flight Image.decode can otherwise strand the initial readiness promise.
 function loadScene(){
  const key=academy.value+':'+gender.value;
  if(inflightScene?.key===key)return inflightScene.promise;
  const promise=loadSceneInternal();inflightScene={key,promise};
  void promise.finally(()=>{if(inflightScene?.promise===promise)inflightScene=null});
  return promise;
 }
 async function loadSceneInternal(){
  if(disposed)return;const t=++token;clear();loading=true;current=layouts.find(x=>x.id===academy.value)||layouts[0];caption.textContent=current.academy+'｜'+current.scene+'・'+current.activity;delete loadInfo.dataset.ready;loadInfo.textContent='載入場景與研習動作…';refresh();
  try{
   const g=gender.value,c=CHARACTERS[g],action=current.action;
   const paths=[...Array.from({length:actionCounts[action]},(_,i)=>[action+':'+(i+1),framePath(g,action,i+1)]),...Array.from({length:16},(_,i)=>['H:'+(i+1),framePath(g,'H',i+1)])];
   const [background,idle,frames]=await Promise.all([picture(current.background,t),picture(c.frames.down.idle[0],t),Promise.all(paths.map(async ([k,p])=>[k,await picture(p,t)]))]);
   if(t!==token||disposed||!isCurrent())return;loaded={background,idle,frames:new Map(frames)};sceneCount++;loading=false;loadInfo.textContent='研習場景準備完成';loadInfo.dataset.ready='true';draw();refresh();
  }catch(e){if(t===token&&!disposed){loading=false;loadInfo.textContent=integration?'素材載入失敗，請重新整理後繼續研習。':'素材載入失敗，請重新選擇學院或重整。';refresh();}}
 }
 function cue(great){if(audio)void audio.playEffect(great?'G04':'P-S14-a',{priority:great?0:2,trim:great?.8:.7});}
 function celebrate(i,great){cue(great);announced=i}
 async function finish(){
  if(ending||!batch)return;ending=true;playing=false;
  try{const id=batch.id;
   if(integration){await integration.settle(id);}else await lock(()=>{const d=settleStudy(state(),id);if(d.applied)persistStudy(localStorage,d.state);return d});
   if(disposed)return;
   if(integration&&state().pending?.id===id)throw Error('成果尚未結算');if(!preview?.planId)result.textContent='本次研習完成。';batch=null;ending=false;
   // An itinerary can span multiple authority batches at the same academy.
   // Keep the approved scene and its BGM/audio lease mounted while beginning
   // the next eligible locked batch; the separate transactions remain intact.
   if(integration?.nextBatch){beginning=true;draw();refresh();let continued=false;
    try{continued=await integration.nextBatch();}catch(e){result.textContent=playerMessage(e);}
    beginning=false;if(disposed||!isCurrent())return;
    if(continued&&state().pending){launch();return;}
   }
   draw();refresh();if(integration?.autoReturn)await integration.autoReturn();}
  catch(e){ending=false;result.textContent='研習成果尚未保存，請重新開啟遊戲繼續研習。';refresh();}
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function tick(ts){
  raf=0;if(disposed||!playing||document.hidden)return;
  if(last&&ts-last<250)elapsed+=ts-last;last=ts;
  advancePreview(elapsed);
  if(elapsed>=STUDY_MS*batch.results.length){void finish();return}
  const i=Math.floor(elapsed/STUDY_MS),t=elapsed-i*STUDY_MS,great=batch.results[i],phase=playbackAt(current.action,t,great);
  if(phase.result&&announced!==i)celebrate(i,great);
  draw(phase,t,great);raf=requestAnimationFrame(tick);
 }
 function launch(){
  if(disposed||playing||!loaded)return;batch=state().pending;if(!batch)return;
  if(batch.academy!==current.id||batch.gender!==gender.value)return;
  elapsed=0;last=0;announced=-1;playing=true;startPreview(batch);refresh();if(!integration?.sharedControls&&matchMedia('(max-width:760px) and (orientation:portrait)').matches)visual.scrollIntoView({block:'start',behavior:'instant'});if(!document.hidden)raf=requestAnimationFrame(tick);
 }
 async function begin(){
  if(loading||playing||ending||beginning||!loaded)return;beginning=true;refresh();
  const selection={academy:current.id,gender:gender.value,count:Number(count.value),mode:mode.value,axes:[...current.axes]};void audio?.unlock();
  try{
   if(integration){if(disposed||!isCurrent())return;await integration.begin(selection);if(!disposed&&state().pending)launch();}
   else {const b=await lock(()=>{if(disposed||!isCurrent())return null;const s=beginStudy(state(),selection);persistStudy(localStorage,s);return s});if(!disposed&&b?.pending)launch();}
  }catch(e){result.textContent=playerMessage(e);}finally{beginning=false;if(!disposed)refresh()}
 }
 const visibility=()=>{stop();if(document.hidden)audio?.pause();else if(!disposed){if(audio){void audio.resume();void audio.unlock();}if(playing)raf=requestAnimationFrame(tick)}};document.addEventListener('visibilitychange',visibility);
 const storageChanged=e=>{if(e.key!==STUDY_TEST_KEY||disposed)return;const p=state().pending;if(!p){const wasPending=modal.open||playing;if(modal.open)modal.close();if(playing){stop();playing=false;batch=null;}if(wasPending){clearPreview();result.textContent='研習成果已於另一視窗完成結算。';draw()}}else if(!playing&&!modal.open){academy.value=p.academy;gender.value=p.gender;count.value=String(p.results.length);startPreview(p);void loadScene();modal.showModal()}refresh()};
 if(!integration)window.addEventListener('storage',storageChanged);
 academy.onchange=gender.onchange=()=>{if(!state().pending){clearPreview();void loadScene()}};count.onchange=refresh;start.onclick=begin;
 reset.onclick=async()=>{await lock(()=>{if(disposed||!isCurrent()||state().pending)return;persistStudy(localStorage,freshState());clearPreview();result.textContent='隔離資料已重置。';refresh()})};
 resume.onclick=async()=>{resume.disabled=true;void audio?.unlock();if(!loaded)await loadScene();if(loaded&&!disposed){modal.close();launch()}else resume.disabled=false};
 const p=state().pending;if(p){academy.value=p.academy;gender.value=p.gender;count.value=String(p.results.length);startPreview(p);if(!integration?.autoPlay)modal.showModal()}
 const timer=setInterval(refresh,1000);
 // The index references existing formal tracks; do not decode or duplicate
 // both. Queue the one selection before unlock; the page's shared trusted-
 // gesture manager starts it as soon as the browser permits.
 const readAudioIndex=path=>fetch(new URL(path,repoBase),{signal:abort.signal}).then(r=>r.ok?r.json():Promise.reject(Error('音訊索引 '+r.status)));
 void Promise.allSettled([readAudioIndex('assets/music/music-index.json'),readAudioIndex('assets/sound-effects/sound-index.json')]).then(([musicResult,soundResult])=>{
  if(disposed||!isCurrent())return;
  const musicIndex=musicResult.status==='fulfilled'?musicResult.value:{tracks:[]};
  const soundIndex=soundResult.status==='fulfilled'?soundResult.value:{sounds:[]};
  const cfg=prefs.get();audio=createAudioEngine({ownerId:'study-workshop',musicIndex,soundIndex,assetURL:url,settings:{musicVolume:cfg.music/100,sfxVolume:cfg.sfx/100,muted:cfg.muted}});
  const pool=musicIndex.usagePools?.study??[];
  if(pool.length){const id=pool[Math.floor(Math.random()*pool.length)];void audio.playTrack(id,{loop:true});if(document.hidden)audio.pause();}
 }).catch(()=>{}); // music/index failures never gate the scene or its study results
 const ready=loadScene().then(()=>{if(integration?.autoPlay&&state().pending&&loaded&&!disposed&&isCurrent()){void audio?.unlock();launch();}});
 return {ready,applyAudio,projectState:s=>quotaMeter?.project(s),canLeave:()=>!beginning&&!playing&&!ending&&!state().pending,getStats:()=>({academy:current.id,gender:gender.value,loading,playing,elapsed,sceneCount,resources:loadedImages.size,state:state(),presentation:preview?JSON.parse(JSON.stringify(preview)):null,audio:audio?.getStatus()}),dispose(){if(disposed)return;disposed=true;++token;stop();clearInterval(timer);quotaMeter?.dispose();abort.abort();document.removeEventListener('visibilitychange',visibility);if(!integration)window.removeEventListener('storage',storageChanged);if(modal.open)modal.close();const audioCleanup=audio?.dispose({fadeSeconds:.12});clear();shell.remove();if(!integration)document.body.classList.remove('study-batch-locked');return audioCleanup}};
}
