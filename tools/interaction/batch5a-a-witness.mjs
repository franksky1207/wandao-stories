// M11 offline only. Representative lawful finite control traces; not shipped to UI.
import {getFixture,listFixtures,initialState,reduce,advance} from '../../src/interaction/challenge/batch5a-a.mjs';
import {fileURLToPath} from 'node:url';
const placement={
 'C07-1:01':[[0,1],[1,2],[5,1],[3,2]],
 'C07-1:20':[[1,2],[5,3],[4,0],[3,1]],
 'C07-2:27':[[4,0],[0,0],[0,0],[0,0],[2,0],[4,0]],
 'C07-2:31':[[0,0],[4,0],[0,0],[0,0],[4,0],[0,0],[6,1]]
};
export function witnessFor(key){
 const f=getFixture(key),path=[{type:'start'}];let s=reduce(f,initialState(f),path[0]);
 for(const [x,rot] of placement[key]){
  const action=type=>{let a={type};path.push(a);s=reduce(f,s,a);if(s.last?.accepted===false)throw Error(key+' illegal action '+JSON.stringify(a)+' '+s.last.text);};
  for(let i=0;i<rot;i++)action('rotate');
  while(s.piece.x<x)action('right');
  while(s.piece.x>x)action('left');
  action('drop');
 }
 if(!s.result?.success)throw Error(key+' not won');
 return path;
}
export function replay(key,path,intervalTicks=1){
 const f=getFixture(key);let s=initialState(f);for(const action of path){s=reduce(f,s,action);s=advance(f,s,s.tick+intervalTicks);}return s;
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(listFixtures().map(key=>{const path=witnessFor(key),state=replay(key,path);return {key,path,intervalTicks:1,state};}),null,2));
