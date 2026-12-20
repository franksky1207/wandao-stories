// Small representative L200 pressure biographies; no change to frozen fit or holdout.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {simulateBattle} from './battle-precision-model.mjs';
import {makeDenseStage,makeDenseEncounter} from './battle-dense-curves.mjs';
import {makeCurveLoadout} from './curve-loadouts.mjs';
const read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)));
const report=read('./battle-dense-endpoint.json');
const raw=JSON.parse(gunzipSync(Buffer.from(report.packed,'base64')));
const catalog=read('./battle-integrated-candidates.json');
const ix=Object.fromEntries(report.rawKeys.map((k,i)=>[k,i]));
function medianScreen(a,key) {return a.sort((x,y)=>x.r[ix[key]]-y.r[ix[key]])[Math.floor((a.length-1)/2)];}
const examples=[];
for(const curve of ['A','B','C']){
 const choose=(loadout,wanted,key)=>medianScreen(raw[curve+'/end/'+loadout].map((x,i)=>({...x,i})).filter(x=>(x.r[0]==='win')===wanted),key);
 const losing=choose('ivOrdinary',false,'killedMobs');
 const win=choose('ivOrdinary',true,'s');
 for(const [kind,loadout,sample] of [['ordinaryLoss','ivOrdinary',losing],['ordinaryWin','ivOrdinary',win],
        ...(!win?[['washWinFallback','ivWash',choose('ivWash',true,'s')]]:[]),['extremeWin','ivPerfect',choose('ivPerfect',true,'s')]]) {
   if(!sample)continue;
   const seed=report.seedBank[sample.i],gseed=(seed^0x505a1451)>>>0,gear=makeCurveLoadout(loadout,gseed);
   const scenario=makeDenseStage(200,curve), input={player:gear.combat,encounter:makeDenseEncounter(scenario,seed),seed,step:report.step,catalog};
   const r=simulateBattle({...input,trace:true,timeline:true});
   assert.equal(r.outcome,sample.r[0]);assert.equal(r.killedMobs,sample.r[ix.killedMobs]);assert.ok(Math.abs(r.time-sample.r[ix.s])<1e-6);
   const key=r.events.flatMap(e=>e.type==='kill'||e.type==='spawn'&&e.boss||e.type==='finish'||e.type==='hurt'&&e.hp===0?[e]:[]);
   const per10=[];let min=r.maxHp;
   for(let lo=0;lo<=180;lo+=10) {
     if(lo>r.time)break;
     const e=r.events.filter(x=>x.t>=lo&&x.t<lo+10&&['heal','hurt'].includes(x.type)&&Number.isFinite(x.hp));
     const seconds=r.seconds.slice(lo,lo+10);
     const hp=e.length?e.at(-1).hp:per10.at(-1)?.finalHP??r.maxHp;
     const loHp=Math.min(hp,...e.map(x=>x.hp));
     min=Math.min(min,loHp);
     per10.push({range:[lo,lo+10],finalHP:hp,minHP:loHp,spawn:seconds.reduce((s,x)=>s+x.spawnedMobs,0),kill:seconds.reduce((s,x)=>s+x.killedMobs,0),
       peak:Math.max(...seconds.map(x=>x.peak)),nativeHits:seconds.reduce((s,x)=>s+x.nativeHits,0),terminalHits:seconds.reduce((s,x)=>s+x.terminalHits,0)});
   }
   examples.push({curve,kind,loadout,seed,gseed,selected:gear.slots.map(x=>x.selected),outcome:r.outcome,time:r.time,minHp:min,finalHp:r.hp,maxHp:r.maxHp,bossDeath:r.bossDeath,lastMobDeath:r.lastMobDeath,plannedMobs:r.plannedMobs,spawnedMobs:r.spawnedMobs,killedMobs:r.killedMobs,evt:r.evt,cast:r.cast,itemUsed:r.itemUsed,
     timeline10Seconds:per10,events:key.filter(e=>e.type!=='kill'||e.boss),traceCount:r.events.length,traceSha256:createHash('sha256').update(JSON.stringify(r.events)).digest('hex')});
 }
}
writeFileSync(process.argv[2]??'battle-dense-witness.json',JSON.stringify({basis:report.basis,examples,n:examples.length,criteria:'按普通勝局時間、普通負局擊殺量或極品勝局時間的中位種子取樣。無普通勝局改呈現洗煉勝局；保存完整重播之雜湊及十秒札記，不把勝例當作代表機率。'})+'\n');
console.log(examples.map(x=>[x.curve,x.kind,x.outcome,x.time,x.minHp/x.maxHp,x.killedMobs,x.traceCount]));
