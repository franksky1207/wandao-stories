import {PROPS,EFFECTS,findBackground,presentationFrame,colorHex,isAccessoryCompatible,accessoryPlacement,accessoryColorOptions} from './presentation.mjs';
import {RACE_START,RACE_FINISH,raceFrameAt} from './race.mjs';
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const point=(v,f)=>Array.isArray(v)&&v.length===2&&v.every(finite)?v:v&&finite(v.x)&&finite(v.y)?[v.x,v.y]:f;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const TAU=Math.PI*2;
const FX_EXTRA={
 '10':['fx-global-cast-glint'],
 '13':['fx-global-cast-glint']
};
function isDrawable(img){return img&&(img.naturalWidth||img.width)&&(img.naturalHeight||img.height)}
// Same luma-chroma-v1 transform as the reviewed character proof. Alpha is
// untouched; grayscale mask values interpolate between unmodified RGB and target
// chroma at the original luminance, clamped to the RGB gamut.
export function recolorPixelsRGBA(rgba,mask,hex,asset=null){
 const target=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),weights=[.2126,.7152,.0722];
 const lum=x=>x[0]*weights[0]+x[1]*weights[1]+x[2]*weights[2],tl=lum(target),v=target.map(x=>x-tl);
 for(let i=0;i<rgba.length;i+=4){
  const z=mask[i/4]/255;if(!z||!rgba[i+3])continue;
  const x=[rgba[i]/255,rgba[i+1]/255,rgba[i+2]/255],oldY=lum(x);
  const y=asset?.colorAlgorithm==='hair-tone-v1'&&finite(asset.colorBaseLuma)&&asset.colorBaseLuma>0?clamp(oldY*clamp(tl/asset.colorBaseLuma,.62,1.35),0,1):oldY;
  let mag=.8*clamp(y/.24,.35,1);
  for(const c of v){if(c>0)mag=Math.min(mag,(1-y)/c);else if(c<0)mag=Math.min(mag,y/-c);}
  for(let j=0;j<3;j++)rgba[i+j]=Math.round(clamp(x[j]*(1-z)+(y+v[j]*mag)*z,0,1)*255);
 }
 return rgba;
}
// Reviewed paired skin transform: only a common white-listed gain is supplied,
// using the matching grayscale skin mask. Preserve alpha and all unmasked RGB.
export function skinPixelsRGBA(rgba,mask,gain,asset=null){
 const target=asset?.skinToneTargets?.[String(gain)],base=asset?.skinBaseRGB;
 // Lookup table for the fixed asset/target makes the per-pixel cost bounded.
 let mapped=null;
 if(Array.isArray(target)&&Array.isArray(base)&&target.length===3&&base.length===3&&base.every(v=>finite(v)&&v>0)){
  mapped=base.map((value,j)=>{const b=clamp(value,1,254),t=target[j];return Float32Array.from({length:256},(_,v)=>clamp(v<=b?v*t/b:t+(v-b)*(255-t)/(255-b),0,255));});
 }
 for(let i=0;i<rgba.length;i+=4){
  const z=mask[i/4]/255;if(!z||!rgba[i+3])continue;
  if(mapped){for(let j=0;j<3;j++){const v=rgba[i+j];rgba[i+j]=Math.round(v*(1-z)+mapped[j][v]*z)}}
  else {const m=1-z*(1-gain);rgba[i]=Math.round(rgba[i]*m);rgba[i+1]=Math.round(rgba[i+1]*m);rgba[i+2]=Math.round(rgba[i+2]*m);}
 }
 return rgba;
}
export function safeHeadDisplayScale(value){
 return finite(value)&&value>=.60&&value<=1.10?value:1;
}
/**
 * Continuous two-band garment transform. Upper width/torso and lower leg
 * proportions are independent of head scale. Preserve nominal standing height,
 * recalculate every anchor in the SAME mapped space, and avoid leg stretch
 * for seated riders. No authoritative coordinates or image pixels change.
 */
export function actorGeometry({body,head,x=0,y=0,height,scale=1,headDisplayScale=1,bodyProportion=null,flip=false,dy=0}){
 if(!body||!head||!finite(height)||height<=0)return null;
 const neck=point(body.anchor?.neck,[.5,.04]),foot=point(body.anchor?.foot,[.5,.98]),hn=point(head.anchor?.neck,[.5,.94]);
 const baseHead=height*scale/3.25, basis=finite(head.headHeightBasis)?Math.max(.5,head.headHeightBasis):1;
 const legacyBodyUnit=baseHead*2.25*(finite(body.heightScale)?body.heightScale:1)/Math.max(.25,foot[1]-neck[1]);
 let headDraw=baseHead*safeHeadDisplayScale(headDisplayScale)/basis;
 const k=bodyProportion??{},waist=clamp(k.waist??.5,.25,.75),riding=body.rideCompatible===true&&!!body.anchor?.mount;
 const upper=1+((k.upperY??1)-1)*(riding?(k.rideUpperFactor??.4):1);
 const lower=1+((k.lowerY??1)-1)*(riding?(k.rideLowerFactor??.12):1);
 const ymap=p=>p<=waist?p*upper:waist*upper+(p-waist)*lower;
 const widthFactor=k.width??1;
 let norm=1;
 if(bodyProportion&&!riding){
  // Normalize the approximate standing silhouette to its previous 80% size.
  const old=legacyBodyUnit*(foot[1]-neck[1])+baseHead*.8/basis*.92;
  const current=legacyBodyUnit*(ymap(foot[1])-ymap(neck[1]))+headDraw*.92;
  norm=current>0?old/current:1;
 }
 headDraw*=norm;const bodyUnit=legacyBodyUnit*norm,bodyDraw=bodyUnit*ymap(1);
 const bw=bodyUnit*body.width/body.height*widthFactor,headWidth=headDraw*head.width/head.height,side=flip?-1:1;
 const world=p=>[x+side*(p[0]-foot[0])*bw,y+dy+(ymap(p[1])-ymap(foot[1]))*bodyUnit];
 const [neckX,bodyNeckY]=world(neck);
 const headNeckWidth=head.anchor?.neckWidth,bodyNeckWidth=body.anchor?.neckWidth;
 const neckRatio=finite(headNeckWidth)&&finite(bodyNeckWidth)&&bodyNeckWidth>0?headWidth*headNeckWidth/(bw*bodyNeckWidth):null;
 const neckOverlap=safeHeadDisplayScale(headDisplayScale)<1&&finite(neckRatio)&&neckRatio<.9?.13:.08;
 const neckY=bodyNeckY+headDraw*neckOverlap;
 const hand=body.anchor?.hand;
 const hp=Array.isArray(hand)&&hand.length===2&&hand.every(finite)?world(hand):null;
 return {neck,foot,hn,x,y:y+dy,neckX,neckY,bodyNeckY,bodyDraw,bodyUnit,headDraw,bw,headWidth,neckRatio,neckOverlap,world,ymap,waist,upper,lower,norm,riding,handX:hp?.[0]??null,handY:hp?.[1]??null,bodyId:body.id,pose:body.pose,flip,headDisplayScale:safeHeadDisplayScale(headDisplayScale)};
}
export class ContestScene{
 constructor({canvas,index,assetURL,effectIndex={},reducedMotion=false,onStatus=()=>{},headDisplayScale}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.index=index;this.assetURL=assetURL;this.effects=new Map((effectIndex.assets??[]).map(a=>[a.id,a]));
  this.reducedMotion=reducedMotion;this.headDisplayScale=safeHeadDisplayScale(headDisplayScale??index.composition?.headDisplayScale);this.bodyProportion=index.composition?.bodyProportion??null;this.onStatus=onStatus;this.cache=new Map();this.tintCache=new Map();this.tintProof=new Map();this.colorResults=new Map();this.colorErrors=new Set();this.failedTints=new Set();this.colorReady=true;this.pending=new Map();this.wanted=new Set();this.errors=new Set();this.disposed=false;this.epoch=0;this.scene=null;
  this.width=900;canvas.width=900;canvas.height=900;
 }
 get status(){return {cache:this.cache.size,pending:this.pending.size,failures:[...this.errors],requested:this.wanted.size,missing:[...(this.scene?.missing??[])],colorErrors:[...this.colorErrors],colorResults:[...this.colorResults.values()]};}
 async load(path){
  if(!path||this.disposed)return null;if(this.cache.has(path)){const im=this.cache.get(path);this.cache.delete(path);this.cache.set(path,im);return im}
  if(this.pending.has(path))return this.pending.get(path);
  // Anonymous CORS must be set BEFORE src; public Pages loads pinned raw GitHub assets.
  const im=new Image();im.crossOrigin='anonymous';im.decoding='async';
  const promise=new Promise(resolve=>{im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=this.assetURL(path)});
  this.pending.set(path,promise);
  const result=await promise;this.pending.delete(path);
  if(this.disposed)return null;
  if(!result){if(this.wanted.has(path))this.errors.add(path);return null}
  this.cache.set(path,result);
  // Current scene's assets remain available; old scene's resources can be released.
  this.evict();
  return result;
 }
 evict(){
  for(const [key] of this.cache){
   if(this.cache.size<=64)break;if(!this.wanted.has(key))this.cache.delete(key);
  }
  // A particular combination can need dozens of frames, but never all school images.
  while(this.tintCache.size>20){const key=this.tintCache.keys().next().value;this.tintCache.delete(key);this.tintProof.delete(key);}
 }
 async prepare({event,player,opponent}){
  const epoch=++this.epoch;const missing=[];
  const background=findBackground(this.index,event);
  if(!background)missing.push(event.artId+'-background');
  const props=(PROPS[event.artId]??[]).map(id=>{let a=this.index.byId.get(id);if(!a)missing.push(id);return a}).filter(Boolean);
  const fxIds=[EFFECTS[event.artId],...(FX_EXTRA[event.artId]??[])].filter(Boolean);
  const fx=fxIds.map(id=>this.effects.get(id)).filter(Boolean);
  for(const id of fxIds)if(!this.effects.has(id))missing.push(id);
  const beasts=event.artId==='12'?this.index.assets.filter(a=>a.kind==='beast'):[];
  if(event.artId==='12'&&!beasts.length)missing.push('beast');
  const actors=[player,opponent].filter(Boolean);
  const files=[background,...props,...beasts,...fx.flatMap(x=>x.frames??[])];
  for(const actor of actors){
   if(!actor.head)missing.push(actor.sex+'-head');if(!actor.poses.neutral)missing.push(event.artId+'-'+actor.sex+'-neutral');
   files.push(actor.head,actor.back,actor.accessory,...Object.values(actor.poses));
   for(const a of Object.values(actor.poses)){if(actor.color&&a?.maskPath)files.push({path:a.maskPath});if(actor.skinGain!==1&&a?.skinMaskPath)files.push({path:a.skinMaskPath});}
   for(const a of [actor.head,actor.back]){if(actor.headColor&&a?.maskPath)files.push({path:a.maskPath});if(actor.skinGain!==1&&a?.skinMaskPath)files.push({path:a.skinMaskPath});}
  }
  this.wanted=new Set(files.filter(Boolean).map(x=>x.path));this.errors=new Set();this.colorResults.clear();this.colorErrors.clear();this.failedTints.clear();this.colorReady=false;
  this.scene={event,actors,background,props,fx,beasts,missing,progress:0,winner:null,racePlan:null};
  this.onStatus(this.status);this.render(0);
  await Promise.all([...this.wanted].map(p=>this.load(p)));
  if(epoch!==this.epoch||this.disposed)return false;
  this.colorReady=true;this.render(0);this.onStatus(this.status);return true;
 }
 // Use the accepted explicit mask only; preserve value/lighting by using a color blend
 // within the mask and alpha clip. Do not recolor unreviewed material regions.
 image(asset,color=null,skinGain=1){
  if(!asset)return null;
  const img=this.cache.get(asset.path);if(!isDrawable(img))return img??null;
  const hex=colorHex(color);
  const tint=asset.maskPath&&/^#[0-9a-f]{6}$/i.test(hex??'')&&(asset.approvedColors??asset.palette??[]).map(colorHex).includes(hex);
  const skin=asset.skinMaskPath&&skinGain!==1&&asset.approvedSkinGains?.includes(skinGain);
  if(!tint&&!skin)return img;
  if(!this.colorReady)return img;
  const key=asset.path+'|'+(tint?hex:'')+'|'+(skin?skinGain:1);
  if(this.failedTints.has(key))return img;
  if(this.tintCache.has(key)){this.colorResults.set(key,this.tintProof.get(key));return this.tintCache.get(key);}
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  try{
   const data=ctx.getImageData(0,0,c.width,c.height),proof={id:asset.id,path:asset.path,operations:[]};
   const readMask=path=>{
    const mask=this.cache.get(path);
    if(!isDrawable(mask))throw Error('遮罩未載入 '+path);
    if(mask.naturalWidth!==img.naturalWidth||mask.naturalHeight!==img.naturalHeight)throw Error('遮罩尺寸不符 '+path);
    const mc=document.createElement('canvas');mc.width=c.width;mc.height=c.height;
    const m=mc.getContext('2d',{willReadFrequently:true});m.drawImage(mask,0,0);
    const pixels=m.getImageData(0,0,mc.width,mc.height),weights=new Uint8Array(c.width*c.height);let alphaOnly=false;
    for(let i=3;i<pixels.data.length;i+=4)if(pixels.data[i]!==255){alphaOnly=true;break;}
    for(let i=0;i<weights.length;i++){const j=i*4;weights[i]=alphaOnly?pixels.data[j+3]:pixels.data[j];}return weights;
   };
   // Diagnostic counts real source pixel differences, not parameter/cache changes.
   const apply=(kind,value,path,transform)=>{
    const weights=readMask(path),before=new Uint8ClampedArray(data.data);transform(weights);
    let changed=0,changedOutside=0,alphaChanged=0,maskPixels=0,sumDelta=0;
    for(let i=0;i<weights.length;i++){const j=i*4;if(before[j+3]!==data.data[j+3])alphaChanged++;
     if(!before[j+3])continue;if(weights[i])maskPixels++;
     const delta=Math.abs(before[j]-data.data[j])+Math.abs(before[j+1]-data.data[j+1])+Math.abs(before[j+2]-data.data[j+2]);
     if(delta){changed++;sumDelta+=delta;if(!weights[i])changedOutside++;}
    }
    if(!maskPixels||!changed||changedOutside||alphaChanged)throw Error(kind+' 色票沒有合法實際像素變化；遮罩 '+path);
    proof.operations.push({kind,value,maskPixels,changedPixels:changed,changedOutside,alphaChanged,meanRGBDelta:sumDelta/changed/3});
   };
   if(tint)apply(asset.kind==='head'||asset.kind==='back-hair'?'hair':'cloth',hex,asset.maskPath,w=>recolorPixelsRGBA(data.data,w,hex,asset));
   if(skin)apply('skin',skinGain,asset.skinMaskPath,w=>skinPixelsRGBA(data.data,w,skinGain,asset));
   ctx.putImageData(data,0,0);
   this.tintCache.set(key,c);this.tintProof.set(key,proof);this.colorResults.set(key,proof);this.evict();return c;
  }catch(e){
   const reason=asset.id+'：'+(e?.name==='SecurityError'?'跨來源Canvas像素讀取遭禁止':String(e?.message??e));
   this.failedTints.add(key);
   if(!this.colorErrors.has(reason)){this.colorErrors.add(reason);this.onStatus(this.status);}
   return img; // Fallback is now explicitly reported; never cache a failed tint.
  }

 }
 draw(asset,x,y,h,{anchor='foot',flip=false,color=null,skinGain=1,opacity=1,rotation=0}={}){
  const img=this.image(asset,color,skinGain);if(!isDrawable(img))return null;
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,w=h*iw/ih;
  const defaults=anchor==='foot'?[.5,.98]:anchor==='neck'?[.5,.94]:[.5,.5];
  const a=point(asset.anchor?.[anchor]??asset.anchors?.[anchor]??(anchor==='center'?asset.anchor:null),defaults);
  const c=this.ctx;c.save();c.globalAlpha=opacity;c.translate(x,y);if(rotation)c.rotate(rotation);if(flip)c.scale(-1,1);c.drawImage(img,-a[0]*w,-a[1]*h,w,h);c.restore();
  return {x,y,w,h,anchor:a,flip};
 }
 shadow(x,y,w=.09,h=.012){
  const c=this.ctx;c.save();c.translate(x,y);c.scale(w,h);const gradient=c.createRadialGradient(0,0,0,0,0,1);gradient.addColorStop(0,'rgba(21,19,29,.21)');gradient.addColorStop(.55,'rgba(21,19,29,.13)');gradient.addColorStop(1,'rgba(21,19,29,0)');c.fillStyle=gradient;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();
 }
 actor(a,x,y,h,pose,{flip=false,dy=0,scale=1,shadow=true,opacity=1}={}){
  if(!a)return;const body=a.poses[pose]??a.poses.neutral;const head=a.head;
  if(!isDrawable(this.image(body))||!isDrawable(this.image(head))){return}
  const headImg=this.image(head),bodyImg=this.image(body);
  const geometry=actorGeometry({body:{...body,width:bodyImg.naturalWidth,height:bodyImg.naturalHeight},head:{...head,width:headImg.naturalWidth,height:headImg.naturalHeight},x,y,height:h,scale,headDisplayScale:this.headDisplayScale,bodyProportion:this.bodyProportion,flip,dy});
  if(!geometry)return;
  const {neckX,neckY,bodyDraw,headDraw,bw,hn,handX,handY}=geometry;
  const approvedAccessory=isAccessoryCompatible(a.accessory,head,Object.values(a.poses),a.contestId??this.scene?.event?.artId??body.contest);
  const colors=accessoryColorOptions(approvedAccessory?a.accessory:null,head,a.back,Object.values(a.poses));
  const color=colors.cloth.includes(a.color)?a.color:null,headColor=colors.hair.includes(a.headColor)?a.headColor:null,skinGain=colors.skin.includes(a.skinGain)?a.skinGain:1;
  if(shadow)this.shadow(x,y+.003,.080*scale,.013*scale);
  if(a.back){
   const back=this.image(a.back),backPoint=point(a.back.anchor?.neck,[.5,.30]);
   if(isDrawable(back)){
    // Use one head-size scale across the matching hair and front-head sheet.
    const scale=finite(a.back.scaleHeightToHead)?a.back.scaleHeightToHead:1.8;
    const backH=headDraw*scale;
    this.draw({...a.back,anchor:{neck:[.53,(hn[1]-.04)/scale]}},neckX,neckY,backH,{anchor:'neck',flip,color:headColor,opacity});
   }
  }
  // Render two contiguous bands from the same tinted source image; all
  // attachments and feet use geometry.world, including mirror and ride.
  const garment=this.image(body,color,skinGain),c=this.ctx;
  if(isDrawable(garment)){
   const iw=garment.naturalWidth||garment.width,ih=garment.naturalHeight||garment.height;
   const split=Math.round(ih*geometry.waist),t=split/ih, mapped=geometry.ymap(t);
   const top=-geometry.ymap(geometry.foot[1])*geometry.bodyUnit;
   c.save();c.globalAlpha=opacity;c.translate(x,y+dy);if(flip)c.scale(-1,1);
   const left=-geometry.foot[0]*bw;
   if(split>0)c.drawImage(garment,0,0,iw,split,left,top,bw,mapped*geometry.bodyUnit);
   if(split<ih)c.drawImage(garment,0,split,iw,ih-split,left,top+mapped*geometry.bodyUnit,bw,(geometry.ymap(1)-mapped)*geometry.bodyUnit);
   c.restore();
  }
  if(approvedAccessory&&a.accessory.fit?.layer==='before-head')this.drawAccessory(a.accessory,head,body,geometry,opacity);
  this.draw(head,neckX,neckY,headDraw,{anchor:'neck',flip,color:headColor,skinGain,opacity});
  if(approvedAccessory&&a.accessory.fit?.layer!=='before-head')this.drawAccessory(a.accessory,head,body,geometry,opacity);
  return {...geometry,w:bw,handX,handY,garment,opacity};
 }
 /** Per-head or transformed per-body coordinate. Overlay uses accessory-only
  * clipping/cropping to avoid rendering a hidden second ear or rear headband
  * arc on top of hair. The original binary image is retained unchanged. */
 drawAccessory(accessory,head,body,g,opacity=1){
  const p=accessoryPlacement(accessory,head,body),img=this.image(accessory);
  if(!p||!isDrawable(img))return null;
  const f=accessory.fit??{},flip=g.flip,side=flip?-1:1,
   space=f.space??'head',r=f.sourceRect??[0,0,1,1],
   size=[img.naturalWidth||img.width,img.naturalHeight||img.height],
   sw=size[0]*(r[2]-r[0]),sh=size[1]*(r[3]-r[1]),
   width=(space==='body'?g.bodyUnit:g.headWidth)*p.width,
   height=width*sh/sw,
   xy=space==='body'?g.world(p.point):[g.neckX+side*(p.point[0]-g.hn[0])*g.headWidth,g.neckY+(p.point[1]-g.hn[1])*g.headDraw],
   attach=point(p.attach??accessory.anchor?.attach,[.5,.5]);
  if(!finite(width)||!finite(height)||width<=0||height<=0||sw<=0||sh<=0)return null;
  const c=this.ctx;c.save();c.globalAlpha=opacity;c.translate(...xy);
  if(flip)c.scale(-1,1);if(p.rotation)c.rotate(p.rotation);
  const left=-attach[0]*width,top=-attach[1]*height;
  if(Array.isArray(f.clipPolygon)&&f.clipPolygon.length>=3){
   c.beginPath();f.clipPolygon.forEach(([x,y],i)=>i?c.lineTo(left+x*width,top+y*height):c.moveTo(left+x*width,top+y*height));c.closePath();c.clip();
  }
  c.drawImage(img,size[0]*r[0],size[1]*r[1],sw,sh,left,top,width,height);c.restore();
  return {x:xy[0],y:xy[1],width,height,space,flip};
 }
 /** A hand-held prop is displayed only for this exact visually accepted body pose. */
 heldProp(id,actor,{rotation=0,boundsScale=1}={}){
  const asset=this.index.byId.get(id),grip=asset?.grips?.[actor?.bodyId];
  if(!actor||!grip||!Array.isArray(grip.anchor)||grip.anchor.length!==2||!grip.anchor.every(finite))return null;
  const [x,y]=actor.world(grip.anchor);
  let h=grip.height,angle=(grip.rotation??0)*(actor.flip?-1:1)+rotation;
  if(grip.supportAnchor){
   const hand=point(asset.anchor?.hand,null),support=point(grip.supportGrip??asset.anchor?.supportHand,null);
   if(!hand||!support||!asset.width||!asset.height)return null;
   const world2=actor.world(grip.supportAnchor),dx=world2[0]-x,dy=world2[1]-y;
   const sx=(support[0]-hand[0])*asset.width/asset.height*(actor.flip?-1:1),sy=support[1]-hand[1];
   const sourceLen=Math.hypot(sx,sy);if(sourceLen<1e-5)return null;
   h=Math.hypot(dx,dy)/sourceLen;angle=Math.atan2(dy,dx)-Math.atan2(sy,sx);
   // Reject an implausibly sized instrument instead of drawing a detached second grip.
   if(h<(grip.minHeight??.10)*boundsScale||h>(grip.maxHeight??.22)*boundsScale)return null;
  }
  if(!finite(h)||h<=0||!finite(angle))return null;
  const drawn=this.draw(asset,x,y,h,{anchor:'hand',flip:actor.flip,rotation:angle,opacity:actor.opacity??1});
  if(drawn&&grip.foregroundHands?.length)this.drawHeldHands(actor,grip.foregroundHands);
  return drawn;
 }
 /** Re-layer only reviewed original finger/palm pixels over the instrument.
  * Their positions share the actual transformed body geometry and recolored
  * source; no invented hands, external overlay art, or detached grip. */
 drawHeldHands(actor,polygons){
  const img=actor.garment;if(!isDrawable(img)||!actor.world)return;
  const c=this.ctx,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,
   split=Math.round(ih*actor.waist),mapped=actor.ymap(split/ih),
   left=-actor.foot[0]*actor.bw,top=-actor.ymap(actor.foot[1])*actor.bodyUnit;
  for(const polygon of polygons){
   if(!Array.isArray(polygon)||polygon.length<3)continue;
   c.save();c.globalAlpha=actor.opacity??1;c.beginPath();
   polygon.forEach((p,i)=>{const [x,y]=actor.world(p);if(i===0)c.moveTo(x,y);else c.lineTo(x,y)});c.closePath();c.clip();
   c.translate(actor.x,actor.y);if(actor.flip)c.scale(-1,1);
   if(split>0)c.drawImage(img,0,0,iw,split,left,top,actor.bw,mapped*actor.bodyUnit);
   if(split<ih)c.drawImage(img,0,split,iw,ih-split,left,top+mapped*actor.bodyUnit,actor.bw,(actor.ymap(1)-mapped)*actor.bodyUnit);
   c.restore();
  }
 }
 prop(id,x,y,h,opts){const a=this.index.byId.get(id);return this.draw(a,x,y,h,opts);}
 frameFx(id,x,y,h,p,flip=false){
  const a=this.effects.get(id);if(!a?.frames?.length)return;
  const f=a.frames[Math.min(a.frames.length-1,Math.floor(clamp(p,0,.999)*a.frames.length))];
  this.draw({...f,anchor:{center:point(f.anchor,[.5,.5])}},x,y,h,{anchor:'center',flip});
 }
 theme(id,t,sides){
  const p=(t.progress-.2)/.65,act=t.action;const u=clamp(p,0,1);
  if(id==='07'){
   // One tabletop between the contenders, not two floating boards. Piece motion
   // is an abstract reveal, not a legal chess match or score computation.
   this.shadow(.5,.83,.14,.018);this.prop('shared-workbench',.5,.83,.155);
   this.prop('07-board',.5,.712,.106);
   const dx=act?.025*Math.sin(u*Math.PI):0;
   this.prop('07-piece-a',.467+dx,.678-(act?.014*Math.sin(u*Math.PI):0),.030);
   this.prop('07-piece-b',.533,.665,.029);return;
  }
  for(const [i,x,y,flip,actor] of sides){
   const s=flip?-1:1;
   const hx=actor?.handX??x+s*.065,hy=actor?.handY??y-.13;
   // The support is a perspective tabletop. Its rear edge visually begins
   // above the usable plane; use a point slightly inside that plane.
   const tableTop=y-.048,pedestalTop=y-.062;
   // Props are purely theatrical: no material output or performance score is shown.
   if(id==='01'){const px=x+s*.03;this.prop('01-lectern',px,y+.008,.16);this.prop('01-scroll',px,y-.134,.045,{rotation:act?Math.sin(u*TAU)*.025:0});}
   if(id==='02'){
    const tx=x+s*.17;this.prop('02-target',tx,y+.012,.17);const held=this.heldProp('02-bow',actor);
    if(!held)this.prop('02-bow',x+s*.12,y+.005,.10,{flip,rotation:s*.10});
    if(act&&held)this.prop('02-arrow-glow',held.x+(tx-held.x)*u,held.y+(y-.10-held.y)*u,.036,{anchor:'center',flip});
   }
   if(id==='03'){this.prop('shared-workbench',x,y+.055,.125);this.prop('03-pot',x-s*.044,tableTop,.069);if(!this.heldProp('03-tool',actor))this.prop('03-tool',x,tableTop,.041,{rotation:s*.80});this.prop(u>.55?'03-dish':'03-ingredients',x+s*.044,tableTop,.058);if(act)this.frameFx('fx-36-B-shortflame',x-s*.044,tableTop-.058,.055,u);}
   if(id==='04'){this.prop('shared-workbench',x,y+.055,.125);this.prop('04-crate',x-s*.042,tableTop,.064);this.prop('04-scale',x+s*.043,tableTop,.078);if(act)this.prop('04-coins',x+s*.006,tableTop,.033);}
   if(id==='05'){
    // Two musicians, same lute, mirrored by the exact reviewed two-hand grip.
    // A missing grip is a data error, never a floating instrument or a drum.
    this.heldProp('05-lute',actor);
   }
   if(id==='06'){this.prop('shared-workbench',x,y+.055,.125);this.prop(u>.62?'06-machine':'06-housing',x+s*.025,tableTop,.10);if(u<=.62){this.prop('06-gear',x-s*.040,tableTop-.020,.040,{anchor:'center',rotation:act?u*TAU:0});this.prop('06-core',x+s*.022,tableTop-.04,.041);}if(act&&u>.45)this.frameFx('fx-global-cast-glint',x+s*.032,tableTop-.078,.068,u);}
   if(id==='08'){this.prop('shared-workbench',x,y+.055,.125);this.prop('08-dummy',x,tableTop,.09);this.prop('08-kit',x-s*.045,tableTop,.051);this.prop('08-crystal',x+s*.044,tableTop,.050);if(act)this.frameFx('fx-13-D-soul',x,tableTop-.075,.12,u);}
   if(id==='09'){const px=x+s*.055;this.prop('shared-pedestal',px,y+.05,.13);this.prop('09-planter',px,pedestalTop,.066);this.prop(u>.55?'09-plant':'09-sprout',px,pedestalTop-.04,u>.55?.092:.055);this.prop('09-stone',px+s*.038,pedestalTop,.040);if(act)this.frameFx('fx-10-A-contact',px,pedestalTop-.09,.075,u);}
   if(id==='10'&&act){this.frameFx('fx-global-cast-glint',hx+s*.042,hy-.018,.082,u,flip);this.frameFx('fx-22-B-cross-seal',x+s*(.12+.09*u),y-.16,.135,u,flip);}
   if(id==='11'){const px=x+s*.082;this.prop('shared-pedestal',px,y+.05,.13);this.prop(u>.65?'11-statue':u>.30?'11-half':'11-raw',px,pedestalTop,.110);if(act)this.frameFx('fx-01-B-contact',px,pedestalTop-.07,.065,u);}
   if(id==='13'){
    this.prop('13-launcher',x,y,.11);if(act){this.prop('13-petal',x+Math.sin(u*TAU)*.035,.56-.30*u,.075+.095*Math.sin(u*Math.PI),{anchor:'center',rotation:u*TAU,opacity:Math.min(1,(1-u)*3+.25)});this.frameFx('fx-02-A-cast',x,.22+.05*i,.22,u);}
   }
  }
 }
 setRacePlan(plan){
  if(this.scene?.event.artId==='12')this.scene.racePlan=plan;
 }
 race(event,frame,winner=null){
  const a=this.scene.actors,beasts=this.scene.beasts,c=this.ctx;
  const groups=new Map();
  for(const b of beasts){
   let id=b.species??b.id?.replace(/[-_]f?\d+$/,'');
   if(!groups.has(id))groups.set(id,[]);groups.get(id).push(b);
  }
  const options=[...groups.values()];
  const lanes=raceFrameAt(this.scene.racePlan,frame.progress);
  // The two lane finish markers are fixed in the same world-X, not at
  // winner-dependent positions. The species' raster panel right edge is the
  // presentation front reference; each four-frame group has identical dimensions.
  c.save();c.strokeStyle='rgba(255,245,209,.88)';c.lineWidth=.005;c.setLineDash([.012,.006]);
  for(const y of [.52,.80]){c.beginPath();c.moveTo(RACE_FINISH,y-.035);c.lineTo(RACE_FINISH,y+.026);c.stroke();}
  c.restore();
  this.prop('12-flag',RACE_FINISH,.87,.16);
  // Far lane first, so the near lane's physical silhouette wins any overlap.
  for(let i=Math.min(2,a.length)-1;i>=0;i--){
   const list=(options[i]??options[0]??[]).slice().sort((a,b)=>(a.frame??parseInt(a.id.split('-').at(-1)))-(b.frame??parseInt(b.id.split('-').at(-1))));
   const lane=lanes[i],distance=Math.max(0,lane.frontX-RACE_START);
   // Stride animation advances with continuous travelled distance, not
   // wall-clock strobing; no late-cycle restart at reveal.
   const frameNo=this.reducedMotion?0:Math.floor(distance/.095*list.length)%Math.max(1,list.length);
   const beast=list[frameNo]??null;
   const near=i===0,y=near?.80:.52,bh=near?.20:.17;
   const bw=beast?bh*beast.width/beast.height:0;
   const foot=point(beast?.anchor?.foot,[.5,.98]);
   const x=lane.frontX-(1-foot[0])*bw;
   this.shadow(x,y,near?.095:.080,near?.013:.011);
   const b=this.draw(beast,x,y,bh);
   if(b){
    const mount=point(beast.anchor?.mount??beast.anchor?.seat,[.5,.49]);
    const mx=x+(mount[0]-b.anchor[0])*b.w,my=y+(mount[1]-b.anchor[1])*b.h;
    // Dedicated ride pose only; if not approved by the index, show rider at
    // start and finish rather than pretending a standing sprite is seated.
    const pose=!this.reducedMotion&&frame.progress>=.76?'finish':'action';const ride=a[i]?.poses?.[pose];
    if(ride&&ride.rideCompatible===true&&ride.anchor?.mount&&ride.pose!=='neutral'&&ride.pose!=='N'){
     const bodyImg=this.image(ride),mountA=point(ride.anchor?.mount,[.5,.50]),foot=point(ride.anchor?.foot,[.5,.98]);
     const neck=point(ride.anchor?.neck,[.5,.04]);
     if(bodyImg){
      const h=(near?.182:.153)*3.25/2.25;
      const geo=actorGeometry({body:{...ride,width:bodyImg.naturalWidth,height:bodyImg.naturalHeight},head:a[i].head,height:h,headDisplayScale:this.headDisplayScale,bodyProportion:this.bodyProportion});
      const [gx,gy]=geo.world(mountA);
      const fx=mx-gx,fy=my-gy;
      this.actor(a[i],fx,fy,h,pose,{shadow:false,dy:0});
     }
    }else if(frame.progress<.12||frame.progress>.90)this.actor(a[i],x-.14,y,.25,'neutral',{shadow:true});
   }else this.actor(a[i],x,y,.28,'neutral');
  }
 }
 render(progress=0,winner=null){
  if(this.disposed||!this.scene)return;
  const {event,background,actors}=this.scene;this.scene.progress=progress;this.scene.winner=winner;
  const c=this.ctx;c.setTransform(this.width,0,0,this.width,0,0);c.clearRect(0,0,1,1);
  const bg=this.image(background);
  if(isDrawable(bg))c.drawImage(bg,0,0,1,1);else{c.fillStyle='#17202e';c.fillRect(0,0,1,1);c.fillStyle='#dfdce7';c.font='.032px sans-serif';c.textAlign='center';c.fillText('尚未載入正式競賽背景',.5,.5);}
  const frame=presentationFrame(progress,'both',this.reducedMotion);
  if(event.artId==='12')this.race(event,frame,winner);
  else {
   const work=event.layout==='W',fire=event.artId==='13',height=work?.285:fire?.235:.32,y=work?.77:fire?.91:.79;
   const anchors=background?.anchor?.stand??[];
   const sides=[[0,...point(anchors[0],[work?.24:.27,y]),false],[1,...point(anchors[1],[work?.76:.73,y]),true]];
   for(const side of sides){
    const [i,x,yy,flip]=side;
    let a=actors[i];if(!a)continue;
    // Alternate gestures for a conversation, same result-neutral action clock otherwise.
    const speaking=event.artId!=='01'||(progress<.5?i===0:i===1);
    const pose=speaking?frame.pose:'neutral';
    const dx=frame.move*(flip?-1:1),dy=winner==null?frame.bob:(!this.reducedMotion&&winner===i?-.018:0);
    side.push(this.actor(a,x+dx,yy,height,pose,{flip,dy,scale:winner!=null&&winner!==i?.97:1}));
   }
   this.theme(event.artId,frame,sides);
  }
  if(winner!=null){
   c.save();c.strokeStyle='#f7ce75';c.lineWidth=.008;c.shadowColor='#ffc962';c.shadowBlur=.012;
   if(event.artId==='12'){const y=winner===0?.824:.544;c.beginPath();c.moveTo(.64,y);c.lineTo(.91,y);c.stroke();}else{const x=winner===0?.025:.51;c.strokeRect(x,.025,.465,.91);}c.restore();
  }
 }
 async prepareActorPreview(actor,pose='neutral'){
  const body=actor?.poses?.[pose]??actor?.poses?.neutral;
  const instrument=body?.contest==='05'&&body.pose==='action'?this.index.byId.get('05-lute'):null;
  const files=[body,actor?.head,actor?.back,actor?.accessory,instrument,actor?.color&&body?.maskPath?{path:body.maskPath}:null,...[actor?.head,actor?.back].filter(a=>actor?.headColor&&a?.maskPath).map(a=>({path:a.maskPath})),...[body,actor?.head].filter(a=>actor?.skinGain!==1&&a?.skinMaskPath).map(a=>({path:a.skinMaskPath}))].filter(Boolean);
  this.wanted=new Set(files.map(a=>a.path));this.errors=new Set();this.colorResults.clear();this.colorErrors.clear();this.failedTints.clear();this.colorReady=false;
  const epoch=++this.epoch;
  await Promise.all([...this.wanted].map(x=>this.load(x)));
  if(this.disposed||epoch!==this.epoch)return false;
  this.colorReady=true;
  const c=this.ctx;c.setTransform(this.width,0,0,this.width,0,0);c.clearRect(0,0,1,1);
  const sky=c.createLinearGradient(0,0,1,1);sky.addColorStop(0,'#172332');sky.addColorStop(.5,'#25384b');sky.addColorStop(.5,'#d0c3b2');sky.addColorStop(1,'#e8e0d4');
  c.fillStyle=sky;c.fillRect(0,0,1,1);const drawn=this.actor(actor,.5,.92,.78,pose,{shadow:true});
  if(instrument)this.heldProp('05-lute',drawn,{boundsScale:.78/.32});
  this.onStatus(this.status);return true;
 }
 dispose(){this.disposed=true;this.epoch++;this.cache.clear();this.tintCache.clear();this.tintProof.clear();this.colorResults.clear();this.colorErrors.clear();this.failedTints.clear();this.pending.clear();this.scene=null;this.wanted.clear();this.ctx.clearRect(0,0,this.width,this.width)}
}
