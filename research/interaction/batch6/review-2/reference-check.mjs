// Offline independent references for representative puzzle model boards.
import assert from 'node:assert/strict';
import {getLoadFixture,createLoad,selectCounter,startLoad,loadStep} from '../../../../src/interaction/challenge/batch6-d.mjs';
const rows=[];
for(const id of ['05','20']){
 const f=getLoadFixture(id);let checks=0,wins=0,losses=0;
 for(const c of [-1,0,1]){
  const s=createLoad(f);assert.equal(startLoad(f,s),false);assert.equal(s.status,'ready');assert.equal(selectCounter(f,s,c),true);assert.equal(startLoad(f,s),true);assert.equal(selectCounter(f,s,-c),false);
  const mass=4+f.mass,center=x=>(2*c+f.mass*x)/mass,stable=x=>Math.abs(center(x))<=.9+1e-9&&Math.abs(x)+.2<=2.6+1e-9;
  const valid=f.route.every(stable);let min=Infinity,max=-Infinity;
  while(!s.result){loadStep(f,s);const q=center(s.x);assert.ok(Math.abs(q-s.pose.com)<1e-10);assert.equal(s.pose.stable,stable(s.x));min=Math.min(min,q);max=Math.max(max,q);checks++;}
  assert.equal(s.result.success,valid);if(valid){wins++;assert.equal(s.seg,f.route.length-1);}else{losses++;assert.ok(Math.abs(center(s.failure.crossingX))-0.9<1e-10);}
 }
 rows.push({key:'C44-2:'+id,checks,wins,losses});
}

import {listFixtures as paths,getFixture,makePrototype} from '../../../../src/interaction/challenge/batch6-c.mjs';
import {witnessFor,failureFor} from '../../../../tools/interaction/batch6-c-witness.mjs';
const equals=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const key of paths().filter(k=>k.startsWith('C35'))){
 const f=getFixture(key),p=makePrototype(key),branch=f.nodes.filter(n=>n.options.length);
 const configs=branch.reduce((all,n)=>all.flatMap(c=>n.options.map(to=>({...c,[n.id]:to}))),[{}]);let cases=0,wins=0,losses=0;
 function compare(s,opts){
  let n=s;
  for(const [from,to] of Object.entries(opts)){if(s.closed.some(x=>x[0]===from&&x[1]===to))return null;n=p.reduce(n,{type:'route',from,to});}
  let at='S',route=['S'],outcome='limit';
  for(let i=0;i<f.maxHop;i++){
   const to=opts[at];if(!to||s.closed.some(x=>x[0]===at&&x[1]===to)){outcome='closed';break;}route.push(to);at=to;
   if(f.forbidden.includes(to)){outcome='forbidden';break;}
   if(f.targets.includes(to)){outcome=to===f.targets[s.packet]?'good':'wrong';break;}
  }
  n=p.reduce(n,{type:'send'});while(n.phase==='running')n=p.reduce(n,{type:'step'});
  assert.deepEqual(outcome==='good'?n.history.at(-1).path:n.path,route);assert.equal(n.result?.success===false,outcome!=='good');if(outcome==='good'){assert.equal(n.history.at(-1).target,f.targets[s.packet]);wins++;}else losses++;cases++;return outcome==='good'?n:null;
 }
 for(const c of configs){const n=compare(p.initial(),c);if(n)for(const b of configs)compare(n,b);}
 rows.push({key,cases,wins,losses});
}
const rad=x=>x*Math.PI/180;
function armHit(p,q,h,tilt,r){const dx=q.x-p.x,dy=q.y-p.y,along=dx*Math.cos(rad(h))+dy*Math.sin(rad(h)),across=-dx*Math.sin(rad(h))+dy*Math.cos(rad(h)),length=Math.sin(rad(tilt)),outside=along-Math.max(0,Math.min(length,along));return Math.hypot(outside,across)<=.115+r+1e-9;}
for(const key of paths().filter(k=>k.startsWith('C51'))){
 const f=getFixture(key),p=makePrototype(key);let steps=0,checks=0,win=0,loss=0;
 for(const actions of [witnessFor(key),failureFor(key)]){
  let s=p.initial();
  for(const a of actions){
   if(a.type!=='resolve'){s=p.reduce(s,a);assert.ok(Object.values(s.stock).every(x=>x>=0));continue;}
   while(s.phase==='running'){
    const previous=s,falling=Object.values(s.pieces).filter(x=>x.state==='falling').sort((a,b)=>a.id.localeCompare(b.id));let incoming=new Set(),goal=new Set(s.hitGoals),bad=new Set(s.hitForbidden);
    for(const v of falling){const angle=Math.min(v.tilt+15,90),arms=v.type==='fork'?[v.heading-45,v.heading+45]:[v.heading];
     for(const q of Object.values(s.pieces).filter(q=>q.id!==v.id&&q.state==='upright')){
      if(arms.some(h=>armHit(v,q,h,angle,.095)&&Math.cos(rad(h-q.heading))>1e-8))incoming.add(q.id);checks++;
     }
     for(const q of f.goals){if(arms.some(h=>armHit(v,q,h,angle,.12)))goal.add(q.id);checks++}
     for(const q of f.forbidden){if(arms.some(h=>armHit(v,q,h,angle,.12)))bad.add(q.id);checks++}
    }
    s=p.reduce(s,{type:'step'});assert.deepEqual([...goal].sort(),s.hitGoals.slice().sort());assert.deepEqual([...bad].sort(),s.hitForbidden.slice().sort());
    for(const id of incoming){assert.equal(s.pieces[id].state,'falling');assert.equal(s.pieces[id].tilt,0);}
    for(const v of falling){assert.equal(s.pieces[v.id].tilt,Math.min(v.tilt+15,90));assert.equal(s.pieces[v.id].state,v.tilt+15>=90?'fallen':'falling');}
    assert.equal(s.tick,previous.tick+1);steps++;
   }
  }
  if(s.result.success)win++;else loss++;
 }
 assert.equal(win,1);assert.equal(loss,1);rows.push({key,steps,checks,win,loss});
}
console.log(JSON.stringify(rows,null,2));
