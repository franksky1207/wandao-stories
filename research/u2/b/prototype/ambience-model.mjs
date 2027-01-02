/* Actual legal route samples; candidate gain envelopes are mathematical only,
   no sound or new soundtrack is generated. No authoritative code modification. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=process.env.REPO||'/tmp/wandao-skill',out=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../evidence');
const {getWorldMap,travelDestinations}=await import(pathToFileURL(repo+'/src/exploration/world.mjs'));
const {Movement}=await import(pathToFileURL(repo+'/src/main-city/movement.mjs'));
const dest=new Map(travelDestinations().map(x=>[x.mapId,x.entrance]));
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),radii=[120,180,320],dt=.1,cap=.18;
const cases=[];for(const id of ['radial','academy-06','academy-40']){
 const map=getWorldMap(id);const water=map.environment?.water??[];
 for(const door of map.doors.filter(d=>d.kind!=='exit').slice(0,3)){
  let arrival=dest.get(id);const m=new Movement(map,{radius:8});m.setMap(map,arrival);const started=m.goDoor(door.id);
  const pts=[{...m.pos}];let k=0;while(m.path.length&&k++<600){m.tick(dt);pts.push({...m.pos})}
  // hard on/off nearest; candidate 2 nearest legal visual anchors with distance taper.
  // No mouth sound is assumed: this only compares a future place-linked gain strategy.
  for(const radius of radii){
  const abrupt=[],smooth=[];let prev=water.map(()=>0),maxActive=0;
  for(const pos of [...pts,...Array.from({length:10},()=>null)]){
    const d=water.map((a,i)=>({d:pos?hypot(pos,a):Infinity,i})).sort((a,b)=>a.d-b.d);
    const a=water.map(()=>0);if(d[0]?.d<radius)a[d[0].i]=cap;abrupt.push(a);
    const target=water.map(()=>0);for(const q of d.slice(0,2)){const x=Math.max(0,1-q.d/radius);target[q.i]=cap*x*x*(3-2*x)}
    const total=target.reduce((s,x)=>s+x,0);if(total>cap)target.forEach((v,i)=>target[i]=v*cap/total);
    // Each source decays; candidate must still release voices on scene/session exit,
    // two-source target budget is not same as current audible voices during fades.
    prev=prev.map((v,i)=>v+(target[i]-v)*(1-Math.exp(-dt/.25)));smooth.push(prev);maxActive=Math.max(maxActive,prev.filter(v=>v>.001).length);
  }
  const jumps=a=>a.slice(1).map((x,i)=>x.reduce((sum,g,j)=>sum+Math.abs(g-a[i][j]),0));
  const aa=jumps(abrupt),bb=jumps(smooth);
  cases.push({radius,map:id,door:door.id,waterAnchors:water.length,started,arrived:hypot(m.pos,door)<=9,seconds:pts.length*dt,samples:pts.length,hardTransitions:aa.filter(x=>x>.01).length,hardMaxDelta:Math.max(0,...aa),softMaxDelta:Math.max(0,...bb),softMaxAudibleVoices:maxActive,maxTargetVoices:2,gainAfterOneSecondExit:smooth.at(-1).reduce((s,x)=>s+x,0)});
  }
 }
}
fs.writeFileSync(out+'/ambience-model.json',JSON.stringify({assumptions:{radii,dt,cap,fadeTau:.25,comment:'actual legal route samples, hypothetical gain control only; does not test audio output or sound semantics'},cases},null,2));console.log(cases)
