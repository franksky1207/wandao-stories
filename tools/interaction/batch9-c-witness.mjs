/** M11 offline only. Genuine legal manual controls; no answers in runtime. */
import {makePrototype,getFixture,flowNetwork,route} from '../../src/interaction/challenge/batch9-c.mjs';
const conf=(source,dir)=>({type:'configure',source,dir}),release={type:'release'},d=direction=>({type:'direction',direction}),run={type:'run',ticks:120};
const w={'C37-3:06':[conf('A','right'),conf('B','down'),release,conf('B','right'),release],'C37-3:17':[conf('A','right'),conf('B','down'),conf('C','up'),release,conf('C','left'),release]};
export function witnessFor(k){if(w[k])return structuredClone(w[k]);const sign=k.endsWith('05')||k.endsWith('27')?1:-1;return [d(sign),run,run,run,run,d(-sign),run,run,run,run];}
export function failureFor(k){if(w[k])return [release];const sign=k.endsWith('05')||k.endsWith('27')?1:-1;return [d(-sign),run,run,run];}
export function replay(k,ops,{steps=1}={}){const p=makePrototype(k);let s={...p.initial(),status:'active'};for(const a of ops){s=p.reduce(s,a);if(a.type==='run'){let n=0;while(s.pending){s=p.reduce(s,{type:'advance',steps});if(++n>200)throw Error('nonfinite run');}}}return s;}
export function enumerateFlow(k){const f=getFixture(k),rows=[];function rec(i,c){if(i===f.sources.length){const net=flowNetwork(f,c);rows.push({config:c,parts:net.parts,paths:f.rounds.map(r=>r.cargo.map(x=>route(net,x.from,x.to)))});return;}const s=f.sources[i];for(const d of [...Object.keys(s.options),'off'])rec(i+1,{...c,[s.id]:d});}rec(0,{});return rows;}
