import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {games,gameById,guideFor,quizGuideFor,verifyRegistry,publicCatalogue} from '../../src/interaction/registry.mjs';
const catalogue=JSON.parse(readFileSync(new URL('../../src/interaction/catalogue.json',import.meta.url),'utf8'));
test('one authority: uniquely sequenced 70 challenges plus Q, 158 versions, exactly three exceptions',()=>{
 const counts=verifyRegistry(catalogue);
 assert.equal(catalogue.playgrounds.length,71);
 const rows=catalogue.playgrounds.filter(x=>x.category==='challenge');
 assert.equal(rows.length,70);
 assert.equal(rows.flatMap(r=>r.versions).length,158);
 assert.deepEqual(rows.filter(x=>x.exception).map(x=>x.id).sort(),['C55','C56','C63']);
 assert.equal(counts.quizAcademies.length,2);
});
test('projection discloses only actual runtime pair coverage, not M11/witness/rules',()=>{
 const source=verifyRegistry(catalogue),pub=publicCatalogue(catalogue);
 assert.deepEqual(verifyRegistry(pub),source);
 const allowedKeys=new Set(['id','name','batch','stage','category','exception','status','applicableAcademies','versions']);
 for(const row of pub.playgrounds){
   assert(Object.keys(row).every(k=>allowedKeys.has(k)));
   const g=gameById.get(row.id);
   for(const v of row.versions){
     const dv=g?.versions.find(x=>x.id===v.id);
     assert.deepEqual(v.implementedAcademies,dv?.themes.map(t=>t.academyId)??[]);
     assert.equal(v.status,dv?'implemented-representative':'not-started');
   }
 }
});
test('every live descriptor pair has a plain-language goal, controls, success and failure',()=>{
 for(const g of games)for(const v of g.versions)for(const t of v.themes){
  const guide=guideFor(g,v,t);
  assert(['goal','controls','success','failure'].every(k=>typeof guide[k]==='string'&&guide[k].length>1),v.id+':'+t.academyId);
 }
});
test('source status and implemented-academy list agree with descriptors',()=>{
 for(const r of catalogue.playgrounds){
  const g=gameById.get(r.id);
  const expected=r.id==='Q'?['01','02']:[...new Set(g?.versions.flatMap(v=>v.themes.map(t=>t.academyId))??[])].sort();
  assert.deepEqual(r.implementedAcademies,expected,r.id);
  assert.equal(r.status!=='not-started',expected.length>0,r.id);
  for(const v of r.versions){const dv=g?.versions.find(x=>x.id===v.id);
   const expectedV=dv?.themes.map(t=>t.academyId).sort()??[];
   assert.deepEqual(v.implementedAcademies,expectedV,v.id);
   assert.equal(v.status!=='not-started',expectedV.length>0,v.id);
  }
 }
});

test('H1–H5 contract applies to every present and future challenge, with no quiz hints',()=>{
 const h=catalogue.challengeGuidance;
 assert.deepEqual(Object.keys(h.layers),['H1','H2','H3','H4','H5']);
 assert.ok(h.forbidden.some(x=>x.includes('M11')));
 assert.deepEqual(publicCatalogue(catalogue).challengeGuidance,h);
 for(const g of games)for(const v of g.versions)for(const t of v.themes){const hint=guideFor(g,v,t).hint;assert(typeof hint==='string'&&hint.trim().length>0||Array.isArray(hint)&&hint.length>0,v.id+':'+t.academyId);}
 for(const id of ['01','02'])assert.equal(quizGuideFor(id).hint,undefined);
});
