import {PROPS,EFFECTS,findBackground,presentationFrame,colorHex,isAccessoryCompatible} from './presentation.mjs';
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
export function recolorPixelsRGBA(rgba,mask,hex){
 const target=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),weights=[.2126,.7152,.0722];
 const lum=x=>x[0]*weights[0]+x[1]*weights[1]+x[2]*weights[2],tl=lum(target),v=target.map(x=>x-tl);
 for(let i=0;i<rgba.length;i+=4){
  const z=mask[i/4]/255;if(!z||!rgba[i+3])continue;
  const x=[rgba[i]/255,rgba[i+1]/255,rgba[i+2]/255],y=lum(x);
  let mag=.8*clamp(y/.24,.35,1);
  for(const c of v){if(c>0)mag=Math.min(mag,(1-y)/c);else if(c<0)mag=Math.min(mag,y/-c);}
  for(let j=0;j<3;j++)rgba[i+j]=Math.round(clamp(x[j]*(1-z)+(y+v[j]*mag)*z,0,1)*255);
 }
 return rgba;
}
// Reviewed paired skin transform: only a common white-listed gain is supplied,
// using the matching grayscale skin mask. Preserve alpha and all unmasked RGB.
export function skinPixelsRGBA(rgba,mask,gain){
 for(let i=0;i<rgba.length;i+=4){
  const z=mask[i/4]/255;if(!z||!rgba[i+3])continue;const m=1-z*(1-gain);
  rgba[i]=Math.round(rgba[i]*m);rgba[i+1]=Math.round(rgba[i+1]*m);rgba[i+2]=Math.round(rgba[i+2]*m);
 }
 return rgba;
}
export function safeHeadDisplayScale(value){
 return finite(value)&&value>=.60&&value<=1.10?value:1;
}
/**
 * Keep the original foot anchor, garment scale and ride-seat geometry exactly
 * fixed. Shrink only the head, matching hair, and approved head accessory.
 * This avoids the old coupling where reducing the head unit also reduced the
 * whole body and preserved the old 3.25 ratio.
 */
export function actorGeometry({body,head,x=0,y=0,height,scale=1,headDisplayScale=1,flip=false,dy=0}){
 if(!body||!head||!finite(height)||height<=0)return null;
 const neck=point(body.anchor?.neck,[.5,.04]),foot=point(body.anchor?.foot,[.5,.98]),hn=point(head.anchor?.neck,[.5,.94]);
 const baseHead=height*scale/3.25;
 const headDraw=baseHead*safeHeadDisplayScale(headDisplayScale)/(finite(head.headHeightBasis)?Math.max(.5,head.headHeightBasis):1);
 const bodyDraw=baseHead*2.25*(finite(body.heightScale)?body.heightScale:1)/Math.max(.25,foot[1]-neck[1]);
 const bw=bodyDraw*body.width/body.height,headWidth=headDraw*head.width/head.height,side=flip?-1:1;
 const world=p=>[x+side*(p[0]-foot[0])*bw,y+dy+(p[1]-foot[1])*bodyDraw];
 const [neckX,bodyNeckY]=world(neck);
 const headNeckWidth=head.anchor?.neckWidth,bodyNeckWidth=body.anchor?.neckWidth;
  const neckRatio=finite(headNeckWidth)&&finite(bodyNeckWidth)&&bodyNeckWidth>0?headWidth*headNeckWidth/(bw*bodyNeckWidth):null;
  const neckOverlap=safeHeadDisplayScale(headDisplayScale)<1&&finite(neckRatio)&&neckRatio<.9?.13:.08;
  const neckY=bodyNeckY+headDraw*neckOverlap;
 const hand=body.anchor?.hand;
 const hp=Array.isArray(hand)&&hand.length===2&&hand.every(finite)?world(hand):null;
 return {neck,foot,hn,x,y:y+dy,neckX,neckY,bodyNeckY,bodyDraw,headDraw,bw,headWidth,neckRatio,neckOverlap,world,handX:hp?.[0]??null,handY:hp?.[1]??null,bodyId:body.id,pose:body.pose,flip,headDisplayScale:safeHeadDisplayScale(headDisplayScale)};
}
export class ContestScene{
 constructor({canvas,index,assetURL,effectIndex={},reducedMotion=false,onStatus=()=>{},headDisplayScale}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.index=index;this.assetURL=assetURL;this.effects=new Map((effectIndex.assets??[]).map(a=>[a.id,a]));
  this.reducedMotion=reducedMotion;this.headDisplayScale=safeHeadDisplayScale(headDisplayScale??index.composition?.headDisplayScale);this.onStatus=onStatus;this.cache=new Map();this.tintCache=new Map();this.pending=new Map();this.wanted=new Set();this.errors=new Set();this.disposed=false;this.epoch=0;this.scene=null;
  this.width=900;canvas.width=900;canvas.height=900;
 }
 get status(){return {cache:this.cache.size,pending:this.pending.size,failures:[...this.errors],requested:this.wanted.size,missing:[...(this.scene?.missing??[])]};}
 async load(path){
  if(!path||this.disposed)return null;if(this.cache.has(path)){const im=this.cache.get(path);this.cache.delete(path);this.cache.set(path,im);return im}
  if(this.pending.has(path))return this.pending.get(path);
  const im=new Image();im.decoding='async';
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
  while(this.tintCache.size>20)this.tintCache.delete(this.tintCache.keys().next().value);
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
   for(const a of [...Object.values(actor.poses),actor.head,actor.back]){if(a?.maskPath)files.push({path:a.maskPath});if(a?.skinMaskPath)files.push({path:a.skinMaskPath});}
  }
  this.wanted=new Set(files.filter(Boolean).map(x=>x.path));this.errors=new Set();
  this.scene={event,actors,background,props,fx,beasts,missing,progress:0,winner:null};
  this.onStatus(this.status);this.render(0);
  await Promise.all([...this.wanted].map(p=>this.load(p)));
  if(epoch!==this.epoch||this.disposed)return false;
  this.onStatus(this.status);this.render(0);return true;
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
  const key=asset.path+'|'+(tint?hex:'')+'|'+(skin?skinGain:1);if(this.tintCache.has(key))return this.tintCache.get(key);
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  try{
   const data=ctx.getImageData(0,0,c.width,c.height);
   const readMask=path=>{
    const mask=this.cache.get(path);if(!isDrawable(mask)||mask.naturalWidth!==img.naturalWidth||mask.naturalHeight!==img.naturalHeight)return null;
    const mc=document.createElement('canvas');mc.width=c.width;mc.height=c.height;
    const m=mc.getContext('2d',{willReadFrequently:true});m.drawImage(mask,0,0);
    const pixels=m.getImageData(0,0,mc.width,mc.height),weights=new Uint8Array(c.width*c.height);let alphaOnly=false;
    for(let i=3;i<pixels.data.length;i+=4)if(pixels.data[i]!==255){alphaOnly=true;break;}
    for(let i=0;i<weights.length;i++){const j=i*4;weights[i]=alphaOnly?pixels.data[j+3]:pixels.data[j];}return weights;
   };
   if(tint){const weights=readMask(asset.maskPath);if(weights)recolorPixelsRGBA(data.data,weights,hex)}
   if(skin){const weights=readMask(asset.skinMaskPath);if(weights)skinPixelsRGBA(data.data,weights,skinGain)}
   ctx.putImageData(data,0,0);
  }catch{return img} // A cross-origin browser mask restriction never corrupts original assets.
  this.tintCache.set(key,c);this.evict();return c;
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
  const geometry=actorGeometry({body:{...body,width:bodyImg.naturalWidth,height:bodyImg.naturalHeight},head:{...head,width:headImg.naturalWidth,height:headImg.naturalHeight},x,y,height:h,scale,headDisplayScale:this.headDisplayScale,flip,dy});
  if(!geometry)return;
  const {neckX,neckY,bodyDraw,headDraw,bw,hn,handX,handY}=geometry;
  const approvedAccessory=isAccessoryCompatible(a.accessory,head,Object.values(a.poses),a.contestId??this.scene?.event?.artId??body.contest);
  const color=approvedAccessory?null:a.color,headColor=approvedAccessory?null:a.headColor,skinGain=approvedAccessory?1:a.skinGain;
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
  this.draw(body,x,y+dy,bodyDraw,{anchor:'foot',flip,color,skinGain,opacity});
  this.draw(head,neckX,neckY,headDraw,{anchor:'neck',flip,color:headColor,skinGain,opacity});
  if(approvedAccessory){
   const placement=a.accessory.placements?.[head.id]??a.accessory.positions?.[head.id],img=this.image(a.accessory);
   if(isDrawable(img)){
    const side=flip?-1:1,pos=point(placement,[.5,.5]),headWidth=geometry.headWidth;
    const dx=side*(pos[0]-hn[0])*headWidth,dy=(pos[1]-hn[1])*headDraw;
    const ah=headWidth*a.accessory.scale*img.naturalHeight/img.naturalWidth;
    this.draw({...a.accessory,anchor:{center:point(a.accessory.anchor?.attach,[.5,.5])}},neckX+dx,neckY+dy,ah,{anchor:'center',flip,opacity});
   }
  }
  return {...geometry,w:bw,handX,handY};
 }
 /** A hand-held prop is displayed only for this exact visually accepted body pose. */
 heldProp(id,actor,{rotation=0}={}){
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
   if(h<(grip.minHeight??.10)||h>(grip.maxHeight??.22))return null;
  }
  if(!finite(h)||h<=0||!finite(angle))return null;
  return this.draw(asset,x,y,h,{anchor:'hand',flip:actor.flip,rotation:angle});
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
    // Lute may use a precisely reviewed hand pair; the round drum sits
    // on its own low stand in every pose, preventing face occlusion.
    const instrument=i===0?'05-lute':'05-drum';
    if(i!==0||!this.heldProp(instrument,actor)){const px=x+s*.075;this.prop('shared-pedestal',px,y+.04,.12);this.prop(instrument,px,y-.065,.092,{flip});}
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
 race(event,frame,winner=null){
  const a=this.scene.actors,beasts=this.scene.beasts,c=this.ctx;
  const groups=new Map();
  for(const b of beasts){
   let id=b.species??b.id?.replace(/[-_]f?\d+$/,'');
   if(!groups.has(id))groups.set(id,[]);groups.get(id).push(b);
  }
  const options=[...groups.values()];
  for(let i=0;i<Math.min(2,a.length);i++){
   const list=(options[i]??options[0]??[]).slice().sort((a,b)=>(a.frame??parseInt(a.id.split('-').at(-1)))-(b.frame??parseInt(b.id.split('-').at(-1))));
   const frameNo=this.reducedMotion?0:Math.floor(frame.progress*20)%list.length;
   const beast=list[frameNo]??null;
   const near=i===0,y=near?.80:.52;
   // Stagger lanes during motion to keep the near rider’s head out of the far beast’s silhouette.
   const x=winner==null?.23+frame.progress*.45+(near?-.075:.055):winner===i?.77:.65;
   this.shadow(x,y,near?.095:.080,near?.013:.011);
   const b=this.draw(beast,x,y,near?.20:.17);
   if(b){
    const mount=point(beast.anchor?.mount??beast.anchor?.seat,[.5,.49]);
    const mx=x+(mount[0]-b.anchor[0])*b.w,my=y+(mount[1]-b.anchor[1])*b.h;
    // Dedicated ride pose only; if not approved by the index, show rider at
    // start and finish rather than pretending a standing sprite is seated.
    const pose=frame.pose==='finish'?'finish':'action';const ride=a[i]?.poses?.[pose];
    if(ride&&ride.rideCompatible===true&&ride.anchor?.mount&&ride.pose!=='neutral'&&ride.pose!=='N'){
     const bodyImg=this.image(ride),mountA=point(ride.anchor?.mount,[.5,.50]),foot=point(ride.anchor?.foot,[.5,.98]);
     const neck=point(ride.anchor?.neck,[.5,.04]);
     if(bodyImg){
      const h=(near?.182:.153)*3.25/2.25;
      const geo=actorGeometry({body:{...ride,width:bodyImg.naturalWidth,height:bodyImg.naturalHeight},head:a[i].head,height:h,headDisplayScale:this.headDisplayScale});
      const hh=geo.bodyDraw,bw=geo.bw;
      const fx=mx+(foot[0]-mountA[0])*bw,fy=my+(foot[1]-mountA[1])*hh;
      this.actor(a[i],fx,fy,h,pose,{shadow:false,dy:0});
     }
    }else if(frame.progress<.12||frame.progress>.90)this.actor(a[i],x-.14,y,.25,'neutral',{shadow:true});
   }else this.actor(a[i],x,y,.28,'neutral');
  }
  this.prop('12-flag',.87,.87,.18);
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
  const files=[body,actor?.head,actor?.back,actor?.accessory,...[body,actor?.head,actor?.back].filter(a=>a?.maskPath).map(a=>({path:a.maskPath})),...[body,actor?.head].filter(a=>a?.skinMaskPath).map(a=>({path:a.skinMaskPath}))].filter(Boolean);
  this.wanted=new Set(files.map(a=>a.path));this.errors=new Set();
  const epoch=++this.epoch;
  await Promise.all([...this.wanted].map(x=>this.load(x)));
  if(this.disposed||epoch!==this.epoch)return false;
  const c=this.ctx;c.setTransform(this.width,0,0,this.width,0,0);c.clearRect(0,0,1,1);
  const sky=c.createLinearGradient(0,0,1,1);sky.addColorStop(0,'#172332');sky.addColorStop(.5,'#25384b');sky.addColorStop(.5,'#d0c3b2');sky.addColorStop(1,'#e8e0d4');
  c.fillStyle=sky;c.fillRect(0,0,1,1);this.actor(actor,.5,.92,.78,pose,{shadow:true});
  return true;
 }
 dispose(){this.disposed=true;this.epoch++;this.cache.clear();this.tintCache.clear();this.pending.clear();this.scene=null;this.wanted.clear();this.ctx.clearRect(0,0,this.width,this.width)}
}
