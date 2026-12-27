import {PROPS,EFFECTS,findBackground,presentationFrame,colorHex} from './presentation.mjs';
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
export class ContestScene{
 constructor({canvas,index,assetURL,effectIndex={},reducedMotion=false,onStatus=()=>{}}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.index=index;this.assetURL=assetURL;this.effects=new Map((effectIndex.assets??[]).map(a=>[a.id,a]));
  this.reducedMotion=reducedMotion;this.onStatus=onStatus;this.cache=new Map();this.tintCache=new Map();this.pending=new Map();this.wanted=new Set();this.errors=new Set();this.disposed=false;this.epoch=0;this.scene=null;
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
  const c=this.ctx;const neck=point(body.anchor?.neck,[.5,.04]),foot=point(body.anchor?.foot,[.5,.98]);
  const hn=point(head.anchor?.neck,[.5,.94]);
  const headImg=this.image(head),bodyImg=this.image(body);
  const headHeight=h*scale/3.25;
  const headDraw=headHeight/(finite(head.headHeightBasis)?Math.max(.5,head.headHeightBasis):1);
  // Exact foot-to-neck length relative to the head crown-to-neck unit.
  const bodyDraw=headHeight*2.25*(finite(body.heightScale)?body.heightScale:1)/Math.max(.25,foot[1]-neck[1]);
  const bw=bodyDraw*(bodyImg.naturalWidth/bodyImg.naturalHeight);
  const neckX=x+(flip?-1:1)*(neck[0]-foot[0])*bw,neckY=y+dy-(foot[1]-neck[1])*bodyDraw+headDraw*.08;
  if(shadow)this.shadow(x,y+.003,.080*scale,.013*scale);
  if(a.back){
   const back=this.image(a.back),backPoint=point(a.back.anchor?.neck,[.5,.30]);
   if(isDrawable(back)){
    // Use one head-size scale across the matching hair and front-head sheet.
    const scale=finite(a.back.scaleHeightToHead)?a.back.scaleHeightToHead:1.8;
    const backH=headDraw*scale;
    this.draw({...a.back,anchor:{neck:[.53,(hn[1]-.04)/scale]}},neckX,neckY,backH,{anchor:'neck',flip,color:a.headColor,opacity});
   }
  }
  this.draw(body,x,y+dy,bodyDraw,{anchor:'foot',flip,color:a.color,skinGain:a.skinGain,opacity});
  this.draw(head,neckX,neckY,headDraw,{anchor:'neck',flip,color:a.headColor,skinGain:a.skinGain,opacity});
  const hand=point(body.anchor?.hand,[foot[0]+.20,foot[1]-.5]);
  const handX=x+(flip?-1:1)*(hand[0]-foot[0])*bw,handY=y+dy+(hand[1]-foot[1])*bodyDraw;
  if(a.accessory){
   const target=a.accessory.target??'forehead',side=flip?-1:1;
   const placement=a.accessory.placements?.[head.id]??a.accessory.positions?.[head.id],image=this.image(a.accessory);
   if(placement&&isDrawable(image)&&finite(a.accessory.scale)&&a.accessory.scaleBasis==='head-width'){
    const pos=point(placement,[.5,.5]),headWidth=headDraw*headImg.naturalWidth/headImg.naturalHeight,dx=side*(pos[0]-hn[0])*headWidth,dy=(pos[1]-hn[1])*headDraw;
    const ah=headWidth*a.accessory.scale*image.naturalHeight/image.naturalWidth;
    this.draw({...a.accessory,anchor:{center:point(a.accessory.anchor?.attach,[.5,.5])}},neckX+dx,neckY+dy,ah,{anchor:'center',flip,opacity});
   }else{
    // Manual, explicitly unapproved module preview can still inspect generic positioning.
    const position={forehead:[neckX,neckY-headDraw*.67,.32],crown:[neckX,neckY-headDraw*.88,.43],ears:[neckX+side*headDraw*.34,neckY-headDraw*.38,.23],'side-hair':[neckX+side*headDraw*.35,neckY-headDraw*.65,.25],hair:[neckX+side*headDraw*.26,neckY-headDraw*.76,.36],shoulder:[neckX+side*headDraw*.31,neckY+headDraw*.34,.27],waist:[neckX+side*headDraw*.24,neckY+headDraw*1.16,.35],wrist:[handX,handY,.18],chest:[neckX,neckY+headDraw*.54,.23],neck:[neckX,neckY+headDraw*.17,.40]}[target]??[neckX,neckY-headDraw*.7,.32];
    this.draw({...a.accessory,anchor:{center:point(a.accessory.anchor?.attach,[.5,.5])}},position[0],position[1],headDraw*position[2],{anchor:'center',flip,opacity});
   }
  }
  return {neckX,neckY,bodyDraw,headDraw,w:bw,handX,handY};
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
   this.prop('07-board',.5,.702,.106);
   const dx=act?.025*Math.sin(u*Math.PI):0;
   this.prop('07-piece-a',.467+dx,.668-(act?.014*Math.sin(u*Math.PI):0),.030);
   this.prop('07-piece-b',.533,.655,.029);return;
  }
  for(const [i,x,y,flip,actor] of sides){
   const s=flip?-1:1;
   const hx=actor?.handX??x+s*.065,hy=actor?.handY??y-.13;
   const tableTop=y-.062;
   // Props are purely theatrical: no material output or performance score is shown.
   if(id==='01'){this.prop('01-lectern',x+s*.03,y+.008,.16);if(act)this.prop('01-scroll',x+s*.06,y-.14,.055,{rotation:Math.sin(u*TAU)*.03});}
   if(id==='02'){
    this.prop('02-target',x+s*.15,y-.17,.115);this.prop('02-bow',hx,hy,.12,{flip,anchor:'hand'});
    if(act)this.prop('02-arrow-glow',x+s*(.08+.065*u),y-.19,.036,{anchor:'center',flip});
   }
   if(id==='03'){this.prop('shared-workbench',x,y+.055,.125);this.prop('03-pot',x-s*.055,tableTop,.074);this.prop('03-tool',hx,hy,.055,{anchor:'hand',rotation:act?Math.sin(u*TAU*2)*.16:0});this.prop(u>.55?'03-dish':'03-ingredients',x+s*.055,tableTop,.061);if(act)this.frameFx('fx-36-B-shortflame',x-s*.055,tableTop-.063,.06,u);}
   if(id==='04'){this.prop('shared-workbench',x,y+.055,.125);this.prop('04-crate',x-s*.06,tableTop,.073);this.prop('04-scale',x+s*.055,tableTop,.09);if(act)this.prop('04-coins',x+s*.04,tableTop-.06-.015*Math.sin(u*Math.PI),.045);}
   if(id==='05'){this.prop(i===0?'05-lute':'05-drum',hx,hy,.12,{flip,anchor:'hand',rotation:act?Math.sin(u*TAU*3)*.07:0});}
   if(id==='06'){this.prop('shared-workbench',x,y+.055,.125);this.prop(u>.62?'06-machine':'06-housing',x+s*.03,tableTop,.108);if(u<=.62){this.prop('06-gear',x-s*.06,tableTop,.056,{rotation:act?u*TAU:0});this.prop('06-core',x+s*.02,tableTop-.04,.045);}if(act&&u>.45)this.frameFx('fx-global-cast-glint',x+s*.04,tableTop-.083,.072,u);}
   if(id==='08'){this.prop('shared-workbench',x,y+.055,.125);this.prop('08-dummy',x,tableTop,.09);this.prop('08-kit',x-s*.065,tableTop,.065);this.prop('08-crystal',x+s*.055,tableTop,.055);if(act)this.frameFx('fx-13-D-soul',x,tableTop-.075,.12,u);}
   if(id==='09'){const px=x+s*.055;this.prop('shared-pedestal',px,y+.05,.13);this.prop('09-planter',px,tableTop,.066);this.prop(u>.55?'09-plant':'09-sprout',px,tableTop-.04,u>.55?.092:.055);this.prop('09-stone',px+s*.038,tableTop,.040);if(act)this.frameFx('fx-10-A-contact',px,tableTop-.09,.075,u);}
   if(id==='10'&&act){this.frameFx('fx-global-cast-glint',hx+s*.042,hy-.018,.082,u,flip);this.frameFx('fx-22-B-cross-seal',x+s*(.12+.09*u),y-.16,.135,u,flip);}
   if(id==='11'){this.prop('shared-pedestal',x,y+.05,.13);this.prop(u>.65?'11-statue':u>.30?'11-half':'11-raw',x,tableTop,.13);if(act)this.frameFx('fx-01-B-contact',x+s*.02,tableTop-.08,.075,u);}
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
      const h=(near?.182:.153)*3.25/2.25,hh=h/3.25*2.25*(finite(ride.heightScale)?ride.heightScale:1)/Math.max(.25,foot[1]-neck[1]);
      const bw=hh*(bodyImg.naturalWidth/bodyImg.naturalHeight);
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
