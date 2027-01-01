import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {variants,missing}=JSON.parse(fs.readFileSync(new URL('./cdv-front-core-fixtures.json',import.meta.url)));
assert.equal(variants.length,60);assert.deepEqual(missing,[]);
for(const x of variants)test(x.versionId+' exact external fixture wins on original core',async()=>{
  const m=await import('../../src/interaction/challenge/'+x.module+'.mjs');
  const d=m.games.find(g=>g.id===x.versionId.split('-')[0]),z=d.resolveConfig(x),old=d.resolveConfig({versionId:x.versionId,academyId:x.academyId});
  assert.notDeepEqual(z,old);assert.notEqual(z,x.config);const h=d.resolveGuide(x);for(const k of ['goal','controls','success','failure','hint'])assert.ok(h[k],k);
  const p=m.makePrototype?m.makePrototype(x.key,z):{initial:()=>m.initialState(z),reduce:(s,a)=>(m.reduceState??m.reduce)(z,s,a)};
  let s={...p.initial(),status:'active'};for(const a of x.actions)s=p.reduce(s,a);assert.equal(s.result?.success,true);
  assert.deepEqual(d.resolveConfig(x),z);assert.deepEqual(p.initial(),p.initial());
});
