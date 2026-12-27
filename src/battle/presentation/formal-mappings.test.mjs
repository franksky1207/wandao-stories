import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {FORMAL_VISUAL as V} from './formal-mappings.generated.mjs';
const root=new URL('../../../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const source=read('research/art/battle-av-rebuild/effects.json').rows;
const assets=read('assets/battle/effects/index.json').assets;
const allowed=new Set(assets.map(a=>a.id));
test('formal art routing: every original effect and source segment exact; every frame family valid',()=>{
 assert.equal(source.length,296);assert.equal(Object.keys(V.rows).length,296);
 assert.equal(assets.length,402);assert.equal(assets.reduce((n,a)=>n+a.frames.length,0),1846);
 let count=0;const seen=new Set();
 for(const row of source){
  const phases=V.rows[row.id];assert.ok(phases,row.id);
  for(const [phase,ids] of Object.entries(phases)){assert.ok(ids.length,row.id+' '+phase);for(const id of ids){assert.ok(allowed.has(id),id);seen.add(id);}}
  for(const s of row.segments){count++;assert.ok(phases['segment|'+s.index]?.length,row.id+' segment '+s.index);}
  if(row.id.endsWith('D'))assert.ok(!phases['cast|*'],'items have no independently synthesized cast');
 }
 assert.equal(count,829);
 for(const id of Object.values(V.persistentActor))seen.add(id);
 for(const ids of Object.values(V.actorParts??{}))for(const id of ids)seen.add(id);
 assert.ok([...seen].every(id=>allowed.has(id)));
 assert.equal(V.counts.sourceSegments,829);
 assert.equal(V.counts.effects,296);
});
