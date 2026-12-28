// M11 independent finite timed input traces. Not shipped.
import {getFixture,listFixtures,initialState,reduce,advance} from '../../src/interaction/challenge/batch5b-a.mjs';
import {fileURLToPath} from 'node:url';
const traces={
 'C43-1:04':[{type:'speed',value:1.5},{type:'jump'},{ticks:150},{type:'speed',value:1.4},{type:'jump'},{ticks:170}],
 'C43-1:37':[{type:'speed',value:1.3},{type:'jump'},{ticks:155},{type:'speed',value:1.5},{type:'jump'},{ticks:180}],
 'C43-2:20':[{type:'speed',value:1.5},{type:'jump'},{ticks:120}],
 'C43-2:06':[{type:'speed',value:1.6},{type:'jump'},{ticks:145},{type:'speed',value:1.5},{type:'jump'},{ticks:155}],
 'C69-1:33':[{type:'select',point:[2,0]},{type:'direction',dir:'down'},{ticks:110}],
 'C69-1:08':[{type:'select',point:[3,0]},{type:'direction',dir:'down'},{ticks:110}],
 'C69-2:27':[{type:'select',point:[2,0]},{type:'direction',dir:'down'},{ticks:110},{type:'select',point:[4,0]},{type:'direction',dir:'down'},{ticks:110}],
 'C69-2:20':[{type:'select',point:[2,0]},{type:'direction',dir:'down'},{ticks:135},{type:'select',point:[4,0]},{type:'direction',dir:'down'},{ticks:135}]
};
export function witnessFor(key){return structuredClone(traces[key]);}
export function replay(key,trace=witnessFor(key),chunk=1){
 const f=getFixture(key);let s=initialState(f);for(const a of trace){if(a.ticks){const target=s.tick+a.ticks;for(let t=s.tick+chunk;t<target;t+=chunk)s=advance(f,s,t);s=advance(f,s,target);}else s=reduce(f,s,a);}return s;
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(key=>({key,trace:witnessFor(key),state:replay(key)})),null,2));
