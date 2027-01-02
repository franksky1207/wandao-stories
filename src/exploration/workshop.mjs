// Single integrated AB-02 exploration presentation. The player-state service
// and approved world navigation remain the only mutation authorities.
import {playerMessage} from '../immersive/player-copy.mjs';
import {createImmersiveFrame} from '../immersive/frame.mjs';
import {formatQuotaRemaining} from '../immersive/quota.mjs';
import {mountFormalSavePanel} from '../immersive/formal-save-panel.mjs';
import {createCityWorkshop} from '../main-city/prototype.mjs';
import {CityAudio} from '../main-city/environment.mjs';
import {createSceneSurface} from './scene-surface.mjs';
import {createWorldSelector} from './world-selector.mjs';
import {mountStudyPlanner,ensureStudyPlannerStyle} from '../progression/study-planner.mjs';
import {confirmStudyPlan,cancelStudyPlan,resumeStudyPlan,pauseStudyPlan,nextStudyBatch,startStudyPlanBatch,acknowledgeStudySummary,totalStudyPlan} from '../progression/study-itinerary.mjs';
import {openPlayerRepository,AB02_NAMESPACE,CDV_NAMESPACE,FORMAL_NAMESPACE,isCDVNamespace} from '../player-state/repository.mjs';
import {createPlayerService} from '../player-state/service.mjs';
import {createWorldNavigation,getWorldMap,assertWorldLocation} from './world.mjs';
import {createExplorationActivities,createExplorationInitialState,validateExplorationSave,migrateExplorationFixture} from './activities.mjs';
// Decode/render only for the current activity. ESM modules retain their session
// cache but a cancelled transition must never mount a stale activity.
let activityModule;
function loadActivityModule(){
 if(!activityModule)activityModule=import('./activity-view.mjs').catch(error=>{activityModule=null;throw error});
 return activityModule;
}
async function mountActivityView(options){
 const module=await loadActivityModule();
 if(options.signal?.aborted)throw new DOMException('已取消活動載入','AbortError');
 return module.mountActivityView(options);
}
import {FIXTURE_TASKS} from './fixtures.mjs';
import {loadTaskDomain,taskActionKey} from '../tasks/domain.mjs';
import {CDV_TASKS,CDV_NPCS} from '../tasks/sample.mjs';
import {createCDVInitialState,createProgressionInitialState} from '../progression/economy.mjs';
import {validateProgressionState,getAcquisitionTarget} from '../progression/acquisition.mjs';
import {OFFICIAL_CONTESTS} from '../contest/authority.mjs';
import {contestEligibility} from '../contest/live-authority.mjs';
import {mountProgressionPanel} from '../progression/panel.mjs';
import {mountImmersiveRolePanel} from '../progression/immersive-role.mjs';
import {renderAbilityPresentation,configureAbilityAssetBase} from '../progression/ability-view.mjs';
import {mountEquipmentWorkshop} from '../progression/equipment-ui.mjs';
import {mountAppearanceHall,resolveOwnedResidenceScene,mountResidencePortrait} from '../main-city/formal-appearance.mjs';
import {createTaskGuide,createTaskFilter,renderTaskOverview,taskMarkerForNpc,TASK_MARKERS} from './task-guidance.mjs';

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const button=(text,fn,cls='explore-btn')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const baseURL=b=>new URL(String(b??new URL('../../',import.meta.url)).replace(/\/?$/,'/'));
const plainName=name=>String(name??'').replace(/^\d{2}\s+/,'');
const activityNames={study:'研習',contest:'校內競賽','off-campus':'校外戰鬥','task-quiz':'問答','task-challenge':'挑戰','task-narrative':'劇情','task-battle':'任務戰鬥'};
const errorText=e=>String(e?.message??e);
const localizedError=e=>{
 const t=errorText(e);
 if(/non-owning|stale|another writer|no write|revision conflict/i.test(t))return '遊戲已在另一個分頁開啟。請接管進度後再繼續。';
 if(/illegal|invalid world|unknown world|not at valid|out of reach|already in scene/i.test(t))return '請先走到入口或指定地點再繼續。';
 if(/blocked-by-sleep|sleep notice|must be resolved|blocks other actions|resolve current activity/i.test(t))return '請先完成休眠確認或目前的活動。';
 if(/quota|allowance/i.test(t))return '額度不足，請等待恢復後再試。';
 if(/contest.*used|already.*contest|contest.*already/i.test(t))return '今天已參加這項競賽。';
 if(/point unavailable|not at required|task not trackable/i.test(t))return '目前無法繼續此任務，請確認條件與所在位置。';
 return playerMessage(e);
};
const activityViewType=type=>type;

export async function createExplorationWorkshop({container,repoBase,assetBase,releaseInfo,isCurrent=()=>true,onError=()=>{},formalTasks=false,immersive=false,session=null}={}){
 if(!container)throw Error('缺少探索世界容器');
 repoBase=baseURL(repoBase);assetBase=baseURL(assetBase??repoBase);configureAbilityAssetBase(assetBase);
 let owner=session?.owner??crypto.randomUUID();
 if(!session)try{const key=formalTasks?'wandao.progression.owner.v1':"wandao.exploration.owner.v1";owner=sessionStorage.getItem(key)||owner;sessionStorage.setItem(key,owner)}catch{}
 const abort=new AbortController(),indexes=new Map();
 const abortSession=()=>abort.abort();session?.signal?.addEventListener('abort',abortSession,{once:true});if(session?.signal?.aborted)abortSession();
 let taskDomain=null,progressionPanel=null,lastCompletedTarget=null,guideNotice=null,guideWalkKey=null,hasPresentedScreen=false;
 let equipmentView=null,appearanceView=null,residencePortrait=null,residencePath=null,hallAppearanceKind=null;
 let frame=null,localMapPanel=null,transitionJob=null,sceneJob=null,formalSaveView=null,sceneActionList=null,rewardPanel=null,studyResultPanel=null,summaryDismissing=null;
 let runtimeIntent=null,tempIntent=null,studyRunning=false,deferredStudyPause=null,studyPlanner=null,worldSelector=null,guideGeneration=0,quotaCheckpoint=null,pendingRewards=[];const formalEntry=Boolean(session?.formal),ordinaryTest=session?.testMode==='ordinary';
 const saveLabel=formalEntry?'存檔':'試玩存檔';
 let repo=null,service=null,nav=null,controller=null,snapshot=null,mapEngine=null,sceneSurface=null,activityView=null;
 let disposed=false,initialized=false,pending=false,screen='',activityRequest=null,activityMounting=false,dialogueOpen=false,saveOpen=false,renderScheduled=false,npcGeneration=0,npcKey='',npcs=[],lastMapPose=null,recoveryError=null;
 // Audio belongs to the exploration session, not its lazily mounted map.
 // Direct indoor starts and restored scenes therefore share the same owner,
 // without creating a hidden map, extra playback, or a second audio context.
 const worldAudio=new CityAudio({assetBase,repoBase});
 let worldMusicSuppressed=true;
 worldAudio.setExternalMusicActive(true);worldAudio.setCityVisible(false);
 if(document.hidden)worldAudio.pause();
 void worldAudio.prepare();
 const audioGestures=['pointerdown','pointerup','touchend','click','keydown'];
 function unlockWorldAudio(e){
  if(!e.isTrusted||document.hidden||disposed||!worldAudio.needsUnlock())return;
  if(e.target?.closest?.('.city-audio-unlock')&&e.type!=='click')return;
  if(e.type==='pointerdown'&&e.pointerType!=='mouse'||e.type==='pointerup'&&e.pointerType==='mouse')return;
  if(e.type==='keydown'&&(e.repeat||e.key==='Escape'||e.key==='Tab'))return;
  void worldAudio.unlock();
 }
 for(const type of audioGestures)container.addEventListener(type,unlockWorldAudio,true);
 const root=el('section','explore-world');if(formalTasks)root.dataset.formalTasks='';const intro=el('header','explore-head'),headTitle=el('div','explore-title');
 headTitle.append(el('p','explore-kicker',formalTasks?'養成與任務':'探索世界'),el('h2','',formalTasks?'探索、養成與任務':'自由探索'),el('p','explore-muted',formalTasks?'本試玩使用代表情境，可體驗探索、研習及任務流程。':'本試玩可體驗地圖移動、場景與人物互動。'));
 const counters=el('div','explore-counters');counters.setAttribute('aria-live','polite');
 const saveBtn=button('存檔',()=>toggleSave(true));saveBtn.hidden=ordinaryTest;intro.append(headTitle,counters,saveBtn);
 const directTasks=el('div','explore-route-list');directTasks.hidden=true;let directSignature='';
 const message=el('p','explore-message','正在讀取試玩存檔…');message.setAttribute('role','status');
 const taskProgress=el('details','explore-task-progress');taskProgress.dataset.explorationTaskProgress='';
 const taskSummary=el('summary','','代表性任務進度'),taskItems=el('div','explore-task-items');
 let overviewAcademy='01';const academyPicker=el('select');academyPicker.setAttribute('aria-label','任務總覽學院');
 let taskSignature='';
 if(formalTasks){for(let i=1;i<=40;i++){const id=String(i).padStart(2,'0'),o=el('option','',getWorldMap('academy-'+id).label);o.value=id;academyPicker.append(o);}academyPicker.addEventListener('change',()=>{overviewAcademy=academyPicker.value;taskSignature='';refreshHeader()});}
 const taskFilter=formalTasks?createTaskFilter(academyPicker,()=>{taskSignature='';refreshHeader()},{immersive}):null;
 taskProgress.append(taskSummary,...(formalTasks?[taskFilter.root]:[]),taskItems);taskProgress.hidden=true;
 const mapName=id=>id==='radial'?'萬道廣場':plainName(getWorldMap(id).label);
 const taskGuide=formalTasks?createTaskGuide({mapName,onNavigate:navigateGuide,onTrack:trackTask,onShowOverview:showTaskOverview,onReturn:returnToMap,onDismiss:()=>{lastCompletedTarget=null;refreshHeader()}}):null;
 const actionListHost=el('div','explore-action-list');let actionSignature='';
 const quickActions=el('div','explore-quick-actions'),progressionHost=el('div','explore-progression-host');
 if(formalTasks)quickActions.append(button('任務總覽',()=>showTaskOverview()),button('前往研習',()=>guideStudy()),button('競賽館',()=>guideCompetition()));
 const transfer=el('div','explore-transfer'),transferLabel=el('label','explore-control','探索地點'),selector=el('select');
 selector.setAttribute('aria-label','探索地點');selector.dataset.explorationMap='select';transferLabel.append(selector);
 const travelBtn=button('前往學院／主城',()=>void requestTravel(selector.value));travelBtn.dataset.explorationTravel='true';
 transfer.append(transferLabel,travelBtn);
 const mapShell=el('div','explore-map-shell'),mapHost=el('div','explore-map-host'),mapRail=el('aside','explore-map-rail');
 const entranceHeading=el('h3','','場景入口'),entranceList=el('div','explore-route-list'),npcHeading=el('h3','','附近人物'),npcList=el('div','explore-route-list');
 entranceList.dataset.explorationEntrances='';npcList.dataset.explorationNpcs='';
 mapRail.append(...(immersive?[]:[entranceHeading,entranceList]),npcHeading,npcList);mapShell.append(mapHost,mapRail);
 const sceneHost=el('section','explore-scene'),activityHost=el('section','explore-activity'),noticeHost=el('section','explore-notice'),dialogueHost=el('section','explore-dialogue'),saveHost=el('section','explore-save');
 dialogueHost.setAttribute('role','dialog');dialogueHost.setAttribute('aria-label','人物互動');saveHost.setAttribute('role','dialog');saveHost.setAttribute('aria-label',saveLabel);
 for(const n of [transfer,mapShell,sceneHost,activityHost,noticeHost,dialogueHost,saveHost])n.hidden=true;
 root.append(intro,...(formalTasks?[quickActions,progressionHost]:[]),message,...(taskGuide?[taskGuide.root]:[]),taskProgress,directTasks,transfer,mapShell,sceneHost,activityHost,noticeHost,dialogueHost,saveHost);
 if(!immersive)container.replaceChildren(root);
 else {
  frame=createImmersiveFrame({container,onPanelChange:(id,{resume}={})=>{
   if(screen!=='map'||!mapEngine)return;
   if(id)mapEngine.setSuspended(true,{preserveIntent:true});
   else if(!pending&&!dialogueOpen&&!saveOpen&&writable()&&!state()?.activity&&!state()?.time?.sleepNotice){if(!resume)mapEngine.cancelNavigation();mapEngine.setSuspended(false);}
  },canClosePanel:id=>!state()?.gear?.pending&&!(id==='equipment-workshop'&&equipmentView?.isLocked())&&!(id==='role'&&progressionPanel?.isLocked?.()),canOpenPanel:id=>id==='equipment-workshop'?canInteract()&&formalTasks&&nav?.getScene(currentLocation())?.doorId==='workshop':id==='appearance-hall'?canInteract()&&formalTasks&&['shop','residence'].includes(nav?.getScene(currentLocation())?.doorId):id==='test-tools'?Boolean(session?.testMode)&&!equipmentLocked():id==='confirm'?canInteract():['reward','study-result'].includes(id)?canInteract()&&!dialogueOpen&&['map','scene'].includes(screen):id==='save'?canInteract()&&!dialogueOpen&&!ordinaryTest&&['map','scene'].includes(screen):(screen==='map'||screen==='scene')&&canInteract()&&!dialogueOpen&&!saveOpen,onQuotaDue:()=>{if(!quotaCheckpoint&&service&&initialized&&!disposed&&writable()&&!document.hidden)quotaCheckpoint=service.checkpoint().catch(fail).finally(()=>{quotaCheckpoint=null})},onReturn:()=>screen==='scene'?returnToMap():false,onAudio:p=>{if(mapEngine)mapEngine.setAudioPrefs(p);else worldAudio.setPrefs(p);activityView?.applyAudio?.()},onError:()=>{}});
  frame.stage.append(root);
  const wrap=(...children)=>{const n=el('div');n.append(...children);return n};
  const chooseAction=()=>{if(frame.getState().panel)frame.closePanel({resume:false});};
  const taskPanel=wrap(taskProgress);const rolePanel=wrap(progressionHost);localMapPanel=wrap(mapRail);
  const worldPanel=wrap(transfer);const menuPanel=wrap(quickActions,directTasks);menuPanel.className='imm-menu';
  const menuIcon=(b,glyph)=>{const ico=el('span','imm-menu-icon',glyph);ico.setAttribute('aria-hidden','true');b.prepend(ico);b.classList.add('imm-menu-choice');return b};
  const worldBtn=menuIcon(button('跨院傳送',()=>frame.openPanel('world'),'imm-btn'),'◇');menuPanel.prepend(worldBtn);
  for(const [label,glyph] of [['任務總覽','◆'],['前往研習','◉'],['競賽館','♜']]){const b=[...quickActions.querySelectorAll('button')].find(n=>n.textContent===label);if(b)menuIcon(b,glyph);}

  if(!ordinaryTest){menuPanel.append(menuIcon(button('存檔管理',()=>frame.openPanel('save'),'imm-btn'),'▣'));frame.registerPanel({id:'save',label:saveLabel,content:saveHost,onOpen:()=>toggleSave(true),onClose:()=>toggleSave(false)});}
  menuPanel.append(menuIcon(button('音量設定',()=>frame.openPanel('audio'),'imm-btn'),'♪'));
  const help=wrap();for(const [title,detail] of [
   ['探索與傳送','點擊地圖上的位置或人物前往；也可從所在地圖選入口。選單中的「跨院傳送」可直接抵達目的學院的入口。'],
   ['角色與任務','角色窗可查看能力、技能、特殊道具、裝備及資源。任務窗選學院或類型，再看開放條件；追蹤可承接的任務後，會自動前往發布人物；與對方完成開場對話即可承接。'],
   ['額度及活動','故事與研習各自恢復，每10分鐘1點；未滿時顯示下次恢復倒數。每日05:00更新競賽及校外突破次數。活動結束後可返回探索；各活動的退出與重試方式會在畫面中提示。'],
   ['遊戲控制',ordinaryTest?'測試情境可由「測試」重新試玩或返回中心；不保存一般試玩進度。':'遊戲自動保存；「存檔管理」可匯出、匯入及確認重新開始。音量可隨時調整。']
  ]){const section=el('section','imm-reward-card');section.append(el('h3','',title),el('p','',detail));help.append(section)}
  frame.registerPanel({id:'help',label:'操作說明',content:help});menuPanel.append(menuIcon(button('操作說明',()=>frame.openPanel('help'),'imm-btn'),'?'));

  frame.registerPanel({id:'world',label:'跨院傳送',content:worldPanel});
  frame.registerPanel({id:'tasks',label:'任務總覽',content:taskPanel,onOpen:()=>{taskProgress.open=true;}});
  const studyHost=wrap();frame.registerPanel({id:'study-plan',label:'研習規劃',content:studyHost,onClose:()=>{studyPlanner?.view?.dispose?.();if(studyPlanner){studyPlanner.view=null;studyPlanner.signature=null;}}});
  studyPlanner={host:studyHost};
  frame.registerPanel({id:'role',label:'角色資訊',content:rolePanel});
  if(formalTasks){
   const equipmentHost=wrap(),appearanceHost=wrap();
   const mountEquipment=()=>{equipmentView?.dispose();equipmentHost.replaceChildren();equipmentView=mountEquipmentWorkshop({container:equipmentHost,service,onLockChange:()=>frame.refreshPanelGuard()});};
   frame.registerPanel({id:'equipment-workshop',label:'工坊',content:equipmentHost,onOpen:mountEquipment,onClose:()=>{equipmentView?.dispose();equipmentView=null;}});
   frame.registerPanel({id:'appearance-hall',label:'外觀與住宅',content:appearanceHost,onOpen:()=>{appearanceView?.dispose();appearanceHost.replaceChildren();const scene=nav.getScene(currentLocation());appearanceView=mountAppearanceHall({container:appearanceHost,service,doorId:scene?.doorId,kind:hallAppearanceKind,repoBase,assetBase,onChange:()=>{refreshHeader();scheduleRender();},onError:fail});},onClose:()=>{appearanceView?.dispose();appearanceView=null;}});
  }
  frame.registerPanel({id:'map',label:'所在地圖',content:localMapPanel,onOpen:()=>mapEngine?.setMapPanelOpen(true),onClose:()=>mapEngine?.setMapPanelOpen(false)});
  frame.registerPanel({id:'menu',label:'共用選單',content:menuPanel});
  rewardPanel=wrap();frame.registerPanel({id:'reward',label:'取得能力',content:rewardPanel});
  studyResultPanel=wrap();frame.registerPanel({id:'study-result',label:'研習成果',content:studyResultPanel,onClose:({reason}={})=>{if(reason!=='user'||disposed||document.hidden||!writable())return;const summary=state()?.collections.studySummary;if(summary&&summaryDismissing!==summary.id){summaryDismissing=summary.id;Promise.resolve().then(()=>{if(disposed||document.hidden||!writable())return;return service.command('study-summary-close',{id:summary.id},s=>{if(s.collections.studySummary?.id===summary.id)acknowledgeStudySummary(s,summary.id);});}).catch(fail).finally(()=>{if(!disposed&&state()?.collections.studySummary?.id===summary.id){summaryDismissing=null;scheduleRender();}});}}});
  for(const [id,label] of [['tasks','任務'],['role','角色'],['map','所在地圖'],['menu','選單']])frame.addShortcut(id,label);
  if(taskGuide){frame.trackContent.append(actionListHost);}
  // Existing legal controls are actually mounted in their relevant windows;
  // new full character/mission/marker UIs remain P2's responsibility.
  menuPanel.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&b!==quickActions.firstChild&&quickActions.contains(b))chooseAction()},true);
  rolePanel.addEventListener('click',e=>{if(e.target.closest('[data-progression-action=study],[data-progression-action=competition]'))chooseAction()},true);
  localMapPanel.addEventListener('click',e=>{if(e.target.closest('[data-exploration-npc]'))chooseAction()},true);
 }


 function announce(text){if(!disposed){message.textContent=text??'';if(frame)frame.notify(text);}}
 function announceGuide(text){guideNotice=text??null;if(!frame||frame.getState().hudHidden)announce(text);else{message.textContent=text??'';frame.notify(text&&!text.startsWith('正在')?text:'');}refreshHeader()}
 function fail(e){if(disposed)return;announce(localizedError(e));onError(e)}
 const state=()=>snapshot?.state;
 function writable(){return Boolean(service&&snapshot?.owner===owner&&(typeof service.isWritable!=='function'||service.isWritable()))}
 function currentLocation(){return state()?.location}
 function mapId(){return currentLocation()?.mapId??'radial'}
 function equipmentLocked(){return Boolean(state()?.gear?.pending||equipmentView?.isLocked?.()||progressionPanel?.isLocked?.());}
 function canInteract(){return initialized&&!disposed&&!pending&&!document.hidden&&writable()&&!state()?.time?.sleepNotice&&!state()?.activity&&!equipmentLocked();}
 function screenShow(type,{music=type==='notice'}={}){
  screen=type;hasPresentedScreen=true;mapShell.hidden=type!=='map';transfer.hidden=type!=='map';sceneHost.hidden=type!=='scene';activityHost.hidden=type!=='activity';noticeHost.hidden=type!=='notice';
  // Only specialized activities claim the soundtrack. Q/C/N and rooms
  // retain exploration music; only an active outdoor map plays weather.
  worldMusicSuppressed=music;
  worldAudio.setExternalMusicActive(worldMusicSuppressed);
  worldAudio.setCityVisible(type==='map');
  root.dataset.explorationScreen=type;frame?.setScreen(type);
  if(type!=='map'){stopDialoguePlacement();dialogueHost.hidden=true;dialogueOpen=false;}
  if(type==='activity'||type==='notice'){saveHost.hidden=true;saveOpen=false;}
  refreshHeader();
 }
 function refreshHeader(){
  if(disposed)return;const s=state();if(!s)return;
  if(!frame)counters.replaceChildren();
  const status=(label,value,hint)=>{if(frame)return;const v=el('span','explore-counter');v.append(el('small','',label),el('strong','',value));if(hint)v.append(el('small','explore-quota-hint',hint));counters.append(v)};
  const recovery=q=>q.points===100?'已滿':(String(Math.floor(Math.ceil(q.remainingMs/1000)/60)).padStart(2,'0')+':'+String(Math.ceil(q.remainingMs/1000)%60).padStart(2,'0')+' 後 +1');
  status('故事額度',s.quotas.story.points+'／100',recovery(s.quotas.story));status('研習額度',s.quotas.study.points+'／100',recovery(s.quotas.study));status('今日校外新關',s.battle.successesToday+'／10');status('競賽可參加',13-s.contest.used.length+'／13');
  const canShowTasks=screen==='map'||screen==='scene';
  taskProgress.hidden=!canShowTasks;
  const allowed=canInteract()&&!dialogueOpen&&!saveOpen&&canShowTasks;
  quickActions.hidden=!canShowTasks;progressionHost.hidden=!canShowTasks;for(const b of quickActions.querySelectorAll('button'))b.disabled=!allowed;
  const signature=JSON.stringify(formalTasks?[s.tasks,s.abilities,s.skills,s.fragments,s.collections.actions,overviewAcademy,taskFilter?.type?.value,taskFilter?.select.value,allowed]:s.tasks??{});
  if(signature!==taskSignature){
   taskSignature=signature;let accepted=0,completed=0;
   if(formalTasks&&taskDomain){
    const all=taskDomain.overview(s),type=frame?taskFilter.type?.value??'academy':'academy',chosen=all.filter(r=>type==='academy'?r.target.academyId===overviewAcademy:type==='fragment'?r.target.kind==='fragment':r.target.skillType===type);completed=all.filter(r=>r.status==='completed').length;accepted=all.filter(r=>r.status==='ongoing').length;
    taskSummary.textContent='全校任務 · 120 條路線／480 個目標 · 完成 '+completed+'／進行 '+accepted;
    renderTaskOverview(taskItems,chosen.map(r=>({...r,publisherLabel:r.publisher?taskDomain.npcs.find(n=>n.id===r.publisher)?.name:undefined})),{filter:taskFilter.select.value,state:s,enabled:allowed,onTrack:trackTask,immersive:Boolean(frame)});
   }else {
   taskItems.replaceChildren();for(const task of FIXTURE_TASKS){
    const t=s.tasks?.[task.id],isAccepted=Boolean(t?.accepted||Object.keys(t?.points??{}).length),done=task.pointIds.filter(p=>t?.points?.[p]?.status==='completed').length;
    if(isAccepted)accepted++;if(done===task.pointIds.length)completed++;
    const row=el('div','explore-task-row'),label=el('strong','',task.label),status=el('span','',!isAccepted?'可承接':done===task.pointIds.length?'已完成':'進行中');
    const count=el('span','',done+'／'+task.pointIds.length+' 步驟');
    row.dataset.taskId=task.id;row.dataset.taskStatus=!isAccepted?'available':done===task.pointIds.length?'completed':'ongoing';row.append(label,status,count);taskItems.append(row);
   }
   taskSummary.textContent='代表性任務・已承接 '+accepted+'／'+FIXTURE_TASKS.length+'、已完成 '+completed;
   }
  }
  activityView?.projectState?.(s);if(frame)frame.project({locationName:s.location.sceneId?nav?.getScene(s.location)?.label:mapName(s.location.mapId),state:s,tracked:Boolean(s.collections.actions?.ordered?.length||lastCompletedTarget),temporary:Boolean(tempIntent)});
  if(frame&&taskDomain)renderActions(s,allowed);
  if(taskGuide&&taskDomain&&!frame){const hint=canShowTasks?taskDomain.guidance(s):null;const completion=canShowTasks&&lastCompletedTarget?resolveCompletion(s,lastCompletedTarget):null;taskGuide.render({hint,completion,location:s.location,enabled:allowed,notice:guideNotice});}
  progressionPanel?.refresh();equipmentView?.refresh?.();appearanceView?.refresh?.();frame?.refreshPanelGuard?.();residencePortrait?.refresh?.(s);
  if(studyPlanner?.view&&frame?.getState().panel==='study-plan'){const sig=JSON.stringify([s.quotas.study.points,s.abilities,s.skills,s.contest.q,s.contest.used,s.collections.studyPlan,s.collections.studySummary]);if(sig!==studyPlanner.signature){studyPlanner.signature=sig;studyPlanner.view.refresh?.();}}

  if(formalTasks&&taskDomain){const actions=canShowTasks?taskDomain.locationActions(s):[],key=JSON.stringify([screen,actions]);directTasks.hidden=!actions.length;if(directSignature!==key){directSignature=key;directTasks.replaceChildren();sceneActionList?.replaceChildren();for(const a of actions){const b=button(a.label,()=>void launchActivity(a.type,activityContext(a)),'explore-btn explore-primary');b.dataset.explorationAction=a.pointId;(screen==='scene'&&sceneActionList?sceneActionList:directTasks).append(b);}}}
  const l=s.location;root.dataset.explorationLocation=l.mapId;root.dataset.explorationScene=l.sceneId??'';
  worldSelector?.project(l.mapId,{disabled:!allowed});selector.disabled=!canInteract()||screen!=='map'||dialogueOpen||saveOpen;
  travelBtn.disabled=selector.disabled||selector.value===l.mapId;
  saveBtn.disabled=pending||equipmentLocked()||!writable()||Boolean(s.activity||s.time.sleepNotice)||screen==='activity'||dialogueOpen;
  if((!writable()||s.activity||s.time.sleepNotice)&&saveOpen){if(frame?.getState().panel==='save')frame.closePanel({resume:false});else toggleSave(false);}
 }
 selector.addEventListener('change',refreshHeader);
 function scheduleRender(force=false){
  if(disposed||!initialized||pending)return;
  if(force)lastMapPose=null;
  if(renderScheduled)return;renderScheduled=true;
  queueMicrotask(()=>{renderScheduled=false;if(!disposed&&!pending)try{renderState()}catch(e){fail(e)}});
 }
 function revealGuide(){if(frame)return;requestAnimationFrame(()=>{if(disposed||!['map','scene'].includes(screen)||dialogueOpen||saveOpen||taskGuide?.root.hidden)return;taskGuide?.root.scrollIntoView({block:'start',behavior:'smooth'});});}
 function onChange(next){if(disposed)return;const before=snapshot?.state;const after=next?.state;const replaced=snapshot&&snapshot.fence!==next?.fence;let taskChanged=false;
 if(replaced){guideGeneration++;runtimeIntent=null;tempIntent=null;studyRunning=false;deferredStudyPause=null;guideWalkKey=null;guideNotice=null;pendingRewards=[];lastCompletedTarget=null;summaryDismissing=null;lastMapPose=null;npcKey='';taskSignature='';actionSignature='';mapEngine?.cancelNavigation();activityRequest=null;}
 if(formalTasks&&before&&after&&!replaced){const newly=Object.entries(after.tasks??{}).filter(([id,t])=>t.completed&&!before.tasks?.[id]?.completed);if(newly.length){if(frame){lastCompletedTarget=null;pendingRewards.push(...newly.map(([,t])=>t.targetId));}else lastCompletedTarget=(newly.find(([id])=>id===before.collections.trackedTask)??newly[0])[1].targetId;}taskChanged=Boolean(newly.length||after.collections.trackedTask&&JSON.stringify(before.tasks?.[after.collections.trackedTask])!==JSON.stringify(after.tasks?.[after.collections.trackedTask]));}snapshot=next;refreshHeader();scheduleRender();flushDeferredStudyPause();if(taskChanged&&['map','scene'].includes(screen))revealGuide();}

 function setMapSuspended(suspended,{music=false}={}){const panel=Boolean(frame?.getState().panel)&&screen==='map'&&!pending&&!dialogueOpen&&!saveOpen;mapEngine?.setSuspended(suspended||panel,{music,preserveIntent:panel})}
 async function run(job,{success,returnFocus=false}={}){
  if(disposed||pending)return null;
  pending=true;refreshHeader();setMapSuspended(true,{music:worldMusicSuppressed});
  let result=null;
  try{
   result=await job();
   if(result?.result?.result?.status==='blocked-by-sleep')announce('請先完成休眠確認。');
   else if(success)announce(success);
  }catch(e){fail(e)}
  finally{
   pending=false;refreshHeader();flushDeferredStudyPause();
   if(!disposed){
    if(screen==='map'&&!dialogueOpen&&!saveOpen&&writable()&&!state()?.activity&&!state()?.time?.sleepNotice)setMapSuspended(false);
    scheduleRender();
    if(returnFocus)transferLabel.querySelector('select')?.focus();
   }
  }
  return result;
 }
 function showTaskOverview(academyId,targetId){
  if(!formalTasks||!canInteract()||dialogueOpen||saveOpen||!['map','scene'].includes(screen))return false;
  const id=academyId??overviewAcademy;
  if(/^\d{2}$/.test(id)&&Number(id)>=1&&Number(id)<=40){overviewAcademy=id;academyPicker.value=id;if(targetId&&taskFilter?.select){taskFilter.select.value='all';}if(academyId&&taskFilter?.type){taskFilter.type.value='academy';taskFilter.type.dispatchEvent(new Event('change'));}taskSignature='';}
  taskProgress.open=true;refreshHeader();if(frame)frame.openPanel('tasks');else taskProgress.scrollIntoView({block:'start',behavior:'smooth'});
  if(targetId)requestAnimationFrame(()=>{const row=[...taskItems.querySelectorAll('[data-target-id]')].find(n=>n.dataset.targetId===targetId);if(row){const parent=row.closest('details');if(parent)parent.open=true;row.scrollIntoView({block:'center'});row.querySelector('button')?.focus({preventScroll:true});}});return true;
 }
 function flushDeferredStudyPause(){
  const id=deferredStudyPause,p=state()?.collections.studyPlan;
  if(!id)return;if(p?.id!==id||p.status!=='running'||p.activeBatchId){deferredStudyPause=null;return;}
  if(disposed||document.hidden||!canInteract())return;
  deferredStudyPause=null;
  try{void service.command('study-plan-pause',{id},d=>{if(d.collections.studyPlan?.id===id&&!d.collections.studyPlan.activeBatchId)pauseStudyPlan(d,id);}).then(()=>{if(!disposed&&!studyRunning&&state()?.collections.studyPlan?.id===id&&state().collections.studyPlan.status==='running')deferredStudyPause=id;}).catch(e=>{if(!disposed&&!studyRunning)deferredStudyPause=id;if(!document.hidden)fail(e);});}catch(e){if(!disposed&&!studyRunning)deferredStudyPause=id;if(!document.hidden)fail(e);}
 }
 function pauseAction({clearTemp=false}={}){
  const p=state()?.collections.studyPlan;
  if(p&&!p.activeBatchId&&p.status==='running')deferredStudyPause=p.id;
  guideGeneration++;guideWalkKey=null;guideNotice=null;runtimeIntent=null;studyRunning=false;mapEngine?.cancelNavigation();
  if(clearTemp)tempIntent=null;
  refreshHeader();flushDeferredStudyPause();
 }
 function currentGuideActions(s=state()){return (s?.collections?.actions?.ordered??[]).flatMap(row=>row.kind==='task'?(taskDomain.guidance(s,row.id)?.actions??[]):[]);}
 // Compact rows are native, whole-row controls. An ambiguous task row opens
 // the existing full action view; it never picks a branch on the player's behalf.
 function actionRowControl(title,status,subtitle,fn,{className='',ariaLabel=null,detail=null}={}){
  const b=button('',fn,'explore-action-control '+className),top=el('span','explore-action-top');
  top.append(el('strong','explore-action-title',title),el('span','explore-action-status',status));b.append(top);
  if(subtitle)b.append(el('span','explore-action-subtitle',subtitle));
  if(detail)b.append(el('span','explore-action-detail',detail));
  if(ariaLabel)b.setAttribute('aria-label',ariaLabel);
  b.title=[title,status,subtitle,detail].filter(Boolean).join(' · ');return b;
 }
 function openActionChoices(id){
  if(!frame||!canInteract())return false;const opened=frame.setTrackExpanded?.(true);
  if(opened)requestAnimationFrame(()=>{const row=[...actionListHost.querySelectorAll('[data-action-id]')].find(n=>n.dataset.actionId===id);row?.scrollIntoView({block:'nearest'});});
  return opened;
 }
 function renderActions(s,enabled){
  const ordered=s.collections.actions?.ordered??[],selected=s.collections.actions?.selected,rows=ordered.map((row,index)=>({row,index,hint:row.kind==='task'?taskDomain.guidance(s,row.id):null})).filter(x=>x.row.kind==='study'||x.hint);
  rows.sort((a,b)=>Number(b.row.kind===selected?.kind&&b.row.id===selected?.id)-Number(a.row.kind===selected?.kind&&a.row.id===selected?.id)||Number(b.hint?.actions.some(x=>x.kind==='report'))-Number(a.hint?.actions.some(x=>x.kind==='report'))||a.index-b.index);
  const signature=JSON.stringify([rows.map(x=>[x.row,x.hint]),s.collections.studyPlan,tempIntent,selected,runtimeIntent,guideNotice,enabled,screen]);if(signature===actionSignature)return;actionSignature=signature;
  const scrollHost=actionListHost.parentElement,scroll=scrollHost?.scrollTop??0,expandedBody=frame?.getState().trackExpanded?actionListHost.closest('.imm-dialog-body'):null,expandedScroll=expandedBody?.scrollTop??0;actionListHost.replaceChildren();
  for(const {row,hint} of rows){const card=el('section','explore-action-row'),active=selected?.kind===row.kind&&selected?.id===row.id;card.dataset.active=String(active);card.dataset.actionId=row.id;card.dataset.actionKind=row.kind;
   if(row.kind==='study'){
    const p=s.collections.studyPlan;if(!p)continue;
    const b=actionRowControl('研習 '+p.done+'/'+totalStudyPlan(p),studyRunning?'進行中':'待繼續','',()=>void continueStudy(p.id),{className:'explore-action-main',ariaLabel:'繼續研習行程',detail:active?guideNotice:null});b.disabled=!enabled;card.append(b);
   }else{
    const status=runtimeIntent?.kind==='task'&&runtimeIntent.id===row.id?'前往中':hint.accepted?hint.progress.done+'/'+hint.progress.total:'未承接';
    const choices=hint.actions,only=choices.length===1?choices[0]:null,direct=only&&only.level!=='clue'&&!only.blockedReason;
    const describe=a=>a.level==='clue'?a.clue:a.level==='range'?mapName(a.academy):mapName(a.mapId)+' · '+(a.npc?.name??a.point?.name??a.sceneLabel??'');
    if(direct){const detail=describe(only),b=actionRowControl(hint.title,status,only.label,()=>void navigateGuide(only),{className:'explore-action-main',ariaLabel:only.label+' · '+detail,detail:[detail,active?guideNotice:null].filter(Boolean).join(' · ')});b.dataset.actionKey=only.actionKey;b.disabled=!enabled;card.append(b);}
    else{
     const subtitle=choices.length>1?choices.length+' 個目標 · 選擇':only?.blockedReason?'條件不足 · 查看':only?.level==='clue'?'依線索探索 · 查看':'查看任務';
     const compact=actionRowControl(hint.title,status,subtitle,()=>openActionChoices(row.id),{className:'explore-action-compact-multiple'});compact.disabled=!enabled;card.append(compact);
     const full=el('div','explore-action-expanded'),heading=el('div','explore-action-top');heading.append(el('strong','explore-action-title',hint.title),el('span','explore-action-status',status));full.append(heading);
     if(active&&guideNotice)full.append(el('small','explore-action-detail',guideNotice));
     for(const a of choices){const detail=describe(a),b=actionRowControl(a.label,a.level==='clue'?'線索':'',detail,()=>void navigateGuide(a),{className:'explore-action-branch',ariaLabel:a.label+' · '+detail,detail:a.blockedReason??null});b.dataset.actionKey=a.actionKey;b.disabled=!enabled||Boolean(a.blockedReason)||a.level==='clue';full.append(b);}
     if(!choices.length)full.append(el('small','explore-action-detail','目前沒有可進行的目標。'));
     card.append(full);
    }
   }
   actionListHost.append(card);
  }
  if(frame?.temporaryContent){frame.temporaryContent.replaceChildren();if(tempIntent){const card=el('section','explore-action-row'),status=runtimeIntent?.kind==='temporary'?'前往中':'等待繼續';const b=actionRowControl('前往 '+tempIntent.label,status,'',()=>void continueTemporary(),{className:'explore-action-main',ariaLabel:'前往 '+tempIntent.label+' · '+status}),x=button('×',()=>pauseAction({clearTemp:true}),'explore-action-cancel');x.setAttribute('aria-label','取消前往 '+tempIntent.label);b.disabled=!enabled;card.append(b,x);frame.temporaryContent.append(card);}}
  if(scrollHost)scrollHost.scrollTop=scroll;if(expandedBody)expandedBody.scrollTop=expandedScroll;
 }
 async function trackTask(id){
  if(!id||!formalTasks||!canInteract()||dialogueOpen||saveOpen)return false;
  const h=taskDomain.guidance(state(),id);if(!h)return false;
  if(h.actions.length===1)return navigateGuide(h.actions[0]); // explicit single legal action
  pauseAction({clearTemp:true});const out=await run(()=>service.command('task-track',{taskId:id},d=>{if(d.collections.studyPlan)pauseStudyPlan(d,d.collections.studyPlan.id);taskDomain.track(d,id);}));if(out&&frame){frame.closePanel({resume:false});frame.setTrackExpanded?.(true);}return Boolean(out);
 }
 function resolveCompletion(s,id){
  const all=taskDomain.overview(s),r=all.find(x=>x.target.id===id);
  if(!r||r.status!=='completed')return null;
  const next=all.find(x=>x.target.abilityId===r.target.abilityId&&x.target.stage===r.target.stage+1);
  return {title:taskDomain.definitions.find(x=>x.targetId===id)?.title??r.target.name,target:r.target,next:next??null};
 }
 async function returnToMap(){
  if(!canInteract()||dialogueOpen||saveOpen||screen!=='scene')return false;
  const receipt=await run(async()=>{const result=await nav.exitScene();lastMapPose=null;return result},{success:'已回到地圖。'});return Boolean(receipt&&!currentLocation()?.sceneId&&!state()?.time.sleepNotice);
 }
 async function waitForMap(dest,gen, npcId=null){
  const deadline=performance.now()+18000;
  while(!disposed&&guideGeneration===gen&&performance.now()<deadline){
   const m=mapEngine?.getStats();if(m?.ready&&m.mapId===dest&&(!npcId||m.worldNpcs?.some(n=>n.id===npcId))&&canInteract()&&screen==='map'&&!frame?.getState().panel)return true;
   await new Promise(r=>setTimeout(r,80));
  }return false;
 }
 function routeFailed(gen,text,{temporary=false}={}){
  if(gen!==guideGeneration||disposed)return false;
  runtimeIntent=null;guideWalkKey=null;
  if(temporary){announce(text);refreshHeader();}else announceGuide(text);
  return false;
 }
 async function navigateGuide(a){
  if(!canInteract()||dialogueOpen||saveOpen||!formalTasks||a.level==='clue'||a.blockedReason)return false;
  const live=taskDomain.guidance(state(),a.taskId)?.actions.find(q=>q.actionKey===a.actionKey);if(!live)return false;
  pauseAction({clearTemp:true});const gen=guideGeneration;
  if(frame?.getState().panel)frame.closePanel({resume:false});frame?.setTrackExpanded?.(false);
  const result=await run(()=>service.command('task-track',{taskId:a.taskId,actionKey:a.actionKey},d=>{if(d.collections.studyPlan)pauseStudyPlan(d,d.collections.studyPlan.id);taskDomain.track(d,a.taskId,a.actionKey)}));
  const current=()=>!disposed&&guideGeneration===gen&&taskDomain.guidance(state(),a.taskId)?.actions.some(q=>q.actionKey===a.actionKey)&&!state()?.time.sleepNotice;
  if(!result||!current())return false;
  runtimeIntent={kind:'task',id:a.taskId,key:a.actionKey,mapId:live.mapId??live.academy,npcId:live.npc?.id,pointId:live.point?.id,doorId:live.doorId,sceneId:live.sceneId,gen};
  if(screen==='scene'){if(currentLocation()?.sceneId===live.sceneId){pauseAction();return launchExactScene(live)}if(!await returnToMap())return routeFailed(gen,'未能返回探索地圖，任務已保留，可再試。');if(!current())return false;}
  const dest=live.level==='range'?live.academy:live.mapId;
  if(dest!==mapId()){if(!await requestTravel(dest,{preserveGuide:true}))return routeFailed(gen,'未能抵達目的學院，任務已保留，可再試。');if(!current())return false;}
  if(live.level==='range'){runtimeIntent=null;announceGuide('已抵達目的學院，請依線索尋找。');return true;}
  if(!await waitForMap(dest,gen,live.npc?.id))return routeFailed(gen,'地圖或人物尚未就緒，任務已保留，可再試。');if(!current())return false;
  const okay=live.npc?mapEngine.goNpc(live.npc.id):live.point?mapEngine.goWorldPoint(live.point):mapEngine.goDoor(live.doorId);
  if(!okay)runtimeIntent=null;announceGuide(okay?'正在前往 '+(live.npc?.name??live.point?.name??live.sceneLabel)+'。':'暫時找不到路，請再試。');return okay;
 }
 function launchExactScene(live){const rows=taskDomain.locationActions(state());const a=rows.find(x=>taskActionKey(x)===live.actionKey);if(a)return launchActivity(a.type,activityContext(a));}
 async function waitPresentation(gen=guideGeneration){
  const deadline=performance.now()+18000;while(!disposed&&gen===guideGeneration&&performance.now()<deadline){if(['map','scene'].includes(screen)&&!frame?.getState().transition&&canInteract())return true;await new Promise(r=>setTimeout(r,60));}return false;
 }
 async function guideStudy(target){
  if(!await waitPresentation()||!canInteract()||dialogueOpen||saveOpen)return false;
  if(!frame||!studyPlanner)return false;
  if(frame.getState().panel)frame.closePanel({resume:false});
  studyPlanner.view?.dispose?.();studyPlanner.host.replaceChildren();
  studyPlanner.view=mountStudyPlanner(studyPlanner.host,{getState:state,onDue:()=>service.checkpoint(),initialTarget:typeof target==='object'?target:null,onConfirm:async segments=>{const id=crypto.randomUUID();const out=await run(()=>service.command('study-plan-confirm',{id,segments},s=>confirmStudyPlan(s,{id,segments})));if(out&&state()?.collections.studyPlan?.id===id){if(!document.hidden&&!navigator.connection?.saveData&&!['2g','slow-2g'].includes(navigator.connection?.effectiveType))void loadActivityModule().catch(()=>{});frame.closePanel({resume:false});if(document.hidden){deferredStudyPause=id;return;}await continueStudy(id);}},onCancelPlan:async id=>{pauseAction();await run(()=>service.command('study-plan-cancel',{id},s=>cancelStudyPlan(s,id)));frame.closePanel();showStudySummary();},onResumePlan:async id=>{frame.closePanel({resume:false});await continueStudy(id);}});
  studyPlanner.signature=JSON.stringify([state().quotas.study.points,state().abilities,state().skills,state().contest.q,state().contest.used,state().collections.studyPlan,state().collections.studySummary]);return frame.openPanel('study-plan');
 }
 async function continueStudy(id){
  if(!canInteract()||state()?.collections.studyPlan?.id!==id)return false;
  pauseAction({clearTemp:true});deferredStudyPause=null;const gen=guideGeneration;
  if(frame?.getState().panel)frame.closePanel({resume:false});frame?.setTrackExpanded?.(false);
  const out=await run(()=>service.command('study-plan-resume',{id},s=>{resumeStudyPlan(s,id);s.collections.actions.selected={kind:'study',id};s.collections.trackedTask=null;}));
  if(!out||gen!==guideGeneration||state()?.time.sleepNotice||document.hidden){if(state()?.collections.studyPlan?.id===id&&!state().collections.studyPlan.activeBatchId){deferredStudyPause=id;flushDeferredStudyPause();}return false;}
  studyRunning=true;return advanceStudy(gen);
 }
 async function advanceStudy(gen=guideGeneration){
  const batch=nextStudyBatch(state());if(!studyRunning||!batch||gen!==guideGeneration||!canInteract())return false;
  const stop=(message)=>{if(gen===guideGeneration){pauseAction();announceGuide(message);}return false;};
  if(document.hidden)return stop('研習行程已暫停，返回後可繼續。');
  const quota=state().quotas.study;if(quota.points<batch.count)return stop('下一批需要 '+batch.count+' 點研習額度，目前 '+quota.points+' 點；下一點 '+formatQuotaRemaining(quota.remainingMs)+' 後恢復。');
  const dest='academy-'+batch.academyId;
  runtimeIntent={kind:'study',id:batch.planId,mapId:dest,sceneId:batch.sceneId,gen};
  if(currentLocation()?.sceneId===batch.sceneId&&mapId()===dest){
   if(screen!=='scene')renderState();
   if(sceneSurface)await sceneSurface.ready;
   if(!studyRunning||guideGeneration!==gen||!canInteract()||currentLocation()?.sceneId!==batch.sceneId)return false;
   if(document.hidden)return stop('研習行程已暫停，返回後可繼續。');
   const id=crypto.randomUUID();activityRequest={type:'study',context:activityContext({freshPlanBatch:true})};const out=await run(()=>service.command('study-plan-batch',{planId:batch.planId},s=>startStudyPlanBatch(s,{planId:batch.planId,activityId:id,gender:s.settings.exploreGender??'male'})));if(state()?.activity?.id!==id){activityRequest=null;return stop('尚無法開始下一批研習，行程已保留。');}return Boolean(out&&state()?.activity?.id===id);
  }
  if(currentLocation()?.sceneId&&(!await returnToMap()||gen!==guideGeneration))return stop('尚無法返回探索，研習行程已保留。');
  if(mapId()!==dest&&(!await requestTravel(dest,{preserveGuide:true})||gen!==guideGeneration))return stop('尚無法抵達研習學院，行程已保留。');
  if(!await waitForMap(dest,gen)||!studyRunning)return stop('未能抵達研習學院，行程已保留。');
  const scene=nav.getScene({mapId:dest,sceneId:batch.sceneId});if(!scene)return stop('研習場景暫時無法進入，行程已保留。');
  runtimeIntent.doorId=scene.doorId;return mapEngine.goDoor(scene.doorId)||stop('暫時找不到前往研習場景的路，行程已保留。');
 }
 async function guideCompetition({direct=false}={}){if(direct&&nav.getScene(currentLocation())?.doorId==='contest')return launchActivity('contest',activityContext());return startTemporary({mapId:'radial',doorId:'contest',label:'競賽館',...(direct?{activityType:'contest'}:{})});}
 async function guideWorkshop(){if(!canInteract())return false;if(nav.getScene(currentLocation())?.doorId==='workshop')return frame?.openPanel('equipment-workshop');return startTemporary({mapId:'radial',doorId:'workshop',label:'工坊',panelId:'equipment-workshop'});}
 async function startTemporary(target){if(!canInteract())return false;pauseAction({clearTemp:true});tempIntent=target;refreshHeader();return continueTemporary();}
 async function continueTemporary(){
  if(!tempIntent||!canInteract())return false;
  const target=tempIntent;pauseAction();const gen=guideGeneration;runtimeIntent={kind:'temporary',...target,gen};
  if(frame?.getState().panel)frame.closePanel({resume:false});frame?.setTrackExpanded?.(false);
  const failed=()=>routeFailed(gen,'暫時無法前往目的地，已保留，可再試。',{temporary:true});
  if(currentLocation()?.sceneId&&(!await returnToMap()||gen!==guideGeneration))return failed();
  if(target.mapId!==mapId()&&(!await requestTravel(target.mapId,{preserveGuide:true})||gen!==guideGeneration))return failed();
  if(!await waitForMap(target.mapId,gen))return failed();
  const okay=target.npcId?mapEngine.goNpc(target.npcId):target.point?mapEngine.goWorldPoint(target.point):mapEngine.goDoor(target.doorId);
  return okay||failed();
 }
 function onPose(pose){
  if(!nav||screen!=='map'||dialogueOpen||saveOpen||pending||!canInteract())return;
  try{nav.savePose(pose)}catch(e){fail(e)}
 }
 function ensureMap(location){
  const key=location.mapId;
  if(!mapEngine){
   selector.value=key;
   mapEngine=createCityWorkshop({container:mapHost,repoBase,assetBase,releaseInfo,cityAudio:worldAudio,exploration:{location,sharedControls:Boolean(frame),gender:state()?.settings?.exploreGender,
    suspended:!writable(),onPose,onManualNavigate:()=>{pauseAction()},onNamedNavigate:target=>{void startTemporary(target);return true;},onWorldPoint:(point,pose)=>void requestWorldPoint(point,pose),onTravel:id=>void requestTravel(id),onDoor:(door,pose)=>void requestDoor(door,pose),onNpc:(npc,pose)=>void requestNpc(npc,pose)
   }});
   if(frame)mapEngine.mountMapPanel(localMapPanel,()=>{if(frame.getState().panel==='map')frame.closePanel({resume:false})});
   lastMapPose=key;
  }else if(lastMapPose!==key){
   selector.value=key;
   if(!mapEngine.applyLocation(location))throw Error('正式探索位置無法還原');
   lastMapPose=key;
  }
  if(state()?.settings?.exploreGender)mapEngine?.setSavedGender?.(state().settings.exploreGender);renderEntrances(key);void refreshNpcList(location);
  setMapSuspended(!writable()||dialogueOpen||saveOpen||pending);
 }
 let entrancesFor='';
 function renderEntrances(key){
  if(frame||entrancesFor===key)return;entrancesFor=key;entranceList.replaceChildren();
  for(const door of getWorldMap(key).doors){
   const b=button(door.label,()=>{if(!canInteract()||saveOpen||dialogueOpen)return;void startTemporary({mapId:key,doorId:door.id,label:door.label})});
   b.dataset.explorationEntrance=door.id;entranceList.append(b);
  }
 }
 async function refreshNpcList(location){
  const signature=location.mapId+'|'+JSON.stringify(formalTasks?[state()?.tasks,state()?.abilities,state()?.skills,state()?.fragments,state()?.collections.trackedTask]:state()?.tasks??{});
  if(signature===npcKey)return;npcKey=signature;
  const token=++npcGeneration;npcList.replaceChildren(el('span','explore-muted','載入人物…'));
  try{
   const data=await nav.getNpcs(location);
   if(disposed||token!==npcGeneration||screen!=='map'||mapId()!==location.mapId){if(token===npcGeneration)npcKey='';return;}
   const projected=frame&&formalTasks?data.map(n=>({...n,marker:taskMarkerForNpc(n,state())})):data;
   npcs=projected;mapEngine?.setWorldNpcs(projected.map(n=>({...n,hasTasks:Boolean(n.marker)})));if(frame&&taskDomain?.mapMarkers)mapEngine?.setTaskMarkers?.(taskDomain.mapMarkers(state(),location.mapId));npcList.replaceChildren();
   if(!data.length){npcList.append(el('p','explore-muted',formalEntry?'附近暫無可互動人物。':location.mapId==='radial'?'附近暫無可互動人物。':'附近暫無可互動人物。'));return;}
   for(const npc of projected){
    const mark=frame?TASK_MARKERS[npc.marker]:null;const text=(mark?mark.glyph+' ':'')+npc.name+(mark?' ・'+mark.label:npc.marker==='available'?' ・可互動任務':' ・對話');
    const b=button(text,()=>{if(!canInteract()||dialogueOpen||saveOpen)return;void startTemporary({mapId:npc.mapId,npcId:npc.id,label:npc.name})});
    b.dataset.explorationNpc=npc.id;npcList.append(b);
   }
  }catch(e){if(!disposed&&token===npcGeneration){npcKey='';npcList.replaceChildren(el('p','explore-muted','人物資料暫未載入。'));fail(e)}}
 }
 async function requestTravel(id,{preserveGuide=false}={}){
  if(!preserveGuide)pauseAction({clearTemp:true});
  if(frame?.getState().panel)frame.closePanel({resume:false});
  if(!canInteract()||dialogueOpen||saveOpen||!id||id===mapId()||currentLocation()?.sceneId)return;
  const receipt=await run(async()=>{const out=await nav.travel(id);lastMapPose=null;npcKey='';return out},{success:preserveGuide&&frame?null:'已抵達 '+mapName(id)+'。'});return Boolean(receipt&&mapId()===id&&!currentLocation()?.sceneId&&!state()?.time.sleepNotice);
 }
 async function requestDoor(door,pose){
  const intent=runtimeIntent;if(intent?.doorId===door.id&&intent.mapId===pose.mapId&&intent.gen===guideGeneration&&intent.kind==='temporary'){tempIntent=null;runtimeIntent=null;}guideWalkKey=null;guideNotice=null;if(!canInteract()||dialogueOpen||saveOpen)return;
  if(getWorldMap(mapId()).kind==='academy'&&door.kind==='exit'){
   if(frame)frame.openPanel('world');else transferLabel.scrollIntoView({block:'nearest'});selector.focus();announce('已抵達學院對外入口，選擇下一個探索地點。');return;
  }
  await run(()=>nav.enterScene(door.id,pose),{success:'已進入 '+door.label+'。'});
  if(intent?.kind==='temporary'&&intent.panelId&&intent.gen===guideGeneration&&intent.mapId===pose.mapId&&intent.doorId===door.id&&nav.getScene(currentLocation())?.doorId===door.id&&await waitPresentation(intent.gen))return frame?.openPanel(intent.panelId);
  if(intent?.kind==='temporary'&&intent.activityType&&intent.gen===guideGeneration&&intent.mapId===pose.mapId&&intent.doorId===door.id&&nav.getScene(currentLocation())?.doorId===door.id&&await waitPresentation(intent.gen))return launchActivity(intent.activityType,activityContext());
  if(intent&&intent.gen===guideGeneration&&intent.doorId===door.id&&currentLocation()?.sceneId===intent.sceneId&&!state()?.time.sleepNotice){if(intent.kind==='study')await advanceStudy(intent.gen);else if(intent.kind==='task'){const live=taskDomain.guidance(state(),intent.id)?.actions.find(a=>a.actionKey===intent.key);runtimeIntent=null;if(live)launchExactScene(live);}}
 }
 async function requestWorldPoint(point,pose){
  if(!formalTasks||!canInteract()||dialogueOpen||saveOpen||screen!=='map')return;guideNotice=null;
  await run(async()=>{nav.savePose(pose);await service.flushLocation();const rows=taskDomain.locationActions(state());const intent=runtimeIntent;if(intent?.kind==='temporary'&&intent.gen===guideGeneration&&intent.point?.id===point.id&&intent.mapId===pose.mapId){tempIntent=null;runtimeIntent=null;}if(!rows.length)return;if(intent?.kind==='task'&&intent.gen===guideGeneration&&intent.pointId===point.id&&intent.mapId===pose.mapId){const a=rows.find(x=>taskActionKey(x)===intent.key);runtimeIntent=null;if(a){activityRequest={type:a.type,context:activityContext(a)};return;}}openDialogue({npc:{name:point.name},dialogue:point.description??'你已抵達指定地點。',actions:rows});});
 }
 async function requestNpc(npc,pose){
  guideWalkKey=null;if(!canInteract()||dialogueOpen||saveOpen)return;
  await run(async()=>{
   const intent=runtimeIntent,matched=intent?.gen===guideGeneration&&intent.mapId===pose.mapId&&intent.npcId===npc.id;
   const result=await nav.interactNpc(npc.id,pose,{requestedActionKey:matched&&intent.kind==='task'?intent.key:null});if(!result)return;guideNotice=null;
   if(matched){runtimeIntent=null;if(intent.kind==='temporary')tempIntent=null;}
   const presentation=result.presentation,a=presentation.action;
   if(presentation.kind==='task-opening'&&a){openTaskOpening(a,result);return;}
   if(presentation.kind==='activity'&&a){activityRequest={type:a.type,context:activityContext(a,result.dialogue,npc)};return;}
   openDialogue(a?{...result,actions:[a]}:result);
  });
 }
 // A fixed conversation may open beside a camera-clamped entrance. Choose
 // the unobstructed edge using the actual map camera and speaker position;
 // never move the player, camera, or fixed NPC to make room for dialogue.
 let dialogueNpc=null,dialogueResizeObserver=null,dialoguePlacementFrame=0;
 function stopDialoguePlacement(){
  dialogueResizeObserver?.disconnect();dialogueResizeObserver=null;dialogueNpc=null;
  if(dialoguePlacementFrame)cancelAnimationFrame(dialoguePlacementFrame);dialoguePlacementFrame=0;
  delete dialogueHost.dataset.placement;
 }
 function placeDialogue(){
  if(disposed||!frame||!dialogueOpen||dialogueHost.hidden||!dialogueNpc)return;
  const m=mapEngine?.getStats(),canvas=mapHost.querySelector('.city-canvas');
  if(!m?.camera||!canvas||!Number.isFinite(dialogueNpc.x)||!Number.isFinite(dialogueNpc.y))return;
  const b=canvas.getBoundingClientRect(),c=m.camera,size=Number(m.config?.size)||80;
  const px=b.left+(dialogueNpc.x-c.x)*c.scale,py=b.top+(dialogueNpc.y-c.y)*c.scale;
  const speaker={left:px-size/2,right:px+size/2,top:py-size-28,bottom:py+4};
  const overlap=r=>Math.max(0,Math.min(r.right,speaker.right)-Math.max(r.left,speaker.left))*Math.max(0,Math.min(r.bottom,speaker.bottom)-Math.max(r.top,speaker.top));
  // Both candidate rectangles are measured synchronously before paint. This
  // respects actual safe area, translated content height and current viewport.
  dialogueHost.dataset.placement='bottom';const bottom=overlap(dialogueHost.getBoundingClientRect());
  if(bottom<=0)return;
  dialogueHost.dataset.placement='top';const top=overlap(dialogueHost.getBoundingClientRect());
  if(top>=bottom)dialogueHost.dataset.placement='bottom';
 }
 function startDialoguePlacement(npc){
  stopDialoguePlacement();if(!frame||!npc)return;dialogueNpc=npc;placeDialogue();
  if(typeof ResizeObserver!=='undefined'){
   dialogueResizeObserver=new ResizeObserver(()=>{if(!dialoguePlacementFrame)dialoguePlacementFrame=requestAnimationFrame(()=>{dialoguePlacementFrame=0;placeDialogue()})});
   dialogueResizeObserver.observe(root);dialogueResizeObserver.observe(dialogueHost);
  }
 }
 function openDialogue(result){
  if(formalTasks&&result.actions?.length===1&&result.actions[0].type==='task-accept'){openTaskOpening(result.actions[0],result);return;}
  dialogueOpen=true;dialogueHost.hidden=false;dialogueHost.replaceChildren();
  const h=el('div','explore-dialogue-top');h.append(el('h3','',result.npc.name),button('返回探索',()=>closeDialogue()));dialogueHost.append(h,el('p','explore-story',result.dialogue||'你好，今天也請自由探索學院。'));
  for(const a of result.actions??[]){
   const b=button(a.label,()=>chooseNpcAction(a,result),'explore-btn explore-primary');
   b.dataset.explorationAction=a.pointId;dialogueHost.append(b);
  }
  setMapSuspended(true);refreshHeader();startDialoguePlacement(result.npc);dialogueHost.querySelector('button')?.focus({preventScroll:true});dialogueHost.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 function chooseNpcAction(a,result){
  if(formalTasks&&a.type==='task-accept'){openTaskOpening(a,result);return;}
  if(formalTasks&&['task-item','task-report'].includes(a.type)){closeDialogue(false);void run(async()=>{const receipt=await controller.taskInteraction(a);const granted=receipt?.result?.result?.acquired??[];if(!frame||!granted.length)announce(a.label+'已完成'+(granted.length?'，已取得 '+granted.map(g=>{const target=taskDomain.overview(state()).find(r=>r.target.id===g.targetId)?.target;return (target?.name??'對應能力')+' '+['','I','II','III','IV'][g.stage]+(g.kind==='fragment'?'碎片':'階')}).join('、')+'。可查看下一階開放條件。':''));return receipt;});return;}
  closeDialogue(false);void launchActivity(a.type,activityContext(a,result.dialogue,result.npc));
 }
 function openTaskOpening(a,result){
  dialogueOpen=true;dialogueHost.hidden=false;dialogueHost.replaceChildren();dialogueHost.append(el('h3','',result.npc.name),el('p','explore-story',a.opening),
   button('繼續',()=>{closeDialogue(false);void run(()=>controller.acceptTask({taskId:a.taskId,npcId:a.npcId}),{success:'已承接：'+a.taskLabel+'。'});},'explore-btn explore-primary'),button('返回探索',()=>closeDialogue()));
  setMapSuspended(true);refreshHeader();startDialoguePlacement(result.npc);dialogueHost.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 function closeDialogue(resume=true){
  stopDialoguePlacement();dialogueOpen=false;dialogueHost.hidden=true;dialogueHost.replaceChildren();if(resume)setMapSuspended(!writable());refreshHeader();
 }
 function activityContext(extra={},dialogue='',npc=null){
  const academyId=mapId().startsWith('academy-')?mapId().slice(-2):'01';
  return {academyId,gender:mapEngine?.getStats()?.config?.gender??'male',...extra,dialogue,npcName:npc?.name??null};
 }
 function dismissScene(){
  sceneJob?.cancel();sceneJob=null;sceneSurface?.dispose();sceneSurface=null;residencePortrait?.dispose?.();residencePortrait=null;residencePath=null;sceneActionList=null;directSignature='';sceneHost.replaceChildren();sceneHost.hidden=true;sceneHost.removeAttribute('data-exploration-scene-view');
 }
 let displayedScene='';
 function renderScene(location){
  const base=nav.getScene(location);if(!base)throw Error('已保存場景不存在');
  const s=formalTasks&&base.doorId==='residence'?resolveOwnedResidenceScene(base,state()):base;
  if(screen==='scene'&&displayedScene===s.id&&sceneSurface){
   if(s.doorId==='residence'&&residencePath!==s.scenePath){
    sceneSurface.dispose();sceneSurface=createSceneSurface({host:sceneHost,descriptor:s,repoBase,assetBase,indexes,signal:abort.signal,onError:()=>{}});residencePath=s.scenePath;
   }
   residencePortrait?.refresh?.(state());return;
  }
  screenShow('scene');setMapSuspended(true);npcKey='';displayedScene=s.id;dismissScene();sceneHost.hidden=false;sceneHost.dataset.explorationSceneView=s.id;
  const head=el('header','explore-scene-head'),title=el('div');title.append(el('p','explore-kicker',s.kind==='academy-scene'?plainName(getWorldMap(s.mapId).label):'萬道廣場'),el('h3','',s.label));
  const ret=button('返回',()=>frame?void frame.back():void run(async()=>{const out=await nav.exitScene();lastMapPose=null;return out},{success:'已回到進入場景前的位置及方向。'}));
  ret.dataset.explorationReturn='true';head.append(title,ret);sceneHost.append(head);
  sceneSurface=createSceneSurface({host:sceneHost,descriptor:s,repoBase,assetBase,indexes,signal:abort.signal,onError:()=>{}});
  if(formalTasks&&s.doorId==='residence'){residencePath=s.scenePath;residencePortrait=mountResidencePortrait({host:sceneHost,state:state(),assetBase});}
  if(frame){const job=frame.beginTransition('scene',{fast:studyRunning});sceneJob=job;void sceneSurface.ready.then(()=>{if(!disposed&&job.isCurrent()){job.commit();sceneJob=null;showStudySummary()}});}
  const actions=el('div','explore-scene-actions');sceneActionList=el('div','explore-route-list');sceneHost.append(actions);actions.append(sceneActionList);directSignature='';
  const offer=(type,label,ctx={})=>{const b=button(label,()=>void launchActivity(type,activityContext(ctx)),'explore-btn explore-primary');b.dataset.explorationAction=type;actions.append(b)};
  if(s.isStudyBackground){actions.append(el('p','explore-muted','研習可提升本院對應的能力。'));if(frame&&formalTasks){const b=button('規劃研習',()=>void guideStudy(),'explore-btn explore-primary');b.dataset.explorationAction='study';actions.append(b);}else offer('study','開始研習');}
  else if(s.kind==='hall'){
   if(s.doorId==='contest'){actions.append(el('p','explore-muted','每日 13 項競賽，每項可參加一次。'));offer('contest','參加校內競賽');}
   else if(s.doorId==='battle'){actions.append(el('p','explore-muted','每天最多通過 10 個新關卡，失敗可免費重試。'));offer('off-campus','挑戰校外戰鬥');}
   else if(s.doorId==='library'){offer('chronicle','閱讀紀事錄');}
   else if(frame&&formalTasks&&s.doorId==='workshop'){const b=button('裝備工坊',()=>frame.openPanel('equipment-workshop'),'explore-btn explore-primary');b.dataset.explorationAction='equipment-workshop';actions.append(b);}
   else if(frame&&formalTasks&&['shop','residence'].includes(s.doorId)){for(const [kind,label] of s.doorId==='shop'?[['outfit','購買造型'],['residence','購買住宅'],['gender','變更性別']]:[['outfit','更換造型'],['residence','更換住宅']]){const b=button(label,()=>{hallAppearanceKind=kind;frame.openPanel('appearance-hall');},'explore-btn explore-primary');b.dataset.explorationAction='appearance-'+kind;actions.append(b);}}
   else if(s.doorId==='activity'){actions.append(el('p','explore-muted','研習、競賽、校外戰鬥與任務分別使用各自的額度。前往對應院所或館舍開始活動。'));}
   else actions.append(el('p','explore-muted','此館其他功能尚未開放。'));
  }else actions.append(el('p','explore-muted','在此可自由觀賞場景。'));
  actions.append(sceneActionList);refreshHeader();if(!frame)sceneHost.scrollIntoView({block:'start',behavior:'smooth'});
 }
 async function destroyActivity(){
  transitionJob?.cancel();transitionJob=null;const epoch=activityEpoch,v=activityView;activityView=null;activityMounting=false;
  if(v)await v.dispose?.();
  // A slow audio fade from the retired view cannot erase a newly reopened view.
  if(epoch===activityEpoch){activityHost.replaceChildren();activityHost.hidden=true;}
 }
 let activityEpoch=0,activityLoadError=false;
 async function exitActivity(){
  ++activityEpoch;activityRequest=null;await destroyActivity();lastMapPose=null;screen='';scheduleRender(true);
  await waitPresentation();
  if(studyRunning&&state()?.collections.studyPlan&&!state()?.activity&&writable())void advanceStudy();
  else if(state()?.collections.studySummary){studyRunning=false;runtimeIntent=null;showStudySummary();}

 }
 function showStudySummary(){
  const summary=state()?.collections.studySummary;if(!summary||summaryDismissing===summary.id||!frame||!canInteract()||frame.getState().panel||frame.getState().transition)return;
  ensureStudyPlannerStyle();studyResultPanel.replaceChildren(el('h3','',summary.status==='completed'?'研習行程完成':'研習行程已取消'),el('p','','已完成 '+summary.done+'／'+summary.total+' 次'));
  const gains=el('div','study-axis-grid');for(const [k,v] of Object.entries(summary.gains))if(v>0)gains.append(el('span','',k+' +'+v));if(gains.childElementCount)studyResultPanel.append(gains);
  if(summary.newTargets?.length){studyResultPanel.append(el('h4','','新達成門檻'));for(const id of summary.newTargets){let name;if(id.startsWith('contest-')){const contest=OFFICIAL_CONTESTS.find(c=>String(c.id)===id.slice(8));name=contest?'競賽資格：'+contest.name:null;if(name&&!contestEligibility(state(),contest.id).qualified)name+='（目前已不符合參賽門檻）';}else{try{const target=getAcquisitionTarget(id);name='技能任務門檻：'+target.name+' '+['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'][target.stage]+'階';}catch{}}if(name)studyResultPanel.append(el('p','',name));}}else studyResultPanel.append(el('p','','本次沒有新增達成的技能任務門檻或競賽資格。'));
  studyResultPanel.append(button('繼續探索',()=>frame.closePanel({reason:'user'})));
  frame.openPanel('study-result');
 }
 function openActivity(type,context){
  if(activityView||activityMounting)return;
  screenShow('activity',{music:type==='study'||Boolean(state()?.activity&&['contest','off-campus','task-battle','offcampus','taskBattle'].includes(type))});setMapSuspended(true,{music:worldMusicSuppressed});dismissScene();activityMounting=true;const epoch=++activityEpoch;const priorRewards=new Set(pendingRewards);transitionJob=frame?.beginTransition('activity',{fast:studyRunning})??null;const job=transitionJob;
  activityHost.replaceChildren(...(frame?[]:[el('p','explore-muted','載入 '+(activityNames[type]??'代表性活動')+'…')]));
  void Promise.resolve(mountActivityView({container:activityHost,service,controller,repoBase,assetBase,releaseInfo,activityType:activityViewType(type),context,sharedControls:Boolean(frame),formalScope:formalEntry,signal:job?.signal,
   actionKey:runtimeIntent?.key,
   onWorldMusicSuppressed:value=>{if(disposed||epoch!==activityEpoch||screen!=='activity')return;worldMusicSuppressed=Boolean(value);worldAudio.setExternalMusicActive(worldMusicSuppressed);setMapSuspended(true,{music:worldMusicSuppressed});},
   getResults:()=>({awards:[...new Set(pendingRewards.filter(id=>!priorRewards.has(id)))].map(id=>resolveCompletion(state(),id)).filter(Boolean),nextActions:context.taskId?(taskDomain.guidance(state(),context.taskId)?.actions??[]).map(a=>({...a,key:a.actionKey})):[]}),
   consumeAwards:ids=>{pendingRewards=pendingRewards.filter(id=>!ids.includes(id));},
   onNextAction:async key=>{const a=(taskDomain.guidance(state(),context.taskId)?.actions??[]).find(x=>x.actionKey===key);if(!a)return;await exitActivity();await navigateGuide(a);},
   onNextTarget:async taskId=>{await exitActivity();return trackTask(taskId);},
   onPlanStudy:async target=>{await exitActivity();guideStudy(target);},
   onChange:refreshHeader,onExit:async()=>{
    if(disposed||epoch!==activityEpoch)return;
    if(state()?.activity){announce('活動尚未結束，請依該活動規則完成或返回。');return;}
    await exitActivity();
   }
  })).then(async view=>{
   if(disposed||epoch!==activityEpoch||job&&!job.isCurrent()){void view?.dispose?.();return}
   activityView=view;if(frame)await view?.ready;if(disposed||epoch!==activityEpoch||job&&!job.isCurrent())return;job?.commit();transitionJob=null;activityMounting=false;refreshHeader();if(!frame)activityHost.scrollIntoView({block:'start',behavior:'smooth'});
  }).catch(e=>{
   if(disposed||epoch!==activityEpoch)return;
   job?.cancel();transitionJob=null;activityMounting=false;activityRequest=null;fail(e);
   // Locked study/contest may not be silently cancelled when the asset fails.
   if(state()?.activity){activityLoadError=true;screenShow('notice');noticeHost.replaceChildren(el('h3','','活動載入失敗'),el('p','',localizedError(e)),button('再次載入原活動',()=>{activityLoadError=false;screen='';scheduleRender();}));}
   else{screen='';scheduleRender(true)}
  });
 }
 async function launchActivity(type,context){
  if(!canInteract()||saveOpen||activityRequest||activityView||activityMounting)return;
  if(dialogueOpen)closeDialogue(false);
  activityRequest={type,context};announce('');scheduleRender();
 }
 function showNotice(kind,text,actions=[]){
  if(activityView||activityMounting){activityEpoch++;void destroyActivity();}
  displayedScene='';dismissScene();setMapSuspended(true,{music:true});screenShow('notice');noticeHost.replaceChildren(el('h3','',kind),el('p','explore-story',text),...actions);
 }
 function maybeShowRewards(){
  if(!frame||!rewardPanel||!pendingRewards.length||!canInteract()||dialogueOpen||saveOpen||activityView||activityMounting||frame.getState().panel||!['map','scene'].includes(screen))return;
  const entries=[...new Set(pendingRewards)].map(id=>resolveCompletion(state(),id)).filter(Boolean);pendingRewards=[];
  if(!entries.length)return;rewardPanel.replaceChildren();
  for(const entry of entries){const card=el('section','imm-reward-card');card.append(el('h3','',entry.title),el('p','','已取得 '+entry.target.name+' '+['','I','II','III','IV'][entry.target.stage]+(entry.target.kind==='fragment'?'碎片':'階')));if(entry.target.kind==='fragment'&&entry.target.stage<4)card.append(el('p','','集齊四片後永久生效。'));else card.append(renderAbilityPresentation(entry.target.abilityId,entry.target.stage));if(entry.next){const n=entry.next;card.append(el('strong','','下一階：'+(n.status==='available'?'已開放':n.status==='completed'?'已完成':'尚未開放')));if(n.requirements?.length)card.append(el('p','',n.requirements.map(q=>q.label+' '+q.actual+'／'+q.required+(q.met?' ✓':' 未達')).join('、')));if(n.status==='available'&&n.taskId)card.append(button('追蹤下一階',()=>void trackTask(n.taskId),'imm-btn'));}rewardPanel.append(card);}
  rewardPanel.append(button('繼續探索',()=>frame.closePanel(),'imm-btn'));frame.openPanel('reward');
 }
 function renderState(){
  if(!state()||disposed)return;
  const l=currentLocation();assertWorldLocation(l);
  if(!writable()){
   activityRequest=null;
   if(screen!=='notice'||noticeHost.dataset.kind!=='readonly'){
    noticeHost.dataset.kind='readonly';
    showNotice('遊戲已在另一個分頁開啟','遊戲正在另一個分頁進行。若在此繼續，原分頁將停止保存進度。',[button('接管遊戲進度',()=>void run(()=>service.takeover(),{success:'已接管遊戲進度。'}),'explore-btn explore-primary')]);
   }
   return;
  }
  if(state()?.time?.sleepNotice){
   if(screen!=='notice'||noticeHost.dataset.kind!=='sleep'){
    noticeHost.dataset.kind='sleep';
    showNotice('學園休眠通知','你已離開學園至少 72 小時。學園休眠期間不累積額度、資源或每日進度；原有成果與活動結果都已保留。',[button('繼續冒險',()=>void run(()=>service.acknowledgeSleep(),{success:'已解除休眠，可繼續冒險。'}),'explore-btn explore-primary')]);
   }
   return;
  }
  if(activityView||activityMounting||activityLoadError)return;
  if(state()?.activity||activityRequest){
   const req=activityRequest??{type:state().activity.type,context:activityContext({...state().activity.payload})};
   openActivity(req.type,req.context);return;
  }
  if(l.sceneId){renderScene(l);refreshHeader();maybeShowRewards();if(state()?.collections.studySummary)showStudySummary();return;}
  if(screen!=='map'){
   const returning=hasPresentedScreen;displayedScene='';dismissScene();lastMapPose=null;npcKey='';screenShow('map');
   if(returning&&!frame)requestAnimationFrame(()=>{if(disposed||screen!=='map')return;const active=taskGuide?.root&&!taskGuide.root.hidden?taskGuide.root:mapShell;active.scrollIntoView({block:'nearest',behavior:'smooth'});});
  }
  ensureMap(l);refreshHeader();maybeShowRewards();if(state()?.collections.studySummary)showStudySummary();
 }
 function toggleSave(value){
  if(ordinaryTest)return;
  if(value&&(!canInteract()||screen==='activity'||screen==='notice'||dialogueOpen))return;
  if(value&&screen==='map'&&mapEngine){try{nav.savePose(mapEngine.getPose())}catch(e){fail(e);return;}}
  saveOpen=Boolean(value);saveHost.hidden=!saveOpen;
  if(!saveOpen){formalSaveView?.dispose();formalSaveView=null;saveHost.replaceChildren();if(screen==='map')setMapSuspended(!writable());refreshHeader();return;}
  setMapSuspended(true);saveHost.replaceChildren();
  if(formalEntry){formalSaveView?.dispose();formalSaveView=mountFormalSavePanel({host:saveHost,service,onChange:()=>{lastMapPose=null;npcKey='';scheduleRender(true)},notify:announce,onError:fail,onClose:()=>frame?frame.closePanel():toggleSave(false)});refreshHeader();return;}
  const head=el('div','explore-dialogue-top');head.append(el('h3','','試玩存檔'),button('關閉存檔',()=>frame?frame.closePanel():toggleSave(false)));saveHost.append(...(frame?[]:[head]),el('p','explore-muted','此處只保存專門測試的進度，不會影響正式遊戲。'));
  saveHost.append(button('匯出存檔',()=>void run(async()=>{
   const serialized=await service.exportSave();const blob=new Blob([typeof serialized==='string'?serialized:JSON.stringify(serialized,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');
   a.href=url;a.download='萬道學園-探索試玩存檔.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  },{success:'已匯出本機試玩存檔。'})));
  const label=el('label','explore-control','選擇要匯入的存檔'),file=el('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','選擇存檔檔案');label.append(file);
  const importer=button('匯入存檔（覆蓋試玩進度）',()=>void run(async()=>{
   const selected=file.files?.[0];if(!selected)throw Error('請先選擇存檔檔案。');
   const text=await selected.text();await service.importSave(text);if(frame)frame.closePanel();else toggleSave(false);lastMapPose=null;npcKey='';
  },{success:'已還原試玩存檔。'}));saveHost.append(label,importer);
  const reset=button('重新開始',()=>{reset.textContent='確認重新開始（清除試玩進度）';reset.classList.add('explore-danger');reset.onclick=null;reset.replaceWith(button('確認重新開始（清除試玩進度）',()=>void run(async()=>{await service.resetSave();if(frame)frame.closePanel();else toggleSave(false);lastMapPose=null;npcKey=''}, {success:'已建立新的隔離試玩進度。'}),'explore-btn explore-danger'))});
  saveHost.append(reset);refreshHeader();
 }
 // Create an explicitly isolated fixture state through the same repository
 // and service used by future gameplay; no production save is opened.
 try{
  if(formalTasks)taskDomain=await (session?.loadTaskDomain?session.loadTaskDomain({repoBase,signal:abort.signal}):loadTaskDomain({repoBase,signal:abort.signal,definitions:CDV_TASKS,npcs:CDV_NPCS,mode:'cdv'}));
  // Host injects world content mode and repository factory together. Formal
  // entry must explicitly supply formal content; no sample fallback is allowed.
  const liveFormal=taskDomain?.mode==='formal';const initialFactory=liveFormal?createProgressionInitialState:formalTasks?createCDVInitialState:createExplorationInitialState;
  const repositoryOptions={namespace:liveFormal?FORMAL_NAMESPACE:formalTasks?CDV_NAMESPACE:AB02_NAMESPACE,initialState:session?.initialState??initialFactory(Date.now())};
  repo=await (session?.openRepository??openPlayerRepository)(repositoryOptions);
  if(!(liveFormal?repo.namespace===FORMAL_NAMESPACE:formalTasks?isCDVNamespace(repo.namespace):repo.namespace===AB02_NAMESPACE))throw Error('會話資料與活動權威範圍不符');
  service=(session?.createService??createPlayerService)({repo,owner,onChange,onError:e=>{if(!disposed)fail(e)},validateSave:s=>formalTasks?(assertWorldLocation(s.location),s.activity&&assertWorldLocation(s.activity.returnPoint),validateProgressionState(s),taskDomain.validate(s)):validateExplorationSave(s,assertWorldLocation),resetState:liveFormal?undefined:(session?.resetState??initialFactory),...(formalTasks?{}:{recoverState:migrateExplorationFixture})});
  nav=createWorldNavigation(service,{fixtureNpcs:!formalTasks,taskDomain,repoBase,signal:abort.signal,actionKey:taskActionKey});
  controller=createExplorationActivities({service,taskDomain});
  for(const d of nav.travelDestinations()){const o=el("option","",d.label);o.value=d.mapId;selector.append(o)}
  if(frame){worldSelector=createWorldSelector({maps:nav.travelDestinations().map(d=>({id:d.mapId,name:d.label})),onSelect:id=>void requestTravel(id)});transfer.replaceChildren(worldSelector.root);}
  try{await service.open()}catch(e){
   recoveryError=e;try{const st=await repo.status();if(!st.currentOK){
    showNotice(saveLabel+'需要復原','本機存檔完整性檢查未通過。請復原有效備份或匯入舊有存檔，系統不會自動清除進度。',[]);
    noticeHost.dataset.kind='recovery';
    if(st.backupOK&&typeof service.recoverBackup==='function')noticeHost.append(button('復原本機備份',()=>void run(async()=>{await service.recoverBackup();recoveryError=null;snapshot=service.getSnapshot();initialized=true;screen='';},{success:'已復原有效備份。'}),'explore-btn explore-primary'));
    if(typeof service.restoreExternal==='function'){
     const input=el('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','選擇復原存檔');noticeHost.append(input,button('匯入有效外部備份',()=>void run(async()=>{if(!input.files?.[0])throw Error('請選擇備份');await service.restoreExternal(await input.files[0].text());recoveryError=null;snapshot=service.getSnapshot();initialized=true;screen='';},{success:'已復原外部備份。'})));
    }
    announce('請選擇可用的存檔復原方式。');
   }else throw e;}catch(err){throw err;}
  }
  if(!isCurrent()||abort.signal.aborted){disposed=true;abort.abort();for(const type of audioGestures)container.removeEventListener(type,unlockWorldAudio,true);await worldAudio.dispose();await service.dispose();await session?.dispose?.();frame?.dispose();root.remove();return {canLeave:()=>true,dispose(){},getStats:()=>({ready:false})};}
  if(!recoveryError){
   snapshot=service.getSnapshot();if(formalTasks){validateProgressionState(snapshot.state);taskDomain.validate(snapshot.state);}initialized=true;
   if(formalTasks)progressionPanel=(frame?mountImmersiveRolePanel:mountProgressionPanel)({container:progressionHost,service,onStudy:guideStudy,onCompetition:()=>guideCompetition({direct:true}),onTasks:showTaskOverview,onWorkshop:guideWorkshop,onLockChange:()=>frame?.refreshPanelGuard?.(),taskOverview:s=>taskDomain.overview(s)});
   announce(formalEntry?(session?.firstVisit?'歡迎來到萬道學園。可從選單跨院傳送，或查看角色、任務與操作說明。':''):formalTasks?(snapshot.state.collections.trackedTask?'已恢復試玩進度，請依目前追蹤指引繼續。':Object.keys(snapshot.state.tasks??{}).length===0?(frame?'點「任務」查看目標，或由「選單」前往研習。':'初次試玩：點「任務總覽」，在數學學院追蹤「失準的觀測紀錄」；也可先前往研習。'):'已恢復試玩進度，可透過任務總覽選擇下一步。'):'可從任何學院地圖免費前往其他學院或主城。');renderState();
  }
 }catch(e){recoveryError=e;fail(e);showNotice(formalEntry?'無法開啟遊戲':'無法開啟探索試玩',formalEntry?'目前無法讀取本機正式存檔。請重新載入後重試，不會自動清除既有進度。':'目前無法讀取本機隔離存檔。請重新載入後重試，不會自動清除既有進度。',[]);}
 const onRouteVisibility=()=>{if(document.hidden){worldAudio.pause();if(screen==='map'||(screen==='scene'&&state()?.collections.studyPlan&&!state()?.activity))pauseAction();}else {worldAudio.resume();flushDeferredStudyPause();}};document.addEventListener('visibilitychange',onRouteVisibility);
 const handle={
  canLeave(){return !equipmentLocked()&&!pending&&!activityMounting&&activityView?.canLeave?.()!==false&&!state()?.activity&&!state()?.time?.sleepNotice},
  onLeaveBlocked(){announce('請依當前活動規則完成、關閉或確認後才能離開探索。')},
  getStats(){return {frame:frame?.getState()??null,pausedNavigation:mapEngine?.getPausedNavigation?.()??null,ready:initialized&&!recoveryError&&(screen!=='map'||Boolean(mapEngine?.getStats()?.ready)),screen,location:state()?.location??null,writer:writable(),activity:state()?.activity?.type??null,scene:sceneSurface?.getStats()??null,activityView:activityView?.getStats?.()??null,worldAudio:worldAudio.getStatus(),map:mapEngine?.getStats()??null,npcCount:npcs.length,saveIsolated:repo?.scope!=='formal',pending}},
  async dispose(){if(disposed)return;stopDialoguePlacement();document.removeEventListener('visibilitychange',onRouteVisibility);guideGeneration++;activityEpoch++;if(mapEngine&&!equipmentLocked()&&!state()?.activity&&!state()?.time?.sleepNotice&&writable()&&screen==='map'&&!dialogueOpen&&!saveOpen){try{nav.savePose(mapEngine.getPose())}catch{}}disposed=true;for(const type of audioGestures)container.removeEventListener(type,unlockWorldAudio,true);worldAudio.pause();session?.signal?.removeEventListener('abort',abortSession);abort.abort();npcGeneration++;formalSaveView?.dispose();equipmentView?.dispose?.();appearanceView?.dispose?.();dismissScene();await destroyActivity();studyPlanner?.view?.dispose?.();progressionPanel?.dispose();controller?.dispose();await mapEngine?.dispose();mapEngine=null;await worldAudio.dispose();try{if(service)await service.dispose();else repo?.close()}catch{}await session?.dispose?.();frame?.dispose();root.remove()}
 };
 if(session?.onReady&&!disposed)await session.onReady({frame,service,repository:repo,controller,taskDomain,handle});
 if(initialized&&!disposed&&!state()?.activity&&!state()?.time.sleepNotice){
  const start=session?.startActivity;if(start){const sc=nav.getScene(currentLocation());const legal=start.type==='study'&&sc?.isStudyBackground||start.type==='contest'&&sc?.doorId==='contest'||start.type==='off-campus'&&sc?.doorId==='battle';if(legal)void launchActivity(start.type,activityContext(start.context??{}));}
  else if(session?.startPanel&&frame){const gen=guideGeneration;void (async()=>{for(let i=0;i<150&&!disposed&&guideGeneration===gen;i++){if(handle.getStats().ready&&canInteract()&&(screen==='map'||session.startPanel==='study-plan'&&screen==='scene')){if(session.startPanel==='tasks')showTaskOverview(session.overviewAcademy);else if(session.startPanel==='study-plan')await guideStudy();else frame.openPanel(session.startPanel);return;}await new Promise(r=>setTimeout(r,80))}})();}
 }
 return handle;
}

export function createFormalTaskWorkshop(options){return createExplorationWorkshop({...options,formalTasks:true});}
