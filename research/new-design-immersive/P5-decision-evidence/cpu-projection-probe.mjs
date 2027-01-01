import {performance} from 'node:perf_hooks';
const srcW=1774,srcH=887,rgba=new Uint8ClampedArray(srcW*srcH*4);
for(let i=0;i<rgba.length;i++){rgba[i]=i%251}
const rad=Math.PI/180;
function render(w,h){
 const d=new Uint8ClampedArray(w*h*4),a=w/h,t=Math.tan(110*rad/2),ex=t*Math.max(a,1),ey=t*Math.max(1/a,1),yaw=30*rad,pitch=25*rad,cY=Math.cos(yaw),sY=Math.sin(yaw),cP=Math.cos(pitch),sP=Math.sin(pitch),at=Math.atan2,as=Math.asin,sqrt=Math.sqrt;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const xx=((x+.5)/w*2-1)*ex,yy=((y+.5)/h*2-1)*ey;
  const py=cP*yy-sP,pz=sP*yy+cP,wx=cY*xx+sY*pz,wz=-sY*xx+cY*pz,inv=1/sqrt(wx*wx+py*py+wz*wz);
  let u=(at(wx,wz)/(2*Math.PI)+.5)*srcW-.5,v=(.5-as(Math.min(1,Math.max(-1,-py*inv)))/Math.PI)*srcH-.5;
  const ux=Math.floor(u),x0=(ux+srcW)%srcW,x1=(x0+1)%srcW,ax=u-ux;
  v=Math.max(0,Math.min(srcH-1,v));const y0=Math.floor(v),y1=Math.min(srcH-1,y0+1),ay=v-y0;
  const i=(y*w+x)*4;
  for(let k=0;k<3;k++)d[i+k]=(rgba[(y0*srcW+x0)*4+k]*(1-ax)+rgba[(y0*srcW+x1)*4+k]*ax)*(1-ay)+(rgba[(y1*srcW+x0)*4+k]*(1-ax)+rgba[(y1*srcW+x1)*4+k]*ax)*ay;
  d[i+3]=255;
 }return d;
}
let results=[];for(const [w,h] of [[237,512],[512,237],[473,1024],[1024,473],[1024,720]]){
 render(w,h);let samples=[];for(let i=0;i<7;i++){let t=performance.now();render(w,h);samples.push(performance.now()-t)}
 samples.sort((a,b)=>a-b);results.push({w,h,medianMs:+samples[3].toFixed(2),minMs:+samples[0].toFixed(2),maxMs:+samples[6].toFixed(2)});
}
console.log(JSON.stringify({machine:'isolated Node JS synthetic 1774x887 RGBA; no DOM/Canvas copy/decode; not physical mobile; mathematical feasibility only',results},null,2));
