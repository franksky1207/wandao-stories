// Shared deterministic presentation-only map overlays. Surveyed source pixels
// are clipped from the current decoded tiles; no game data or new map art.
import {MAP_VISUAL_DATA} from './visual-map-data.mjs';
const all=new Map(Object.entries(MAP_VISUAL_DATA));
export const visualDataFor=id=>all.get(id)??{layers:[],effects:[]};
export const visualItems=()=>[...all].flatMap(([mapId,entry])=>[...entry.layers.map(x=>({...x,mapId,category:'occlusion'})),...entry.effects.map(x=>({...x,mapId,category:'ambient'}))]);
export const inView=(box,camera)=>!(box[2]<camera.x||box[0]>camera.x+camera.width||box[3]<camera.y||box[1]>camera.y+camera.height);
export const depthAt=(layer,x)=>Array.isArray(layer.depth)?layer.depth[1]+(layer.depth[3]-layer.depth[1])*Math.max(0,Math.min(1,(x-layer.depth[0])/(layer.depth[2]-layer.depth[0]||1))):layer.depth;
export function relevantLayer(layer,a,camera){
 const [lx,ly,rx,ry]=layer.bounds;
 return inView(layer.bounds,camera)&&a.y<depthAt(layer,a.x)&&a.x+64>=lx&&a.x-64<=rx&&a.y+12>=ly&&a.y-135<=ry;
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const trace=(ctx,poly,project)=>{ctx.beginPath();poly.forEach(([x,y],i)=>{const p=project(x,y);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)});ctx.closePath()};
const boxFor=polygon=>[Math.min(...polygon.map(p=>p[0])),Math.min(...polygon.map(p=>p[1])),Math.max(...polygon.map(p=>p[0])),Math.max(...polygon.map(p=>p[1]))];
const hash=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,2166136261);
function plume(ctx,project,t,origin,seed,limit,alpha,color='218,218,207'){
 let n=0;for(let j=0;j<Math.min(6,limit);j++){
  const f=(t*.33+j*.173+seed*.000001)%1,p=project(origin[0]+f*28+Math.sin(f*5+j)*6,origin[1]-f*78),r=5+f*12;
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'rgba('+color+','+(Math.sin(f*Math.PI)*.14*alpha)+')');g.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);n++;
 }return n;
}
function glow(ctx,project,t,origin,seed,alpha,r=24){
 const p=project(...origin),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'rgba(255,222,126,'+((.2+.07*Math.sin(t*2.2+seed))*alpha)+')');g.addColorStop(1,'rgba(255,193,71,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);return 1;
}
function drawRegion(ctx,e,polygon,project,t,budget,alpha){
 if(budget<=0)return 0;
 const b=boxFor(polygon),[x1,y1,x2,y2]=b,w=x2-x1,h=y2-y1,seed=hash(e.id)%103;
 if(w<1||h<1)return 0;
 ctx.save();trace(ctx,polygon,project);ctx.clip();let n=0;
 const count=Math.min(budget,e.count??7);
 if(e.kind==='water'||e.kind==='shore'){
  ctx.lineCap='round';ctx.lineWidth=1.05;
  for(let j=0;j<count;j++){const f=(t*.22+j*.17+seed*.01)%1,wx=x1+((j*41+seed)%97)/97*w,wy=y1+((j*19+seed)%91)/91*h,p=project(wx+6*Math.sin(f*6.283),wy+3*f);ctx.strokeStyle='rgba(221,248,252,'+(.18*Math.sin(f*Math.PI)*alpha)+')';ctx.beginPath();ctx.ellipse(p.x,p.y,3+f*12,1+f*2,0,0,Math.PI*2);ctx.stroke();n++}
 }else if(e.kind==='waterfall'){
  ctx.lineCap='round';ctx.lineWidth=1.45;
  for(let j=0;j<count;j++){const wx=x1+(j+.5)*w/count,wy=y1-15+(t*69+j*23+seed*13)%(h+34),p=project(wx,wy),q=project(wx-2,wy+18+8*(j%3));ctx.strokeStyle='rgba(222,249,255,'+((.25+.07*Math.sin(j+t))*alpha)+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();n++}
 }else if(e.kind==='fountain'){
  for(let j=0;j<count;j++){const f=(t*.9+j/count)%1,x=(x1+x2)/2+Math.sin(j*2.9)*f*w*.31,y=y2-h*.84*(1-(2*f-1)**2),p=project(x,y);ctx.fillStyle='rgba(228,251,255,'+(.34*Math.sin(Math.PI*f)*alpha)+')';ctx.beginPath();ctx.ellipse(p.x,p.y,1.25,2,0,0,Math.PI*2);ctx.fill();n++}
 }else if(e.kind==='steam'){
  n=plume(ctx,project,t,e.origin??[(x1+x2)/2,y2],seed,count,alpha);
 }else if(e.kind==='glow'||e.kind==='metal'){
  for(const [i,p] of (e.origins??[e.origin??[(x1+x2)/2,(y1+y2)/2]]).entries()){if(n>=budget)break;n+=glow(ctx,project,t,p,seed+i,alpha,e.kind==='metal'?10:18);}
 }else if(e.kind==='foliage'||e.kind==='dapple'){
  for(let j=0;j<count;j++){const f=(t*.11+j*.173+seed*.002)%1,p=project(x1+((j*23+seed)%87)/87*w+f*12,y1+f*h);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(f*7+j)*.6);ctx.fillStyle=e.kind==='dapple'?'rgba(255,246,200,'+(.075*Math.sin(f*Math.PI)*alpha)+')':'rgba(245,235,207,'+(.37*Math.sin(f*Math.PI)*alpha)+')';ctx.beginPath();ctx.ellipse(0,0,e.kind==='dapple'?9:2.1,e.kind==='dapple'?4:1.2,0,0,Math.PI*2);ctx.fill();ctx.restore();n++}
 }else if(e.kind==='cloth'){
  // A moving soft highlight, not rubber distortion of a baked cloth/pole.
  const p=project(x1+((Math.sin(t*.8+seed)+1)/2)*w,y1),q=project(x1+((Math.sin(t*.8+seed)+1)/2)*w,y2);ctx.strokeStyle='rgba(255,250,223,'+(.14*alpha)+')';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();n=1;
 }
 ctx.restore();return n;
}
export function createFormalVisualController({flags=()=>({occlusion:true,ambient:true}),selection=()=>null}={}){
 let metrics={masks:0,effects:0,potential:[],ms:0},samples=[];
 const selected=(id)=>selection()==null||selection()===id;
 return {
  layers:id=>!flags().occlusion?[]:visualDataFor(id).layers.filter(l=>selected(l.candidateId??l.id)),
  drawAmbient({ctx,map,camera,worldToScreen:project,elapsed:t,configuration}){
   if(!flags().ambient||configuration?.density==='fixed'&&!configuration?.comparison)return 0;
   let remaining=40,visibleEffects=0,n=0;
   // Budget is independent of total academy count; prioritize only visible
   // surveyed regions, never load another map or a full texture.
   const alpha=configuration?.time==='night'?.56:configuration?.time==='dusk'?.75:1;
   for(const e of visualDataFor(map.id).effects){if(!selected(e.id)||!inView(e.bounds,camera)||visibleEffects>=6||remaining<=0)continue;visibleEffects++;
    for(const poly of e.polygons){if(remaining<=0)break;if(!inView(boxFor(poly),camera))continue;const used=drawRegion(ctx,e,poly,project,t,remaining,alpha);remaining-=used;n+=used}
   }return n;
  },
  reportFrame(v){metrics=v;samples.push(v.ms);if(samples.length>300)samples.shift()},
  reset(){samples=[];metrics={masks:0,effects:0,potential:[],ms:0}},
  stats(){const a=[...samples].sort((x,y)=>x-y);return {...metrics,samples:a.length,p50:a[Math.floor(a.length*.5)]??0,p95:a[Math.min(a.length-1,Math.floor(a.length*.95))]??0}}
 };
}
