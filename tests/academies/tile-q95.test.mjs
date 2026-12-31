import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {MAPS} from '../../src/main-city/maps.mjs';
import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const city=JSON.parse(read('assets/main-city/index.json')),academy=JSON.parse(read('assets/academies/index.json')),manifest=JSON.parse(read('assets/manifest.json'));
const tiles=[...city.derivedTiles,...academy.derivedTiles],byPath=new Map(tiles.map(t=>[t.path,t]));
const sum=ts=>ts.reduce((a,t)=>a+t.bytes,0);
test('formal 646 Q95 tiles retain their coordinate contracts; candidate study retired',()=>{
 assert.equal(tiles.length,646);assert.equal(byPath.size,646);assert.equal(city.derivedTiles.length,6);assert.equal(academy.derivedTiles.length,640);
 assert.equal(city.statistics.derivativeBytes,sum(city.derivedTiles));assert.equal(academy.statistics.derivativeBytes,sum(academy.derivedTiles));
 assert.equal(manifest.statistics.mapTileDerivatives.count,646);assert.equal(manifest.statistics.mapTileDerivatives.bytes,sum(tiles));assert.equal(manifest.statistics.total.fileCount,3820);
 assert.equal(existsSync(new URL('../../assets/main-city/maps/quality-study',import.meta.url)),false);
 for(const map of [...MAPS,...ACADEMY_MAPS]){
  assert.equal(map.tiles.length,map.width*map.height/512**2);assert.equal(new Set(map.tiles.map(t=>t.x+'|'+t.y)).size,map.tiles.length);
  for(const t of map.tiles){
   const r=byPath.get(t.path);assert.ok(r,t.path);assert.deepEqual([r.x,r.y,r.w,r.h,r.width,r.height],[t.x,t.y,512,512,512,512]);assert.deepEqual(r.encoding,{format:'WebP',quality:95,lossless:false,method:6});
   const b=read(t.path);assert.equal(b.length,r.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),r.sha256);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,16),'WEBPVP8 ');assert.deepEqual([...b.subarray(23,26)],[0x9d,1,0x2a]);assert.equal(b.readUInt16LE(26)&0x3fff,512);assert.equal(b.readUInt16LE(28)&0x3fff,512);
  }
 }
});
