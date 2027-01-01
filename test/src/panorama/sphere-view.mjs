// Isolated reusable interactive surface for scene backgrounds. Camera math and
// shader are exactly the same as story panoramas; DOM actors remain separate.
import {normalizeSphereScene,boundSpherePose,moveSpherePose,sphereViewport} from './sphere.mjs';
import {createSphereRenderer} from './warp-renderer.mjs';
export function createSphereCanvasView({canvas,raw,load,onChange=()=>{},onError=()=>{},fullViewport=false}){
 const scene=normalizeSphereScene(raw);let disposed=false,visible=false,texture=null,renderer=null,frame=0,pointer=null,pose={yaw:0,pitch:0},rendered=null,token=0,draws=0;
 const fail=e=>{if(disposed||!visible)return;hide();onError(e)};
 const contextLost=e=>{e.preventDefault();fail(Error('WebGL context遺失'))};
 const status=()=>({visible,pose:{...pose},renderedPose:rendered?{...rendered}:null,textureReady:!!texture,bytes:renderer?.bytes??0,decodedBytes:texture?texture.naturalWidth*texture.naturalHeight*4:0,draws,pendingFrame:!!frame,sceneId:raw.id});
 function paint(){
  frame=0;if(disposed||!visible||!texture||document.hidden)return;
  try{const sw=canvas.parentElement?.clientWidth??canvas.clientWidth,sh=canvas.parentElement?.clientHeight??canvas.clientHeight;if(!sw||!sh)return;
   const dpr=Math.min(globalThis.devicePixelRatio||1,2,1024/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*dpr)),h=Math.max(1,Math.round(sh*dpr));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   if(!renderer){renderer=createSphereRenderer();renderer.canvas.addEventListener('webglcontextlost',contextLost)}renderer.draw(canvas.getContext('2d'),texture,null,fullViewport?sphereViewport(scene,sw,sh):scene,pose,w,h);rendered={...pose};draws++;canvas.hidden=false;onChange(status());
  }catch(e){fail(e)}
 }
 function request(){if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(paint)}
 function free(){cancelAnimationFrame(frame);frame=0;renderer?.canvas.removeEventListener('webglcontextlost',contextLost);renderer?.dispose();renderer=null;texture=null;rendered=null;canvas.width=canvas.height=1}
 function hide(){token++;visible=false;pointer=null;canvas.hidden=true;free();onChange(status())}
 async function show(){
  const t=++token;visible=true;rendered=null;canvas.hidden=true;pose={yaw:0,pitch:0};onChange(status());
  try{const im=await load(scene.path);if(disposed||token!==t||!visible)return;
   texture=im;request();
  }catch(e){if(disposed||token!==t)return;hide();onError(e)}
 }
 function reset(){pose={yaw:0,pitch:0};request()}
 function down(e){if(!visible||!texture||!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);e.preventDefault()}
 function move(e){if(pointer?.id!==e.pointerId)return;pose=moveSpherePose(fullViewport?sphereViewport(scene,canvas.clientWidth,canvas.clientHeight):scene,pose,e.clientX-pointer.x,e.clientY-pointer.y,canvas.clientWidth,canvas.clientHeight);pointer.x=e.clientX;pointer.y=e.clientY;request()}
 function up(e){if(pointer?.id===e.pointerId)pointer=null}
 function key(e){const dirs={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,6],ArrowDown:[0,-6]};if(!visible)return;if(!fullViewport&&e.key==='Home'){reset();e.preventDefault()}else if(dirs[e.key]){const [x,y]=dirs[e.key];pose=boundSpherePose(scene,{yaw:pose.yaw+x,pitch:pose.pitch+y});request();e.preventDefault()}}
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,keydown:key};
 for(const [name,fn] of Object.entries(events))canvas.addEventListener(name,fn);
 const observer=new ResizeObserver(request);observer.observe(canvas.parentElement??canvas);
 function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0;pointer=null}else request()}
 document.addEventListener('visibilitychange',visibility);
 canvas.hidden=true;
 return {show,hide,reset,status,dispose(){if(disposed)return;disposed=true;token++;visible=false;document.removeEventListener('visibilitychange',visibility);observer.disconnect();for(const [name,fn] of Object.entries(events))canvas.removeEventListener(name,fn);free();canvas.hidden=true}};
}
