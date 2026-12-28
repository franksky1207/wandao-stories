import test from "node:test";
import assert from "node:assert/strict";
import {games,assemblyThemes,stageThemes,changePart,probeAssembly,initialStage,advanceStage,umbrellaCoverage} from "../../src/interaction/participation/batch1-assembly.mjs";
import {exhibitWitness} from "../../tools/interaction/assembly-witness.mjs";
test("正式P04/P05各兩版本、每版兩個不同合法院題材",()=>{
 assert.deepEqual(games.map(g=>g.id),["P05","P04"]);
 for(const game of games){assert.equal(game.versions.length,2);for(const v of game.versions){assert.equal(v.themes.length,2);assert.equal(new Set(v.themes.map(x=>x.academyId)).size,2);}}
 assert.equal(exhibitWitness().length,8);
});
test("P05未知件及插槽拒絕、純初態不變",()=>{
 const theme=assemblyThemes["P05-2:40"],original={adapter:"ring"};
 assert.deepEqual(changePart(theme,original,"xxx","circle").parts,original);
 assert.equal(changePart(theme,original,"hood","invalid").ok,false);
 const r=changePart(theme,original,"hood","square");assert.deepEqual(original,{adapter:"ring"});assert.deepEqual(r.parts,{adapter:"ring",hood:"square"});
});
test("P05圓罩／方環互斥，卸依賴後六光全露",()=>{
 const t=assemblyThemes["P05-2:40"];const circle=changePart(t,{},"hood","circle");assert(circle.ok);
 const ring=changePart(t,circle.parts,"adapter","ring");assert.deepEqual(ring.parts,{adapter:"ring"});assert.deepEqual(ring.removed,["hood"]);
 const square=changePart(t,ring.parts,"hood","square");const rays=probeAssembly(t,square.parts,100);assert(rays.visible<6);assert.notDeepEqual(rays.blocked,probeAssembly(t,square.parts,0).blocked);
 assert.deepEqual(changePart(t,square.parts,"adapter",null).parts,{});
});
test("P05全部相容件的任意單次換件與卸件不留下非法依賴",()=>{
 const t=assemblyThemes["P05-2:32"],parts={hinge:"deep",strike:"brass",pad:"thick"};
 const changed=changePart(t,parts,"hinge","flat");assert(changed.ok);assert.deepEqual(changed.parts,{hinge:"flat",strike:"brass"});assert.equal(probeAssembly(t,changed.parts,100).limit,65);
 assert.equal(changePart(t,changed.parts,"pad","thick").ok,false);assert.equal(changePart(t,changed.parts,"pad","thin").ok,false);
 assert.equal(probeAssembly(t,{},100).amplitude,0);assert.equal(probeAssembly(t,parts,0).angle,0);
});
test("P04首拍未接物不能執行持物動作，原state不被改寫",()=>{
 const t=stageThemes["P04-1:01"],s0=initialStage(t),s1=advanceStage(t,s0,["confetti:0"]);assert.equal(s1.beat,1);assert.equal(s1.holder,null);assert.equal(s1.confetti,0);assert.equal(s0.beat,0);
});
test("P04雙軌競用公開左軌優先，先遞茶後動作可形成有效因果",()=>{
 const t=stageThemes["P04-2:03"];let s=advanceStage(t,initialStage(t),["tea","tea"]);assert.equal(s.cup,0);
 s=advanceStage(t,s,["offer","drink"]);assert.equal(s.cup,1);assert.equal(s.sips,1);
 s=advanceStage(t,s,["sit","sit"]);assert.equal(s.seat,0);
 s=advanceStage(t,s,["leave","sit"]);assert.equal(s.seat,1);
});
test("P04有界拍表及空拍保留狀態，無越界自動執行",()=>{
 const t=stageThemes["P04-2:40"];let s=initialStage(t);
 s=advanceStage(t,s,["turn:0:1","turn:0:-1"]);assert.deepEqual(s.umbrella,[1,0,0]);assert.equal(umbrellaCoverage(s).length,4);
 for(let i=1;i<t.beats;i++)s=advanceStage(t,s,[null,null]);
 const same=advanceStage(t,s,["turn:0:-1"]);assert.equal(same.beat,6);assert.deepEqual(same.umbrella,[1,0,0]);assert.equal(same,s);
});
