/** M11 offline only. Actual player operation sequences. */
import {makePrototype} from '../../src/interaction/challenge/batch7-c.mjs';
const select=rope=>({type:'select',rope}),hook=hook=>({type:'hook',hook}),p=point=>({type:'point',point}),edge=edge=>({type:'edge',edge}),leaf=leaf=>({type:'select',leaf}),cut=(axis,at)=>({type:'cut',axis,at}),submit={type:'submit'};
const w={'C64-1:12':[select('A'),hook('TMP'),select('B'),hook('H2'),select('A'),hook('H1'),submit],'C64-1:27':[select('B'),hook('TMP'),select('C'),hook('H3'),select('A'),hook('H1'),select('B'),hook('H2'),submit],'C64-2:27':['A','B','C','D','E1','F','E'].map(p),'C64-2:32':['A','B','C','D','E1','F','E'].map(p),'C65-1:36':['0,0|1,0','0,1|1,1','0,2|1,2'].map(edge).concat(submit),'C65-1:33':[...['0,0|1,0','0,1|1,1','0,2|1,2','0,3|1,3','1,0|2,0','1,1|2,1','1,2|2,2','1,3|2,3'].map(edge),submit],'C65-2:36':[cut('h',1),cut('v',1),submit],'C65-2:27':[cut('h',1),cut('v',2),leaf('Rb'),cut('h',2),submit]};
const bad={'C64-1:12':[submit],'C64-1:27':[submit],'C64-2:27':[p('E'),submit],'C64-2:32':[p('E'),submit],'C65-1:36':[edge('0,0|0,1'),edge('1,0|1,1'),submit],'C65-1:33':[submit],'C65-2:36':[cut('v',1),submit],'C65-2:27':[cut('h',2),submit]};
export function witnessFor(key){return structuredClone(w[key]);}
export function failureFor(key){return structuredClone(bad[key]);}
export function replay(key,actions){const p=makePrototype(key);let s={...p.initial(),status:'active'};for(const a of actions)s=p.reduce(s,a);return s;}
