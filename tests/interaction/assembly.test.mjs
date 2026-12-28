import test from "node:test";
import assert from "node:assert/strict";
import {games,assemblyThemes,stageThemes,changePart,probeAssembly,initialRoute,routePart,routeMove,initialMachines,machinePart,machineControl,machineResult,usedParts,challengeStageInitial,challengeStageStep,evaluateStage,stageResult} from "../../src/interaction/challenge/batch1-assembly.mjs";
import {exhibitWitness,machines,stages,runRoute,runMachine,routes} from "../../tools/interaction/assembly-witness.mjs";
test("C31/C32正式兩個已實作版本，各版原兩題材，八題材皆有兩組獨立合法勝證",()=>{
 assert.deepEqual(games.map(g=>g.id),["C31","C32"]);
 assert.deepEqual(games.flatMap(g=>g.versions.map(v=>v.id)),["C31-1","C31-2","C32-1","C32-2"]);
 for(const g of games)for(const v of g.versions){assert.equal(v.themes.length,2);for(const t of v.themes)assert(Object.values(t.playerGuide).every(Boolean));}
 assert.equal(exhibitWitness().length,8);
});
test("移動裝置不能跳站、缺零件、能力不合拒絕，原態與電力不改寫",()=>{
 const t=assemblyThemes["C32-1:01"],s=initialRoute(t);assert.equal(routeMove(t,s,"S-A").state,s);assert.equal(routeMove(t,s,"B-G").ok,false);
 const w=routePart(t,s,"drive","wing").state;assert.equal(routeMove(t,w,"S-A").ok,false);assert.equal(w.energy,8);assert.equal(s.parts.drive,undefined);
 const move=routeMove(t,w,"S-B");assert(move.ok);assert.deepEqual(move.state.cargo,["B"]);assert.equal(move.state.energy,5);assert.equal(move.state.swaps,2);
 const skid=routePart(t,move.state,"drive","skid").state;
 const exit=routeMove(t,skid,"B-G");assert.equal(exit.state.status,"failure");assert.equal(exit.state.cargo.length,1);assert.equal(routeMove(t,exit.state,"B-A").ok,false);
});
test("改裝在出發才扣；重複切換未出發不扣，超出額度或電量不得通過",()=>{
 const t=assemblyThemes["C32-1:20"],s=initialRoute(t);let x=routePart(t,s,"drive","wheel").state;x=routePart(t,x,"stem","low").state;
 assert.equal(routeMove(t,x,"S-B").ok,false);assert.equal(routeMove(t,x,"S-B-short").ok,false);
 let a=routeMove(t,x,"S-A").state;assert.equal(a.swaps,2);assert.equal(a.energy,5);
 a=routePart(t,a,"drive","rock").state;a=routePart(t,a,"drive","feet").state;assert.equal(a.swaps,2);
 let fail=routeMove(t,{...a,swaps:0},"A-B");assert(!fail.ok);assert.equal(fail.state.location,"A");
 fail=routeMove(t,{...a,energy:1},"A-B");assert(!fail.ok);
 const actual=routeMove(t,a,"A-B").state;assert.equal(actual.swaps,1);assert.equal(actual.energy,3);
 assert.equal(runRoute("C32-1:20",routes["C32-1:20"][0]).status,"success");
});
test("相容裝置拒未知件、插槽及超額庫存；拆依賴真正歸還，非複製",()=>{
 const t=assemblyThemes["C32-2:40"],s=initialMachines(t);
 assert(!machineResult(t,s).success);assert(!machinePart(t,s,0,"hood","square").ok);assert(!machinePart(t,s,0,"bad","x").ok);
 let x=machinePart(t,s,0,"hood","circle").state;
 let x2=machinePart(t,x,1,"hood","circle");assert(!x2.ok);assert.equal(x2.state,x);
 x=machinePart(t,x,0,"adapter","ring").state;assert.deepEqual(x.machines[0].parts,{adapter:"ring"});assert.equal(usedParts(x).circle,undefined);
 x=machinePart(t,x,0,"hood","square").state;assert(probeAssembly(t,x.machines[0].parts,50).visible<6);
 x=machinePart(t,x,0,"adapter",null).state;assert.deepEqual(x.machines[0].parts,{});assert.equal(usedParts(x).square,undefined);assert.equal(usedParts(x).ring,undefined);
});
test("門具相容限制、角度與震紋為真目標，不裝碰片的空門絕不通關",()=>{
 const t=assemblyThemes["C32-2:32"],s=initialMachines(t);let x=machinePart(t,s,0,"hinge","deep").state;x=machineControl(t,x,0,100);
 assert.equal(machineResult(t,x).goals[0],false);
 x=machinePart(t,x,0,"strike","brass").state;assert.equal(machinePart(t,x,0,"pad","thin").ok,false);
 x=machinePart(t,x,0,"pad","thick").state;assert(probeAssembly(t,x.machines[0].parts,100).amplitude<=2);
 x=machinePart(t,x,0,"hinge","flat").state;assert.equal(x.machines[0].parts.pad,undefined);assert.equal(usedParts(x).thick,undefined);
 const valid=runMachine("C32-2:32",machines["C32-2:32"][0]);assert(machineResult(t,valid).success);
 const invalid=machineControl(t,valid,1,25);assert(!machineResult(t,invalid).success);assert(machineResult(t,valid).success);
});
test("八題材未操作不能通過；排演重複執行結果一致，錯誤仍不得以播放代替勝利",()=>{
 for(const [key,t] of Object.entries(stageThemes)){const blank=Array.from({length:6},()=>Array(t.tracks.length).fill(null));assert(!evaluateStage(t,blank).success,key);const p=stages[key][0];assert.deepEqual(evaluateStage(t,p),evaluateStage(t,p));}
 const t=stageThemes["C31-1:01"],s=challengeStageInitial(t);const next=challengeStageStep(t,s,["confetti:1"]);assert.equal(next.confetti,0);assert.equal(next.errors.length,1);assert.equal(s.beat,0);
 const p=structuredClone(stages["C31-1:01"][0]);p[1]=["confetti:0"];assert(!evaluateStage(t,p).success);
});
test("紙鶴與燈偶穿幕需要接棒、合法窗口及不同通道，打開框不能取代穿幕",()=>{
 const t=stageThemes["C31-1:20"];const p=structuredClone(stages["C31-1:20"][0]);p[2]=[null];const r=evaluateStage(t,p);assert(!r.success);assert(r.state.errors.length>0);
 const x=evaluateStage(t,stages["C31-1:20"][1]);assert.equal(new Set(x.state.events.filter(e=>e.type==="hide").map(e=>e.side)).size,2);
});
test("茶杯和椅子共享原子資源，只有持杯入座且在窗口的兩個不同角色可成功",()=>{
 const t=stageThemes["C31-2:03"];let s=challengeStageInitial(t);s=challengeStageStep(t,s,["tea","tea"]);assert.equal(s.cup,0);assert.equal(s.errors.length,1);
 const r=challengeStageStep(t,s,["drink",null]);assert.equal(r.sips,0);assert.equal(r.errors.length,2);
 const x=evaluateStage(t,stages["C31-2:03"][1]);assert(x.success);assert.deepEqual(x.state.drinks,[1,0]);assert.equal(x.state.seat,null);
});
test("雙軌同拍同傘不重複執行；實際有效改向≤5，覆蓋依每拍幾何",()=>{
 const t=stageThemes["C31-2:40"];let s=challengeStageStep(t,challengeStageInitial(t),["turn:0:-1","turn:0:1"]);assert.deepEqual(s.umbrella,[-1,0,0]);assert.equal(s.turns,1);assert.equal(s.errors.length,1);
 s=challengeStageStep(t,s,["turn:0:-1","turn:1:0"]);assert.equal(s.turns,1);
 const w=evaluateStage(t,stages["C31-2:40"][0]);assert(w.success);assert.deepEqual(w.state.coverage,[6,3,3,6]);assert.equal(w.state.turns,4);
 const excessive=evaluateStage(t,[["turn:0:-1","turn:1:-1"],["turn:0:1","turn:1:1"],["turn:0:-1","turn:1:-1"],[null,null],[null,null],[null,null]]);assert(!excessive.success);assert.equal(excessive.state.turns,5);
 assert.equal(challengeStageStep(t,w.state,["turn:0:1"]),w.state);
 assert(stageResult(t,w.state).success);
});
