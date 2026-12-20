// Cross-check stored research outputs independently of the simulation drivers.
// Run after regenerating and comparing the datasets listed in README.md.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const read=p=>readFileSync(new URL(p,import.meta.url));
const js=p=>JSON.parse(read(p));
const sha=p=>createHash('sha256').update(read(p)).digest('hex');
const unzip=b=>JSON.parse(gunzipSync(Buffer.from(b,'base64')));
const expected='981ae82f43e8009b2af19a8cbc5e98c512d4145c';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const p=js('./battle-integrated-candidates.json');
const stage=js('./battle-stages-results.json');
const probes=js('./battle-integrated-candidate-probes.json');
const aff=js('./affix-combat-probes.json');
const life=js('./lifecycle-final-results.json');
const sensitivity=js('./battle-integrated-step-results.json');
const threshold=js('./battle-integrated-candidate-edge.json');
assert.equal(threshold.cases.length??Object.keys(threshold.cases).length,7);
for(const [k,v] of Object.entries(sensitivity.hashes))assert.equal(sha('./'+k),v);
for(const [k,v] of Object.entries(life.provenance.inputs))assert.equal(sha('./'+k),v);
assert.equal(stage.inputs.engine,sha('./battle-integrated-model.mjs'));
assert.equal(stage.inputs.catalog,sha('./battle-integrated-candidates.json'));
assert.ok([p,stage,probes,aff,life].every(d=>d.basis===expected));
assert.equal(p.skills.length,64);assert.equal(new Set(p.skills.map(x=>x.id)).size,64);
assert.equal(p.items.length,40);assert.equal(p.items.filter(x=>x.passive&&x.passive!=="—").length,16);
assert.equal(p.skills.flatMap(x=>x.numeric.tiers).length,256);
assert.equal(probes.skills.length,64);assert.equal(probes.items.length,40);
assert.deepEqual(probes.skills.map(x=>x.id).toSorted(),p.skills.map(x=>x.id).toSorted());
assert.deepEqual(probes.items.map(x=>x.id).toSorted(),p.items.map(x=>x.id).toSorted());
assert.equal(probes.skills.flatMap(x=>x.rows).length,256);
for(const [k,v] of Object.entries(aff.dependencies))assert.equal(sha('./'+k),v);
assert.equal(aff.paired.length,aff.scenarios.length*19);
assert.equal(aff.runs,aff.paired.reduce((x,y)=>x+2*y.n,0));
for(const r of aff.paired){
 const a=r.raw;assert.equal(a.length,r.n);assert.deepEqual(r.wins,[0,1].map(i=>a.filter(z=>z[i][0]==='win').length));
 assert.ok(a.every(row=>row.every(r=>r[0]!=='win'||(r[1]>=120&&r[1]<=180&&r[2]>0))));
}
assert.equal(stage.mobs.length,40);assert.equal(stage.bosses.length,40);
const raw=unzip(stage.packed);
const bossId=stage.bosses.map(x=>x.id);
for(const list of Object.values(stage.configs)){
 assert.deepEqual(list.map(x=>x.stage),seq(200,i=>i+1));
 for(const id of bossId){
  const cc=list.filter(x=>x.archetype===id);
  assert.equal(cc.length,5);assert.ok(cc.slice(1).every((x,i)=>x.bossHp>cc[i].bossHp&&x.bossAttack>cc[i].bossAttack));
 }
}
assert.equal(Object.keys(raw).length,stage.summary.length);
assert.equal(stage.trials,stage.summary.reduce((x,y)=>x+y.n,0));
assert.equal(new Set(stage.summary.filter(x=>x.curve===stage.selected&&x.id.startsWith('stage-')).map(x=>x.stage)).size,200);
assert.equal(stage.summary.filter(x=>x.stage===1&&x.solo).length,62);
for(const r of stage.summary){
 const a=raw[r.id]; assert.equal(r.n,a.length);
 for(const t of ['win','death','timeout'])assert.equal(a.filter(x=>x[0]===t).length,r.outcomes[t]);
 const col=key=>stage.fields.indexOf(key);
 for(const x of a){
  assert.ok(x[col('time')]<=180&&x[col('time')]>=0);
  if(x[0]==='win')assert.ok(x[col('time')]>=120&&x[col('hp')]>0&&x[col('remaining')]===0&&x[col('bossDeath')]>=90);
  if(x[0]==='death')assert.equal(x[col('hp')],0);
  if(x[0]==='timeout')assert.equal(x[col('time')],180);
 }
}
const lives=unzip(life.raw.lives);assert.equal(lives.length,life.exercises);
assert.equal(life.battleAttempts,lives.reduce((a,x)=>a+x.final.fought,0));
assert.equal(life.weeks,lives.reduce((a,x)=>a+x.final.week,0));
assert.equal(life.summary.length,9*life.habits.length);
assert.equal(new Set(lives.map(x=>x.policy)).size,9);
for(const l of lives){
 const f=l.final;
 assert.equal(f.week,life.horizon);assert.equal(l.contestPlacements.length,f.week);
 assert.equal(f.storyWeeks+f.studyWeeks,f.week);
 assert.equal(f.story,Object.values(f.right).reduce((r,n)=>r+n,0));
 assert.ok(f.story<=4800&&f.artifactActive<=f.artifactOwned&&f.artifactOwned<=40);
 assert.ok(f.look<=120&&f.home<=40&&f.battle<=200);
 assert.equal(f.battle,l.firstClears.length);
 assert.ok(l.firstClears.every((w,i)=>w<=f.week&&(i===0||w>=l.firstClears[i-1])));
 assert.ok(f.onlineHours<=f.creditedHours+1e-6&&f.creditedHours<=f.realHours+1e-6);
 const cash=l.contestPlacements.split('').reduce((a,q)=>a+Math.max(0,+q-1)*3200,0);
 assert.ok(Math.abs(f.cash-(f.inventory.cashProduced+cash-f.inventory.cashSpent))<1e-4);
 for(const [m,n] of Object.entries(f.material))assert.ok(Math.abs(n-(f.inventory.prod[m]+f.ledger.materials[m]+f.inventory.refund[m]-f.inventory.spent[m]))<1e-4);
 assert.ok([4,13,52,156,260,520,1040,2600].every(w=>l.snapshots.some(x=>x.week===w)));
}
console.log(JSON.stringify({skills:p.skills.length,tiers:probes.skills.flatMap(x=>x.rows).length,items:p.items.length,
  stages:stage.configs[stage.selected].length,stageTrials:stage.trials,affixTrials:aff.runs,candidateTrials:probes.total,lives:life.exercises,
  lifeWeeks:life.weeks,lifetimeBattles:life.battleAttempts}));
