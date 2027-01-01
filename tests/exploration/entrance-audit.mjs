// Explicit targeted audit; not part of the default unit test suite. ONLY_ACADEMY/FROM/TO restrict scope.
import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const base=new URL('../../',import.meta.url);
const {travelDestinations,getWorldMap,assertWorldLocation}=await import(new URL('src/exploration/world.mjs',base));
const {Movement}=await import(new URL('src/main-city/movement.mjs',base));
const old=JSON.parse(fs.readFileSync(new URL('research/ab-01/AB02-entrance-validation.json',base),'utf8')).baseline;
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const round=n=>Math.round(n*100)/100;
function probe(map,a,k,hz){const [x,y]=dirs[k];const m=new Movement(map);assert(m.restore(a),'legal starting point needed');m.setManual(x,y);let mid,firstStalledAt=null;for(let i=0;i<hz*2;i++){const prev={...m.pos};m.tick(1/hz);if(i===hz-1)mid={...m.pos};assert(m.isLegal(m.pos.x,m.pos.y),'movement crossed collision');if(distance(prev,m.pos)<1e-6&&firstStalledAt===null)firstStalledAt=round((i+1)/hz)}
 return {first:round((mid.x-a.x)*x+(mid.y-a.y)*y),second:round((m.pos.x-mid.x)*x+(m.pos.y-mid.y)*y),total:round((m.pos.x-a.x)*x+(m.pos.y-a.y)*y),distanceSecond:round(distance(m.pos,mid)),firstStalledAt,end:m.snapshot()}}
function walk(map,a,target,hz,doorId=null){let triggered=[];const m=new Movement(map,{onEnter:d=>triggered.push(d.id)});assert(m.restore(a),'walk start illegal');assert(m.isLegal(target.x,target.y),'target illegal');assert(m.goTo(target.x,target.y,doorId),'route failed');const end=m.path.at(-1)??m.pos;assert(distance(end,target)<1e-6,'route snapped endpoint');const path=m.path.map(p=>({...p}));let ticks=0;while(m.path.length&&ticks<120*hz){m.tick(1/hz);assert(m.isLegal(m.pos.x,m.pos.y),'route crossed collision');ticks++}assert(distance(m.pos,target)<1e-6,'route failed exact original target');if(doorId)assert.deepEqual(triggered,[doorId],'route door trigger wrong');else assert.deepEqual(triggered,[],'unrequested door triggered');return {seconds:round(ticks/hz),path:path.length,triggered};}
const rows=[],errors=[];
for(const d of travelDestinations().filter(x=>x.mapId.startsWith('academy-')&&(!process.env.ONLY_ACADEMY||x.mapId==='academy-'+process.env.ONLY_ACADEMY)&&(!process.env.FROM||Number(x.mapId.slice(-2))>=Number(process.env.FROM))&&(!process.env.TO||Number(x.mapId.slice(-2))<=Number(process.env.TO)))){
 const map=getWorldMap(d.mapId),a=d.entrance,o=old.find(x=>x.mapId===d.mapId),changed=JSON.stringify(a)!==JSON.stringify(o.entrance),geoHash=createHash('sha256').update(JSON.stringify([map.walkable,map.obstacles,map.doors])).digest('hex');
 const row={mapId:d.mapId,old:o.entrance,new:a,changed,geometrySame:o.geometryHash===geoHash,oldPoseSame:null,newDoorDistance:null,mainDirection:a.direction,dirs:{},routes:[]};rows.push(row);
 try{
 const legal=assertWorldLocation(a);assert.deepEqual(legal,a);assert.deepEqual(assertWorldLocation(o.entrance),o.entrance);row.oldPoseSame=true;
 const m=new Movement(map);assert(m.isLegal(map.start.x,map.start.y));assert.equal(m.direction,map.startDirection??'down');row.start={...map.start,direction:m.direction};row.startMove=probe(map,{...map.start,direction:m.direction},m.direction,60);assert(m.restore(a));assert(!m.nearDoor(),'arrival triggers door');assert(map.doors.every(d=>distance(a,d)>42),'arrival overlaps trigger radius');
 row.newDoorDistance=round(distance(a,map.doors.find(d=>d.kind==='exit')));
 for(const k of Object.keys(dirs))row.dirs[k]={hz30:probe(map,a,k,30),hz60:probe(map,a,k,60)};
 assert(row.dirs[a.direction].hz60.first>0,'arrival faces unmovable direction');
 if(changed||!row.geometrySame||distance(map.start,o.start)>1e-6){
 row.routes.push({target:'oldArrival',hz30:walk(map,a,o.entrance,30),hz60:walk(map,a,o.entrance,60)});
 if(distance(o.start,o.entrance)>1e-6)row.routes.push({target:'oldStart',hz30:walk(map,a,o.start,30),hz60:walk(map,a,o.start,60)});
 for(const door of map.doors)row.routes.push({target:door.id,hz30:walk(map,a,door,30,door.id),hz60:walk(map,a,door,60,door.id)});
 const registry=JSON.parse(fs.readFileSync(new URL('src/academies/points/'+map.academy+'.json',base),'utf8'));
 const nearest=!row.geometrySame?registry.points:registry.points.slice().sort((p,q)=>distance(p,a)-distance(q,a)).slice(0,2);
 row.pointCount=nearest.length;for(const p of nearest)row.routes.push({target:p.id,hz30:walk(map,a,p,30),hz60:walk(map,a,p,60)});
 }
 }catch(e){errors.push({mapId:d.mapId,error:String(e.stack||e)});row.error=e.message;}
}
const report={maps:rows.length,changed:rows.filter(r=>r.changed).length,geometryChanged:rows.filter(r=>!r.geometrySame).map(r=>r.mapId),oldPoseSame:rows.filter(r=>r.oldPoseSame).length,routePairs:rows.flatMap(r=>r.routes).length,errors,rows};
fs.writeFileSync(process.env.ARRIVAL_AUDIT_OUT||'/tmp/arrival-audit.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,rows:rows.map(r=>({mapId:r.mapId,changed:r.changed,pose:r.new,distance:r.newDoorDistance,mainForward1:r.dirs[r.mainDirection]?.hz60.first,mainForward2:r.dirs[r.mainDirection]?.hz60.second,errors:r.error}))},null,2));if(errors.length)process.exitCode=1;
