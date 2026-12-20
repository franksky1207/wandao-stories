// C-only diagnostic on previously observed transitions. Does not recalibrate the curve.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {makeFinalCStage as finalStage} from './battle-c-final-stages.mjs';
import {makeFinalCStage,makeFinalCEncounter,adjustmentAt,BASIS} from './battle-c-final-stage-baseline.mjs';
import {makeDenseStage,makeDenseEncounter} from './battle-dense-curves.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const get=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const archive=JSON.parse(gunzipSync(Buffer.from(get('battle-dense-lifecycle-results.json').raw.lives,'base64')));
const catalog=get('battle-integrated-candidates.json');
const own=Object.fromEntries(archive.ownershipTracks.map(x=>[x.id,x]));
const seeds=[38210933,3183397412],targets=[120,166,182,184,195],evidence=[];
const snap=x=>({outcome:x.outcome,time:x.time,healthRatio:x.healthRatio,kills:x.killedMobs,remaining:x.remaining,peak:x.peak,bossDeath:x.bossDeath,at90:x.at90,at120:x.at120,phases:x.phases.map(p=>({time:p.durationSeconds,damage:p.damage,taken:p.taken,heal:p.heal,empty:p.emptySeconds,multi:p.multiEnemySeconds}))});
let sims=0;
for(const life of archive.matched.filter(x=>x.curve==='C'))for(const right of targets){
 const left=right-1, win=life.attempts.find(x=>x.stage===left&&x.outcome==='win');if(!win)continue;
 const player=own[life.id].builds[win.build].player;
 const next=life.firstWins[right-1],row={life:life.id,left,right,oldWeek:win.week,oldGap:next==null?null:next-life.firstWins[left-1],oldBuild:win.build,countSkills:Object.keys(player.ranks).length,countItems:player.items.length,pairs:[]};
 for(const seed of seeds){
  const stages=[];
  for(const stage of [left,right]){
   const settings={player,seed,step:.125,catalog};
   const b=simulateBattle({...settings,encounter:makeDenseEncounter(stage,seed,'C')});sims++;
   let f=b;
   if(adjustmentAt(stage).some(x=>x!==1)){f=simulateBattle({...settings,encounter:makeFinalCEncounter(stage,seed)});sims++;}
   assert.equal(b.planned,f.planned);
   stages.push({stage,before:snap(b),after:snap(f)});
  }
  row.pairs.push({seed,stages});
 }
 evidence.push(row);
}
writeFileSync(process.argv[2]??'battle-c-final-extra-seams.json',JSON.stringify({basis:BASIS,sims,seeds,evidence,scope:'Retrospective discovery in archived C weekly paths followed by new paired combat seeds; unchanged left-stage actual owned build across the edge. Does not change frozen settings or create a new progression trial.'})+'\n');
const csv=['stage,enemyCount,subgroup,boss,bossAppearance,bossAt,lastSpawnBefore,deadline,oldMobHP,newMobHP,oldMobAttack,newMobAttack,oldBossHP,newBossHP,oldBossAttack,newBossAttack,enemyPool,oldWeights,newWeights'];
for(let stage=1;stage<=200;stage++){const a=makeDenseStage(stage,'C'),b=finalStage(stage);csv.push([stage,b.count,b.group,b.archetype,b.appearances,b.bossAt,b.lastSpawnBefore,b.deadline,a.mobHp,b.mobHp,a.mobAttack,b.mobAttack,a.bossHp,b.bossHp,a.bossAttack,b.bossAttack,b.pool.join('|'),a.weights.join('|'),b.weights.join('|')].join(','));}
writeFileSync('battle-c-final-stage-index.csv',csv.join('\n')+'\n');console.log({sims,cohorts:evidence.length});
