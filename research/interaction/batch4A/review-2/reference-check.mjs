// Independent offline comparison; never included in player graph.
import assert from 'node:assert/strict';
import {listMirrorFixtures,getMirrorFixture,traceAll} from '../../../../src/interaction/challenge/batch4a-d.mjs';
import {getFixture,listFixtures,makePrototype} from '../../../../src/interaction/challenge/batch4a-c.mjs';
import {witnessFor} from '../../../../tools/interaction/batch4a-c-witness.mjs';
const rows=[];
function reference(f,faces,src){
 const vectors={U:[-1,0],D:[1,0],R:[0,1],L:[0,-1]},label=(dr,dc)=>Object.keys(vectors).find(k=>vectors[k][0]===dr&&vectors[k][1]===dc);
 let r=src.r,c=src.c,[dr,dc]=vectors[src.d],seen=new Set(),steps=[];
 while(r>=1&&r<=f.rows&&c>=1&&c<=f.cols){
  let sig=[r,c,dr,dc].join();if(seen.has(sig))return {type:'loop',r,c,dir:label(dr,dc),steps};seen.add(sig);steps.push([r,c,label(dr,dc)]);
  const w=f.walls.find(x=>x.r===r&&x.c===c),s=f.screens.find(x=>x.r===r&&x.c===c);
  if(w)return {type:'wall',r,c,dir:label(dr,dc),steps};
  if(s)return {type:s.forbid?'forbidden':s.source===src.id?'target':'wrong-screen',screen:s.id,r,c,dir:label(dr,dc),steps};
  const m=f.mirrors.find(x=>x.r===r&&x.c===c);
  if(m){const a=m.fixed?m.face:faces[m.id];[dr,dc]=a==='/'?[-dc,-dr]:[dc,dr];}
  r+=dr;c+=dc;
 }
 return {type:'exit',r,c,dir:label(dr,dc),steps};
}
for(const key of listMirrorFixtures()){
 const f=getMirrorFixture(key),free=f.mirrors.filter(m=>!m.fixed);let wins=0,traces=0;
 for(let n=0;n<2**free.length;n++){
  const faces=Object.fromEntries(f.mirrors.map(m=>[m.id,m.face]));free.forEach((m,i)=>faces[m.id]=(n>>i)&1?'/':'\\');
  const independent=f.sources.map(s=>reference(f,faces,s)),a=traceAll(f,faces);
  independent.forEach((q,i)=>{let {steps,...stop}=q;assert.deepEqual(a.rays[i].stop,stop);assert.deepEqual(a.rays[i].steps.map(x=>[x.r,x.c,x.in]),steps);traces++});
  const ok=f.screens.filter(s=>!s.forbid).every(s=>independent.some((r,i)=>r.screen===s.id&&f.sources[i].id===s.source))&&independent.every(r=>r.type!=='forbidden');
  assert.equal(a.success,ok);wins+=Number(ok);
 }
 rows.push({key,configurations:2**free.length,traces,wins});
}
for(const key of listFixtures()){
 const f=getFixture(key),p=makePrototype(key),actions=witnessFor(key);let s=p.initial(),checks=0;
 for(const a of actions){
  const old=s;s=p.reduce(s,a);
  if(f.mode==='flow'){
   assert.deepEqual([...s.source,...s.a,...s.b,...s.sinks.flat()].map(x=>x.id).sort(),f.source.map(x=>x.id).sort());
   assert.ok(s.a.length<=f.bufferCap[0]&&s.b.length<=f.bufferCap[1]);
   s.sinks.forEach((x,i)=>{assert.ok(x.length<=f.sinks[i].capacity);assert.ok(x.every(y=>f.sinks[i].accept.includes(y.type)))});
   if(a.type==='pulse'){assert.equal(s.ticks,old.ticks+1);assert.equal(new Set(s.lastMoves.map(m=>m.id)).size,s.lastMoves.length);assert.ok(s.lastMoves.length<=3)}
   checks++;
  }else if(f.mode==='prefix'){
   assert.ok(s.stock.every((x,i)=>x>=0&&x<=f.capacity[i]));assert.equal(s.stock[0]+s.stock[1],s.input-s.consumed);checks++;
  }else if(f.mode==='rounds'){
   const r=f.rounds[s.round];assert.ok(s.counts.every((n,i)=>n<=r.cap[i]));assert.equal(new Set(s.used.map(x=>x.id)).size,s.used.length);
   s.used.forEach(x=>assert.ok(r.items.find(y=>y.id===x.id).accept.includes(x.side)));checks++;
  }else if(f.mode==='demand'&&a.type==='visit'){
   const v=f.visitors[old.visitorIndex],eligible=i=>old.occupancy[i]<f.slots[i].capacity&&v.needs.includes(old.slots[i]);
   let expected=null;const ordering=f.priority==='route'?v.route:v.needs.flatMap(z=>v.route.filter(i=>old.slots[i]===z));for(const i of ordering)if(eligible(i)){expected=i;break;}
   assert.equal(s.visits.at(-1).slot,expected);checks++;
  }
 }
 assert.equal(s.result.success,true);rows.push({key,actions:actions.length,checks});
}
console.log(JSON.stringify(rows,null,2));
