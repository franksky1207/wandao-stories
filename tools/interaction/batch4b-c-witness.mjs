/** M11 offline only. Normal legal player action sequences and independent finite tracing. */
import {makePrototype,getFixture} from '../../src/interaction/challenge/batch4b-c.mjs';
const tool=tool=>({type:'tool',tool}),place=node=>({type:'place',node}),launch={type:'launch'},resolve={type:'resolve'},skip={type:'skip'};
const witnesses={
 'C61-1:23':[tool('strong'),place('X'),tool('normal'),place('H'),place('Y'),launch,resolve],
 'C61-1:05':[tool('strong'),place('X'),tool('normal'),place('Y'),launch,resolve],
 'C61-2:22':[skip,launch,resolve,tool('charge'),place('X'),launch,resolve],
 'C61-2:20':[skip,launch,resolve,tool('strong'),place('G'),launch,resolve,tool('charge'),place('G'),launch,resolve]
};
const alternate={
 'C61-1:23':[tool('strong'),place('G'),tool('normal'),place('X'),place('H'),launch,resolve],
 'C61-1:05':[place('X'),place('G'),place('Y'),launch,resolve],
 'C61-2:22':[launch,resolve,place('G'),launch,resolve],
 'C61-2:20':[place('Y'),launch,resolve,tool('charge'),place('X'),launch,resolve,tool('charge'),place('Y'),launch,resolve]
};
export function witnessFor(key){return structuredClone(witnesses[key]);}
export function alternateFor(key){return structuredClone(alternate[key]);}
export function replay(key,actions,{discrete=false}={}){
 const p=makePrototype(key),f=getFixture(key);let state={...p.initial(),status:'active'},trace=[];
 for(const action of actions){if(discrete&&action.type==='resolve'){let count=0;while(state.phase==='running'){if(count++>Math.max(...f.waves[state.round].map(v=>v.path.length)))throw Error('nonfinite path');state=p.reduce(state,{type:'step'});trace.push({action:{type:'step'},events:state.lastEvents,status:state.status});}}else{state=p.reduce(state,action);trace.push({action,feedback:state.feedback,events:state.lastEvents,status:state.status});}}
 return {state,trace};
}
