// P1 presentation only. The owner of the game service retains every activity,
// transaction and position decision; the frame never writes player state.
import {createQuotaMeter} from './quota.mjs';
import {createFullscreenController} from './fullscreen.mjs';
import {presentationPreferences} from '../audio/preferences.mjs';
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const button=(label,act,cls='imm-btn')=>{const b=node('button',cls,label);b.type='button';b.onclick=act;return b};
const fmt=new Intl.NumberFormat('zh-TW');
const css=new URL('./frame.css',import.meta.url).href;
export function createImmersiveFrame({container,onPanelChange=()=>{},onReturn=()=>false,onAudio=()=>{},onError=()=>{},canOpenPanel=()=>true,canClosePanel=()=>true,onQuotaDue=()=>{},quotaVariant='a'}={}){
 if(!container)throw Error('缺少沉浸框架容器');
 if(document.querySelector('.immersive-frame'))throw Error('同一頁只能掛載一個共用沉浸框架，請先卸載原會話');
 if(!document.querySelector('link[data-immersive-style]')){const link=node('link');link.rel='stylesheet';link.href=css;link.dataset.immersiveStyle='';document.head.append(link)}
 const root=node('section','immersive-frame');root.dataset.screen='map';Object.assign(root.style,{position:'fixed',inset:'0',overflow:'hidden'});root.setAttribute('aria-label','萬道學園');
 const stage=node('main','imm-stage'),hud=node('header','imm-hud'),identity=node('div','imm-identity'),location=node('strong','imm-location','載入中');
 identity.append(node('span','imm-brand','萬道學園'),location);
 const meters=node('div','imm-meters'),values={},quotaMeters={};
 for(const [id,label] of [['story','故事'],['study','研習'],['gold','金錢'],['contest','競賽'],['battle','校外']]){
  if(id==='story'||id==='study'){const q=createQuotaMeter({label,kind:id,variant:quotaVariant,onDue:onQuotaDue});quotaMeters[id]=q;meters.append(q.root);continue;}
  const m=node('div','imm-meter');m.append(node('span','',label),values[id]=node('strong','','—'));values[id].dataset.immValue=id;meters.append(m);
 }
 const track=node('div','imm-track'),trackOpen=button('展開',()=>openPanel('actions'),'imm-btn imm-track-toggle'),trackContent=node('div','imm-track-content'),trackHeading=node('div','imm-track-heading'),trackExpandedContent=node('div','imm-track-expanded');trackHeading.append(node('strong','','行動'),trackOpen);track.append(trackHeading,trackContent);track.hidden=true;
 const navigationRail=node('div','imm-navigation-rail'),temporaryContent=node('aside','imm-temporary');temporaryContent.hidden=true;navigationRail.append(temporaryContent,track);
 const shortcuts=node('nav','imm-shortcuts');shortcuts.setAttribute('aria-label','探索快捷');
 const panelButtons=new Map();
 const controls=node('div','imm-controls'),toggle=button('隱藏介面',()=>setHudHidden(!hudHidden),'imm-btn imm-hud-toggle');
 const audioButton=button('音量',()=>openPanel('audio')),fsButton=button('全螢幕',()=>void fullscreenControl?.toggle());fsButton.hidden=true;
 controls.append(toggle,audioButton,fsButton);hud.append(identity,meters,shortcuts,navigationRail);
 const overlay=node('div','imm-overlay'),dialog=node('section','imm-dialog'),heading=node('header','imm-dialog-head'),title=node('h2','', ''),closeBtn=button('關閉',()=>closePanel({reason:'user'})),body=node('div','imm-dialog-body');
 const switcher=node('nav','imm-panel-switcher');switcher.setAttribute('aria-label','切換功能視窗');overlay.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');title.id='imm-dialog-title-'+crypto.randomUUID();dialog.setAttribute('aria-labelledby',title.id);heading.append(title,closeBtn);dialog.append(heading,switcher,body);overlay.append(dialog);
 const notice=node('output','imm-notice');notice.setAttribute('role','status');notice.hidden=true;
 const transition=node('div','imm-transition'),loading=node('span','imm-loading','載入中…');transition.hidden=true;loading.hidden=true;transition.append(loading);
 root.append(stage,hud,controls,notice,transition,overlay);container.replaceChildren(root);
 const previousOverflow={html:document.documentElement.style.overflow,body:document.body.style.overflow};document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';
 document.body.classList.add('imm-active');
 let disposed=false,active=null,screen='map',hudHidden=false,serial=0,job=null,timer=null,noticeTimer=null,restoreFocus=null,fullscreenControl=null;
 const switchButtons=new Map(),panels=new Map(),prefs=presentationPreferences(),focusable='button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])';
 function setHudHidden(value){hudHidden=!!value;hud.hidden=hudHidden||screen!=='map';toggle.textContent=hudHidden?'顯示介面':'隱藏介面';toggle.setAttribute('aria-pressed',String(hudHidden));}
 function setTrackExpanded(v){return v?openPanel('actions'):active==='actions'?closePanel():false;}
 function syncInert(){
  const blocked=Boolean(active||job);stage.inert=blocked;hud.inert=blocked;controls.inert=Boolean(active);
  for(const b of [toggle,audioButton])b.disabled=Boolean(active||job);fullscreenControl?.sync();
  // Audio and fullscreen do not affect activity state. Main windows are gated
  // by the owning service; audio remains available independently.
 }
 function registerPanel({id,label,content,onOpen,onClose}){
  if(disposed||panels.has(id)||!content)throw Error('重複或無效的功能視窗：'+id);
  content.hidden=true;body.append(content);panels.set(id,{id,label,content,onOpen,onClose,scroll:0});
  return ()=>{if(active===id)closePanel();panels.delete(id);content.remove()};
 }
 function addShortcut(id,label){
  const b=button(label,()=>openPanel(id));b.dataset.immShortcut=id;shortcuts.append(b);panelButtons.set(id,b);const sw=button(label,()=>openPanel(id));sw.dataset.immSwitch=id;switcher.append(sw);switchButtons.set(id,sw);return b;
 }
 function refreshPanelGuard(){
  const locked=Boolean(active&&!canClosePanel(active));
  closeBtn.disabled=locked;for(const [id,b] of switchButtons)b.disabled=locked||id===active;
 }
 function closePanel({restore=true,resume=true,reason='programmatic',force=false}={}){
  if(!active)return false;if(!force&&!canClosePanel(active)){refreshPanelGuard();return false;}const prev=panels.get(active);active=null;
  if(prev){prev.scroll=body.scrollTop;prev.content.hidden=true;prev.onClose?.({reason})}
  overlay.hidden=true;syncInert();refreshPanelGuard();onPanelChange(null,{resume,previous:prev?.id});
  if(restore&&!disposed&&restoreFocus?.isConnected&&!restoreFocus.closest('[hidden]'))restoreFocus.focus({preventScroll:true});restoreFocus=null;return true;
 }
 function openPanel(id){
  const p=panels.get(id);if(disposed||(job&&id!=='test-tools')||!p||id===active||(active&&!canClosePanel(active))||(id!=='audio'&&!canOpenPanel(id))){refreshPanelGuard();return false;}
  const prior=active&&panels.get(active);
  if(prior){active=null;prior.scroll=body.scrollTop;prior.content.hidden=true;prior.onClose?.({reason:'switch'});}
  else restoreFocus=document.activeElement;
  active=id;dialog.dataset.panel=id;title.textContent=p.label;switcher.hidden=screen!=='map'||['confirm','reward','test-tools','actions','world','study-result'].includes(id);for(const [k,b] of switchButtons){b.setAttribute('aria-pressed',String(k===id));b.disabled=k===id;} p.content.hidden=false;overlay.hidden=false;syncInert();
  onPanelChange(id,{previous:prior?.id??null,resume:false});p.onOpen?.();refreshPanelGuard();body.scrollTop=p.scroll;
  closeBtn.focus({preventScroll:true});return true;
 }
 registerPanel({id:'actions',label:'行動',content:trackExpandedContent,onOpen:()=>{trackExpandedContent.append(trackContent);},onClose:()=>{track.append(trackContent);}});
 const audioContent=node('div','imm-audio-panel'),audioInputs={};
 function syncAudio(){const p=prefs.get();for(const k of ['music','sfx']){audioInputs[k].input.value=p[k];audioInputs[k].out.textContent=p[k]+'%'}audioInputs.muted.checked=p.muted;onAudio(p);}
 for(const [k,label] of [['music','音樂音量'],['sfx','音效音量']]){
  const l=node('label','imm-audio-row',label),i=node('input'),out=node('output');i.type='range';i.min=0;i.max=100;i.setAttribute('aria-label',label);i.oninput=()=>{prefs.set({[k]:Number(i.value)});syncAudio()};l.append(i,out);audioContent.append(l);audioInputs[k]={input:i,out};
 }
 const muted=node('input');muted.type='checkbox';muted.setAttribute('aria-label','全域靜音');muted.onchange=()=>{prefs.set({muted:muted.checked});syncAudio()};const muteLabel=node('label','imm-audio-row','全域靜音');muteLabel.append(muted);audioContent.append(muteLabel);audioInputs.muted=muted;
 registerPanel({id:'audio',label:'音量設定',content:audioContent,onOpen:syncAudio});
 let confirmResolver=null;
 const confirmContent=node('div','imm-confirm'),confirmText=node('p',''),confirmYes=button('確認',()=>{const resolve=confirmResolver;confirmResolver=null;closePanel();resolve?.(true)}),confirmNo=button('取消',()=>closePanel());confirmContent.append(confirmText,confirmYes,confirmNo);
 registerPanel({id:'confirm',label:'確認操作',content:confirmContent,onClose:()=>{const resolve=confirmResolver;confirmResolver=null;resolve?.(false)}});
 function confirmAction(message,{label='確認操作',confirmLabel='確認'}={}){
  if(disposed||active==='confirm'||job)return Promise.resolve(false);
  confirmText.textContent=message;confirmYes.textContent=confirmLabel;panels.get('confirm').label=label;
  return new Promise(resolve=>{confirmResolver=resolve;if(!openPanel('confirm')){confirmResolver=null;resolve(false)}});
 }
 fullscreenControl=createFullscreenController({root,button:fsButton,isBlocked:()=>Boolean(active||job),onUnavailable:e=>{notify('目前無法切換全螢幕，仍可正常遊玩。');onError(e)}});
 function enterStage(fast=false){stage.classList.remove('imm-enter');if(!fast){void stage.offsetWidth;stage.classList.add('imm-enter');}}
 function setScreen(next,{fast=false}={}){if(!['map','scene','activity','notice'].includes(next))throw Error('未知畫面');if(screen!==next){if(active&&!closePanel({restore:false,resume:false,force:next==='notice'}))return false;screen=next;root.dataset.screen=next;stage.dataset.screen=next;setHudHidden(hudHidden);toggle.hidden=screen!=='map';enterStage(fast);}fullscreenControl?.sync();}
 function project({locationName,state,tracked=false,temporary=false}={}){
  if(locationName!=null&&location.textContent!==locationName)location.textContent=locationName;
  if(state){const {quotas,resources,contest,battle}=state;for(const q of Object.values(quotaMeters))q.project(state);const next={gold:fmt.format(resources.gold),contest:(13-contest.used.length)+'/13',battle:(10-battle.successesToday)+'/10'};for(const [k,v] of Object.entries(next))if(values[k].textContent!==v)values[k].textContent=v;}
  track.hidden=!tracked;temporaryContent.hidden=!temporary;navigationRail.hidden=!tracked&&!temporary;
 }
 function notify(text,{duration=3500}={}){clearTimeout(noticeTimer);notice.textContent=text??'';notice.hidden=!text;if(text&&duration>0)noticeTimer=setTimeout(()=>{if(!disposed)notice.hidden=true},duration)}
 // The caller retains the actual mount/dispose function, but every async
 // stage gets a cancellable generation. No artificial loading dwell time.
 function cancelTransition(){clearTimeout(timer);if(job){job.controller.abort();job=null;}transition.hidden=true;loading.hidden=true;syncInert();}
 function beginTransition(next,{fast=false}={}){
  if(active&&!canClosePanel(active))throw Error('請先完成目前的選擇。');
  cancelTransition();closePanel({restore:false,resume:false});
  const controller=new AbortController(),id=++serial;job={id,controller};transition.classList.toggle('imm-transition-fast',fast);transition.hidden=false;loading.hidden=true;syncInert();
  timer=setTimeout(()=>{if(job?.id===id)loading.hidden=false},280);
  const current=()=>!disposed&&job?.id===id&&!controller.signal.aborted;
  return {id,signal:controller.signal,isCurrent:current,commit(){if(!current())return false;clearTimeout(timer);job=null;transition.hidden=true;loading.hidden=true;const same=screen===next;setScreen(next,{fast});if(same)enterStage(fast);syncInert();return true},cancel(){if(current())cancelTransition()}};
 }
 function back(){if(active)return closePanel({reason:'user'});if(job)return false;return onReturn(screen);}
 function key(e){
  if(disposed)return;
  if(e.key==='Escape'&&active){e.preventDefault();e.stopImmediatePropagation();closePanel({reason:'user'});return;}
  if(e.key==='Tab'&&active){const nodes=[...dialog.querySelectorAll(focusable)].filter(n=>!n.closest('[hidden]')&&n.getClientRects().length);if(!nodes.length){e.preventDefault();return;}const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 }
 // Background is deliberately inert, and clicking backdrop never closes the panel.
 document.addEventListener('keydown',key,true);
 fullscreenControl.sync();setHudHidden(false);
 return {root,stage,trackContent,temporaryContent,registerPanel,addShortcut,openPanel,closePanel,setScreen,project,setHudHidden,setTrackExpanded,refreshPanelGuard,notify,beginTransition,cancelTransition,back,confirm:confirmAction,
  setQuotaVariant(v){for(const q of Object.values(quotaMeters))q.setVariant(v)},
  getState:()=>({screen,panel:active,hudHidden,trackExpanded:active==='actions',transition:Boolean(job),generation:serial}),
  dispose(){if(disposed)return;disposed=true;for(const q of Object.values(quotaMeters))q.dispose();clearTimeout(noticeTimer);cancelTransition();closePanel({restore:false,resume:false,force:true});document.removeEventListener('keydown',key,true);fullscreenControl.dispose();root.remove();document.documentElement.style.overflow=previousOverflow.html;document.body.style.overflow=previousOverflow.body;document.body.classList.remove('imm-active');}
 };
}
