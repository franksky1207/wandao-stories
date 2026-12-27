// Small geometry-only CPU microbench; no combat simulation or official fixtures.
// Run: node geometry-bench.mjs [output path] ; reports CPU/wall on this environment.
import {performance} from 'node:perf_hooks';import {writeFileSync} from 'node:fs';
import {cpus,availableParallelism} from 'node:os';import assert from 'node:assert/strict';
import {SpatialGrid,brutePairs,queryArea,queryLine,queryCone,moveActors,RADIUS} from './geometry.mjs';
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/2**32;};}
function actors(n,seed,cluster){const r=rng(seed),a=[];
 for(let i=0;i<n;i++){const k=['small','medium','large','boss'][i%4],R=RADIUS[k];a.push({id:'e'+i.toString().padStart(4,'0'),kind:k==='boss'?'boss':'enemy',team:'enemy',sizeClass:k,r:R,alive:true,hp:100,state:{},x:cluster?.37+.26*r():R+(1-2*R)*r(),y:cluster?.37+.26*r():R+(1-2*R)*r()});}
 return a;
}
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
const pairIds=a=>a.map(v=>v.map(x=>x.id));
const idList=a=>a.map(v=>v.id);
const center={x:.5,y:.5},a={x:.05,y:.35},b={x:.91,y:.67},v={x:.7,y:.2};
const out=[];
const startAll=performance.now(),cpuStart=process.cpuUsage();
for(const n of [16,64,128,256])for(const cluster of [false,true]){
 const rows=actors(n,20261227,cluster);
 function go(spatialMode){
   const source=spatialMode==='grid'?new SpatialGrid(rows):rows;
   const p=spatialMode==='grid'?source.pairs():brutePairs(source);
   return {p:pairIds(p),area:idList(queryArea(source,center,.17)),line:idList(queryLine(source,a,b,.01)),cone:idList(queryCone(source,center,v,.3,.7)),candidates:spatialMode==='grid'?source.lastPairCandidates:n*(n-1)/2};
 }
 const grid=go('grid'),brute=go('brute');
 for(const key of ['p','area','line','cone'])assert.deepEqual(grid[key],brute[key]);
 let ts={grid:[],brute:[]};
 for(let j=0;j<5;j++)for(const mode of (j%2===0?['grid','brute']:['brute','grid'])){
  const begin=performance.now();go(mode);ts[mode].push(performance.now()-begin);
 }
 out.push({n,cluster,pairCandidatesGrid:grid.candidates,brutePairs:brute.candidates,actualIntersectingPairs:grid.p.length,queryCounts:[grid.area.length,grid.line.length,grid.cone.length],gridMedianMs:median(ts.grid),bruteMedianMs:median(ts.brute),exactEqual:true});
}
const rows=actors(128,20261227,true);
const player={id:'p',team:'player',kind:'player',sizeClass:'player',r:.032,x:.5,y:.85,alive:true,hp:100,state:{}};
const make=mode=>({now:0,params:{spatialMode:mode},actors:new Map(structuredClone([player,...rows]).map(x=>[x.id,x]))});
const g=make('grid'),z=make('brute');
let gt=performance.now();for(let i=0;i<12;i++){g.now=(i+1)*.05;moveActors(g,.05);}gt=performance.now()-gt;
let bt=performance.now();for(let i=0;i<12;i++){z.now=(i+1)*.05;moveActors(z,.05);}bt=performance.now()-bt;
assert.deepEqual([...g.actors.values()],[...z.actors.values()]);
const result={purpose:'Geometry only, not production game, real device, battle speed or 200-stage numerical balance; fixed seed, query+index build timings, not engine benchmark',node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0]?.model,visibleLogicalCpus:availableParallelism(),seed:20261227,querySampleRepeats:5,queryRows:out,movementComparison:{n:128,steps:12,dt:.05,gridMs:gt,bruteMs:bt,stateExactEqual:true},wallMs:performance.now()-startAll,cpuMicros:process.cpuUsage(cpuStart)};
const txt=JSON.stringify(result,null,2)+'\n';if(process.argv[2])writeFileSync(process.argv[2],txt);console.log(txt);
