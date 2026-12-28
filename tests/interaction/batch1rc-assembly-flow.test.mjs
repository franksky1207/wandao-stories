import assert from 'node:assert/strict';
import test from 'node:test';
import {assemblyThemes,stageThemes,initialRoute,routePart,routeMove,routeBoard,routeChecks,initialMachines,machinePart,machineControl,machineResult,challengeStageStep,challengeStageInitial,evaluateStage,stageChecks} from '../../src/interaction/challenge/batch1-assembly.mjs';
import {newFlow,flowReduce,flowChecks,newLink,linkReduce,linkChecks} from '../../src/interaction/challenge/batch1-flow.mjs';
const f=(s,...a)=>a.reduce(flowReduce,s),l=(s,...a)=>a.reduce(linkReduce,s);
const step={type:'step'},config=(source,x,y,dir)=>({type:'configure',source,config:{x,y,dir}}),
pull=(side,delta)=>({type:'pull',side,delta}),edge=(index,delta)=>({type:'edge',index,delta});
function install(t,s,parts){for(const [slot,id] of Object.entries(parts))s=routePart(t,s,slot,id).state;return s;}
test('route mismatch and missing equipment give actual public conditions without consuming resources',()=>{
 for(const [key,parts,expected] of [['C32-1:01',{drive:'wing'},/行走至少|保持不上下|晃動最多/],['C32-1:20',{drive:'wheel',stem:'high'},/需要低瓶梗|晃動最多/]]){
  const t=assemblyThemes[key],initial=initialRoute(t),s=install(t,initial,parts),e=routeBoard(t).edges.find(e=>e.id==='S-A');
  assert.match(routeMove(t,initial,e.id).reason,/還缺/);assert.ok(routeChecks(t,s,e).some(x=>!x.ok));
  const r=routeMove(t,s,e.id);assert.equal(r.ok,false);assert.strictEqual(r.state,s);assert.match(r.reason,expected);assert.equal(s.energy,8);
 }
});
test('before flower stem or drive is installed no dependent capability is marked achieved',()=>{
 const t=assemblyThemes['C32-1:20'],e=routeBoard(t).edges.find(e=>e.id==='S-A');
 let s=install(t,initialRoute(t),{drive:'wheel'});
 assert(routeChecks(t,s,e).some(c=>!c.ok&&c.text.includes('需要低瓶梗')&&c.text.includes('尚未裝瓶梗')));
 assert(routeChecks(t,s,e).some(c=>!c.ok&&c.text.includes('晃動最多')&&c.text.includes('零件尚未裝齊')));
 assert.equal(routeMove(t,s,e.id).ok,false);
});
test('premature exit tells actual missing exhibit name, retains failed board and resources',()=>{
 const t=assemblyThemes['C32-1:01'];let s=install(t,initialRoute(t),{drive:'wing'});s=routeMove(t,s,'S-B').state;
 s=install(t,s,{drive:'skid'});const r=routeMove(t,s,'B-G');
 assert.equal(r.state.status,'failure');assert.match(r.reason,/還缺.*角門展臺/);assert.equal(r.state.cargo.length,1);assert.equal(r.state.location,'G');
});
test('real assembly dependencies and inventory errors identify exact parts and involved machine',()=>{
 const t=assemblyThemes['C32-2:40'];let s=initialMachines(t);
 let r=machinePart(t,s,0,'hood','square');assert.equal(r.ok,false);assert.match(r.reason,/圓轉方環/);
 r=machinePart(t,s,0,'hood','circle');assert.equal(r.ok,true);s=r.state;r=machinePart(t,s,1,'hood','circle');assert.equal(r.ok,false);assert.match(r.reason,/圓罩.*已裝在.*甲/);
 const info=machineResult(t,s);assert.equal(info.checks.length,3);assert(info.checks[0].some(c=>!c.ok));assert(info.checks[1].some(c=>!c.ok&&c.text.includes('遮光罩')));
});
test('doors explain actual missing pieces and numerical values; checks update from exact same model',()=>{
 const t=assemblyThemes['C32-2:32'];let s=initialMachines(t);
 assert(machineResult(t,s).checks[0].some(x=>!x.ok&&x.text.includes('鉸鏈')));
 s=machinePart(t,s,0,'hinge','flat').state;s=machinePart(t,s,0,'strike','wood').state;s=machinePart(t,s,0,'pad','thin').state;s=machineControl(t,s,0,100);
 assert.equal(machineResult(t,s).goals[0],true);assert(machineResult(t,s).checks[0].every(x=>x.ok));
});
test('wrong first-stage performer reports actual beat and missing crown, window, paper restrictions',()=>{
 const t=stageThemes['C31-1:01'];let s=challengeStageStep(t,challengeStageInitial(t),[null]);
 s=challengeStageStep(t,s,['confetti:1']);
 assert.equal(s.errors[0].beat,2);assert.equal(s.errors[0].track,0);assert.match(s.errors[0].msg,/還沒拿到冠章.*第一場只可以鞠躬/);
 const r=evaluateStage(t,[[null],['confetti:1']]);assert.match(r.reason,/第2拍/);assert(r.checks.some(x=>!x.ok&&x.text.includes('紙花')));
});
test('puppet wrong path, absent baton and missing frame close are distinct',()=>{
 const t=stageThemes['C31-1:20'];const r=evaluateStage(t,[['hide:1'],[null],['open:0'],[null],[null],[null]]);
 assert.match(r.state.errors[0].msg,/紙鶴.*還沒拿到接力棒.*中央本拍尚未開放/);
 assert(r.checks.some(x=>!x.ok&&x.text.includes('方框已收起')));
});
test('tea conflict records specific track, held cup and occupied chair',()=>{
 const t=stageThemes['C31-2:03'];let s=challengeStageStep(t,challengeStageInitial(t),['sit','sit']);
 assert.equal(s.errors[0].track,1);assert.match(s.errors[0].msg,/遲到本尊.*先行影子.*坐在/);
 s=challengeStageStep(t,s,[null,'drink']);assert.match(s.errors.at(-1).msg,/手上沒有茶杯.*還沒坐/);
 assert(stageChecks(t,s).some(x=>!x.ok&&x.text.includes('椅子')));
});
test('same-beat umbrella conflict names exact umbrella and track, missed guests remain visible',()=>{
 const t=stageThemes['C31-2:40'],r=evaluateStage(t,[['turn:0:-1','turn:0:1']]);
 assert.match(r.reason,/第1拍.*右側傘手.*紅傘/);assert.equal(r.state.errors[0].track,1);assert(r.checks.some(c=>!c.ok&&c.text.includes('客人遮雨')));
});
test('shell overfill gives exact coordinate and actual height, remaining targets stay visible',()=>{
 let s=f(newFlow('21'),step,step);assert(flowChecks(s)[0].ok);
 s=f(s,step);assert.equal(s.result.success,false);assert.match(s.result.reason,/第 3 拍.*第3列、第3欄.*已有 3 層.*所需 2 層/);
 assert(flowChecks(s).some(c=>!c.ok&&c.text.includes('右下')));
});
test('water spent without movement and expired materials give actual reason/current goals',()=>{
 let s=f(newFlow('22'),config(1,0,4,0),step);
 assert.match(s.feedback,/未同時推到/);assert(!flowChecks(s)[0].ok);
 s=f(s,step,step,step,step,step);assert.equal(s.result.success,false);assert.match(s.result.reason,/材料已用完.*水門.*港灣/);
});
test('wind wrong tray failure points to exact particle and actual target',()=>{
 const s=f(newFlow('07'),config(0,1,2,0),config(1,5,2,2),step,step,step,step);
 assert.equal(s.result.success,false);assert(s.result.reason.includes('材料已用完')||/\d號糕屑進了.+應該到/.test(s.result.reason));
 assert.equal(flowChecks(s).length,5);assert(flowChecks(s).some(x=>x.text.includes('尚缺雙風合推')));
});
test('ear failure feedback lists actual unmet goals and coupled motion explains dropped ring',()=>{
 let s=l(newLink('35'),{type:'lock'});assert.match(s.feedback,/左耳.*右耳.*左右繩長/);assert.equal(linkChecks(s).filter(c=>c.ok).length,1);
 s=l(s,pull('left',1),pull('right',1),pull('left',1),pull('right',1),pull('right',1));assert.equal(s.hooks[0],false);assert.match(s.feedback,/左耳吊環掉下/);
});
test('awning and paper hand limit rejection says which end and both stationary; progress checks identify each target',()=>{
 let s=l(newLink('23'),edge(0,1),edge(0,1));assert.match(s.feedback,/第1端已到伸出的上限2.*第2端已到伸出的上限2.*都沒有動/);assert(linkChecks(s).some(c=>c.ok&&c.text.includes('第1片棚翼')));
 s=l(newLink('09'),edge(2,1));assert.match(s.feedback,/第3端已到伸出的上限1.*第3與第4端都沒有動/);assert(linkChecks(s).every(c=>!c.ok));
});
