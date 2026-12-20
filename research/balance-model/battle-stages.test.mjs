// Static and saved-evidence cross-checks; does not rerun the complete R8 sample.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {makeStage,makeEncounter,mobs,bosses,curves,makeProfile,seeds} from './battle-stages.mjs';

test('candidate plans open 40 distinct mobs and repeat 40 bosses five times without replacing the same mob pool',()=>{
  assert.equal(new Set(mobs.map(x=>x.id)).size,40);
  assert.equal(new Set(bosses.map(x=>x.id)).size,40);
  for(const curve of Object.keys(curves)){
    const waves=Array.from({length:200},(_,i)=>makeStage(i+1,curve));
    assert.equal(new Set(waves.flatMap(w=>w.pool)).size,40);
    for(const {id} of bosses){
      const seen=waves.filter(w=>w.archetype===id);
      assert.equal(seen.length,5);
      assert.deepEqual(seen.map(w=>w.appearances),[1,2,3,4,5]);
      for(let i=1;i<=4;i++){
        assert.ok(seen[i].bossHp>seen[i-1].bossHp);
        assert.ok(seen[i].bossAttack>seen[i-1].bossAttack);
        assert.notDeepEqual(seen[i].pool.toSorted(),seen[i-1].pool.toSorted());
      }
    }
  }
});
test('fixed seed replays exactly; seed changes composition and scheduling but no official enemy outside the legal pool or timing',()=>{
  for(let stage=1;stage<=200;stage++) {
    const d=makeStage(stage), a=makeEncounter(d,seeds[0]), b=makeEncounter(d,seeds[1]);
    assert.deepEqual(a,makeEncounter(stage,seeds[0]));
    assert.equal(a.mobs.length,d.count);assert.equal(b.mobs.length,d.count);
    assert.equal(a.boss.hp,b.boss.hp);assert.equal(a.boss.attack,b.boss.attack);
    assert.equal(a.boss.at,90);assert.equal(a.boss.archetype,d.archetype);
    assert.notDeepEqual(a.mobs,b.mobs);
    for(const x of [...a.mobs,...b.mobs]){
      assert.ok(mobs.some(m=>m.id===x.archetype&&m.unlock<=stage)&&d.pool.includes(x.archetype));
      assert.ok(x.at>=0&&x.at<120);
    }
  }
});
test('fully developed and mature battle profiles differ; no cap discards eligible skill slots',()=>{
  const full=makeProfile(200,'complete'), mature=makeProfile(200,'hybrid');
  assert.equal(Object.values(full.ranks).filter(r=>r===4).length,64);
  assert.equal(full.items.length,40);
  assert.equal(mature.g,4);
  assert.ok(mature.quality<1.25&&full.quality<1.25);
  assert.equal(Object.keys(mature.ranks).length,51);
  assert.ok(mature.items.length>20&&mature.items.length<40);
});
const file=new URL('./battle-stages-results.json',import.meta.url);
test('final saved trials cover each stage and each of 62 eligible I-tier damage sources, sum and hash agree independently',
 {skip:!existsSync(file)},()=>{
  const data=JSON.parse(readFileSync(file));
  for(const [key,name] of [['catalog','battle-integrated-candidates.json'],['engine','battle-integrated-model.mjs']]){
    assert.equal(createHash('sha256').update(readFileSync(new URL(name,import.meta.url))).digest('hex'),data.inputs[key]);
  }
  const detailed=JSON.parse(gunzipSync(Buffer.from(data.packed,'base64')));
  const found=data.summary.filter(x=>/^stage-\d+$/.test(x.id)).map(x=>x.stage);
  assert.deepEqual(found,Array.from({length:200},(_,i)=>i+1));
  const C=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url)));
  const eligible=C.skills.filter(s=>s.numeric.tiers[0].segments.some(h=>h.coefficientPct>0)).map(s=>s.id);
  assert.equal(eligible.length,62);
  assert.deepEqual(data.summary.filter(s=>s.solo).map(s=>s.solo).sort(),eligible.sort());
  assert.equal(Object.keys(detailed).length,data.cases);
  const columns=Object.fromEntries(data.fields.map((k,i)=>[k,i]));
  assert.equal(data.trials,Object.values(detailed).reduce((s,a)=>s+a.length,0));
  for(const r of data.summary){
    const raw=detailed[r.id];assert.ok(raw);assert.equal(raw.length,r.n);
    const outcome={win:0,death:0,timeout:0};
    for(const a of raw){
      const result=a[columns.outcome];outcome[result]++;
      assert.ok(a[columns.time]<=180);
      if(result==='win')assert.ok(a[columns.time]>=120&&a[columns.remaining]===0&&a[columns.hp]>0&&a[columns.bossDeath]>=90);
    }
    assert.deepEqual(r.outcomes,outcome);
    assert.equal(r.win,Number((outcome.win/r.n).toFixed(6)));
  }
});
