// Perspective camera rays on an equirectangular environment (not a stretched
// flat panel). Coordinates: +x right, +y down, +z forward; yaw right positive,
// pitch up positive. Texture longitude/latitude are angles, separate from
// camera rotation limits and perspective viewport FOV.
const RAD=Math.PI/180,DEG=180/Math.PI;
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const equal=(a,b)=>Math.abs(a-b)<1e-8;
export const REQUIRED_YAW=Object.freeze([-90,90]);
export const REQUIRED_PITCH=Object.freeze([0,60]);
export const FULL_COVERAGE=Object.freeze({yaw:Object.freeze([-180,180]),pitch:Object.freeze([-90,90])});
export function normalizeSphereScene(raw){
  if(raw.projection!=='equirectangular')throw Error('必須使用真實等距球面素材：'+raw.id);
  const width=Number(raw.width),height=Number(raw.height);
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0)throw Error('球面素材尺寸無效：'+raw.id);
  const coverage=raw.coverage;
  if(!coverage||!equal(coverage.yaw?.[0],-180)||!equal(coverage.yaw?.[1],180)||!equal(coverage.pitch?.[0],-90)||!equal(coverage.pitch?.[1],90))throw Error('缺少完整360°×180°球面覆蓋：'+raw.id);
  const viewFov={horizontal:Number(raw.viewFov?.horizontal),vertical:Number(raw.viewFov?.vertical)};
  if(!equal(viewFov.horizontal,viewFov.vertical)||viewFov.horizontal<45||viewFov.horizontal>130)throw Error('中立方形固定視場不符：'+raw.id);
  if(!equal(raw.yawRange?.[0],-90)||!equal(raw.yawRange?.[1],90)||!equal(raw.pitchRange?.[0],0)||!equal(raw.pitchRange?.[1],60))throw Error('相機±90°／仰視60°契約不符：'+raw.id);
  const centerYaw=Number(raw.centerYaw??0),centerPitch=Number(raw.centerPitch??0);
  if(!Number.isFinite(centerYaw)||Math.abs(centerYaw)>180||!Number.isFinite(centerPitch)||Math.abs(centerPitch)>90)throw Error('原始前向方位無效：'+raw.id);
  return {...raw,width,height,coverage:FULL_COVERAGE,viewFov,yawRange:REQUIRED_YAW,pitchRange:REQUIRED_PITCH,centerYaw,centerPitch};
}
// Formal full-viewport camera: equal focal length on both axes, independent
// of the catalog's square reference image. The 145° long-axis ceiling avoids
// extreme perspective at short/wide (or tall/narrow) device ratios.
export function sphereViewport(scene,width,height,{longAxisLimit=145}={}){
  const aspect=Math.max(1,width)/Math.max(1,height),base=Math.tan(scene.viewFov.horizontal*RAD/2);
  const ratio=Math.max(aspect,1/aspect),short=Math.min(base,Math.tan(longAxisLimit*RAD/2)/ratio);
  return {...scene,viewFov:{horizontal:2*Math.atan(short*Math.max(aspect,1))*DEG,vertical:2*Math.atan(short*Math.max(1/aspect,1))*DEG}};
}
export function boundSpherePose(scene,pose={}){const yaw=Number(pose.yaw)||0,pitch=Number(pose.pitch)||0;return {yaw:clamp(yaw,...scene.yawRange),pitch:clamp(pitch,...scene.pitchRange)}}
export function moveSpherePose(scene,pose,dx,dy,w,h=w){return boundSpherePose(scene,{yaw:pose.yaw-dx/Math.max(w,1)*scene.viewFov.horizontal,pitch:pose.pitch+dy/Math.max(h,1)*scene.viewFov.vertical})}
function rotate(x,y,z,yaw,pitch){
  const a=yaw*RAD,b=pitch*RAD,py=Math.cos(b)*y-Math.sin(b)*z,pz=Math.sin(b)*y+Math.cos(b)*z;
  return [Math.cos(a)*x+Math.sin(a)*pz,py,-Math.sin(a)*x+Math.cos(a)*pz];
}
export function sphereRay(scene,pose,u=0,v=0){
  const p=boundSpherePose(scene,pose),tx=Math.tan(scene.viewFov.horizontal*RAD/2),ty=Math.tan(scene.viewFov.vertical*RAD/2);
  const world=rotate(u*tx,v*ty,1,p.yaw,p.pitch),n=Math.hypot(...world);
  return world.map(x=>x/n);
}
export function sphereSample(scene,pose,u=0,v=0){
  const world=sphereRay(scene,pose,u,v),asset=rotate(...world,scene.centerYaw,scene.centerPitch);
  // At the exact pole, longitude is undefined. Choosing zero is safe because
  // all longitudes refer to the same point and the asset covers all 360°.
  const lon=Math.hypot(asset[0],asset[2])<1e-12?0:Math.atan2(asset[0],asset[2])*DEG,lat=Math.asin(clamp(-asset[1],-1,1))*DEG;
  const worldLon=Math.hypot(world[0],world[2])<1e-12?0:Math.atan2(world[0],world[2])*DEG,worldLat=Math.asin(clamp(-world[1],-1,1))*DEG;
  return {world,worldLon,worldLat,lon,lat,u:(lon+180)/360,v:(90-lat)/180};
}
export function originalPatchUV(scene,world){
  const [x,y,z]=world;if(z<=1e-10)return null;
  const nx=x/z/Math.tan(scene.viewFov.horizontal*RAD/2),ny=y/z/Math.tan(scene.viewFov.vertical*RAD/2);
  if(Math.abs(nx)>1+1e-8||Math.abs(ny)>1+1e-8)return null;
  return {u:clamp((nx+1)/2,0,1),v:clamp((ny+1)/2,0,1)};
}
export function sphereFootprint(scene,pose){
  const corners=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>sphereSample(scene,pose,u,v));
  return {center:sphereSample(scene,pose),corners,top:sphereSample(scene,pose,0,-1),bottom:sphereSample(scene,pose,0,1),fullCoverage:true};
}
