// Formal bounded visual layer: pure, bounded cosmetic observations of the existing
// renderer. No imports from the authority engine, no timers/RNG/state writes.
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const TAU=2*Math.PI;
export const VISUAL_CAPS=Object.freeze({trails:14,trailSegments:18,contacts:16,areas:8,contactAge:.23,areaAge:.42});
const palette=e=>{const c=e.profile?.palette?.[0]??e.color;return typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)?c:'#c3edf5'};
const alive=(e,t)=>!e.ended&&Number.isFinite(e.begin)&&Number.isFinite(e.until)&&t>=e.begin-1e-8&&t<=e.until+1e-8;
const hash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0;};
export function createVisualScratch(){return {trails:[],contacts:[],areas:[],counts:{trails:0,contacts:0,areas:0},trailPool:[],contactPool:[],areaPool:[],contactKeys:new Set(),areaKeys:new Set(),scanned:0};}
export function visualBudget(quality,density){
 const level=density>=700?3:density>=256?2:density>=96?1:0;
 const n=Math.max(level,quality==='minimal'?2:quality==='standard'?1:0);
 const [trails,contacts,areas,scanLimit]=[[8,8,4,128],[6,6,3,96],[3,3,1,64],[2,2,1,48]][n];
 return {...VISUAL_CAPS,trails,contacts,areas,scanLimit};
}
export function collectVisualDecorations(effects,time,caps=VISUAL_CAPS,options={}){
  const result=options.scratch??createVisualScratch();
  const {trails,contacts,areas,counts,trailPool,contactPool,areaPool,contactKeys,areaKeys}=result;
  trails.length=contacts.length=areas.length=0;contactKeys.clear();areaKeys.clear();result.scanned=0;
  const valid=Array.isArray(effects)?effects:[];
  // Iterate newest first to prefer the freshest authoritative observations in a crowded frame.
  // Dedup contacts by actor target/source root within the current visual time quantum.

  for(let i=valid.length-1;i>=Math.max(0,valid.length-(caps.scanLimit??Infinity));i--){
    result.scanned++;if(trails.length>=caps.trails&&contacts.length>=caps.contacts&&areas.length>=caps.areas)break;
    const e=valid[i];if(!e||!alive(e,time))continue;
    const bits=options.rules?options.rules[e.effectId+"|"+(e.segmentIndex??"*")]??0:7;if(!bits||e.cueOnly||e.authorityGeometryUnavailable)continue;
    const age=Math.max(0,time-e.begin),g=e.geometry,color=palette(e);
    if((bits&1)&&trails.length<caps.trails&&e.type==='segment'&&e.geometryRawKind==='sweep-projectile'&&Array.isArray(e.flightSegments)){
      // Only committed segment history, never predict ahead or infer a path from a target.
      const parts=e.flightSegments;
      const obj=trailPool[trails.length]??(trailPool[trails.length]={points:[],pool:[]});const pts=obj.points;pts.length=0;
      let last=null, moved=false,first=null;
      for(let k=parts.length-1;k>=0&&pts.length<=caps.trailSegments;k--){const p=parts[k];
        if(!finite(p.start)||!finite(p.end)||p.at>time+1e-8||p.until<time-1e-8)continue;
        if(last&&Math.hypot(p.end.x-last.start.x,p.end.y-last.start.y)>1e-7)break;
        if(!last){const dest=obj.pool[pts.length]??(obj.pool[pts.length]={});Object.assign(dest,p.end);pts.push(dest);}
        const src=obj.pool[pts.length]??(obj.pool[pts.length]={});Object.assign(src,p.start);pts.push(src);
        if(Math.hypot(p.start.x-p.end.x,p.start.y-p.end.y)>1e-7)moved=true;first=p;last=p;
      }
      if(pts.length>=3&&moved){pts.reverse();obj.color=color;obj.width=clamp(Number(first.width)||.006,.002,.025);obj.fade=clamp((e.until-time)/.16);trails.push(obj);}
    }
    if((bits&2)&&(!options.rules||(e.authorityPointAvailable===true&&e.family==='P'))&&contacts.length<caps.contacts&&e.type==='hit'&&finite(e.point)&&Number(e.amount)>0&&age<=caps.contactAge){
      const key=[e.targetId,e.rootId,e.effectId,Math.floor(e.begin/.10)].join('|');
      if(!contactKeys.has(key)){
        contactKeys.add(key);
        const from=finite(e.sourcePoint)?e.sourcePoint:null;
        const theta=from&&Math.hypot(e.point.x-from.x,e.point.y-from.y)>1e-8?
          Math.atan2(e.point.y-from.y,e.point.x-from.x):hash(e.eventId??key)%628/100;
        const obj=contactPool[contacts.length]??(contactPool[contacts.length]={point:{}});
        Object.assign(obj.point,e.point);Object.assign(obj,{color,age:clamp(age/caps.contactAge),theta,seed:hash(e.eventId??key),major:!!(e.critical||e.major||e.targetKind==='boss')});contacts.push(obj);
      }
    }
    if((bits&4)&&(!options.rules||e.family==='P')&&areas.length<caps.areas&&e.type==='segment'&&g?.kind==='area'&&finite(g.center)&&Number.isFinite(g.radius)&&g.radius>0&&age<=caps.areaAge){
      const key=[e.effectId,Math.round(g.center.x*1000),Math.round(g.center.y*1000),Math.round(g.radius*1000)].join('|');
      if(!areaKeys.has(key)){
        areaKeys.add(key);
        const obj=areaPool[areas.length]??(areaPool[areas.length]={center:{}});Object.assign(obj.center,g.center);Object.assign(obj,{radius:g.radius,color,age:clamp(age/caps.areaAge)});areas.push(obj);
      }
    }
  }
  Object.assign(counts,{trails:trails.length,contacts:contacts.length,areas:areas.length});return result;
}
function rgbaHex(hex,alpha){const v=parseInt(hex.slice(1),16);return 'rgba('+((v>>>16)&255)+','+((v>>>8)&255)+','+(v&255)+','+clamp(alpha)+')';}
function path(ctx,pts,start,end,size){if(end<=start)return;ctx.beginPath();ctx.moveTo(pts[start].x*size,pts[start].y*size);for(let i=start+1;i<=end;i++)ctx.lineTo(pts[i].x*size,pts[i].y*size);ctx.stroke();}
export function drawVisualGround(ctx,size,areas){
  if(!areas.length)return;
  ctx.save();ctx.lineCap='round';
  for(const a of areas){const p=a.age,r=a.radius*size,x=a.center.x*size,y=a.center.y*size,alpha=.22+.44*(1-p);
    if(r<=1||alpha<=0)continue;
    // Actual authority circle stays at its real radius. Interior glints are cosmetic,
    // never extend outside the observed zone or continue beyond the observed event.
    const edge=Math.max(1.4,size*.003);
    ctx.strokeStyle=rgbaHex('#152333',alpha*.76);ctx.lineWidth=edge*1.65;
    ctx.beginPath();ctx.arc(x,y,Math.max(0,r-ctx.lineWidth/2),0,TAU);ctx.stroke();
    ctx.strokeStyle=rgbaHex(a.color,alpha);ctx.lineWidth=edge;
    ctx.beginPath();ctx.arc(x,y,Math.max(0,r-edge/2),0,TAU);ctx.stroke();
    const inner=r*(.40+.52*p);ctx.strokeStyle=rgbaHex(a.color,alpha*.80);
    ctx.lineWidth=Math.max(1,size*.0025);
    ctx.beginPath();for(let n=0;n<4;n++){const start=n*TAU/4+p*.36;ctx.moveTo(x+Math.cos(start)*inner,y+Math.sin(start)*inner);ctx.arc(x,y,inner,start,start+.8);}ctx.stroke();
  }
  ctx.restore();
}
export function drawVisualOverlay(ctx,size,{trails,contacts}){
  if(!trails.length&&!contacts.length)return;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(const t of trails){const pts=t.points,len=pts.length-1;
    // Three contiguous, decreasing-age stroke batches. This avoids per-sweep
    // draw-call amplification when the authority emits at 80Hz.
    const groups=Math.min(3,len);
    for(let g=0;g<groups;g++){
      const from=Math.floor(g*len/groups),to=Math.floor((g+1)*len/groups),phase=(g+1)/groups;
      const alpha=t.fade*(.12+.61*phase);
      ctx.lineWidth=Math.max(1,t.width*size*(.18+.39*phase));ctx.strokeStyle=rgbaHex(t.color,alpha*.82);
      path(ctx,pts,from,to,size);
    }
    ctx.lineWidth=Math.max(1,t.width*size*.13);ctx.strokeStyle=rgbaHex('#ffffff',t.fade*.70);
    path(ctx,pts,Math.floor((groups-1)*len/groups),len,size);
  }
  for(const p of contacts){const a=p.age,k=(1-a)*(1-a),x=p.point.x*size,y=p.point.y*size,r=size*(p.major?.032:.021);
    if(k<=0)continue;
    const n=p.major?5:3;
    ctx.lineWidth=Math.max(1,size*.0023);ctx.strokeStyle=rgbaHex(p.color,k*.84);ctx.beginPath();
    for(let i=0;i<n;i++){
      const spread=(i-(n-1)/2)*.47+((p.seed>>>(i*3))&7)*.015;
      const theta=p.theta+spread,from=r*(.12+.40*a),to=r*(.68+.92*a);
      ctx.moveTo(x+Math.cos(theta)*from,y+Math.sin(theta)*from);ctx.lineTo(x+Math.cos(theta)*to,y+Math.sin(theta)*to);
    }
    ctx.stroke();ctx.fillStyle=rgbaHex('#ffffff',k*.72);ctx.beginPath();ctx.arc(x,y,Math.max(1.0,r*.13*k),0,TAU);ctx.fill();
  }
  ctx.restore();
}
