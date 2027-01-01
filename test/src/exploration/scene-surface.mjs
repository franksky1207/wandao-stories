// Formal panoramic scene surface. Only two display modes: projected WebGL or
// the genuine original image. Failed visual assets must never lock gameplay.
import {createSphereCanvasView} from '../panorama/sphere-view.mjs';
const el=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e};
export function createSceneSurface({host,descriptor,repoBase,assetBase,indexes,signal,onError=()=>{}}){
 const wrap=el('div','explore-scene-visual'),stage=el('div','explore-scene-stage'),image=el('img','explore-scene-image'),canvas=el('canvas','explore-scene-panorama'),status=el('p','explore-scene-status');
 wrap.dataset.sceneDisplay='loading';image.alt=descriptor.label;image.draggable=false;image.hidden=true;canvas.hidden=true;canvas.tabIndex=0;canvas.setAttribute('aria-label',descriptor.label+'環景，拖曳或方向鍵觀賞');status.setAttribute('role','status');status.textContent='載入場景…';stage.append(image,canvas);wrap.append(stage,status);host.append(wrap);
 const resolve=p=>new URL(p,/^assets\/(?:main-city|academies)\//.test(p)?repoBase:assetBase).href;
 let disposed=false,view=null,mode='loading',resolveReady,settled=false,timeout,originalReady=false,originalFailed=false,panoramaFailed=false,deadlineRemaining=0,deadlineStarted=null,deadlineAction=null;const pending=new Map();
 const ready=new Promise(r=>resolveReady=r);
 function pauseDeadline(){if(deadlineStarted===null)return;clearTimeout(timeout);deadlineRemaining=Math.max(0,deadlineRemaining-(performance.now()-deadlineStarted));deadlineStarted=null}
 function resumeDeadline(){if(disposed||document.hidden||!deadlineAction||deadlineStarted!==null)return;deadlineStarted=performance.now();timeout=setTimeout(()=>{const action=deadlineAction;deadlineStarted=null;deadlineAction=null;deadlineRemaining=0;action?.()},deadlineRemaining)}
 function stopDeadline(){clearTimeout(timeout);deadlineStarted=null;deadlineAction=null;deadlineRemaining=0}
 function startDeadline(action){stopDeadline();deadlineRemaining=12000;deadlineAction=action;resumeDeadline()}
 function visibility(){if(document.hidden)pauseDeadline();else resumeDeadline()}
 function settle(next){if(disposed||settled&&mode===next)return;mode=next;wrap.dataset.sceneDisplay=next;status.hidden=next==='sphere'||next==='static';image.hidden=next!=='static';canvas.hidden=next!=='sphere';if(next==='unavailable'){status.hidden=false;status.textContent='場景圖暫時無法載入，可繼續活動或返回。'}stopDeadline();if(!settled){settled=true;resolveReady({mode:next})}}
 function release(){for(const [i,reject] of pending){i.onload=i.onerror=null;i.removeAttribute('src');reject(Error('已離開場景'))}pending.clear()}
 function load(path){return new Promise((ok,fail)=>{if(disposed)return fail(Error('已離開場景'));const i=new Image();i.crossOrigin='anonymous';i.decoding='async';pending.set(i,fail);i.onload=()=>{pending.delete(i);i.onload=i.onerror=null;if(disposed)return fail(Error('已離開場景'));ok(i)};i.onerror=()=>{pending.delete(i);i.onload=i.onerror=null;fail(Error('場景圖像載入失敗'))};i.src=resolve(path)})}
 function fallback(e){if(disposed)return;panoramaFailed=true;view?.dispose();view=null;release();if(originalReady)settle('static');else if(originalFailed)settle('unavailable');else if(settled){mode='loading';wrap.dataset.sceneDisplay=mode;status.hidden=false;status.textContent='載入場景…';startDeadline(()=>{if(!disposed&&!originalReady){image.onload=image.onerror=null;image.removeAttribute('src');settle('unavailable')}})}if(e)onError(e)}
 const failOriginal=()=>{if(disposed)return;originalFailed=true;if(panoramaFailed)settle('unavailable')};
 image.onload=async()=>{try{await image.decode?.();if(disposed||!image.hasAttribute('src'))return;originalReady=image.naturalWidth>0&&image.naturalHeight>0;if(!originalReady)failOriginal();else if(panoramaFailed)settle('static')}catch{failOriginal()}};
 image.onerror=failOriginal;
 image.src=resolve(descriptor.scenePath);
 // Do not expose a falsely ready frame or wait indefinitely on a dead asset.
 document.addEventListener('visibilitychange',visibility);
 startDeadline(()=>{if(!settled){fallback(Error('場景載入逾時'));if(!settled){image.onload=image.onerror=null;image.removeAttribute('src');settle('unavailable')}}});
 async function prepare(){try{
  const key=descriptor.kind==='academy-scene'?'academy':descriptor.doorId==='residence'?'residence':'hall';
  if(!indexes.has(key)){
   const rel=key==='academy'?'assets/backgrounds/scene-index.json':key==='residence'?'assets/residences/residence-index.json':'assets/main-city/index.json';
   const source=key==='residence'?assetBase:repoBase;
   indexes.set(key,fetch(new URL(rel,source),{signal}).then(r=>{if(!r.ok)throw Error('場景索引 '+r.status);return r.json()}).then(j=>j.scenes??j.residences??j.rows).catch(e=>{indexes.delete(key);throw e}));
  }
  const entries=await indexes.get(key);if(disposed||panoramaFailed)return;
  const row=entries.find(r=>r.path===descriptor.scenePath);
  if(!row?.panorama){fallback();return}
  if(row.panorama.path!==descriptor.panoramaPath)throw Error('環景索引與正式場景不一致');
  view=createSphereCanvasView({canvas,raw:{id:descriptor.id,...row.panorama},load,fullViewport:true,onChange:s=>{if(!disposed&&!panoramaFailed&&s.visible&&s.renderedPose)settle('sphere')},onError:fallback});
  await view.show();
 }catch(e){fallback(e)}}
 function dispose(){if(disposed)return;disposed=true;stopDeadline();document.removeEventListener('visibilitychange',visibility);signal?.removeEventListener('abort',dispose);if(!settled){settled=true;resolveReady({mode:'disposed'})}view?.dispose();view=null;release();image.onload=image.onerror=null;image.removeAttribute('src');wrap.remove()}
 signal?.addEventListener('abort',dispose,{once:true});if(signal?.aborted)dispose();else void prepare();
 return {ready,getStats:()=>({id:descriptor.id,mode,panorama:view?.status()??null,decodedOriginalBytes:originalReady?image.naturalWidth*image.naturalHeight*4:0,deadlinePending:!!deadlineAction,images:pending.size+(image.hasAttribute('src')?1:0)+(view?.status().textureReady?1:0)}),dispose};
}
