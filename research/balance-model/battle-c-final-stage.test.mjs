import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {makeDenseEncounter,makeDenseStage} from './battle-dense-curves.mjs';
import {makeFinalCEncounter,makeFinalCStage} from './battle-c-final-stages.mjs';
import {makeFinalCStage as preOverlay} from "./battle-c-final-stage-baseline.mjs";
const read=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
test('C only: keep all enemy/phase counts, spawn times and boss membership; exact unchanged endpoints',()=>{
 for(const s of [1,200]){
  assert.deepEqual(makeDenseStage(s,'C'),makeFinalCStage(s));
  for(const seed of [17,6279773])assert.deepEqual(makeDenseEncounter(s,seed,'C'),makeFinalCEncounter(s,seed));
 }
 const rounds={};
 for(let s=1;s<=200;s++){
  const x=makeDenseStage(s,'C'),y=makeFinalCStage(s);
  for(const k of ['count','group','pool','archetype','appearances','bossAt','lastSpawnBefore','deadline'])assert.deepEqual(x[k],y[k]);
  (rounds[y.archetype]??=[]).push(y);
  const a=makeDenseEncounter(s,3125411,'C'),b=makeFinalCEncounter(s,3125411);
  assert.equal(a.mobs.length,b.mobs.length);
  assert.equal(a.boss.at,b.boss.at);
  for(let i=0;i<a.mobs.length;i++){
   assert.equal(a.mobs[i].at,b.mobs[i].at);assert.equal(a.mobs[i].angle,b.mobs[i].angle);
   assert.ok(b.mobs[i].at<120&&y.pool.includes(b.mobs[i].archetype));
  }
 }
 assert.equal(Object.keys(rounds).length,40);
 for(const a of Object.values(rounds)){assert.equal(a.length,5);for(let i=1;i<a.length;i++)assert.ok(a[i].bossHp>a[i-1].bossHp&&a[i].bossAttack>a[i-1].bossAttack);}
 assert.equal(makeFinalCStage(200).count,1752);
});
test('C only: 199 adjacent build-paired observations and complete C early evidence',()=>{
 const a=read('./battle-c-final-adjacent-results.json'),b=read('./battle-c-final-stage-results.json');
 const sides=JSON.parse(gunzipSync(Buffer.from(a.packed,'base64'))),data=JSON.parse(gunzipSync(Buffer.from(b.packed,'base64')));
 assert.equal(b.summary.filter(r=>r.type==='frontier').length,199);
 assert.equal(a.edges.length,200);
 for(const [i,e] of a.edges.slice(0,199).entries()){
   assert.equal(e.left,i+1);assert.equal(e.right,i+2);
   assert.ok(a.designs[e.build]);
   for(const [j,[l,r]] of e.pairs.entries()){
    assert.equal(l,[e.left,e.build,a.seeds[j]].join('/'));
    assert.equal(r,[e.right,e.build,a.seeds[j]].join('/'));
    assert.ok(sides[l]&&sides[r]);
   }
 }
 assert.equal(a.edges.at(-1).build,'ordinary-IV-fixed');
 assert.equal(b.actual,Object.values(data).flat().reduce((s,x)=>s+(x.reused?1:2),0));
 for(const x of Object.values(data).flat()){
   if(x.reused)assert.deepEqual(x.before,x.after);
   for(const r of [x.before,x.after])if(r[0]==='win')assert.ok(r[1]>=120&&r[1]<=180&&r[2]>0);
 }
 const first=b.summary.filter(x=>x.type==='naked');
 assert.equal(first.length,63);assert.ok(first.every(x=>x.skill?x.before.win===8:x.before.win===0));
});
test('final CSV equals all 200 final configurations; adopted HP overlay is the only delta from earlier evidence',()=>{
 const header='stage,enemyCount,subgroup,boss,bossAppearance,bossAt,lastSpawnBefore,deadline,oldMobHP,newMobHP,oldMobAttack,newMobAttack,oldBossHP,newBossHP,oldBossAttack,newBossAttack,enemyPool,oldWeights,newWeights';
 const [head,...rows]=readFileSync(new URL('./battle-c-final-stage-index.csv',import.meta.url),'utf8').trimEnd().split('\n');
 assert.equal(head,header);
 assert.equal(rows.length,200);
 const changed=[];
 for(let stage=1;stage<=200;stage++){
  const a=makeDenseStage(stage,'C'),b=makeFinalCStage(stage),p=preOverlay(stage);
  assert.equal(rows[stage-1],[stage,b.count,b.group,b.archetype,b.appearances,b.bossAt,b.lastSpawnBefore,b.deadline,a.mobHp,b.mobHp,a.mobAttack,b.mobAttack,a.bossHp,b.bossHp,a.bossAttack,b.bossAttack,b.pool.join('|'),a.weights.join('|'),b.weights.join('|')].join(','));
  if(b.mobHp!==p.mobHp){
   assert.equal(b.count,1572);
   const withoutHP=c=>Object.fromEntries(Object.entries(c).filter(([k])=>!['mobHp','id'].includes(k)));
   assert.deepEqual(withoutHP(b),withoutHP(p));
  }else{
   assert.deepEqual(b,p);
  }
  if([a.mobHp,a.mobAttack,a.bossHp,a.weights].some((x,i)=>JSON.stringify(x)!==JSON.stringify([b.mobHp,b.mobAttack,b.bossHp,b.weights][i])))changed.push(stage);
 }
 assert.equal(changed.length,49);
 const strong=read('./battle-c-final-l184-strong-holdout.json');
 assert.deepEqual(strong.holdout,[316874259,4012675831]);
 assert.equal(strong.total,96);
 for(const [s,hp,gain] of [[184,1767,9],[185,1882,6]]){
  assert.equal(makeFinalCStage(s).mobHp,hp);
  const set=strong.results.filter(r=>r.stage===s);
  assert.equal(set.length,16);
  assert.ok(set.every(r=>r.mobHpAfter===hp&&r.count===1572&&!(r.before.outcome==='win'&&r.after.outcome!=='win')));
  assert.equal(set.filter(r=>r.before.outcome!=='win'&&r.after.outcome==='win').length,gain);
 }
});
