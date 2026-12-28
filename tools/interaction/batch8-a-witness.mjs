// Offline M11 representative traces. No player runtime dependency.
// Branch and wave witnesses are lawful action sequences; cycle small-state graph is exhaustively traversed.
import {getFixture,listFixtures,initialState,reduce} from '../../src/interaction/challenge/batch8-a.mjs';
import {fileURLToPath} from 'node:url';
const cell=(...ids)=>ids.map(id=>({type:'cell',id}));
const traces={
 'C29-1:12':[...cell('0,2','1,2','2,2','2,1','2,0','3,0','4,0','2,2','2,3','2,4','3,4','4,4'),{type:'submit'}],
 'C29-1:21':[...cell('2,4','2,3','2,2','1,2','1,1','1,0','0,0','2,2','3,2','3,1','3,0','4,0'),{type:'submit'}],
 'C29-2:12':[...cell('1,1','1,0','0,1'),{type:'wave'},...cell('2,1','1,2','2,0','0,2'),{type:'wave'},{type:'submit'}],
 'C29-2:11':[...cell('1,1','3,1','1,0','3,0'),{type:'wave'},...cell('2,1'),{type:'wave'},{type:'submit'}],
 'C29-3:12':[{type:'advance',id:'A'},{type:'advance',id:'A'},{type:'advance',id:'B'},{type:'rollback',id:'A'},{type:'advance',id:'B'},{type:'submit'}],
 'C29-3:21':[{type:'advance',id:'A'},{type:'advance',id:'B'},{type:'advance',id:'A'},{type:'rollback',id:'B'},{type:'rollback',id:'B'},{type:'advance',id:'A'},{type:'submit'}]
};
export const witnessFor=key=>structuredClone(traces[key]);
export function replay(key,actions=witnessFor(key)){const f=getFixture(key);return actions.reduce((s,a)=>reduce(f,s,a),initialState(f));}
export function exploreCycle(key){
 const f=getFixture(key),start=initialState(f),q=[[start,[]]],digest=s=>JSON.stringify([s.stages.A,s.stages.B,s.supply,s.rolls]),seen=new Set([digest(start)]),wins=[],losses=[];
 const aa=[...['A','B'].flatMap(id=>[{type:'advance',id},{type:'rollback',id}]),{type:'submit'}];
 for(let i=0;i<q.length;i++){const [s,path]=q[i];for(const a of aa){const n=reduce(f,s,a),p=[...path,a];if(n.status==='complete'){(n.result.success?wins:losses).push({path:p,state:n});continue;}if(n===s||n.last?.accepted===false)continue;const k=digest(n);if(seen.has(k))continue;seen.add(k);q.push([n,p]);}}
 return {visited:seen.size,wins,losses};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(key=>({key,trace:witnessFor(key),state:replay(key),...(key.startsWith('C29-3')?{cycleEnumeration:{visited:exploreCycle(key).visited,winStates:exploreCycle(key).wins.length,lossStates:exploreCycle(key).losses.length}}:{})})),null,2));
