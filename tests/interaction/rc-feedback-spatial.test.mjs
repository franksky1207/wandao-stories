import test from 'node:test';
import assert from 'node:assert/strict';
import {initialView,updateView,viewProof,photoFeedback,viewResult,initialFold,updateFold,foldProof,foldDisplayCriteria,sweptFold} from '../../src/interaction/challenge/batch1-spatial.mjs';
import {createStack,reduceStack,stackProgress,stability,goal} from '../../src/interaction/challenge/batch1r-stack.mjs';
import {probeThemes,createProbeState,probeProgress,toggleProbeInput,sendProbe,selectProbeRule,submitProbe} from '../../src/interaction/challenge/batch1r-probe.mjs';
import {newStealth,transition,boardFor,visibleCells} from '../../src/interaction/challenge/batch1r-stealth.mjs';

const move=(s,n)=>Array.from({length:Math.abs(n)}).reduce(q=>updateView(q,'move',Math.sign(n)),s);
const shoot=(s,i)=>updateView(s,'snapshot',i);
const fold=(s,panel,target)=>updateFold(s,'fold',{panel,target});
const pack=(s,slot)=>updateFold(s,'pack',slot);

test('C40 four themes: exact per-photo flags match authoritative proof at every reachable station and frame',()=>{
 for(const [v,a] of [['C40-1','02'],['C40-1','20'],['C40-2','11'],['C40-2','40']]){
  for(const dir of [-1,1]){
   let s=initialView(v,a);
   for(let i=0;i<5;i++){
    for(const frame of ['narrow','wide']){
     const q=updateView(s,'frame',frame),p=viewProof(q);
     assert.equal(p.criteria[0].every(([,ok])=>ok),p.a);
     assert.equal(p.criteria[1].every(([,ok])=>ok),p.b);
    }
    s=move(s,dir);
   }
  }
  let s=shoot(shoot(initialView(v,a),0),1);
  assert.equal(viewResult(s),false);assert.match(s.last,/同一位置/);
  assert.ok(photoFeedback(s).length>0);
  assert.ok(s.last.includes('照片'));
 }
});
test('C40 glass: both valid individual photos at same place still explain same fish and position',()=>{
 let s=move(initialView('C40-2','11'),-1);
 s=shoot(s,0);s=updateView(s,'maskStation',-1);s=updateView(s,'mask');
 assert.equal(viewProof(s).b,true);
 s=shoot(s,1);assert.equal(s.completed,false);
 assert.match(s.last,/同一位置/);assert.match(s.last,/同一條魚/);
 const neither=shoot(shoot(initialView('C40-2','11'),0),1);assert.doesNotMatch(neither.last,/重疊同一條魚/);assert.match(neither.last,/鞋影只重疊一條魚/);
});
test('C42 four themes: exact fold proof missing conditions and contact angle; failed pack preserves geometry',()=>{
 for(const [v,a] of [['C42-1','02'],['C42-1','25'],['C42-2','33'],['C42-2','40']]){
  let s=initialFold(v,a);const p=foldProof(s),slot=v==='C42-1'?'right':'deep',before=s.racks;
  const bad=pack(s,slot);assert.deepEqual(bad.racks,before);assert.equal(bad.blocked,true);
  assert.match(bad.message,/未達成/);
  const list=v==='C42-1'?p.criteria:p.criteria.deep;
  for(const [label,ok] of list)if(!ok)assert.ok(bad.message.includes(label),label);
  if(v==='C42-2'){
   const hit=sweptFold(s,1,180),blocked=fold(s,1,180);
   assert.equal(hit.legal,false);assert.match(blocked.message,/折線 1/);assert.match(blocked.message,/相碰/);
   assert.ok(blocked.message.includes(String(hit.firstContact)));
   s=updateFold(s,'attachment');s=updateFold(s,'select',1);
   assert.match(updateFold(s,'attachment').message,/占用/);
  }
 }
});
const put=(s,id,x)=>[{type:'select',id},{type:'position',x},{type:'place'}].reduce(reduceStack,s);
test('C44 no contact and mass direction diagnosed using actual failed layer, objectives independently visible',()=>{
 const empty=stackProgress(createStack('27'));assert.ok(empty.every(([,ok])=>!ok));
 const noContact=put(createStack('23'),'pier',2);assert.match(noContact.feedback,/第1層.*沒有碰到/);
 const tip=[['beam',-.25],['collar',-1.25],['gem',-2]].reduce((s,[id,x])=>put(s,id,x),createStack('27'));
 assert.match(tip.feedback,/第1層.*向左偏/);assert.equal(stability(tip)[0].stable,false);
 const stableWrong=[['pier',-.75],['lintel',-1],['roof',0]].reduce((s,[id,x])=>put(s,id,x),createStack('23'));
 assert.equal(goal(stableWrong).clear,false);assert.equal(goal(stableWrong).window,false);
 const g=stackProgress(stableWrong);assert.ok(g.find(([l])=>l.includes('窗'))&&!g.find(([l])=>l.includes('窗'))[1]);assert.ok(!g.find(([l])=>l.includes('通道'))[1]);
});
const configure=(t,s,v)=>v.reduce((q,x,i)=>x===q.input[i]?q:toggleProbeInput(t,q,i),s);
test('C57 progress shows only public evidence sufficiency; wrong selection points to a real inconsistent row, not the answer',()=>{
 const t=probeThemes['25'];let s=createProbeState(t);
 assert.deepEqual(Object.keys(probeProgress(t,s)).sort(),['chosen','enough','limit','repeated','tested']);
 assert.equal(probeProgress(t,s).enough,false);assert.equal(probeProgress(t,s).repeated,true);
 s=sendProbe(t,configure(t,s,[1,0,0])).state;assert.equal(probeProgress(t,s).enough,false);
 s=sendProbe(t,configure(t,s,[0,1,0])).state;assert.equal(probeProgress(t,s).enough,true);
 let wrong=submitProbe(t,selectProbeRule(t,s,'order-123'));
 assert.equal(wrong.state.result.success,false);assert.match(wrong.reason,/第 1 次測試/);assert.doesNotMatch(wrong.reason,/末件排到前端|order-312/);
 const t2=probeThemes['29'];let r=sendProbe(t2,configure(t2,createProbeState(t2),[0,0,1])).state;
 assert.equal(probeProgress(t2,r).enough,true);assert.ok(submitProbe(t2,selectProbeRule(t2,r,'fold-32')).state.result.success);
});
test('C66 real exposure/collision/exchange carry position and turn from authority, legal exit without mark stays active',()=>{
 const b=boardFor('23');
 let s=newStealth('23');s=transition(s,{type:'move',pos:[2,2]});s=transition(s,{type:'move',pos:[3,2]});
 assert.equal(s.result.reason,'exposed');assert.match(s.feedback,/第 2 拍（第 2 列、第 3 欄）/);assert.match(s.feedback,/燈光照到/);
 assert.ok(visibleCells(b,s.phase).some(p=>p[0]===s.pos[0]&&p[1]===s.pos[1]));
 let q={...newStealth('23'),phase:1,pos:[3,2]};q=transition(q,{type:'move',pos:[4,2]},b);assert.match(q.feedback,/同一格/);
 q={...newStealth('23'),phase:1,pos:[4,2]};q=transition(q,{type:'move',pos:[4,1]},b);assert.match(q.feedback,/迎面交換/);
});

test('C42-2 stored racks remain fulfilled rather than incorrectly failing slot eligibility',()=>{
 for(const a of ['33','40']){
  let s=initialFold('C42-2',a);s=fold(fold(s,1,90),2,90);s=pack(s,'deep');
  assert.ok(foldDisplayCriteria(s).deep.every(([,ok])=>ok));
  assert.ok(foldDisplayCriteria(s).thin.some(([text,ok])=>!ok&&text.includes('切換')));
  s=updateFold(s,'select',1);
  assert.ok(foldDisplayCriteria(s).deep.every(([,ok])=>ok));
  assert.ok(foldDisplayCriteria(s).thin.some(([,ok])=>!ok));
  s=updateFold(s,'attachment');s=fold(fold(s,2,-180),1,180);s=pack(s,'thin');
  assert.ok(s.completed);
  const displayed=foldDisplayCriteria(s);
  assert.ok([...displayed.deep,...displayed.thin].every(([,ok])=>ok));
  assert.ok(![...displayed.deep,...displayed.thin].some(([label])=>label.includes('尚未被占用')));
 }
});
