// Pure, lossless packed roster: exact JSON number coordinates, no procedural spawn or stat overrides at runtime.
// Each actor is (enemy dictionary index, exact coordinate dictionary index), fixed order.
export function expandRosterRows(source){
 if(Array.isArray(source))return source;
 if(source?.format!=='wandao-roster-packed-v1')throw Error('unknown roster format');
 const {enemies,points,rows}=source;
 if(!Array.isArray(enemies)||!Array.isArray(points)||!Array.isArray(rows))throw Error('invalid roster dictionaries');
 return rows.map(r=>({...r,waves:r.waves.map(w=>{
   if(!Array.isArray(w.actors)||w.actors.length%2)throw Error('invalid packed wave');
   const actors=[];for(let i=0;i<w.actors.length;i+=2){
    const enemyId=enemies[w.actors[i]],p=points[w.actors[i+1]];
    if(typeof enemyId!=='string'||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw Error('invalid roster ref');
    actors.push({enemyId,x:p[0],y:p[1]});
   }return {...w,actors};
 })}));
}
export function packRosterRows(rows){
 const enemies=[],points=[],ei=new Map(),pi=new Map();
 const index=(map,arr,key,value)=>{if(!map.has(key)){map.set(key,arr.length);arr.push(value)}return map.get(key)};
 return {format:'wandao-roster-packed-v1',enemies,points,rows:rows.map(r=>({...r,waves:r.waves.map(w=>({...w,actors:w.actors.flatMap(a=>[index(ei,enemies,a.enemyId,a.enemyId),index(pi,points,JSON.stringify([a.x,a.y]),[a.x,a.y])])}))}))};
}
