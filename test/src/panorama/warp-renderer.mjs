// Single-pass real spherical perspective camera. WebGL1, no third-party library.
// The generated all-direction texture and existing original picture are separate
// textures; the high-resolution original is a perspective patch on the world
// sphere, not a stretched overlay or a screen-fixed picture during rotation.
const vertexSource=`
attribute vec2 aPosition;
varying vec2 uv;
void main(){gl_Position=vec4(aPosition,0.,1.);uv=vec2(aPosition.x*.5+.5,.5-aPosition.y*.5);}
`;
const fragmentBody=`
varying vec2 uv;
uniform sampler2D sphereImage,originalImage;
uniform vec2 sphereSize,originalSize,pose,viewFov,centerAngles;
uniform bool patchEnabled;
const float DEG=.017453292519943295;
const float PI=3.141592653589793;
vec3 rotateRay(vec3 r,vec2 degrees){
  vec2 a=degrees*DEG;
  float py=cos(a.y)*r.y-sin(a.y)*r.z,pz=sin(a.y)*r.y+cos(a.y)*r.z;
  return vec3(cos(a.x)*r.x+sin(a.x)*pz,py,-sin(a.x)*r.x+cos(a.x)*pz);
}
vec4 sampleSphere(vec2 coords){
  // Manual horizontal wrap across the ±180° texel seam; WebGL1 NPOT textures
  // stay clamp-to-edge. Latitude is bounded at the actual poles.
  float x=coords.x*sphereSize.x-.5,x0=floor(x),mixX=fract(x);
  float v=clamp(coords.y,.5/sphereSize.y,1.-.5/sphereSize.y);
  vec2 a=vec2((mod(x0,sphereSize.x)+.5)/sphereSize.x,v);
  vec2 b=vec2((mod(x0+1.,sphereSize.x)+.5)/sphereSize.x,v);
  return mix(texture2D(sphereImage,a),texture2D(sphereImage,b),mixX);
}
void main(){
  vec2 extent=tan(viewFov*.5*DEG);
  vec3 world=normalize(rotateRay(vec3((uv*2.-1.)*extent,1.),pose));
  vec3 ray=rotateRay(world,centerAngles);
  float lon=length(ray.xz)<.000001?0.:atan(ray.x,ray.z);
  float lat=asin(clamp(-ray.y,-1.,1.));
  vec4 expanded=sampleSphere(vec2(lon/(2.*PI)+.5,.5-lat/PI));
  if(patchEnabled&&world.z>0.){
    vec2 onOriginal=world.xy/world.z/extent;
    float edge=max(abs(onOriginal.x),abs(onOriginal.y));
    if(edge<=1.){
      // Retain the native original pixels throughout its viewing cone. Only a
      // narrow inside-edge transition may blend with the registered spherical
      // context while moving; at neutral the separate exact original is drawn.
      vec2 patch=clamp(onOriginal*.5+.5,.5/originalSize,1.-.5/originalSize);
      float band=max(.00001,.02*smoothstep(0.,4.,length(pose)));
      float weight=smoothstep(0.,band,1.-edge);
      expanded=mix(expanded,texture2D(originalImage,patch),weight);
    }
  }
  gl_FragColor=expanded;
}
`;
function compile(gl,type,source){
 const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const m=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(m||'球面shader編譯失敗')}return sh;
}
export function createSphereRenderer(){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
 if(!gl)throw Error('WebGL不可用');
 let program,vertex,fragment,buffer,disposed=false;const textures=[],prior=[null,null],textureBytes=[0,0];
 const dispose=()=>{if(disposed)return;disposed=true;for(const t of textures)gl.deleteTexture(t);if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);if(vertex)gl.deleteShader(vertex);if(fragment)gl.deleteShader(fragment);gl.getExtension('WEBGL_lose_context')?.loseContext();canvas.width=canvas.height=1;prior.fill(null);textureBytes.fill(0)};
 try{
  const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
  vertex=compile(gl,gl.VERTEX_SHADER,vertexSource);fragment=compile(gl,gl.FRAGMENT_SHADER,'precision '+precision+' float;\n'+fragmentBody);program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'球面shader連結失敗');
  gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const locations=Object.fromEntries(['sphereImage','originalImage','sphereSize','originalSize','pose','viewFov','centerAngles','patchEnabled'].map(k=>[k,gl.getUniformLocation(program,k)]));
  for(let i=0;i<2;i++){const t=gl.createTexture();textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
  gl.uniform1i(locations.sphereImage,0);gl.uniform1i(locations.originalImage,1);
  // Keep the inactive sampler complete even when no original patch is approved.
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));textureBytes[1]=4;
  function upload(i,image){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);if(prior[i]===image)return;gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);const e=gl.getError();if(e!==gl.NO_ERROR)throw Error('球面紋理載入失敗：'+e);prior[i]=image;textureBytes[i]=image.naturalWidth*image.naturalHeight*4}
  return {canvas,draw(ctx,sphere,original,scene,pose,width,height){
    if(disposed||gl.isContextLost())throw Error('WebGL context遺失');
    if(sphere.naturalWidth!==scene.width||sphere.naturalHeight!==scene.height)throw Error('球面素材實際尺寸與索引不符');
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.useProgram(program);gl.viewport(0,0,width,height);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    upload(0,sphere);const patch=scene.patchApproved===true&&!!original;if(patch)upload(1,original);
    gl.uniform2f(locations.sphereSize,scene.width,scene.height);gl.uniform2f(locations.originalSize,original?.naturalWidth??1,original?.naturalHeight??1);gl.uniform1i(locations.patchEnabled,patch?1:0);gl.uniform2f(locations.pose,pose.yaw,pose.pitch);gl.uniform2f(locations.viewFov,scene.viewFov.horizontal,scene.viewFov.vertical);gl.uniform2f(locations.centerAngles,scene.centerYaw,scene.centerPitch);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const e=gl.getError();if(e!==gl.NO_ERROR)throw Error('球面相機繪製失敗：'+e);
    ctx.clearRect(0,0,width,height);ctx.drawImage(canvas,0,0,width,height);return 1;
  },dispose,get bytes(){return canvas.width*canvas.height*4+textureBytes.reduce((a,b)=>a+b,0)}};
 }catch(e){dispose();throw e}
}
