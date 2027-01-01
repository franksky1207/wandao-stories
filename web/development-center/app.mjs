// Unified development-center routing. Each workshop owns and disposes its isolated session.
import {profiles} from '../../src/battle/presentation/fixtures.mjs';
import {readStudy,STUDY_TEST_KEY} from '../../src/study/session.mjs';
import {sharedAudioManager} from '../../src/audio/shared-audio-manager.mjs';
// Install trusted-gesture recovery before lazy route imports. The manager
// does not create or resume an AudioContext until an eligible user gesture.
const audioManager=sharedAudioManager();
const $=id=>document.getElementById(id);
const repoBase=new URL('../../',import.meta.url);
const localURL=path=>new URL(path.replace(/^\/+/,''),repoBase).href;
let assetBase=window.WANDAO_ASSET_BASE || repoBase.href;
let releaseInfo={};
let releasePromise=null;
function assetURL(path) {
  if(typeof path!=='string')return path;
  if(/^(https?:|blob:|data:)/i.test(path))return path;
  return new URL(path.replace(/^\/+/,''),assetBase.endsWith('/')?assetBase:assetBase+'/').href;
}
function getReleaseInfo(){
  if(!releasePromise)releasePromise=fetch(localURL('release-info.json'),{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(info=>{
    releaseInfo=info||{};
    if(!window.WANDAO_ASSET_BASE&&releaseInfo.assetBase)assetBase=new URL(releaseInfo.assetBase,repoBase).href;
    let stamp=releaseInfo.commit || releaseInfo.sourceCommit || releaseInfo.sha || '';
    $('version-label').textContent=stamp?('版本 '+String(stamp).slice(0,7)):'開發測試版';
    if(releaseInfo.stage){
      const horde=releaseInfo.stage==='HORDE',contest=releaseInfo.stage==='CONTEST',label=contest?'全校資源・校內競賽開發測試':horde?'大規模校外對戰・新版200關':releaseInfo.stage==='AV4'?'戰鬥演出重建・第四階段':'校外對戰・開發測試';
      for(const x of document.querySelectorAll('[data-stage-label]'))x.textContent=label;
      for(const x of document.querySelectorAll('[data-release-title]'))x.textContent='目前階段：'+label;
      if(releaseInfo.ab01){for(const x of document.querySelectorAll('[data-release-title]'))x.textContent='目前階段：AB-01學院定位點';}
      if(releaseInfo.ab02){for(const x of document.querySelectorAll('[data-release-title]'))x.textContent='目前階段：AB探索世界試玩';}
      if(releaseInfo.visualPrototype){for(const x of document.querySelectorAll('[data-release-title]'))x.textContent='目前階段：視覺改善原型試玩';}
      if(contest)for(const x of document.querySelectorAll('[data-release-note]'))x.textContent='全校正式素材、校外對戰和競賽測試入口集中管理。競賽隔離演出已正式結案，六首正式競賽BGM已選定；正式玩家存檔及實機限制均不變。';
      if(horde)for(const x of document.querySelectorAll('[data-release-note]'))x.textContent='新版正式200關、同版合法代表養成及第1關不足養成體驗均已接入。正式玩家存檔仍隔離，等待使用者遊玩驗收；手機真機及Safari相容性不冒稱已通過。';
    }
    $('version-label').title=stamp?('來源提交 '+stamp+(releaseInfo.publishedAt?' · '+releaseInfo.publishedAt:'')):'本地開發環境';
    return releaseInfo;
  });
  return releasePromise;
}
const state={view:'home'};
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;}
$('home-profile-count').textContent='296 項正式效果＋2 項系統演出';
// 4C: load only when the user opens the audio workshop; dispose on route change.
let audioWorkshop=null,audioLoadPromise=null,audioRouteToken=0;
function stopBgm(){
  audioRouteToken++;audioLoadPromise=null;if(audioWorkshop){audioWorkshop.dispose();audioWorkshop=null;}
}
async function loadBgm(){
  if(audioWorkshop)return audioWorkshop;if(audioLoadPromise)return audioLoadPromise;
  const token=++audioRouteToken;
  audioLoadPromise=(async()=>{
    await getReleaseInfo();
    if(token!==audioRouteToken||state.view!=='audio')return null;
    const box=$('bgm-library'),mount=element('div','audio-route-mount');box.replaceChildren(mount);mount.append(element('p','audio-status','正在載入共用音訊工作室…'));
    try{
      const {createAudioWorkshop}=await import('./audio-workshop.mjs');
      if(token!==audioRouteToken||state.view!=='audio')return null;
      const result=await createAudioWorkshop({container:mount,repoBase,assetBase,stage:'4C',isCurrent:()=>token===audioRouteToken&&state.view==='audio'});
      if(token!==audioRouteToken||state.view!=='audio'){result?.dispose();return null;}
      audioWorkshop=result;return result;
    }catch(error){if(token===audioRouteToken){box.textContent='音訊工作室載入失敗：'+error.message;audioLoadPromise=null;}console.error(error);return null;}
  })();
  return audioLoadPromise;
}
// 7: load actual authoritative battle only when its development page is opened.
let battleWorkshop=null,battleLoadPromise=null,battleRouteToken=0;
function stopBattleWorkshop(){
  battleRouteToken++;battleLoadPromise=null;
  if(battleWorkshop){battleWorkshop.dispose();battleWorkshop=null;}
}
async function loadBattleWorkshop(){
  if(battleWorkshop)return battleWorkshop;if(battleLoadPromise)return battleLoadPromise;
  const token=++battleRouteToken;
  battleLoadPromise=(async()=>{
    await getReleaseInfo();
    if(token!==battleRouteToken||state.view!=='battle')return null;
    const box=$('live-battle-workshop'),mount=element('div','battle-route-mount');box.replaceChildren(mount);mount.append(element('p','battle-note','正在載入正式權威戰鬥引擎…'));
    try{
      const {createBattleWorkshop}=await import('./battle-workshop.mjs');
      if(token!==battleRouteToken||state.view!=='battle')return null;
      const result=await createBattleWorkshop({container:mount,repoBase,assetBase,releaseInfo,isCurrent:()=>token===battleRouteToken&&state.view==='battle'});
      if(token!==battleRouteToken||state.view!=='battle'){result?.dispose();return null;}
      battleWorkshop=result;return result;
    }catch(error){if(token===battleRouteToken){box.textContent='正式戰鬥測試中心載入失敗：'+error.message;battleLoadPromise=null;}console.error(error);return null;}
  })();
  return battleLoadPromise;
}
// Every new workshop is lazily mounted, and separate route tokens prevent
// late imports from leaving an active animation or audio player off-screen.
const extendedRoutes={
  effects:{id:'effect-workshop',title:'戰鬥特效工作室',load:()=>import('./effect-workshop.mjs').then(m=>m.createEffectWorkshop)},
  art:{id:'school-gallery',title:'美術資料館',load:()=>import('./gallery.mjs').then(m=>m.createGallery)},
  contest:{id:'contest-workshop',title:'校內競賽測試',load:()=>import('./contest-workshop.mjs').then(m=>m.createContestWorkshop)},
  interaction:{id:'interaction-workshop',title:'任務玩法工作室',load:()=>import('./interaction-workshop.mjs').then(m=>m.createInteractionWorkshop)},
  panorama:{id:'panorama-workshop',title:'故事環景試玩',load:()=>import('./panorama-workshop.mjs').then(m=>m.createPanoramaWorkshop)},
  study:{id:'study-workshop',title:'研習系統試玩',load:()=>import('../../src/study/workshop.mjs').then(m=>m.createStudyWorkshop)},
  exploration:{id:'exploration-workshop',title:'探索世界試玩',load:()=>import('../../src/exploration/workshop.mjs').then(m=>m.createExplorationWorkshop)},
  progression:{id:'progression-workshop',title:'養成與任務整合試玩',load:()=>import('../../src/exploration/workshop.mjs').then(m=>m.createFormalTaskWorkshop)},
  'visual-prototype':{id:'visual-prototype-workshop',title:'視覺改善比較',load:()=>import('./visual-prototype.mjs').then(m=>m.createVisualPrototype)},
  locations:{id:'ab01-location-workshop',title:'學院定位點檢視',load:()=>import('./ab01-a.mjs').then(m=>m.createAb01A)},
  city:{id:'main-city-workshop',title:'地圖試玩',load:()=>import('../../src/main-city/prototype.mjs').then(m=>m.createCityWorkshop)}
};
let extension=null,extensionRoute='',extensionToken=0,studyCleanup=Promise.resolve(),navigationToken=0;
function stopExtension(){
  extensionToken++;if(extension){const needsCleanup=extensionRoute==='study'||extensionRoute==='exploration'||extensionRoute==='progression'||extensionRoute==='visual-prototype',cleanup=extension.dispose();extension=null;if(needsCleanup)studyCleanup=Promise.resolve(cleanup).catch(e=>console.error(e));}
  if(extensionRoute)$(extendedRoutes[extensionRoute].id).replaceChildren();
  extensionRoute='';
}
async function loadExtension(view){
  if(extensionRoute===view)return;
  stopExtension();extensionRoute=view;
  const spec=extendedRoutes[view],box=$(spec.id),token=extensionToken;
  // Isolated early mount avoids a stale async constructor altering a re-opened route.
  const mount=element('div','extension-mount');box.replaceChildren(mount);mount.append(element('p','subnote','正在載入'+spec.title+'…'));
  try{
    await getReleaseInfo();
    const create=await spec.load();if(token!==extensionToken||state.view!==view)return;
    const result=await create({container:mount,repoBase,assetBase,releaseInfo,isCurrent:()=>token===extensionToken&&state.view===view});
    if(token!==extensionToken||state.view!==view){result?.dispose();return;}
    extension=result;
  }catch(error){if(token===extensionToken){mount.textContent=spec.title+'載入失敗：'+error.message;extensionRoute='';}console.error(error);}
}
async function navigate(){
  const nav=++navigationToken;
  let route=location.hash.replace(/^#/,'');
  if(['exploration','progression'].includes(extensionRoute)&&route!==extensionRoute&&extension?.canLeave?.()===false){extension?.onLeaveBlocked?.();history.replaceState(null,'','#'+extensionRoute);return;}
  // The isolated pending batch cannot be bypassed by changing routes or reloading.
  const legacyStudyPending=!!readStudy(localStorage).pending;
  if(legacyStudyPending&&route!=='study'){history.replaceState(null,'','#study');route='study';}
  // A recovered AB-02 isolated activity uses the same committed state authority.
  // Reading for the route guard never creates a formal save or starts an activity.
  if(!legacyStudyPending&&(!['exploration','progression'].includes(extensionRoute)||route!==extensionRoute)){
    try{
      const {needsExplorationRecovery,needsCDVRecovery}=await import('../../src/player-state/repository.mjs');
      const [ab,cdv]=await Promise.all([needsExplorationRecovery(),needsCDVRecovery()]);
      const recover=route==='progression'&&cdv?'progression':route==='exploration'&&ab?'exploration':ab?'exploration':cdv?'progression':null;
      if(nav!==navigationToken)return;
      if(recover&&route!==recover){history.replaceState(null,'','#'+recover);route=recover;}
    }catch(error){console.warn('探索試玩存檔檢查無法完成',error);if(nav!==navigationToken)return;}
  }
  const views=['home','audio','battle',...Object.keys(extendedRoutes)];
  const view=views.includes(route)?route:'home';
  state.view=view;document.body.dataset.view=view;
  if(view!=='battle')stopBattleWorkshop();
  if(extensionRoute!==view)stopExtension();
  if(view!=='audio')stopBgm();
  for(const id of views)$(id+'-view').hidden=id!==view;
  for(const a of document.querySelectorAll('[data-nav]')){if(a.dataset.nav===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
  // A departing study owner completes its short fade and releases its lease
  // before another route mounts. Superseded navigations cannot restart it.
  await studyCleanup;if(nav!==navigationToken)return;
  if(view==='audio')await loadBgm();
  else if(view==='battle')await loadBattleWorkshop();
  else if(extendedRoutes[view])await loadExtension(view);
}
window.addEventListener('hashchange',navigate);
window.addEventListener('storage',e=>{if(e.key===STUDY_TEST_KEY&&state.view!=='study'&&readStudy(localStorage).pending)void navigate();});
window.addEventListener('pageshow',e=>{if(e.persisted)navigate();});
window.addEventListener('pagehide',e=>{stopBgm();stopBattleWorkshop();stopExtension();if(!e.persisted)void audioManager.dispose();});
getReleaseInfo();navigate();
window.WandaoDevelopmentCenter={
  getStats:()=>state.view==='effects'?(extension?.getStats?.()||null):null,
  getFixture:()=>state.view==='effects'?(extension?.getFixture?.()||null):null,
  getProfiles:()=>profiles.map(({id,name,category,tier,school,previewKind,supportedVariants})=>({id,name,category,tier,school,previewKind,supportedVariants})),
  getRelease:()=>({...releaseInfo}),getVisualMode:()=> 'rebuild',
  getPrototypeCoverage:()=>state.view==='effects'?(extension?.getCoverage?.()||[]):[],
  getEffectStudioState:()=>state.view==='effects'?(extension?.getState?.()||null):null,
  getView:()=>state.view,getAudioRuntime:()=>audioManager.getStatus(),getExtensionStats:()=>extension?.getStats?.()||null,
  getContest:()=>state.view==='contest'?(extension?.getState?.()||null):null,
  getInteraction:()=>state.view==='interaction'?(extension?.getState?.()||null):null,
  getStudy:()=>state.view==='study'?(extension?.getStats?.()||null):null,
  getExploration:()=>state.view==='exploration'?(extension?.getStats?.()||null):null,
  getProgression:()=>state.view==='progression'?(extension?.getStats?.()||null):null,
  getVisualPrototype:()=>state.view==='visual-prototype'?(extension?.getStats?.()||null):null,
  getCity:()=>state.view==='city'?(extension?.getStats?.()||null):null,
  getPanorama:()=>state.view==='panorama'?(extension?.getStats?.()||null):null
};
