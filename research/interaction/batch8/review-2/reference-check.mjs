// Independent finite card and schedule reference, offline only.
import assert from 'node:assert/strict';
import {listFixtures,getFixture,makePrototype} from '../../../../src/interaction/challenge/batch8-c.mjs';
import {getRelayFixture,createRelay,relayConfigure,startRelay,relayStep} from '../../../../src/interaction/challenge/batch8-d.mjs';
const rows=[];
function refCase(f,c,program,loop){
 let p=0,a=0;const closed=new Set(c.closed),goods=new Set(c.goods),events=[];
 const finish=()=>({success:p===c.goal&&!goods.size,p,a,closed:[...closed],goods:[...goods],events});
 for(let i=0;i<100;i++){
  const op=program[loop?i%program.length:i];if(!op)break;
  const prev=p;
  if(op==='move'){
   if(p>=c.goal||closed.has(p+1))return {...finish(),success:false};p++;
  }else if(op==='take'){
   if(!goods.delete(p))return {...finish(),success:false};
  }else if(op==='open'||op==='if-open'){
   if(!closed.has(p+1)){if(op==='open')return {...finish(),success:false};events.push({op,real:false,p,a});continue;}
   closed.delete(p+1);
  }
  a++;events.push({op,real:true,p,a});
  if(p===c.goal&&!goods.size)return finish();
  if(a>=f.maxActions)return {...finish(),success:false};
 }
 return {...finish(),success:false};
}
for(const k of listFixtures()){
 const f=getFixture(k),p=makePrototype(k);let checked=0,wins=0,cases=0;
 for(const loop of f.mode==='loop'?[false,true]:[false]){
  function visit(program){
   if(program.length){
    checked++;let s={...p.initial(),status:'active'};if(loop)s=p.reduce(s,{type:'loop'});for(const command of program)s=p.reduce(s,{type:'add',command});s=p.reduce(s,{type:'start'});
    const expected=f.cases.map(c=>refCase(f,c,program,loop)),success=expected.every(x=>x.success);let steps=0;
    while(s.status!=='complete'){
     s=p.reduce(s,{type:s.phase==='between'?'next':'step'});assert.ok(++steps<=200);
    }
    assert.equal(s.result.success,success,k+JSON.stringify(program));assert.deepEqual(s.program,program);
    for(let i=0;i<s.history.length;i++){
     const z=s.history[i].current,e=expected[i];assert.equal(e.success,true);assert.deepEqual(z.pos,e.p);assert.deepEqual(z.actionCount,e.a);assert.deepEqual(z.closed,e.closed);assert.deepEqual(z.goods,e.goods);assert.deepEqual(s.history[i].program,program);cases++;
     assert.deepEqual(z.events.map(a=>({op:a.op,real:a.kind!=='condition-false',p:a.pos,a:a.actions})),e.events);
    }
    if(success)wins++;
   }
   if(program.length<f.slots-(loop?1:0))for(const c of f.commands)visit([...program,c]);
  }
  visit([]);
 }
 rows.push({key:k,checked,wins,successfulScenarioChecks:cases});
}
for(const id of ['02','10']){
 const f=getRelayFixture(id);let checked=0,wins=0,ownerTransfers=0,recognised=[];
 for(const pPhase of f.pPhases)for(const rPhase of f.rPhases)for(const reverse of [false,true]){
  const production=[pPhase,pPhase+f.pPeriod],receipt=[rPhase,rPhase+f.rPeriod],order=(reverse?[...f.items].reverse():f.items).map(i=>i.id);
  let reason='',held=null,produced=0,received=0;
  for(let b=1;b<=f.finalBeat;b++){
   if(held!==null&&b-held.at>f.expiry){reason='expired';break;}
   if(production.includes(b)){if(held!==null){reason='full';break;}held={at:b,id:order[produced++]};}
   if(receipt.includes(b)){
    if(!held){reason='empty';break;}
    if(held.id!==f.items[received].id){reason='wrong';break;}
    const [lo,hi]=f.windows[received];if(b<lo||b>hi){reason='window';break;}
    if(received===0&&held.at>f.split){reason='boundary';break;}received++;held=null;
   }
  }
  const success=!reason&&received===2&&produced===2&&held===null;
  const s=createRelay(f);relayConfigure(f,s,{pPhase,rPhase,order});startRelay(f,s);while(!s.result)relayStep(f,s);
  assert.equal(s.result.success,success,id+JSON.stringify({pPhase,rPhase,reverse}));checked++;
  const owners=new Map();
  for(const event of s.history)for(const transfer of event.transfers){
   assert.equal(owners.get(transfer.id)??null,transfer.from);owners.set(transfer.id,transfer.to);ownerTransfers++;
  }
  for(const [item,owner] of owners)assert.equal(s.items[item].owner,owner);
  if(success){assert.deepEqual(s.deliveries.map(x=>[x.id,x.producedAt,x.receivedAt]),f.items.map((x,i)=>[x.id,production[i],receipt[i]]));assert.equal(s.boundary.slot,order[0]);wins++;}
  else recognised.push(reason||'unfinished');
 }
 rows.push({key:'C31-4:'+id,checked,wins,ownerTransfers,failures:[...new Set(recognised)]});
}
console.log(JSON.stringify(rows,null,2));
