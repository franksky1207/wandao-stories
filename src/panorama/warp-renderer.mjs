// Continuous one-pass image-plane reprojection. WebGL1, no library or 3D scene.
// The visible scene remains a single 2D canvas with separately layered NPC/UI.
const vertexSource=`
attribute vec2 aPosition;
varying vec2 uv;
void main(){gl_Position=vec4(aPosition,0.,1.);uv=vec2(aPosition.x*.5+.5,.5-aPosition.y*.5);}
`;
const fragmentBody=`
varying vec2 uv;
uniform sampler2D image;
uniform vec2 imageSize,centerOrigin,centerSize,pose,pixelsPerDegree,viewFov;
uniform int mode;
const float DEG=.017453292519943295;
void main(){
  vec2 u=uv*2.-1.;
  vec2 source;
  if(mode==1){
    float t=clamp(length(pose)/12.,0.,1.);
    float halfFov=clamp(viewFov.x*.5,1.,80.)*DEG;
    float theta=atan(u.x*tan(halfFov));
    float sx=(mix(u.x,theta/halfFov,t)+1.)*centerSize.x*.5;
    float sh=centerSize.y*mix(1.,cos(theta),t);
    source=centerOrigin+vec2(pose.x*pixelsPerDegree.x,-pose.y*pixelsPerDegree.y)+vec2(sx,(centerSize.y-sh)*.5+uv.y*sh);
  }else{
    vec2 focal=centerSize/(2.*tan(viewFov*.5*DEG));
    vec2 ray=u*centerSize/(2.*focal);
    vec2 angle=pose*DEG;
    float py=cos(angle.y)*ray.y-sin(angle.y),pz=sin(angle.y)*ray.y+cos(angle.y);
    float rx=cos(angle.x)*ray.x+sin(angle.x)*pz,rz=-sin(angle.x)*ray.x+cos(angle.x)*pz;
    source=centerOrigin+centerSize*.5+focal*vec2(rx,py)/max(rz,.000001);
  }
  vec2 texel=clamp(source/imageSize,.5/imageSize,1.-.5/imageSize);
  gl_FragColor=texture2D(image,texel);
}
`;
function compile(gl,type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(message||'投影shader編譯失敗')}
  return sh;
}
export function createWarpRenderer(){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
  if(!gl)throw Error('WebGL不可用');
  let program,vertex,fragment,buffer,texture,priorImage=null,disposed=false;
  const dispose=()=>{if(disposed)return;disposed=true;if(texture)gl.deleteTexture(texture);if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);if(vertex)gl.deleteShader(vertex);if(fragment)gl.deleteShader(fragment);gl.getExtension('WEBGL_lose_context')?.loseContext();canvas.width=canvas.height=1;priorImage=null};
  try{
    const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
    vertex=compile(gl,gl.VERTEX_SHADER,vertexSource);fragment=compile(gl,gl.FRAGMENT_SHADER,'precision '+precision+' float;\n'+fragmentBody);
    program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'投影shader連結失敗');
    gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const locations=Object.fromEntries(['image','imageSize','centerOrigin','centerSize','pose','pixelsPerDegree','viewFov','mode'].map(k=>[k,gl.getUniformLocation(program,k)]));gl.uniform1i(locations.image,0);
    return {canvas,draw(ctx,image,scene,pose,mode,width,height){
      if(disposed||gl.isContextLost())throw Error('WebGL context遺失');
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      gl.useProgram(program);gl.viewport(0,0,width,height);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
      if(priorImage!==image){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);const error=gl.getError();if(error!==gl.NO_ERROR)throw Error('環景紋理載入失敗：'+error);priorImage=image}
      gl.uniform2f(locations.imageSize,scene.width,scene.height);gl.uniform2f(locations.centerOrigin,scene.center.x,scene.center.y);gl.uniform2f(locations.centerSize,scene.center.w,scene.center.h);gl.uniform2f(locations.pose,pose.yaw,pose.pitch);gl.uniform2f(locations.pixelsPerDegree,scene.pxPerYaw,scene.pxPerPitch);gl.uniform2f(locations.viewFov,scene.viewFov.horizontal,scene.viewFov.vertical);gl.uniform1i(locations.mode,mode==='cylindrical'?1:2);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const error=gl.getError();if(error!==gl.NO_ERROR)throw Error('連續投影失敗：'+error);
      ctx.clearRect(0,0,width,height);ctx.drawImage(canvas,0,0,width,height);return 1;
    },dispose,get bytes(){return canvas.width*canvas.height*4+(priorImage?priorImage.naturalWidth*priorImage.naturalHeight*4:0)}};
  }catch(e){dispose();throw e}
}
