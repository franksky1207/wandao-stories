// Reusable narrative presentation for both formal story and review modes.
// Authoritative completion/weekly state belongs to the caller, never this view.
import { normalizeSphereScene, boundSpherePose, moveSpherePose, sphereViewport } from '../panorama/sphere.mjs';
import { createSphereRenderer } from '../panorama/warp-renderer.mjs';

const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,handler,cls='story-view-button')=>{const b=node('button',cls,text);b.type='button';b.addEventListener('click',handler);return b};
const baseURL=b=>new URL(String(b??new URL('../../',import.meta.url)).replace(/\/?$/,'/'));
const safeAsset=(path,prefix)=>{
  if(typeof path!=='string'||!path.startsWith(prefix)||!/^assets\/[\w./-]+\.webp$/.test(path)||path.split('/').some(x=>x==='..'||!x))throw Error('故事美術路徑無效');
  return path;
};
const typeNames={N:'純劇情',Q:'問答',C:'挑戰',narrative:'純劇情',quiz:'問答',challenge:'挑戰'};
const phaseNames={before:'前言',intro:'前言',after:'後續劇情',outro:'後續劇情',narrative:'劇情',story:'劇情'};

// Indices are the only catalog authority; no manually maintained scene/NPC list.
export async function loadStoryCatalog({repoBase,assetBase,signal}={}){
  const local=baseURL(repoBase),assets=baseURL(assetBase??local);
  async function json(path,base){
    const r=await fetch(new URL(path,base),{signal});
    if(!r.ok)throw Error('故事美術資料載入失敗：'+r.status);
    return r.json();
  }
  const [scenes,npcs]=await Promise.all([
    json('assets/backgrounds/scene-index.json',local),
    json('assets/characters/npc-index.json',local)
  ]);
  return normalizeStoryCatalog({scenes:scenes.scenes,characters:npcs.characters});
}
export function normalizeStoryCatalog(raw){
  const scenes=new Map(),characters=new Map(),academyNames=new Map();
  for(const item of raw.characters??[]){
    if(!/^npc-\d{2}-\d{2}$/.test(item.id)||characters.has(item.id)||!item.name)throw Error('故事人物索引無效');
    safeAsset(item.path,'assets/characters/');
    characters.set(item.id,Object.freeze({...item}));
    academyNames.set(item.academyNumber,item.academyName);
  }
  for(const item of raw.scenes??[]){
    if(!/^bg-\d{2}-\d{2}$/.test(item.id)||scenes.has(item.id)||!item.name)throw Error('故事場景索引無效');
    safeAsset(item.path,'assets/backgrounds/');
    let panorama=null;
    if(item.panorama){
      safeAsset(item.panorama.path,'assets/backgrounds/');
      panorama=normalizeSphereScene({...item.panorama,id:item.id,originalPath:item.path});
    }
    scenes.set(item.id,Object.freeze({...item,panorama}));
  }
  if(!scenes.size||!characters.size)throw Error('故事美術索引為空');
  return {scenes,characters,academyNames};
}
export function validateStoryStep(step,catalog){
  if(!step||typeof step.text!=='string'||!step.text.trim())throw Error('故事段落缺少正文');
  const scene=catalog.scenes.get(step.sceneId);
  if(!scene)throw Error('故事段落的場景不存在');
  const ids=step.npcIds??[];
  if(!Array.isArray(ids)||ids.length>2||new Set(ids).size!==ids.length)throw Error('故事段落只允許0～2位不同人物');
  const npcs=ids.map(id=>{const npc=catalog.characters.get(id);if(!npc)throw Error('故事段落的人物不存在');return npc});
  const speaker=step.speakerId==null?null:npcs.find(n=>n.id===step.speakerId);
  if(step.speakerId!=null&&!speaker)throw Error('說話者必須出現在目前段落');
  const choices=step.choices??[];
  if(!Array.isArray(choices)||choices.some(c=>!c||typeof c.id!=='string'||!c.id||typeof c.label!=='string'||!c.label.trim())||new Set(choices.map(c=>c.id)).size!==choices.length)throw Error('故事選項資料無效');
  return {scene,npcs,speaker,choices,text:step.text};
}

// A small decoded-image LRU. Pending image loads are released on eviction and
// disposal. Never evict the currently committed frame while still visible.
function createImageCache(url,{limit=8}={}){
  const entries=new Map();let disposed=false;
  function evict(keep=new Set()){
    for(const [path,entry] of entries){
      if(entries.size<=limit)break;
      if(keep.has(path))continue;
      entries.delete(path);entry.release();
    }
  }
  function get(path){
    const existing=entries.get(path);
    if(existing){entries.delete(path);entries.set(path,existing);return existing.promise}
    const img=new Image();img.decoding='async';img.crossOrigin='anonymous';
    const entry={img,ready:false,alpha:null,path};
    let rejectPending;
    entry.promise=new Promise((resolve,reject)=>{
      rejectPending=reject;
      img.onload=async()=>{
        try{
          await img.decode?.().catch(()=>{});
          if(disposed||entry.cancelled)return;
          if(!img.naturalWidth||!img.naturalHeight)throw Error('美術沒有有效影像');
          entry.ready=true;img.onload=img.onerror=null;resolve(entry);
        }catch(e){reject(e)}
      };
      img.onerror=()=>reject(Error('故事美術載入失敗：'+path));
    });
    entry.release=()=>{entry.cancelled=true;img.onload=img.onerror=null;if(!entry.ready)rejectPending(Error('圖片載入已取消'));img.removeAttribute('src')};
    entries.set(path,entry);
    entry.promise.catch(()=>{if(entries.get(path)===entry){entries.delete(path);entry.release()}});
    img.src=url(path);return entry.promise;
  }
  function ready(path){const e=entries.get(path);return e?.ready===true&&!e.cancelled}
  return {get,ready,evict,stats:()=>({cacheEntries:entries.size,cacheBytes:[...entries.values()].reduce((v,e)=>v+(e.ready?e.img.naturalWidth*e.img.naturalHeight*4:0),0),pending:[...entries.values()].filter(e=>!e.ready).length}),dispose(){disposed=true;for(const e of entries.values())e.release();entries.clear()}};
}

// Scale each authored silhouette by visible alpha height rather than by blank
// image bounds. Wide/atypical NPCs are width-limited, keeping their whole form.
function npcBounds(entry){
  if(entry.alpha)return entry.alpha;
  const img=entry.img;
  try{
    const c=document.createElement('canvas'),scale=Math.min(1,192/Math.max(img.naturalWidth,img.naturalHeight));
    c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);
    const {data}=ctx.getImageData(0,0,c.width,c.height);
    let left=c.width,right=-1,top=c.height,bottom=-1;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>=8){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
    if(right>=0){entry.alpha={left:Math.max(0,left-1)/c.width,top:Math.max(0,top-1)/c.height,right:Math.min(c.width,right+2)/c.width,bottom:Math.min(c.height,bottom+2)/c.height};return entry.alpha}
  }catch{}
  return entry.alpha={left:0,top:0,right:1,bottom:1};
}
/**
 * Common projected size for a group of authored alpha silhouettes.
 * Natural long-axis normalization preserves human/narrow/wide shape without
 * inventing species heights from cropped image pixel dimensions. Tall forms
 * share reference height; intentionally wide forms share reference width.
 * One group scalar fits the usable height and combined widths + safe gap.
 */
export function composeNpcGroup(layout,ratios){
  if(!layout||!Number.isFinite(layout.width)||!Number.isFinite(layout.height)||!Number.isFinite(layout.dialogTop)||!(layout.width>0)||!(layout.height>0)||!ratios.length||ratios.length>2||ratios.some(x=>!(x>0)||!Number.isFinite(x)))return null;
  const sw=layout.width,sh=layout.height,upper=Math.min(96,sh*.105),bottom=Math.max(upper+24,Math.min(sh*.96,layout.dialogTop-8));
  const available=Math.max(22,bottom-upper),pad=Math.max(3,Math.min(48,sw*.035)),usableWidth=Math.max(1,sw-2*pad);
  // Audit: the 80 approved assets have an upright/round maximum ~1.043,
  // then five clearly horizontal forms starting ~1.299. Preserve accessory-
  // bearing upright height; the 1.18 split is inside that observed gap.
  const forms=ratios.map(r=>r>1.18?{w:1,h:1/r}:{w:r,h:1});
  const singleHeight=Math.min(sh*.78,available*.94),singleWidth=Math.min(sw*.8,usableWidth);
  const singleScales=forms.map(f=>Math.min(singleHeight/f.h,singleWidth/f.w));
  let scale=singleScales[0],gap=0;
  if(forms.length===2){
    const minGap=Math.max(4,Math.min(42,sw*.04)),sumWidth=forms.reduce((n,f)=>n+f.w,0),maxHeight=Math.max(...forms.map(f=>f.h));
    // Never let dual display enlarge a retained character compared with its
    // own single-actor presentation. Width is shared, not per-NPC clamped.
    scale=Math.min(Math.min(sh*.69,available*.84)/maxHeight,Math.max(1,usableWidth-minGap)/sumWidth,...singleScales.map(s=>s*.90));
    gap=Math.max(minGap,Math.min(sw*.14,usableWidth-sumWidth*scale));
  }
  const groupWidth=forms.reduce((n,f)=>n+f.w*scale,0)+gap;
  let left=(sw-groupWidth)/2;
  return forms.map((f,i)=>{const w=f.w*scale,h=f.h*scale;const g={centerX:left+w/2,bottom,visibleWidth:w,visibleHeight:h,groupScale:scale,referenceWidth:f.w,referenceHeight:f.h,stageHeight:sh};left+=w+(i===0?gap:0);return g;});
}
function npcRatio(entry){const a=npcBounds(entry);return (a.right-a.left)*entry.img.naturalWidth/((a.bottom-a.top)*entry.img.naturalHeight);}
function placeNpc(entry,npc,i,count,speaking,placement=null){
  const img=entry.img,alpha=npcBounds(entry);
  const aspect=img.naturalWidth/img.naturalHeight,visibleWidth=alpha.right-alpha.left,visibleHeight=alpha.bottom-alpha.top;
  const maxWidth=count===2?.45:.76;
  const height=Math.min(.58/visibleHeight,maxWidth/(visibleWidth*aspect));
  const width=height*aspect,center=count===1?.5:i===0?.29:.73;
  img.className='story-view-npc';
  img.classList.toggle('story-view-npc-speaking',speaking);
  img.classList.toggle('story-view-npc-listening',!speaking);
  img.alt=npc.name;img.draggable=false;
  if(placement){
    // Both width and height derive from the same source scale; no stretching.
    const h=placement.visibleHeight/visibleHeight,w=h*aspect;
    img.style.width=w+'px';img.style.height=h+'px';img.style.left=(placement.centerX-w*(alpha.left+alpha.right)/2)+'px';img.style.top=(placement.bottom-h*alpha.bottom)+'px';
    img.dataset.visibleHeight=String(placement.visibleHeight/placement.stageHeight);
    img.dataset.groupScale=String(placement.groupScale);
    img.dataset.referenceHeight=String(placement.referenceHeight);
  }else{
    img.style.width=(width*100)+'%';img.style.height=(height*100)+'%';img.style.left=((center-width*(alpha.left+alpha.right)/2)*100)+'%';img.style.top=((.93-height*alpha.bottom)*100)+'%';
    img.dataset.visibleHeight=String(height*visibleHeight);
    delete img.dataset.groupScale;delete img.dataset.referenceHeight;
  }
  img.dataset.npcId=npc.id;
  return img;
}

export async function createStorySceneView({container,repoBase,assetBase,catalog,signal,formal=false,onAdvance=()=>{},onChoice=()=>{},onExit=null,onError=()=>{}}={}){
  if(!container)throw Error('缺少故事呈現容器');
  const artLed=formal&&Boolean(container.closest('.immersive-frame'));
  const data=catalog?(catalog.scenes instanceof Map?catalog:normalizeStoryCatalog(catalog)):await loadStoryCatalog({repoBase,assetBase,signal});
  if(signal?.aborted)throw Error('故事呈現已取消');
  const assets=baseURL(assetBase??repoBase),cache=createImageCache(path=>new URL(path,assets).href);
  const root=node('section','story-scene-view'),head=node('header','story-view-head'),title=node('h2','story-view-title'),metaLine=node('p','story-view-meta'),badge=node('span','story-view-type');
  head.append(title,badge,metaLine);root.dataset.formal=String(formal);
  const body=node('div','story-view-body'),visual=node('div','story-view-visual'),stage=node('div','story-view-stage'),originalLayer=node('div','story-view-original'),canvas=node('canvas','story-view-canvas'),actors=node('div','story-view-actors'),caption=node('div','story-view-caption'),status=node('p','story-view-status');
  stage.append(originalLayer,canvas,actors);canvas.hidden=true;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',formal?'場景環景；拖曳或使用方向鍵環視':'場景環景；拖曳或使用方向鍵環視，Home回正');status.setAttribute('role','status');status.hidden=true;
  const tools=node('div','story-view-camera-tools');
  const toggle=button('原圖',()=>setMode(mode==='sphere'?'original':'sphere'));
  const reset=button('視角回正',()=>{pose={yaw:0,pitch:0};requestPaint()});
  tools.append(caption);if(!formal)tools.append(toggle,reset);
  visual.append(stage,tools,status);
  const rail=node('div','story-view-rail'),dialog=node('section','story-view-dialog'),speakerLine=node('strong','story-view-speaker'),dialogText=node('p','story-view-dialog-text'),actions=node('div','story-view-actions');
  dialog.setAttribute('aria-live','polite');dialogText.setAttribute('aria-atomic','true');dialog.append(speakerLine,dialogText,actions);
  rail.append(dialog);body.append(visual,rail);root.append(head,body);container.replaceChildren(root);
  let disposed=false,active=true,serial=0,frame=0,renderer=null,scene=null,loaded=null,rawStep=null,model=null,mode='sphere',preferredMode='sphere',pose={yaw:0,pitch:0},renderedPose=null,pointer=null,busy=false,consumed=false,exiting=false,draws=0,drawError=null,loadError=null;
  let keep=new Set();
 const viewportScene=()=>artLed&&scene?.panorama?sphereViewport(scene.panorama,stage.clientWidth,stage.clientHeight):scene?.panorama;
 function actorLayout(){if(!artLed)return null;const b=stage.getBoundingClientRect(),d=dialog.getBoundingClientRect();return {width:b.width,height:b.height,dialogTop:d.height>0?d.top-b.top:b.height};}
 function layoutActors(){if(!model||!loaded?.npcEntries)return;const layout=actorLayout(),placements=composeNpcGroup(layout,loaded.npcEntries.map(npcRatio));model.npcs.forEach((npc,i)=>placeNpc(loaded.npcEntries[i],npc,i,model.npcs.length,model.speaker===null||model.speaker.id===npc.id,placements?.[i]));}
  const sayStatus=(text='')=>{status.hidden=!text;status.textContent=text};
  function fail(error){try{onError(error)}catch{}}
  function buttons(){
    const hasSphere=!!loaded?.sphere&&!drawError;
    toggle.disabled=!hasSphere||busy||exiting;toggle.textContent=mode==='sphere'?'原圖':'環景';toggle.setAttribute('aria-label',mode==='sphere'?'切換為正式原圖':'切換為環景');toggle.setAttribute('aria-pressed',String(mode==='original'));
    reset.disabled=!hasSphere||mode!=='sphere'||busy||exiting;
    caption.textContent=scene?.name??'';
    for(const b of actions.querySelectorAll('button'))b.disabled=busy||exiting||(consumed&&(!loadError||!b.matches('.story-view-exit,.story-view-retry')));
  }
  function renderFallback(e){drawError=e.message;releaseRenderer();mode='original';canvas.hidden=true;renderedPose=null;sayStatus(formal?'':'此裝置暫時無法顯示環景，保留正式原圖。');buttons();fail(e)}
  function contextLost(e){e.preventDefault();if(!disposed&&renderer)renderFallback(Error('WebGL context遺失'))}
  function releaseRenderer(){renderer?.canvas.removeEventListener('webglcontextlost',contextLost);renderer?.dispose();renderer=null}
  function requestPaint(){if(!frame&&active&&!disposed&&!document.hidden&&mode==='sphere'&&loaded?.sphere)frame=requestAnimationFrame(paint)}
  function paint(){
    frame=0;if(disposed||!active||document.hidden||mode!=='sphere'||!loaded?.sphere)return;
    try{
      const cssWidth=stage.clientWidth,cssHeight=stage.clientHeight;if(!cssWidth||!cssHeight)return;
      const dpr=Math.min(devicePixelRatio||1,2,1024/Math.max(cssWidth,cssHeight)),w=Math.max(1,Math.round(cssWidth*dpr)),h=Math.max(1,Math.round(cssHeight*dpr));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      if(!renderer){renderer=createSphereRenderer();renderer.canvas.addEventListener('webglcontextlost',contextLost)}
      // Full-viewport perspective uses the existing sphere image; the square original patch
      // must not be stretched onto a different viewing cone. Nonformal square stays unchanged.
      renderer.draw(canvas.getContext('2d'),loaded.sphere.img,artLed?null:loaded.original.img,viewportScene(),pose,w,h);
      renderedPose={...pose};canvas.hidden=false;draws++;
    }catch(e){renderFallback(e)}
  }
  function setMode(next){
    if(disposed||busy||!loaded?.sphere||drawError)return;
    pointer=null;stage.classList.remove('story-view-dragging');mode=next;preferredMode=next;
    if(next==='original'){canvas.hidden=true;cancelAnimationFrame(frame);frame=0}
    else requestPaint();
    buttons();
  }
  function updateMeta(meta){
    title.textContent=meta.storyName??'';
    const t=typeNames[meta.levelType]??meta.levelType??'';
    badge.textContent=t;badge.hidden=!t;
    const progress=meta.levelNumber!=null?`第 ${meta.levelNumber}／${meta.totalLevels??40} 關`:'';
    const academy=data.academyNames.get(scene.academyNumber)??meta.academyName??'';
    const phase=phaseNames[meta.phase]??'';
    metaLine.textContent=(formal?[academy,scene.name]:[progress,academy,phase]).filter(Boolean).join(' ・ ');
  }
  async function invoke(kind,choice){
    if(disposed||!active||busy||exiting||consumed||!rawStep)return;
    consumed=true;buttons();
    const callSerial=serial;
    try{
      const result=await (kind==='choice'?onChoice(choice.id,rawStep,choice):onAdvance(rawStep));
      if(result===false&&callSerial===serial){consumed=false;buttons()}
    }catch(e){if(!disposed&&callSerial===serial){consumed=false;buttons();sayStatus('暫時無法繼續，請再試一次。')}fail(e)}
  }
  async function invokeExit(){
    if(!onExit||disposed||!active||busy||exiting||(consumed&&!loadError))return;
    exiting=true;buttons();
    try{await onExit();}catch(e){if(!disposed)sayStatus('暫時無法離開，請再試一次。');fail(e);}
    finally{if(!disposed){exiting=false;buttons();}}
  }
  function renderDialogue(step,meta){
    speakerLine.textContent=model.speaker?.name??'旁白';
    dialogText.textContent=model.text;
    dialogText.classList.toggle('story-view-clickable',!model.choices.length);
    dialogText.tabIndex=model.choices.length?-1:0;
    actions.replaceChildren();
    if(onExit)actions.append(button('暫時離開',invokeExit,'story-view-button story-view-exit'));
    if(model.choices.length){
      for(const choice of model.choices)actions.append(button(choice.label,()=>invoke('choice',choice),'story-view-button story-view-choice'));
    }else actions.append(button(meta.nextLabel??'繼續',()=>invoke('next'),'story-view-button story-view-next'));
  }
  function clickText(){if(model&&!model.choices.length)void invoke('next')}
  function textKey(e){if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();clickText()}}
  dialogText.addEventListener('click',clickText);dialogText.addEventListener('keydown',textKey);
  function commit(next,step,meta,original,sphere,npcEntries,sphereError){
    const changed=scene?.id!==next.scene.id;
    const placements=composeNpcGroup(actorLayout(),npcEntries.map(npcRatio));
    const actorNodes=next.npcs.map((npc,i)=>placeNpc(npcEntries[i],npc,i,next.npcs.length,next.speaker===null||next.speaker.id===npc.id,placements?.[i]));
    if(changed){
      pose={yaw:0,pitch:0};renderedPose=null;pointer=null;drawError=null;canvas.hidden=true;
      original.img.className='story-view-background';original.img.alt=next.scene.name;original.img.draggable=false;
      originalLayer.replaceChildren(original.img);if(artLed)originalLayer.style.setProperty('--story-original-image','url('+JSON.stringify(original.img.src)+')');stage.classList.remove('story-view-dragging');
      mode=sphere?preferredMode:'original';
    }
    scene=next.scene;loaded={original,sphere,npcEntries};model=next;rawStep=step;
    if(!sphere){mode='original';canvas.hidden=true}
    for(const actor of [...actors.children])if(!actorNodes.includes(actor))actor.remove();
    for(let i=0;i<actorNodes.length;i++){const actor=actorNodes[i];if(actors.children[i]!==actor)actors.insertBefore(actor,actors.children[i]??null);}
    // Preserve source speaking positions without replacing or re-decoding
    // actors that remain in the scene.
    updateMeta(meta);renderDialogue(step,meta);layoutActors();
    consumed=false;busy=false;loadError=null;dialog.removeAttribute('aria-busy');
    sayStatus(formal?'':sphereError?'無法讀取此處環景，已顯示正式原圖。':drawError?'此裝置暫時無法顯示環景，保留正式原圖。':'');
    keep=new Set([original.path,sphere?.path,...npcEntries.map(e=>e.path)].filter(Boolean));cache.evict(keep);
    buttons();
    // Paint the new sphere in the same visual commit as the decoded actors and
    // original, so cross-scene navigation does not briefly expose a different
    // projection before the next animation frame.
    if(frame){cancelAnimationFrame(frame);frame=0}
    paint();
  }
  async function show(step,meta={}){
    if(disposed)return false;
    const token=++serial;let next;
    try{next=validateStoryStep(step,data)}catch(e){busy=false;loadError=e.message;sayStatus(e.message);buttons();fail(e);throw e}
    busy=true;dialog.setAttribute('aria-busy','true');buttons();
    const originalPath=next.scene.path,panoramaPath=next.scene.panorama?.path,npcPaths=next.npcs.map(n=>n.path);
    const paths=[originalPath,panoramaPath,...npcPaths].filter(Boolean),protectedPaths=new Set([...keep,...paths]);
    if(paths.some(path=>!cache.ready(path)))sayStatus('載入場景…');
    try{
      // All assets are started together. A failed panorama may fall back only
      // to the genuine original; missing NPC/original blocks the new paragraph.
      let sphereError=null;
      const loading=Promise.all([
        cache.get(originalPath),
        panoramaPath?cache.get(panoramaPath).catch(e=>{sphereError=e;return null}):null,
        ...npcPaths.map(p=>cache.get(p))
      ]);
      // Cancel stale pending loads before a rapid sequence of new requests
      // can grow the decoded-image cache beyond the bounded active window.
      cache.evict(protectedPaths);
      const [original,sphere,...npcEntries]=await loading;
      if(disposed||token!==serial)return false;
      if(original.img.naturalWidth!==original.img.naturalHeight)throw Error('正式故事原圖必須是1:1');
      if(sphere&&(sphere.img.naturalWidth!==next.scene.panorama.width||sphere.img.naturalHeight!==next.scene.panorama.height))throw Error('環景素材尺寸與正式索引不符');
      cache.evict(protectedPaths);
      commit(next,step,meta,original,sphere,npcEntries,sphereError);
      if(sphereError)fail(sphereError);
      return true;
    }catch(e){
      if(disposed||token!==serial)return false;
      busy=false;consumed=true;loadError=e.message;dialog.removeAttribute('aria-busy');
      sayStatus(e.message+'。請重新載入此段。');
      actions.replaceChildren(...(onExit?[button('暫時離開',invokeExit,'story-view-button story-view-exit')]:[]),button('重試載入',()=>void show(step,meta),'story-view-button story-view-next story-view-retry')); // retry remains available
      fail(e);return false;
    }
  }
  function down(e){
    if(disposed||!active||mode!=='sphere'||canvas.hidden||e.button!==0||!e.isPrimary)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};stage.classList.add('story-view-dragging');canvas.setPointerCapture?.(e.pointerId);e.preventDefault();
  }
  function move(e){
    if(pointer?.id!==e.pointerId||!scene?.panorama)return;
    pose=moveSpherePose(viewportScene(),pose,e.clientX-pointer.x,e.clientY-pointer.y,canvas.clientWidth,canvas.clientHeight);
    pointer.x=e.clientX;pointer.y=e.clientY;requestPaint();e.preventDefault();
  }
  function up(e){if(pointer?.id===e.pointerId){pointer=null;stage.classList.remove('story-view-dragging')}}
  const directions={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,6],ArrowDown:[0,-6]};
  function key(e){
    if(mode!=='sphere'||!scene?.panorama||drawError)return;
    if(!formal&&e.key==='Home'){pose={yaw:0,pitch:0};requestPaint();e.preventDefault()}
    else if(directions[e.key]){const [dx,dy]=directions[e.key];pose=boundSpherePose(scene.panorama,{yaw:pose.yaw+dx,pitch:pose.pitch+dy});requestPaint();e.preventDefault()}
  }
  const ev={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,keydown:key};
  for(const [name,fn] of Object.entries(ev))canvas.addEventListener(name,fn);
  const observer=new ResizeObserver(()=>{layoutActors();requestPaint()});observer.observe(stage);if(artLed)observer.observe(dialog);
  function visibility(){if(document.hidden){pointer=null;stage.classList.remove('story-view-dragging');cancelAnimationFrame(frame);frame=0}else requestPaint()}
  document.addEventListener('visibilitychange',visibility);
  function setActive(next){
    if(disposed)return;active=!!next;root.hidden=!active;
    if(!active){pointer=null;stage.classList.remove('story-view-dragging');cancelAnimationFrame(frame);frame=0}
    else requestPaint();
  }
  function getStats(){
    return {sceneId:scene?.id??null,active,mode,pose:{...pose},renderedPose:renderedPose?{...renderedPose}:null,draws,drawError,loadError,busy,consumed,exiting,npcIds:model?.npcs.map(n=>n.id)??[],speakerId:model?.speaker?.id??null,npcVisibleHeights:[...actors.children].map(n=>Number(n.dataset.visibleHeight)),rendererBytes:renderer?.bytes??0,...cache.stats()};
  }
  function dispose(){
    if(disposed)return;disposed=true;serial++;active=false;pointer=null;document.removeEventListener('visibilitychange',visibility);observer.disconnect();cancelAnimationFrame(frame);frame=0;
    signal?.removeEventListener('abort',dispose);
    for(const [name,fn] of Object.entries(ev))canvas.removeEventListener(name,fn);
    dialogText.removeEventListener('click',clickText);dialogText.removeEventListener('keydown',textKey);
    releaseRenderer();cache.dispose();canvas.width=canvas.height=1;root.remove();loaded=null;model=null;scene=null;rawStep=null;
  }
  signal?.addEventListener('abort',dispose,{once:true});buttons();
  return {root,show,setActive,getStats,dispose};
}
