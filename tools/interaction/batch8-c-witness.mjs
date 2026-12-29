/** M11 offline only: enumerate all bounded named-card programs. */
import {makePrototype,getFixture} from '../../src/interaction/challenge/batch8-c.mjs';
const add=command=>({type:'add',command}),loop={type:'loop'},start={type:'start'},all={type:'all'};
const w={'C60-1:20':[loop,add('move'),add('move'),add('take'),start,all],'C60-1:25':[loop,add('move'),add('take'),start,all],'C60-2:22':[add('if-open'),add('move'),add('if-open'),add('move'),add('move'),start,all],'C60-2:20':[add('if-open'),add('move'),add('if-open'),add('move'),start,all]};
const bad={'C60-1:20':[add('move'),add('move'),add('take'),start,all],'C60-1:25':[loop,add('move'),start,all],'C60-2:22':[add('open'),add('move'),start,all],'C60-2:20':[add('move'),add('move'),start,all]};
export function witnessFor(k){return structuredClone(w[k]);}
export function failureFor(k){return structuredClone(bad[k]);}
export function replay(k,actions,{discrete=false}={}){const p=makePrototype(k);let s={...p.initial(),status:'active'};for(const a of actions){if(discrete&&a.type==='all'){let n=0;while(s.status!=='complete'){s=p.reduce(s,{type:s.phase==='between'?'next':'step'});if(++n>200)throw Error('non-finite');}}else s=p.reduce(s,a);}return s;}
export function enumerate(key){const f=getFixture(key),rows=[];for(const l of f.mode==='loop'?[false,true]:[false]){const max=f.slots-(l?1:0);function rec(program){if(program.length){const ops=[...(l?[loop]:[]),...program.map(add),start,all],s=replay(key,ops);rows.push({loop:l,program,success:s.result?.success===true,history:s.history.length});}if(program.length<max)for(const c of f.commands)rec([...program,c]);}rec([]);}return rows;}
