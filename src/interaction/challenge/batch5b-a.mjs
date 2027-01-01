/** C43 analytic descending top contact and C69 growing grid-edge swept contact.
 * Fixed active 20ms tick, no offline route or solver. */
import {createSession} from '../shared/session.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
export const DT=.02,STEP_MS=20;
const clone=structuredClone,EPS=1e-8,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const plat=(id,x,y,half,move=null)=>({id,x,y,half,move});
const jump=(label,look,g,vy,speeds,platforms)=>({label,look,g,vy,speeds,platforms});
const spirit=(x,y,axis,speed,min,max,dir=1,r=.18)=>({x,y,axis,speed,min,max,dir,r});
const pen=(label,look,w,h,spirits,target,ink=null)=>({label,look,w,h,spirits,target,ink});
const fixtures={
'C43-1:04':jump('摺面石階・穩足接力','stone',2,3,[1,1.4,1.5,1.8,2],[plat('起臺',0,0,.5),plat('石階',4,1,.5),plat('終臺',8,1,.5)]),
'C43-1:37':jump('競技雙道・高低接棒','sport',2,3,[1,1.3,1.5,1.8,2],[plat('起臺',0,0,.5),plat('高臺',3.5,.75,.5),plat('終臺',8.1,.25,.55)]),
'C43-2:20':jump('百幕機城・移動接貨臺','machine',2,2,[1,1.25,1.5,1.75,2,2.25,2.5],[plat('起臺',0,0,.5),plat('中繼接貨臺',2,0,.46,{min:2,max:4.2,speed:.5}),plat('終臺',5.4,0,.46,{min:5.4,max:8.4,speed:.7})]),
'C43-2:06':jump('白砂港・漂浮甲板接力','harbor',2,2.7,[1,1.2,1.4,1.5,1.6,1.8,2],[plat('起臺',0,0,.5),plat('漂浮臺',3,.5,.55,{min:3,max:5,speed:.45}),plat('終臺',8.25,.5,.6)]),
'C69-1:33':pen('趕色早市・空框捕色','art',4,4,[spirit(3,1,'y',1,1,3,1,.2)],8),
'C69-1:08':pen('掛影工坊・圈取光域','light',5,4,[spirit(1,2.5,'x',.6,.6,4.4)],8),
'C69-2:27':pen('石織海・雙珠分室','craft',5,4,[spirit(1,1,'y',1,1,3),spirit(4,3,'y',.9,1,3,-1)],{rooms:2,minArea:8},5),
'C69-2:20':pen('百幕機城・清掃區分室','machine',6,5,[spirit(1,2.5,'x',.28,.5,4.5),spirit(3,2,'y',.8,.5,4.5),spirit(4.8,1,'y',.65,.5,4.5)],{rooms:3,minArea:10},10)
};
export const listFixtures=()=>Object.keys(fixtures);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export function getFixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key,gameId:key.split('-')[0]};}if(!fixtures[key])throw Error('題材不存在');return clone({...fixtures[key],key,gameId:key.split('-')[0]});}
const event=(s,accepted,text,kind='action')=>({...s,eventId:s.eventId+1,last:{accepted,text,kind}});
const done=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
const pt=(x,y)=>[x,y],eq=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1],pkey=p=>p.join(',');
const ekey=(a,b)=>[pkey(a),pkey(b)].sort().join('|');
const edgeCoords=k=>k.split('|').map(x=>x.split(',').map(Number));
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const within=(f,p)=>p[0]>=0&&p[0]<=f.w&&p[1]>=0&&p[1]<=f.h;
const cellId=(f,x,y)=>x>=0&&x<f.w&&y>=0&&y<f.h?y*f.w+x:-1;
function adjacentCells(f,a,b){if(a[0]===b[0]){const x=a[0],y=Math.min(a[1],b[1]);return [cellId(f,x-1,y),cellId(f,x,y)];}const x=Math.min(a[0],b[0]),y=a[1];return [cellId(f,x,y-1),cellId(f,x,y)];}
function outerWalls(f){const out=[];for(let x=0;x<f.w;x++)for(const y of [0,f.h])out.push(ekey([x,y],[x+1,y]));for(let y=0;y<f.h;y++)for(const x of [0,f.w])out.push(ekey([x,y],[x,y+1]));return out;}
export function platformX(p,t){if(!p.move)return p.x;const m=p.move,span=m.max-m.min,d=(t*m.speed)%(2*span);return m.min+(d<=span?d:2*span-d);}
function initJump(f){return {status:'active',started:false,tick:0,x:f.platforms[0].x,y:f.platforms[0].y,support:0,offset:0,stableUntil:0,landed:[0],speed:f.speeds[Math.floor(f.speeds.length/2)],flight:null,eventId:0,last:null,result:null,landings:[]};}
function stepJump(f,s){
 let n={...s,tick:s.tick+1},t=n.tick*DT;
 if(s.support!==null){
  const p=f.platforms[s.support];n.x=platformX(p,t)+s.offset;n.y=p.y;
  if(n.tick===s.stableUntil){
   n=event(n,true,p.id+'已站穩。'+(s.support===f.platforms.length-1?'接力完成！':'可再次起跳。'),'land');
   if(s.support===f.platforms.length-1&&s.landed.length===f.platforms.length)return done(n,true,'依序落足所有必要平台，並在終臺站穩。');
  }return n;
 }
 const a=s.flight,age=t-a.t0,oldAge=s.tick*DT-a.t0;
 n.x=a.x+a.vx*age;n.y=a.y+f.vy*age-.5*f.g*age*age;
 // Exact downward crossing of each platform top; compare real relative position at that instant.
 const hits=[];
 for(let i=0;i<f.platforms.length;i++){
  const p=f.platforms[i],disc=f.vy*f.vy-2*f.g*(p.y-a.y);if(disc<0)continue;
  const tau=(f.vy+Math.sqrt(disc))/f.g;
  if(tau>oldAge+EPS&&tau<=age+EPS){
   const when=a.t0+tau,x=a.x+a.vx*tau,px=platformX(p,when);
   if(Math.abs(x-px)<=p.half+EPS)hits.push({i,when,x,px});
  }
 }
 hits.sort((a,b)=>a.when-b.when||a.i-b.i);
 if(hits.length){
  const hit=hits[0],p=f.platforms[hit.i],expected=s.landed.length;
  if(hit.i!==expected&&hit.i!==expected-1)return done(event(n,false,'跳過必要平台，接力順序不合法。','fall'),false,'未依序落足 '+f.platforms[expected]?.id+'。');
  const offset=hit.x-hit.px,landed=hit.i===expected?[...s.landed,hit.i]:s.landed;
  return event({...n,support:hit.i,offset,x:platformX(p,t)+offset,y:p.y,flight:null,stableUntil:n.tick+15,landed,landings:[...s.landings,{platform:hit.i,time:hit.when,x:hit.x,center:hit.px,offset}]},true,'腳底下降時進入 '+p.id+' 有效落足區，正在站穩。','land');
 }
 if(n.y<-1.1||n.x>10.8)return done(event(n,false,'腳底下降後未進入任何有效落足區。','fall'),false,'跳躍落空，沒有踩到下一個必要平台。請比較水平速度、平台高度與移動位置，再免費重試。');
 return n;
}
function reduceJump(f,s,a){
 if(a.type==='start')return s.started?s:{...s,started:true};
 if(a.type==='speed'){
  if(!f.speeds.includes(a.value))return s;
  if(s.support===null)return event(s,false,'已離臺，空中不能改變這次跳躍速度。','refuse');
  return event({...s,speed:a.value},true,'水平速度 '+a.value+'；起跳後不能改。');
 }
 if(a.type==='jump'){
  if(s.support===null)return event(s,false,'還在空中，必須真正落足才能再跳。','refuse');
  if(s.tick<s.stableUntil)return event(s,false,'剛落足，需先站穩才能再跳。','refuse');
  return event({...s,started:true,flight:{x:s.x,y:s.y,vx:s.speed,t0:s.tick*DT},support:null},true,'已起跳，以選定速度向右前進。','jump');
 }
 return s;
}
// C69 geometry. Existing walls are grid edges; only unfilled, adjacent two cells may receive a new edge.
function initPen(f){return {status:'active',started:false,tick:0,drawTick:0,walls:outerWalls(f),covered:[],spirits:f.spirits.map((x,i)=>({...x,id:i+1})),at:null,drawing:null,trail:[],path:[],inkUsed:0,eventId:0,last:null,result:null,closures:[]};}
export function safeVertex(s,p){return s.walls.some(k=>edgeCoords(k).some(v=>eq(v,p)));}
function edgeAllowed(f,s,a,b){
 if(!within(f,b)||s.walls.includes(ekey(a,b)))return false;
 const cells=adjacentCells(f,a,b);
 return cells.every(id=>id>=0&&!s.covered.includes(id));
}
function allowedNext(f,s,dir,from){const to=plus(from,dirs[dir]);return edgeAllowed(f,s,from,to)&&!s.path.some(p=>eq(p,to));}
export function rooms(f,s){
 const active=new Set(Array.from({length:f.w*f.h},(_,i)=>i).filter(i=>!s.covered.includes(i))),walls=new Set(s.walls),out=[];
 while(active.size){const first=active.values().next().value,q=[first];active.delete(first);
  for(let k=0;k<q.length;k++){const i=q[k],x=i%f.w,y=Math.floor(i/f.w);
   for(const [nx,ny,a,b]of [[x-1,y,[x,y],[x,y+1]],[x+1,y,[x+1,y],[x+1,y+1]],[x,y-1,[x,y],[x+1,y]],[x,y+1,[x,y+1],[x+1,y+1]]]){
    const j=cellId(f,nx,ny);if(active.has(j)&&!walls.has(ekey(a,b))){active.delete(j);q.push(j);}
   }
  }
  const ids=s.spirits.filter(v=>q.includes(cellId(f,clamp(Math.floor(v.x),0,f.w-1),clamp(Math.floor(v.y),0,f.h-1)))).map(v=>v.id);
  out.push({cells:q,ids});
 }
 return out;
}
// A spirit is axis-constrained with declared bounds; new real walls shorten motion via radius-aware reflection.
function moveSpirit(f,s,v){
 const axis=v.axis,other=axis==='x'?'y':'x',pos=v[axis],fixed=v[other];let lo=v.min,hi=v.max;
 for(const k of s.walls){const [a,b]=edgeCoords(k),i=axis==='x'?0:1,j=1-i;
  if(a[i]!==b[i]||fixed<Math.min(a[j],b[j])-EPS||fixed>Math.max(a[j],b[j])+EPS)continue;
  const wall=a[i];if(wall<=pos+EPS)lo=Math.max(lo,wall+v.r);if(wall>=pos-EPS)hi=Math.min(hi,wall-v.r);
 }
 // Positive radius from all impermeable boundaries, range values themselves are center limits.
 let vv=v.speed*v.dir,end=pos+vv*DT,t=DT;
 const seg=[];
 if(end>hi+EPS||end<lo-EPS){const boundary=vv>0?hi:lo;t=clamp((boundary-pos)/vv,0,DT);seg.push({from:pos,velocity:vv,start:0,end:t});end=boundary-vv*(DT-t);seg.push({from:boundary,velocity:-vv,start:t,end:DT});vv=-vv;}
 else seg.push({from:pos,velocity:vv,start:0,end:DT});
 return {next:{...v,[axis]:clamp(end,lo,hi),dir:vv>=0?1:-1},segments:seg.map(a=>({t0:a.start,t1:a.end,p0:axis==='x'?[a.from,fixed]:[fixed,a.from],vel:axis==='x'?[a.velocity,0]:[0,a.velocity]}))};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(a,b)=>[a[0]*b,a[1]*b];
function minSq(a,b,l,h){const vv=dot(b,b),t=vv?clamp(-dot(a,b)/vv,l,h):l,v=plus(a,mul(b,t));return dot(v,v);}
/** Exact minimum distance of moving center to static or growing axis-aligned segment.
 * center segment p(t)=p0+vel*(t-t0); line from A in unit direction D, length len0+grow*t.
 * Piecewise linear projection clamps at each endpoint; quadratic minimum per subinterval.
 */
export function sweptContact(seg,A,D,len0,grow,r){
 const origin=sub(sub(seg.p0,mul(seg.vel,seg.t0)),A),normal=[-D[1],D[0]];
 const u=dot(origin,D),du=dot(seg.vel,D),z=dot(origin,normal),dz=dot(seg.vel,normal);
 const bounds=[seg.t0,seg.t1];
 for(const [c,m] of [[u,du],[u-len0,du-grow]])if(Math.abs(m)>EPS){const t=-c/m;if(t>seg.t0+EPS&&t<seg.t1-EPS)bounds.push(t);}
 bounds.sort((a,b)=>a-b);
 for(let i=0;i<bounds.length-1;i++){const l=bounds[i],h=bounds[i+1],mid=(l+h)/2,proj=u+du*mid,len=len0+grow*mid;
  const au=proj<0?u:proj>len?u-len0:0,bu=proj<0?du:proj>len?du-grow:0;
  if(minSq([au,z],[bu,dz],l,h)<=r*r+EPS)return true;
 }
 return false;
}
const EDGE_TICKS=25;
function finishFence(f,s){
 const walls=[...new Set([...s.walls,...s.trail])],n={...s,walls,drawing:null,path:[],trail:[],at:s.at},regions=rooms(f,n);
 const newCovered=f.ink===null?regions.filter(r=>!r.ids.length).flatMap(r=>r.cells):[];
 const covered=[...new Set([...n.covered,...newCovered])],out=event({...n,covered,closures:[...s.closures,{tick:s.tick,wallCount:walls.length,covered:covered.length,rooms:regions.map(r=>({area:r.cells.length,ids:r.ids}))}]},true,f.ink===null?'封線成功，新覆蓋 '+newCovered.length+' 格。':'封線成功，現在有 '+regions.length+' 個活動區。','close');
 if(f.ink===null&&covered.length>=f.target)return done(out,true,'已合法覆蓋 '+covered.length+'/'+f.target+' 格，游靈未碰到未閉墨線。');
 if(f.ink!==null){
  if(regions.length===f.target.rooms&&regions.every(r=>r.ids.length===1&&r.cells.length>=f.target.minArea))return done(out,true,'已形成 '+regions.length+' 個房區，每房一靈且面積符合要求。');
  if(out.inkUsed>=f.ink*EDGE_TICKS)return done(out,false,'墨已用完，但房區數量／每房游靈／面積仍未達成，可免費重試。');
 }
 return out;
}
function beginEdge(f,s,dir,from){
 if(!allowedNext(f,s,dir,from))return null;
 if(f.ink!==null&&s.inkUsed+EDGE_TICKS>f.ink*EDGE_TICKS)return null;
 return {...s,drawing:{from:[...from],to:plus(from,dirs[dir]),dir,queued:null,progress:0}};
}
function stepPen(f,s){
 // Planning at a safe vertex is frozen; only the open stroke consumes effective drawing time.
 if(!s.drawing)return s;
 const d=s.drawing,D=dirs[d.dir],len=d.progress/EDGE_TICKS,moves=s.spirits.map(v=>moveSpirit(f,s,v)),n={...s,tick:s.tick+1,drawTick:s.drawTick+1,inkUsed:s.inkUsed+1,spirits:moves.map(m=>m.next),drawing:{...d,progress:d.progress+1}};
 const hit=moves.find((m,i)=>m.segments.some(seg=>{
  const r=s.spirits[i].r;
  if(sweptContact(seg,d.from,D,len,2,r))return true;
  return s.trail.some(k=>{const [a,b]=edgeCoords(k),u=sub(b,a);return sweptContact(seg,a,u,1,0,r);});
 }));
 if(hit)return done(event(n,false,'游靈碰到未閉墨線或筆頭。','hit'),false,'第 '+hit.next.id+' 號游靈碰到未閉墨線；碰觸優先於封線，這筆未成立。可免費重試。');
 if(n.drawing.progress<EDGE_TICKS)return n;
 const to=d.to,trail=[...s.trail,ekey(d.from,to)],path=[...s.path,to],arrived={...n,at:to,trail,path};
 if(safeVertex(s,to))return finishFence(f,arrived);
 const requested=d.queued??d.dir,next=beginEdge(f,arrived,requested,to);
 if(next)return next;
 // Queued illegal turn falls back to continuing when legal, no artificial pen stop.
 if(d.queued&&d.queued!==d.dir){const fallback=beginEdge(f,arrived,d.dir,to);if(fallback)return event(fallback,false,'下一格的轉向不合法，繼續原方向。','refuse');}
 return done(event(arrived,false,'未閉墨線已無合法續行方向或墨不足。','hit'),false,'畫線尚未封閉，無法合法繼續（撞牆、碰自身線或墨不足）。這局未通過，可免費重試。');
}
function reducePen(f,s,a){
 if(a.type==='select'){
  if(s.drawing)return event(s,false,'正在畫線，不能瞬移筆頭。','refuse');
  if(!Array.isArray(a.point)||!within(f,a.point)||!safeVertex(s,a.point))return event(s,false,'請點外框或已完成牆的格點。','refuse');
  return event({...s,at:[...a.point]},true,'已選起點 ('+a.point.join(',')+')，選方向開始畫線。');
 }
 if(a.type==='direction'&&dirs[a.dir]){
  if(s.drawing){const d=s.drawing,from=d.to;
   if(!edgeAllowed(f,s,from,plus(from,dirs[a.dir]))||s.path.some(p=>eq(p,plus(from,dirs[a.dir])))||eq(plus(from,dirs[a.dir]),d.from))return event(s,false,'該方向會碰牆或回到未乾線，不能轉。','refuse');
   return event({...s,drawing:{...d,queued:a.dir}},true,'已預約下一格點的轉向。');
  }
  if(!s.at||!safeVertex(s,s.at))return event(s,false,'先選安全邊界上的格點。','refuse');
  const n=beginEdge(f,{...s,path:[s.at],trail:[],started:true},a.dir,s.at);
  return n?event(n,true,'正在沿格邊畫線，碰到安全邊界就封線。','draw'):event(s,false,'這方向不是兩個活動格之間的未封格邊，或墨量不足。','refuse');
 }
 return s;
}
export function initialState(f){return f.gameId==='C43'?initJump(f):initPen(f);}
export function advance(f,s,tick){
 if(s.status!=='active'||!Number.isInteger(tick)||tick<=s.tick)return s;
 let n=s;while(n.status==='active'&&n.tick<tick){const next=f.gameId==='C43'?(n.started?stepJump(f,n):n):stepPen(f,n);if(next===n)break;n=next;}return n;
}
export function reduce(f,s,a){if(s.status!=='active')return s;if(a.type==='advance')return advance(f,s,a.tick);return f.gameId==='C43'?reduceJump(f,s,a):reducePen(f,s,a);}
const css=`.b5b{box-sizing:border-box;color:#fff1d4;background:radial-gradient(ellipse at top,#4a5952,#243c41 65%,#172c35);border:1px solid #ab9868;border-radius:12px;padding:8px;font:14px system-ui}.b5b *{box-sizing:border-box}.b5b [hidden]{display:none!important}.b5b header{display:flex;justify-content:space-between;align-items:center;color:#f6dba2;border-bottom:1px solid #9d885a;padding:3px 0 8px}.b5b header strong{font-size:17px}.b5b-layout{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:8px;margin-top:8px;align-items:start}.b5b-board{display:block;width:100%;height:auto;background:#23384a;border:3px double #c9ac73;border-radius:8px;max-width:650px;touch-action:none}.b5b-pen .b5b-board{max-width:370px;margin:auto}.b5b-panel{display:grid;gap:6px}.b5b-status,.b5b-info{padding:7px;border-radius:6px;background:#182e35;line-height:1.45;margin:0}.b5b-status{border-left:4px solid #83b998;min-height:45px}.b5b-status.bad{color:#ffd1bf;border-color:#f08c83}.b5b-status.good{color:#eeffcc;border-color:#c6e58c}.b5b button{min-height:40px;padding:7px;background:linear-gradient(#50685e,#263c44);color:#fff1d1;border:1px solid #ad9765;border-radius:7px;font:700 14px system-ui;cursor:pointer;touch-action:manipulation}.b5b button:disabled{opacity:.55;cursor:default}.b5b button:focus-visible,.b5b [role=button]:focus{outline:2px solid #ffebbd}.b5b .primary{background:linear-gradient(#c39759,#775329);border-color:#f3d28e}.b5b .chosen{background:#557756;border-color:#d9efad}.b5b-speed,.b5b-controls,.b5b-buttons{display:flex;flex-wrap:wrap;gap:4px}.b5b-controls button,.b5b-buttons button{flex:1}.b5b-speed button{flex:1;min-width:48px}.b5b-direction{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.b5b-direction [data-id=up]{grid-column:2}.b5b-direction [data-id=left]{grid-column:1}.b5b-direction [data-id=down]{grid-column:2}.b5b-direction [data-id=right]{grid-column:3}.b5b-tiny{font-size:12px;color:#dedbc9;margin:0;line-height:1.4}.b5b-board text{paint-order:stroke;stroke:#1b2d36;stroke-width:2px;stroke-linejoin:round}.b5b-board [role=button]{cursor:pointer}.b5b-board [role=button]:hover{fill:#ffe3a1!important}@media(max-width:590px) and (orientation:portrait){.b5b-layout{grid-template-columns:1fr;gap:5px}.b5b-pen .b5b-board{max-width:335px}.b5b-panel{gap:4px}.b5b button{min-height:40px}.b5b-status{min-height:38px}}@media(max-height:580px) and (orientation:landscape){.b5b-layout{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:5px}.b5b-pen .b5b-board{max-width:280px;max-height:250px}.b5b button{min-height:34px;padding:4px}.b5b-panel{gap:4px}}`;
const btn=(act,label,id='',extra='')=>'<button type="button" data-action="'+act+'" '+(id?'data-id="'+id+'" ':'')+extra+'>'+label+'</button>';
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const X=x=>42+x*54,Y=y=>215-y*78;
function jumpSvg(f,s){
 const theme={stone:['#30495a','#91a6a5'],sport:['#574556','#cdb57c'],machine:['#243e48','#b6ae85'],harbor:['#315e68','#80b0b0']}[f.look];
 let out='<defs><linearGradient id="b5b-sky" x2="0" y2="1"><stop stop-color="'+theme[0]+'"/><stop offset="1" stop-color="#162d39"/></linearGradient><linearGradient id="b5b-plat" x2="0" y2="1"><stop stop-color="'+theme[1]+'"/><stop offset=".3" stop-color="#667b77"/><stop offset="1" stop-color="#344b51"/></linearGradient></defs><rect width="650" height="310" fill="url(#b5b-sky)"/><circle cx="565" cy="45" r="28" fill="#efd2a0" opacity=".32"/><path d="M0 194L85 110 165 173 247 107 350 163 450 96 540 168 650 115V310H0Z" fill="#79908d" opacity=".17"/>';
 for(let x=0;x<=10;x++)out+='<path d="M'+X(x)+' 24V270" stroke="#9cb5b2" stroke-opacity=".12"/><text x="'+X(x)+'" y="285" text-anchor="middle" fill="#d8e5d4" font-size="14">'+x+'</text>';
 for(let y=0;y<=2;y++)out+='<path d="M15 '+Y(y)+'H635" stroke="#a6b9b3" stroke-opacity=".15"/><text x="13" y="'+(Y(y)-4)+'" fill="#d8e5d4" font-size="14">'+y+'</text>';
 f.platforms.forEach((p,i)=>{const x=X(platformX(p,s.tick*DT)),y=Y(p.y),w=p.half*54;
  if(p.move)out+='<path d="M'+X(p.move.min)+' '+(y+22)+'H'+X(p.move.max)+'" stroke="#d6b77c" stroke-width="3" stroke-dasharray="5 4"/><circle cx="'+X(p.move.min)+'" cy="'+(y+22)+'" r="3" fill="#d6b77c"/><circle cx="'+X(p.move.max)+'" cy="'+(y+22)+'" r="3" fill="#d6b77c"/>';
  out+='<rect x="'+(x-w-8)+'" y="'+y+'" width="'+(2*w+16)+'" height="15" rx="3" fill="url(#b5b-plat)" stroke="#d8bd8b"/><path d="M'+(x-w)+' '+y+'H'+(x+w)+'" stroke="'+(s.landed.includes(i)?'#a5e2a9':'#ffdc86')+'" stroke-width="4"/><text x="'+x+'" y="'+(y-7)+'" text-anchor="middle" font-size="17" fill="#fff0be">'+(i===0?'起臺':i+' '+p.id)+(s.landed.includes(i)?' ✓':'')+'</text>';
 });
 const x=X(s.x),y=Y(s.y);
 out+='<g transform="translate('+x+' '+y+')"><ellipse cx="0" cy="2" rx="11" ry="3" fill="#132a35" opacity=".5"/><path d="M-8 -16Q-19 -8 -12 -3L0 -8 12 -3Q19 -8 8 -16Z" fill="#9f5c42" stroke="#f5bc6d" stroke-width="1.3"/><path d="M-7 -18L8 -18 12 -8 -10 -8Z" fill="#436e85" stroke="#bce1de"/><circle cx="0" cy="-24" r="7" fill="#e5c69f" stroke="#795d44"/><path d="M-9 -26L-1 -34 9 -26Z" fill="#4b526e" stroke="#cfd9e6"/><circle cx="7" cy="-17" r="4" fill="#ffdb7a" stroke="#845329"/><path d="M-5 -8L-7 0M5 -8L7 0" stroke="#f7e5c0" stroke-width="3" stroke-linecap="round"/></g>';
 return out;
}
const G=46,off=20,gx=x=>off+x*G,gy=y=>off+y*G;
function line(a,b,color,width,dash=''){return '<path d="M'+gx(a[0])+' '+gy(a[1])+'L'+gx(b[0])+' '+gy(b[1])+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" fill="none" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';}
function penSvg(f,s){
 const w=f.w*G+2*off,h=f.h*G+2*off,theme={art:['#293a54','#7a5797','#dfb6f5'],light:['#243f4a','#397869','#b8f9cf'],craft:['#493d49','#716455','#ffe1a3'],machine:['#29444a','#52715f','#e8c992']}[f.look];
 let out='<defs><linearGradient id="b5b-canvas" x2="1" y2="1"><stop stop-color="'+theme[0]+'"/><stop offset="1" stop-color="#142b36"/></linearGradient><pattern id="b5b-ornament" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 8L38 23 23 38 8 23Z" fill="none" stroke="'+theme[2]+'" stroke-opacity=".4"/><circle cx="23" cy="23" r="4" fill="'+theme[2]+'" opacity=".5"/></pattern></defs><rect width="'+w+'" height="'+h+'" fill="url(#b5b-canvas)"/>';
 const rs=rooms(f,s),fills=['#769f92','#6d819f','#997b61','#876e9a'];
 for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const id=cellId(f,x,y),covered=s.covered.includes(id),r=rs.findIndex(r=>r.cells.includes(id));out+='<rect x="'+gx(x)+'" y="'+gy(y)+'" width="'+G+'" height="'+G+'" fill="'+(covered?theme[1]:fills[Math.max(r,0)%fills.length])+'" fill-opacity="'+(covered?.85:.17)+'" stroke="#9ebbb0" stroke-opacity=".36" stroke-width="1"/>';if(covered)out+='<rect x="'+gx(x)+'" y="'+gy(y)+'" width="'+G+'" height="'+G+'" fill="url(#b5b-ornament)"/>';}
 for(const k of s.walls){const [a,b]=edgeCoords(k);out+=line(a,b,'#2a3540',8)+line(a,b,'#e6c687',4);}
 for(const k of s.trail){const [a,b]=edgeCoords(k);out+=line(a,b,'#fff5b1',5,'7 3');}
 if(s.drawing){const d=s.drawing,n=d.progress/EDGE_TICKS,head=plus(d.from,mul(dirs[d.dir],n));out+=line(d.from,head,'#fff5b1',5,'7 3')+'<circle cx="'+gx(head[0])+'" cy="'+gy(head[1])+'" r="6" fill="#ffffe1" stroke="#e2b95b" stroke-width="2"/>';}
 for(const v of s.spirits){const x=gx(v.x),y=gy(v.y),r=v.r*G;if(f.ink!==null){const d=v.dir*19,dx=v.axis==='x'?d:0,dy=v.axis==='y'?d:0;out+='<path d="M'+x+' '+y+'l'+dx+' '+dy+'" stroke="#fff4cb" stroke-width="2.5" stroke-dasharray="3 2" pointer-events="none"/><text x="'+(x+dx*1.15)+'" y="'+(y+dy*1.15+4)+'" fill="#fff4cb" text-anchor="middle" font-size="16" pointer-events="none">'+(v.axis==='x'?(v.dir>0?'→':'←'):(v.dir>0?'↓':'↑'))+'</text>';}out+='<g transform="translate('+x+' '+y+')"><circle r="'+(r+3)+'" fill="'+theme[2]+'" opacity=".22"/><circle r="'+r+'" fill="'+theme[2]+'" stroke="#ffffdb" stroke-width="1.5"/><path d="M-'+(r*.65)+' 4Q0 -'+(r*.6)+' '+(r*.65)+' 4" stroke="#41626a" stroke-width="1.5" fill="none"/><text x="0" y="3" font-size="9" text-anchor="middle" fill="#ffffff">'+v.id+'</text></g>';}
 if(!s.drawing&&s.status==='active')for(let x=0;x<=f.w;x++)for(let y=0;y<=f.h;y++)if(safeVertex(s,[x,y])){
  const selected=eq(s.at,[x,y]);out+='<circle cx="'+gx(x)+'" cy="'+gy(y)+'" r="14" fill="transparent" role="button" tabindex="0" aria-label="安全起點 '+x+'，'+y+'" data-point="'+x+','+y+'"/><circle cx="'+gx(x)+'" cy="'+gy(y)+'" r="'+(selected?7:3)+'" fill="'+(selected?'#a9f4cf':'#e8d19b')+'" pointer-events="none" stroke="#1d2f3b"/>';
 }
 return out;
}
function mountGame(gameId,{container,config,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=getFixture(versionId+':'+academyId,config),isJump=gameId==='C43',el=document.createElement('section');el.className='b5b '+(isJump?'b5b-jump':'b5b-pen');el.tabIndex=0;
 const w=isJump?(f.platforms.length===2?440:650):f.w*G+2*off,h=isJump?310:f.h*G+2*off;
 el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span data-stat="time">0.0 秒</span></header><div class="b5b-layout"><svg class="b5b-board" viewBox="0 0 '+w+' '+h+'" tabindex="0" aria-label="'+(isJump?'接力平台與角色':'格邊封界、游靈及安全起點')+'"></svg><div class="b5b-panel"><p class="b5b-info"></p><p class="b5b-status" role="status" aria-live="polite"></p>'+(isJump?'<div class="b5b-speed">'+f.speeds.map(v=>btn('speed',v.toFixed(2),String(v))).join('')+'</div><div class="b5b-buttons">'+btn('start','開始觀察')+btn('jump','起跳','','class="primary"')+'</div><p class="b5b-tiny">速度為水平距離／秒；起跳向上速度 '+f.vy+'、重力 '+f.g+'。金線為有效落足區；綠線表示已踏足。</p>':'<div class="b5b-direction">'+btn('direction','↑ 上','up')+btn('direction','← 左','left')+btn('direction','↓ 下','down')+btn('direction','右 →','right')+'</div><p class="b5b-tiny">點金色牆上的格點，再選方向。每格0.5秒，畫線途中可預約下一格點轉向；'+(f.ink!==null?'淡黃箭頭＝游靈目前方向（畫線時會沿牆反射）；':'')+'虛線未閉、金線已封。</p>')+'<div class="b5b-controls">'+btn('pause','暫停')+btn('resume','繼續','','hidden')+btn('reset','免費重試')+'</div></div></div>';
 container.append(el);const board=el.querySelector('.b5b-board'),status=el.querySelector('.b5b-status'),info=el.querySelector('.b5b-info'),act=id=>el.querySelector('[data-action='+id+']');
 let eventId=0,announced=false,raf=null,disposed=false,baseElapsed=null,baseTick=0,lastDrawing=false,renderKey='';
 function render(s){if(s.status==='idle')return;const complete=s.status==='complete',blocked=complete||s.paused;
  const active= isJump?s.started:!!s.drawing;
  if(!isJump&&lastDrawing&&!s.drawing)baseElapsed=null;lastDrawing=!!s.drawing;
  const key=isJump?JSON.stringify([s.tick,s.x,s.y,s.landed,s.status,s.speed]):JSON.stringify([s.tick,s.at,s.drawing,s.walls,s.covered,s.status]);
  if(key!==renderKey){renderKey=key;board.innerHTML=isJump?jumpSvg(f,s):penSvg(f,s);}
  el.querySelector('[data-stat=time]').textContent=(s.tick*DT).toFixed(1)+' 秒'+(s.paused?'（暫停）':'');
  if(isJump){const index=Math.min(s.landed.length,f.platforms.length-1),goal=f.platforms[index];
   const px=platformX(goal,s.tick*DT),disc=f.vy*f.vy-2*f.g*(goal.y-s.y),duration=s.support!==null&&disc>=0?(f.vy+Math.sqrt(disc))/f.g:null;
   info.textContent='已落足 '+Math.max(0,s.landed.length-1)+'/'+(f.platforms.length-1)+'｜'+(complete?(s.result.success?'已完成終臺':'本局已結束；'+s.result.reason):'下一臺 '+goal.id+'：可踩範圍 '+(px-goal.half).toFixed(2)+'～'+(px+goal.half).toFixed(2)+'，高度 '+goal.y+(goal.move?'｜移動 '+goal.move.min+'～'+goal.move.max+'、'+goal.move.speed+'／秒':'')+(duration!==null?'｜落到該高度約 '+duration.toFixed(2)+' 秒':'')+'｜速度 '+s.speed);
   for(const b of el.querySelectorAll('[data-action=speed]')){b.disabled=blocked;b.classList.toggle('chosen',Number(b.dataset.id)===s.speed);b.setAttribute('aria-pressed',String(Number(b.dataset.id)===s.speed));}
   act('start').hidden=s.started||complete;act('start').disabled=blocked;act('jump').disabled=blocked;
  }else{
   const r=rooms(f,s);info.textContent=f.ink===null?'覆蓋 '+s.covered.length+'/'+f.target+' 格｜活動區 '+r.length:'房區 '+r.length+'/'+f.target.rooms+'｜墨 '+Math.max(0,f.ink-s.inkUsed/EDGE_TICKS).toFixed(1)+'/'+f.ink+'（餘 '+Math.max(0,Math.floor((f.ink*EDGE_TICKS-s.inkUsed)/EDGE_TICKS))+' 完整格）｜'+r.map((v,i)=>'區'+(i+1)+':'+v.cells.length+'格／'+v.ids.length+'靈').join('、');
   info.textContent+='｜游靈 '+s.spirits.map(v=>v.id+'號'+(v.axis==='x'?(v.dir>0?'→':'←'):(v.dir>0?'↓':'↑'))+v.speed+'/秒').join('、');
   for(const b of el.querySelectorAll('[data-action=direction]')){b.disabled=blocked;b.classList.toggle('chosen',s.drawing?.queued===b.dataset.id||(!s.drawing?.queued&&s.drawing?.dir===b.dataset.id));}
  }
  act('pause').hidden=blocked;act('pause').disabled=!active;act('resume').hidden=!s.paused;
  const msg=s.paused?'已暫停，有效時間凍結。':complete?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??(isJump?'先選速度；可直接起跳，或開始觀察移動臺。':'先點安全邊界格點，再選方向。游靈碰到未閉線即失敗。');
  status.className='b5b-status '+(complete?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');if(status.textContent!==msg)status.textContent=msg;
  if(s.eventId!==eventId){eventId=s.eventId;if(!complete&&s.last)playSound(s.last.accepted?'interaction':'error');}
  if(complete&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId,versionId,academyId});}
 }
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{gameplayId:gameId,versionId,academyId},onChange:render});
 function sync(){const s=session.getState();if(s.status==='active'&&!s.paused&&baseElapsed!==null){const tick=baseTick+Math.floor((s.elapsedMs-baseElapsed)/STEP_MS);if(tick>s.tick)session.dispatch({type:'advance',tick});}}
 function frame(){if(disposed)return;sync();if(session.getState().status!=='complete')raf=requestAnimationFrame(frame);else raf=null;}
 const run=()=>{if(raf===null)raf=requestAnimationFrame(frame);};
 function reset(){if(raf!==null)cancelAnimationFrame(raf);raf=null;baseElapsed=null;baseTick=0;lastDrawing=false;eventId=0;announced=false;renderKey='';onReset();session.reset();run();}
 function dispatch(a){
  sync();if(a.type==='reset')return reset();if(a.type==='pause')return session.pause();if(a.type==='resume')return session.resume();
  const before=session.getState();session.dispatch(a);const after=session.getState();
  const was=isJump?before.started:!!before.drawing,now=isJump?after.started:!!after.drawing;
  if(!was&&now){baseElapsed=after.elapsedMs;baseTick=after.tick;if(innerWidth<=590||innerHeight<=580)el.scrollIntoView({block:'start',behavior:'instant'});}
  run();
 }
 session.listen(el,'click',e=>{const p=e.target.closest('[data-point]');if(p&&!session.getState().paused){dispatch({type:'select',point:p.dataset.point.split(',').map(Number)});return;}
  const b=e.target.closest('[data-action]');if(!b||b.disabled)return;dispatch({type:b.dataset.action,dir:b.dataset.id,value:Number(b.dataset.id)});
 });
 session.listen(el,'keydown',e=>{if(!isJump&&e.target.dataset.point&&['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat){dispatch({type:'select',point:e.target.dataset.point.split(',').map(Number)});board.focus({preventScroll:true});}return;}
  const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(!isJump&&d){e.preventDefault();if(!e.repeat)dispatch({type:'direction',dir:d});}
  if(isJump&&e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)dispatch({type:'jump'});}
 });
 session.start();session.bindFocus(document,window);run();
 return {getState:()=>session.getState(),reset,dispose(){disposed=true;if(raf!==null)cancelAnimationFrame(raf);raf=null;session.leave();el.remove();}};
}
function guide(f){
 if(f.gameId==='C43')return {goal:'依序跳上所有必要平台，最後在終臺站穩。'+(f.platforms.some(p=>p.move)?'移動臺會沿虛線往返，落地位置必須與當時的臺相合。':''),controls:'點水平速度，再按起跳；移動臺可先按開始觀察。畫面會顯示下個臺的可踩範圍與落到該高度的大約秒數。落足站穩後再跳。',success:'下降時腳底真正進入指定金色有效落足區，依序踏完並在終臺站穩。',failure:'落空、越界或跳過必要臺即未通過；空中無法改速度或再跳，免費重試。',rules:['角色只能由已支撐且站穩的平台向右起跳；落下途中才能踏上平台頂面。水平速度在起跳時選定，全程固定。','移動臺以公開固定速度往返，腳落在有效區後跟著平台移動；落足需0.3秒站穩。','各臺進度、可踩範圍、高度及下降接觸時間公開；無額外倒數。'],demo:['例（非本關）：若一次跳躍到同高處花2秒，水平速度1.5就前進3單位；若臺正在移動，必須對照2秒後的位置，而非現在的位置。'],hint:'越高的平台下降接觸時間越短；速度太快或太慢都可能落空。移動臺要想它在你落下時會到哪裡。'};
 const clear=f.ink===null;
 return {goal:clear?'沿格邊安全封線，將無游靈的區域覆蓋至少 '+f.target+' 格。':'用最多 '+f.ink+' 格長墨線分出恰好 '+f.target.rooms+' 房；每房一靈、至少 '+f.target.minArea+' 格。',controls:'點外框或已封金色牆上的格點，按方向開始沿格邊連續前進；畫線中可按下一個方向，在下一格點轉向；接到安全邊界即閉線。',success:clear?'未閉墨線沒被游靈碰到，封圖後無靈區覆蓋格數達標。':'未閉線不被觸及、墨量未超標，實際活動房區數、每房靈數及面積均符合。',failure:'碰到未閉墨線即失敗；非法穿牆或折回拒絕，若不能合法續畫或墨用完且未達標即免費重試。',rules:['筆速每秒2格；游靈於畫線中同步移動，碰觸未閉線優先於同刻閉線。停在安全邊可規劃；內部不能暫停筆頭（整局暫停可凍結兩者）。','不能穿已封壁、已塗區或自身未閉墨線。已封金色牆真阻擋游靈。',clear?'每次閉線，以牆分隔真正連通區域；無游靈一側會成為已覆蓋安全色域。':'每走一格邊耗一墨，所有封區均保持活動，不會將空房塗滿；留下的牆不可撤回。'],demo:['例（非本關）：2×2格橫切中央成上、下兩間，若只有上方一靈，清野版會覆蓋下方兩格；分室版則下方仍是空房，不能算一房一靈。'],hint:'先觀察游靈運動方向與速度；長線省操作但暴露更久。分室時估計真正相通的格子及每房的面積，不只看外框。'};
}
const defs=[['C43','躍臺接力',[['C43-1','固定平台跨越',['04','37']],['C43-2','移動支撐接力',['20','06']]]],['C69','筆路圍景',[['C69-1','清野封圖',['33','08']],['C69-2','留域分室',['27','20']]]]];
export const games=defs.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:o=>mountGame(id,o)}));

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getFixture(key,config);return guide(f);};}
