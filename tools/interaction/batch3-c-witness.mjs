/** M11 offline only — finite enumeration and exact recorded-state verification.
 * Player runtime imports no witness or solver from this module.
 */
import {listFixtures,getFixture,makePrototype,diffSet,puzzleChecks} from '../../src/interaction/challenge/batch3-c.mjs';
export function permutations(n,prefix=[],rest=Array.from({length:n},(_,i)=>i)){return !rest.length?[prefix]:rest.flatMap(v=>permutations(n,[...prefix,v],rest.filter(x=>x!==v)));}
export function replay(key,actions){const p=makePrototype(key);let state={...p.initial(),status:'active'},trace=[];for(const action of actions){state=p.reduce(state,action);trace.push({action,status:state.status,feedback:state.feedback,error:state.error});}return {state,trace};}
export function witnessFor(key){
 const f=getFixture(key);
 if(f.mode==='sort')return [{type:'sort',side:0},{type:'sort',side:1},{type:'switch'},...f.items.slice(2).map(x=>({type:'sort',side:x.b}))];
 if(f.mode==='timed'){
  const q=f.items.length===3?[1,0,0]:[1,0,0,1];const seen=new Set();const acts=[{type:'start'}];
  q.forEach((queue,i)=>{const x=f.items.find(x=>x.queue===queue&&!seen.has(x.id));seen.add(x.id);const now=100+i*(f.slotMs+100);acts.push({type:'dispatch',queue,side:queue?x.b:x.a,now},{type:'tick',now:now+f.slotMs});});return acts;
 }
 if(f.mode==='diff')return [...diffSet(f).map(k=>{const [id,attr]=k.split(':');return {type:'mark',id,attr};}),{type:'submit'}];
 if(f.mode==='track')return [{type:'seek',head:1},...f.tracks.map((t,i)=>({type:'assign',role:t.end,object:i})),{type:'submit'}];
 const maps=permutations(f.people.length).filter(p=>puzzleChecks(f,p).success);if(!maps.length)throw Error('No proof solution '+key);
 return [...maps[0].map((object,role)=>({type:'assign',role,object})),{type:'submit'}];
}
export function enumeration(key){
 const f=getFixture(key);
 if(f.mode==='sort'){
  const cuts=Array.from({length:f.items.length+1},(_,i)=>i).map(cut=>{const route=f.items.flatMap((x,i)=>[...(i===cut?[{type:'switch'}]:[]),{type:'sort',side:i<cut?x.a:x.b}]);return {cut,result:replay(key,route).state.result};});
  return {cuts};
 }
 if(f.mode==='proof'||f.mode==='testimony'){return {candidates:permutations(f.people.length).length,solutions:permutations(f.people.length).filter(p=>puzzleChecks(f,p).success)};}
 return {trace:replay(key,witnessFor(key)).trace};
}
