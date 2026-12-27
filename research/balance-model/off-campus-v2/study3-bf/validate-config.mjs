import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
import {enemy,bossAtStage,catalog} from '../catalog.mjs';import {RADIUS} from '../geometry.mjs';
import {buildEncounter,loadConfig} from './runner.mjs';
const d=loadConfig(process.argv[2]);assert.equal(d.rows.length,200);let regular=0,boss=0,allBoss=new Set(),first={},n=0,nwaves=0,normalN=0,bossCompanions=0,peak=0,perStage=[];
for(let s=1;s<=200;s++){
 const row=d.rows[s-1],e=buildEncounter(d,s);assert.equal(row.stage,s);assert.equal(e.stage,s);assert.ok(e.timeout>0&&e.waves.length&&e.waves[0].at===0);let bosses=[];
 for(let [idx,w] of e.waves.entries()){
  assert.ok(w.at>=0&&w.at<e.timeout&&w.actors.length);assert.ok(idx===0||w.at>=e.waves[idx-1].at);assert.ok(w.early);
  if(w.trigger){assert.ok(['afterClear','afterWave','progress','time'].includes(w.trigger.kind));if(['afterClear','afterWave'].includes(w.trigger.kind)){assert.ok(Number.isInteger(w.trigger.waveIndex)&&w.trigger.waveIndex>=0&&w.trigger.waveIndex<idx);}}
  nwaves++;peak=Math.max(peak,w.actors.length);
  for(let a of w.actors){let v=enemy(a.enemyId),r=RADIUS[v.sizeClass];assert.ok(a.x>=r&&a.x<=1-r&&a.y>=r&&a.y<=.85&&a.hp>0&&a.attack>=0);if(v.kind==='boss')bosses.push(v.id);else{assert.ok(s>=v.first_stage,'earliest '+v.id+' stage '+s);first[v.id]??=s;if(s%5)normalN++;else bossCompanions++;}n++;}
  for(let i=0;i<w.actors.length;i++)for(let j=0;j<i;j++){let a=w.actors[i],b=w.actors[j];assert.ok(Math.hypot(a.x-b.x,a.y-b.y)+1e-8>=RADIUS[enemy(a.enemyId).sizeClass]+RADIUS[enemy(b.enemyId).sizeClass],'spawn overlaps '+s+' '+idx);}
 }
 if(s%5){regular++;assert.equal(bosses.length,0);}else{boss++;assert.deepEqual(bosses,[bossAtStage(s).id]);assert.ok(!allBoss.has(bosses[0]));allBoss.add(bosses[0]);}
 perStage.push({stage:s,count:e.waves.flatMap(w=>w.actors).length,waves:e.waves.length,timeout:e.timeout,boss:bosses[0]??null});
}
assert.equal(regular,160);assert.equal(boss,40);assert.equal(Object.keys(first).length,40);
let firstDiff=Object.entries(first).filter(([id,s])=>enemy(id).first_stage!==s);
assert.equal(firstDiff.length,0,'first stage exactly preserved');
console.log(JSON.stringify({scope:'candidate structure and formulas only, no simulation',regular,boss,first,normalN,bossCompanions,n,nwaves,peak,firstDiff,perStage},null,2));
