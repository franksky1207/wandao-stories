// Curved paper mesh, sampled from the original book art. No third-party runtime.
const ease=t=>t*t*(3-2*t);
export function geometry({p,w,h,left,hinge,y,full,steps=36,incoming=false}){
 const sgn=left?-1:1, phase=incoming?1-ease(p):ease(p), turn=(full?Math.PI:Math.PI/2)*phase;
 const forced=Math.min(turn,Math.PI-turn), bend=Math.min(forced*1.7,1.95*Math.sin(Math.PI*phase));
 const nodes=[];let x=0,z=0;
 for(let i=0;i<=steps;i++){
  const u=i/steps, theta=turn+bend*(u-.5), lens=1+z/Math.max(w*14,2200)-Math.sin(Math.PI*phase)*.028;
  // Cylindrical sheet: tangent rotates continuously from binding to free edge.
  // Vertices share their exact edge coordinates.
  const wave=Math.sin(Math.PI*phase)*Math.sin(Math.PI*u)*h*.012;
  nodes.push({u,x:hinge+sgn*x*lens,top:y+h/2-h*lens/2+wave,bot:y+h/2+h*lens/2-wave,z,shade:.73+.27*Math.abs(Math.cos(theta))+.10*Math.sin(theta),face:Math.cos(theta)>=0?0:1});
  const a=turn+bend*((i+.5)/steps-.5);x+=w/steps*Math.cos(a);z+=w/steps*Math.sin(a);
 }
 return nodes;
}
function snapshot({art,r,a,source,left,blank=false}){
 const canvas=document.createElement('canvas'),q=2;
 canvas.width=Math.round(r.width*q);canvas.height=Math.round(r.height*q);
 const c=canvas.getContext('2d');c.scale(q,q);
 c.drawImage(art,0,0,art.naturalWidth,art.naturalHeight,a.left-r.left,a.top-r.top,a.width,a.height);
 if(!blank&&source){
  const t=source.getBoundingClientRect(),cs=getComputedStyle(source);
  c.fillStyle=cs.color;c.font=cs.fontSize+' '+cs.fontFamily.replace(/,\s*sans-serif$/,', "Noto Sans CJK TC", sans-serif');c.textBaseline='middle';
  // Capture each actual laid-out text glyph via DOM Range; record old page only.
  for(const node of Array.from(source.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE)){
   let pos=0;for(const ch of node.textContent){const range=document.createRange();range.setStart(node,pos);pos+=ch.length;range.setEnd(node,pos);if(/\s/.test(ch))continue;
    const box=range.getBoundingClientRect();if(box.width&&box.height)c.fillText(ch,box.left-r.left,box.top-r.top+box.height/2);
   }
  }
  if(!source.firstChild||source.firstChild.nodeType!==Node.TEXT_NODE){
   for(const child of source.children){const box=child.getBoundingClientRect();c.fillText(child.textContent,box.left-r.left+3,box.top-r.top+box.height/2)}
  }
 }
 // Trim the stack and cover from the moving paper. A thin, rounded paper contour
 // with a small painted binding bow rather than a rigid rectangular slab.
 c.globalCompositeOperation='destination-in';c.fillStyle='#fff';c.beginPath();
 const W=r.width,H=r.height;
 c.moveTo(0,H*.025);c.quadraticCurveTo(W*.21,0,W*.42,H*.006);c.lineTo(W*.965,H*.006);c.quadraticCurveTo(W,H*.008,W,H*.042);c.lineTo(W,H*.957);c.quadraticCurveTo(W,H*.994,W*.965,H*.996);c.lineTo(W*.42,H*.994);c.quadraticCurveTo(W*.21,H,0,H*.974);c.closePath();c.fill();
 if(left){const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;const cc=copy.getContext('2d');cc.translate(copy.width,0);cc.scale(-1,1);cc.drawImage(canvas,0,0);return copy}
 return canvas;
}
function affine(c,img,s,d){
 const [a,b,e]=s,[A,B,E]=d,dx=b[0]-a[0],dy=b[1]-a[1],ex=e[0]-a[0],ey=e[1]-a[1],det=dx*ey-ex*dy;
 const m1=((B[0]-A[0])*ey-(E[0]-A[0])*dy)/det,m2=((B[1]-A[1])*ey-(E[1]-A[1])*dy)/det,m3=((E[0]-A[0])*dx-(B[0]-A[0])*ex)/det,m4=((E[1]-A[1])*dx-(B[1]-A[1])*ex)/det;
 c.save();c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...E);c.closePath();c.clip();c.transform(m1,m2,m3,m4,A[0]-m1*a[0]-m3*a[1],A[1]-m2*a[0]-m4*a[1]);const sx=Math.min(a[0],b[0],e[0]),sy=Math.min(a[1],b[1],e[1]),sw=Math.max(a[0],b[0],e[0])-sx,sh=Math.max(a[1],b[1],e[1])-sy;c.drawImage(img,sx,sy,sw,sh,sx,sy,sw,sh);c.restore();
}
function canvasDraw(canvas,tex,ns,w,h){
 const c=canvas.getContext('2d'),q=canvas.width/w;c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,w,h);
 const strips=ns.slice(0,-1).map((n,i)=>({n,m:ns[i+1]})).sort((a,b)=>(a.n.z+a.m.z)-(b.n.z+b.m.z));
 for(const {n,m} of strips){const img=tex[n.face],a=n.u*img.width,b=m.u*img.width,H=img.height;
 const A=[n.x,n.top],B=[m.x,m.top],C=[m.x,m.bot],D=[n.x,n.bot];
 affine(c,img,[[a,0],[b,0],[b,H]],[A,B,C]);affine(c,img,[[a,0],[b,H],[a,H]],[A,C,D]);
 c.save();c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.lineTo(...D);c.closePath();c.fillStyle='rgba(65,42,22,'+Math.max(0,(1-n.shade)*.55)+')';c.fill();c.restore();}
}
function webglRenderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unsupported');
 function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const program=gl.createProgram();
 const vs=shader(gl.VERTEX_SHADER,'attribute vec3 pos;attribute vec2 uv;attribute float light;varying vec2 v;varying float l;void main(){gl_Position=vec4(pos,1.);v=uv;l=light;}');
 const fs=shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;varying float l;uniform sampler2D paper;void main(){vec4 c=texture2D(paper,v);if(c.a<.015)discard;gl_FragColor=vec4(c.rgb*l,c.a);}');
 gl.attachShader(program,vs);gl.attachShader(program,fs);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(const [name,n,off] of [['pos',3,0],['uv',2,12],['light',1,20]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,24,off)}
 const textures=Array.from({length:4},()=>{const id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return id});
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const uploaded=[null,null,null,null];
 return {upload(tex,slot){for(let i=0;i<2;i++){const at=slot*2+i,c=tex[i],old=uploaded[at];if(old===c)continue;gl.bindTexture(gl.TEXTURE_2D,textures[at]);if(old&&old.width===c.width&&old.height===c.height)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);uploaded[at]=c}},draw(ns,w,h,slot){if(gl.isContextLost())throw Error('Context lost');gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vert=(n,v)=>[n.x/w*2-1,1-(v?n.bot:n.top)/h*2,-n.z/(w*2),n.u,v,n.shade];
 for(const face of [0,1]){const arr=[];for(let i=0;i<ns.length-1;i++){const n=ns[i],m=ns[i+1];if(n.face!==face)continue;arr.push(...vert(n,0),...vert(m,0),...vert(m,1),...vert(n,0),...vert(m,1),...vert(n,1))}gl.bindTexture(gl.TEXTURE_2D,textures[slot*2+face]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,arr.length/6)}},dispose(){textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buf);gl.deleteProgram(program);}}
}

// One surface and one GPU pipeline per open reader. Snapshots are limited to the
// currently visible pages; no entire-chapter bitmap cache and no per-turn context.
export function createPageCurl(book,art){
 const host=document.createElement('div');host.className='chronicle-curl-layer';host.setAttribute('aria-hidden','true');host.hidden=true;
 const shadow=document.createElement('div');shadow.className='chronicle-curl-shadow';host.append(shadow);
 const gpu=document.createElement('canvas'),cpu=document.createElement('canvas');gpu.className=cpu.className='chronicle-curl-surface';cpu.hidden=true;host.append(gpu,cpu);book.append(host);
 let renderer=null,attempted=false,lost=false,disposed=false,active=null,cache=new Map(),warmFrame=0,raf=0;
 let stats={backend:'none',initializations:0,uploads:0,turns:0,lastDuration:0,lastSetup:0,fallbacks:0};
 function invalidate(){cache.clear()}
 function initialize(){
  if(disposed||attempted||lost)return;attempted=true;
  try{renderer=webglRenderer(gpu);stats.initializations++}catch{renderer=null;try{gpu.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}}
 }
 function lose(e){e.preventDefault();lost=true;renderer=null;uploaded=[null,null]}
 function restore(){lost=false;attempted=false;initialize()}
 gpu.addEventListener('webglcontextlost',lose);gpu.addEventListener('webglcontextrestored',restore);
 function resize(b){
  const q=Math.min(2,window.devicePixelRatio||1),w=Math.ceil(b.width*q),h=Math.ceil(b.height*q);
  for(const c of [gpu,cpu]){if(c.width!==w)c.width=w;if(c.height!==h)c.height=h}
 }
 function data({flap,source,left,incoming,full}){
  if(!art.complete||!art.naturalWidth)throw Error('Book art not ready');
  const b=book.getBoundingClientRect(),r=flap.getBoundingClientRect(),a=art.getBoundingClientRect();
  if(!b.width||!r.width||!r.height)throw Error('Book not laid out');
  const key=[left,incoming,full,r.width,r.height,r.left-b.left,r.top-b.top,a.width,a.height,a.left-b.left,a.top-b.top,source?.textContent,source&&getComputedStyle(source).fontSize].join('|');
  if(cache.has(key))return cache.get(key);
  const tex=[snapshot({art,r,a,source,left,blank:incoming}),snapshot({art,r,a,source:null,left,blank:true})];
  const d={b,r,x:left?r.right-b.left:r.left-b.left,y:r.top-b.top,left,incoming,full,tex};
  if(cache.size>=2)cache.delete(cache.keys().next().value);cache.set(key,d);return d;
 }
 let uploaded=[null,null];
 function upload(d){const slot=d.left||d.incoming?1:0;if(!renderer||uploaded[slot]===d.tex)return;renderer.upload(d.tex,slot);uploaded[slot]=d.tex;stats.uploads++}
 function prepare(args){initialize();const d=data(args);resize(d.b);try{upload(d)}catch{renderer=null;uploaded=[null,null]}return d}
 function warm(getArgs){
  cancelAnimationFrame(warmFrame);warmFrame=requestAnimationFrame(()=>{
   if(disposed||active)return;
   try{getArgs(prepare)}catch{}
  });
 }
 function start(args,onDone){
  if(disposed)throw Error('Reader closed');cancelAnimationFrame(warmFrame);
  const begin=performance.now();const d=prepare(args);
  let backend=renderer&&!lost?'webgl':'canvas';
  if(backend==='canvas')stats.fallbacks++;
  host.hidden=false;shadow.style.top=d.y+2+'px';shadow.style.height=d.r.height-4+'px';
  function draw(p){
   const ns=geometry({p,w:d.r.width,h:d.r.height,left:d.left,hinge:d.x,y:d.y,full:d.full,incoming:d.incoming});
   const xs=ns.map(n=>n.x),lo=Math.min(...xs),hi=Math.max(...xs);
   shadow.style.left=(lo-12-(d.left?25:0))+'px';shadow.style.width=(hi-lo+50)+'px';shadow.style.opacity=String(Math.sin(Math.PI*p));
   if(backend==='webgl'){
    try{if(lost||!renderer)throw Error('Context lost');renderer.draw(ns,d.b.width,d.b.height,d.left||d.incoming?1:0)}
    catch{backend='canvas';stats.fallbacks++}
   }
   gpu.hidden=backend!=='webgl';cpu.hidden=backend!=='canvas';
   if(backend==='canvas')canvasDraw(cpu,d.tex,ns,d.b.width,d.b.height);
   host.dataset.backend=backend;stats.backend=backend;
  }
  try{draw(0)}catch(e){host.hidden=true;throw e}
  const started=performance.now();stats.lastSetup=started-begin;stats.turns++;
  const token={};active=token;
  function finish(){if(active!==token)return;active=null;cancelAnimationFrame(raf);host.hidden=true;stats.lastDuration=performance.now()-started}
  function frame(now){
   if(active!==token)return;const p=Math.max(0,Math.min(1,(now-started)/600));
   try{draw(p)}catch{host.hidden=true;/* preserve the 600 ms text boundary even if both paint paths fail */}
   if(p>=1){finish();onDone();return}raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame);return finish;
 }
 return {warm,invalidate,start,getStats:()=>({...stats,cacheEntries:cache.size}),dispose(){
  if(disposed)return;disposed=true;cancelAnimationFrame(warmFrame);cancelAnimationFrame(raf);active=null;cache.clear();uploaded=[null,null];
  gpu.removeEventListener('webglcontextlost',lose);gpu.removeEventListener('webglcontextrestored',restore);
  if(renderer)renderer.dispose();
  if(attempted){try{gpu.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}}
  gpu.width=gpu.height=cpu.width=cpu.height=1;host.remove();
 }};
}
