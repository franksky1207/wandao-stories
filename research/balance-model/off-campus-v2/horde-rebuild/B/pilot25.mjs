import fs from 'node:fs';
import {simulateBattle} from '../../model.mjs';
import {catalog,enemy,bossAtStage,normalizeBuild} from '../../catalog.mjs';
import {buildEncounter,makeInput} from '../../study3-bf/runner.mjs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../../',import.meta.url)).replace(/\/$/,'');
const J=P=>JSON.parse(fs.readFileSync(dir+'/'+P,'utf8'));
const old=J('formal-200.json'), rows=J('study3-bf/candidate-roster.json'), builds=J('study3-bf/builds-v3.json');
const anchors=old.formula.anchors, scenario=(stage,name,hp=1,atk=1)=>{let count=Math.round(({A:200,B:200,C:300}[name])+({A:600,B:1000,C:1700}[name])*(stage-1)/199),rate=4.3+8*(stage-1)/199,per=Math.round(rate*2.5),remaining=count-(stage%5?0:1),wave=[],n=0,wi=0;const src=rows[stage-1].waves.flatMap(w=>w.actors).filter(a=>enemy(a.enemyId).kind==='enemy').map(a=>a.enemyId);
while(remaining){let k=Math.min(remaining,per),a=[];for(let j=0;j<k;j++){const eid=src[n++%src.length],r=old.geometry.radiusByClass[enemy(eid).sizeClass];let col=j%8,line=Math.floor(j/8),x=.12+(.76/7)*col,y=.39-.11*line; // staggered grid
a.push({enemyId:eid,x:Math.min(1-r,Math.max(r,x)),y:Math.max(r,y)});}
wave.push({at:Math.round(wi*2.5*10)/10,early:false,actors:a});remaining-=k;wi++}
if(stage%5===0){const boss=bossAtStage(stage).id;wave[Math.floor(wave.length*.55)].actors.push({enemyId:boss,x:.5,y:.07})}
return {stage,timeout:Math.max(180,Math.ceil(wave.at(-1).at+150)),waves:wave,count};};
function config(stage,name,hp=1,atk=1){return {rows:[scenario(stage,name)],formula:{anchors,regular:{hp:[65,120,180,450,620,850,1250,1650,2200].map(x=>x*hp),attack:[1.5,2.5,3.5,6,8,10,12,15,19].map(x=>x*atk)},boss:{hp:old.formula.boss.hp.map((x,i)=>x*(stage>=125?.8:1)),attack:old.formula.boss.attack.map((x,i)=>x*(stage>=125?.5:1))},classFactors:old.formula.classFactors},params:old.parameters,stageOverrides:old.stageOverrides};}
const select='tune', jobs=[
['B',1,'balanced-1',1,1],['B',1,'G-balanced-2026122701-26',1,1],['C',1,'G-balanced-2026122701-26',1,1],['B',5,'G-balanced-2026122701-26',1,1],['C',5,'G-balanced-2026122701-26',1,1],['B',100,'G-balanced-2026122701-104',1,1],['B',200,'G-balanced-2026122701-390',1,1],['C',200,'G-balanced-2026122701-520',1,1]
];
for(const [name,stage,build,hp,atk] of jobs){const c=config(stage,name,hp,atk),input=makeInput(c,{stage,build,seed:2026122701,step:.025,observation:'debug'},builds);const st=performance.now();const z=simulateBattle(input), end=performance.now(); let bins={},spawn={}; let roots=0,hits=0,kills=0,received=0,killDuringBoss=0;const bossSpawn=z.trace?.find(e=>e.type==='spawn'&&e.kind==='boss');let bossAlive=false;
for(const e of z.trace??[]){if(e.type==='spawn'&&/^s\d+-\d+$/.test(e.actorId)){spawn[Math.floor(e.t/5)]=(spawn[Math.floor(e.t/5)]??0)+1;if(e.kind==='boss'||String(e.enemyId).includes('boss'))bossAlive=true;}if(e.type==='root'&&e.ownerId==='player')roots++;if(e.type==='hit'&&e.ownerId==='player')hits++;if(e.type==='hit'&&e.targetId==='player')received+=e.actual??0;if(e.type==='death'&&/^s\d+-\d+$/.test(e.targetId)){bins[Math.floor(e.t/5)]=(bins[Math.floor(e.t/5)]??0)+1; kills++;if(bossAlive&&e.targetId!==bossSpawn?.actorId)killDuringBoss++;if(e.targetId===bossSpawn?.actorId)bossAlive=false;}}
const o={name,stage,build,hp,atk,outcome:z.outcome,reason:z.reason,time:z.time,health:z.playerHp,counts:z.counts,peak:z.stats.peakAlive,empty:z.stats.emptySeconds,roots,hits,kills,bins,spawn,received,killDuringBoss,wallMs:end-st,authorityDigest:z.authorityDigest,step:input.params.step};console.log(JSON.stringify(o));if(process.env.HORDE_PILOT_OUT)fs.appendFileSync(process.env.HORDE_PILOT_OUT,JSON.stringify(o)+'\n'); }
