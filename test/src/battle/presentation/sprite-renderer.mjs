// Pure presentation backend. Consecutive sprites sharing a texture page are drawn
// in one instanced batch, preserving input order and source-over alpha. No rule logic.
const f=(x,d=0)=>Number.isFinite(x)?x:d;
const dim=im=>[im.naturalWidth??im.videoWidth??im.width,im.naturalHeight??im.videoHeight??im.height];
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 rect;
layout(location=2) in vec4 uvRect;
layout(location=3) in vec4 orient;
layout(location=4) in vec4 tint;
uniform vec2 viewport;
out vec2 uv;
out vec4 rgba;
void main(){
 vec2 p=(corner-orient.zw)*rect.zw;
 vec2 q=vec2(p.x*orient.x-p.y*orient.y,p.x*orient.y+p.y*orient.x)+rect.xy;
 gl_Position=vec4(q.x/viewport.x*2.-1.,1.-q.y/viewport.y*2.,0.,1.);
 uv=mix(uvRect.xy,uvRect.zw,corner);rgba=tint;
}`;
const FS=`#version 300 es
precision mediump float;
uniform sampler2D tex;
in vec2 uv;
in vec4 rgba;
out vec4 frag;
void main(){vec4 s=texture(tex,uv);frag=vec4(s.rgb*rgba.rgb*rgba.a,s.a*rgba.a);}`;
function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const m=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(m)}return s;}
function program(gl){const v=shader(gl,gl.VERTEX_SHADER,VS),f=shader(gl,gl.FRAGMENT_SHADER,FS),p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function canvasFactory(){if(typeof document!=='undefined')return document.createElement('canvas');if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(1,1);return null;}
function valid(c){return c&&c.image&&Number.isFinite(c.x)&&Number.isFinite(c.y)&&Number.isFinite(c.width)&&Number.isFinite(c.height)&&c.width!==0&&c.height!==0;}
function normalize(image,o){const [w,h]=dim(image);return {image,x:f(o.x),y:f(o.y),width:f(o.width,w),height:f(o.height,h),rotation:f(o.rotation),originX:f(o.originX),originY:f(o.originY),alpha:Math.max(0,Math.min(1,f(o.alpha,1))),tint:o.tint??[1,1,1],sx:f(o.sx),sy:f(o.sy),sw:f(o.sw,w),sh:f(o.sh,h),blend:o.blend==='add'?'add':'normal',atlasPage:o.atlasPage===true};}
function paint2d(ctx,c){
 // Axis-aligned source-over draws are the common impact/area/indicator case.
 // Preserve the caller transform and alpha without a per-sprite state stack.
 if(c.rotation===0&&c.width>0&&c.height>0&&c.blend==='normal'){
  const alpha=ctx.globalAlpha;ctx.globalAlpha=alpha*c.alpha;
  ctx.drawImage(c.image,c.sx,c.sy,c.sw,c.sh,c.x-c.originX*c.width,c.y-c.originY*c.height,c.width,c.height);ctx.globalAlpha=alpha;return;
 }
 ctx.save();ctx.translate(c.x,c.y);if(c.rotation)ctx.rotate(c.rotation);ctx.globalAlpha*=c.alpha;if(c.blend==='add')ctx.globalCompositeOperation='lighter';const dx=-c.originX*c.width,dy=-c.originY*c.height;if(c.width<0||c.height<0){ctx.scale(Math.sign(c.width),Math.sign(c.height));ctx.drawImage(c.image,c.sx,c.sy,c.sw,c.sh,-c.originX*Math.abs(c.width),-c.originY*Math.abs(c.height),Math.abs(c.width),Math.abs(c.height));}else ctx.drawImage(c.image,c.sx,c.sy,c.sw,c.sh,dx,dy,c.width,c.height);ctx.restore();}
export class SpriteBatch{
 constructor({preferWebGL=true,pageSize=1024,maxPages=16,maxTextureBytes=64*1024*1024,adaptiveThreshold=0,canvas=canvasFactory()}={}){
  this.canvas=canvas;this.commands=[];this.pageSize=pageSize;this.maxPages=Math.max(1,maxPages);this.maxTextureBytes=Math.max(128*128*4,maxTextureBytes);this.adaptiveThreshold=Math.max(0,adaptiveThreshold);this.pages=[];this.entries=new WeakMap();this.pixels=0;this.frame=0;this.backend='canvas2d';this.stats={backend:this.backend,sprites:0,drawCalls:0,atlasPages:0,textureBytes:0,uploads:0,fallbacks:0,adaptiveCanvas:false,capacityPreflightCanvas:false,capacityReason:null};
  if(preferWebGL&&canvas)try{const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(gl){this.gl=gl;this.init();canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault();this.glLost=true;this.backend='canvas2d';});canvas.addEventListener?.('webglcontextrestored',()=>{this.glLost=false;this.pages=[];this.entries=new WeakMap();try{this.init();}catch{this.backend='canvas2d';}});}}catch(e){this.error=e;this.backend='canvas2d';}
 }
 init(){const g=this.gl;this.prog=program(g);this.viewport=g.getUniformLocation(this.prog,'viewport');this.vao=g.createVertexArray();g.bindVertexArray(this.vao);this.quad=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.instances=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.instances);for(let i=1;i<=4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,64,(i-1)*16);g.vertexAttribDivisor(i,1);}g.bindVertexArray(null);this.maxSize=g.getParameter(g.MAX_TEXTURE_SIZE);this.pageSize=Math.min(this.maxSize,Math.max(128,this.pageSize));g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);this.backend='webgl2';}
 begin(width,height){this.commands.length=0;this.width=Math.max(1,Math.ceil(width));this.height=Math.max(1,Math.ceil(height));this.frame++;if(this.backend==='webgl2'&&!this.glLost)this.error=null;Object.assign(this.stats,{backend:this.backend,sprites:0,drawCalls:0,uploads:0,fallbacks:0,adaptiveCanvas:false,capacityPreflightCanvas:false,capacityReason:null});return this;}
 draw(image,o={}){if(!image)return this;if((o.blend&&o.blend!=='normal')||(o.tint&&o.tint.some(v=>v!==1)))throw Error('sprite prototype supports normal source-over only');const c=normalize(image,o);if(valid(c)&&c.alpha>0&&c.sw>0&&c.sh>0)this.commands.push(c);return this;}
 // Atlas pages are bounded. If no page fits, a standalone texture is retained
 // for that frame, then reclaimable as an inactive page. A page referenced by
 // this frame cannot be evicted until all its batches have been composited.
 page(w,h){const g=this.gl;const square=Math.max(this.pageSize,w,h);if(square>this.maxSize)throw Error('sprite exceeds max texture size');const width=Math.min(this.maxSize,square),height=width;let p={width,height,x:0,y:0,row:0,last:this.frame,texture:g.createTexture(),images:new Set()};g.bindTexture(g.TEXTURE_2D,p.texture);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,width,height,0,g.RGBA,g.UNSIGNED_BYTE,null);for(let key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,key,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);this.pages.push(p);return p;}
 placement(p,w,h){let x=p.x,y=p.y,row=p.row;if(x+w>p.width){x=0;y+=row;row=0;}if(x+w>p.width||y+h>p.height)return null;p.x=x+w;p.y=y;p.row=Math.max(row,h);return {x,y};}
 _dropPage(p){if(this.gl&&!this.glLost)this.gl.deleteTexture(p.texture);for(const im of p.images)this.entries.delete(im);const i=this.pages.indexOf(p);if(i>=0)this.pages.splice(i,1);}
 _makeRoom(needed){while(this.pages.length>=this.maxPages||needed+this.pages.reduce((n,p)=>n+p.width*p.height*4,0)>this.maxTextureBytes){const old=this.pages.filter(p=>p.last!==this.frame).sort((a,b)=>a.last-b.last)[0];if(!old)throw Error('sprite atlas frame capacity');this._dropPage(old);}}
 releaseImage(image){const e=this.entries.get(image);if(e){const p=e.page;if(p.external)this._dropPage(p);else{this.entries.delete(image);p.images.delete(image);if(!p.images.size)this._dropPage(p);}}this.stats.atlasPages=this.pages.length;this.stats.textureBytes=this.pages.reduce((n,p)=>n+p.width*p.height*4,0);}
 entry(im,atlasPage=false){let e=this.entries.get(im);if(e){e.page.last=this.frame;return e;}const [w,h]=dim(im),pad=2;if(!(w>0&&h>0&&w<=this.maxSize&&h<=this.maxSize))throw Error('invalid/oversized texture');
 // Derived pages already have a transparent 4px gutter. Upload the actual trimmed
 // page once, without allocating another larger runtime-atlas or copying pixels.
 if(atlasPage){this._makeRoom(w*h*4);const g=this.gl,p={width:w,height:h,last:this.frame,texture:g.createTexture(),images:new Set([im]),external:true};g.bindTexture(g.TEXTURE_2D,p.texture);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,im);for(const key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,key,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);this.pages.push(p);e={page:p,x:0,y:0,w,h};this.entries.set(im,e);this.stats.uploads++;return e;}
 if(w+pad*2>this.maxSize||h+pad*2>this.maxSize)throw Error('invalid/oversized texture');
 let p,pos;for(let candidate of this.pages){if(candidate.external)continue;if((pos=this.placement(candidate,w+pad*2,h+pad*2))){p=candidate;break;}}
 if(!p){const edge=Math.max(this.pageSize,w+pad*2,h+pad*2),needed=edge*edge*4;this._makeRoom(needed);p=this.page(w+pad*2,h+pad*2);pos=this.placement(p,w+pad*2,h+pad*2);}p.last=this.frame;const x=pos.x+pad,y=pos.y+pad;const g=this.gl;g.bindTexture(g.TEXTURE_2D,p.texture);g.texSubImage2D(g.TEXTURE_2D,0,x,y,g.RGBA,g.UNSIGNED_BYTE,im);e={page:p,x,y,w,h};p.images.add(im);this.entries.set(im,e);this.stats.uploads++;return e;}
 evict(){let inactive=this.pages.filter(p=>p.last!==this.frame).sort((a,b)=>a.last-b.last);while(this.pages.length>this.maxPages&&inactive.length){const p=inactive.shift();this.gl.deleteTexture(p.texture);for(const im of p.images)this.entries.delete(im);this.pages.splice(this.pages.indexOf(p),1);}}
 // Probe: exact metadata-only shelf packing/capacity pass, before any GPU
 // texture allocation or upload. Do not mutate cache or page last-use stamps.
 _capacityPlan(cmds){
  // All-Resident frames cannot reach _makeRoom and need no shelf clone.
  if(cmds.every(c=>this.entries.has(c.image)))return null;
  let pages=this.pages.map(p=>({width:p.width,height:p.height,x:p.x,y:p.y,row:p.row,last:p.last,external:p.external,live:true,source:p}));
  const existing=new Map(pages.map(p=>[p.source,p])),seen=new Set();
  const room=needed=>{
   while(pages.length>=this.maxPages||needed+pages.reduce((n,p)=>n+p.width*p.height*4,0)>this.maxTextureBytes){
    const old=pages.filter(p=>p.last!==this.frame).sort((a,b)=>a.last-b.last)[0];
    if(!old)return false;
    old.live=false;pages.splice(pages.indexOf(old),1);
   }
   return true;
  };
  for(const c of cmds){
   const im=c.image;if(seen.has(im))continue;seen.add(im);
   const old=existing.get(this.entries.get(im)?.page);
   if(old?.live){old.last=this.frame;continue;}
   const [w,h]=dim(im),pad=2;
   if(!(w>0&&h>0&&w<=this.maxSize&&h<=this.maxSize))return 'oversized or invalid texture';
   if(c.atlasPage){if(!room(w*h*4))return 'sprite atlas frame capacity';pages.push({width:w,height:h,last:this.frame,external:true});continue;}
   if(w+pad*2>this.maxSize||h+pad*2>this.maxSize)return 'oversized or invalid texture';
   let p=pages.find(candidate=>!candidate.external&&this.placement(candidate,w+pad*2,h+pad*2));
   if(!p){
    const edge=Math.max(this.pageSize,w+pad*2,h+pad*2);
    if(!room(edge*edge*4))return 'sprite atlas frame capacity';
    p={width:edge,height:edge,x:0,y:0,row:0,last:this.frame,external:false};pages.push(p);
    this.placement(p,w+pad*2,h+pad*2);
   }
   p.last=this.frame;
  }
  return null;
 }
 flush(ctx){const cmds=this.commands.splice(0);this.stats.sprites+=cmds.length;if(!cmds.length)return this.stats;
  const smallBatch=this.backend==='webgl2'&&!this.glLost&&this.adaptiveThreshold>0&&cmds.length<=this.adaptiveThreshold;
  let capacityReason=null;
  if(this.backend==='webgl2'&&!this.glLost&&!smallBatch)try{capacityReason=this._capacityPlan(cmds);}catch{/* Unexpected metadata error: retain the established GL attempt/fallback. */}
  this.stats.capacityPreflightCanvas=!!capacityReason;
  if(smallBatch||capacityReason){this.stats.backend='canvas2d';this.stats.adaptiveCanvas=true;if(capacityReason)this.stats.capacityReason=capacityReason;}
  if(this.backend==='webgl2'&&!this.glLost&&!smallBatch&&!capacityReason)try{this.drawGL(ctx,cmds);this.evict();this.stats.atlasPages=this.pages.length;this.stats.textureBytes=this.pages.reduce((s,p)=>s+p.width*p.height*4,0);this.stats.backend=this.backend;return this.stats;}catch(e){this.error=e;this.stats.fallbacks++;this.stats.backend='canvas2d';}
  for(const c of cmds)paint2d(ctx,c);this.stats.drawCalls+=cmds.length;this.stats.atlasPages=this.pages.length;this.stats.textureBytes=this.pages.reduce((s,p)=>s+p.width*p.height*4,0);return this.stats;
 }
 drawGL(ctx,cmds){const g=this.gl;const ca=this.canvas;if(ca.width!==this.width)ca.width=this.width;if(ca.height!==this.height)ca.height=this.height;
  const groups=[];let group=null;for(const c of cmds){const e=this.entry(c.image,c.atlasPage);if(!group||group.page!==e.page||group.blend!==c.blend){group={page:e.page,blend:c.blend,data:[],count:0};groups.push(group);}
    let p=e.page;const pad=c.atlasPage?0:.5;const left=(e.x+c.sx+pad)/p.width,right=(e.x+c.sx+c.sw-pad)/p.width,top=(e.y+c.sy+pad)/p.height,bottom=(e.y+c.sy+c.sh-pad)/p.height;
    group.data.push(c.x,c.y,c.width,c.height,left,top,right,bottom,Math.cos(c.rotation),Math.sin(c.rotation),c.originX,c.originY,f(c.tint[0],1),f(c.tint[1],1),f(c.tint[2],1),c.alpha);group.count++;
  }
  g.viewport(0,0,ca.width,ca.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(this.prog);g.uniform2f(this.viewport,ca.width,ca.height);g.bindVertexArray(this.vao);g.enable(g.BLEND);g.activeTexture(g.TEXTURE0);g.bindBuffer(g.ARRAY_BUFFER,this.instances);
  for(const q of groups){g.blendFunc(g.ONE,q.blend==='add'?g.ONE:g.ONE_MINUS_SRC_ALPHA);g.bindTexture(g.TEXTURE_2D,q.page.texture);g.bufferData(g.ARRAY_BUFFER,new Float32Array(q.data),g.STREAM_DRAW);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,q.count);this.stats.drawCalls++;}
  g.bindVertexArray(null);ctx.drawImage(ca,0,0,this.width,this.height); // Existing HUD/actor order remains in host Canvas.
 }
 clearAssets(){if(this.gl&&!this.glLost){for(const p of this.pages)this.gl.deleteTexture(p.texture);}this.pages=[];this.entries=new WeakMap();this.stats.atlasPages=0;this.stats.textureBytes=0;}
 destroy(){this.clearAssets();if(this.gl&&!this.glLost){const g=this.gl;g.deleteBuffer(this.quad);g.deleteBuffer(this.instances);g.deleteVertexArray(this.vao);g.deleteProgram(this.prog);}this.commands.length=0;this.backend='canvas2d';this.gl=null;if(this.canvas){this.canvas.width=1;this.canvas.height=1;}this.canvas=null;}
 getStats(){return {...this.stats,error:this.error?.message??null};}
}
