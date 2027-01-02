/* Deterministic read-only geometry survey. No pathfinding or source writes.
 * Uses the official map & Movement legality authority, samples local approach points.
 */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const repo=process.env.REPO||'/tmp/wandao-skill';
const {WORLD_MAPS,travelDestinations}=await import(pathToFileURL(repo+'/src/exploration/world.mjs'));
const {Movement}=await import(pathToFileURL(repo+'/src/main-city/movement.mjs'));
const rect=(x,y,w,h)=>({x,y,w,h});
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const bounds=(r,w,h)=>r.x>=0&&r.y>=0&&r.x+r.w<=w&&r.y+r.h<=h;
const p2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),scale=.78,viewports=[[1280,900],[1440,900],[390,844],[320,720],[844,390],[1024,360]];
// NPC/hero alpha>=32 bounds from down-idle sprite 40..88,8..120 and 38..90,9..120; current scale80/110.
// Use conservative union 52px*scale as visual screen bounds. This does NOT prove actual alpha collision.
const body=(x,y)=>rect(x-(26*80/110),y-(112*80/110),52*80/110,112*80/110);
const fixed=(p,hero,near)=>{const dy=near||Math.abs(p.x-hero.x)<36&&Math.abs((p.y-23)-(hero.y-40))<60?107:23;return {r:rect(p.x-16,p.y-dy-16,32,32),offset:[0,-dy]}};
const cand=[[0,-23],[40,-27],[-40,-27],[0,-102],[54,8],[-54,8],[0,26]];
function adapt(p,hero,near,w,h,placed=[]){
 // For this model no hidden marker: fallback if every legal candidate fails.
 const candidates=cand.map(([dx,dy],idx)=>({idx,offset:[dx,dy],r:rect(p.x+dx-16,p.y+dy-16,32,32)}));
 const score=c=>overlap(c.r,body(hero.x,hero.y))*1e3+placed.reduce((s,b)=>s+overlap(c.r,b)*1e3,0)+(bounds(c.r,w,h)?0:100000)+Math.hypot(...c.offset);
 return candidates.sort((a,b)=>score(a)-score(b)||a.idx-b.idx)[0];
}
const dest=new Map(travelDestinations().map(x=>[x.mapId,x.entrance]));
const doorRows=[],npcRows=[],footSamples=[],cameraClamp=(x,max)=>Math.max(0,Math.min(max,x));
const ring=[[32,0],[-32,0],[0,32],[0,-32],[24,24],[-24,24],[24,-24],[-24,-24],[26,0],[-26,0],[0,26],[0,-26]];
const extended=[...ring,...Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8)*41.5,Math.sin(i*Math.PI/8)*41.5])];
for(const map of WORLD_MAPS){
 const m=new Movement(map,{radius:8}),arrival=dest.get(map.id);
 const positions=[{x:arrival.x,y:arrival.y,label:'arrival'}];
 for(const d of map.doors){
  for(const r of [0,16,32,42,56,80])for(let i=0;i<(r?8:1);i++){
   const p={x:d.x+r*Math.cos(i*Math.PI/4),y:d.y+r*Math.sin(i*Math.PI/4)};
   if(m.isLegal(p.x,p.y)&&m._clear(p,d))positions.push({...p,label:d.id});
  }
 }
 for(const [w,h] of viewports){
  let n=0,oldOverlap=0,newOverlap=0,oldOff=0,newOff=0,oldLabel=0,newLabel=0;
  for(const p of positions){
   const vx=map.width<w/scale?(map.width-w/scale)/2:cameraClamp(p.x-w/scale/2,map.width-w/scale);
   const vy=map.height<h/scale?(map.height-h/scale)/2:cameraClamp(p.y-h/scale/2,map.height-h/scale);
   const project=q=>({x:(q.x-vx)*scale,y:(q.y-vy)*scale});
   const hero=project(p);const ds=map.doors.filter(d=>{const q=project(d);return q.x>0&&q.y>0&&q.x<w&&q.y<h});
   const near=ds.filter(d=>p2(d,p)<=42&&m._clear(p,d)).sort((a,b)=>p2(a,p)-p2(b,p))[0];const placed=[];
   for(const d of ds.sort((a,b)=>(a.id===near?.id?-1:b.id===near?.id?1:p2(a,p)-p2(b,p)))){
    n++;const q=project(d),a=fixed(q,hero,near?.id===d.id),b=adapt(q,hero,near?.id===d.id,w,h,placed);placed.push(b.r);
    const baseline=overlap(a.r,body(hero.x,hero.y)),proposed=overlap(b.r,body(hero.x,hero.y));
    if(baseline>0)oldOverlap++;if(proposed>0)newOverlap++;if(!bounds(a.r,w,h))oldOff++;if(!bounds(b.r,w,h))newOff++;
    // near-name label estimated from 13px CJK glyphs; separate metric, not yet solved by marker placement.
    if(d.id===near?.id){const nameW=String(d.label).length*13+16;if(!bounds(rect(a.r.x+a.r.w/2-nameW/2,a.r.y-27,nameW,21),w,h))oldLabel++;if(!bounds(rect(b.r.x+b.r.w/2-nameW/2,b.r.y-27,nameW,21),w,h))newLabel++}
    if(map.id==='academy-40'&&w===390&&p.label===d.id&&baseline>0&&footSamples.length<10)footSamples.push({map:map.id,door:d.id,hero:p,projected:q,camera:[vx,vy],old:a,proposed:b})
   }
  }
  doorRows.push({map:map.id,viewport:[w,h],localPoseCount:positions.length,visibleDoorSamples:n,oldOverlap,newOverlap,oldOff,newOff,oldLabel,newLabel});
 }
 if(map.kind!=='academy')continue;
 const registry=JSON.parse(fs.readFileSync(repo+'/src/academies/points/'+map.academy+'.json','utf8'));
 for(const p of registry.points.filter(x=>x.uses.includes('npc'))){
  const asCandidates=arr=>arr.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy,dx,dy,area:overlap(body(0,0),body(dx*scale,dy*scale))})).filter(d=>m.isLegal(d.x,d.y)&&m._clear(d,p));
  const a=asCandidates(ring),b=asCandidates(extended),min=x=>x.length?Math.min(...x.map(d=>d.area)):null;
  // nearest to 4 real legal approach reference vectors. This is NOT route reachability; prefilter only.
  const probes=Array.from({length:8},(_,i)=>({x:p.x+70*Math.cos(i*Math.PI/4),y:p.y+70*Math.sin(i*Math.PI/4)})).filter(q=>m.isLegal(q.x,q.y)&&m._clear(q,p));
  const first=probes.map(q=>[...a].sort((x,y)=>p2(x,q)-p2(y,q))[0]?.area??null);
  const better=probes.map(q=>[...b].sort((x,y)=>x.area-y.area||p2(x,q)-p2(y,q))[0]?.area??null);
  npcRows.push({map:map.id,id:p.id,baseCount:a.length,extendedCount:b.length,bestBase:min(a),bestExtended:min(b),probes:probes.length,baseAreas:first,extendedAreas:better})
 }
}
const sum=(a,k)=>a.reduce((s,r)=>s+r[k],0);
const totals=Object.fromEntries(['visibleDoorSamples','oldOverlap','newOverlap','oldOff','newOff','oldLabel','newLabel'].map(k=>[k,sum(doorRows,k)]));
const samples=npcRows.flatMap(r=>r.baseAreas),bs=npcRows.flatMap(r=>r.extendedAreas);
const summary={model:'Actual map&local legality, conservative sprite AABB and snapped camera; no full route/test or real occupancy',maps:WORLD_MAPS.length,doorPosesByViewport:sum(doorRows,'localPoseCount'),doorTotals:totals,npcCandidates:npcRows.length,zeroOld:npcRows.filter(x=>x.bestBase===0).length,zeroExtended:npcRows.filter(x=>x.bestExtended===0).length,pointsNoCandidateOld:npcRows.filter(x=>x.baseCount===0).length,pointsNoCandidateExtended:npcRows.filter(x=>x.extendedCount===0).length,localApproachCount:samples.length,meanOld:samples.reduce((s,x)=>s+(x??0),0)/samples.length,meanNew:bs.reduce((s,x)=>s+(x??0),0)/bs.length,maxOld:Math.max(...samples.filter(x=>x!==null)),maxNew:Math.max(...bs.filter(x=>x!==null)),byViewport:viewports.map(([w,h])=>({viewport:[w,h],...Object.fromEntries(Object.keys(totals).map(k=>[k,sum(doorRows.filter(r=>r.viewport[0]===w&&r.viewport[1]===h),k)]))})),footSamples};
fs.writeFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../evidence/geometry.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary,null,2));
