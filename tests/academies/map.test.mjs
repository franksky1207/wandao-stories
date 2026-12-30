import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {MAPS} from '../../src/main-city/maps.mjs';
import {Movement} from '../../src/main-city/movement.mjs';
const map=ACADEMY_MAPS[0];
test('only authorized academy and unchanged original city topology',()=>{
 assert.equal(MAPS.length,1);assert.equal(MAPS[0].doors.length,8);
 assert.equal(ACADEMY_MAPS.length,1);assert.equal(map.width,2048);assert.equal(map.height,2048);assert.equal(map.doors.length,4);
 assert.equal(map.doors.filter(x=>x.kind==='exit').length,1);
 assert.equal(map.doors.filter(x=>x.kind==='scene').length,3);
});
test('real radius-8 effective walk area at same 2×2 sampling as main city',()=>{
 const m=new Movement(map),cols=map.width/2,rows=map.height/2,mask=new Uint8Array(cols*rows);
 let count=0;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(m.isLegal(2*x+1,2*y+1)){mask[y*cols+x]=1;count++}
 const ratio=count*4/(map.width*map.height);
 const index=JSON.parse(readFileSync(new URL('../../assets/academies/index.json',import.meta.url))).rows[0];
 assert.equal(count*4,index.effectiveWalkArea);
 const start=Math.floor(map.start.y/2)*cols+Math.floor(map.start.x/2);
 assert.ok(mask[start]);
 const q=new Int32Array(mask.length);let head=0,tail=0;q[tail++]=start;mask[start]=0;
 const add=i=>{if(mask[i]){mask[i]=0;q[tail++]=i;}};
 while(head<tail){const i=q[head++],x=i%cols,y=Math.floor(i/cols);if(x>0)add(i-1);if(x+1<cols)add(i+1);if(y>0)add(i-cols);if(y+1<rows)add(i+cols)}
 assert.equal(tail*4,index.connectedWalkArea);
 for(const d of map.doors)assert.ok(!mask[Math.floor(d.y/2)*cols+Math.floor(d.x/2)],'door in reachable component');
 console.log('effective',count*4,ratio, 'connected',tail*4,'vs main city',count*4/438472);
});
for(const hz of [30,60])test('shared Movement: every directed entry route @'+hz+'Hz',()=>{
 const entered=[],m=new Movement(map,{speed:135,radius:8,onEnter:d=>entered.push(d.id)});
 const origins=[{id:'start',...map.start},...map.doors];let n=0;const seconds=[];
 for(const x of origins)for(const d of map.doors.filter(y=>y.id!==x.id)){
  assert.ok(m.isLegal(x.x,x.y));m.cancel();m.pos={x:x.x,y:x.y};entered.length=0;
  assert.ok(m.goDoor(d.id),x.id+' → '+d.id);let steps=0;
  while((m.path.length||m.intent)&&steps++<hz*60){const p={...m.pos};m.tick(1/hz);assert.ok(m.isLegal(m.pos.x,m.pos.y));assert.ok(Math.hypot(m.pos.x-p.x,m.pos.y-p.y)<=135/hz+.001);}
  assert.deepEqual(entered,[d.id]);assert.ok(Math.hypot(m.pos.x-d.x,m.pos.y-d.y)<1);seconds.push(steps/hz);n++;
 }
 assert.equal(n,16);console.log(hz,n,'routes min/mean/max',Math.min(...seconds),seconds.reduce((s,x)=>s+x,0)/n,Math.max(...seconds));
});
test('map switch validates saved coordinates and preserves shared speed/radius',()=>{
 const m=new Movement(MAPS[0]);assert.equal(m.setMap(map,{x:-9,y:1}),false);assert.deepEqual(m.pos,map.start);
 assert.equal(m.speed,135);assert.equal(m.radius,8);
 assert.equal(m.goDoor(map.doors[0].id),true);m.setMap(MAPS[0]);assert.equal(m.path.length,0);assert.equal(m.intent,null);
 assert.ok(m.isLegal(m.pos.x,m.pos.y));assert.equal(m.map.id,'radial');
});
test('one complete master, dimension-derived lossless slice records and existing scene IDs',()=>{
 const index=JSON.parse(readFileSync(new URL('../../assets/academies/index.json',import.meta.url)));
 const manifest=JSON.parse(readFileSync(new URL('../../assets/manifest.json',import.meta.url)));
 const scenes=JSON.parse(readFileSync(new URL('../../assets/backgrounds/scene-index.json',import.meta.url))).scenes;
 const r=index.rows[0];assert.equal(index.rows.length,1);assert.equal(index.derivedTiles.length,(map.width/512)*(map.height/512));assert.equal(r.path,map.background);
 assert.equal(manifest.items.find(a=>a.id===r.id).sha256,r.sha256);
 const records=[r,...index.derivedTiles];
 for(const x of records){const b=readFileSync(new URL('../../'+x.path,import.meta.url));assert.equal(b.length,x.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),x.sha256)}
 for(const t of map.tiles){const a=index.derivedTiles.find(x=>x.path===t.path);assert.ok(a);assert.deepEqual([a.x,a.y,a.w,a.h],[t.x,t.y,t.w,t.h]);assert.equal(a.width,512);assert.equal(a.height,512)}
 for(const d of map.doors.filter(d=>d.kind==='scene'))assert.ok(scenes.some(s=>s.path===d.scenePath&&s.name===d.label&&s.academyNumber==='01'));
});
