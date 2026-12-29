/** M11 offline. Direct historical legal witnesses and bounded exact-cover search. Never imported by runtime. */
import {fixtureKeys,fixture,makePrototype,initialCover,checkCoverPlacement,coverGoals,rotatePiece,reduceCover} from '../../src/interaction/challenge/batch3-b.mjs';
const matchPairs={
 'C03-1:07':[[21,22],[25,26],[18,19]],'C03-1:21':[[19,20],[22,23],[21,27]],'C03-2:07':[[1,2],[21,22]],'C03-2:21':[[6,12],[27,28]]
};
const lineMoves={
 'C24-1:04':[[0,3],[1,13],[2,18],[2,3],[0,10]],
 'C24-1:05':[[2,14],[1,12],[0,2],[0,12],[1,15],[2,14],[2,6]],
 'C24-2:39':[[0,3],[1,0],[2,2],[0,6],[1,8],[2,12]],
 'C24-2:04':[[0,12],[1,2],[2,14],[0,26],[1,16],[2,28]]
};
const coverMoves={
 'C26-1:05':[[0,0],[0,8],[0,2],[0,10]],
 'C26-1:33':[[0,4],[0,0],[0,7],[0,8],[0,10]],
 'C26-2:05':[[0,0],[0,1,2],[1,0],[1,2]],
 'C26-2:28':[[0,0],[0,3],[1,0],[1,1],[1,6]]
};
export function witnessFor(key){
 if(matchPairs[key])return matchPairs[key].flatMap(([i,j])=>[{type:'cell',i},{type:'cell',i:j}]);
 if(lineMoves[key])return lineMoves[key].flatMap(([p,i])=>[{type:'select',p},{type:'place',i}]);
 if(coverMoves[key])return coverMoves[key].flatMap(([zone,i,t=0],p)=>[{type:'select',p},...Array.from({length:t},()=>({type:'rotate'})),{type:'place',zone,i}]);
 throw Error('unknown witness '+key);
}
export function replay(key,actions=witnessFor(key)){const proto=makePrototype(key);return actions.reduce(proto.reduce,proto.initial());}
export function solveCover(key,limit=1000000){
 const f=fixture(key),seen={nodes:0};const source=initialCover(f);
 function search(s){
  seen.nodes++;if(seen.nodes>limit)throw Error('cover search limit');if(coverGoals(f,s).complete)return s.placements;
  const which=s.placements.findIndex(p=>!p);if(which<0)return null;const orientations=new Set();
  for(let t=0;t<4;t++){const sig=JSON.stringify(rotatePiece(f.pieces[which],t));if(orientations.has(sig))continue;orientations.add(sig);
   for(let zone=0;zone<f.regions.length;zone++)for(let i=0;i<f.regions[zone].rows*f.regions[zone].cols;i++){
    const test=checkCoverPlacement(f,s,which,zone,i,t);if(!test.ok)continue;
    const next={...s,placements:s.placements.map((p,k)=>k===which?test:p)};const result=search(next);if(result)return result;
   }
  }return null;
 }
 const placements=search(source);return {key,nodes:seen.nodes,placements};
}
if(process.argv[1]?.endsWith('batch3-b-witness.mjs')){
 console.log(JSON.stringify(fixtureKeys.map(key=>{
  const actions=witnessFor(key),s=replay(key,actions);if(s.result?.success!==true)throw Error('witness invalid '+key+' '+JSON.stringify(s));
  return {key,actions,moves:s.moves,final:s,...(key.startsWith('C26')?{exactCover:solveCover(key)}:{})};
 }),null,2));
}
