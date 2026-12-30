// Curved paper mesh, sampled from the original book art. No third-party runtime.
const ease=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
// The visible top leaf, traced on the unchanged 1536×1024 book.webp.
// Top/bottom samples follow the painted paper-to-cover/stack boundaries;
// outer edge follows the first page lip, not the outside of the page stack.
// Both sides share the same physical spine (including its slight x curvature).
export const BOOK_PAGE_TRACE=Object.freeze({
 size:[1536,1024],
 spine:[[768,94],[767,118],[767,200],[766,360],[767,520],[767,680],[767,850],[767,915],[768,944]],
 left:{
  top:[[768,94],[759,84],[748,78],[730,72],[710,68],[690,65],[650,62],[600,62],[550,64],[500,69],[450,74],[420,75],[400,75],[350,72],[300,69],[250,66],[200,66],[160,65],[145,65],[130,66]],
  bottom:[[768,944],[759,940],[748,934],[730,930],[710,927],[690,925],[650,924],[600,926],[550,927],[500,929],[450,932],[400,930],[350,930],[300,931],[250,933],[200,931],[160,931],[145,931],[130,929]],
  outer:[[130,66],[121,69],[115,77],[111,88],[109,107],[109,160],[109,290],[108,430],[109,580],[109,720],[110,850],[110,899],[113,913],[120,923],[130,929]]
 },
 right:{
  top:[[768,94],[777,84],[790,78],[805,72],[825,67],[850,65],[900,62],[950,62],[1000,64],[1050,69],[1100,74],[1125,74],[1150,73],[1200,70],[1250,67],[1300,66],[1350,66],[1380,65],[1400,64]],
  bottom:[[768,944],[777,939],[790,933],[805,929],[825,927],[850,925],[900,924],[950,925],[1000,927],[1050,930],[1100,933],[1150,931],[1200,931],[1250,932],[1300,933],[1350,932],[1380,932],[1400,931],[1405,930]],
  outer:[[1400,64],[1411,69],[1419,80],[1424,96],[1425,125],[1426,240],[1426,410],[1425,560],[1425,700],[1425,850],[1424,895],[1420,913],[1415,925],[1405,930]]
 }
});
// Interpolate by projected coordinate, so the same normalized coordinate
// identifies a consistent section across all four irregular boundaries.
function traceAt(points,t,axis){
 const first=points[0][axis],last=points.at(-1)[axis],target=mix(first,last,t);
 const sign=Math.sign(last-first);
 for(let i=1;i<points.length;i++){
  if(sign*(points[i][axis]-target)>=0){const a=points[i-1],b=points[i];return pair(a,b,(target-a[axis])/(b[axis]-a[axis]||1))}
 }
 return points.at(-1).slice();
}
export function paperPoint(side,u,v){
 const f=BOOK_PAGE_TRACE[side],T=traceAt(f.top,u,0),B=traceAt(f.bottom,u,0);
 const S=traceAt(BOOK_PAGE_TRACE.spine,v,1),E=traceAt(f.outer,v,1);
 const TB=pair(T,B,v),SE=pair(S,E,u),corners=pair(pair(f.top[0],f.bottom[0],v),pair(f.top.at(-1),f.bottom.at(-1),v),u);
 return [TB[0]+SE[0]-corners[0],TB[1]+SE[1]-corners[1]];
}
// Concentrate mesh rows at the rounded corners. No rectangular alpha mask.
const ROWS=[0,.006,.015,.032,.065,.25,.5,.75,.935,.968,.985,.994,1];
function columnsFor(side,steps){
 const f=BOOK_PAGE_TRACE[side];
 const values=[...Array.from({length:steps+1},(_,i)=>i/steps)];
 for(const edge of [f.top,f.bottom]){
  const x0=edge[0][0],span=edge.at(-1)[0]-x0;
  for(const p of edge)values.push((p[0]-x0)/span);
 }
 return [...new Set(values.map(v=>Math.round(v*1e6)/1e6))].sort((a,b)=>a-b);
}
export function createPaperModel({bookWidth,bookHeight,artLeft,artTop,artWidth,artHeight,left,steps=32}){
 const from=left?'left':'right',to=left?'right':'left';
 const map=([x,y])=>[artLeft+x*artWidth/1536,artTop+y*artHeight/1024];
 const us=[...new Set([...columnsFor(from,steps),...columnsFor(to,steps)])].sort((a,b)=>a-b);
 const rows=ROWS;
 const sections=us.map(u=>({u,points:rows.map(v=>({v,front:map(paperPoint(from,u,v)),back:map(paperPoint(to,u,v)),spine:map(paperPoint(from,0,v))}))}));
 const bounds=field=>{const points=sections.flatMap(c=>c.points.map(p=>p[field]));const x=Math.min(...points.map(p=>p[0]))-2,y=Math.min(...points.map(p=>p[1]))-2;
  return {x,y,width:Math.max(...points.map(p=>p[0]))-x+2,height:Math.max(...points.map(p=>p[1]))-y+2}};
 const front=bounds('front'),back=bounds('back');
 for(const c of sections)for(const p of c.points){p.frontUV=[(p.front[0]-front.x)/front.width,(p.front[1]-front.y)/front.height];p.backUV=[(p.back[0]-back.x)/back.width,(p.back[1]-back.y)/back.height]}
 return {sections,front,back,left,bookWidth,bookHeight};
}
export function geometry({p,model}){
 const phase=ease(Math.max(0,Math.min(1,p))),turn=Math.PI*phase;
 const bend=Math.min(Math.min(turn,Math.PI-turn)*1.7,1.95*Math.sin(Math.PI*phase));
 const sign=model.left?-1:1,fold=Math.sin(Math.PI*phase),out=[];
 let accumX=0,accumZ=0,previous=0;
 for(const section of model.sections){
  const u=section.u,du=u-previous,theta=turn+bend*((u+previous)/2-.5);
  accumX+=du*Math.cos(theta);accumZ+=du*Math.sin(theta);previous=u;
  const tangent=turn+bend*(u-.5);
  const points=section.points.map(k=>{
   const {front,back,spine,v}=k;
   // Initial surface is the traced leaf, including painted perspective.
   // Blend the two actual outlines through the turn, anchored per row to
   // the same traced spine. Endpoints are exactly the respective painted leaf.
   const extent=u?mix(sign*(front[0]-spine[0]),-sign*(back[0]-spine[0]),phase)/u:0;
   const z=accumZ*extent;
   const x=p<=0?front[0]:p>=1?back[0]:spine[0]+sign*accumX*extent;
   const y=p<=0?front[1]:p>=1?back[1]:mix(front[1],back[1],phase)+(v-.5)*z*.045+fold*Math.sin(Math.PI*u)*model.bookHeight*.006*(1-2*v);
   return {x,y,z,frontUV:k.frontUV,backUV:k.backUV};
  });
  out.push({u,points,z:points[Math.floor(points.length/2)].z,shade:1-fold*(.075+.105*Math.abs(Math.sin(tangent)))+.035*fold*Math.cos(tangent),face:Math.cos(tangent)>=0?0:1});
 }
 return out;
}
function snapshot({art,r,a,source,blank=false}){
 const canvas=document.createElement('canvas'),q=2;
 canvas.width=Math.max(1,Math.round(r.width*q));canvas.height=Math.max(1,Math.round(r.height*q));
 const c=canvas.getContext('2d');c.scale(canvas.width/r.width,canvas.height/r.height);
 c.drawImage(art,0,0,art.naturalWidth,art.naturalHeight,a.left-r.left,a.top-r.top,a.width,a.height);
 if(!blank&&source){
  const t=source.getBoundingClientRect(),cs=getComputedStyle(source);
  c.fillStyle=cs.color;c.font=cs.fontSize+' '+cs.fontFamily.replace(/,\s*sans-serif$/,', "Noto Sans CJK TC", sans-serif');c.textBaseline='alphabetic';
  const metrics=c.measureText('國'),ascent=metrics.fontBoundingBoxAscent??metrics.actualBoundingBoxAscent,descent=metrics.fontBoundingBoxDescent??metrics.actualBoundingBoxDescent;
  const baseline=box=>box.top-r.top+(box.height-ascent-descent)/2+ascent;
  // Capture each actual laid-out text glyph via DOM Range; record old page only.
  for(const node of Array.from(source.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE)){
   let pos=0;for(const ch of node.textContent){const range=document.createRange();range.setStart(node,pos);pos+=ch.length;range.setEnd(node,pos);if(/\s/.test(ch))continue;
    const box=range.getBoundingClientRect();if(box.width&&box.height)c.fillText(ch,box.left-r.left,baseline(box));
   }
  }
  if(!source.firstChild||source.firstChild.nodeType!==Node.TEXT_NODE){
   for(const child of source.children){const box=child.getBoundingClientRect();c.fillText(child.textContent,box.left-r.left+3,baseline(box))}
  }
 }

 return canvas;
}
function polygon(c,points){c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath()}
function area([a,b,e]){return (b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0])}
function expandedTriangle(points,pad=.85){
 const sign=Math.sign(area(points));if(!sign)return points;
 const normals=points.map((p,i)=>{const q=points[(i+1)%3],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;return [sign*dy/l,-sign*dx/l]});
 return points.map((p,i)=>{const n=normals[(i+2)%3],m=normals[i],den=Math.max(.2,1+n[0]*m[0]+n[1]*m[1]);return [p[0]+pad*(n[0]+m[0])/den,p[1]+pad*(n[1]+m[1])/den]})
}
function affine(c,img,s,d){
 const [a,b,e]=s,[A,B,E]=d,dx=b[0]-a[0],dy=b[1]-a[1],ex=e[0]-a[0],ey=e[1]-a[1],det=dx*ey-ex*dy;
 if(Math.abs(det)<1e-8||Math.abs(area(d))<1e-8)return;
 const m1=((B[0]-A[0])*ey-(E[0]-A[0])*dy)/det,m2=((B[1]-A[1])*ey-(E[1]-A[1])*dy)/det,m3=((E[0]-A[0])*dx-(B[0]-A[0])*ex)/det,m4=((E[1]-A[1])*dx-(B[1]-A[1])*ex)/det;
 const tx=A[0]-m1*a[0]-m3*a[1],ty=A[1]-m2*a[0]-m4*a[1],inv=m1*m4-m2*m3;
 // Internal triangle overlap removes antialias cracks. A separate exact
 // outer silhouette clip below prevents the expanded triangle from bleeding.
 const expanded=expandedTriangle(d),samples=expanded.map(([x,y])=>[(m4*(x-tx)-m3*(y-ty))/inv,(-m2*(x-tx)+m1*(y-ty))/inv]);
 const sx=Math.max(0,Math.floor(Math.min(...samples.map(p=>p[0])))-1),sy=Math.max(0,Math.floor(Math.min(...samples.map(p=>p[1])))-1);
 const sw=Math.min(img.width,Math.ceil(Math.max(...samples.map(p=>p[0])))+1)-sx,sh=Math.min(img.height,Math.ceil(Math.max(...samples.map(p=>p[1])))+1)-sy;
 if(!(sw>0&&sh>0))return;
 c.save();c.beginPath();polygon(c,expanded);c.clip();c.transform(m1,m2,m3,m4,tx,ty);c.drawImage(img,sx,sy,sw,sh,sx,sy,sw,sh);c.restore();
}
function triangles(ns,face){
 const out=[];
 for(let i=0;i<ns.length-1;i++){
  const n=ns[i],m=ns[i+1];if(n.face!==face)continue;
  for(let j=0;j<n.points.length-1;j++){
   const A=n.points[j],B=m.points[j],C=m.points[j+1],D=n.points[j+1];
   out.push({points:[A,B,C],shade:n.shade,z:(A.z+B.z+C.z)/3},{points:[A,C,D],shade:n.shade,z:(A.z+C.z+D.z)/3});
  }
 }
 return out;
}
function canvasDraw(canvas,tex,ns,w,h){
 const c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);
 // Bounded fallback tessellation sampled from the same registered surface.
 // Keep every row at the outer lip, preserve the stronger gutter curvature,
 // and retain both end columns. This avoids thousands of CPU affine draws.
 const compact=ns.filter((n,i)=>i===0||i===ns.length-1||i%4===0||n.u<.055||n.u>.97).map(n=>({...n,points:n.points.filter((p,j)=>[0,1,3,4,6,8,9,11,12].includes(j))}));
 const list=[...triangles(compact,0).map(t=>({...t,face:0})),...triangles(compact,1).map(t=>({...t,face:1}))].sort((a,b)=>a.z-b.z);
 for(const {points,shade,face} of list){
  const img=tex[face],src=points.map(p=>{const uv=face?p.backUV:p.frontUV;return [uv[0]*img.width,uv[1]*img.height]});
  const dst=points.map(p=>[p.x,p.y]);
  c.filter=shade===1?'none':'brightness('+shade+')';affine(c,img,src,dst);
 }
 c.filter='none';
 // Mask once after the overlapping affine draws. Reapplying a complex
 // silhouette clip to every triangle is needlessly expensive on Canvas 2D.
 c.save();c.globalCompositeOperation='destination-in';c.fillStyle='#fff';c.beginPath();
 for(const {points} of list){const dst=points.map(p=>[p.x,p.y]);if(Math.abs(area(dst))<1e-8)continue;polygon(c,area(dst)>0?dst:dst.slice().reverse())}
 c.fill('nonzero');c.restore();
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
 return {upload(tex,slot){for(let i=0;i<2;i++){const at=slot*2+i,c=tex[i],old=uploaded[at];if(old===c)continue;gl.bindTexture(gl.TEXTURE_2D,textures[at]);if(old&&old.width===c.width&&old.height===c.height)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);uploaded[at]=c}},draw(ns,w,h,slot){if(gl.isContextLost())throw Error('Context lost');gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vert=(p,face,shade)=>{const uv=face?p.backUV:p.frontUV;return [p.x/w*2-1,1-p.y/h*2,-p.z/(w*2),uv[0],uv[1],shade]};
 for(const face of [0,1]){const arr=[];for(const tri of triangles(ns,face))for(const point of tri.points)arr.push(...vert(point,face,tri.shade));gl.bindTexture(gl.TEXTURE_2D,textures[slot*2+face]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,arr.length/6)}},dispose(){textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buf);gl.deleteProgram(program);}}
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
 function data({source,left,incoming}){
  if(!art.complete||art.naturalWidth!==1536||art.naturalHeight!==1024)throw Error('Book art not ready or changed');
  const b=book.getBoundingClientRect(),a=art.getBoundingClientRect();
  if(!b.width||!a.width||!a.height)throw Error('Book not laid out');
  const key=[left,incoming,b.width,b.height,a.width,a.height,a.left-b.left,a.top-b.top,source?.textContent,source&&getComputedStyle(source).fontSize].join('|');
  if(cache.has(key))return cache.get(key);
  const model=createPaperModel({bookWidth:b.width,bookHeight:b.height,artLeft:a.left-b.left,artTop:a.top-b.top,artWidth:a.width,artHeight:a.height,left});
  const rect=f=>({left:b.left+f.x,top:b.top+f.y,width:f.width,height:f.height});
  const tex=[snapshot({art,r:rect(model.front),a,source,blank:incoming}),snapshot({art,r:rect(model.back),a,source:null,blank:true})];
  const d={b,model,left,incoming,tex};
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
  host.hidden=false;
  function draw(p){
   const ns=geometry({p,model:d.model});
   const pts=ns.flatMap(n=>n.points),xs=pts.map(n=>n.x),ys=pts.map(n=>n.y),lo=Math.min(...xs),hi=Math.max(...xs);
   shadow.style.top=Math.min(...ys)+'px';shadow.style.height=(Math.max(...ys)-Math.min(...ys))+'px';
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
