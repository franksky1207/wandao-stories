import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {makeDenseStage,makeDenseEncounter,loadDenseSettings,calibrationSeeds,holdoutSeeds,mobs,bosses} from './battle-dense-curves.mjs';
const ids=Object.keys(loadDenseSettings());
test('all 600 enemy maps are fixed, independent of loadout and consistent with 40+40 enemy identity rules',()=>{
 assert.equal(mobs.length,40);assert.equal(bosses.length,40);
 for(const curve of ids){
  const sequence=Array.from({length:200},(_,i)=>makeDenseStage(i+1,curve));
  const groups=Object.groupBy(sequence,x=>x.archetype);
  assert.equal(Object.keys(groups).length,40);
  assert.equal(new Set(sequence.flatMap(x=>x.pool)).size,40);
  for(const set of Object.values(groups)){
   assert.equal(set.length,5);
   for(const [i,x] of set.entries()) {
    assert.equal(x.appearances,i+1);
    if(i)assert.ok(x.bossHp>set[i-1].bossHp&&x.bossAttack>set[i-1].bossAttack);
   }
  }
  for(const c of sequence){
   const s=holdoutSeeds[0],e=makeDenseEncounter(c,s);
   assert.equal(e.mobs.length,c.count);assert.equal(e.boss.at,90);
   assert.deepEqual(e,makeDenseEncounter(c.stage,s,curve));
   assert.ok(e.mobs.every(m=>m.at>=0&&m.at<120&&mobs.some(r=>r.id===m.archetype&&r.unlock<=c.stage)));
  }
 }
 assert.equal(makeDenseStage(200,'C').count,1752);
 assert.deepEqual(makeDenseEncounter(1,holdoutSeeds[0],'A'),makeDenseEncounter(1,holdoutSeeds[0],'C'));
});
test('calibration and validation seeds do not intersect',()=>{
 assert.equal(new Set([...calibrationSeeds,...holdoutSeeds]).size,512);
});
for(const n of ['battle-dense-stages.json','battle-dense-endpoint.json']){
 const file=new URL(n,import.meta.url);
 test('check counts, health and phase identities in '+n,{skip:!existsSync(file)},()=>{
  const f=JSON.parse(readFileSync(file)),pairs=JSON.parse(gunzipSync(Buffer.from(f.packed,'base64'))),k=Object.fromEntries(f.rawKeys.map((x,i)=>[x,i]));
  assert.equal(f.n,Object.values(pairs).reduce((s,a)=>s+a.length,0));
  for(const cell of f.summary){
   const entries=pairs[cell.id];
   assert.equal(cell.n,entries.length);
   assert.equal(cell.wins,entries.filter(x=>x.r[0]==='win').length);
   for(const {r} of entries){
    if(r[0]==='win')assert.ok(r[k.s]>=120&&r[k.s]<=180&&r[k.finalHp]>0&&r[k.remaining]===0);
    if(r[0]==='death')assert.equal(r[k.finalHp],0);
    for(const p of ['pre90','mixed90_120','cleanup120_180']){
     const v=x=>r[k[p+'.'+x]];
     assert.ok(Math.abs(v('durationSeconds')-v('emptySeconds')-v('multiEnemySeconds')-v('exactlyOneEnemySeconds'))<.00001,cell.id);
    }
   }
  }
  if(n.includes('-stages'))assert.equal(f.summary.filter(x=>/^[ABC]\/stage-/.test(x.id)).length,600);
 });
}
