// Independent validation: no state mutation; reconstruct original fixed roster schedule and all formal encounters.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {candidate} from '../B/generate.mjs';
import {enemy,bossAtStage} from '../../catalog.mjs';
import {buildEncounter} from '../../study3-bf/runner.mjs';
import {packRosterRows,expandRosterRows} from '../../../../../src/battle/engine/roster-codec.mjs';
import {formalStageConfig,formalEnemyStats,buildFormalEncounter,formalParams,stageCoverage,stageSourceFiles} from '../../../../../src/battle/engine/formal-stages.mjs';
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const stable=v=>JSON.stringify(v);
const old=read('../../formal-200-C-20261227.json');
const orig=read('../../study3-bf/candidate-roster.json');
const formal=read('../../formal-200.json'),packedBytes=fs.readFileSync(new URL('../formal-roster.packed.json',import.meta.url)),packed=JSON.parse(packedBytes);
const rows=expandRosterRows(packed),gen=candidate('BplusMicro'),first=new Map(),bosses=new Set(),overlaps=[],samples=[],roundingTies=new Map();
const rads=formal.geometry.radiusByClass;
assert.deepEqual(rows,gen.rows,'exact regenerable roster');
assert.deepEqual(packRosterRows(rows),packed,'exact roundtrip packed roster');
assert.equal(sha(packedBytes),formal.stageRoster.sha256);
assert.equal(createHash('sha1').update(Buffer.from('blob '+packedBytes.length+'\0')).update(packedBytes).digest('hex'),formal.stageRoster.gitBlob);
assert.deepEqual(formalStageConfig,formal);
assert.deepEqual(formal.formula,gen.formula);
const {step,status,...params}=gen.params;assert.deepEqual(params,formal.parameters);assert.deepEqual(formalParams,{...params,step:.0125});
assert.deepEqual(formal.parameters,old.parameters);
assert.deepEqual(formal.geometry,old.geometry);
assert.deepEqual(formal.enemyAbilities,old.enemyAbilities);
assert.deepEqual(formal.abilityNumerics,old.abilityNumerics);
for(const [n,path] of [['old archive','research/balance-model/off-campus-v2/formal-200.json'],['numerics','research/balance-model/battle-integrated-candidates.json'],['enemy abilities','research/enemy-ability/battle-enemy-ability-candidates.json'],['ability research','學院能力規模研究.md'],['study numeric','研習數值系統研究.md']]){
  const b=execFileSync('git',['show','c2076884f6e2a4fd4c8fae4d48b00c6236dfac2e:'+path],{cwd:root,maxBuffer:1e8});
  const got=fs.readFileSync(n==='old archive'?new URL('../../formal-200-C-20261227.json',import.meta.url):new URL('../../../../../'+path,import.meta.url));
  assert.equal(sha(got),sha(b),n);
}
for(const k of ['regular','boss'])for(const stat of ['hp','attack'])assert.ok(formal.formula[k][stat].every((v,i,a)=>v>0&&(i===0||v>=a[i-1])),k+stat+' monotone');
function piece(s,knots,ys){const j=knots.findIndex(x=>x>=s);if(j===0)return ys[0];if(knots[j]===s)return ys[j];const t=(s-knots[j-1])/(knots[j]-knots[j-1]);return Math.exp(Math.log(ys[j-1])*(1-t)+Math.log(ys[j])*t)}
let total=0,waveCount=0,regularInRegularStages=0,regularInBossStages=0,oldCount=0;let gapMax=0;
for(let i=0;i<rows.length;i++){
  const r=rows[i],s=i+1,isBoss=s%5===0;
  const n=Math.round(220+1280*((s-1)/199)**1.07);
  const original=orig[i].waves.flatMap(x=>x.actors),pool=original.filter(x=>enemy(x.enemyId).kind==='enemy').map(x=>x.enemyId);
  const rate=4.3+8*(s-1)/199,per=Math.round(rate*2.5);
  const ordinaryCount=n-Number(isBoss),macroCount=Math.ceil(ordinaryCount/per),bossMacro=Math.floor(macroCount*.55);
  assert.equal(r.stage,s);
  let c=0,jBoss=0,cAt=0;const recovered=[];const encounter=buildFormalEncounter(s);assert.deepEqual(encounter,buildEncounter(gen,s),'research vs formal exact encounter '+s);
  const macros=new Map();
  for(let wi=0;wi<r.waves.length;wi++){
    const w=r.waves[wi],v=encounter.waves[wi];
    assert.equal(w.early,false);assert.equal(w.trigger,undefined);assert.ok(w.at>=cAt);
    gapMax=Math.max(gapMax,w.at-cAt);cAt=w.at;
    const m=Math.floor(w.at/2.5);const t=w.at-m*2.5;
    assert.ok(t===0||t===1.25);if(!macros.has(m))macros.set(m,new Map());macros.get(m).set(t,w);
    assert.equal(v.at,w.at);assert.equal(v.actors.length,w.actors.length);assert.equal(v.early,false);
    const loc=new Set();
    for(let ai=0;ai<w.actors.length;ai++){
      const a=w.actors[ai],e=enemy(a.enemyId),reg=e.kind==='enemy',radius=rads[e.sizeClass],xy=[a.x,a.y];
      c++; if(!first.has(e.id))first.set(e.id,s);assert.equal(first.get(e.id),e.first_stage);
      assert.ok(a.x>=radius&&a.x<=1-radius&&a.y>=radius&&a.y<=formal.parameters.playerY-radius);
      assert.ok(!loc.has(xy.join(',')));loc.add(xy.join(','));
      const ov=formal.stageOverrides?.[s]??{},eo=ov.enemies?.[e.id]??{},f=formal.formula,k=reg?'regular':'boss',cf=reg?f.classFactors[e.sizeClass]:{hp:1,attack:1};
      const stats={hp:Math.max(1,Math.round(piece(s,f.anchors,f[k].hp)*cf.hp*(ov.hp??1)*(eo.hp??1))),attack:Math.round(piece(s,f.anchors,f[k].attack)*cf.attack*(ov.attack??1)*(eo.attack??1)*1e4)/1e4};
      const real=formalEnemyStats(s,e.id);if(stable(real)!==stable(stats)){const rhp=piece(s,f.anchors,f[k].hp)*cf.hp*(ov.hp??1)*(eo.hp??1);const rat=piece(s,f.anchors,f[k].attack)*cf.attack*(ov.attack??1)*(eo.attack??1)*1e4;assert.ok((real.hp===stats.hp||(Math.abs(real.hp-stats.hp)===1&&Math.abs(rhp-Math.floor(rhp)-.5)<1e-8))&&(real.attack===stats.attack||(Math.abs(real.attack-stats.attack-1e-4)<1e-9&&Math.abs(rat-Math.floor(rat)-.5)<1e-8)),'non-tie formula discrepancy '+s+' '+e.id);roundingTies.set(s+'-'+e.id,{stage:s,id:e.id,real,mathematicalRound:stats,rawHp:rhp,rawATKTimes1e4:rat});}
      assert.deepEqual(v.actors[ai],{id:'s'+s+'-'+c,enemyId:a.enemyId,x:a.x,y:a.y,...real});
      if(reg){if(isBoss)regularInBossStages++;else regularInRegularStages++;}else {assert.equal(e.id,bossAtStage(s).id);assert.ok(!bosses.has(e.id));bosses.add(e.id);jBoss++;assert.equal(m,bossMacro);assert.equal(t,0)}
      for(let bi=ai+1;bi<w.actors.length;bi++){
        const b=w.actors[bi],distance=Math.hypot(a.x-b.x,a.y-b.y),minimum=radius+rads[enemy(b.enemyId).sizeClass];
        if(distance<minimum-1e-10)overlaps.push({stage:s,wave:wi,at:w.at,actors:[e.id,b.enemyId],distance,minimum,overlap:minimum-distance});
      }
    }
  }
  // Reconstruct macro actor order by interleaving odd/even groups before comparing against exact historical allowed pool cycle.
  for(let j=0;j<macroCount;j++){
    const m=macros.get(j),a=m?.get(0)?.actors.filter(x=>enemy(x.enemyId).kind==='enemy')??[],b=m?.get(1.25)?.actors.filter(x=>enemy(x.enemyId).kind==='enemy')??[];
    const expected=Math.min(per,ordinaryCount-recovered.length);
    if(j%4===0||j===macroCount-1){assert.equal(b.length,0);assert.equal(a.length,expected);recovered.push(...a)}
    else {assert.equal(a.length,Math.ceil(expected/2));assert.equal(b.length,Math.floor(expected/2));for(let k=0;k<expected;k++)recovered.push((k%2?b:a)[Math.floor(k/2)])}
  }
  assert.equal(recovered.length,ordinaryCount);assert.ok(recovered.every((a,i)=>a.enemyId===pool[i%pool.length]));
  assert.equal(c,n);assert.equal(r.count,n);assert.equal(jBoss,Number(isBoss));
  assert.equal(r.timeout,Math.max(180,Math.ceil(r.waves.at(-1).at+150)));
  assert.equal(encounter.timeout,r.timeout);assert.equal(encounter.waves.length,r.waves.length);
  if([1,5,25,50,75,100,125,150,175,198,200].includes(s)){
    samples.push({stage:s,old:original.length,count:c,waves:r.waves.length,lastSpawn:r.waves.at(-1).at,timeout:r.timeout,expectedBoss:isBoss?bossAtStage(s).id:null,bossTime:isBoss?bossMacro*2.5:null});
  }
  total+=c;waveCount+=r.waves.length;oldCount+=original.length;
}
assert.equal(total,167691);assert.equal(oldCount,9772);assert.equal(first.size,80);assert.equal(bosses.size,40);
assert.deepEqual(formal.statistics,{stages:200,regular:160,boss:40,plannedEnemies:total,waves:waveCount,regularInRegularStages,regularInBossStages,bossCount:40});
assert.equal(stageCoverage.plannedEnemies,total);assert.equal(stageCoverage.waves,waveCount);
const report={result:'pass',scope:'all 200 stages independent count/time/formula/spawn/first-appearance/pool/micro-wave/conversion and protected prior source byte checks; NOT a full battle simulation or rendering test',formalVersion:formal.version,packedSha:sha(packedBytes),sourceHashes:stageSourceFiles,total,oldCount,waveCount,firstAppearances:Object.fromEntries(first),bosses:bosses.size,gapMax,overlaps,roundingTies:[...roundingTies.values()],samples,engineCoverage:stageCoverage};
fs.writeFileSync(new URL('./structure-result.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total,waveCount,oldCount,first:first.size,bosses:bosses.size,gapMax,overlaps:overlaps.length,roundingTies:[...roundingTies.values()],samples}));
