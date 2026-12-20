import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {craftDraw,rollQuality,gearValue,scaledSpeed,idleCredit,simulateLife,POLICIES,HABITS} from './lifecycle-final.mjs';
import {MATERIALS,OFFICIAL_CYCLE} from './contest-final.mjs';

const equal=(a,b,why)=>assert.ok(Math.abs(a-b)<1e-4,why??`${a} != ${b}`);
const sum=x=>x.reduce((s,n)=>s+n,0);
const mats=Object.values(MATERIALS).flat();
const src=readFileSync(new URL('../../研習數值系統研究.md',import.meta.url),'utf8');
const axes=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
const needs=Object.fromEntries(src.split('\n').filter(s=>/^\| \d\d[ABN] \|/.test(s)).map(l=>{
 const [id,school,name,a,b]=l.split('|').slice(1).map(x=>x.trim());return [id,[a,b].filter(x=>x!=='—').map(x=>axes.indexOf(x))];
}));
test('六個非法額外故事與週內跨模式不是養成前置',()=>{
 const number=[-1,0,1,119,120,479,480,1199,1200,4800];
 assert.deepEqual(number.map(scaledSpeed),[2,2,2,2,3,3,4,4,5,5]);
 assert.deepEqual([0,60,719,720,721,1440].map(x=>idleCredit(x)),[0,1,719/60,12,12,12]);
 assert.equal(idleCredit(1440,true),24);
});
test('製作 3 欄 4 階固定主詞綴，有放回不了副詞綴；數值獨立分佈及上下界',()=>{
 let z=1234;const r=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296;};
 const a=Array.from({length:4096},()=>rollQuality(r));assert.ok(a.every(x=>x>=.75&&x<=1.25));
 assert.ok(Math.abs(sum(a)/a.length-1)<.004);
 for(const [kind,main,base] of [['W','dmg',.10],['A','hp',200],['X','qty',.46]])for(let tier=1;tier<=4;tier++)for(let s=0;s<64;s++){
  const g=craftDraw({kind,tier,main,r});
  assert.equal(g.rolls.length,tier+1);assert.equal(new Set(g.rolls.slice(1).map(x=>x.id)).size,tier);assert.equal(g.rolls[0].id,main);
  equal(gearValue(g)[0][1],base*g.rolls[0].q*[1,1.5,2,2.5][tier-1]);
 }
});
test('整合政策：同種子一致，模擬者只打尚未通關關卡；所有已啟用能力餵給戰鬥',()=>{
 const n=makeProbe();
 const input={profile:POLICIES[8],habit:HABITS[1],seed:121212,weeksMax:200,engine:n.engine};
 const x=simulateLife(input), y=simulateLife({...input,engine:makeProbe().engine});
 assert.deepEqual(x,y);assert.ok(x.final.fought>0);assert.ok(n.calls.every((v,i)=>v===i+1));
 const elapsed=x.final.realHours, segments=x.snapshots;
 assert.equal(x.final.week,200);assert.ok(elapsed>0&&segments[0].week===4);
 assert.ok(x.final.art.length===x.final.artifactActive);
 assert.ok(x.first.firstGear&&x.first.firstBattleSkill&&x.first.firstWin);
 checkLedger(x);
});
function makeProbe(){
 const calls=[];
 const engine={evidence:'test dummy',makeEncounter:(stage)=>({stage}),simulateBattle({player,encounter}){
  assert.ok(Object.values(player.ranks).every(x=>x>=1&&x<=4));assert.ok(Object.keys(player.ranks).every(x=>!x.endsWith('N')));
  calls.push(encounter.stage);return {time:120,remaining:0,healthRatio:.8,outcome:'win'};
 }};
 return {calls,engine};
}
function checkLedger(life) {
 const f=life.final,l=f.ledger,m=f.inventory;assert.equal(life.contestPlacements.length,f.week);
 assert.equal(f.story,sum(Object.values(f.right)));assert.equal(f.week,f.studyWeeks+f.storyWeeks);
 assert.ok(f.story<=30*f.storyWeeks&&f.right&&Object.values(f.right).every(i=>i>=0&&i<=40));
 assert.ok(f.artifactActive<=f.artifactOwned&&f.artifactOwned<=40);
 assert.equal(f.battle,life.firstClears.length);
 assert.equal(f.fought,f.battle+sum(Object.values(f.failCauses)));
 assert.ok(life.firstClears.every((t,i)=>i===0||t>=life.firstClears[i-1]));
 assert.equal(l.trophies.length,13);
 for(const [id,req] of Object.entries(needs)){
  const rankExpected=Math.min(Math.floor(f.right[id]/10),[40,120,360,1080].filter(t=>req.every(j=>f.stats[j]>=t)).length);
  assert.equal(f.ranks[id],rankExpected);
 }
 for(const item of f.art)assert.ok(f.right[item]===40&&Object.keys(needs).filter(id=>id.slice(0,2)===item.slice(0,2)).every(id=>f.ranks[id]>=3));
 let cash=0;const award=Object.fromEntries(mats.map(q=>[q,0])), wins=Array(4).fill(0);
 for(let w=1;w<=f.week;w++){
  const place=Number(life.contestPlacements[w-1]),grade=Math.max(place-1,0);
  if(!grade)continue;
  cash+=grade*3200;wins[grade-1]++;
  for(const n of MATERIALS[OFFICIAL_CYCLE[(w-1)%13].material])award[n]+=grade*80;
 }
 equal(cash,l.cash);equal(cash+m.cashProduced-m.cashSpent,f.cash);
 for(const q of mats){equal(award[q],l.materials[q]);equal(m.prod[q]+award[q]+m.refund[q]-m.spent[q],m.materials[q],q);assert.ok(m.materials[q]>=-1e-6);}
 assert.deepEqual(wins,f.contests);
 assert.ok(f.gear.every(g=>!g||(g.rolls.length===g.tier+1&&g.rolls.every((q,j)=>q.main===(j===0)&&q.q>=.75&&q.q<=1.25)&&new Set(g.rolls.slice(1).map(z=>z.id)).size===g.tier)));
 assert.ok(life.snapshots.every((v,i,a)=>v.battle<=200&&v.story<=Math.min(4800,v.storyWeeks*30)&&v.artifactActive<=v.artifactOwned&&v.onlineHours<=v.creditedHours+1e-8&&v.creditedHours<=v.realHours+1e-8&&(i===0||v.week>a[i-1].week&&v.story>=a[i-1].story&&v.battle>=a[i-1].battle&&v.stats.every((n,j)=>n>=a[i-1].stats[j]))));
}
const artifact=new URL('./lifecycle-final-results.json',import.meta.url);
test('從已存證據獨立重算每種名次、產出、淨庫存、權限及階級', {skip:!existsSync(artifact)},()=>{
 const doc=JSON.parse(readFileSync(artifact,'utf8')), raw=JSON.parse(gunzipSync(Buffer.from(doc.raw.lives,'base64')));
 assert.equal(doc.exercises,raw.length);assert.equal(doc.weeks,sum(raw.map(l=>l.final.week)));
 assert.equal(doc.battleAttempts,sum(raw.map(l=>l.final.fought)));
 assert.equal(new Set(raw.map(l=>l.policy)).size,9);assert.equal(new Set(raw.map(l=>l.habit)).size,3);
 for(const life of raw)checkLedger(life);
});
test('用相同設定獨立重跑首季，直接核對統計截面與首次通關紀錄', {skip:!existsSync(artifact)}, async()=>{
 const doc=JSON.parse(readFileSync(artifact,'utf8'));
 const raw=JSON.parse(gunzipSync(Buffer.from(doc.raw.lives,'base64')));
 const saved=raw.find(l=>l.policy==='balanced'&&l.habit==='daily');
 const {simulateBattle}=await import('./battle-integrated-model.mjs');
 const {makeEncounter}=await import('./battle-stages.mjs');
 const catalog=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url),'utf8'));
 const engine={simulateBattle:args=>simulateBattle({...args,catalog}),makeEncounter,evidence:'current-integrated-battle-and-stages'};
 const life=simulateLife({profile:POLICIES.find(x=>x.id===saved.policy),habit:HABITS.find(x=>x.id===saved.habit),seed:saved.seed,weeksMax:13,curve:doc.curve,engine});
 assert.deepEqual(life.snapshots,saved.snapshots.filter(s=>s.week<=13));
 assert.deepEqual(life.firstClears,saved.firstClears.filter(w=>w<=13));
 assert.equal(life.contestPlacements,saved.contestPlacements.slice(0,13));
});
