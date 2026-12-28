// Offline independent references for the finite toy puzzle boards.
import assert from 'node:assert/strict';
import {getVoxelFixture,inspectVoxel} from '../../../../src/interaction/challenge/batch7-d.mjs';
const rows=[];
for(const k of ['C67-1:01','C67-1:04','C67-2:23','C67-2:27']){
 const f=getVoxelFixture(k),n=f.nx*f.ny*f.nz;
 const cell=(x,y,z)=>z*f.nx*f.ny+y*f.nx+x;
 let wins=0,projectionMismatch=0,anchorMismatch=0,unsupported=0,examples={};
 for(let m=0;m<(1<<n);m++){
  const bit=(x,y,z)=>(m>>cell(x,y,z))&1;let voxels=[],xy=[],xz=[],yz=[];
  const project=v=>f.mode==='count'?v:Number(v>0);
  for(let y=0;y<f.ny;y++)xy.push(Array.from({length:f.nx},(_,x)=>project(Array.from({length:f.nz},(_,z)=>bit(x,y,z)).reduce((a,b)=>a+b,0))));
  for(let z=0;z<f.nz;z++){
   xz.push(Array.from({length:f.nx},(_,x)=>project(Array.from({length:f.ny},(_,y)=>bit(x,y,z)).reduce((a,b)=>a+b,0))));
   yz.push(Array.from({length:f.ny},(_,y)=>project(Array.from({length:f.nx},(_,x)=>bit(x,y,z)).reduce((a,b)=>a+b,0))));
   for(let y=0;y<f.ny;y++)for(let x=0;x<f.nx;x++)if(bit(x,y,z))voxels.push([x,y,z].join(','));
  }
  const tops=f.anchors.map(a=>Array.from({length:f.nz},(_,z)=>z).filter(z=>bit(a.x,a.y,z)).at(-1)??null);
  const floating=[];if(f.mode==='outline')for(let z=1;z<f.nz;z++)for(let y=0;y<f.ny;y++)for(let x=0;x<f.nx;x++)if(bit(x,y,z)&&!bit(x,y,z-1))floating.push([x,y,z].join(','));
  const match=JSON.stringify({xy,xz,yz})===JSON.stringify(f.targets),amatch=tops.every((z,i)=>z===f.anchors[i].z),q=inspectVoxel(f,voxels);
  assert.deepEqual(q.p,{xy,xz,yz});assert.deepEqual(q.anchors.map(a=>a.actual),tops);assert.deepEqual(q.unsupported.slice().sort(),floating.slice().sort());
  const success=match&&amatch&&!floating.length&&voxels.length===f.total;assert.equal(q.success,success);
  if(success){wins++;if(!examples.win)examples.win=voxels;else if(!examples.alternate)examples.alternate=voxels;}
  else if(voxels.length===f.total){if(!match){projectionMismatch++;if(!examples.wrongProjection)examples.wrongProjection=voxels;}
   if(match&&!amatch){anchorMismatch++;if(!floating.length&&!examples.wrongSupportedAnchor)examples.wrongSupportedAnchor=voxels;}
   if(match&&floating.length){unsupported++;if(!examples.wrongSupport)examples.wrongSupport=voxels;}}
 }
 rows.push({key:k,checked:1<<n,wins,projectionMismatch,anchorMismatch,unsupported,examples});
}
import * as b from '../../../../src/interaction/challenge/batch7-b.mjs';
import * as c from '../../../../src/interaction/challenge/batch7-c.mjs';
import {witnessFor as cw,replay} from '../../../../tools/interaction/batch7-c-witness.mjs';
const orders=(keys,max)=>[[],...max?keys.flatMap(k=>orders(keys.filter(x=>x!==k),max-1).map(a=>[k,...a])):[]];
for(const k of b.fixtureKeys){
 const f=b.fixture(k);let checked=0;
 if(f.kind==='light'){
  for(const stack of orders(Object.keys(f.plates),f.max))for(let bits=0;bits<2**stack.length;bits++){
   const s=b.initialLight(f);s.stack=stack;stack.forEach((x,i)=>s.flipped[x]=Boolean(bits&(1<<i)));
   const rgb=[],trans=[];
   for(let i=0;i<f.base.length;i++){
    // Top-to-bottom contributions rather than the runtime's incremental blend.
    let remain=1,channels=[0,0,0];
    for(const key of [...stack].reverse()){const a=f.plates[key].cells[s.flipped[key]?f.base.length-1-i:i];for(let j=0;j<3;j++)channels[j]+=a.value[j]*a.alpha*remain;remain*=1-a.alpha;}
    rgb.push(channels.map((v,j)=>v+remain*f.base[i][j]));trans.push(remain);
   }
   const got=b.evaluateLight(f,s);assert.deepEqual(got.rgb,rgb);assert.deepEqual(got.trans,trans);checked++;
  }
 }else if(f.kind==='laminate'){
  for(const stack of orders(Object.keys(f.plates),f.max)){
   const layers=['base',...stack],get=x=>x==='base'?f.base:f.plates[x],trans=f.base.alpha.map((_,i)=>stack.reduce((v,k)=>v*(1-get(k).alpha[i]),1));
   const valid=f.requirements.every(r=>layers.indexOf(r.lower)>=0&&layers[layers.indexOf(r.lower)+1]===r.upper&&r.zones.every(z=>get(r.lower).solid[z]&&get(r.upper).solid[z]));
   const actual=b.evaluateLaminate(f,{stack});assert.deepEqual(actual.trans,trans);assert.equal(actual.success,valid&&!!f.plates[stack.at(-1)]?.frame&&trans[f.window]>=f.windowMin);checked++;
  }
 }else{
  const [h,w]=f.size;
  for(const [tool,t] of Object.entries(f.tools))for(let anchor=0;anchor<h*w;anchor++)for(const rotated of h===1?[false]:[false,true]){
   const s={...b.initialStamp(f),selected:tool,anchor,rotated},offsets=t.shape.map(p=>rotated?[p[1],p[0]]:p);
   let hit=offsets.map(([dy,dx])=>[Math.floor(anchor/w)+dy,anchor%w+dx]);hit=hit.every(([y,x])=>y>=0&&y<h&&x>=0&&x<w)?hit.map(([y,x])=>y*w+x):[];
   assert.deepEqual(b.footprint(f,s),hit);checked++;
   if(hit.length){const n=b.reduceStamp(f,s,{type:'apply'});assert.equal(n.remaining[tool],s.remaining[tool]-1);for(let i=0;i<h*w;i++)assert.deepEqual(n.marks[i],hit.includes(i)?[t.pattern,t.scrape?0:s.depth]:s.marks[i]);}
  }
 }
 rows.push({key:k,checked,kind:f.kind});
}
for(const key of c.listFixtures()){
 const f=c.getFixture(key);let checked=0;
 if(f.mode==='free'){
  const edges=c.allEdges(f).filter(e=>!f.protected.includes(e)),ids=c.allCells(f);
  // Compare independently using disjoint sets on a risk-based subset of edge masks plus witness.
  const masks=new Set([0,(1<<edges.length)-1,...edges.map((_,i)=>1<<i)]);
  for(let n=0;n<Math.min(256,1<<edges.length);n++)masks.add((n*7919)% (1<<edges.length));
  const all=c.allEdges(f);
  for(const mask of masks){
   const cuts=edges.filter((_,i)=>mask&(1<<i)),p=Object.fromEntries(ids.map(i=>[i,i])),find=x=>p[x]===x?x:find(p[x]);
   for(const e of all)if(!cuts.includes(e)){const [a,b]=e.split('|');p[find(a)]=find(b);}
   const groups=Object.values(ids.reduce((m,i)=>((m[find(i)]??=[]).push(i),m),{}));
   const canonical=g=>g.map(a=>a.slice().sort().join('|')).sort();
   assert.deepEqual(canonical(c.groups(f,cuts)),canonical(groups));
   const vals=groups.map(cells=>[cells.length,cells.reduce((w,id)=>{const [r,c]=id.split(',').map(Number);return w+f.weights[r][c]},0),f.marks.filter(m=>cells.includes(m.r+','+m.c)).length].join(',')).sort();
   assert.equal(c.matches(f,groups),JSON.stringify(vals)===JSON.stringify(f.needs.map(n=>[n.area,n.weight,n.marks].join(',')).sort()));checked++;
  }
 }else if(f.mode==='tree'){
  const p=c.makePrototype(key);let s=p.initial();let prev;
  for(const a of cw(key)){prev=s;s=p.reduce(s,a);if(a.type==='cut'&&!s.error){
   const cells=s.leaves.flatMap(l=>Array.from({length:l.r1-l.r0},(_,i)=>Array.from({length:l.c1-l.c0},(_,j)=>[l.r0+i,l.c0+j].join(','))).flat());
   assert.equal(cells.length,f.weights.flat().length);assert.equal(new Set(cells).size,cells.length);assert.ok(!s.edges.some(e=>f.protected.includes(e)));
   const undo=p.reduce(s,{type:'undo'});assert.deepEqual(undo.leaves,prev.leaves);assert.deepEqual(undo.edges,prev.edges);checked++;
  }}
 }else if(f.points){
  const s=replay(key,cw(key)),points=[f.start,...f.points,f.end],poly=s.path.map(id=>points.find(p=>p.id===id));
  let length=0;for(let i=1;i<poly.length;i++)length+=Math.sqrt((poly[i].x-poly[i-1].x)**2+(poly[i].y-poly[i-1].y)**2);assert.ok(length<=f.budget);
  // Horizontal ray crossing with signed upward/downward traversals.
  for(const p of f.pillars){let w=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a.y<=p.y&&b.y>p.y)||(b.y<=p.y&&a.y>p.y)){const x=a.x+(b.x-a.x)*(p.y-a.y)/(b.y-a.y);if(x>p.x)w+=b.y>a.y?1:-1;}}assert.equal(w,p.want);assert.equal(c.windingNumber(poly,p),w);checked++;}
 }else{
  const keys=f.hooks.map(h=>h.id),p=c.makePrototype(key),s=p.initial();
  for(const arr of orders(keys,f.ropes.length).filter(a=>a.length===f.ropes.length)){
   const assign=Object.fromEntries(f.ropes.map((r,i)=>[r.id,arr[i]])),got=c.hangStatus(f,assign);let hits=0;
   for(let i=0;i<got.lines.length;i++)for(let j=i+1;j<got.lines.length;j++){
    const {a,b}=got.lines[i],{a:d,b:e}=got.lines[j],rx=b.x-a.x,ry=b.y-a.y,sx=e.x-d.x,sy=e.y-d.y,det=rx*sy-ry*sx;
    if(Math.abs(det)<1e-8){ // collinear projection overlap
     if(Math.abs((d.x-a.x)*ry-(d.y-a.y)*rx)<1e-8){const u=(v)=>((v.x-a.x)*rx+(v.y-a.y)*ry)/(rx*rx+ry*ry);if(Math.max(0,Math.min(u(d),u(e)))<=Math.min(1,Math.max(u(d),u(e))))hits++;}
    }else{const t=((d.x-a.x)*sy-(d.y-a.y)*sx)/det,u=((d.x-a.x)*ry-(d.y-a.y)*rx)/det;if(t>=0&&t<=1&&u>=0&&u<=1)hits++;}
   }
   assert.equal(got.crossings.length,hits);assert.equal(got.temp,arr.filter(k=>f.hooks.find(h=>h.id===k).temp).length);checked++;
  }
 }
 rows.push({key,checked,kind:f.mode??(f.points?'winding':'hang')});
}
console.log(JSON.stringify(rows,null,2));
