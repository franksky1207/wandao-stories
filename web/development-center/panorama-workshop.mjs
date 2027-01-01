import {normalizeSphereScene,boundSpherePose,moveSpherePose,sphereFootprint} from '../../src/panorama/sphere.mjs';
import {createSphereRenderer} from '../../src/panorama/warp-renderer.mjs';
import {STORY_STEPS,advanceStory} from '../../src/panorama/story-preview.mjs';

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(text,cb)=>{const b=el('button','pano-btn',text);b.type='button';b.addEventListener('click',cb);return b};
const fmt=n=>Math.round(n*10)/10;
async function createAcademyPanoramaWorkshop({container,repoBase,assetBase,sharedControls=false}={}){
  const base=assetBase??repoBase??new URL('../../',import.meta.url).href;
  const url=p=>new URL(p,String(base).endsWith('/')?String(base):String(base)+'/').href;
  const local=p=>new URL(p,repoBase??new URL('../../',import.meta.url)).href;
  const json=async (p,published=false)=>{const r=await fetch(published?local(p):url(p));if(!r.ok)throw Error(p+' HTTP '+r.status);return r.json()};
  const [sceneIndex,npcIndex]=await Promise.all([json('assets/backgrounds/scene-index.json',true),json('assets/characters/npc-index.json')]);
  const scenes=sceneIndex.scenes.map(original=>{
    const candidate=original.panorama;
    return {...original,pano:candidate?.projection==='equirectangular'?normalizeSphereScene({...candidate,id:original.id,name:original.name,originalPath:original.path}):null};
  });
  // Only academies with three verified, indexed derivatives appear. The original
  // 120 remain authoritative, and uncompleted assets cannot be selected.
  const academyIds=[...new Set(scenes.map(s=>s.academyNumber))].filter(a=>scenes.filter(s=>s.academyNumber===a&&s.pano).length===3);
  if(!academyIds.length)throw Error('目前沒有完整環景學院');
  const group=a=>scenes.filter(s=>s.academyNumber===a&&s.pano);
  const npcGroup=a=>npcIndex.characters.filter(n=>n.academyNumber===a).sort((a,b)=>a.npcNumber.localeCompare(b.npcNumber));
  let academy=academyIds[0],academyScenes=group(academy),npcs=npcGroup(academy);
  if(npcs.length!==2)throw Error('學院NPC未完整索引');
  const academyName=a=>npcGroup(a)[0]?.academyName??('學院 '+a);
  // For non-math campuses the same isolated navigation/overlay fixture is
  // reused with the official local scene and NPC IDs, not a new story.
  const stepsFor=a=>a==='01'?STORY_STEPS:STORY_STEPS.map((step,i)=>({...step,scene:group(a)[Math.floor(i/2)]?.id,text:i===0?group(a)[0].name+'｜背景獨立觀景測試。以手指直接滑動背景。':i===4?group(a)[2].name+'｜跨場景檢閱，新的觀景位置回正。':step.text}));
  let steps=stepsFor(academy);
  const stepIndexForScene=id=>Math.max(0,steps.findIndex(x=>x.scene===id));
  let disposed=false,token=0,stepIndex=0,scene=academyScenes[0],pose={yaw:0,pitch:0},mode=academyScenes[0].pano?'sphere':'original',story=true,loaded=null,pointer=null,frame=0,draws=0,lastDraw=0,stripCount=0,assetError='',choiceHistory='',warp=null,warpError='',renderMethod='none',renderedPose=null,npcToken=0,npcErrors=[];
  const cache=new Map(),limit=4;let pending=0;
  function load(p){
    if(cache.has(p)){const item=cache.get(p);cache.delete(p);cache.set(p,item);return item.promise}
    const item={image:new Image(),ready:false};item.image.decoding='async';item.image.crossOrigin='anonymous';pending++;
    item.promise=new Promise((resolve,reject)=>{
      let active=true;
      const settle=(value,error)=>{if(!active)return;active=false;item.image.onload=item.image.onerror=null;if(error)reject(error);else resolve(value)};
      item.cancel=()=>{settle(null,Error('已釋放未使用的圖像'));item.image.removeAttribute('src')};
      item.image.onload=async()=>{try{await item.image.decode?.().catch(()=>{});if(!active)return;item.ready=true;settle(item.image)}catch(e){settle(null,e)}};
      item.image.onerror=()=>settle(null,Error('圖像載入失敗：'+p));item.image.src=url(p)
    }).finally(()=>{pending--;if(!disposed)diagnostics()});
    cache.set(p,item);
    item.promise.catch(()=>{if(cache.get(p)===item)cache.delete(p)});
    while(cache.size>limit){const [key,old]=cache.entries().next().value;cache.delete(key);old.cancel()}
    return item.promise;
  }
  const root=el('section','pano-root'),head=el('header','pano-head'),title=el('div'),sceneButtons=el('div','pano-scene-buttons'),controls=el('div','pano-controls'),modes=el('div','pano-modes'),body=el('div','pano-body'),visual=el('div','pano-visual'),stage=el('div','pano-stage'),canvas=el('canvas','pano-canvas'),npcLayer=el('div','pano-npcs'),stageStatus=el('div','pano-stage-status'),rail=el('div','pano-rail'),dialog=el('div','pano-dialog'),dialogSpeaker=el('strong','pano-speaker'),dialogText=el('p','pano-dialogtext'),actions=el('div','pano-dialog-actions'),status=el('p','pano-status'),coords=el('output','pano-coordinates'),diag=el('details','pano-diagnostics'),diagnosticText=el('pre','pano-diag-data');
    const heading=el('h1','',academyName(academy)+'・環景觀景'),academySelect=el('select','pano-academy-select'),scenePosition=el('output','pano-scene-position'),sceneNavigation=el('div','pano-scene-navigation');
  academySelect.setAttribute('aria-label','選擇學院');
  for(const a of [...new Set(scenes.map(s=>s.academyNumber))].sort()){const available=academyIds.includes(a);const option=el('option','',a+' '+academyName(a)+(available?'':'（未完成）'));option.value=a;option.disabled=!available;academySelect.append(option)}
  academySelect.value=academy;
  academySelect.addEventListener('change',()=>switchAcademy(academySelect.value));
    const prevScene=btn('◀ 上一景',()=>browseScene(-1)),nextScene=btn('下一景 ▶',()=>browseScene(1));
  sceneNavigation.append(prevScene,scenePosition,nextScene);
  title.append(heading,el('p','pano-kicker','原景及球面環景試玩｜不建立正式故事或進度'),academySelect,sceneNavigation);

  const immersiveBtn=btn('沉浸試看',()=>setImmersive(!root.classList.contains('pano-immersive')));
  function setImmersive(open){
    root.classList.toggle('pano-immersive',open);immersiveBtn.textContent=open?'離開沉浸':'沉浸試看';immersiveBtn.setAttribute('aria-pressed',String(open));requestPaint();
  }
  immersiveBtn.setAttribute('aria-pressed','false');immersiveBtn.hidden=sharedControls;head.append(title,sceneButtons,immersiveBtn);

  canvas.tabIndex=0;canvas.setAttribute('aria-label','環景畫面。拖曳或方向鍵觀景，Home重置。');canvas.setAttribute('role','img');
  stage.append(canvas,npcLayer,stageStatus);stageStatus.setAttribute('aria-live','polite');
  visual.append(stage);
  const modeLabels={original:'正式原圖',sphere:'球面環景'};
  const modeButtons=Object.fromEntries(Object.entries(modeLabels).map(([k,label])=>[k,btn(label,()=>selectMode(k))]));
  modes.append(...Object.values(modeButtons));
  const storyBtn=btn('故事試看',()=>{story=true;updateStory()});
  const freeBtn=btn('純觀景',()=>{story=false;updateStory()});
  const resetBtn=btn('視角回正',()=>{pose={yaw:0,pitch:0};requestPaint()});
  const nav=el('div','pano-direction');
  function boundForMode(p){return boundSpherePose(scene.pano,p)}
  function nudge(dx,dy){if(mode==='original'||!scene.pano)return;pose=boundForMode({yaw:pose.yaw+dx,pitch:pose.pitch+dy});requestPaint()}
  nav.append(btn('◀ 左',()=>nudge(-12,0)),btn('▲ 上',()=>nudge(0,8)),resetBtn,btn('▼ 下',()=>nudge(0,-8)),btn('右 ▶',()=>nudge(12,0)));
  controls.append(modes,nav,coords);
  dialog.append(dialogSpeaker,dialogText,actions);
  const storyTools=el('div','pano-story-tools');storyTools.append(storyBtn,freeBtn);
  diag.append(el('summary','','資源與投影診斷'),diagnosticText);if(sharedControls)diag.hidden=true;
  rail.append(storyTools,dialog,status,diag);
  body.append(visual,rail);root.append(head,controls,body);container.replaceChildren(root);
  let sceneControls={};
  function renderSceneButtons(){sceneControls=Object.fromEntries(academyScenes.map(s=>[s.id,btn(s.name,()=>{stepIndex=stepIndexForScene(s.id);setScene(s.id);updateStory()})]));sceneButtons.replaceChildren(...Object.values(sceneControls))}
  const availableScenes=scenes.filter(s=>academyIds.includes(s.academyNumber)&&s.pano);
  function browseScene(delta){const i=availableScenes.findIndex(s=>s.id===scene.id);const next=availableScenes[i+delta];if(!next)return;if(next.academyNumber!==academy){switchAcademy(next.academyNumber,next.id);return}stepIndex=stepIndexForScene(next.id);setScene(next.id);updateStory()}
  function switchAcademy(a,sceneId=null){
    if(a===academy||!academyIds.includes(a))return;
    const next=npcGroup(a);if(next.length!==2)return;
    ++npcToken;academy=a;academyScenes=group(a);npcs=next;steps=stepsFor(a);stepIndex=0;choiceHistory='';
    for(const im of npcImages){im.hidden=true;im.removeAttribute('src');delete im.dataset.ready}
    for(let i=0;i<npcImages.length;i++)npcImages[i].alt=npcs[i].name;
    heading.textContent=academyName(a)+'・環景觀景';academySelect.value=a;renderSceneButtons();const id=sceneId??academyScenes[0].id;stepIndex=stepIndexForScene(id);setScene(id);updateStory();
  }
  renderSceneButtons();
  function diagnostics(){
    if(disposed)return;
    const info={academy,availableAcademies:academyIds.length,availableScenes:academyIds.length*3,sceneId:scene.id,mode,pose:{yaw:fmt(pose.yaw),pitch:fmt(pose.pitch)},renderedPose:renderedPose?{...renderedPose}:null,footprint:mode==='sphere'&&renderedPose&&scene.pano?sphereFootprint(scene.pano,renderedPose):null,viewFov:scene.pano?.viewFov??null,coverage:scene.pano?.coverage??null,patchApproved:scene.pano?.patchApproved===true,yawRange:scene.pano?.yawRange??null,pitchRange:scene.pano?.pitchRange??null,draws,lastDrawMs:fmt(lastDraw),strips:stripCount,cacheEntries:cache.size,pending,decodedBytes:[...cache.values()].reduce((n,v)=>n+(v.ready?v.image.naturalWidth*v.image.naturalHeight*4:0),0),immersive:root.classList.contains('pano-immersive'),npcReady:npcImages.map(img=>!img.hidden&&img.dataset.ready==='true'),npcErrors:[...npcErrors],npcDecodedBytes:npcImages.reduce((n,img)=>n+(!img.hidden&&img.complete?img.naturalWidth*img.naturalHeight*4:0),0),canvasBytes:canvas.width*canvas.height*4,warpBytes:warp?.bytes??0,renderMethod,warpError,assetError};
    diagnosticText.textContent=JSON.stringify(info,null,2);return info;
  }
  function updateButtons(){
    const i=availableScenes.findIndex(s=>s.id===scene.id);prevScene.disabled=i<=0;nextScene.disabled=i>=availableScenes.length-1;scenePosition.textContent=academy+' '+academyName(academy)+'・'+scene.name+'｜'+(scenes.indexOf(scene)+1)+' / '+scenes.length;
    for(const [k,b] of Object.entries(sceneControls))b.setAttribute('aria-pressed',String(k===scene.id));
    for(const [k,b] of Object.entries(modeButtons)){b.setAttribute('aria-pressed',String(k===mode));b.disabled=k==='sphere'&&(!scene.pano||!!warpError)}
    for(const b of nav.children)b.disabled=mode==='original'||!scene.pano;
    const meta=scene.pano;
    coords.textContent=mode==='sphere'&&meta?('方向 '+fmt(pose.yaw)+'° ／ 仰俯 '+fmt(pose.pitch)+'°　・　左右 ±90° ／ 仰視 60°'):'正式原圖｜固定中立視角';
    status.textContent=meta?('素材角域 360° × 180°，固定視場 '+fmt(meta.viewFov.horizontal)+'° × '+fmt(meta.viewFov.vertical)+'°；實際相機旋轉左右 ±90°、仰視 0～60°。相機固定位置，只旋轉觀測方向，不移動人物或場景物件。原方圖可獨立檢閱；球面環景從同一材質連續取樣，不在移動途中硬拼原圖。'+(warpError?' 此瀏覽器球面投影無法使用，保留原圖。':'')):'目前此景只提供既有正式原圖。新版球面素材尚未接入。';

  }
  function requestPaint(){
    if(disposed)return;updateButtons();if(!frame)frame=requestAnimationFrame(paint);
  }
  function paint(){
    frame=0;if(disposed||!loaded)return;
    const start=performance.now(),cssWidth=canvas.clientWidth,cssHeight=canvas.clientHeight;
    if(!cssWidth||!cssHeight)return;
    const dpr=Math.min(devicePixelRatio||1,2,1024/Math.max(cssWidth,cssHeight)),w=Math.max(1,Math.round(cssWidth*dpr)),h=Math.max(1,Math.round(cssHeight*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const ctx=canvas.getContext('2d');if(!ctx)return;
    if(mode==='original'||!scene.pano){
      if(!loaded.original)return;ctx.clearRect(0,0,w,h);ctx.drawImage(loaded.original,0,0,w,h);stripCount=1;renderedPose={yaw:0,pitch:0};renderMethod=warpError?'explicit-original-fallback':'original-2d';
    }else{
      try{warp??=createSphereRenderer();stripCount=warp.draw(ctx,loaded.sphere,loaded.original,scene.pano,pose,w,h);renderedPose={...pose};renderMethod='real-spherical-webgl'}
      catch(e){warpError=e.message;warp?.dispose();warp=null;mode='original';pose={yaw:0,pitch:0};renderedPose=null;updateButtons();
        if(!loaded.original){loadCurrent();return}
        ctx.clearRect(0,0,w,h);ctx.drawImage(loaded.original,0,0,w,h);stripCount=1;renderedPose={...pose};renderMethod='explicit-original-fallback';stageStatus.textContent='球面投影無法使用，已保留正式原圖；不提供虛假的轉向角度。';stageStatus.hidden=false}
    }
    draws++;lastDraw=performance.now()-start;diagnostics();
  }
  async function loadCurrent(){
    const t=++token;loaded=null;renderedPose=null;assetError='';stageStatus.hidden=false;stageStatus.textContent='載入場景…';
    try{
      const [original,sphere]=await Promise.all([mode==='original'||scene.pano?.patchApproved===true?load(scene.path):Promise.resolve(null),mode==='sphere'&&scene.pano?load(scene.pano.path):Promise.resolve(null)]);
      if(disposed||t!==token)return;
      if(original&&original.naturalWidth!==original.naturalHeight)throw Error('正式原圖非1:1，拒絕拉伸');
      if(sphere&&(sphere.naturalWidth!==scene.pano.width||sphere.naturalHeight!==scene.pano.height))throw Error('球面素材尺寸與索引不符');
      loaded={original,sphere};stageStatus.hidden=!warpError;if(warpError)stageStatus.textContent='球面投影無法使用，已保留正式原圖；不提供虛假的轉向角度。';requestPaint();
    }catch(e){if(disposed||t!==token)return;assetError=e.message;stageStatus.textContent=e.message+'。可改選正式原圖。';diagnostics()}
  }
  function selectMode(next){
    if(next==='sphere'&&(!scene.pano||warpError))return;
    const reusable=loaded&&(next==='original'?loaded.original:loaded.sphere);mode=next;pointer=null;canvas.classList.remove('pano-dragging');pose={yaw:0,pitch:0};updateButtons();
    if(reusable){stageStatus.hidden=!warpError;requestPaint()}else loadCurrent();
  }
  function setScene(id){const next=scenes.find(s=>s.id===id);if(!next||next===scene)return;scene=next;pointer=null;canvas.classList.remove('pano-dragging');pose={yaw:0,pitch:0};if(mode==='sphere'&&(!scene.pano||warpError))mode='original';updateButtons();loadCurrent()}
  const npcImages=npcs.map(n=>{const img=el('img','pano-npc');img.alt=n.name;img.decoding='async';img.crossOrigin='anonymous';return img});npcLayer.append(...npcImages);
  function updateStory(){
    const step=steps[stepIndex],t=++npcToken;npcErrors=[];storyBtn.setAttribute('aria-pressed',String(story));freeBtn.setAttribute('aria-pressed',String(!story));
    dialog.hidden=!story;npcLayer.hidden=!story;
    if(!story){for(const im of npcImages){im.hidden=true;im.removeAttribute('src');delete im.dataset.ready}return}
    const count=step.visible.length;
    for(let i=0;i<npcs.length;i++){
      const im=npcImages[i],visible=step.visible.includes(i);
      im.className='pano-npc '+(count===1?'pano-npc-center':i===step.visible[0]?'pano-npc-left':'pano-npc-right')+(step.speaker===i?' pano-npc-speaking':'');
      if(!visible){im.hidden=true;im.removeAttribute('src');delete im.dataset.ready;continue}
      if(im.dataset.ready==='true'&&im.getAttribute('src')===url(npcs[i].path)&&im.naturalWidth>0){im.hidden=false;continue}
      // naturalWidth is available before async image decode/paint. Never reveal
      // a newly requested portrait until its actual image data is decoded.
      im.hidden=true;delete im.dataset.ready;
      if(im.getAttribute('src')!==url(npcs[i].path))im.src=url(npcs[i].path);
      const ready=typeof im.decode==='function'?im.decode():im.complete&&im.naturalWidth>0?Promise.resolve():new Promise((resolve,reject)=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',reject,{once:true})});
      Promise.resolve(ready).then(()=>{
        if(disposed||t!==npcToken||!story||!steps[stepIndex].visible.includes(i))return;
        if(im.naturalWidth<=0)throw Error('NPC素材沒有有效像素');
        im.dataset.ready='true';im.hidden=false;diagnostics();
      }).catch(e=>{if(disposed||t!==npcToken)return;npcErrors.push(npcs[i].name+'：'+(e.message||'立繪載入失敗'));stageStatus.textContent=npcErrors.join('、');stageStatus.hidden=false;diagnostics()});
    }
    dialogSpeaker.textContent=(step.speaker==null?'旁白':npcs[step.speaker].name)+'　·　'+(stepIndex+1)+'／'+steps.length;
    dialogText.textContent=step.text;actions.replaceChildren();
    if(step.choices.length){for(const choice of step.choices)actions.append(btn(choice,()=>advance(choice)))}
    else if(stepIndex<steps.length-1)actions.append(btn('下一段',()=>advance()));
    else actions.append(btn('重新試看',()=>{stepIndex=0;choiceHistory='';setScene(steps[0].scene);updateStory()}));
    if(stepIndex>0)actions.append(btn('上一段',()=>{stepIndex--;setScene(steps[stepIndex].scene);updateStory()}));
    if(choiceHistory)actions.append(el('small','pano-choice-result','剛才選擇：'+choiceHistory+'（僅測試）'));
  }
  function advance(choice){const next=advanceStory(stepIndex,choice);if(next===stepIndex)return;if(choice)choiceHistory=choice;stepIndex=next;setScene(steps[next].scene);updateStory()}
  function down(e){if(mode==='original'||!scene.pano||!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('pano-dragging');e.preventDefault()}
  function move(e){if(!pointer||pointer.id!==e.pointerId)return;pose=boundForMode(moveSpherePose(scene.pano,pose,e.clientX-pointer.x,e.clientY-pointer.y,canvas.clientWidth,canvas.clientHeight));pointer.x=e.clientX;pointer.y=e.clientY;requestPaint()}
  function up(e){if(pointer?.id!==e.pointerId)return;pointer=null;canvas.classList.remove('pano-dragging')}
  function key(e){const directions={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,6],ArrowDown:[0,-6]};if(e.key==='Home'){resetBtn.click();e.preventDefault()}else if(directions[e.key]){nudge(...directions[e.key]);e.preventDefault()}}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);canvas.addEventListener('keydown',key);
  const escape=e=>{if(e.key==='Escape'&&root.classList.contains('pano-immersive')){setImmersive(false);e.preventDefault()}};root.addEventListener('keydown',escape);
  const observer=new ResizeObserver(requestPaint);observer.observe(stage);
  if(!scene.pano)mode='original';updateButtons();updateStory();loadCurrent();
  return {root,getStats:diagnostics,getDiagnostics:diagnostics,dispose(){disposed=true;token++;npcToken++;observer.disconnect();root.removeEventListener('keydown',escape);cancelAnimationFrame(frame);pointer=null;for(const im of npcImages)im.removeAttribute('src');for(const item of cache.values())item.cancel();cache.clear();loaded=null;warp?.dispose();warp=null;root.remove()}};
}

// One permanent test-center route; switching categories disposes the prior
// viewer and its decoded resources instead of accumulating hidden WebGL views.
export async function createPanoramaWorkshop(args={}){
 const {container}=args,root=el('div','pano-root'),category=el('div','pano-category'),host=el('div');
 let child=null,serial=0,disposed=false,kind='academy';
 const school=btn('學院環景・120景',()=>switchTo('academy')),home=btn('住宅環景・41間',()=>switchTo('residence')),hall=btn('主城七館環景',()=>switchTo('hall'));
 category.append(school,home,hall);root.append(category,host);container.replaceChildren(root);
 async function switchTo(next){
  if(disposed||(kind===next&&child))return;
  const t=++serial;kind=next;child?.dispose();child=null;school.setAttribute('aria-pressed',String(kind==='academy'));home.setAttribute('aria-pressed',String(kind==='residence'));hall.setAttribute('aria-pressed',String(kind==='hall'));
  const mount=el('div');host.replaceChildren(mount);
  try{
   const create=next==='academy'?createAcademyPanoramaWorkshop:next==='hall'?(await import('./hall-panorama-workshop.mjs')).createHallPanoramaWorkshop:(await import('./residence-panorama-workshop.mjs')).createResidencePanoramaWorkshop;
   const view=await create({...args,container:mount});if(disposed||t!==serial){view.dispose();return}child=view;
  }catch(e){if(!disposed&&t===serial)mount.textContent='載入環景失敗：'+e.message;}
 }
 const requested=new URL(location.href).searchParams.get('pano');await switchTo(['residence','hall'].includes(requested)?requested:'academy');
 return {root,getStats(){const stats=child?.getStats?.();return stats?{...stats,category:kind}:null},dispose(){disposed=true;serial++;child?.dispose();child=null;root.remove()}};
}
