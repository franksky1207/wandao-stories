// Independent offline reference for harmless toy-grid / tabletop puzzles.
import assert from 'node:assert/strict';
import * as b from '../../../../src/interaction/challenge/batch9-b.mjs';
import * as c from '../../../../src/interaction/challenge/batch9-c.mjs';
import {proto} from '../../../../tools/interaction/batch9-b-witness.mjs';
const rows=[],near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6, [a,b].join(' != '));
for(const key of b.fixtureKeys){
 const f=b.fixture(key);let checked=0,wins=0;
 const p=proto(key),run=s=>{let n=0;while(s.phase==='running'&&n++<3600)p.step(s);assert.ok(n<3600);};
 if(f.kind==='route'){
  // Independently enumerate allowed graph routes with dot-product turning test.
  function visit(path,len){
   if(path.length>1){const s=p.initial();for(const id of path.slice(1))assert.ok(p.command(s,'node',id));p.command(s,'go');run(s);
    const valid=path.at(-1)==='E'&&path.includes(f.first)&&path.indexOf(f.second)>path.indexOf(f.first)&&len<=f.budget+1e-8;
    assert.equal(s.outcome==='success',valid,key+path);if(valid){wins++;near(s.travel,len);}checked++;
   }
   if(path.length>=8||len>f.budget+2||path.at(-1)==='E')return;
   const a=f.nodes[path.at(-1)],prev=path.length>1?f.nodes[path.at(-2)]:[a[0]-1,a[1]],ux=a[0]-prev[0],uy=a[1]-prev[1];
   for(const n of f.edges[path.at(-1)]){
    const z=f.nodes[n],vx=z[0]-a[0],vy=z[1]-a[1],l=Math.hypot(vx,vy);
    if((ux*vx+uy*vy)/(Math.hypot(ux,uy)*l)+1e-10>=Math.cos(f.turn*Math.PI/180))visit([...path,n],len+l);
   }
  }
  visit(['S'],0);
 }else if(f.kind==='tray'){
  // Exact piecewise constant-acceleration trajectories with independent friction stop events.
  function motion(x,v,drive,mat,t){
   const positions=[x];let remain=t;
   for(let n=0;n<3&&remain>1e-10;n++){
    if(Math.abs(v)<1e-10){v=0;if(Math.abs(drive)<=mat.static+1e-10)break;}
    const a=drive-mat.kinetic*Math.sign(v||drive);
    const zero=a*v<0?-v/a:Infinity,dt=Math.min(remain,zero);
    x+=v*dt+a*dt*dt/2;v+=a*dt;positions.push(x);remain-=dt;
   }
   return {x,v,positions};
  }
  for(const q1 of f.choices)for(const q2 of f.choices){
   const predicted=f.goods.map(mat=>{const a=motion(0,0,q1-f.acc,mat,f.seconds),z=motion(a.x,a.v,q2+f.acc,mat,f.seconds);return {x:z.x,v:z.v,valid:[...a.positions,...z.positions].every(x=>Math.abs(x)<=mat.half+1e-8)&&Math.abs(z.v)<1e-8};});
   const actual=p.initial();p.command(actual,'q',q1);p.command(actual,'go');run(actual);if(!actual.outcome){p.command(actual,'q',q2);p.command(actual,'go');run(actual);}
   const win=predicted.every(x=>x.valid);assert.equal(actual.outcome==='success',win,key+' '+q1+','+q2);
   if(win){wins++;actual.goods.forEach((g,i)=>{near(g.x,predicted[i].x);near(g.u,predicted[i].v);});}checked++;
  }
 }else if(f.kind==='catch'){
  // Fixed one-grid movement, one-capacity and true landing positions at whole beats.
  function visit(s,beat,x,cargo,delivered){
   if(s.outcome){checked++;if(s.outcome==='success'){wins++;assert.equal(delivered.includes('A')&&delivered.includes('B'),true);}return;}
   if(cargo){let o=f.objects.find(v=>v.id===cargo);const t=structuredClone(s),ok=p.command(t,'unload');assert.equal(ok,x===o.dest);checked++;
    if(ok){assert.equal(t.carried,null);visit(t,beat,x,null,[...delivered,cargo]);}}
   if(beat>=f.limit)return;
   for(const d of [-1,0,1]){const t=structuredClone(s);p.command(t,'dir',d);const ok=p.command(t,'go'),nx=x+d;assert.equal(ok,nx>=0&&nx<=f.max);if(!ok)continue;run(t);let expected=cargo,loss=false;
    for(const o of f.objects.filter(v=>v.fall===beat+1)){if(!expected&&Math.abs(nx-(o.x+o.dx*o.fall))<=.12)expected=o.id;else if(o.required)loss=true;}
    if(!t.outcome){assert.equal(loss,false);assert.equal(t.carried,expected);near(t.x,nx);}
    if(loss)assert.equal(t.outcome,'failure');
    checked++;visit(t,beat+1,nx,expected,delivered);
   }
  }
  visit(p.initial(),0,f.start,null,[]);
 }else{
  // First encounter analytical time and coordinate for all two-beat slow/fast pairings.
  for(const a of [1,2])for(const d of [1,2])for(const a2 of [1,2])for(const d2 of [1,2]){
   const s=p.initial();p.command(s,'speedA',a);p.command(s,'speedB',d);p.command(s,'go');run(s);
   if(!s.outcome){p.command(s,'speedA',a2);p.command(s,'speedB',d2);p.command(s,'go');run(s);}
   const t=(f.end-a-d)/(a2+d2),contactT=1+t,contactX=a+a2*t;
   if(t<=1){const valid=contactT>=f.window[0]-1e-8&&contactT<=f.window[1]+1e-8&&contactX>=f.meet[0]-1e-8&&contactX<=f.meet[1]+1e-8;assert.equal(s.outcome!=='failure',valid);if(valid){assert.ok(s.met);near(s.contact.time,contactT);near(s.contact.x,contactX);wins++;}}else assert.equal(s.met,false);
   checked++;
  }
 }
 rows.push({key,checked,wins});
}
for(const key of c.listFixtures().filter(k=>k.startsWith('C37'))){
 const f=c.getFixture(key);let checked=0,joinChecks=0,pathChecks=0;
 const all=(i,config)=>{if(i<f.sources.length){const s=f.sources[i];for(const d of [...Object.keys(s.options),'off'])all(i+1,{...config,[s.id]:d});return;}
  const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},paths={},edges=[],at=(x,y)=>x+','+y;
  for(const s of f.sources){const d=config[s.id];if(d==='off'){paths[s.id]=[];continue;}let a=[s.x,s.y],list=[at(...a)];for(let t=0;t<s.options[d];t++){const z=[a[0]+dirs[d][0],a[1]+dirs[d][1]];edges.push([at(...a),at(...z)]);list.push(at(...z));a=z;}paths[s.id]=list;}
  const active=Object.keys(paths).filter(k=>paths[k].length),p=Object.fromEntries(active.map(x=>[x,x])),find=x=>p[x]===x?x:find(p[x]);
  for(let a=0;a<active.length;a++)for(let b=a+1;b<active.length;b++)if(paths[active[a]].some(x=>paths[active[b]].includes(x)))p[find(active[a])]=find(active[b]);
  const groups=Object.values(active.reduce((m,k)=>((m[find(k)]??=[]).push(k),m),{})),canonical=g=>g.map(a=>a.sort().join('')).sort();
  const net=c.flowNetwork(f,config);assert.deepEqual(canonical(net.parts),canonical(groups));joinChecks++;
  const cells=new Set(Object.values(paths).flat());
  for(const round of f.rounds)for(const cargo of round.cargo){let reachable=new Set([at(cargo.from.x,cargo.from.y)]),last=-1;while(last!==reachable.size){last=reachable.size;for(const [a,b] of edges)if(reachable.has(a))reachable.add(b);}
   const start=at(cargo.from.x,cargo.from.y),end=at(cargo.to.x,cargo.to.y),path=c.route(net,cargo.from,cargo.to);assert.equal(Boolean(path),cells.has(start)&&cells.has(end)&&reachable.has(end));if(path){assert.equal(path[0],start);assert.equal(path.at(-1),end);for(let i=1;i<path.length;i++)assert.ok(edges.some(([a,b])=>a===path[i-1]&&b===path[i]));}pathChecks++;
  }checked++;
 };
 all(0,{});rows.push({key,checked,joinChecks,pathChecks});
}
for(const key of c.listFixtures().filter(k=>k.startsWith('C50'))){
 const f=c.getFixture(key),sign=key.endsWith('05')||key.endsWith('27')?1:-1,p=c.makePrototype(key);
 let checked=0;
 // Whole first leg from rest: analytic threshold contact times, allow 1 clock step quantisation.
 for(const dir of [sign,-sign]){
  let s={...p.initial(),status:'active'};s=p.reduce(s,{type:'direction',direction:dir});
  for(let i=0;i<4&&s.status==='active';i++){s=p.reduce(s,{type:'run',ticks:120});while(s.pending)s=p.reduce(s,{type:'advance',steps:1});}
  for(const bead of f.beads){const lane=f.lanes.find(l=>l.id===bead.lane),points=[...lane.holes.map(h=>({x:h.x,kind:bead.r>h.maxR?'bypass':h.accept===bead.id?'caught':'wrong',hole:h.id})),{x:dir>0?lane.len:0,kind:'wall'}].filter(q=>(q.x-bead.x)*dir>0).sort((a,b)=>(a.x-b.x)*dir||(a.hole?-1:1));
   for(const q of points){let t=Math.sqrt(2*Math.abs(q.x-bead.x));const event=s.events.find(e=>e.id===bead.id&&e.kind===q.kind&&(!q.hole||e.hole===q.hole));
    if(t<=s.ticks/120+1e-8){assert.ok(event,key+q.kind);assert.ok(Math.abs(event.tick/120-t)<=1/120+1e-7);checked++;}
    if(q.kind!=='bypass')break;
   }
  }
 }
 rows.push({key,checked,kind:'analytic first crossings and radius'});
}
console.log(JSON.stringify(rows,null,2));
