import {createAppearanceStore,createDisplayImageCache} from '../../src/main-city/appearance.mjs';
import {createSphereCanvasView} from '../../src/panorama/sphere-view.mjs';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(text,cb)=>{const b=el('button','pano-btn',text);b.type='button';b.addEventListener('click',cb);return b};
export async function createResidencePanoramaWorkshop({container,repoBase,assetBase}={}){
 const base=assetBase??repoBase??new URL('../../',import.meta.url).href,url=p=>new URL(p,String(base).endsWith('/')?String(base):String(base)+'/').href;
 const store=createAppearanceStore({assetURL:url}),cache=createDisplayImageCache({assetURL:url,limit:6});
 let disposed=false,token=0,sex='male',mode='sphere',sphere=null,sceneKey='',scene=null,outfit=null,rendered=null,error='',pending=false;
 await store.load();
 const root=el('section','pano-root'),header=el('header','pano-head'),title=el('div'),heading=el('h1','','住宅環景'),kicker=el('p','pano-kicker','41間住宅・男女造型自由搭配｜只試玩不取得收藏');
 title.append(heading,kicker);header.append(title);
 const controls=el('div','pano-controls'),modes=el('div','pano-modes'),original=btn('正式原圖',()=>setMode('original')),pano=btn('球面環景',()=>setMode('sphere')),reset=btn('視角回正',()=>sphere?.reset()),coords=el('output','pano-coordinates');
 modes.append(original,pano,reset);controls.append(modes,coords);
 const body=el('div','pano-body'),visual=el('div','pano-visual'),stage=el('div','pano-stage'),background=el('img','res-pano-original'),canvas=el('canvas','res-pano-canvas'),person=el('img','res-pano-person'),stageStatus=el('div','pano-stage-status'),rail=el('div','pano-rail'),panel=el('div','pano-dialog'),houseSelect=el('select','pano-academy-select'),outfitSelect=el('select','pano-academy-select'),gender=el('div','pano-modes'),count=el('output','pano-status'),prev=btn('◀ 上一間',()=>browse(-1)),next=btn('下一間 ▶',()=>browse(1)),nav=el('div','pano-scene-navigation');
 canvas.tabIndex=0;canvas.setAttribute('aria-label','住宅環景：單指或滑鼠拖曳');canvas.setAttribute('role','img');canvas.hidden=true;person.alt='玩家立繪';person.decoding='async';stageStatus.setAttribute('aria-live','polite');
 stage.append(background,canvas,person,stageStatus);visual.append(stage);nav.append(prev,count,next);
 const genderButtons={male:btn('男生',()=>selectGender('male')),female:btn('女生',()=>selectGender('female'))};gender.append(...Object.values(genderButtons));
 const label=(name,input)=>{const l=el('label','res-pano-field');l.append(el('span','',name),input);input.setAttribute('aria-label',name);return l};
 const houseList=store.rows('residence',sex,'private');for(const h of houseList){const option=el('option','',h.order+' '+h.name+(h.panorama?'':'（未完成）'));option.value=h.id;option.disabled=!h.panorama;houseSelect.append(option)}
 panel.append(label('住宅',houseSelect),nav,gender,label('造型',outfitSelect),el('p','pano-status','住宅與玩家立繪為獨立圖層；滑動背景不會移動人物。'));rail.append(panel);body.append(visual,rail);root.append(header,controls,body);container.replaceChildren(root);
 function stats(){return {category:'residence',residenceId:scene?.id,sceneId:scene?.id,availableResidences:houseList.filter(h=>h.panorama).length,gender:sex,outfit:outfit?.id,mode,pose:sphere?.status().pose??{yaw:0,pitch:0},renderedPose:rendered,cache:cache.stats(),pending,error}}
 function fillOutfits(){outfitSelect.replaceChildren();for(const item of store.rows('outfit',sex,'private')){const o=el('option','',item.order+' '+item.name);o.value=item.id;outfitSelect.append(o)}outfitSelect.value=store.current('outfit',sex)?.id??'initial';for(const [k,b] of Object.entries(genderButtons))b.setAttribute('aria-pressed',String(k===sex))}
 function sync(){
  const i=houseList.findIndex(h=>h.id===scene?.id);houseSelect.value=scene?.id??'';count.textContent=(i+1)+' / '+houseList.length;prev.disabled=i<=0;next.disabled=i>=houseList.length-1;
  original.setAttribute('aria-pressed',String(mode==='original'));pano.setAttribute('aria-pressed',String(mode==='sphere'));pano.disabled=!scene?.panorama;reset.disabled=mode!=='sphere';heading.textContent='住宅環景・'+(scene?.name??'');coords.textContent=mode==='sphere'?(rendered?'左右 '+Math.round(rendered.yaw)+'° ／ 仰視 '+Math.round(rendered.pitch)+'°':'載入環景…'):'正式原始住宅方圖';
 }
 function setMode(nextMode){
  if(nextMode==='sphere'&&!sphere)return;mode=nextMode;rendered=null;error='';stageStatus.hidden=true;sync();if(mode==='sphere')void sphere.show();else{sphere?.hide();rendered={yaw:0,pitch:0}}
 }
 async function display(){
  const t=++token;const nextScene=store.current('residence',sex),nextOutfit=store.current('outfit',sex);if(!nextScene||!nextOutfit)return;
  pending=true;scene=nextScene;outfit=nextOutfit;error='';stageStatus.textContent='載入住宅與造型…';stageStatus.hidden=false;sync();
  try{
   const [originalImage,portrait]=await Promise.all([cache.load(scene.path),cache.load(outfit.path)]);
   if(disposed||token!==t)return;
   background.src=originalImage.src;background.alt=scene.name;person.src=portrait.src;person.alt=outfit.name+'完整玩家立繪';
   if(sceneKey!==scene.path){
    sphere?.dispose();sphere=null;sceneKey=scene.path;rendered=null;
    if(scene.panorama){
     sphere=createSphereCanvasView({canvas,raw:{id:scene.id,...scene.panorama},load:p=>cache.load(p),onChange:s=>{if(!s.visible)return;rendered=s.renderedPose;sync()},onError:e=>{mode='original';error=e.message;stageStatus.textContent='球面暫不可用，保留原圖：'+error;stageStatus.hidden=false;sync()}});
     if(mode==='sphere')void sphere.show();
    }else mode='original';
   }
   pending=false;stageStatus.hidden=true;sync();
  }catch(e){if(disposed||token!==t)return;pending=false;error=e.message;stageStatus.textContent=error;stageStatus.hidden=false;sync()}
 }
 function selectGender(s){sex=s;fillOutfits();void display()}
 function browse(delta){const i=houseList.findIndex(h=>h.id===scene?.id);let nextIndex=i+delta;while(nextIndex>=0&&nextIndex<houseList.length&&!houseList[nextIndex].panorama)nextIndex+=delta;if(houseList[nextIndex]){store.choose('residence',houseList[nextIndex].id,sex);void display()}}
 houseSelect.addEventListener('change',()=>{if(store.choose('residence',houseSelect.value,sex))void display()});outfitSelect.addEventListener('change',()=>{if(store.choose('outfit',outfitSelect.value,sex))void display()});
 fillOutfits();void display();
 return {root,getStats:stats,dispose(){if(disposed)return;disposed=true;token++;sphere?.dispose();sphere=null;store.dispose();cache.dispose();background.removeAttribute('src');person.removeAttribute('src');root.remove()}};
}
