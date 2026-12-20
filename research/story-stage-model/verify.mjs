import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const quotas = [[3,5,7,5,4,3,3],[3,4,4,4,5,6,4]];
export async function validate(doc, source) {
  source ??= await (await import('./source.mjs')).loadSource();
  assert(doc && Object.hasOwn(doc,'basis'), 'missing basis');
  assert.deepEqual(doc.basis, source.basis, 'basis mismatch');
  assert.equal(source.routes.length,120,'authority route count');
  const expected = new Map(source.routes.map(r=>[r.storyId,r]));
  assert.equal(expected.size,120,'duplicate authority story ID');
  const schools = new Map();
  const summaries = new Map();
  const homes = new Map();
  const abilities = new Set();
  for (const r of source.routes) {
    homes.set(r.academy,(homes.get(r.academy)??0)+1);
    assert(!abilities.has(r.abilityId), 'duplicate authority ability ID');
    abilities.add(r.abilityId);
  }
  assert.equal(homes.size,40,'home academy count');
  for (const n of homes.values()) assert.equal(n,3,'home route count');
  assert(Array.isArray(doc.rows),'missing rows');
  assert.equal(doc.rows.length,4800,'row count');
  for (const x of doc.rows) {
    const r=expected.get(x.storyId);
    const label = `${x.storyId}:${x.stage}`;
    assert(r,`${label} unknown story`);
    assert(Number.isInteger(x.stage)&&x.stage>=1&&x.stage<=40,`${label} invalid stage`);
    assert.equal(x.academy,r.academy,`${label} home ID`);
    assert.equal(x.abilityId,r.abilityId,`${label} ability ID`);
    assert.equal(x.visit,r.visits[x.stage-1],`${label} ordered visit ID`);
    assert(homes.has(x.visit),`${label} unknown school`);
    assert(Number.isInteger(x.type)&&x.type>=0&&x.type<=3,`${label} invalid type`);
    assert.equal(x.opening,x.stage===1,`${label} opening`);
    assert.equal(x.ending,x.stage===40,`${label} ending`);
    if (x.opening||x.ending) assert.equal(x.type,0,`${label} boundary not story`);
    if(x.opening) assert.equal(x.visit,x.academy,`${label} starts away from home`);
    if (x.type===1||x.type===2) assert(Number.isInteger(x.play)&&x.play>=0&&x.play<7,`${label} invalid primary play`);
    else assert.equal(x.play,null,`${label} non-null play on story/quiz`);
    if (!summaries.has(x.storyId)) summaries.set(x.storyId,{stages:new Set(),visits:new Set(),counts:[0,0,0,0]});
    const d=summaries.get(x.storyId);
    assert(!d.stages.has(x.stage),`${label} duplicate stage`);
    assert(!d.visits.has(x.visit),`${label} repeat visit`);
    d.stages.add(x.stage); d.visits.add(x.visit); d.counts[x.type]++;
    if (!schools.has(x.visit)) schools.set(x.visit,{types:[0,0,0,0],opening:0,ending:0,innerStory:0,play:quotas.map(a=>a.map(()=>0))});
    const s=schools.get(x.visit);
    s.types[x.type]++;
    if(x.opening) s.opening++;
    else if(x.ending) s.ending++;
    else if(x.type===0) s.innerStory++;
    if (x.play!==null) s.play[x.type-1][x.play]++;
  }
  assert.equal(summaries.size,120);
  for (const [id,d] of summaries) {
    assert.equal(d.stages.size,40,`${id} stage count`);
    assert.deepEqual(d.counts,[10,10,10,10],`${id} story type quotas`);
  }
  assert.equal(schools.size,40);
  const endpoints={opening:0,ending:0,innerStory:0,perAcademy:{opening:3,ending:3,innerStory:24}};
  const plays=quotas.map(q=>q.map(()=>0));
  const types=[0,0,0,0];
  for (const [id,s] of schools) {
    assert.deepEqual(s.types,[30,30,30,30],`${id} academy type quotas`);
    assert.deepEqual(s.play,quotas,`${id} academy play quotas`);
    for(const [key,n] of Object.entries(endpoints.perAcademy)) {
      assert.equal(s[key],n,`${id} academy ${key} count`);
      endpoints[key]+=s[key];
    }
    s.types.forEach((n,k)=>{types[k]+=n;});
    s.play.forEach((row,t)=>row.forEach((n,k)=>{plays[t][k]+=n;}));
  }
  return {stories:summaries.size,academies:schools.size,stages:doc.rows.length,types,endpoints,plays:{participation:plays[0],challenge:plays[1]}};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const report = await validate(JSON.parse(readFileSync(process.argv[2],'utf8')));
  console.log(JSON.stringify(report,null,2));
}
