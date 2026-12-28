// M11: deterministic isolated evidence; never imported by browser runtime.
import {newFlow,flowReduce,forces,newLink,linkReduce,linkPose} from '../../src/interaction/participation/batch1-flow.mjs';
import assert from 'node:assert/strict';
const apply=(s,actions,reducer)=>actions.reduce(reducer,s);
const turn=(source,dir)=>({type:'turn',source,dir}),anchor=(source,x,y)=>({type:'anchor',source,x,y});
const step={type:'step'},finish={type:'finish'},pull=(side,value)=>({type:'pull',side,value});
const cases=[];
function verify(name,initial,actions,reduce,verify){
 const final=apply(initial,actions,reduce);verify(final);cases.push({name,initial,actions,final});return final;
}
verify('P10-2 07：相反兩區確實分列＋中線相消',newFlow('07'),[turn(0,2),turn(1,0)],flowReduce,s=>{
 assert.deepEqual(forces(s,{x:2,y:2}),{active:[0,1],x:-1,y:0,split:true});
 assert.deepEqual(forces(s,{x:3,y:2}),{active:[0,1],x:0,y:0,split:false});
});
verify('P10-2 22：兩股水同抵漂木前進',newFlow('22'),[step],flowReduce,s=>assert.deepEqual([s.particles[0].x,s.particles[0].y],[3,3]));
verify('P10-2 22：單股未達兩份門檻',newFlow('22'),[turn(1,2),step],flowReduce,s=>assert.deepEqual([s.particles[0].x,s.particles[0].y],[2,2]));
verify('P10-2 22：兩份相反合力為零',newFlow('22'),[anchor(0,0,2),anchor(1,6,2),turn(0,0),turn(1,2),step],flowReduce,s=>assert.equal(s.junction.cancel,1));
verify('P10-1 21：同拍成殼；錯拍維持舊殼',newFlow('21'),[step,anchor(0,1,2),step],flowReduce,s=>assert.deepEqual(s.deposits,{'2,2':1}));
verify('P10-1 21：同錨同向重合射線只能首交位沉積（材料反證）',newFlow('21'),[anchor(0,0,0),anchor(1,0,0),turn(0,0),turn(1,0),...Array(6).fill(step)],flowReduce,s=>{assert.deepEqual(s.deposits,{'0,0':6});assert.deepEqual(s.remaining,[0,0]);});
verify('P12-1 35：共享三格競用與固定支點',newLink('35'),[pull('left',3),pull('right',2),{type:'lock',value:true}],linkReduce,s=>{assert.equal(s.left,1);assert.equal(s.right,2);assert.equal(linkPose(s).pivot,0);});
verify('P12-2 23：反向兩端同行與限位',newLink('23'),[pull('left',2),pull('left',0)],linkReduce,s=>assert.deepEqual([s.left,s.right],[0,2]));
verify('P12-2 23：同向導槽遇一端限位同步截止',newLink('23'),[{type:'guide',value:'same'},pull('left',2),pull('left',0),pull('right',1)],linkReduce,s=>assert.deepEqual([s.left,s.right],[1,1]));
verify('P12-2 09：改扣不瞬移；下一次共索推動',newLink('09'),[pull('center',1),{type:'stop',index:0,value:3},pull('center',2)],linkReduce,s=>assert.deepEqual([s.left,s.right],[2,2]));
for(const academy of ['07','21','22'])verify('P10-'+academy+'零操作合法完成',newFlow(academy),[finish],flowReduce,s=>assert.equal(s.status,'complete'));
for(const academy of ['35','23','09'])verify('P12-'+academy+'零操作合法完成',newLink(academy),[finish],linkReduce,s=>assert.equal(s.status,'complete'));
if(process.argv.includes('--json'))console.log(JSON.stringify({scope:'M11離線見證；非正式故事配置',cases},null,2));else console.log('flow witness ok',cases.length);
