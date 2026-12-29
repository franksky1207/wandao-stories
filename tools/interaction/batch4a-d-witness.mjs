/** M11 only. Reconstruct and enumerate public legal mirror faces; no player import. */
import {getMirrorFixture,createMirrorState,reduceMirror,traceAll,listMirrorFixtures} from '../../src/interaction/challenge/batch4a-d.mjs';
export const mirrorWitness={
 'C27-1:08':['m1','m2','m3','m4'],
 'C27-1:35':['m1','m2','m3'],
 'C27-2:08':['m1','m2','m3','m5'],
 'C27-2:23':['m1','m4'],
 'C27-3:08':['m1','m2','m4'],
 'C27-3:23':['m1','m2','m3']
};
export function replay(key,actions=mirrorWitness[key]){const f=getMirrorFixture(key);let s=createMirrorState(f);for(const id of actions)s=reduceMirror(f,s,{type:'turn',id});return {state:s,authority:traceAll(f,s.faces)};}
export function enumerateMirror(key){
 const f=getMirrorFixture(key),initial=createMirrorState(f).faces,change=f.mirrors.filter(m=>!m.fixed);
 const solved=[],goalWithoutAvoid=[],n=2**change.length;
 for(let bits=0;bits<n;bits++){
  const faces={...initial};change.forEach((m,i)=>{faces[m.id]=(bits>>i)&1?'/':'\\'});
  const a=traceAll(f,faces);if(a.success)solved.push(faces);
  if(a.goals.every(g=>g.met)&&a.forbidden.some(x=>x.hit.length))goalWithoutAvoid.push(faces);
 }
 return {key,configurations:n,solutions:solved,goalWithoutAvoid};
}
if(process.argv[1]?.endsWith('batch4a-d-witness.mjs'))console.log(JSON.stringify(listMirrorFixtures().map(enumerateMirror),null,2));
