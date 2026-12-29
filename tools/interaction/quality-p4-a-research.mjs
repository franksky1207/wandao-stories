import {getRelayFixture,createRelay,relayConfigure,startRelay,relayStep} from '../../src/interaction/challenge/batch8-d.mjs';
import {assemblyThemes,initialMachines,machinePart,machineControl,machineChecks,machineResult} from '../../src/interaction/challenge/batch1-assembly.mjs';
const relay=[];
for(const id of ['02','10']){
 const f=getRelayFixture(id),rows=[];
 for(const pPhase of f.pPhases)for(const rPhase of f.rPhases)for(const reverse of [false,true]){const s=createRelay(f);relayConfigure(f,s,{pPhase,rPhase,order:reverse?f.items.map(x=>x.id).reverse():f.items.map(x=>x.id)});startRelay(f,s);while(!s.result)relayStep(f,s);rows.push({pPhase,rPhase,reverse,success:s.result.success,reason:s.result.reason,delivery:s.deliveries});}
 const counts={};for(const r of rows.filter(r=>!r.success)){const category=r.reason.includes('槽已滿')?'滿槽先產':r.reason.includes('留存超期')?'期限':r.reason.includes('交錯物件')?'原件':r.reason.includes('開放拍')?'時間窗':r.reason.includes('沒有原件')?'空槽':r.reason.includes('第一件')?'跨輪':'其它';counts[category]=(counts[category]??0)+1;}
 relay.push({id,planCount:rows.length,successCount:rows.filter(r=>r.success).length,counts,rows});
}
const t=assemblyThemes['C32-2:40'];const options=[{parts:{}},{parts:{adapter:'ring'}},{parts:{hood:'circle'}},{parts:{adapter:'ring',hood:'square'}},{parts:{adapter:'ring',hood:'tilt'}}].flatMap(m=>[0,25,50,75,100].map(control=>({...m,control})));
function stateFor(machines){let s=initialMachines(t);for(let i=0;i<machines.length;i++){for(const [slot,id] of Object.entries(machines[i].parts)){const r=machinePart(t,s,i,slot,id);if(!r.ok)return null;s=r.state;}s=machineControl(t,s,i,machines[i].control);}return s;}
const individual=options.map(m=>({m,valid:[0,1,2].map(i=>{let s=initialMachines(t);s.machines[i]=m;return machineChecks(t,s,i).every(x=>x.ok)})}));
let all=0,solo=0,stockBlocked=0,pairs=0,pairsStock=0;
const wins=[];
for(const a of individual.filter(x=>x.valid[0]))for(const b of individual.filter(x=>x.valid[1])){pairs++;if(stateFor([a.m,b.m]))pairsStock++;for(const c of individual.filter(x=>x.valid[2])){solo++;const s=stateFor([a.m,b.m,c.m]);if(!s){stockBlocked++;continue;}if(machineResult(t,s).success){all++;wins.push([a.m,b.m,c.m]);}}}
console.log(JSON.stringify({relay,camera:{fixtureChoices:options.length,individualGoals:[0,1,2].map(i=>individual.filter(x=>x.valid[i]).length),pairIndependentCount:pairs,pairStockFeasible:pairsStock,threeGoalIndependentCount:solo,stockBlocked,threeGoalFeasible:all,wins}},null,2));
