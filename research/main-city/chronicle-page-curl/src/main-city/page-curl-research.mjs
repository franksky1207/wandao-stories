// Original isolated cylinder-inspired page curl experiment. No third-party code.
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
  c.fillStyle=cs.color;c.font=cs.fontSize+' '+cs.fontFamily;c.textBaseline='middle';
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
 c.save();c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...E);c.closePath();c.clip();c.transform(m1,m2,m3,m4,A[0]-m1*a[0]-m3*a[1],A[1]-m2*a[0]-m4*a[1]);c.drawImage(img,0,0);c.restore();
}
function canvasDraw(canvas,tex,ns,w,h){
 const c=canvas.getContext('2d'),q=canvas.width/w;c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,w,h);
 const strips=ns.slice(0,-1).map((n,i)=>({n,m:ns[i+1]})).sort((a,b)=>(a.n.z+a.m.z)-(b.n.z+b.m.z));
 for(const {n,m} of strips){const img=tex[n.face],a=n.u*img.width,b=m.u*img.width,H=img.height;
 const A=[n.x,n.top],B=[m.x,m.top],C=[m.x,m.bot],D=[n.x,n.bot];
 affine(c,img,[[a,0],[b,0],[b,H]],[A,B,C]);affine(c,img,[[a,0],[b,H],[a,H]],[A,C,D]);
 c.save();c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.lineTo(...D);c.closePath();c.fillStyle='rgba(65,42,22,'+Math.max(0,(1-n.shade)*.55)+')';c.fill();c.restore();}
}
function cssRenderer(host,tex){
 const bars=[], urls=tex.map(c=>c.toDataURL('image/png'));
 return {draw(ns){while(bars.length<ns.length-1){const bar=document.createElement('div');Object.assign(bar.style,{position:'absolute',top:0,left:0,pointerEvents:'none',transformOrigin:'top left',backgroundRepeat:'no-repeat'});host.append(bar);bars.push(bar)}
 for(let i=0;i<ns.length-1;i++){const n=ns[i],m=ns[i+1],bar=bars[i];const ih=tex[0].height/2;/* strips use same texture geometry; affine CSS approximates varying vertical scale */
  const width=(m.u-n.u)*tex[0].width/2,height=ih,l=(n.bot-n.top)/height,dx=(m.x-n.x)/width,dy=(m.top-n.top)/width;
  if(bar.dataset.face!==String(n.face)){bar.style.backgroundImage='url('+urls[n.face]+')';bar.dataset.face=String(n.face)}
  Object.assign(bar.style,{width:width+'px',height:height+'px',backgroundSize:(tex[0].width/2)+'px '+height+'px',backgroundPosition:(-n.u*tex[0].width/2)+'px 0px',transform:'matrix('+dx+','+dy+',0,'+l+','+n.x+','+n.top+')',zIndex:String(Math.round(n.z*100)),filter:'brightness('+n.shade+')'});
 }
 },dispose(){host.replaceChildren()}};
}
function webglRenderer(canvas,tex,w,h){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unsupported');
 function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 pos;attribute vec2 uv;attribute float light;varying vec2 v;varying float l;void main(){gl_Position=vec4(pos,1.);v=uv;l=light;}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;varying float l;uniform sampler2D paper;void main(){vec4 c=texture2D(paper,v);gl_FragColor=vec4(c.rgb*l,c.a);}'));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(const [name,n,off] of [['pos',3,0],['uv',2,12],['light',1,20]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,24,off)}
 const textures=tex.map(c=>{const id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);return id});
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 return {draw(ns){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vert=(n,v)=>[n.x/w*2-1,1-(v?n.bot:n.top)/h*2,-n.z/(w*2),n.u,v,n.shade];
 for(const face of [0,1]){const arr=[];for(let i=0;i<ns.length-1;i++){const n=ns[i],m=ns[i+1];if(n.face!==face)continue;arr.push(...vert(n,0),...vert(m,0),...vert(m,1),...vert(n,0),...vert(m,1),...vert(n,1))}gl.bindTexture(gl.TEXTURE_2D,textures[face]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,arr.length/6)}},dispose(){textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
export function animateCurl({book,art,flap,source,left,incoming,full,mode,onDone}){
 const b=book.getBoundingClientRect(),r=flap.getBoundingClientRect(),a=art.getBoundingClientRect();
 const x=left?r.right-b.left:r.left-b.left,y=r.top-b.top;
 const tex=[snapshot({art,r,a,source,left,blank:incoming}),snapshot({art,r,a,source:null,left,blank:true})];
 const host=document.createElement('div');host.className='curl-experiment-layer';host.setAttribute('aria-hidden','true');Object.assign(host.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none',zIndex:3});book.append(host);
 const shadow=document.createElement('div');Object.assign(shadow.style,{position:'absolute',pointerEvents:'none',top:y+2+'px',height:r.height-4+'px',background:'radial-gradient(ellipse at center,rgba(64,38,16,.28),rgba(64,38,16,.12) 48%,transparent 72%)',filter:'blur(3px)'});host.append(shadow);
 let renderer,canvas;if(mode==='css')renderer=cssRenderer(host,tex);else{canvas=document.createElement('canvas');const q=Math.min(2,devicePixelRatio||1);canvas.width=Math.ceil(b.width*q);canvas.height=Math.ceil(b.height*q);Object.assign(canvas.style,{width:'100%',height:'100%',display:'block'});host.append(canvas);
 if(mode==='webgl'){try{renderer=webglRenderer(canvas,tex,b.width,b.height)}catch(e){host.remove();throw e}}else renderer={draw:ns=>canvasDraw(canvas,tex,ns,b.width,b.height),dispose(){}};}
 let running=true,raf;let started=performance.now();window.__curlDebug={mode,started,finished:null,frames:[],frame:p=>{const ns=geometry({p,w:r.width,h:r.height,left,hinge:x,y,full,incoming});const xs=ns.map(n=>n.x),lo=Math.min(...xs),hi=Math.max(...xs);shadow.style.left=(lo-12-(left?25:0))+'px';shadow.style.width=(hi-lo+50)+'px';shadow.style.opacity=String(Math.sin(Math.PI*p));renderer.draw(ns)},hold:!!window.__curlHold};
 function frame(now){if(!running)return;const p=Math.min(1,(now-started)/600);if(!window.__curlDebug.hold){const begin=performance.now();window.__curlDebug.frame(p);window.__curlDebug.frames.push(performance.now()-begin);if(p>=1){finish();onDone();return}}raf=requestAnimationFrame(frame)}
 function finish(){window.__curlDebug.finished=performance.now();running=false;cancelAnimationFrame(raf);renderer.dispose();host.remove()}
 raf=requestAnimationFrame(frame);return finish;
}
