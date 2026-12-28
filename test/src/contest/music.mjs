// Presentation-only draw. No authority seed, cosmetic seed, participant
// attributes or round result is consumed or inspected.
const heatEvents=new Set(['02','10','12','13']);
export function contestMusicPool(artId){return heatEvents.has(artId)?'contest-heat':'contest-light'}
function independentUint32(){
  return globalThis.crypto?.getRandomValues
    ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
    : Math.floor(Math.random()*0x100000000);
}
export function chooseContestTrack(musicIndex,artId,draw=independentUint32){
  const key=contestMusicPool(artId),pool=musicIndex?.pools?.[key];
  if(!Array.isArray(pool)||pool.length!==3||new Set(pool).size!==3)return null;
  const tracks=new Map((musicIndex.tracks??[]).map(t=>[t.id,t]));
  if(!pool.every(id=>tracks.get(id)?.category===key))return null;
  // Rejection sampling avoids the 2^32 % 3 bias, however tiny. The draw
  // uses a dedicated source and is made exactly once per qualified edition.
  const limit=0x100000000-0x100000000%pool.length;
  let n;
  do{n=draw();if(!Number.isInteger(n)||n<0||n>=0x100000000)return null}while(n>=limit);
  return pool[n%pool.length];
}
