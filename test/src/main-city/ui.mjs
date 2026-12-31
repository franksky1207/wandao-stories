import {CITY_TILE_QUALITY} from './tile-quality.mjs';
import {createChronicleReader} from './chronicle-reader.mjs';
import {renderCityFixture} from './fixture-pages.mjs';
import {createSphereCanvasView} from '../panorama/sphere-view.mjs';
import {createAppearanceStore,createDisplayImageCache,filterAppearanceRows} from './appearance.mjs';
import {OFFICIAL_CONTESTS} from '../contest/authority.mjs';
import {normalizeContestIndex,findBackground} from '../contest/presentation.mjs';
import {cityStoryStatus,canEnterCityHall} from '../story/city-bridge.mjs';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,fn)=>{const n=el('button','city-btn',text);n.type='button';n.addEventListener('click',fn);return n};
export const GROUPS={
 activity:{title:'活動總廳',symbol:'✦',desc:'每週正式活動須由玩家確認；踏入總廳不會開週。',items:[
 ['開始下一週','週日自由活動','先選活動，再正式確認。','week']]},
 workshop:{title:'工坊',symbol:'⚒',desc:'查看既有工坊與裝備資訊，不進行正式耗料或交易。',items:[
 ['製作裝備','武器／防具／飾品','依合法技能階級及所需材料。','craft'],
 ['洗煉','詞綴與鎖定','保留既有交易及待選責任。','wash'],
 ['裝備管理','穿戴、鎖定、分解','已裝備或鎖定的物品不可分解。','gear'],
 ['材料清冊','11種材料','顯示持有及產量；不在主城採集。','materials']]},
 battle:{title:'校外門',symbol:'⚔',desc:'示意玩家尚未習得具傷害能力的主動技能。',items:[
 ['校外挑戰','第1／200關｜尚未開放','須習得至少一個具傷害能力主動技能。失敗免費重試。','battle']]},
 contest:{title:'競賽館',symbol:'♜',desc:'當屆競賽、既有參賽資格及獎盃。',items:[
 ['本週競賽','第1週・尚未參加','須達正式海選門檻，每屆一次。','contest'],
 ['榮譽獎盃','最近獎盃／累計','只投影既有正式比賽結果。','trophy']]},
 shop:{title:'外觀商店',symbol:'♧',desc:'展示正式素材及研究定價；本階段不交易。',items:[
 ['購買住宅','40棟付費住宅','住宅無購買前置；購買不等於切換住宅。','residence'],
 ['購買造型','120款造型','一般及高階造型購入條件沿用既有規格。','outfit']]},
 library:{title:'資料館',symbol:'▤',desc:'閱讀、圖鑑及週日故事回顧；不由資料館啟動正式新故事或研習。',items:[
 ['個人能力','技能、道具及門檻','依正式取得狀態顯示。','abilities'],
 ['研習總覽','十項研習資訊','讀取既有養成，不影響週次。','study'],
 ['學院一覽','40院資料','合法可見資訊，不揭露劇透。','academies'],
 ['故事一覽','120條故事','僅查閱既有解鎖與進度。','stories'],
 ['學院場景圖鑑','40院・120景','首次正式故事造訪永久解鎖；故事週暫停及週日免費環視。','scenes'],
 ['故事回顧','週日・已通關40關的故事','從第1關開始，每關可遊玩或跳過；不影響正式進度或收益。','replay'],
 ['紀事錄','已解鎖篇章','未知內容不以提示暴露。','chronicle']]},
 arcade:{title:'遊藝館',symbol:'◇',desc:'第一次正式進入挑戰即永久解鎖；測試資料不影響正式通關。',items:[
 ['挑戰遊戲','首次正式進入的具體挑戰','自由進入、離開、重玩，不重得故事資源。','arcade']]},
 residence:{title:'私人住宅',symbol:'⌂',desc:'目前住宅與完整玩家立繪。測試頁可免費試換；不提供購買或室內走動。',items:[
 ['更換住宅','41款測試住宅','免費初始住宅及40棟付費收藏可自由試換。','residence'],
 ['更換造型','121種測試造型','初始造型與120款學院造型皆可試換。','outfit']]}
};
export function createCityUI(container,cb={}){
 container.replaceChildren();
 const shell=el('section','city-ui'), stage=el('div','city-stage'), canvas=el('canvas','city-canvas');
 canvas.tabIndex=0;canvas.setAttribute('aria-label','主城可行走畫面，輕點尋路、按住滑動移動');
 let state={},mapOpen=false,currentFeature=null,selectedGroupItem=null,disposed=false,fixturePhase=cityStoryStatus().isStoryWeek?'paused':'sunday',reader=null;
 const ch=(key,value)=>cb.onChange?.(key,value);
 const doorAllowed=id=>state.map?.kind==='academy'?state.map.doors.some(d=>d.id===id):canEnterCityHall(id);
 const picker=el('label','city-map-picker'),mapSelect=el('select','city-map-select');
 mapSelect.setAttribute('aria-label','選擇試玩地圖');mapSelect.dataset.cityControl='mapId';
 mapSelect.addEventListener('change',()=>cb.onMapSwitch?.(mapSelect.value));
 picker.append(el('span','','地圖試玩'),mapSelect);
 const qualityBar=el('section','city-quality-study');qualityBar.hidden=true;qualityBar.setAttribute('aria-label','地圖畫質比較');
 const qualityButtons=el('div','city-quality-buttons'),qualityStatus=el('output','city-quality-status');qualityStatus.setAttribute('aria-live','polite');
 const qualityOptions={};for(const [id,t] of Object.entries(CITY_TILE_QUALITY)){const b=button(t.label,()=>ch('tileQuality',id));b.dataset.quality=id;qualityOptions[id]=b;qualityButtons.append(b)}
 qualityBar.append(el('strong','','地圖畫質比較（研究）'),qualityButtons,qualityStatus);
 const hud=el('div','city-hud'), title=el('div','city-heading'), eyebrow=el('span','city-kicker','萬道學園 ・ 正式萬道廣場'), name=el('strong','city-map-name','主城'), badge=el('span','city-indicator','隔離測試');
 title.append(eyebrow,name);hud.append(title,badge);
 const actions=el('div','city-actions');
 const mapBtn=button('地圖',()=>setMapOpen(true));mapBtn.title='開啟完整地圖';
 const statBtn=button('養成',()=>{stats.hidden=!stats.hidden;statBtn.setAttribute('aria-expanded',String(!stats.hidden))});
 const menuBtn=button('功能',()=>{quick.hidden=!quick.hidden;menuBtn.setAttribute('aria-expanded',String(!quick.hidden))});
 const immerse=button('沉浸試玩',()=>{const v=!shell.classList.contains('city-immersive'); if(cb.onImmersive)cb.onImmersive(v);else ch('immersive',v)});
 const nearBtn=button('進入',()=>cb.onEnterNear?.());nearBtn.className='city-near city-btn';nearBtn.hidden=true;
 // The trusted click is handled by the shared capture listener, even if the
 // earlier touch gesture could not unlock audio. Never override mute.
 const audioUnlock=button('點一下開啟音樂',()=>{});audioUnlock.classList.add('city-audio-unlock');
 actions.append(mapBtn,statBtn,menuBtn,immerse);
 const stats=el('aside','city-flyout city-stats');stats.hidden=true;
 const weekStatus=el('p','','目前：自由活動 ・ 第1週');
 stats.append(el('strong','','角色資訊｜測試資料'),weekStatus,el('p','','十項研習／材料／金錢摘要由既有結果投影，主城走動不改變任何數值。'));
 const statDetail=el('p','city-note','選擇欄位查看隔離資料。');for(const [s,txt] of [['金錢','測試金錢：未接正式存檔。'],['研習數值','十項均為唯讀示意。'],['材料清冊','11種材料均為唯讀示意。']])stats.append(button(s,()=>{statDetail.textContent=txt}));stats.append(button('設定',()=>{stats.hidden=true;shell.classList.remove('city-immersive');ch('immersive',false);controls.open=true;controls.scrollIntoView({block:'nearest'})}),statDetail);
 const quick=el('aside','city-flyout city-quick');quick.hidden=true;
 const quickHeading=el('strong','','功能入口');quick.append(quickHeading);
 const quickList=el('div','city-quick-list');quick.append(quickList);
 const idleHint='輕點地面尋路 ・ 按住滑動自由移動 ・ 點建築圖示前往';
 const hint=el('p','city-hint',idleHint);hint.setAttribute('aria-live','polite');
 const showHallClosed=()=>{hint.textContent='故事週暫停中，校外對戰及競賽館限週日開放。'};
 const guidance=el('div','city-bottom'); guidance.append(hint,audioUnlock,nearBtn);
 const controls=el('details','city-controls');controls.open=globalThis.matchMedia?.('(min-width:981px)').matches??false;
 controls.append(el('summary','','試玩設定、音量與診斷'));
 const controlsContent=el('div','city-controls-content'),fields=el('div','city-fields'),metrics=el('output','city-metrics');
 const refs={}; const num=(k,v)=>['music','sfx'].includes(k)?Number(v):v;
 function select(key,label,options){
  const wrap=el('label','city-control'),caption=el('span','',label),input=el('select');input.setAttribute('aria-label',label);input.dataset.cityControl=key;
  input.addEventListener('change',()=>ch(key,num(key,input.value)));wrap.append(caption,input);fields.append(wrap);refs[key]=input;
  for(const [v,t] of options){const o=el('option','',t);o.value=v;input.append(o)}return input;
 }
 select('gender','人物',[['male','男生Q版'],['female','女生Q版']]);
 select('time','日夜時段',[['dawn','清晨'],['day','白天'],['dusk','黃昏'],['night','夜晚']]);
 select('weather','天氣',[['clear','晴天'],['cloud','陰天'],['rain','柔雨']]);
 const bgmChoices=(cb.bgmChoices??[]).map(v=>Array.isArray(v)?v:[v.id,v.label]).filter(v=>v[0]&&v[0]!=='auto');
 select('bgmMode','BGM 試聽',[['auto','自動輪播'],...bgmChoices]);
 function check(key,label){const w=el('label','city-check'),i=el('input');i.type='checkbox';i.dataset.cityControl=key;i.addEventListener('change',()=>ch(key,i.checked));w.append(i,el('span','',label));fields.append(w);refs[key]=i}
 check('autoDay','自動日夜');check('autoWeather','自動天氣');check('muted','全域靜音');
 for(const [k,t] of [['music','音樂音量'],['sfx','音效音量']]){
  const w=el('label','city-control'),i=el('input'),o=el('output');i.type='range';i.dataset.cityControl=k;i.min=0;i.max=100;i.step=1;i.addEventListener('input',()=>{o.value=i.value+'%';ch(k,Number(i.value))});w.append(el('span','',t),i,o);fields.append(w);refs[k]=i;refs[k+'Out']=o;
 }
 const reset=button('重置測試位置',()=>cb.onReset?.());
 const isolatedTools=el('details','city-test-tools');isolatedTools.append(el('summary','','隔離開發工具（非正式入口）'));
 const phase=el('select','city-test-select');phase.setAttribute('aria-label','測試週狀態');
 for(const [v,t] of [['sunday','週日自由活動'],['paused','故事週暫停']]){const o=el('option','',t);o.value=v;phase.append(o)}
 phase.addEventListener('change',()=>{if(cityStoryStatus().active)return;fixturePhase=phase.value;if(['activity','library'].includes(currentFeature))renderPage(selectedGroupItem)});
 const testLinks=el('div','city-test-links');for(const [t,href] of [['問答／挑戰關試玩','#interaction'],['劇情關試玩','#panorama'],['第10批共用故事整合','#story'],['戰鬥測試中心','#battle'],['競賽試玩','#contest']]){const a=el('a','city-btn',t);a.href=href;testLinks.append(a)}
 const fixturePhaseLabel=el('label','','活動總廳狀態示意');isolatedTools.append(fixturePhaseLabel,phase,testLinks);
 controlsContent.append(fields,metrics,reset,isolatedTools,el('p','city-note','主城設定已裁決收斂。保留曲目試聽與日夜、天氣測試；正式BGM曲目及週期仍待後續裁決。'));controls.append(controlsContent);
 const mapPanel=el('div','city-overlay city-map-overlay');mapPanel.hidden=true;mapPanel.setAttribute('role','dialog');mapPanel.setAttribute('aria-modal','true');mapPanel.setAttribute('aria-label','完整地圖');
 const mapCard=el('div','city-dialog'),mapHeader=el('header','city-dialog-header'),mapBody=el('div','city-map-body'),mapImage=el('img','city-map-image'),marker=el('span','city-map-player','●'),mapDoors=el('div','city-map-doors'),mapLegend=el('div','city-map-legend'),mapExplain=el('p','city-note');
 mapImage.alt='完整地圖背景';mapBody.append(mapImage,mapDoors,marker);mapHeader.append(el('strong','','完整地圖'),button('關閉地圖',()=>setMapOpen(false)));mapCard.append(mapHeader,mapBody,mapExplain,mapLegend);mapPanel.append(mapCard);
 const feature=el('div','city-overlay city-feature-overlay');feature.hidden=true;feature.setAttribute('role','dialog');feature.setAttribute('aria-modal','true');feature.setAttribute('aria-label','館內場景');
 const featureCard=el('div','city-dialog city-feature-card'),featureHeader=el('header','city-dialog-header'),featureTitle=el('strong'),featureBack=el('div','city-feature-back'),backHallBtn=button('返回館內',()=>renderPage(null)),returnBtn=button('返回主城',()=>cb.onReturn?.()),featureDesc=el('p','city-note');
 const layout=el('div','city-feature-layout'),scenePane=el('div','city-feature-scene'),sceneImageBox=el('div','city-scene-imagebox'),sceneCaption=el('p','city-scene-caption'),sceneLoad=el('p','city-scene-loading');
 const homePanoControls=el('div','city-home-pano-controls'),homePanoOriginal=button('原圖',()=>changeHomeMode('original')),homePanoSphere=button('環景',()=>changeHomeMode('sphere')),homePanoReset=button('視角回正',()=>homeSphere?.reset()),homePanoStatus=el('output','city-home-pano-status');
 homePanoControls.hidden=true;homePanoControls.append(homePanoOriginal,homePanoSphere,homePanoReset,homePanoStatus);
 scenePane.append(sceneImageBox,homePanoControls,sceneCaption,sceneLoad);
 const right=el('div','city-feature-right'),tabs=el('div','city-feature-tabs'),detail=el('div','city-feature-detail'),genderSwitch=el('div','city-feature-gender');
 const genderBtns={male:button('男生',()=>ch('gender','male')),female:button('女生',()=>ch('gender','female'))};
 genderSwitch.append(el('span','','試玩性別'),genderBtns.male,genderBtns.female);
 featureBack.append(backHallBtn,returnBtn);featureHeader.append(featureTitle,featureBack);
 right.append(featureDesc,genderSwitch,tabs,detail);layout.append(scenePane,right);
 featureCard.append(featureHeader,layout,el('small','city-note','正式場景 ・ 隔離功能測試；不扣資源、不建立正式進度，第5階段正式接線'));feature.append(featureCard);
 stage.append(canvas,hud,actions,stats,quick,guidance,mapPanel,feature);shell.append(picker,qualityBar,stage,controls);container.append(shell);
 function setMapOpen(value){mapOpen=Boolean(value);mapPanel.hidden=!mapOpen;mapBtn.setAttribute('aria-expanded',String(mapOpen));if(mapOpen){if(state.map){const url=state.mapImageURL??(cb.assetURL?cb.assetURL(state.map.background):state.map.background);if(url)mapImage.src=url;}quick.hidden=true;stats.hidden=true; mapPanel.querySelector('button')?.focus()}else mapBtn.focus()}
 const resolveAsset=p=>cb.assetURL?cb.assetURL(p):'../../'+p;
 const appearance=createAppearanceStore({assetURL:resolveAsset}),images=createDisplayImageCache({assetURL:resolveAsset,limit:6});
 const browsePrefs=new Map();
 let appearanceGeneration=0,sceneGeneration=0,contestPromise=null,hallIndexPromise=null,activeSceneKey='',homeSphere=null,homeSphereKey='',homeMode='sphere';
 function releaseHomeSphere(){homeSphere?.dispose();homeSphere=null;homeSphereKey='';homePanoControls.hidden=true}
 function markHomeMode(mode){homePanoOriginal.setAttribute('aria-pressed',String(mode==='original'));homePanoSphere.setAttribute('aria-pressed',String(mode==='sphere'));homePanoReset.disabled=mode!=='sphere'}
 function changeHomeMode(mode){homeMode=mode;markHomeMode(mode);if(!homeSphere)return;if(mode==='sphere')void homeSphere.show();else{homeSphere.hide();homePanoStatus.textContent='正式原始場景'}}
 function configureHomeSphere(composition,scene){
  homePanoControls.hidden=false;
  homePanoSphere.disabled=!scene.panorama;homePanoReset.disabled=!scene.panorama||homeMode!=='sphere';
  if(!scene.panorama){releaseHomeSphere();homePanoControls.hidden=false;homePanoSphere.disabled=true;homePanoReset.disabled=true;markHomeMode('original');homePanoReset.disabled=true;homePanoStatus.textContent='此場景環景尚未完成';return}
  if(homeSphereKey===scene.path&&homeSphere)return;
  releaseHomeSphere();homePanoControls.hidden=false;homePanoSphere.disabled=false;
  const surface=composition.querySelector('.city-home-panorama');
  const view=createSphereCanvasView({canvas:surface,raw:{id:scene.id,...scene.panorama},load:path=>images.load(path),onChange:s=>{if(!s.visible)return;homePanoStatus.textContent=s.renderedPose?'左右 '+Math.round(s.renderedPose.yaw)+'° ／ 仰視 '+Math.round(s.renderedPose.pitch)+'°':'載入環景…'},onError:e=>{homeMode='original';markHomeMode('original');homePanoStatus.textContent='環景暫不可用，保留原圖：'+e.message;}});
  homeSphere=view;homeSphereKey=scene.path;markHomeMode(homeMode);
  if(homeMode==='sphere')void homeSphere.show();else homePanoStatus.textContent='正式原始場景';
 }
 const gender=()=>state.config?.gender??'male';
 const fixtureWeek=1,fixtureContest=OFFICIAL_CONTESTS[(fixtureWeek-1)%OFFICIAL_CONTESTS.length];
 const group=()=>GROUPS[currentFeature]??null;
 function setGenderButtons(){
  genderSwitch.hidden=!(currentFeature==='shop'&&selectedGroupItem===1);genderSwitch.firstChild.textContent='造型性別試看（正式變更40,000金錢）';
  for(const [k,b] of Object.entries(genderBtns)){b.setAttribute('aria-pressed',String(k===gender()));b.disabled=!!state.config?.pendingGender||k===gender()}
 }
 function sceneError(error,token){if(!disposed&&token===sceneGeneration){sceneLoad.textContent='場景尚未載入：'+String(error?.message??error);sceneLoad.hidden=false}}
 function clearScene(){sceneGeneration++;activeSceneKey='';releaseHomeSphere();sceneImageBox.replaceChildren();sceneCaption.textContent='';sceneLoad.hidden=true}
 function hallIndex(){
  if(!hallIndexPromise)hallIndexPromise=fetch(resolveAsset('assets/main-city/index.json')).then(r=>{if(!r.ok)throw Error('主城索引 '+r.status);return r.json()}).then(index=>new Map(index.rows.filter(r=>r.kind==='city-hall').map(r=>[r.path,r]))).catch(e=>{hallIndexPromise=null;throw e});
  return hallIndexPromise;
 }
 function displayHall(path,caption,explicitRow=null){
  const token=++sceneGeneration,key='hall|'+path,isCityHall=path.startsWith('assets/main-city/halls/');
  if(activeSceneKey===key&&sceneImageBox.firstChild?.naturalWidth>0){sceneCaption.textContent=caption;sceneLoad.hidden=true;return}
  releaseHomeSphere();activeSceneKey='';
  sceneLoad.textContent='載入場景…';sceneLoad.hidden=false;
  Promise.all([images.load(path),explicitRow?Promise.resolve(explicitRow):isCityHall?hallIndex().then(rows=>rows.get(path)):Promise.resolve(null)]).then(([,row])=>{
   if(disposed||token!==sceneGeneration)return;
   const img=el('img','city-hall-background');img.alt=caption;img.src=resolveAsset(path);sceneImageBox.replaceChildren(img);
   if(row){
    const surface=el('canvas','city-home-panorama');surface.hidden=true;surface.tabIndex=0;surface.setAttribute('aria-label',caption+'環景，以單指直接滑動');sceneImageBox.append(surface);
    configureHomeSphere(sceneImageBox,row);
   }
   activeSceneKey=key;sceneCaption.textContent=caption;sceneLoad.hidden=true;
  }).catch(e=>sceneError(e,token));
 }
 function displayHome(override=null,kind=null){
  const token=++sceneGeneration;sceneLoad.textContent='載入住宅與立繪…';sceneLoad.hidden=false;
  appearance.load().then(async()=>{
   if(disposed||token!==sceneGeneration||!['residence','shop'].includes(currentFeature))return;
   const scene=kind==='residence'&&override?override:appearance.current('residence',gender()),person=kind==='outfit'&&override?override:appearance.current('outfit',gender());
   if(!scene||!person)throw Error('初始住宅或性別立繪不在正式索引');
   await Promise.all([images.load(scene.path),images.load(person.path)]);
   if(disposed||token!==sceneGeneration||!['residence','shop'].includes(currentFeature))return;
   let composition=sceneImageBox.querySelector('.city-home-preview');
   if(!composition){composition=el('div','city-home-preview');const surface=el('canvas','city-home-panorama');surface.hidden=true;surface.tabIndex=0;surface.setAttribute('aria-label','住宅環景，以單指直接滑動');composition.append(el('img','city-home-background'),el('img','city-home-person'),surface);sceneImageBox.replaceChildren(composition)}
   const background=composition.children[0],character=composition.children[1];
   background.alt=scene.name;character.alt=person.name+'完整立繪';const homeURL=resolveAsset(scene.path),personURL=resolveAsset(person.path);if(background.getAttribute('src')!==homeURL)background.src=homeURL;if(character.getAttribute('src')!==personURL)character.src=personURL;
   configureHomeSphere(composition,scene);activeSceneKey='home|'+scene.path+'|'+person.path;sceneCaption.textContent=(override&&kind==='residence'?'預覽住宅：':'目前住宅：')+scene.name+' ／ '+(override&&kind==='outfit'?'預覽造型：':'目前造型：')+person.name;sceneLoad.hidden=true;
  }).catch(e=>sceneError(e,token));
 }
 function contestBackground(){
  if(!contestPromise)contestPromise=fetch(resolveAsset('assets/contest/index.json')).then(r=>{if(!r.ok)throw Error('競賽索引 '+r.status);return r.json()}).then(normalizeContestIndex).catch(e=>{contestPromise=null;throw e});
  return contestPromise.then(index=>findBackground(index,fixtureContest));
 }
 function displayScene(){
  if(currentFeature==='residence'||(currentFeature==='shop'&&selectedGroupItem!==null)){displayHome();return}
  if(currentFeature==='contest'&&selectedGroupItem===0){
   const token=++sceneGeneration;sceneLoad.hidden=false;sceneLoad.textContent='載入當週競賽場景…';
   contestBackground().then(bg=>{
    if(disposed||token!==sceneGeneration||currentFeature!=='contest'||selectedGroupItem!==0)return;
    if(!bg?.path)throw Error('當週競賽背景未索引');
    displayHall(bg.path,'第'+fixtureWeek+'週 · '+fixtureContest.name+'（競賽專屬背景）');
   }).catch(e=>sceneError(e,token));return;
  }
  displayHall('assets/main-city/halls/'+currentFeature+'.webp',group().title);
 }
 function showFeature(door){
  const id=typeof door==='string'?door:door?.id;
  if(state.map?.kind==='academy'&&doorAllowed(id)){
   const d=state.map.doors.find(x=>x.id===id);currentFeature=id;selectedGroupItem=null;clearScene();
   feature.dataset.cityHall=id;feature.dataset.cityPage='hall';feature.dataset.layout=d.kind==='scene'?'scene':'content';
   quick.hidden=true;stats.hidden=true;if(mapOpen){mapOpen=false;mapPanel.hidden=true}
   featureTitle.textContent=d.label;returnBtn.textContent='返回學院地圖';backHallBtn.hidden=true;genderSwitch.hidden=true;tabs.hidden=true;detail.hidden=false;featureDesc.hidden=true;
   tabs.replaceChildren();detail.replaceChildren();scenePane.hidden=d.kind!=='scene';
   if(d.kind==='scene'){displayHall(d.scenePath,d.label);detail.append(el('p','city-note','既有正式場景預覽。此處尚未接入任務、研習或故事權威。'))}
   else{detail.append(el('h3','','共同對外出入口'),el('p','city-note','正式系統可直接前往主城或其他39所學院；本次僅提供返回主城的隔離測試，不接正式跨院傳送。'),button('返回主城（測試）',()=>cb.onMapSwitch?.('radial')))}
   feature.hidden=false;returnBtn.focus({preventScroll:true});return;
  }
  if(!GROUPS[id])return;if(!canEnterCityHall(id)){showHallClosed();return}returnBtn.textContent='返回主城';currentFeature=id;selectedGroupItem=null;clearScene();
  feature.dataset.cityHall=id;quick.hidden=true;stats.hidden=true;if(mapOpen){mapOpen=false;mapPanel.hidden=true}
  feature.hidden=false;renderPage(null);returnBtn.focus({preventScroll:true});
 }
 function renderAppearance(type,mode,host){
  const token=++appearanceGeneration;host.append(el('p','city-note','載入既有正式外觀目錄…'));
  appearance.load().then(()=>{
   if(disposed||token!==appearanceGeneration||!host.isConnected)return;
   host.replaceChildren();
   const sex=gender(),owned=id=>appearance.owned(type,id),isShop=mode==='shop';
   const note=el('p','city-note',isShop?'持有狀態是獨立示意；本階段不購入、不扣款、不寫存檔。':'測試頁所有外觀皆可免費試換；正式遊戲僅允許已擁有內容，試換不代表取得所有權。');
   const filter=el('div','city-appearance-filter'),find=el('input'),ownedSelect=el('select'),tierSelect=el('select'),jump=el('select');
   function option(select,v,label){const n=el('option','',label);n.value=v;select.append(n)}
   find.type='search';find.placeholder='搜尋名稱／學院';find.setAttribute('aria-label','搜尋外觀名稱');
   ownedSelect.setAttribute('aria-label','持有狀態篩選');option(ownedSelect,'all','全部商品');option(ownedSelect,'owned','示意已持有');option(ownedSelect,'locked','示意未持有');
   tierSelect.setAttribute('aria-label','外觀分類');option(tierSelect,'all','全部分類');if(type==='residence'){if(!isShop)option(tierSelect,'0','免費初始住宅');for(let i=1;i<=6;i++)option(tierSelect,String(i),'第'+i+'階')}else{if(!isShop)option(tierSelect,'0','初始造型');option(tierSelect,'1','一般造型');option(tierSelect,'2','高階造型')}
   jump.setAttribute('aria-label','跳至外觀');
   filter.append(find,tierSelect);if(isShop)filter.append(ownedSelect);filter.append(jump);
   const view=el('div','city-appearance-view'),im=el('img','city-appearance-image'),summary=el('div','city-appearance-summary'),nav=el('div','city-preview-nav'),count=el('span','city-note'),thumbs=el('div','city-appearance-thumbs');
   const prev=button('上一件',()=>{index=Math.max(0,index-1);sync()}),next=button('下一件',()=>{index=Math.min(items.length-1,index+1);sync()});
   nav.append(prev,count,next);view.append(im,summary);host.append(filter,view,nav,thumbs,note);
   const prefKey=mode+'|'+type,old=browsePrefs.get(prefKey)??{};
   find.value=old.query??'';tierSelect.value=old.tier??'all';ownedSelect.value=old.owned??'all';
   let items=[],index=0,drawToken=0,selection=old.id??(!isShop?appearance.current(type,sex)?.id:null);
   function refresh(){
    const saved=items[index]?.id??selection;items=filterAppearanceRows(appearance.rows(type,sex,mode),{query:find.value,tier:tierSelect.value,owned:ownedSelect.value,isOwned:owned});jump.replaceChildren();
    items.forEach((item,i)=>option(jump,item.id,(i+1)+'・'+item.name));
    index=Math.max(0,items.findIndex(x=>x.id===saved));sync();
   }
   function sync(){
    const req=++drawToken;summary.replaceChildren();thumbs.replaceChildren();const item=items[index];prev.disabled=index<=0;next.disabled=index>=items.length-1;jump.disabled=!item;
    browsePrefs.set(prefKey,{query:find.value,tier:tierSelect.value,owned:ownedSelect.value,id:item?.id});
    count.textContent=items.length?((index+1)+' / '+items.length):'沒有符合的項目';
    if(!item){im.removeAttribute('src');im.hidden=true;return}
    jump.value=item.id;im.hidden=false;im.alt=item.name;const url=resolveAsset(item.path);if(im.getAttribute('src')!==url)im.src=url;
    // Only the viewed item's decoded resource is warmed; adjacent thumbnails
    // are lazy visible DOM images. No all-collection image allocation.
    images.load(item.path).catch(()=>{if(drawToken===req&&host.isConnected)im.alt=item.name+'（暫未載入）'});
    const active=appearance.current(type,sex)?.id===item.id;displayHome(active?null:item,type);
    summary.append(el('h3','',item.name),el('p','',item.description),el('p','city-note',(owned(item.id)?'示意已持有':'示意未持有')+(active?' ・ 目前試用':'')));
    if(isShop){
     summary.append(el('p','','研究定價：'+item.price.toLocaleString('zh-TW')+' 金錢（非正式售價）'));
     const b=button(owned(item.id)?'已持有 ・ 前往私人住宅更換':'購買（第5階段接線）',()=>{});b.disabled=true;summary.append(b);
    }else{
     const b=button(active?'目前使用':'試換此'+(type==='residence'?'住宅':'造型')+'（僅示意）',()=>{if(appearance.choose(type,item.id,sex)){sync()}});b.disabled=active;summary.append(b);
    }
    for(let j=Math.max(0,index-1);j<=Math.min(items.length-1,index+1);j++){
     const candidate=items[j],b=button('',()=>{index=j;sync()}),img=el('img'),label=el('span','',candidate.name);img.alt='';img.loading='lazy';img.decoding='async';img.src=resolveAsset(candidate.path);b.setAttribute('aria-label','試看 '+candidate.name);b.setAttribute('aria-pressed',String(j===index));b.append(img,label);thumbs.append(b);
    }
   }
   find.addEventListener('input',refresh);for(const field of [ownedSelect,tierSelect])field.addEventListener('change',refresh);jump.addEventListener('change',()=>{index=Math.max(0,items.findIndex(x=>x.id===jump.value));sync()});refresh();
  }).catch(()=>{if(disposed||token!==appearanceGeneration||!host.isConnected)return;host.replaceChildren(el('p','city-note','外觀目錄暫時無法載入。尚未執行任何正式操作。'),button('重新載入外觀目錄',()=>{host.replaceChildren();renderAppearance(type,mode,host)}))});
 }
 function renderPage(i){
  const g=group();if(!g)return;reader?.dispose();reader=null;const pageGeneration=++appearanceGeneration;selectedGroupItem=i;feature.dataset.cityPage=i===null?'hall':String(i);
  const kind=i===null?'hall':g.items[i][3],book=kind==='chronicle',scene=i===null||['residence','outfit','contest','scenes'].includes(kind);
  feature.dataset.layout=book?'book':scene?'scene':'content';featureTitle.textContent=i===null?g.title:kind==='week'&&fixturePhase==='paused'?'繼續故事':g.items[i][0];
  featureDesc.hidden=i!==null;featureDesc.textContent=g.desc;setGenderButtons();backHallBtn.hidden=i===null;tabs.hidden=i!==null;detail.hidden=i===null;
  scenePane.hidden=!scene;if(!scene)clearScene();
  tabs.replaceChildren();detail.replaceChildren();
  if(i===null){
   tabs.dataset.entryCount=String(g.items.length);
   g.items.forEach(([label,status,description,asset],j)=>{const title=asset==='week'&&fixturePhase==='paused'?'繼續故事':label;const b=button('',()=>{renderPage(j);backHallBtn.focus({preventScroll:true})});if(asset==='replay'&&cityStoryStatus().isStoryWeek){b.disabled=true;b.title='故事回顧僅週日開放';b.setAttribute('aria-label',label+'（週日開放）')}b.classList.add('city-feature-entry');b.dataset.entryId=asset;const im=el('img','city-entry-art');im.alt='';im.decoding='async';im.src=resolveAsset('assets/main-city/ui/entry/'+asset+'.webp');b.append(im,el('span','city-entry-label',title+(b.disabled?'（週日開放）':'')));tabs.append(b)});
   if(currentFeature==='contest'){const info=el('p','city-contest-week','第'+fixtureWeek+'週 · '+fixtureContest.name+'｜'+fixtureContest.axes.join('、'));tabs.prepend(info)}
   displayScene();return;
  }
  if(book){reader=createChronicleReader({container:detail,assetURL:resolveAsset});return}
  const [title,status,description]=g.items[i];
  if(currentFeature==='shop'||currentFeature==='residence'){
   const host=el('div','city-appearance');detail.append(el('div','city-feature-status',status),host);
   renderAppearance(kind==='outfit'?'outfit':'residence',currentFeature==='shop'?'shop':'private',host);
   return;
  }
  if(scene&&kind!=='scenes')displayScene();else if(kind==='scenes')clearScene();
  renderCityFixture({host:detail,kind,phase:fixturePhase,assetURL:resolveAsset,contest:fixtureContest,displayScene:(row)=>{displayHall(row.path,row.name,row)},isCurrent:()=>!disposed&&appearanceGeneration===pageGeneration&&group()===g&&selectedGroupItem===i});
 }

 function openReviewPage(){if(currentFeature==='library'){const i=group().items.findIndex(row=>row[3]==='replay');if(i>=0)renderPage(i)}}
 function hideFeature(){
  if(currentFeature!==null){reader?.dispose();reader=null;currentFeature=null;selectedGroupItem=null;appearanceGeneration++;clearScene();feature.hidden=true;delete feature.dataset.cityHall;delete feature.dataset.cityPage;returnBtn.textContent='返回主城';detail.replaceChildren();tabs.replaceChildren();canvas.focus({preventScroll:true})}
 }
 const clickDoor=(id,mode)=>{if(!doorAllowed(id)){showHallClosed();return}hint.textContent=idleHint;quick.hidden=true;cb.onDoor?.(id,mode)};
 let renderedMap='',renderedQuick='';
 function update(next={}){
  if(disposed)return;const previousGender=state.config?.gender;state={...state,...next};const {map,position,near,metrics:m={},prefs={},config:c={}}=state;
  if(state.maps&&mapSelect.options.length!==state.maps.length){mapSelect.replaceChildren();for(const candidate of state.maps){const o=el('option','',candidate.kind==='academy'?'學院地圖｜'+candidate.label:'主城');o.value=candidate.id;mapSelect.append(o)}}
  if(map){mapSelect.value=map.id;mapSelect.disabled=Boolean(state.feature);const academy=map.kind==='academy';statBtn.hidden=academy;isolatedTools.hidden=academy;menuBtn.hidden=academy;eyebrow.textContent=academy?'萬道學園 ・ 學院探索':'萬道學園 ・ 正式萬道廣場';}
  qualityBar.hidden=map?.id!=='radial'||Boolean(state.feature);const q=state.tileQuality;if(q){for(const [id,b] of Object.entries(qualityOptions))b.setAttribute('aria-pressed',String(id===q.active));const t=CITY_TILE_QUALITY[q.active];const msg=t.label+'｜6片 '+t.bytes.toLocaleString('en-US')+' bytes｜減少 '+(q.reduction*100).toFixed(2)+'%'+(q.pending?'｜載入 '+CITY_TILE_QUALITY[q.pending].label+'…':'')+(q.error?'｜'+q.error:'');if(qualityStatus.textContent!==msg)qualityStatus.textContent=msg;}
  const story=cityStoryStatus(),ss=story.snapshot;
  if(story.active){fixturePhase=story.isStoryWeek?'paused':'sunday';phase.disabled=true;phase.value=fixturePhase;fixturePhaseLabel.textContent='第10批隔離故事進度（實際狀態，不可手動覆寫）';badge.textContent=story.isStoryWeek?'故事週暫停':'週日自由活動';weekStatus.textContent=story.isStoryWeek?`第${ss.week}週・週${'一二三四五六'[ss.day-1]??''} ｜本日 ${ss.daySuccesses}/5，本週 ${ss.weekSuccesses}/30`:`目前：週日自由活動 ・ 第${ss.week}週`; }
  else{phase.disabled=false;fixturePhaseLabel.textContent='活動總廳狀態示意'}
  audioUnlock.hidden=Boolean(prefs.muted||Number(prefs.music)===0||!state.audio?.needsUnlock);
  const all={...c,...prefs};for(const [k,n] of Object.entries(refs)){if(k.endsWith('Out'))continue;let v=all[k];if(v==null)continue;if(k==='weather'&&v==='cloudy')v='cloud';if(n.type==='checkbox')n.checked=Boolean(v);else if(document.activeElement!==n&&n.value!==String(v))n.value=String(v);if(refs[k+'Out'])refs[k+'Out'].value=String(v)+'%';}
  if(map){name.textContent=map.label??map.id;const imageURL=state.mapImageURL??(cb.assetURL?cb.assetURL(map.background):map.background);const mk=map.id+'|'+imageURL;
   if(mk!==renderedMap){renderedMap=mk;mapBody.style.aspectRatio=map.width+'/'+map.height;mapBody.style.setProperty('--city-map-ratio',String(map.width/map.height));if(imageURL&&mapOpen)mapImage.src=imageURL;else mapImage.removeAttribute('src');mapDoors.replaceChildren();mapLegend.replaceChildren();
    for(const d of map.doors??[]){const text=(GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id);const choose=()=>{if(!doorAllowed(d.id)){showHallClosed();return}setMapOpen(false);cb.onMap?.(d.id)};const b=button(text,choose);b.dataset.doorId=d.id;b.dataset.openLabel=text;b.className='city-map-door city-btn';b.style.left=(d.x/map.width*100)+'%';b.style.top=(d.y/map.height*100)+'%';mapDoors.append(b);const legend=button(text,choose);legend.dataset.doorId=d.id;legend.dataset.openLabel=text;mapLegend.append(legend)}
    mapExplain.textContent=map.kind==='academy'?'點選入口標記或名稱，自動步行前往並進入；不瞬間傳送。':'點選入口標記自動尋路；不瞬間傳送。';
   }
   if(position){marker.style.left=position.x/map.width*100+'%';marker.style.top=position.y/map.height*100+'%'}
   if(map.id!==renderedQuick){renderedQuick=map.id;quick.hidden=true;menuBtn.setAttribute('aria-expanded','false');quickList.replaceChildren();quickHeading.textContent='自動尋路';for(const d of map.kind==='academy'?[]:map.doors??[]){const text=(GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id)+' · 前往';const b=button(text,()=>clickDoor(d.id,'route'));b.dataset.doorId=d.id;b.dataset.openLabel=text;quickList.append(b)}}
  }
  for(const b of [...mapDoors.querySelectorAll('button[data-door-id]'),...mapLegend.querySelectorAll('button[data-door-id]'),...quickList.querySelectorAll('button[data-door-id]')]){const allowed=doorAllowed(b.dataset.doorId);b.disabled=!allowed;const label=b.dataset.openLabel+(allowed?'':'（週日開放）');if(b.textContent!==label)b.textContent=label;b.title=allowed?'':'故事週暫停期間不開放'}
  nearBtn.hidden=!near||Boolean(currentFeature);nearBtn.disabled=!!near&&!doorAllowed(near.id);if(near)nearBtn.textContent=nearBtn.disabled?(near.label??GROUPS[near.id]?.title??near.id)+'（週日開放）':'進入 '+(near.label??GROUPS[near.id]?.title??near.id);
  const im=Boolean(c.immersive);shell.classList.toggle('city-immersive',im);immerse.textContent=im?'退出沉浸':'沉浸試玩';if(im)controls.open=false;
  const tokens=[];const fps=m.fps??(m.p50>0?1000/m.p50:null),distance=m.distance??m.travel;if(Number.isFinite(fps))tokens.push(Math.round(fps)+' FPS');if(Number.isFinite(distance))tokens.push('移動 '+distance.toFixed(0)+' u');if(Number.isFinite(m.elapsed))tokens.push('行走 '+m.elapsed.toFixed(1)+' s');if(Number.isFinite(m.p95))tokens.push('P95 '+m.p95.toFixed(1)+' ms');if(Number.isFinite(m.tiles))tokens.push('切片 '+m.tiles);if(position)tokens.push('位置 '+Math.round(position.x)+', '+Math.round(position.y));metrics.textContent=tokens.join(' ・ ')||'等待場景載入';
  if('feature' in next){const id=typeof next.feature==='string'?next.feature:next.feature?.id;if(id&&id!==currentFeature)showFeature(next.feature);else if(!id&&currentFeature)hideFeature()}
  if(!feature.hidden&&map?.kind!=='academy')setGenderButtons();
  if(previousGender&&previousGender!==c.gender&&['shop','residence'].includes(currentFeature))renderPage(selectedGroupItem);
 }
 const keydown=e=>{if(e.key==='Escape'){if(mapOpen)setMapOpen(false);else if(!quick.hidden)quick.hidden=true;else if(!stats.hidden)stats.hidden=true;else if(currentFeature){if(selectedGroupItem!==null)renderPage(null);else cb.onReturn?.()}}};shell.addEventListener('keydown',keydown);
 return {canvas,shell,stage,update,showFeature,hideFeature,setMapOpen,openReviewPage,showHallClosed,getAppearanceStats(){return {...appearance.stats(),gender:gender(),images:images.stats(),hall:currentFeature,page:selectedGroupItem===null?'hall':selectedGroupItem,panorama:homeSphere?.status()??null}},dispose(){disposed=true;reader?.dispose();reader=null;releaseHomeSphere();appearanceGeneration++;sceneGeneration++;appearance.dispose();images.dispose();shell.removeEventListener('keydown',keydown);shell.remove()}};
}
