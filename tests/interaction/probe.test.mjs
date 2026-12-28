import test from "node:test";
import assert from "node:assert/strict";
import {games,probeThemes,applyProbeRule,createProbeState,toggleProbeInput,resetProbeDraft,sendProbe,selectProbeRule,submitProbe} from "../../src/interaction/challenge/batch1r-probe.mjs";
import {witnessProbe,examples} from "../../tools/interaction/probe-witness.mjs";
const input=(t,s,a)=>{a.forEach((v,i)=>{if(s.input[i]!==v)s=toggleProbeInput(t,s,i)});return s;};
test("唯一實作版本C57-3，兩自然題材及白話guide",()=>{
 assert.equal(games.length,1);assert.equal(games[0].id,"C57");assert.equal(games[0].versions[0].id,"C57-3");
 assert.deepEqual(games[0].versions[0].themes.map(t=>t.academyId),["25","29"]);assert(games[0].versions[0].themes.every(t=>Object.values(t.playerGuide).every(v=>v.length>0)));
});
test("兩院規則實質不同：轉接保序/重排，翻膜只改被觸發的實體牌面",()=>{
 const a=probeThemes[25],b=probeThemes[29];assert.deepEqual(applyProbeRule(a,"order-312",[1,0,0]),[0,1,0]);assert.deepEqual(applyProbeRule(a,"order-312",[1,1,0]),[0,1,1]);
 assert.deepEqual(applyProbeRule(b,"fold-32",[0,0,1]),[0,1,1]);assert.deepEqual(applyProbeRule(b,"fold-32",[0,1,0]),[0,1,0]);assert.deepEqual(applyProbeRule(b,"fold-32",[1,1,1]),[1,0,1]);
 assert.equal(applyProbeRule(b,"order-312",[0,1,0]),null);
});
test("兩院全部6種隱規則有深度2合法證明；單次探測無法保證辨識",()=>{
 const w=witnessProbe();assert.equal(w.length,2);assert(w.every(x=>x.branches.length===6&&x.oneQueryMax<x.hiddenValues));assert(w.every(x=>x.branches.every(y=>y.success&&y.queries.length>=1&&y.queries.length<=2)));assert(w.every(x=>x.branches.some(y=>y.queries.length===2)));
});
test("猜中隱值仍不算勝：未查／只有一次資訊／耗盡重複均拒絕",()=>{
 for(const [a,e] of Object.entries(examples)){
  const t=probeThemes[a];let s=selectProbeRule(t,createProbeState(t),e.hiddenId);assert.equal(submitProbe(t,s).state,s);
  s=input(t,s,e.queries[0]);s=sendProbe(t,s).state;assert.equal(submitProbe(t,s).state,s);
  s=sendProbe(t,s).state;const out=submitProbe(t,s);assert.equal(out.state.status,"failure");assert(!out.state.result.success);assert.equal(sendProbe(t,out.state).accepted,false);assert.equal(submitProbe(t,out.state).accepted,false);
 }
});
test("實際兩種不同合法查詢策略皆成功，重送不自動淘汰也不追加隱規則",()=>{
 for(const [a,e] of Object.entries(examples)){
  const t=probeThemes[a];for(const strategy of [e.queries,e.alternative]){
   let s=createProbeState(t);assert.deepEqual(Object.keys(s).sort(),["input","probes","records","result","selected","status"]);
   for(const q of strategy){let prev=s;s=input(t,s,q);s=sendProbe(t,s).state;assert.equal(s.records.length,prev.records.length+1);assert.equal(s.result,null);}
   const r=submitProbe(t,selectProbeRule(t,s,e.hiddenId));assert(r.state.result.success);assert.equal(r.state.probes,2);assert.equal(r.state.records.length,3);
  }
 }
});
test("證據唯一但選錯判失敗；同一事實重試固定，不靠抽中",()=>{
 const a=probeThemes[25],e=examples[25];let s=createProbeState(a);
 for(const q of e.queries)s=sendProbe(a,input(a,s,q)).state;
 const wrong=submitProbe(a,selectProbeRule(a,s,"order-123"));assert.equal(wrong.state.status,"failure");assert(!wrong.state.result.success);
 const reset=createProbeState(a);assert.deepEqual(reset.records,createProbeState(a).records);assert.deepEqual(sendProbe(a,input(a,reset,e.queries[0])).state.records[1].output,e.outputs[0]);
});
test("非法輸入、位置、規則、偽造回件、超額查詢不被接受且原態不改",()=>{
 const t=probeThemes[29],s=createProbeState(t);assert.equal(toggleProbeInput(t,s,3),s);assert.equal(toggleProbeInput(t,s,1.5),s);assert.equal(selectProbeRule(t,s,"other"),s);
 assert.equal(sendProbe(t,{...s,input:[0,2,0]}).accepted,false);assert.equal(applyProbeRule(t,"fold-32",[0,0]),null);
 const fake={...s,selected:"fold-32",records:[{kind:"sample",input:[0,0,0],output:[1,0,0]}]};assert(!submitProbe(t,fake).accepted);
 const a=toggleProbeInput(t,s,0);assert.notDeepEqual(a.input,s.input);assert.deepEqual(s.input,[0,0,0]);assert.deepEqual(resetProbeDraft(t,a).input,s.input);
 let f=sendProbe(t,s).state;f=sendProbe(t,f).state;assert.equal(toggleProbeInput(t,f,0),f);assert.equal(resetProbeDraft(t,f),f);assert.equal(sendProbe(t,f).state,f);
});
test("規則實驗不強制兩次：若一次實際回件已能唯一辨認，合法提早成功",()=>{
 const t=probeThemes[29],s=sendProbe(t,input(t,createProbeState(t),[0,0,1])).state;
 assert.deepEqual(s.records.at(-1).output,[0,1,1]);const r=submitProbe(t,selectProbeRule(t,s,"fold-32"));assert(r.state.result.success);assert.equal(r.state.probes,1);
});
