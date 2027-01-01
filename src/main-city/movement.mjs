// Continuous main-city locomotion. The invisible graph only suggests routes;
// every actual step is checked against the same expanded foot-circle geometry.
const EPS = 1e-6;
const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const finite = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
const DIRECTIONS = ['down','up','left','right'];
const polygon = p => Array.isArray(p) && p.length >= 3;
function pointOnSq(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y;
  const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  const ex=p.x-a.x-t*dx,ey=p.y-a.y-t*dy;return ex*ex+ey*ey;
}
const pointOn=(p,a,b)=>Math.sqrt(pointOnSq(p,a,b));
// A long smoothed route can graze an obstacle vertex between the normal
// collision samples. Check continuous foot-disc clearance when planning.
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function segmentTooClose(a,b,c,d,r2){
  if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return true;
  return pointOnSq(a,c,d)<r2||pointOnSq(b,c,d)<r2||
    pointOnSq(c,a,b)<r2||pointOnSq(d,a,b)<r2;
}

function inside(p,poly){
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[j],b=poly[i];
    if((a.y>p.y)!==(b.y>p.y) && p.x < (b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)yes=!yes;
  }
  return yes;
}
class Heap {
  a=[];
  push(v){let i=this.a.length;this.a.push(v);while(i){const p=(i-1)>>1;if(this.a[p].f<=v.f)break;this.a[i]=this.a[p];i=p;}this.a[i]=v;}
  pop(){const a=this.a,v=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].f<a[c].f)c++;if(a[c].f>=last.f)break;a[i]=a[c];i=c;}a[i]=last;}return v;}
  get length(){return this.a.length;}
}
export const mapMovementSpeed=map=>map?.kind==='academy'?180:135;
export class Movement {
  constructor(map,{speed,radius=8,onEnter=()=>{}}={}){
    this.speedOverride=speed;this.radius=radius;this.onEnter=onEnter;this.direction='down';this.generation=0;
    this.setMap(map);
  }
  setMap(map,position){
    this.map=map;this.speed=this.speedOverride??mapMovementSpeed(map);this.walkable=(map.walkable||[]).filter(polygon);this.obstacles=(map.obstacles||[]).filter(polygon);
    this.mapEdges=[...this.walkable,...this.obstacles].flatMap(poly=>poly.map((a,i)=>[a,poly[(i+1)%poly.length]]));
    this.obstacleEdges=this.obstacles.flatMap(poly=>poly.map((a,i)=>{
      const b=poly[(i+1)%poly.length];return {a,b,minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minY:Math.min(a.y,b.y),maxY:Math.max(a.y,b.y)};
    }));

    this.grid=null;this.cancel();
    const saved=finite(position)&&this.isLegal(position.x,position.y)?position:null;
    const safe=finite(map.start)&&this.isLegal(map.start.x,map.start.y)?map.start:this._nearestLegal(map.start||{x:map.width/2,y:map.height/2},Infinity);
    this.pos={...(saved||safe||{x:map.width/2,y:map.height/2})};
    if(saved&&DIRECTIONS.includes(position.direction))this.direction=position.direction;
    else this.direction=DIRECTIONS.includes(map.startDirection)?map.startDirection:'down';
    return Boolean(saved);
  }
  isLegal(x,y){
    const r=this.radius,p={x,y};
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<r-EPS||y<r-EPS||x>this.map.width-r+EPS||y>this.map.height-r+EPS)return false;
    const allowed=q=>this.walkable.length?this.walkable.some(poly=>inside(q,poly)):true;
    const containing=this.walkable.filter(poly=>inside(p,poly));
    if(this.walkable.length&&!containing.length)return false;
    for(const poly of this.obstacles){
      if(inside(p,poly))return false;
      for(let i=0;i<poly.length;i++)if(pointOnSq(p,poly[i],poly[(i+1)%poly.length])<(r-EPS)**2)return false;
    }
    // If the disc fits wholly inside a single polygon, skip all perimeter
    // ray casts. Only inspect the union near seams/edges.
    if(!this.walkable.length||containing.some(poly=>poly.every((a,i)=>pointOnSq(p,a,poly[(i+1)%poly.length])>=(r-EPS)**2)))return true;
    // Sample the perimeter of the foot-disc in the union rather than
    // requiring every disc to fit into a single polygon at corridor joins.
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      if(!allowed({x:x+r*Math.cos(a),y:y+r*Math.sin(a)}))return false;
    }
    return true;
  }
  _clear(a,b){
    const d=dist(a,b),n=Math.max(1,Math.ceil(d/Math.max(2,this.radius/2)));
    for(let i=1;i<=n;i++){const t=i/n;if(!this.isLegal(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;}
    return true;
  }
  _routeClear(a,b){
    if(!this._clear(a,b))return false;
    const r=this.radius-EPS,r2=r*r,minX=Math.min(a.x,b.x)-r,maxX=Math.max(a.x,b.x)+r,minY=Math.min(a.y,b.y)-r,maxY=Math.max(a.y,b.y)+r;
    for(const e of this.obstacleEdges){
      if(e.maxX<minX||e.minX>maxX||e.maxY<minY||e.minY>maxY)continue;
      if(segmentTooClose(a,b,e.a,e.b,r2))return false;
    }
    return true;
  }
  _nearestLegal(point,range=36){
    if(finite(point)&&this.isLegal(point.x,point.y))return{x:point.x,y:point.y};
    let best=null,score=Infinity;
    const p=finite(point)?point:{x:this.map.width/2,y:this.map.height/2};
    const bound=Number.isFinite(range)?range:Math.max(this.map.width,this.map.height)*2;
    // Radius search, first ring is usually sufficient. Only search remote
    // points for invalid saved/spawn data, never for a normal ground click.
    for(let d=4;d<=bound;d+=4){
      const n=Math.max(12,Math.ceil(Math.PI*d/4));
      for(let i=0;i<n;i++){const a=i*2*Math.PI/n,x=p.x+d*Math.cos(a),y=p.y+d*Math.sin(a);if(this.isLegal(x,y)&&d<score){score=d;best={x,y};}}
      if(best)break;
    }
    return best;
  }
  _getGrid(){
    if(this.grid)return this.grid;
    const step=Math.max(10,Math.min(18,this.radius*1.5));
    const cols=Math.ceil(this.map.width/step),rows=Math.ceil(this.map.height/step),ok=new Uint8Array(cols*rows);
    const point=i=>({x:(i%cols+.5)*step,y:(Math.floor(i/cols)+.5)*step});
    // Precompute legal centers only. Edge visibility is checked lazily.
    for(let i=0;i<ok.length;i++){const p=point(i);ok[i]=Number(this.isLegal(p.x,p.y));}
    return this.grid={step,cols,rows,ok,point};
  }
  _connections(p,g,limit=8){
    const cx=Math.floor(p.x/g.step),cy=Math.floor(p.y/g.step),options=[];
    for(let y=Math.max(0,cy-3);y<=Math.min(g.rows-1,cy+3);y++)for(let x=Math.max(0,cx-3);x<=Math.min(g.cols-1,cx+3);x++){
      const i=y*g.cols+x;if(!g.ok[i])continue;const q=g.point(i),d=dist(p,q);
      if(this._routeClear(p,q))options.push({i,d});
    }
    return options.sort((a,b)=>a.d-b.d).slice(0,limit);
  }
  _route(a,b){
    if(!this.isLegal(b.x,b.y))return null;
    if(this._routeClear(a,b))return[{...b}];
    const g=this._getGrid(),starts=this._connections(a,g),ends=this._connections(b,g);
    if(!starts.length||!ends.length)return null;
    const endSet=new Map(ends.map(x=>[x.i,x.d])),open=new Heap(), costs=new Float64Array(g.ok.length), parent=new Int32Array(g.ok.length);
    costs.fill(Infinity);parent.fill(-1);
    for(const {i,d} of starts){costs[i]=d;open.push({i,g:d,f:d+dist(g.point(i),b)});}
    let end=-1,best=Infinity;
    while(open.length){
      const node=open.pop(),i=node.i;if(node.g!==costs[i])continue;if(node.f>=best)break;
      if(endSet.has(i)){const total=node.g+endSet.get(i);if(total<best){best=total;end=i;}}
      const x=i%g.cols,y=Math.floor(i/g.cols),p=g.point(i);
      for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
        if(!ox&&!oy)continue;const nx=x+ox,ny=y+oy;if(nx<0||ny<0||nx>=g.cols||ny>=g.rows)continue;
        const j=ny*g.cols+nx;if(!g.ok[j])continue;const q=g.point(j),ng=node.g+dist(p,q);
        if(ng>=costs[j]||!this._routeClear(p,q))continue;
        costs[j]=ng;parent[j]=i;open.push({i:j,g:ng,f:ng+dist(q,b)});
      }
    }
    if(end<0)return null;
    const raw=[{...b}];for(let i=end;i>=0;i=parent[i])raw.push(g.point(i));raw.push({...a});raw.reverse();
    const smooth=[];let at=0;
    while(at<raw.length-1){let next=raw.length-1;while(next>at+1&&!this._routeClear(raw[at],raw[next]))next--;smooth.push(raw[next]);at=next;}
    return smooth;
  }
  cancel(){this.generation++;this.path=[];this.intent=null;this.manual=null;this.moving=false;}
  goTo(x,y,doorId=null){
    this.cancel();
    const target=this._nearestLegal({x,y},doorId?8:24);
    if(!target)return false;
    const route=this._route(this.pos,target);
    if(!route)return false;
    this.path=route;this.intent=doorId;return true;
  }
  goDoor(id){const door=this.map.doors.find(d=>d.id===id);if(!door){this.cancel();return false;}return this.goTo(door.x,door.y,door.id);}
  setManual(dx,dy){
    if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<EPS){this.stopManual();return false;}
    if(!this.manual)this.cancel();
    const d=Math.hypot(dx,dy);this.manual={x:dx/d,y:dy/d};return true;
  }
  stopManual(){if(this.manual){this.manual=null;this.moving=false;}}
  _move(dx,dy,slide){
    const start={...this.pos},target={x:start.x+dx,y:start.y+dy};
    if(this._clear(start,target)){this.pos=target;return{x:dx,y:dy};}
    let lo=0,hi=1;
    for(let i=0;i<12;i++){const m=(lo+hi)/2;if(this._clear(start,{x:start.x+dx*m,y:start.y+dy*m}))lo=m;else hi=m;}
    const base={x:start.x+dx*lo,y:start.y+dy*lo};this.pos=base;
    if(slide){
      const remaining={x:dx*(1-lo),y:dy*(1-lo)};
      const near=this.mapEdges.map(e=>({e,d:pointOn(base,...e)})).filter(x=>x.d<=this.radius+Math.hypot(dx,dy)+2).sort((a,b)=>a.d-b.d).slice(0,5);
      let best=base;
      const variants=[{x:remaining.x,y:0},{x:0,y:remaining.y}];
      for(const {e:[a,b]} of near){let ux=b.x-a.x,uy=b.y-a.y;const l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;const dot=remaining.x*ux+remaining.y*uy;variants.push({x:ux*dot,y:uy*dot});}
      for(const v of variants){const q={x:base.x+v.x,y:base.y+v.y};if(dist(base,q)>dist(base,best)&&this._clear(base,q))best=q;}
      this.pos=best;
    }
    return{x:this.pos.x-start.x,y:this.pos.y-start.y};
  }
  _face(delta){
    if(Math.hypot(delta.x,delta.y)<EPS)return;
    const ax=Math.abs(delta.x),ay=Math.abs(delta.y),horizontal=['left','right'].includes(this.direction);
    // Retain the earlier axis around 45° boundaries.
    if(ax>ay*1.2||(horizontal&&ax>=ay/1.2))this.direction=delta.x<0?'left':'right';
    else this.direction=delta.y<0?'up':'down';
  }
  tick(dtSeconds){
    const dt=clamp(Number.isFinite(dtSeconds)?dtSeconds:0,0,.1);
    if(dt<=0)return;
    const before={...this.pos},generation=this.generation;
    let time=dt;
    if(this.manual){const {x,y}=this.manual;while(time>EPS){const t=Math.min(time,1/60);this._move(x*this.speed*t,y*this.speed*t,true);time-=t;}}
    else if(this.path.length){
      let loop=0;
      while(time>EPS&&this.path.length&&loop++<64){
        const q=this.path[0],d=dist(this.pos,q);
        if(d<EPS){this.path.shift();continue;}
        const step=Math.min(d,this.speed*time),dx=(q.x-this.pos.x)*step/d,dy=(q.y-this.pos.y)*step/d;
        this._move(dx,dy,false);time-=step/this.speed;
        if(dist(this.pos,q)<EPS)this.path.shift();
        else if(step>=d-EPS){this.cancel();break;}
      }
    }
    const delta={x:this.pos.x-before.x,y:this.pos.y-before.y};
    this.moving=Math.hypot(delta.x,delta.y)>EPS;this._face(delta);
    if(generation===this.generation&&!this.manual&&!this.path.length&&this.intent){
      const id=this.intent,d=this.map.doors.find(door=>door.id===id);
      this.intent=null;this.moving=false;
      if(d&&dist(this.pos,d)<=9&&this._clear(this.pos,{x:d.x,y:d.y}))this.onEnter(d);
    }
  }
  nearDoor(){
    return this.map.doors.filter(d=>dist(this.pos,d)<=42&&this._clear(this.pos,d)).sort((a,b)=>dist(this.pos,a)-dist(this.pos,b))[0]||null;
  }
  enterNear(){const door=this.nearDoor();if(!door)return false;this.cancel();this.onEnter(door);return true;}
  restore(saved){
    const ok=finite(saved)&&this.isLegal(saved.x,saved.y);this.setMap(this.map,ok?saved:null);return Boolean(ok);
  }
  snapshot(){return {x:this.pos.x,y:this.pos.y,direction:this.direction};}
}
