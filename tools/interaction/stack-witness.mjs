// M11 only; no runtime imports from this module. Exhaust finite placement/order graph.
import assert from 'node:assert/strict';
import {createStack,reduceStack,stability,goal,stackThemes} from '../../src/interaction/challenge/batch1r-stack.mjs';
const xs=Array.from({length:21},(_,i)=>-2.5+i*.25);
const cases=[];
function run(academy,name,plan,expected,check=()=>{}){
 let s=createStack(academy);for(const [id,x] of plan)s=[{type:'select',id},{type:'position',x},{type:'place'}].reduce(reduceStack,s);
 assert.equal(s.result?.success,expected,name);check(s);cases.push({academy,name,plan,expected,final:s});
}
run('27','橫匾先放、偏右頂冠',[['beam',.25],['collar',1],['gem',1.5]],true);
run('27','榫臺先放、偏右第二展點',[['collar',.5],['beam',1],['gem',1.75]],true);
run('27','實接未必站穩',[['beam',0],['collar',1.5]],false,s=>assert.ok(s.checks[1].overlap>0&&!s.checks[1].stable));
run('27','上層接面站穩但全塔重心翻倒',[['beam',-.25],['collar',-1.25],['gem',-2]],false,s=>assert.ok(s.checks[1].stable&&s.checks[2].stable&&!s.checks[0].stable));
run('27','穩定卻未進展框',[['beam',0],['collar',0],['gem',0]],undefined,s=>assert.ok(s.checks.every(q=>q.stable)&&!goal(s).success));
run('23','柱先放、覆窗留廊',[['pier',0],['lintel',-.25],['roof',-.25]],true);
run('23','梁先放、覆窗留廊',[['lintel',-.25],['pier',-.75],['roof',-.25]],true);
run('23','未接觸模型',[['pier',2]],false);
run('23','頂層真承重卻壓翻底座',[['pier',-.75],['lintel',-1],['roof',-1]],false,s=>assert.ok(s.checks[1].stable&&s.checks[2].stable&&!s.checks[0].stable));
run('23','穩定卻堵廊／少窗',[['pier',-.75],['lintel',-1],['roof',0]],undefined,s=>assert.ok(s.checks.every(q=>q.stable)&&!goal(s).window&&!goal(s).clear));
const summaries=[];
for(const a of ['27','23']){
 const s=createStack(a),ids=stackThemes[a].items.map(p=>p.id),first=[];let candidates=0,stable=0,success=0,invalid=0;const orders=new Set(),examples=[];
 function explore(st,left){
  if(!left.length){stable++;if(goal(s,st).success){success++;orders.add(st.map(q=>q.id).join(','));if(examples.length<8)examples.push(st);}return;}
  for(const id of left)for(const x of xs){candidates++;const next=[...st,{id,x}];if(stability(s,next).some(q=>!q.stable)){invalid++;continue;}explore(next,left.filter(q=>q!==id));}
 }
 explore(first,ids);assert.ok(success>=2&&orders.size>=2);summaries.push({academy:a,candidates,invalid,stableComplete:stable,success,orders:[...orders],examples});
}
if(process.argv.includes('--json'))console.log(JSON.stringify({scope:'C44-1 finite placement tree; only legal prefixes explored; not official story configuration',cases,summaries},null,2));else console.log('stack witnesses',cases.length,summaries.map(x=>[x.academy,x.candidates,x.success,x.orders.length]));
