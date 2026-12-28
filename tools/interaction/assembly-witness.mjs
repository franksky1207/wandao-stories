// Offline only — never included in public player runtime.
import assert from "node:assert/strict";
import {assemblyThemes,stageThemes,initialRoute,routePart,routeMove,initialMachines,machinePart,machineControl,machineResult,evaluateStage} from "../../src/interaction/challenge/batch1-assembly.mjs";
export const routes={
 "C32-1:01":[[{drive:"skid",edge:"S-A"},{drive:"tail",edge:"A-B"},{drive:"skid",edge:"B-G"}],[{drive:"wing",edge:"S-B"},{drive:"skid",edge:"B-A"},{drive:"wing",edge:"A-G"}]],
 "C32-1:20":[[{drive:"wheel",stem:"low",edge:"S-A"},{drive:"feet",stem:"low",edge:"A-B"},{drive:"wheel",stem:"high",edge:"B-G"}],[{drive:"rock",stem:"low",edge:"S-B-short"},{drive:"wheel",stem:"low",edge:"B-A"},{drive:"wheel",stem:"high",edge:"A-G"}]]
};
export const machines={
 "C32-2:40":[[{parts:{hood:"circle"},control:0},{parts:{adapter:"ring",hood:"square"},control:50},{parts:{adapter:"ring",hood:"tilt"},control:25}],[{parts:{hood:"circle"},control:0},{parts:{adapter:"ring",hood:"tilt"},control:75},{parts:{adapter:"ring",hood:"square"},control:100}]],
 "C32-2:32":[[{parts:{hinge:"flat",strike:"wood",pad:"thin"},control:100},{parts:{hinge:"deep",strike:"brass"},control:100},{parts:{hinge:"deep",strike:"brass"},control:50}],[{parts:{hinge:"deep",strike:"wood",pad:"thick"},control:100},{parts:{hinge:"deep",strike:"brass"},control:100},{parts:{hinge:"flat",strike:"brass"},control:75}]]
};
export const stages={
 "C31-1:01":[[["take:0"],["bow:0"],["take:1"],["confetti:1"],["take:2"],["bow:2"]],[["take:1"],["bow:1"],["take:2"],["bow:2"],["take:0"],["confetti:0"]]],
 "C31-1:20":[[["take:1"],["hide:1"],["open:0"],["take:2"],["hide:2"],["close:0"]],[["open:0"],["take:1"],["hide:1"],["close:0"],["take:2"],["hide:2"]]],
 "C31-2:03":[[["sit","tea"],[null,"offer"],["drink",null],["leave","sit"],["offer","drink"],[null,"leave"]],[["tea","sit"],["offer","drink"],[null,"leave"],["sit","offer"],["drink",null],["leave",null]]],
 "C31-2:40":[[["turn:0:-1","turn:1:-1"],[null,null],["turn:2:1",null],["turn:1:1",null],[null,null],[null,null]],[["turn:0:-1","turn:1:-1"],[null,null],["turn:2:1",null],["turn:1:1",null],[null,null],["turn:0:0",null]]]
};
export function runRoute(key,path){const t=assemblyThemes[key];let s=initialRoute(t);for(const row of path){for(const [slot,id] of Object.entries(row))if(slot!=="edge"){const r=routePart(t,s,slot,id);assert(r.ok,r.reason);s=r.state;}const r=routeMove(t,s,row.edge);assert(r.ok,r.reason);s=r.state;}return s;}
export function runMachine(key,configuration){const t=assemblyThemes[key];let s=initialMachines(t);configuration.forEach((m,i)=>{for(const [slot,id] of Object.entries(m.parts)){const r=machinePart(t,s,i,slot,id);assert(r.ok,r.reason);s=r.state;}s=machineControl(t,s,i,m.control);});return s;}
export function exhibitWitness(){
 const cases=[];
 for(const [key,list] of Object.entries(routes)){
  const success=list.map(p=>runRoute(key,p));assert(success.every(s=>s.status==="success"&&s.cargo.length===2),key);assert.notDeepEqual(success[0].history,success[1].history);cases.push({key,success:success.map(s=>({status:s.status,energy:s.energy,swaps:s.swaps,cargo:s.cargo,history:s.history}))});
 }
 for(const [key,list] of Object.entries(machines)){const t=assemblyThemes[key],states=list.map(p=>runMachine(key,p));assert(states.every(s=>machineResult(t,s).success),key);assert.notDeepEqual(states[0],states[1]);cases.push({key,success:states});}
 for(const [key,list] of Object.entries(stages)){const t=stageThemes[key],results=list.map(plan=>evaluateStage(t,plan));assert(results.every(r=>r.success),key+": "+JSON.stringify(results));assert.notDeepEqual(results[0].state.events,results[1].state.events);cases.push({key,success:results.map(r=>({events:r.state.events,coverage:r.state.coverage,drinks:r.state.drinks,turns:r.state.turns,performers:r.state.performers,errors:r.state.errors}))});}
 return cases;
}
if(process.argv[1]?.endsWith("assembly-witness.mjs"))console.log(JSON.stringify({passed:true,cases:exhibitWitness()},null,2));
