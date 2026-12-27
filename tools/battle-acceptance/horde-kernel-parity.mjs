import fs from 'node:fs';
import zlib from 'node:zlib';
import {simulateBattle} from '../../src/battle/engine/model.mjs';
import {buildFormalEncounter} from '../../src/battle/engine/formal-stages.mjs';
import {simulateBattle as researchSim} from '../../research/balance-model/off-campus-v2/model.mjs';
const hist=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../../research/art/battle-8-followup/representative-200.json.gz',import.meta.url))));
const jobs=(process.env.CASES??'1,5,100,198,200,continuous,packed').split(',');
const selected=hist.rows.find(x=>x.stage===198);
function fixture(key){
 if(/^\d+$/.test(key)){const row=hist.rows.find(x=>x.stage===Number(key));return {player:row.player,params:row.params,seed:row.seed,encounter:buildFormalEncounter(+key)};}
 const packed=key==='packed',count=packed?250:400, waveSize=packed?250:25, timeout=packed?4:45;
 const enemy=buildFormalEncounter(198).waves.flatMap(w=>w.actors).filter(x=>x.enemyId.includes('enemy'));
 let n=0,waves=[];
 for(let j=0;j<count;j+=waveSize){
  let actors=[];
  for(let k=0;k<waveSize;k++){const base=enemy[n%enemy.length];let id='probe-'+(++n),x=.13+(k%17)*.045,y=.07+Math.floor(k/17)*.035;actors.push({id,enemyId:base.enemyId,x,y,hp:packed?8000:350,attack:1});}
  waves.push({at:packed?0:j/waveSize*1.65,actors,early:false});
 }
 return {player:selected.player,seed:selected.seed,params:{...selected.params,step:0.025},encounter:{kind:'regular',timeout,waves}};
}
const report={time:new Date().toISOString(),node:process.version,scope:'Exact deterministic old authority and isolated synthetic load parity; not revised campaign values or actual rendering.',rows:[]};
const cmp=(a,b)=>a.stateHash===b.stateHash&&a.time===b.time&&a.playerHp===b.playerHp&&a.outcome===b.outcome&&JSON.stringify(a.counts)===JSON.stringify(b.counts)&&JSON.stringify(a.stats)===JSON.stringify(b.stats);
const snap=r=>({stateHash:r.stateHash,counts:r.counts,outcome:r.outcome,time:r.time,playerHp:r.playerHp,stats:r.stats,profile:r.profile});
for(const key of jobs){
 const args=fixture(key); const t=performance.now();const a=simulateBattle({...args,mode:'profile'});const wall=performance.now()-t;const t2=performance.now();const b=researchSim({...args,mode:'profile'});const row={key,wallMs:wall,researchMs:performance.now()-t2,rss:process.memoryUsage().rss,match:cmp(a,b),engine:snap(a),research:snap(b)};report.rows.push(row);
 console.log(key,row.match,a.counts,a.win,a.time,a.playerHp,wall.toFixed(1),row.researchMs.toFixed(1),a.profile);
 if(!row.match)console.warn('Research parity differed (inspect known instrumentation differences before asserting behavioral drift).');
 fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n');
}
