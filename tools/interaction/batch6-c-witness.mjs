/** M11 offline only; legitimate UI actions, never imported by player runtime. */
import {makePrototype} from '../../src/interaction/challenge/batch6-c.mjs';
const send={type:'send'},resolve={type:'resolve'},route=(from,to)=>({type:'route',from,to}),slot=slot=>({type:'slot',slot}),rot=delta=>({type:'rotate',delta}),tool=part=>({type:'tool',part}),launch={type:'launch'};
const witnesses={'C35-1:25':[route('C','X'),send,resolve,route('S','B'),route('D','Y'),send,resolve],'C35-1:32':[route('S','A'),route('A','X'),send,resolve,route('A','H'),route('H','Y'),send,resolve],'C51-1:01':[slot('A'),slot('B'),launch,resolve],'C51-1:05':[slot('A'),rot(45),slot('B'),rot(45),launch,resolve],'C51-2:20':[slot('J'),launch,resolve],'C51-2:27':[tool('fork'),slot('J'),tool('plain'),slot('A'),rot(45),slot('B'),rot(-45),launch,resolve]};
const failures={'C35-1:25':[send,resolve],'C35-1:32':[send,resolve],'C51-1:01':[slot('A'),slot('D'),launch,resolve],'C51-1:05':[slot('A'),slot('B'),launch,resolve],'C51-2:20':[slot('J'),rot(45),launch,resolve],'C51-2:27':[tool('fork'),slot('J'),rot(45),tool('plain'),slot('A'),rot(45),slot('B'),rot(-45),launch,resolve]};
export function witnessFor(k){return structuredClone(witnesses[k]);}
export function failureFor(k){return structuredClone(failures[k]);}
export function replay(key,actions,{discrete=false}={}){const p=makePrototype(key);let s={...p.initial(),status:'active'};for(const a of actions){if(discrete&&a.type==='resolve'){let n=0;while(s.phase==='running'){s=p.reduce(s,{type:'step'});if(++n>100)throw Error('non-finite');}}else s=p.reduce(s,a);}return s;}
