/** M11 offline only. Fixed, legally selectable integer angles; no runtime hints. */
import {getFixture,makePrototype,trace,resolve} from '../../src/interaction/challenge/batch5a-c.mjs';
const witnesses={'C19-1:06':[-35,29],'C19-1:36':[36],'C19-2:06':[40],'C19-2:36':[52],'C19-3:06':[-5,25],'C19-3:36':[-27,-40]};
export function witnessFor(key){return [...witnesses[key]];}
export function replay(key,angles,{steps=1}={}){const p=makePrototype(key);let s={...p.initial(),status:'active'};for(const angle of angles){s=p.reduce(s,{type:'aim',angle});s=p.reduce(s,{type:'shoot'});let bound=0;while(s.flight){s=p.reduce(s,{type:'advance',steps});if(++bound>600)throw Error('nonfinite replay');}}return s;}
export function solutions(key,board=null,index=0){const f=getFixture(key);return Array.from({length:131},(_,i)=>i-65).map(angle=>{const t=trace(board??f.board,angle);const r=resolve(board??f.board,f.supply[index],t,index);return {angle,bounces:t.bounces,remaining:r.board.filter(b=>f.targets.includes(b.id)).length};});}
