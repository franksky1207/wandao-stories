// B independent candidate, no mutation of the formal configuration.
// Existing static roster remains historical source; all actors and coordinates explicit.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {enemy,bossAtStage} from '../../catalog.mjs';
import {defaultParams} from '../../catalog.mjs';
const J=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const original=J('../../study3-bf/candidate-roster.json');
const params={...defaultParams,scale:.07,movementBase:.12,speedMultiplier:{small:1.15,medium:1,large:.8,boss:.7},stopGap:.005,basicGap:.012,basicInterval:{small:2.6,medium:2.8,large:3.2,boss:2.8},basicCoefficient:1,dr:[1,.5,.25,0],recovery:5,decoyHpRatio:1,playerX:.5,playerY:.85,enemySkillCooldownMultiplier:1.25,enemySkillDamageMultiplier:.85,bossSlowFactor:.4,repulsionCellSize:.12,repulsionPasses:2,repulsionBudget:.06,enemyHealMultiplier:.75,playerHardResistance:.25};
const radius={small:.021,medium:.03,large:.04,boss:.06};
const f={anchors:[1,35,50,100,125,150,175,190,200],
regular:{hp:[65,120,180,450,620,850,1250,1650,2200],attack:[1.5,2.5,3.5,6,8,10,12,15,19]},
boss:{hp:[1000,4768.924653,10640,49400*.95,97696.335653*.85,170300*.8,350499.643366*.8,548115.453883*.8,750000*.8],
attack:[8,17.145641,24.72*.9,48.15*.75,65.605*.65,86.92*.55,121.995902*.5,151.544657*.5,178.26087*.5]},
classFactors:{small:{hp:.8,attack:.85},medium:{hp:1,attack:1},large:{hp:1.45,attack:1.2}}};
const counts={A:[200,800,1],B:[200,1200,1],C:[300,2000,1],Bplus:[220,1500,1.07],BplusMicro:[220,1500,1.07]};
export function candidate(name='Bplus'){
 const [first,last,power]=counts[name]??[];
 if(!first)throw Error('candidate A/B/C/Bplus');
 let rows=[],seen=new Map();
 for(let stage=1;stage<=200;stage++){
  const t=(stage-1)/199,total=Math.round(first+(last-first)*t**power);
  const rate=4.3+8*t,per=Math.round(rate*2.5);
  const prevRoster=original[stage-1].waves.flatMap(w=>w.actors).filter(x=>enemy(x.enemyId).kind==='enemy');
  const source=prevRoster.map(x=>x.enemyId);
  if(source.length>total)throw Error('source roster cannot cover all first appearances');
  let remain=total-(stage%5===0?1:0), n=0, wi=0, waves=[];
  while(remain){let k=Math.min(remain,per),actors=[];
   for(let j=0;j<k;j++){const id=source[n++%source.length],en=enemy(id),r=radius[en.sizeClass],column=j%8,line=Math.floor(j/8),x=.12+(.76/7)*column,y=Math.max(r,.39-.11*line);
    if(en.first_stage>stage)throw Error('illegal enemy before first appearance');
    if(!seen.has(id))seen.set(id,stage);
    actors.push({enemyId:id,x:Math.min(1-r,Math.max(r,x)),y});
   }
   waves.push({at:wi*2.5,early:false,actors});remain-=k;wi++;
  }
  if(stage%5===0){const id=bossAtStage(stage).id;waves[Math.floor(waves.length*.55)].actors.push({enemyId:id,x:.5,y:.07});seen.set(id,stage);}
  if(name==='BplusMicro')waves=waves.flatMap((w,i)=>{if(i%4===0||i===waves.length-1||w.actors.length<2)return [w];const groups=[[],[]];let j=0;for(const a of w.actors){if(a.enemyId.includes('boss'))groups[0].push(a);else groups[(j++)%2].push(a);}return groups.filter(x=>x.length).map((actors,k)=>({at:w.at+k*1.25,early:false,actors}));});
  for(let w of waves){if(new Set(w.actors.map(x=>x.x+'|'+x.y)).size!==w.actors.length)throw Error('duplicate position within wave');}
  rows.push({stage,timeout:Math.max(180,Math.ceil(waves.at(-1).at+150)),waves,count:total,pattern:name==='BplusMicro'?'2.5秒周期；非第4周期拆1.25秒交錯雙補；全名單完整；王55%時間共場':'固定補軍2.5秒；全名單完整；王55%時點共場'});
 }
 if(seen.size!==80||[...seen].some(([k,v])=>enemy(k).first_stage!==v))throw Error('first appearances incomplete or changed');
 return {name:'horde-B-independent-'+name,rows,formula:f,params,stageOverrides:{195:{enemies:{'battle-boss-38':{attack:.85}}},200:{enemies:{'battle-boss-40':{hp:1.2,attack:1.15}}}}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const c=candidate(process.argv[2]); let out=process.argv[3];
 if(out)fs.writeFileSync(out,JSON.stringify(c));
 console.log(JSON.stringify({name:c.name,total:c.rows.reduce((s,x)=>s+x.count,0),waves:c.rows.reduce((s,x)=>s+x.waves.length,0),sample:c.rows.filter(x=>[1,5,25,50,75,100,125,150,175,198,200].includes(x.stage)).map(r=>({stage:r.stage,count:r.count,waves:r.waves.length,lastSpawn:r.waves.at(-1).at,timeout:r.timeout}))}));
}
