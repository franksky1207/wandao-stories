import {createChronicleReader} from './chronicle-reader.mjs';
import {renderCityFixture} from './fixture-pages.mjs';
import {createSphereCanvasView} from '../panorama/sphere-view.mjs';
import {createAppearanceStore,createDisplayImageCache,filterAppearanceRows} from './appearance.mjs';
import {OFFICIAL_CONTESTS} from '../contest/authority.mjs';
import {normalizeContestIndex,findBackground} from '../contest/presentation.mjs';
import {TASK_MARKERS} from '../exploration/task-guidance.mjs';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,fn)=>{const n=el('button','city-btn',text);n.type='button';n.addEventListener('click',fn);return n};
export const GROUPS={
 activity:{title:'活動總廳',symbol:'✦',desc:'研習、競賽、校外戰鬥與任務可在各自的額度內進行。',items:[
 ['活動總覽','現實時間活動','查看可進行的活動。','week']]},
 workshop:{title:'工坊',symbol:'⚒',desc:'查看裝備製作、洗煉及材料；此處只供預覽。',items:[
 ['製作裝備','武器／防具／飾品','依所習得的製作技能與材料決定可製作的裝備。','craft'],
 ['洗煉','詞綴與鎖定','查看詞綴選擇與鎖定方式。','wash'],
 ['裝備管理','穿戴、鎖定、分解','已裝備或鎖定的物品不可分解。','gear'],
 ['材料清冊','11種材料','顯示持有及產量；不在主城採集。','materials']]},
 battle:{title:'校外門',symbol:'⚔',desc:'習得具傷害能力的主動技能後即可開始挑戰。',items:[
 ['校外挑戰','200 關挑戰','須習得至少一個具傷害能力主動技能。失敗免費重試。','battle']]},
 contest:{title:'競賽館',symbol:'♜',desc:'每日各項競賽、參賽資格及獎盃。',items:[
 ['每日競賽','每日13項','每日每項競賽可參加一次。','contest'],
 ['榮譽獎盃','競賽成果預覽','查看競賽成果與獎盃。','trophy']]},
 shop:{title:'外觀商店',symbol:'♧',desc:'預覽住宅與造型；不會實際購買。',items:[
 ['住宅預覽','40棟付費住宅','查看住宅、參考價格及購買條件。','residence'],
 ['造型預覽','120款造型','查看一般與高階造型及參考價格。','outfit']]},
 library:{title:'資料館',symbol:'▤',desc:'閱讀、圖鑑及能力總覽。',items:[
 ['個人能力','技能、道具及門檻','查看技能、特殊道具及取得條件。','abilities'],
 ['研習總覽','十項研習資訊','查看十項研習能力。','study'],
 ['學院一覽','40院資料','查看各學院的基本資料。','academies'],
 ['任務總覽','120條能力路線','按學院查看各項任務。','stories'],
 ['學院場景圖鑑','40院・120景','預覽各學院的場景與環景。','scenes'],
 ['任務回顧','紀事錄預覽','閱讀紀事錄示例。','replay'],
 ['紀事錄','紀事錄預覽','閱讀已提供的紀事錄示例。','chronicle']]},
 arcade:{title:'遊藝館',symbol:'◇',desc:'預覽各種挑戰玩法。',items:[
 ['挑戰遊戲','挑戰玩法','查看挑戰玩法與體驗方式。','arcade']]},
 residence:{title:'私人住宅',symbol:'⌂',desc:'預覽住宅與角色造型；可免費試換，不會取得所有權。',items:[
 ['更換住宅','41 款住宅預覽','免費初始住宅及40棟付費收藏可自由試換。','residence'],
 ['更換造型','121 種造型預覽','初始造型與120款學院造型皆可試換。','outfit']]}
};
export function createCityUI(container,cb={}){
 container.replaceChildren();
 const shell=el('section','city-ui'), stage=el('div','city-stage'), canvas=el('canvas','city-canvas');
 canvas.tabIndex=0;canvas.setAttribute('aria-label',cb.exploration?'探索地圖，輕點尋路、按住滑動移動、選擇NPC或入口':'主城可行走畫面，輕點尋路、按住滑動移動');
 let state={},mapOpen=false,externalMapClose=null,currentFeature=null,selectedGroupItem=null,disposed=false,reader=null;
 if(cb.exploration)shell.classList.add('city-exploration-host');
 const ch=(key,value)=>cb.onChange?.(key,value);
 const doorAllowed=id=>Boolean(state.map?.doors.some(d=>d.id===id));
 const picker=el('label','city-map-picker'),mapSelect=el('select','city-map-select');
 mapSelect.setAttribute('aria-label','選擇試玩地圖');mapSelect.dataset.cityControl='mapId';
 mapSelect.addEventListener('change',()=>cb.onMapSwitch?.(mapSelect.value));
 picker.append(el('span','','地圖試玩'),mapSelect);if(cb.exploration)picker.hidden=true;
 const hud=el('div','city-hud'), title=el('div','city-heading'), eyebrow=el('span','city-kicker','萬道學園 ・ 萬道廣場'), name=el('strong','city-map-name','主城'), badge=el('span','city-indicator','試玩');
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
 actions.append(mapBtn,statBtn,menuBtn,immerse);if(cb.exploration){statBtn.hidden=true;immerse.hidden=true;}if(cb.externalFrame){immerse.hidden=true;statBtn.hidden=true;}
 const stats=el('aside','city-flyout city-stats');stats.hidden=true;
 const weekStatus=el('p','','目前：自由探索・試玩');
 stats.append(el('strong','','角色資訊｜測試資料'),weekStatus,el('p','','十項研習／材料／金錢摘要由既有結果投影，主城走動不改變任何數值。'));
 const statDetail=el('p','city-note','選擇欄位查看隔離資料。');for(const [s,txt] of [['金錢','測試金錢：未接正式存檔。'],['研習數值','十項均為唯讀示意。'],['材料清冊','11種材料均為唯讀示意。']])stats.append(button(s,()=>{statDetail.textContent=txt}));stats.append(button('設定',()=>{stats.hidden=true;shell.classList.remove('city-immersive');ch('immersive',false);controls.open=true;controls.scrollIntoView({block:'nearest'})}),statDetail);
 const quick=el('aside','city-flyout city-quick');quick.hidden=true;
 const quickHeading=el('strong','','功能入口');quick.append(quickHeading);
 const quickList=el('div','city-quick-list');quick.append(quickList);
 const idleHint='輕點地面尋路 ・ 按住滑動自由移動 ・ 點建築圖示前往';
 const hint=el('p','city-hint',idleHint);hint.setAttribute('aria-live','polite');
 const showHallClosed=()=>{hint.textContent='此入口目前不可用。'};
 const guidance=el('div','city-bottom'); guidance.append(hint,audioUnlock,nearBtn);
 const controls=el('details','city-controls');controls.open=globalThis.matchMedia?.('(min-width:981px)').matches??false;
 controls.append(el('summary','',cb.externalFrame?'人物與環境設定':cb.exploration?'人物、環境與音量設定':'試玩設定、音量與診斷'));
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
 check('autoDay','自動日夜');check('autoWeather','自動天氣');check('muted','全域靜音');if(cb.externalFrame)refs.muted.closest('label').hidden=true;
 for(const [k,t] of [['music','音樂音量'],['sfx','音效音量']]){
  const w=el('label','city-control'),i=el('input'),o=el('output');i.type='range';i.dataset.cityControl=k;i.min=0;i.max=100;i.step=1;i.addEventListener('input',()=>{o.value=i.value+'%';ch(k,Number(i.value))});w.append(el('span','',t),i,o);if(cb.externalFrame)w.hidden=true;fields.append(w);refs[k]=i;refs[k+'Out']=o;
 }
 const reset=button('重置測試位置',()=>cb.onReset?.());
 const isolatedTools=el('details','city-test-tools');isolatedTools.append(el('summary','','隔離開發工具（非正式入口）'));
 const testLinks=el('div','city-test-links');for(const [t,href] of [['問答／挑戰／劇情試玩','#interaction'],['研習系統試玩','#study'],['環景試玩','#art?view=panorama'],['戰鬥測試中心','#battle'],['競賽試玩','#contest']]){const a=el('a','city-btn',t);a.href=href;testLinks.append(a)}
 isolatedTools.append(testLinks);
 if(cb.externalFrame){isolatedTools.hidden=true;metrics.hidden=true;}controlsContent.append(fields,metrics,reset,isolatedTools,el('p','city-note',cb.externalFrame?'此處可自由試換人物、環境及曲目，不會購買外觀或影響正式進度。':cb.exploration?'外觀與音量只影響試玩畫面。':'可試聽曲目並調整日夜、天氣。'));if(cb.exploration){reset.hidden=true;isolatedTools.hidden=true;metrics.hidden=true;}controls.append(controlsContent);
 const mapPanel=el('div','city-overlay city-map-overlay');mapPanel.hidden=true;mapPanel.setAttribute('role','dialog');mapPanel.setAttribute('aria-modal','true');mapPanel.setAttribute('aria-label','完整地圖');
 const mapCard=el('div','city-dialog'),mapHeader=el('header','city-dialog-header'),mapBody=el('div','city-map-body'),mapImage=el('img','city-map-image'),marker=el('span','city-map-player','●'),mapDoors=el('div','city-map-doors'),mapLegend=el('div','city-map-legend'),mapExplain=el('p','city-note');
 const taskLayer=el('div','city-task-markers'),taskLegend=el('div','city-task-markers-legend'),taskFilter=el('select'),taskFilterLabel=el('label','city-task-filter','任務標記'),taskCaption=el('p','city-task-caption');let taskMapRows=[],taskMapKey='';
 if(cb.exploration&&cb.sharedControls){if(!document.querySelector('link[data-city-task-marker-style]')){const link=el('link');link.rel='stylesheet';link.href=new URL('./task-markers.css',import.meta.url).href;link.dataset.cityTaskMarkerStyle='';document.head.append(link)}taskFilter.setAttribute('aria-label','所在地圖任務篩選');for(const [v,label] of [['all','全部任務標記'],...Object.entries(TASK_MARKERS).map(([v,m])=>[v,m.glyph+' '+m.label])]){const o=el('option','',label);o.value=v;taskFilter.append(o)}taskFilterLabel.append(taskFilter);taskFilter.addEventListener('change',()=>renderTaskMarkers(true));}
 function renderTaskMarkers(force=false){if(!cb.exploration||!cb.sharedControls||!state.map)return;const map=state.map,signature=map.id+'|'+taskFilter.value+'|'+JSON.stringify(taskMapRows);if(!force&&signature===taskMapKey)return;taskMapKey=signature;taskLayer.replaceChildren();taskLegend.replaceChildren();const rows=taskMapRows.filter(r=>r.mapId===map.id&&TASK_MARKERS[r.marker]);const visible=rows.filter(r=>taskFilter.value==='all'||r.marker===taskFilter.value);taskCaption.textContent=visible.length?visible.length+' 個任務位置；只顯示明確指引的地點。':'目前沒有符合條件的任務標記。';
  for(const r of visible){const m=TASK_MARKERS[r.marker],label=m.label+'：'+r.label,choose=()=>{setMapOpen(false);cb.onTaskMapMarker?.(r)};const b=button(m.glyph,choose);b.className='city-task-marker';b.dataset.taskMarker=r.marker;b.dataset.taskMarkerId=r.id;b.setAttribute('aria-label',label);b.title=label;b.style.setProperty('--task-color',m.color);b.style.left=r.x/map.width*100+'%';b.style.top=r.y/map.height*100+'%';taskLayer.append(b);const l=button('',choose);l.dataset.taskMarkerLegend=r.id;l.style.setProperty('--task-color',m.color);l.append(el('span','',m.glyph),document.createTextNode(r.label+'｜'+m.label));taskLegend.append(l)}
 }
 function setTaskMarkers(rows){taskMapRows=rows??[];renderTaskMarkers()}
 mapImage.alt='完整地圖背景';mapBody.append(mapImage,mapDoors,marker,...(cb.exploration&&cb.sharedControls?[taskLayer]:[]));mapHeader.append(el('strong','','完整地圖'),button('關閉地圖',()=>setMapOpen(false)));mapCard.append(mapHeader,...(cb.exploration&&cb.sharedControls?[taskFilterLabel]:[]),mapBody,mapExplain,mapLegend,...(cb.exploration&&cb.sharedControls?[taskCaption,taskLegend]:[]));mapPanel.append(mapCard);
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
 featureCard.append(featureHeader,layout,el('small','city-note','館舍與外觀供預覽，不會消耗資源或取得物品。'));feature.append(featureCard);
 stage.append(canvas,hud,actions,stats,quick,guidance,mapPanel,feature);shell.append(picker,stage,...(cb.sharedControls?[]:[controls]));container.append(shell);
 function setMapOpen(value){const wasOpen=mapOpen;mapOpen=Boolean(value);mapPanel.hidden=!mapOpen;mapBtn.setAttribute('aria-expanded',String(mapOpen));if(mapOpen){if(state.map){const url=state.mapImageURL??(cb.assetURL?cb.assetURL(state.map.background):state.map.background);if(url)mapImage.src=url;}quick.hidden=true;stats.hidden=true; mapPanel.querySelector('button')?.focus()}else if(externalMapClose){if(wasOpen)externalMapClose()}else mapBtn.focus()}
 function mountMapPanel(host,close){externalMapClose=close;host.prepend(mapPanel);return mapPanel}
 const resolveAsset=p=>cb.assetURL?cb.assetURL(p):'../../'+p;
 const appearance=createAppearanceStore({assetURL:resolveAsset}),images=createDisplayImageCache({assetURL:resolveAsset,limit:6});
 const browsePrefs=new Map();
 let appearanceGeneration=0,sceneGeneration=0,contestPromise=null,hallIndexPromise=null,activeSceneKey='',homeSphere=null,homeSphereKey='',homeMode='sphere';
 function releaseHomeSphere(){homeSphere?.dispose();homeSphere=null;homeSphereKey='';homePanoControls.hidden=true}
 function markHomeMode(mode){homePanoOriginal.setAttribute('aria-pressed',String(mode==='original'));homePanoSphere.setAttribute('aria-pressed',String(mode==='sphere'));homePanoReset.disabled=mode!=='sphere'}
 function changeHomeMode(mode){homeMode=mode;markHomeMode(mode);if(!homeSphere)return;if(mode==='sphere')void homeSphere.show();else{homeSphere.hide();homePanoStatus.hidden=true}}
 function configureHomeSphere(composition,scene){
  homePanoControls.hidden=false;
  homePanoSphere.disabled=!scene.panorama;homePanoReset.disabled=!scene.panorama||homeMode!=='sphere';
  if(!scene.panorama){releaseHomeSphere();homePanoControls.hidden=false;homePanoSphere.disabled=true;homePanoReset.disabled=true;markHomeMode('original');homePanoReset.disabled=true;homePanoStatus.textContent='此場景環景尚未完成';return}
  if(homeSphereKey===scene.path&&homeSphere)return;
  releaseHomeSphere();homePanoControls.hidden=false;homePanoSphere.disabled=false;
  const surface=composition.querySelector('.city-home-panorama');
  const view=createSphereCanvasView({canvas:surface,raw:{id:scene.id,...scene.panorama},load:path=>images.load(path),onChange:s=>{if(!s.visible)return;homePanoStatus.hidden=Boolean(s.renderedPose);if(!s.renderedPose)homePanoStatus.textContent='載入環景…'},onError:e=>{homeMode='original';markHomeMode('original');homePanoStatus.hidden=false;homePanoStatus.textContent='環景暫不可用，已保留原圖。';}});
  homeSphere=view;homeSphereKey=scene.path;markHomeMode(homeMode);
  if(homeMode==='sphere')void homeSphere.show();else homePanoStatus.hidden=true;
 }
 const gender=()=>state.config?.gender??'male';
 const fixtureContest=OFFICIAL_CONTESTS[0];
 const group=()=>GROUPS[currentFeature]??null;
 function setGenderButtons(){
  genderSwitch.hidden=!(currentFeature==='shop'&&selectedGroupItem===1);genderSwitch.firstChild.textContent='試看性別';
  for(const [k,b] of Object.entries(genderBtns)){b.setAttribute('aria-pressed',String(k===gender()));b.disabled=!!state.config?.pendingGender||k===gender()}
 }
 function sceneError(error,token){if(!disposed&&token===sceneGeneration){sceneLoad.textContent='場景暫時無法載入，請重新進入。';sceneLoad.hidden=false}}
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
   const token=++sceneGeneration;sceneLoad.hidden=false;sceneLoad.textContent='載入競賽示意場景…';
   contestBackground().then(bg=>{
    if(disposed||token!==sceneGeneration||currentFeature!=='contest'||selectedGroupItem!==0)return;
    if(!bg?.path)throw Error('競賽背景未索引');
    displayHall(bg.path,'競賽示例 · '+fixtureContest.name+'（競賽專屬背景）');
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
   if(d.kind==='scene'){displayHall(d.scenePath,d.label);detail.append(el('p','city-note','此處供場景預覽。'))}
   else{detail.append(el('h3','','共同對外出入口'),el('p','city-note','此處可返回主城查看館舍；要自由前往其他學院，請使用探索與傳送。'),button('返回主城',()=>cb.onMapSwitch?.('radial')))}
   feature.hidden=false;returnBtn.focus({preventScroll:true});return;
  }
  if(!GROUPS[id])return;if(!doorAllowed(id)){showHallClosed();return}returnBtn.textContent='返回主城';currentFeature=id;selectedGroupItem=null;clearScene();
  feature.dataset.cityHall=id;quick.hidden=true;stats.hidden=true;if(mapOpen){mapOpen=false;mapPanel.hidden=true}
  feature.hidden=false;renderPage(null);returnBtn.focus({preventScroll:true});
 }
 function renderAppearance(type,mode,host){
  const token=++appearanceGeneration;host.append(el('p','city-note','載入外觀目錄…'));
  appearance.load().then(()=>{
   if(disposed||token!==appearanceGeneration||!host.isConnected)return;
   host.replaceChildren();
   const sex=gender(),owned=id=>appearance.owned(type,id),isShop=mode==='shop';
   const note=el('p','city-note',isShop?'價格只供參考，此處不會購買或扣款。':'此處可免費試換。正式遊戲須先取得外觀。');
   const filter=el('div','city-appearance-filter'),find=el('input'),ownedSelect=el('select'),tierSelect=el('select'),jump=el('select');
   function option(select,v,label){const n=el('option','',label);n.value=v;select.append(n)}
   find.type='search';find.placeholder='搜尋名稱／學院';find.setAttribute('aria-label','搜尋外觀名稱');
   ownedSelect.setAttribute('aria-label','持有狀態篩選');option(ownedSelect,'all','全部商品');option(ownedSelect,'owned','示意已持有');option(ownedSelect,'locked','示意未持有');
   tierSelect.setAttribute('aria-label','外觀分類');option(tierSelect,'all','全部分類');if(type==='residence'){if(!isShop)option(tierSelect,'0','免費初始住宅');for(let i=1;i<=6;i++)option(tierSelect,String(i),'第'+i+'階')}else{if(!isShop)option(tierSelect,'0','初始造型');option(tierSelect,'1','一般造型');option(tierSelect,'2','高階造型')}
   jump.setAttribute('aria-label','跳至外觀');
   filter.append(find,tierSelect);if(isShop&&!cb.externalFrame)filter.append(ownedSelect);filter.append(jump);
   const view=el('div','city-appearance-view'),im=el('img','city-appearance-image'),summary=el('div','city-appearance-summary'),nav=el('div','city-preview-nav'),count=el('span','city-note'),thumbs=el('div','city-appearance-thumbs');
   const prev=button('上一件',()=>{index=Math.max(0,index-1);sync()}),next=button('下一件',()=>{index=Math.min(items.length-1,index+1);sync()});
   nav.append(prev,count,next);view.append(im,summary);host.append(filter,view,nav,thumbs,note);
   const prefKey=mode+'|'+type,old=browsePrefs.get(prefKey)??{};
   find.value=old.query??'';tierSelect.value=old.tier??'all';ownedSelect.value=cb.externalFrame?'all':old.owned??'all';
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
    summary.append(el('h3','',item.name),el('p','',item.description));if(!cb.externalFrame)summary.append(el('p','city-note',(owned(item.id)?'預覽持有':'預覽未持有')+(active?' ・ 目前試用':'')));else if(!isShop&&active)summary.append(el('p','city-note','目前試用'));
    if(isShop){
     summary.append(el('p','','參考價格：'+item.price.toLocaleString('zh-TW')+' 金錢（預覽）'));
     // This read-only preview shows reference price only; no dead purchase button.
    }else{
     if(!cb.externalFrame||!active){const b=button(active?'目前使用':'試換此'+(type==='residence'?'住宅':'造型')+(cb.externalFrame?'':'（僅示意）'),()=>{if(appearance.choose(type,item.id,sex)){sync()}});b.disabled=active;summary.append(b);}
    }
    for(let j=Math.max(0,index-1);j<=Math.min(items.length-1,index+1);j++){
     const candidate=items[j],b=button('',()=>{index=j;sync()}),img=el('img'),label=el('span','',candidate.name);img.alt='';img.loading='lazy';img.decoding='async';img.src=resolveAsset(candidate.path);b.setAttribute('aria-label','試看 '+candidate.name);b.setAttribute('aria-pressed',String(j===index));b.append(img,label);thumbs.append(b);
    }
   }
   find.addEventListener('input',refresh);for(const field of [ownedSelect,tierSelect])field.addEventListener('change',refresh);jump.addEventListener('change',()=>{index=Math.max(0,items.findIndex(x=>x.id===jump.value));sync()});refresh();
  }).catch(()=>{if(disposed||token!==appearanceGeneration||!host.isConnected)return;host.replaceChildren(el('p','city-note','外觀目錄暫時無法載入。請重新載入後再試。'),button('重新載入外觀目錄',()=>{host.replaceChildren();renderAppearance(type,mode,host)}))});
 }
 function renderPage(i){
  const g=group();if(!g)return;reader?.dispose();reader=null;const pageGeneration=++appearanceGeneration;selectedGroupItem=i;feature.dataset.cityPage=i===null?'hall':String(i);
  const kind=i===null?'hall':g.items[i][3],book=kind==='chronicle',scene=i===null||['residence','outfit','contest','scenes'].includes(kind);
  feature.dataset.layout=book?'book':scene?'scene':'content';featureTitle.textContent=i===null?g.title:g.items[i][0];
  featureDesc.hidden=i!==null;featureDesc.textContent=g.desc;setGenderButtons();backHallBtn.hidden=i===null;tabs.hidden=i!==null;detail.hidden=i===null;
  scenePane.hidden=!scene;if(!scene)clearScene();
  tabs.replaceChildren();detail.replaceChildren();
  if(i===null){
   tabs.dataset.entryCount=String(g.items.length);
   g.items.forEach(([label,status,description,asset],j)=>{const title=label;const b=button('',()=>{renderPage(j);backHallBtn.focus({preventScroll:true})});b.classList.add('city-feature-entry');b.dataset.entryId=asset;const im=el('img','city-entry-art');im.alt='';im.decoding='async';im.src=resolveAsset('assets/main-city/ui/entry/'+asset+'.webp');b.append(im,el('span','city-entry-label',title));tabs.append(b)});
   if(currentFeature==='contest'){const info=el('p','city-contest-week','競賽示例 · '+fixtureContest.name+'｜'+fixtureContest.axes.join('、'));tabs.prepend(info)}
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
  renderCityFixture({host:detail,kind,assetURL:resolveAsset,contest:fixtureContest,displayScene:(row)=>{displayHall(row.path,row.name,row)},isCurrent:()=>!disposed&&appearanceGeneration===pageGeneration&&group()===g&&selectedGroupItem===i});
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
  if(map){mapSelect.value=map.id;mapSelect.disabled=Boolean(state.feature);const academy=map.kind==='academy';statBtn.hidden=academy||cb.exploration||cb.externalFrame;isolatedTools.hidden=academy||cb.exploration||cb.externalFrame;menuBtn.hidden=academy;eyebrow.textContent=cb.externalFrame?(academy?'學院地圖預覽':'館舍與外觀預覽'):academy?'萬道學園 ・ 學院探索':'萬道學園 ・ 萬道廣場';}
  audioUnlock.hidden=Boolean(prefs.muted||Number(prefs.music)===0||!state.audio?.needsUnlock);
  const all={...c,...prefs};for(const [k,n] of Object.entries(refs)){if(k.endsWith('Out'))continue;let v=all[k];if(v==null)continue;if(k==='weather'&&v==='cloudy')v='cloud';if(n.type==='checkbox')n.checked=Boolean(v);else if(document.activeElement!==n&&n.value!==String(v))n.value=String(v);if(refs[k+'Out'])refs[k+'Out'].value=String(v)+'%';}
  if(map){name.textContent=cb.externalFrame?(map.kind==='academy'?(map.label??map.id).replace(/^\d{2}\s+/, ''):'萬道廣場'):cb.exploration?(map.label??map.id).replace(/^\d{2}\s+/, ''):map.label??map.id;const imageURL=state.mapImageURL??(cb.assetURL?cb.assetURL(map.background):map.background);const mk=map.id+'|'+imageURL;
   if(mk!==renderedMap){renderedMap=mk;mapBody.style.aspectRatio=map.width+'/'+map.height;mapBody.style.setProperty('--city-map-ratio',String(map.width/map.height));if(imageURL&&mapOpen)mapImage.src=imageURL;else mapImage.removeAttribute('src');mapDoors.replaceChildren();mapLegend.replaceChildren();
    for(const d of map.doors??[]){const text=(GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id);const choose=()=>{if(!doorAllowed(d.id)){showHallClosed();return}setMapOpen(false);cb.onMap?.(d.id)};const b=button(text,choose);b.dataset.doorId=d.id;b.dataset.openLabel=text;b.className='city-map-door city-btn';b.style.left=(d.x/map.width*100)+'%';b.style.top=(d.y/map.height*100)+'%';mapDoors.append(b);const legend=button(text,choose);legend.dataset.doorId=d.id;legend.dataset.openLabel=text;if(cb.exploration&&cb.sharedControls)legend.dataset.explorationEntrance=d.id;mapLegend.append(legend)}
    renderTaskMarkers(true);mapExplain.textContent=map.kind==='academy'?'點選入口標記或名稱，自動步行前往並進入；不瞬間傳送。':'點選入口標記自動尋路；不瞬間傳送。';
   }
   if(position){marker.style.left=position.x/map.width*100+'%';marker.style.top=position.y/map.height*100+'%'}
   if(map.id!==renderedQuick){renderedQuick=map.id;quick.hidden=true;menuBtn.setAttribute('aria-expanded','false');quickList.replaceChildren();quickHeading.textContent='自動尋路';for(const d of map.kind==='academy'?[]:map.doors??[]){const text=(GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id)+' · 前往';const b=button(text,()=>clickDoor(d.id,'route'));b.dataset.doorId=d.id;b.dataset.openLabel=text;quickList.append(b)}}
  }
  for(const b of [...mapDoors.querySelectorAll('button[data-door-id]'),...mapLegend.querySelectorAll('button[data-door-id]'),...quickList.querySelectorAll('button[data-door-id]')]){const allowed=doorAllowed(b.dataset.doorId);b.disabled=!allowed;const label=b.dataset.openLabel;if(b.textContent!==label)b.textContent=label;b.title=allowed?'':'目前不可用'}
  nearBtn.hidden=!near||Boolean(currentFeature);nearBtn.disabled=!!near&&!doorAllowed(near.id);if(near)nearBtn.textContent=nearBtn.disabled?(near.label??GROUPS[near.id]?.title??near.id)+'（目前不可用）':'進入 '+(near.label??GROUPS[near.id]?.title??near.id);
  const im=Boolean(c.immersive);shell.classList.toggle('city-immersive',im);immerse.textContent=im?'退出沉浸':'沉浸試玩';if(im)controls.open=false;
  const tokens=[];const fps=m.fps??(m.p50>0?1000/m.p50:null),distance=m.distance??m.travel;if(Number.isFinite(fps))tokens.push(Math.round(fps)+' FPS');if(Number.isFinite(distance))tokens.push('移動 '+distance.toFixed(0)+' u');if(Number.isFinite(m.elapsed))tokens.push('行走 '+m.elapsed.toFixed(1)+' s');if(Number.isFinite(m.p95))tokens.push('P95 '+m.p95.toFixed(1)+' ms');if(Number.isFinite(m.tiles))tokens.push('切片 '+m.tiles);if(position)tokens.push('位置 '+Math.round(position.x)+', '+Math.round(position.y));metrics.textContent=tokens.join(' ・ ')||'等待場景載入';
  if('feature' in next){const id=typeof next.feature==='string'?next.feature:next.feature?.id;if(id&&id!==currentFeature)showFeature(next.feature);else if(!id&&currentFeature)hideFeature()}
  if(!feature.hidden&&map?.kind!=='academy')setGenderButtons();
  if(previousGender&&previousGender!==c.gender&&['shop','residence'].includes(currentFeature))renderPage(selectedGroupItem);
 }
 const keydown=e=>{if(e.key==='Escape'){if(mapOpen)setMapOpen(false);else if(!quick.hidden)quick.hidden=true;else if(!stats.hidden)stats.hidden=true;else if(currentFeature){if(selectedGroupItem!==null)renderPage(null);else cb.onReturn?.()}}};shell.addEventListener('keydown',keydown);
 return {canvas,shell,stage,update,showFeature,hideFeature,setMapOpen,mountMapPanel,setTaskMarkers,openReviewPage,showHallClosed,getAppearanceStats(){return {...appearance.stats(),gender:gender(),images:images.stats(),hall:currentFeature,page:selectedGroupItem===null?'hall':selectedGroupItem,panorama:homeSphere?.status()??null}},dispose(){disposed=true;reader?.dispose();reader=null;releaseHomeSphere();appearanceGeneration++;sceneGeneration++;appearance.dispose();images.dispose();shell.removeEventListener('keydown',keydown);mapPanel.remove();shell.remove()}};
}
