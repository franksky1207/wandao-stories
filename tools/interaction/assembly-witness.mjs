// Offline only: representative legal state transitions for P04/P05.
// Never imported by the player workbench; this file is a witness, not a solution/hint system.
import assert from "node:assert/strict";
import {assemblyThemes,stageThemes,changePart,probeAssembly,initialStage,advanceStage,umbrellaCoverage} from "../../src/interaction/participation/batch1-assembly.mjs";
export function exhibitWitness(){
  const cases=[];
  const record=(id,detail)=>cases.push({id,detail});
  let t=assemblyThemes["P05-1:01"];let tail=changePart(t,{},"drive","tail"),wing=changePart(t,tail.parts,"drive","wing");
  assert(tail.ok&&wing.ok);assert.notDeepEqual(probeAssembly(t,tail.parts),probeAssembly(t,wing.parts));
  record("01:RP5-1",{tail:probeAssembly(t,tail.parts),wing:probeAssembly(t,wing.parts)});
  t=assemblyThemes["P05-1:20"];let feet=changePart(t,{},"drive","feet"),high=changePart(t,feet.parts,"stem","high"),wheel=changePart(t,high.parts,"drive","wheel");
  assert(high.ok&&wheel.ok);assert(probeAssembly(t,high.parts).swing>probeAssembly(t,feet.parts).swing);assert(probeAssembly(t,wheel.parts).dx>probeAssembly(t,high.parts).dx);
  record("20:MP01",{feet:probeAssembly(t,feet.parts),high:probeAssembly(t,high.parts),wheel:probeAssembly(t,wheel.parts)});
  t=assemblyThemes["P05-2:40"];const rejected=changePart(t,{},"hood","square");assert.equal(rejected.ok,false);assert.deepEqual(rejected.parts,{});
  let ring=changePart(t,{},"adapter","ring"),square=changePart(t,ring.parts,"hood","square"),tilt=changePart(t,square.parts,"hood","tilt");
  assert(ring.ok&&square.ok&&tilt.ok);assert.notDeepEqual(probeAssembly(t,square.parts).blocked,probeAssembly(t,tilt.parts).blocked);
  const detach=changePart(t,tilt.parts,"adapter",null);assert.deepEqual(detach.parts,{});assert.deepEqual(detach.removed,["hood"]);assert.equal(probeAssembly(t,detach.parts).visible,6);
  record("40:40P06",{square:probeAssembly(t,square.parts),tilt:probeAssembly(t,tilt.parts),detach});
  t=assemblyThemes["P05-2:32"];const deep=changePart(t,{},"hinge","deep"),brass=changePart(t,deep.parts,"strike","brass");
  const badPad=changePart(t,brass.parts,"pad","thin");assert(!badPad.ok);const thick=changePart(t,brass.parts,"pad","thick");assert(thick.ok);
  assert(probeAssembly(t,brass.parts).amplitude>probeAssembly(t,thick.parts).amplitude);const noHinge=changePart(t,thick.parts,"hinge",null);assert.deepEqual(noHinge.parts,{});
  record("32:32P07",{brass:probeAssembly(t,brass.parts),muted:probeAssembly(t,thick.parts),noHinge});
  t=stageThemes["P04-1:01"];let s=initialStage(t);s=advanceStage(t,s,["take:0"]);s=advanceStage(t,s,["confetti:1"]);assert.equal(s.confetti,0);s=advanceStage(t,s,["take:1"]);s=advanceStage(t,s,["confetti:1"]);assert.equal(s.confetti,1);record("01:RP4-1",s);
  t=stageThemes["P04-1:20"];s=initialStage(t);s=advanceStage(t,s,["take:2"]);s=advanceStage(t,s,["open:0"]);s=advanceStage(t,s,["hide:2"]);assert.equal(s.pose[2],-1);s=advanceStage(t,s,["close:0"]);s=advanceStage(t,s,["hide:2"]);assert.equal(s.pose[2],2);record("20:MP06",s);
  t=stageThemes["P04-2:03"];s=initialStage(t);s=advanceStage(t,s,["sit","sit"]);assert.equal(s.seat,0);s=advanceStage(t,s,["tea","tea"]);assert.equal(s.cup,0);s=advanceStage(t,s,["offer","drink"]);assert.equal(s.cup,1);assert.equal(s.sips,1);record("03:P05",s);
  t=stageThemes["P04-2:40"];s=initialStage(t);const before=umbrellaCoverage(s);s=advanceStage(t,s,["turn:0:1","turn:0:-1"]);assert.equal(s.umbrella[0],1);assert(s.notes[1].includes("左軌"));const first=umbrellaCoverage(s);s=advanceStage(t,s,["turn:1:-1","turn:2:1"]);assert.equal(s.umbrella[0],1);record("40:40P27",{before,first,after:umbrellaCoverage(s),state:s});
  return cases;
}
if(process.argv[1]?.endsWith("assembly-witness.mjs"))console.log(JSON.stringify({passed:true,cases:exhibitWitness()},null,2));
