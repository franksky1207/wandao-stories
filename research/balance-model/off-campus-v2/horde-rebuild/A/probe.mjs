import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {simulateBattle} from '../../model.mjs';
import {defaultParams,enemy,normalizeBuild} from '../../catalog.mjs';
import {piece} from '../../study3-bf/runner.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const b=read('../../study3-bf/builds-v3.json'),own=read('../career/ownership-builds.json'),f=JSON.parse(execFileSync('git',['show','c2076884f6e2a4fd4c8fae4d48b00c6236dfac2e:research/balance-model/off-campus-v2/formal-200.json'],{cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8'})),rr=read('../../study3-bf/candidate-roster.json');
const formula={
 anchors:[1,35,50,100,125,150,175,190,200],
 softer:{hp:[50,65,90,260,400,600,900,1100,1250],atk:[1.5,1.8,2.2,3.5,4.3,5.4,6.8,8.2,9]},
 hybrid:{hp:[50,90,140,450,720,1200,1750,2450,3200],atk:[1.5,2.2,3,5.4,7.5,10,13,17,20]},
 challenge:{hp:[50,100,180,600,900,1500,2400,3500,4500],atk:[1.5,2.5,4,7,10,14,18,24,28]}
};
export function make(stage,mode='challenge'){
 let x=(stage-1)/199,n=Math.round(200+1000*x),size=Math.round(8+22*x),interval=3+1.2*x,regHp=piece(stage,formula.anchors,formula[mode].hp),regAtk=piece(stage,formula.anchors,formula[mode].atk),row=rr[stage-1];
 let p=row.waves.flatMap(w=>w.actors),boss=p.find(a=>enemy(a.enemyId).kind==='boss'),norm=p.filter(a=>enemy(a.enemyId).kind!=='boss');if(!norm.length)norm=rr[stage-2].waves.flatMap(w=>w.actors).filter(a=>enemy(a.enemyId).kind!=='boss');if(boss)n--;
 let waves=[],id=0;for(let i=0;i<n;i+=size){let actors=Array.from({length:Math.min(size,n-i)},(_,j)=>{let a=norm[(i+j)%norm.length],e=enemy(a.enemyId),factor=f.formula.classFactors[e.sizeClass],cols=Math.min(10,Math.max(6,Math.ceil(size/3)));return {id:'s'+stage+'-'+(++id),enemyId:a.enemyId,x:.1+.8*(j%cols)/(cols-1),y:.20+Math.floor(j/cols)*.12,hp:Math.round(regHp*factor.hp),attack:Math.round(regAtk*factor.attack*10000)/10000}});
 waves.push({at:i/size*interval,early:false,actors})}
 if(boss){let start=waves[Math.floor(waves.length*(mode==='hybrid'? .40+.25*x:.4))];let over=f.stageOverrides?.[stage]?.enemies?.[boss.enemyId]??{};start.actors.push({id:'s'+stage+'-BOSS',enemyId:boss.enemyId,x:.5,y:.06,hp:Math.round(.85*piece(stage,f.formula.anchors,f.formula.boss.hp)*(over.hp??1)),attack:Math.round((mode==='hybrid'? .75-.17*x:.75)*piece(stage,f.formula.anchors,f.formula.boss.attack)*(over.attack??1)*10000)/10000})}
 if(mode==='hybrid'&&stage>1){
  let split=[];
  for(let w of waves){
   let actors=w.actors.filter(a=>a.enemyId.indexOf('battle-boss-')!==0),bosses=w.actors.filter(a=>a.enemyId.indexOf('battle-boss-')===0);
   // 45% pulse then four steady supplements; increase density on every fourth pulse.
   let heavy=split.length===0 || Math.round(w.at/interval)%4===0;
   let count=Math.max(1,Math.ceil(actors.length*(heavy?.6:.45))),first=actors.splice(0,count);
   split.push({at:w.at,early:false,actors:[...first,...bosses]});
   for(let j=1;j<=4&&actors.length;j++){let take=Math.ceil(actors.length/(5-j));split.push({at:w.at+interval*j/5,early:false,actors:actors.splice(0,take)});}
  }
  waves=split;
 }
 return {stage,kind:stage%5?'regular':'boss',timeout:stage%5?300:360,waves}
}
function take(k){if(b[k])return b[k];let o=own[k];if(!o)throw Error(k);return o.player??o.build??o}
let tasks=[[1,'I-25A'],[1,'G-balanced-2026122701-26'],[5,'G-balanced-2026122701-13'],[5,'G-balanced-2026122701-26'],[25,'G-balanced-2026122701-26'],[25,'G-balanced-2026122701-52'],[50,'G-balanced-2026122701-26'],[50,'G-balanced-2026122701-52'],[75,'G-balanced-2026122701-52'],[75,'G-balanced-2026122701-104'],[100,'G-balanced-2026122701-52'],[100,'G-balanced-2026122701-104'],[125,'G-balanced-2026122701-104'],[125,'G-balanced-2026122701-156'],[150,'G-balanced-2026122701-104'],[150,'G-balanced-2026122701-260'],[175,'G-balanced-2026122701-156'],[175,'G-balanced-2026122701-390'],[198,'G-balanced-2026122701-260'],[198,'G-balanced-2026122701-520'],[200,'G-balanced-2026122701-260'],[200,'G-balanced-2026122701-520']];
if(process.argv.includes('--hybrid'))tasks=tasks.concat([[125,'G-balanced-2026122701-260'],[175,'G-balanced-2026122701-260'],[200,'G-casual-2026122701-520']]);
if(process.argv.includes('--soft'))tasks=[[25,'G-balanced-2026122701-26'],[50,'G-balanced-2026122701-52'],[100,'G-balanced-2026122701-104'],[150,'G-balanced-2026122701-260'],[198,'G-balanced-2026122701-520'],[200,'G-balanced-2026122701-520']];
if(process.argv.includes('--selected'))tasks=[[1,'balanced-2026122701-first-eligible'],[1,'balanced-2026122701-w26'],[5,'balanced-2026122701-w26'],[125,'balanced-2026122701-w260'],[198,'balanced-2026122701-w520'],[200,'balanced-2026122701-w520'],[200,'casual-2026122701-w520']];
if(process.argv.includes('--structure')){let first={},all=0,wavesN=0,old=0;for(let i=1;i<=200;i++){let row=make(i,'hybrid');let n=0;for(let w of row.waves){let coords=new Set();for(let a of w.actors){if(coords.has(a.x+','+a.y))throw Error('duplicate coords');coords.add(a.x+','+a.y);first[a.enemyId]??=i;let e=enemy(a.enemyId);if(e.order.first_stage&&e.order.first_stage>i)throw Error('before debut '+a.enemyId);n++}}all+=n;wavesN+=row.waves.length;if(n!==Math.round(200+1000*(i-1)/199))throw Error('count mismatch '+i)}console.log(JSON.stringify({all,waves:wavesN,enemyCount:Object.keys(first).length,first}));process.exit(0)}
const mode=process.argv.includes('--soft')?'softer':process.argv.includes('--hybrid')?'hybrid':'challenge',step=process.argv.includes('--fine')?.0125:.025,seed=2026122701;
for(let [stage,key] of tasks){
 let encounter=make(stage,mode),player=take(key);let norm=normalizeBuild(player);let t=performance.now();
 let r=simulateBattle({player,encounter,params:{...defaultParams,...f.parameters,step},seed,observation:'minimal'});
 console.log(JSON.stringify({mode,stage,key,seed,step,model:r.modelVersion,fingerprints:r.fingerprints,digest:r.authorityDigest,skills:norm.skills.length,rankSum:norm.skills.reduce((a,s)=>a+s.tier,0),items:norm.items.length,outcome:r.outcome,reason:r.reason,time:r.time,hp:r.playerHp,max:r.playerMaxHp,kills:r.counts.killed,spawned:r.counts.spawned,planned:r.counts.planned,peak:r.stats.peakAlive,roots:r.stats.roots,playerStats:r.stats.byActor.player,empty:r.stats.emptySeconds,events:r.stats.events,wall:performance.now()-t}))
}
