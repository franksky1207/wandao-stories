// Secondary holdout audit: do not simply mistake rare winning draws for ordinary viable gear.
// Frozen candidate/engine are shared with the main matrix. No rule changes.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import {makeDenseStage,makeDenseEncounter,random} from "./battle-dense-curves.mjs";
import {makeCurveLoadout} from "./curve-loadouts.mjs";
import {simulateBattle} from "./battle-precision-model.mjs";
const input=process.argv[2]??new URL("./battle-dense-endpoint.json",import.meta.url);
const matrix=JSON.parse(readFileSync(input,"utf8"));
const raw=JSON.parse(gunzipSync(Buffer.from(matrix.packed,"base64")));
const source=name=>createHash('sha256').update(readFileSync(new URL(name,import.meta.url))).digest('hex');
const fresh=random(46620382);
const seeds=Array.from({length:4},()=>Math.floor(fresh()*4294967296));
assert.ok(seeds.every(x=>!matrix.seedBank.includes(x)));
const percentile=(a,p)=>a.toSorted((a,b)=>a-b)[Math.floor((a.length-1)*p)]??null;
const quant=a=>({n:a.length,p10:percentile(a,.1),p50:percentile(a,.5),p90:percentile(a,.9)});
const sum=a=>a.reduce((x,y)=>x+y,0);
const cut=1.1899; // approximate P99 of the specified truncated normal, not a rarity gate
const selected={};
const replay=process.env.CURVE_AUDIT_DISTRIBUTION!=='1';
let runs=0;
for(const id of ['A','B','C']){
  const key=id+'/end/ivOrdinary', records=raw[key]; assert.ok(records?.length>0,key);
  const stage=makeDenseStage(200,id);
  const g=records.map((q,i)=>{
    const gSeed=(matrix.seedBank[i]^0x505a1451)>>>0;
    const player=makeCurveLoadout('ivOrdinary',gSeed);
    assert.deepEqual(player.combat.gear,q.loadout.gear);
    const stats=player.slots.flatMap(s=>s.selected.lines.map(a=>a.value/a.baseline));
    const primary=q.r[0]==='win';
    return {i,gSeed,primary,loadout:player,coeffMean:sum(stats)/stats.length,countTop1:stats.filter(x=>x>=cut).length,reportWin:[q.r[1],q.r[3]]};
  });
  function stat(a){
    const affixes={};for(const q of a)for(const key of Object.keys(q.loadout.combat.gear))affixes[key]=(affixes[key]??0)+1;
    return {affixPresence:affixes,n:a.length,quality:quant(a.map(q=>q.coeffMean)),withTop1:a.filter(q=>q.countTop1>0).length,
      time:quant(a.map(q=>q.reportWin[0])),hp:quant(a.map(q=>q.reportWin[1]))};
  }
  const groups=[g.filter(a=>a.primary),g.filter(a=>!a.primary)];
  const replays=groups.map(a=>(replay?a.slice(0,6):[]).map(z=>{
    const rows=seeds.map(seed=>{
      const x=simulateBattle({seed,step:matrix.step,player:z.loadout.combat,encounter:makeDenseEncounter(stage,seed)});
      runs++;
      return [seed,x.outcome,180-x.time,x.hp,x.healthRatio,x.remaining];
    });
    return {primaryIndex:z.i,gSeed:z.gSeed,qualityMean:z.coeffMean,countTop1:z.countTop1,rows};
  }));
  selected[id]={winnerProfile:stat(groups[0]),otherProfile:stat(groups[1]),winningGearReplays:replays[0],otherGearReplays:replays[1],
   replayWins:[...replays].map(a=>sum(a.flatMap(v=>v.rows.map(x=>Number(x[1]==="win")))))};
}
console.log(JSON.stringify({method:replay?"主測普通裝全樣本；另按種子順序各取最先出現六組勝裝／敗裝（若不足取全），原裝不變，與四個額外敵群種子交叉。此第二批刻意按已知勝負取樣，不把重播比例計回原勝率。Top1 是單條分位估計，不將整件品質當機率。":"按同一主測的全體資料重新建立合法配裝，核對詞綴倍率與原始裝備；不另加重播。Top1 只是對單條詞綴的分位估計。",fields:["arenaSeed","outcome","secondsLeft","hp","hpFraction","remaining"],seeds,runs,
 source:Object.fromEntries(["battle-precision-model.mjs","battle-dense-curves.mjs","curve-loadouts.mjs"].map(n=>[n,source(n)])),selected}));
