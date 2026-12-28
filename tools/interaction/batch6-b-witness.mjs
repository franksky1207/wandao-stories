/** M11 finite-state solver outside published runtime; not a player hint. */
import * as g from '../../src/interaction/challenge/batch6-b.mjs';
const sig=s=>JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k])=>!['feedback','type','moves','history'].includes(k))));
export const prototype=k=>{const f=g.fixture(k);return {f,initial:()=>f.loads?g.initialSupport(f):f.pieces?g.initialMechanism(f):g.initialMask(f),reduce:(s,a)=>f.loads?g.reduceSupport(f,s,a):f.pieces?g.reduceMechanism(f,s,a):g.reduceMask(f,s,a)};};
const action=(type,id)=>({type,id,i:Number(id)});
function actions(f,s){
 if(f.loads)return [...f.loads.map(p=>action('select',p.id)),...f.ports.map(p=>action('port',p.id)),action('remove'),...(f.beam?f.beam.roots.map(k=>action('root',k)):[]),action('check')];
 if(f.pieces){const a=[...Object.keys(f.tools).map(k=>action('tool',k)),...f.pieces.map(p=>action('touch',p.id)),action('check')];return f.kind==='condition'?[...a,...['冷','暖'].map(k=>action('mode',k)),...['A','B','none'].map(k=>action('shield',k))]:[...a,...['前','後'].map(k=>action('face',k)),action('latch')];}
 return [...['X','Y'].map(k=>action('tool',k)),...s.marks.map((_,i)=>action('place',i)),...(f.maskSize===2?['H','V'].map(k=>action('orientation',k)):[]),action('remove'),action('apply')];
}
export function solve(key){const p=prototype(key),s=p.initial(),q=[{s,path:[]}],seen=new Set([sig(s)]),wins=[],losses=[];let edges=0;
 for(let i=0;i<q.length;i++){const {s,path}=q[i];if(s.status==='complete'){(s.result.success?wins:losses).push({state:s,path});continue;}for(const a of actions(p.f,s)){const n=p.reduce(s,a);edges++;const k=sig(n);if(seen.has(k))continue;seen.add(k);q.push({s:n,path:[...path,a]});}}
 return {key,states:seen.size,edges,wins:wins.length,losses:losses.length,win:wins[0],loss:losses[0],winningEndStates:wins.map(x=>sig(x.state))};
}
export const authoredWins={
 'C32-3:39':[['port','A1'],['select','Y'],['port','B1'],['select','Z'],['port','A2'],['check']],
 'C32-3:05':[['port','Q1'],['select','Y'],['port','Q2'],['root','A'],['select','Z'],['port','B2'],['check']],
 'C34-1:01':[['touch','A'],['shield','A'],['mode','暖'],['tool','Y'],['touch','B'],['check']],
 'C34-1:32':[['tool','Y'],['touch','A'],['latch'],['face','後'],['tool','X'],['touch','B'],['face','前'],['latch'],['check']],
 'C34-2:21':[['place',1],['apply'],['tool','Y'],['place',2],['apply']],
 'C34-2:40':[['place',1],['apply'],['tool','Y'],['orientation','V'],['place',2],['apply']]
};
export const authoredLosses={
 'C32-3:39':[['port','A1'],['select','Y'],['port','B1'],['select','Z'],['port','B2'],['check']],
 'C32-3:05':[['port','Q1'],['select','Y'],['port','Q2'],['root','B'],['select','Z'],['port','B2'],['check']],
 'C34-1:01':[['touch','A'],['mode','暖'],['tool','Y'],['touch','B'],['check']],
 'C34-1:32':[['touch','A'],['check']],
 'C34-2:21':[['apply']],
 'C34-2:40':[['apply']]
};
export function witnessFor(k,win=true){const p=prototype(k),a=(win?authoredWins:authoredLosses)[k].map(([t,v])=>action(t,v));let s=p.initial();for(const x of a)s=p.reduce(s,x);return {key:k,actions:a,state:s};}
if(process.argv[1]?.endsWith('batch6-b-witness.mjs'))console.log(JSON.stringify({search:g.fixtureKeys.map(solve),cases:g.fixtureKeys.flatMap(k=>[witnessFor(k,true),witnessFor(k,false)])},null,2));
