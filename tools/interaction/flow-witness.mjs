// M11 only, not imported by the public player bundle.
import assert from 'node:assert/strict';
import {newFlow,flowReduce,newLink,linkReduce} from '../../src/interaction/challenge/batch1-flow.mjs';
const step={type:'step'},c=(source,x,y,dir)=>({type:'configure',source,config:{x,y,dir}}), lock={type:'lock'}, p=(side,delta)=>({type:'pull',side,delta}), e=(index,delta)=>({type:'edge',index,delta});
const cases=[];
function run(academy,name,actions,expected,check=()=>{}){
 const f=['07','21','22'].includes(academy),reduce=f?flowReduce:linkReduce,initial=f?newFlow(academy):newLink(academy),final=actions.reduce(reduce,initial);
 assert.equal(final.result?.success,expected,name);check(final);
 cases.push({academy,name,expected,actions,final});
}
run('21','向右橋', [step,step,c(0,1,2,0),c(1,3,0,1),step,c(0,1,3,0),c(1,3,1,1),step,step],true,s=>assert.deepEqual(s.deposits,{'2,2':2,'3,2':1,'3,3':2}));
run('21','向下橋', [step,step,c(0,0,3,0),c(1,2,1,1),step,c(0,1,3,0),c(1,3,1,1),step,step],true,s=>assert.deepEqual(s.deposits,{'2,2':2,'2,3':1,'3,3':2}));
run('21','超厚反例', [step,step,step],false);
run('22','下灣回港',[step,c(0,3,0,1),c(1,0,3,0),step,c(0,3,4,0),c(1,0,4,0),step],true,s=>assert.ok(s.visitedGate));
run('22','橫灣回港',[step,c(0,2,3,0),c(1,0,3,0),step,c(0,4,0,1),step],true,s=>assert.ok(s.visitedGate));
run('22','單股與盲目重播耗盡',[...Array(6).fill(step)],false);
run('07','下風位合推',[step,step,c(0,2,2,3),c(1,4,2,3),step,step],true,s=>assert.ok(s.particles[4].combined));
run('07','上風位合推',[step,step,c(0,2,1,3),c(1,4,1,3),step,step],true);
run('07','反向先錯盤',[c(0,1,2,0),c(1,5,2,2),...Array(4).fill(step)],false);
run('35','左先掛',[p('left',1),p('right',1),p('left',1),p('right',1),p('right',-1),lock],true);
run('35','右先掛',[p('right',1),p('left',1),p('right',1),p('left',1),p('left',-1),lock],true);
run('35','空鎖無法完成',[lock],undefined);
run('35','過拉掉扣',[p('left',1),p('right',1),p('left',1),p('right',1),p('right',1),lock],undefined,s=>assert.equal(s.hooks[0],false));
run('23','先開左棚',[e(0,1),e(1,-1),e(2,-1),e(1,-1)],true);
run('23','先讓路',[e(1,-1),e(0,1),e(2,-1),e(1,-1)],true);
run('23','限位阻擋',[e(0,1),e(0,1)],undefined,s=>assert.deepEqual(s.values,[2,2,1,1]));
run('09','先捲回',[e(1,1),e(0,-1),e(2,1),e(1,1)],true);
run('09','先推右索',[e(1,1),e(2,1),e(0,-1),e(1,1)],true);
run('09','短扣阻擋',[e(2,1)],undefined,s=>assert.deepEqual(s.values,[1,1,1,1]));
if(process.argv.includes('--json'))console.log(JSON.stringify({scope:'1R-A M11 evidence; not official story content',cases},null,2));else console.log('flow/link witness',cases.length);
