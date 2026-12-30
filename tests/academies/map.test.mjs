import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {MAPS} from '../../src/main-city/maps.mjs';
import {Movement,mapMovementSpeed} from '../../src/main-city/movement.mjs';
const json=path=>JSON.parse(readFileSync(new URL('../../'+path,import.meta.url)));
const index=json('assets/academies/index.json');
const manifest=json('assets/manifest.json');
const scenes=json('assets/backgrounds/scene-index.json').scenes;
const academyNumbers=new Set(json('world/academies/academy-index.json').academies.map(x=>x.number));
const selected=process.env.ACADEMY;
const maps=selected?ACADEMY_MAPS.filter(m=>m.academy===selected):ACADEMY_MAPS;
assert.ok(maps.length,'ACADEMY must identify a completed registered academy');
test('completed maps align with formal roster and unchanged city topology',()=>{
 assert.equal(MAPS.length,1);assert.equal(MAPS[0].doors.length,8);
 assert.ok(ACADEMY_MAPS.length>=1&&ACADEMY_MAPS.length<=40);
 assert.ok(ACADEMY_MAPS.some(m=>m.academy==='01'));
 assert.deepEqual(ACADEMY_MAPS.map(m=>m.academy).sort(),index.rows.map(r=>r.academy).sort());
 assert.equal(new Set(index.rows.map(r=>r.academy)).size,index.rows.length);
 assert.equal(new Set([...index.rows,...index.derivedTiles].map(r=>r.path)).size,index.rows.length+index.derivedTiles.length);
 assert.equal(index.derivedTiles.length,ACADEMY_MAPS.reduce((n,m)=>n+m.width*m.height/512**2,0));
});
for(const map of maps){
 const prefix=map.academy;
 const row=index.rows.find(r=>r.academy===prefix);
 const owns=p=>p.startsWith('assets/academies/'+prefix+'/maps/');
 test(prefix+' exact map identity and four distinct entries',()=>{
  assert.ok(academyNumbers.has(prefix));assert.equal(map.id,'academy-'+prefix);
  assert.equal(map.width,2048);assert.equal(map.height,2048);assert.equal(map.doors.length,4);
  assert.equal(new Set(map.doors.map(d=>d.id)).size,4);
  assert.equal(map.doors.filter(x=>x.kind==='exit').length,1);
  assert.equal(map.doors.filter(x=>x.kind==='scene').length,3);
  assert.equal(new Set(map.doors.filter(d=>d.kind==='scene').map(d=>d.scenePath)).size,3);
 });
 test(prefix+' real radius-8 effective walk area, 2×2 sample and connectivity',()=>{
  const m=new Movement(map),cols=map.width/2,rows=map.height/2,mask=new Uint8Array(cols*rows);
  let count=0;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(m.isLegal(2*x+1,2*y+1)){mask[y*cols+x]=1;count++}
  const ratio=count*4/(map.width*map.height);
  assert.equal(count*4,row.effectiveWalkArea);
  const at=p=>Math.floor(p.y/2)*cols+Math.floor(p.x/2);
  const start=at(map.start);
  assert.ok(m.isLegal(map.start.x,map.start.y)&&mask[start]);
  for(const d of map.doors)assert.ok(m.isLegal(d.x,d.y)&&mask[at(d)],'legal door '+d.id);
  const q=new Int32Array(mask.length);let head=0,tail=0;q[tail++]=start;mask[start]=2;
  const add=i=>{if(mask[i]===1){mask[i]=2;q[tail++]=i;}};
  while(head<tail){const i=q[head++],x=i%cols,y=Math.floor(i/cols);if(x>0)add(i-1);if(x+1<cols)add(i+1);if(y>0)add(i-cols);if(y+1<rows)add(i+cols)}
  assert.equal(tail*4,row.connectedWalkArea);
  for(const d of map.doors)assert.equal(mask[at(d)],2,'door in reachable component '+d.id);
  console.log(prefix,'effective',count*4,ratio,'connected',tail*4,'vs main city',count*4/438472);
 });
 for(const hz of [30,60])test(prefix+' shared Movement: every directed entry route @'+hz+'Hz',()=>{
  const entered=[],m=new Movement(map,{radius:8,onEnter:d=>entered.push(d.id)});
  assert.equal(m.speed,180);
  const origins=[{id:'start',...map.start},...map.doors];let n=0;const seconds=[];
  for(const x of origins)for(const d of map.doors.filter(y=>y.id!==x.id)){
   assert.ok(m.isLegal(x.x,x.y));m.cancel();m.pos={x:x.x,y:x.y};entered.length=0;
   assert.ok(m.goDoor(d.id),x.id+' → '+d.id);let steps=0;
   while((m.path.length||m.intent)&&steps++<hz*60){const p={...m.pos};m.tick(1/hz);assert.ok(m.isLegal(m.pos.x,m.pos.y));assert.ok(Math.hypot(m.pos.x-p.x,m.pos.y-p.y)<=180/hz+.001);}
   assert.deepEqual(entered,[d.id]);assert.ok(Math.hypot(m.pos.x-d.x,m.pos.y-d.y)<1);seconds.push(steps/hz);n++;
  }
  assert.equal(n,16);console.log(prefix,hz,n,'routes min/mean/max',Math.min(...seconds),seconds.reduce((s,x)=>s+x,0)/n,Math.max(...seconds));
 });
 test(prefix+' map switching validates saved coordinates and shared speed/radius',()=>{
  const m=new Movement(MAPS[0]);assert.equal(m.setMap(map,{x:-9,y:1}),false);assert.deepEqual(m.pos,map.start);
  assert.equal(m.speed,180);assert.equal(mapMovementSpeed(map),180);assert.equal(m.radius,8);
  assert.equal(m.goDoor(map.doors[0].id),true);m.setMap(MAPS[0]);assert.equal(m.path.length,0);assert.equal(m.intent,null);
  assert.ok(m.isLegal(m.pos.x,m.pos.y));assert.equal(m.map.id,'radial');assert.equal(m.speed,135);
 });
 test(prefix+' master, dimension-derived slice records and original scene provenance',()=>{
  assert.ok(owns(row.path));assert.equal(row.path,map.background);
  const master=manifest.items.find(a=>a.id===row.id);
  assert.ok(master);for(const field of ['path','sha256','bytes','width','height'])assert.equal(master[field],row[field]);
  const tiles=index.derivedTiles.filter(t=>owns(t.path));
  const n=map.width*map.height/512**2;
  assert.equal(tiles.length,n);assert.equal(map.tiles.length,n);
  assert.equal(new Set(map.tiles.map(t=>t.x+'|'+t.y)).size,n);
  for(const x of [row,...tiles]){const b=readFileSync(new URL('../../'+x.path,import.meta.url));assert.equal(b.length,x.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),x.sha256)}
  for(const t of map.tiles){const a=tiles.find(x=>x.path===t.path);assert.ok(a);assert.deepEqual([a.x,a.y,a.w,a.h],[t.x,t.y,t.w,t.h]);assert.equal(a.width,512);assert.equal(a.height,512);assert.equal(t.x%512,0);assert.equal(t.y%512,0);assert.ok(t.x>=0&&t.y>=0&&t.x<map.width&&t.y<map.height)}
  for(const d of map.doors.filter(d=>d.kind==='scene'))assert.ok(scenes.some(s=>s.path===d.scenePath&&s.name===d.label&&s.academyNumber===prefix));
 });
}
