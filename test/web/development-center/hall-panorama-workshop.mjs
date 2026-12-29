import {createDisplayImageCache} from '../../src/main-city/appearance.mjs';
import {createSphereCanvasView} from '../../src/panorama/sphere-view.mjs';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(text,cb)=>{const b=el('button','pano-btn',text);b.type='button';b.addEventListener('click',cb);return b};
export async function createHallPanoramaWorkshop({container,repoBase}={}){
 const url=p=>new URL(p,repoBase??new URL('../../',import.meta.url)).href;
 const response=await fetch(url('assets/main-city/index.json'));
 if(!response.ok)throw Error('主城索引 '+response.status);
 const rows=(await response.json()).rows.filter(r=>r.kind==='city-hall'&&r.panorama);
 if(!rows.length)throw Error('尚無已完成的七館環景');
 const cache=createDisplayImageCache({assetURL:url,limit:4});
 const root=el('section','pano-root'),header=el('header','pano-head'),heading=el('h1','','主城七館環景'),controls=el('div','pano-controls'),modes=el('div','pano-modes');
 const original=btn('正式原圖',()=>setMode('original')),pano=btn('球面環景',()=>setMode('sphere')),reset=btn('視角回正',()=>sphere?.reset()),coords=el('output','pano-coordinates');
 modes.append(original,pano,reset);controls.append(modes,coords);header.append(heading);
 const body=el('div','pano-body'),visual=el('div','pano-visual'),stage=el('div','pano-stage'),background=el('img','res-pano-original'),canvas=el('canvas','res-pano-canvas'),status=el('div','pano-stage-status'),rail=el('div','pano-rail'),panel=el('div','pano-dialog'),select=el('select','pano-academy-select'),nav=el('div','pano-scene-navigation'),count=el('output','pano-status');
 const prev=btn('◀ 上一館',()=>display(index-1)),next=btn('下一館 ▶',()=>display(index+1));
 canvas.tabIndex=0;canvas.hidden=true;canvas.setAttribute('aria-label','館內環景：單指或滑鼠拖曳');canvas.setAttribute('role','img');status.setAttribute('aria-live','polite');select.setAttribute('aria-label','選擇館別');
 for(let i=0;i<rows.length;i++){const option=el('option','',rows[i].name);option.value=String(i);select.append(option)}
 nav.append(prev,count,next);stage.append(background,canvas,status);visual.append(stage);panel.append(select,nav,el('p','pano-status','館內環景採固定觀察位置，左右各90°、向上60°。'));rail.append(panel);body.append(visual,rail);root.append(header,controls,body);container.replaceChildren(root);
 let index=0,mode='sphere',sphere=null,token=0,disposed=false,pending=true,error='';
 function stats(){return {category:'hall',sceneId:rows[index].id,availableHalls:rows.length,mode,pose:sphere?.status().pose??{yaw:0,pitch:0},renderedPose:sphere?.status().renderedPose??null,cache:cache.stats(),pending,error}}
 function sync(){
  heading.textContent='主城七館環景・'+rows[index].name;select.value=String(index);count.textContent=(index+1)+' / '+rows.length;prev.disabled=index===0;next.disabled=index===rows.length-1;
  original.setAttribute('aria-pressed',String(mode==='original'));pano.setAttribute('aria-pressed',String(mode==='sphere'));pano.disabled=pending||!sphere;reset.disabled=mode!=='sphere'||!sphere;
  const pose=sphere?.status().renderedPose;coords.textContent=mode==='sphere'?(pose?'左右 '+Math.round(pose.yaw)+'° ／ 仰視 '+Math.round(pose.pitch)+'°':'載入環景…'):'正式原圖';
 }
 function setMode(value){if(value==='sphere'&&!sphere)return;mode=value;error='';status.hidden=true;if(mode==='sphere')void sphere.show();else sphere?.hide();sync()}
 async function display(i){
  if(i<0||i>=rows.length||disposed)return;const t=++token;index=i;const row=rows[i];sphere?.dispose();sphere=null;pending=true;error='';status.hidden=false;status.textContent='載入場景…';sync();
  try{
   const originalImage=await cache.load(row.path);if(disposed||t!==token)return;background.src=originalImage.src;background.alt=row.name;
   sphere=createSphereCanvasView({canvas,raw:{id:row.id,...row.panorama},load:p=>cache.load(p),onChange:s=>{if(s.visible&&s.renderedPose)status.hidden=true;sync()},onError:e=>{mode='original';error=e.message;status.hidden=false;status.textContent='環景暫不可用，保留原圖：'+error;sync()}});
   pending=false;status.hidden=true;if(mode==='sphere')void sphere.show();sync();
  }catch(e){if(disposed||t!==token)return;pending=false;mode='original';error=e.message;status.hidden=false;status.textContent=error;sync()}
 }
 select.addEventListener('change',()=>void display(Number(select.value)));void display(0);
 return {root,getStats:stats,dispose(){if(disposed)return;disposed=true;token++;sphere?.dispose();cache.dispose();background.removeAttribute('src');root.remove()}};
}
