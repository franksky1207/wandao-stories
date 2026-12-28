// Usage: git show 17325fa:src/interaction/challenge/batch1-assembly.mjs >/tmp/original-a.mjs; same for flow -> /tmp/original-f.mjs
// node research/interaction/batch1rc/assembly-flow/authority-compare.mjs /tmp/original-a.mjs /tmp/original-f.mjs
import {pathToFileURL} from 'node:url';
import * as newA from '../../../../src/interaction/challenge/batch1-assembly.mjs';
import * as newF from '../../../../src/interaction/challenge/batch1-flow.mjs';
const oldA=await import(pathToFileURL(process.argv[2]).href),oldF=await import(pathToFileURL(process.argv[3]).href);
import assert from 'node:assert/strict';
let seed=32453,count={stages:0,routeOperations:0,machineOperations:0,flowOperations:0,linkOperations:0};
const rnd=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n);
const noFeedback=x=>{const c=structuredClone(x);delete c.feedback;delete c.notes;if(c.result)delete c.result.reason;if(c.errors)c.errors=c.errors.map(e=>e.beat);return c};
for(const [key,t] of Object.entries(oldA.stageThemes)){
 const n=newA.stageThemes[key];
 for(let i=0;i<1000;i++){const plan=Array.from({length:t.beats},()=>Array.from({length:t.tracks.length},()=>t.actions[rnd(t.actions.length+1)]?.id??null));
  const a=oldA.evaluateStage(t,plan),b=newA.evaluateStage(n,plan);assert.equal(a.success,b.success,key);assert.deepEqual(noFeedback(a.state),noFeedback(b.state),key);
  count.stages++;
 }
}
for(const [key,t] of Object.entries(oldA.assemblyThemes)){
 const n=newA.assemblyThemes[key];
 if(['dragon','vase'].includes(t.kind)){
  for(let i=0;i<100;i++){
   let a=oldA.initialRoute(t),b=newA.initialRoute(n);
   for(let j=0;j<30;j++){let oldR,newR;
    if(rnd(3)===0){const edges=oldA.routeBoard(t).edges,edge=edges[rnd(edges.length)];oldR=oldA.routeMove(t,a,edge.id);newR=newA.routeMove(n,b,edge.id);}
    else{const slot=t.slots[rnd(t.slots.length)],id=slot.parts[rnd(slot.parts.length+1)]?.id??null;oldR=oldA.routePart(t,a,slot.id,id);newR=newA.routePart(n,b,slot.id,id);}
    assert.equal(oldR.ok,newR.ok,key);assert.deepEqual(oldR.state,newR.state,key);a=oldR.state;b=newR.state;count.routeOperations++;
   }
  }
 }else{
  for(let i=0;i<100;i++){
   let a=oldA.initialMachines(t),b=newA.initialMachines(n);
   for(let j=0;j<30;j++){
    const m=rnd(3),slot=t.slots[rnd(t.slots.length)],id=slot.parts[rnd(slot.parts.length+1)]?.id??null;
    if(rnd(3)===0){const value=rnd(5)*25;a=oldA.machineControl(t,a,m,value);b=newA.machineControl(n,b,m,value);}
    else{const ar=oldA.machinePart(t,a,m,slot.id,id),br=newA.machinePart(n,b,m,slot.id,id);assert.equal(ar.ok,br.ok,key);a=ar.state;b=br.state;}
    assert.deepEqual(a,b,key);const ar=oldA.machineResult(t,a),br=newA.machineResult(n,b);assert.equal(ar.success,br.success);assert.deepEqual(ar.goals,br.goals);count.machineOperations++;
   }
  }
 }
}
for(const id of ['21','22','07']){
 for(let i=0;i<100;i++){let a=oldF.newFlow(id),b=newF.newFlow(id);
  for(let j=0;j<30;j++){const type=rnd(3),act=type===0?{type:'step'}:type===1?{type:'configure',source:rnd(2),config:{x:rnd(7),y:rnd(5),dir:rnd(4)}}:{type:'turn',source:rnd(2),dir:rnd(4)};
   a=oldF.flowReduce(a,act);b=newF.flowReduce(b,act);assert.deepEqual(noFeedback(a),noFeedback(b),id);count.flowOperations++;}
 }
}
for(const id of ['35','23','09']){
 for(let i=0;i<100;i++){let a=oldF.newLink(id),b=newF.newLink(id);
  for(let j=0;j<30;j++){const type=rnd(3),act=id==='35'?(type===0?{type:'lock'}:{type:'pull',side:rnd(2)?'left':'right',delta:rnd(2)?1:-1}):{type:'edge',index:rnd(3),delta:rnd(2)?1:-1};
   a=oldF.linkReduce(a,act);b=newF.linkReduce(b,act);assert.deepEqual(noFeedback(a),noFeedback(b),id);count.linkOperations++;}
 }
}
console.log(JSON.stringify({seed:32453,...count,identicalAuthority:true},null,2));
