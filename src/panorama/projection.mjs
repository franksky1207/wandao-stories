// Local panorama experiment: image-space planes and a strip-based local cylindrical
// projection. Candidate coordinates are empirical, not a calibrated 3D camera.
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const rad=d=>d*Math.PI/180;
const finite=(v,fallback)=>Number.isFinite(Number(v))?Number(v):fallback;

export function normalizeScene(raw){
  const width=finite(raw.width,0),height=finite(raw.height,0);
  if(width<=0||height<=0)throw Error('環景素材尺寸缺漏：'+raw.id);
  const center=raw.center??{},w=finite(center.w,Math.min(width,height)),h=finite(center.h,w);
  const x=finite(center.x,(width-w)/2),y=finite(center.y,(height-h)/2);
  if(x<0||y<0||w<=0||h<=0||x+w>width+.01||y+h>height+.01)throw Error('中心視窗超出素材：'+raw.id);
  const horizontalFov=clamp(finite(raw.horizontalFov,120),1,179.9),verticalFov=clamp(finite(raw.verticalFov,80),1,179.9);
  const pxPerYaw=width/horizontalFov,pxPerPitch=height/verticalFov;
  const availableYaw=[-x/pxPerYaw,(width-x-w)/pxPerYaw],availablePitch=[-(height-y-h)/pxPerPitch,y/pxPerPitch];
  function range(candidate,available){return [clamp(finite(candidate?.[0],available[0]),available[0],0),clamp(finite(candidate?.[1],available[1]),0,available[1])]}
  return {...raw,width,height,center:{x,y,w,h},horizontalFov,verticalFov,
    yawRange:range(raw.yawRange,availableYaw),pitchRange:range(raw.pitchRange,availablePitch),
    viewFov:{horizontal:horizontalFov*w/width,vertical:verticalFov*h/height},
    pxPerYaw,pxPerPitch,projection:['cylindrical','perspective'].includes(raw.projection)?raw.projection:'rectilinear'};
}
export function boundPose(scene,pose={}){return {yaw:clamp(finite(pose.yaw,0),...scene.yawRange),pitch:clamp(finite(pose.pitch,0),...scene.pitchRange)}}
export function movePose(scene,pose,dx,dy,displayWidth,displayHeight=displayWidth){
  return boundPose(scene,{yaw:pose.yaw-dx/Math.max(1,displayWidth)*scene.viewFov.horizontal,pitch:pose.pitch+dy/Math.max(1,displayHeight)*scene.viewFov.vertical});
}
/** Returns source/destination rectangles. All samples remain inside the asset;
 * the center crop at the neutral pose remains exact in both methods.
 * Angles represent the candidate coverage mapping, not measured optical FOV.
 */
export function planProjection(scene,pose={},mode='rectilinear',outWidth=512,outHeight=outWidth,strips=96){
  const {yaw,pitch}=boundPose(scene,pose),{center:c,width,height}=scene;
  const x=c.x+yaw*scene.pxPerYaw,y=c.y-pitch*scene.pxPerPitch;
  const flat={sx:x,sy:y,sw:c.w,sh:c.h,dx:0,dy:0,dw:outWidth,dh:outHeight};
  if(mode!=='cylindrical'||(yaw===0&&pitch===0))return [flat];
  // At neutral the exact central picture is preserved; smoothly increase the
  // nonlinear perspective sampling over the first ~12 degrees of exploration.
  const mix=clamp(Math.hypot(yaw,pitch)/12,0,1);
  const half=rad(clamp(scene.viewFov.horizontal/2,1,80));
  const theta=u=>Math.atan(u*Math.tan(half));
  const map=u=>((1-mix)*u+mix*theta(u)/half+1)*c.w/2;
  const n=Math.max(1,Math.min(Math.ceil(outWidth),strips));
  return Array.from({length:n},(_,i)=>{
    const a=2*i/n-1,b=2*(i+1)/n-1,m=(a+b)/2;
    const left=map(a),right=map(b),sh=c.h*(1-mix+mix*Math.cos(theta(m)));
    const sx=clamp(x+left,0,width),sy=clamp(y+(c.h-sh)/2,0,height-sh);
    const dx=outWidth*i/n,dw=outWidth/n;
    return {sx,sy,sw:Math.min(right-left,width-sx),sh,dx,dy:0,dw,dh:outHeight};
  });
}
export function paintProjection(ctx,image,scene,pose,mode,width,height){
  ctx.clearRect(0,0,width,height);
  const plans=planProjection(scene,pose,mode,width,height);
  const scaleX=image.naturalWidth/scene.width,scaleY=image.naturalHeight/scene.height;
  // A fractional device-pixel overlap avoids strip seams without shifting the
  // underlying angular position in the next strip.
  for(const r of plans)if(r.sw>0&&r.sh>0)
    ctx.drawImage(image,r.sx*scaleX,r.sy*scaleY,r.sw*scaleX,r.sh*scaleY,r.dx,r.dy,Math.min(width-r.dx,r.dw+(plans.length>1?.45:0)),r.dh);
  return plans.length;
}

// True fixed-origin camera ray rotation onto the same illustrated flat plane.
// The focal length is nominal (inferred from the indexed center window/FOV),
// not calibrated from the original painting. No world geometry is invented.
export function perspectiveSample(scene,pose,u,v){
  const c=scene.center,fx=c.w/(2*Math.tan(rad(scene.viewFov.horizontal/2))),fy=c.h/(2*Math.tan(rad(scene.viewFov.vertical/2)));
  const x=u*c.w/(2*fx),y=v*c.h/(2*fy),cy=Math.cos(rad(pose.yaw)),sy=Math.sin(rad(pose.yaw)),cp=Math.cos(rad(pose.pitch)),sp=Math.sin(rad(pose.pitch));
  const py=cp*y-sp,pz=sp*y+cp;
  const rx=cy*x+sy*pz,rz=-sy*x+cy*pz;
  if(rz<=1e-7)return {x:NaN,y:NaN,z:rz};
  return {x:c.x+c.w/2+fx*rx/rz,y:c.y+c.h/2+fy*py/rz,z:rz};
}
export function perspectiveSafe(scene,pose){
  return [-1,1].every(u=>[-1,1].every(v=>{const p=perspectiveSample(scene,pose,u,v);return p.z>0&&p.x>=-1e-6&&p.x<=scene.width+1e-6&&p.y>=-1e-6&&p.y<=scene.height+1e-6}));
}
export function boundPerspectivePose(scene,pose){
  const desired=boundPose(scene,pose);
  if(perspectiveSafe(scene,desired))return desired;
  let lo=0,hi=1;
  for(let i=0;i<28;i++){const t=(lo+hi)/2;if(perspectiveSafe(scene,{yaw:desired.yaw*t,pitch:desired.pitch*t}))lo=t;else hi=t}
  return {yaw:desired.yaw*lo,pitch:desired.pitch*lo};
}
export function perspectiveRanges(scene){
  return {yawRange:scene.yawRange.map(yaw=>boundPerspectivePose(scene,{yaw,pitch:0}).yaw),pitchRange:scene.pitchRange.map(pitch=>boundPerspectivePose(scene,{yaw:0,pitch}).pitch)};
}
export function perspectiveMesh(scene,pose,outWidth,outHeight=outWidth,subdivisions=12){
  const bounded=boundPerspectivePose(scene,pose),n=Math.max(1,Math.min(32,Math.round(subdivisions)));
  const points=Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
    const p=perspectiveSample(scene,bounded,2*i/n-1,2*j/n-1);
    return {sx:clamp(p.x,0,scene.width),sy:clamp(p.y,0,scene.height),dx:i*outWidth/n,dy:j*outHeight/n};
  }));
  const triangles=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=points[j][i],b=points[j][i+1],c=points[j+1][i],d=points[j+1][i+1];triangles.push([a,b,c],[b,d,c])}
  return {pose:bounded,triangles};
}
function paintTriangle(ctx,image,scene,tri){
  const [a,b,c]=tri,ux=b.sx-a.sx,uy=b.sy-a.sy,vx=c.sx-a.sx,vy=c.sy-a.sy,dx=b.dx-a.dx,dy=b.dy-a.dy,ex=c.dx-a.dx,ey=c.dy-a.dy,det=ux*vy-uy*vx;
  if(Math.abs(det)<1e-9)return;
  const m00=(dx*vy-ex*uy)/det,m01=(ex*ux-dx*vx)/det,m10=(dy*vy-ey*uy)/det,m11=(ey*ux-dy*vx)/det;
  const tx=a.dx-m00*a.sx-m01*a.sy,ty=a.dy-m10*a.sx-m11*a.sy,cx=(a.dx+b.dx+c.dx)/3,cy=(a.dy+b.dy+c.dy)/3;
  // A subpixel clip overlap avoids thin antialiasing gaps on shared edges.
  const pts=tri.map(p=>{const x=p.dx-cx,y=p.dy-cy,r=Math.hypot(x,y)||1;return [p.dx+2.0*x/r,p.dy+2.0*y/r]});
  ctx.save();ctx.beginPath();ctx.moveTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.lineTo(...pts[2]);ctx.closePath();ctx.clip();
  ctx.setTransform(m00,m10,m01,m11,tx,ty);ctx.drawImage(image,0,0,scene.width,scene.height);ctx.restore();
}
export function paintPerspective(ctx,image,scene,pose,width,height){
  const bounded=boundPerspectivePose(scene,pose);
  if(Math.abs(bounded.yaw)+Math.abs(bounded.pitch)<1e-7)return paintProjection(ctx,image,scene,bounded,'rectilinear',width,height);
  ctx.clearRect(0,0,width,height);
  const mesh=perspectiveMesh(scene,bounded,width,height,12);
  for(const tri of mesh.triangles)paintTriangle(ctx,image,scene,tri);
  return mesh.triangles.length;
}
