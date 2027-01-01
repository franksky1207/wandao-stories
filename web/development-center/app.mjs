// P4: function catalogue and disposable gameplay sessions; no ordinary save
// recovery redirects. Old hash URLs keep their independent validation purpose.
import {categories,scenarios,scenarioById,initialRoute,renderCatalogue,attachTestControls} from './scenarios.mjs';
import {sharedAudioManager} from '../../src/audio/shared-audio-manager.mjs';
import {createImmersiveFrame} from '../../src/immersive/frame.mjs';
const audioManager=sharedAudioManager();
const $=id=>document.getElementById(id);
const repoBase=new URL('../../',import.meta.url);
let assetBase=window.WANDAO_ASSET_BASE||repoBase.href,releaseInfo={},releasePromise;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
function getReleaseInfo(){
 if(!releasePromise)releasePromise=fetch(new URL('release-info.json',repoBase),{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(info=>{
  releaseInfo=info||{};
  if(!window.WANDAO_ASSET_BASE&&releaseInfo.assetBase)assetBase=new URL(releaseInfo.assetBase,repoBase).href;
  const stamp=releaseInfo.commit||releaseInfo.sourceCommit||releaseInfo.sha||'';
  $('version-label').textContent=stamp?'版本 '+String(stamp).slice(0,7):'開發測試版';
  $('version-label').title=stamp?'來源提交 '+stamp:'本地開發環境';
  return releaseInfo;
 });
 return releasePromise;
}
renderCatalogue($('home-view'));
const pages=new Map();
const oldMountIds={effects:'effect-workshop',audio:'bgm-library',battle:'live-battle-workshop',art:'school-gallery',contest:'contest-workshop',interaction:'interaction-workshop',panorama:'panorama-workshop',study:'study-workshop',city:'main-city-workshop',exploration:'exploration-workshop',progression:'progression-workshop','visual-prototype':'visual-prototype-workshop',locations:'ab01-location-workshop'};
for(const spec of scenarios){
 const page=el('section','view p4-route'),host=el('div','p4-route-mount');page.id=spec.id+'-view';page.hidden=true;
 host.id=oldMountIds[spec.id]??spec.id+'-workshop';page.dataset.kind=spec.kind;
 if(spec.kind==='page'){
  const h=el('h1','',spec.title),p=el('p','p4-page-hint',spec.hint),ret=el('a','secondary-button return-link','← 返回測試中心');ret.href='#home';page.append(h,p,host,ret);
 }else page.append(host);
 $('main-content').append(page);pages.set(spec.id,{page,host});
}
let selected='home',current=null,generation=0,queue=Promise.resolve(),pendingAbort=null,settings={};
const INPUTS='wandao.p4.initial-options.v1.';
function legalInitialOptions(route,chosen){
 if(scenarioById.get(route)?.kind!=='authority'||scenarioById.get(route)?.persistent)return {};
 const copy={};const numeric=['ability','gold','materials','story','study','storySeconds','studySeconds',...(route==='contest'?['contestQ']:[]),...(route==='off-campus'?['battleCleared','battleToday']:[])];
 for(const key of numeric)if(typeof chosen?.[key]==='number'&&Number.isFinite(chosen[key]))copy[key]=chosen[key];
 if(route==='off-campus'&&['beginner','multi'].includes(chosen?.battleLoadout))copy.battleLoadout=chosen.battleLoadout;
 if(route==='study'&&/^academy-(?:0[1-9]|[1-3]\d|40)$/.test(chosen?.mapId??''))copy.mapId=chosen.mapId;
 if(['exploration','study','role'].includes(route)&&['male','female'].includes(chosen?.gender))copy.gender=chosen.gender;
 return copy;
}
function readInitial(route){try{return legalInitialOptions(route,JSON.parse(sessionStorage.getItem(INPUTS+route)||'{}'))}catch{return {}}}
function rememberInitial(route,chosen){try{sessionStorage.setItem(INPUTS+route,JSON.stringify(legalInitialOptions(route,chosen)))}catch{}}

function show(view){
 selected=view;document.body.dataset.view=view;
 $('home-view').hidden=view!=='home';
 for(const [id,{page}] of pages)page.hidden=view!==id;
 window.scrollTo(0,0);
}
async function cleanup(){
 const old=current;current=null;if(old)try{await old.dispose?.()}catch(e){console.error('測試會話清理失敗',e);throw e;}
}
function status(host,text){host.replaceChildren(el('p','p4-loading',text))}
function failure(host,spec,error){
 host.replaceChildren(el('h2','','載入失敗'),el('p','p4-page-hint',String(error?.message??error)));
 const again=el('button','secondary-button','重新試玩');again.type='button';again.onclick=()=>void select(spec.id,settings);
 const home=el('a','secondary-button','返回測試中心');home.href='#home';host.append(again,home);
}
async function openScenario(spec,host,token,controller,chosen){
 const isCurrent=()=>generation===token&&!controller.signal.aborted&&selected===spec.id;
 if(spec.kind==='page'){
  const factory=await spec.load();if(!isCurrent())return null;
  const child=await factory({container:host,repoBase,assetBase,releaseInfo,stage:'4C',isCurrent,publicScenario:true});
  return child;
 }
 const goHome=()=>{location.hash='home'};
 const reset=values=>select(spec.id,values);
 if(spec.kind==='authority'){
  const [{createFormalTaskWorkshop},{createIsolatedScenario,academyChoices}]=await Promise.all([import('../../src/exploration/workshop.mjs'),import('../../src/immersive/test-session.mjs')]);
  if(!isCurrent())return null;
  let testControls=null;
  const isolated=await createIsolatedScenario(spec.id,chosen,{onReady:({frame})=>{
   if(isCurrent())testControls=attachTestControls({frame,spec,settings:isolated.settings,academyChoices:spec.id==='study'?academyChoices():[],onHome:goHome,onReset:reset});
  }});
  isolated.session.signal=controller.signal;
  if(!isCurrent()){await isolated.dispose();return null}
  let child;
  try{child=await createFormalTaskWorkshop({container:host,repoBase,assetBase,releaseInfo,immersive:true,session:isolated.session,isCurrent,onError:e=>{if(isCurrent())console.warn('測試情境操作',e.message)}});}
  catch(e){await isolated.dispose();throw e}
  return {getStats:()=>child?.getStats?.(),getState:()=>isolated.snapshot()?.state??null,
   async dispose(){testControls?.dispose();try{await child?.dispose?.()}finally{await isolated.dispose()}}};
 }
 // Legacy observation/workshop content is not an alternate gameplay model:
 // use the shared fixed frame and only its own pre-existing isolated renderer,
 // validated data and controls. No fixture is copied into formal storage.
 let child=null,tools=null,finished=false;
 const frame=createImmersiveFrame({container:host,canOpenPanel:()=>true,onAudio:p=>child?.applyAudio?.(p),onReturn:()=>{goHome();return true}});
 frame.root.classList.add('p4-legacy-frame');frame.setScreen('activity');
 frame.root.dataset.testScenario=spec.id;
 const stage=el('div','p4-legacy-stage');stage.dataset.legacyScenario=spec.id;frame.stage.append(stage);
 const mount=el('div','p4-legacy-mount');mount.classList.add('p4-legacy-'+spec.id);stage.append(mount);
 tools=attachTestControls({frame,spec,settings:{},onHome:goHome,onReset:reset});
 const transition=frame.beginTransition('activity');
 const dispose=async()=>{if(finished)return;finished=true;transition.cancel();tools?.dispose();try{await child?.dispose?.()}finally{frame.dispose();host.replaceChildren()}};
 try{
  const factory=await spec.load();if(!isCurrent()){await dispose();return null}
  child=await factory({container:mount,repoBase,assetBase,releaseInfo,isCurrent,isolatedPresentation:true,publicScenario:true,sharedControls:true});
  if(!isCurrent()){await dispose();return null}
  transition.commit();
  return {getStats:()=>child?.getStats?.()??child?.getStatus?.()??null,getState:()=>child?.getState?.()??null,getFixture:()=>child?.getFixture?.(),getCoverage:()=>child?.getCoverage?.()??[],dispose};
 }catch(e){await dispose();throw e}
}
// Invalidation is immediate; mounting/disposal is serialized. Never leave an
// old still-mounting frame alive while constructing a new frame or DB session.
function select(route,chosen=null){
 chosen=chosen===null?readInitial(route):legalInitialOptions(route,chosen);
 const token=++generation;pendingAbort?.abort();const controller=new AbortController();pendingAbort=controller;settings=chosen;
 queue=queue.catch(()=>{}).then(async()=>{
  if(token!==generation)return;
  try{await cleanup()}catch(e){show(route);if(route!=='home')failure(pages.get(route).host,scenarioById.get(route),e);return;}
  if(token!==generation)return;
  show(route);if(route==='home')return;
  const spec=scenarioById.get(route),{host}=pages.get(route);
  status(host,'正在載入 '+spec.title+'…');
  try{
   await getReleaseInfo();if(token!==generation)return;
   const api=await openScenario(spec,host,token,controller,chosen);
   if(token!==generation){await api?.dispose?.();return}
   current=api;if(api&&spec.kind==='authority'&&!spec.persistent)rememberInitial(route,chosen);
  }catch(error){if(token===generation){console.error(error);failure(host,spec,error)}}
 });
 return queue;
}
function navigate(){void select(initialRoute(location.hash))}
window.addEventListener('hashchange',navigate);
window.addEventListener('pageshow',event=>{if(event.persisted)navigate()});
window.addEventListener('pagehide',event=>{generation++;pendingAbort?.abort();void cleanup().finally(()=>{if(!event.persisted)void audioManager.dispose()})});
getReleaseInfo();navigate();
// Compatibility read-only diagnostics used by existing automated verification;
// no mutation, clocks, forced outcome or formal storage access are exposed.
window.WandaoDevelopmentCenter={
 getRelease:()=>({...releaseInfo}),getView:()=>selected,getAudioRuntime:()=>audioManager.getStatus(),getVisualMode:()=> 'rebuild',
 getStats:()=>selected==='effects'?current?.getStats?.()??null:null,getFixture:()=>selected==='effects'?current?.getFixture?.()??null:null,getPrototypeCoverage:()=>selected==='effects'?current?.getCoverage?.()??[]:[],
 getExtensionStats:()=>current?.getStats?.()??null,
 getEffectStudioState:()=>selected==='effects'?current?.getState?.()??null:null,
 getContest:()=>selected==='contest'||selected==='contest-visual'?(current?.getState?.()??null):null,
 getInteraction:()=>selected==='interaction'?current?.getState?.()??null:null,
 getStudy:()=>selected==='study'?current?.getStats?.()??null:null,
 getExploration:()=>selected==='exploration'?current?.getStats?.()??null:null,
 getProgression:()=>selected==='progression'?current?.getStats?.()??null:null,
 getVisualPrototype:()=>selected==='visual-prototype'?current?.getStats?.()??null:null,
 getCity:()=>selected==='city'?current?.getStats?.()??null:null,
 getPanorama:()=>selected==='panorama'?current?.getStats?.()??null:null
};
