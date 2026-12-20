// Paired candidate-only sensitivity; no change to the frozen 200 stage map.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {simulateBattle} from './battle-integrated-model.mjs';
import {makeStage,makeEncounter,makeProfile,seeds} from './battle-stages.mjs';
const catalog=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url)));
const stages=[12,13,23,25,26,27,28,29,30,31,32,49,50,74];
const styles=['hybrid','aoe','single','survival'];
const pressure={base:[1,1,1],bossOnly:[1,1,.80],shape:[.90,1,.80]};
const E={};
for(const stage of stages)for(const style of styles) {
 const p=makeProfile(stage,style),b=makeStage(stage),id=stage+'/'+style;
 E[id]={stage,style,profile:{ranks:p.ranks,items:p.items.length,gearTier:p.g},variants:{}};
 for(const [variant,[mobHp,attack,bossHp]] of Object.entries(pressure)) {
   const cfg={...b,mobHp:Math.round(mobHp*b.mobHp),mobAttack:Math.round(attack*b.mobAttack),bossHp:Math.round(bossHp*b.bossHp)};
   const rows=[];
   for(const seed of seeds.slice(0,32)){
      const e=makeEncounter(cfg,seed),x=simulateBattle({player:p,encounter:e,seed,step:.25,catalog});
      assert.equal(x.planned,b.count+1);
      rows.push([x.outcome,x.time,x.hp,x.remaining,x.bossDeath]);
   }
   const counts={win:0,timeout:0,death:0};for(const r of rows)counts[r[0]]++;
   const top={firstOnly:0,variantOnly:0};
   for(let i=0;i<32&&variant!=='base';i++){
     const a=E[id].variants.base.raw[i][0]==='win',y=rows[i][0]==='win';
     if(a&&!y)top.firstOnly++;
     if(!a&&y)top.variantOnly++;
   }
   E[id].variants[variant]={counts,paired:top,raw:rows};
 }
}
const res={seeds:seeds.slice(0,32),fields:['outcome','time','hp','remaining','bossDeath'],pressure,stageScope:stages,n:Object.keys(E).length*32*3,rows:E,
 note:'同一種子固定配方及場景，只改每個關卡可公開設定的壓力比例；比對同關同培養，不自動依玩家調難度。未改選定設定或整體生命週期資料。'};
writeFileSync(resolve(process.argv[2]??'battle-stage-early-results.json'),JSON.stringify(res)+'\n');
console.log(res.n);
