import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=process.cwd(),M=(rel)=>import(new URL(rel,'file://'+root+'/'));
const {QUICK_OBSERVATION_PROFILES:P}=await M('web/development-center/quick-observation-profiles.mjs');
const {prepareDebugBattle,validateDebugBuild}=await M('src/battle/engine/battle-gate.mjs');
const {createAsyncBattleSession}=await M('src/battle/runtime/async-session.mjs');
const out=[];const start=performance.now();
for(const v of Object.values(P)){
 const t=performance.now(),c=validateDebugBuild(v.player);assert(c.ok&&c.eligible);
 const input=prepareDebugBattle({stage:v.stage,player:v.player,seed:v.seed,step:v.step});input.visualImmortalPlayer=true;input.encounter={...input.encounter,visualImmortalPlayer:true};
 const s=await createAsyncBattleSession(input,{preferWorker:false});
 let minHp=s.initial.snapshot.actors.find(a=>a.kind==='player').hp, events=0,death=false,terminal=null,latest=s.initial.snapshot;
 while(!terminal){const r=await s.advanceTo(input.encounter.timeout,{maxTimestamps:2000});latest=r.snapshot;
  for(const e of r.events){events++;if(e.type==='death'&&e.targetId==='player')death=true;if(e.type==='hit'&&e.targetId==='player'&&Number.isFinite(e.hpAfter))minHp=Math.min(minHp,e.hpAfter);}
  if(r.update.done)terminal=r.result;
 }
 assert(terminal.outcome==='win'&&terminal.counts.killed===terminal.counts.planned);assert(terminal.visualImmortalPlayer===true&&terminal.formalProgressEligible===false&&!death&&minHp>=1);assert(latest.actors.find(a=>a.kind==='player').alive);
 const row={stage:v.stage,sourceWeek:v.sourceWeek,seed:v.seed,step:v.step,skills:Object.keys(v.player.ranks).length,items:v.player.items.length,gear:v.player.equipment.map(e=>e?.tier??0),outcome:terminal.outcome,reason:terminal.reason,time:terminal.time,killed:terminal.counts.killed,planned:terminal.counts.planned,playerHp:terminal.playerHp,minHp,events,visualImmortalPlayer:terminal.visualImmortalPlayer,formalProgressEligible:terminal.formalProgressEligible,actualMs:performance.now()-t,authorityDigest:terminal.authorityDigest,sourceInputHash:v.inputHash};out.push(row);console.log(row.stage,row.outcome,row.killed+'/'+row.planned,row.time,row.minHp,row.actualMs.toFixed(0));s.dispose();
}
fs.writeFileSync(process.argv[2]||'/tmp/quick-observation-11.json',JSON.stringify({actualWallMs:performance.now()-start,rows:out},null,2));
