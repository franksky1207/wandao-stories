// Candidate-only C localized smoothing on the unchanged battle model.
import assert from 'node:assert/strict';
import {makeDenseStage, makeDenseEncounter, mobs, bosses} from './battle-dense-curves.mjs';
export {mobs,bosses};
export const BASIS='b2e7299c2f1625a9d246302e14c2097a50cb9bc7';
// Sorted contiguous finite bands. The four modifier columns are mob HP,
// mob attack, boss HP, and tank pool weight. Infinite mode/global cap absent.
export const LOCAL_BANDS=Object.freeze([
  {tag:'early-28', knots:[[25,1,1,1,1],[27,1,1,.97,1],[28,.96,.98,.81,1],[29,1,1,.97,1],[31,1,1,1,1]]},
  {tag:'mid-74', knots:[[66,1,1,1,1],[70,.92,.93,.99,.93],[74,.80,.82,.85,.86],[79,.87,.88,.98,.92],[83,1,1,1,1]]},
  {tag:'mid-90', knots:[[83,1,1,1,1],[87,.87,.88,.97,.94],[90,.78,.84,.88,.84],[94,.87,.90,.98,.94],[99,1,1,1,1]]},
  {tag:'late-191', knots:[[186,1,1,1,1],[188,.99,1,1,.93],[190,.91,.96,1,.78],[191,.83,.91,.99,.44],[192,.86,.92,.93,.68],
      [194,.94,.97,1,.89],[196,.97,.99,1,.96],[198,1,1,1,1]]}
]);
// Independent earned-inventory holdout: bounds-only overlay, not a new enemy ecology.
export const VERIFIED_MOB_HP_OVERLAY=Object.freeze({184:.82,185:.85});
const mobBy=Object.fromEntries(mobs.map(m=>[m.id,m]));
const round=x=>Math.max(1,Math.round(x));
const smooth=t=>t*t*(3-2*t);
export function adjustmentAt(stage){
 if(Object.hasOwn(VERIFIED_MOB_HP_OVERLAY,stage))return [VERIFIED_MOB_HP_OVERLAY[stage],1,1,1];
 const band=LOCAL_BANDS.find(x=>stage>=x.knots[0][0]&&stage<=x.knots.at(-1)[0]);
 if(!band)return [1,1,1,1];
 const n=band.knots.findIndex(x=>x[0]>=stage);
 if(n<=0)return band.knots[0].slice(1);
 const [s,...low]=band.knots[n-1],[e,...high]=band.knots[n],u=smooth((stage-s)/(e-s));
 return low.map((x,i)=>x+(high[i]-x)*u);
}
const cache=new Map();
export function makeFinalCStage(stage){
 assert.ok(Number.isSafeInteger(stage)&&stage>=1&&stage<=200);
 if(cache.has(stage))return cache.get(stage);
 const base=makeDenseStage(stage,'C'),[hp,attack,boss,tank]=adjustmentAt(stage);
 if(hp===1&&attack===1&&boss===1&&tank===1)return base;
 const value=Object.freeze({...base,id:'C-local',mobHp:round(base.mobHp*hp),mobAttack:round(base.mobAttack*attack),bossHp:round(base.bossHp*boss),
   weights:Object.freeze(base.weights.map((w,i)=>mobBy[base.pool[i]].type==='tank'?+(w*tank).toFixed(6):w))});
 cache.set(stage,value);return value;
}
export function makeFinalCEncounter(stageOrCfg,seed){
 const c=typeof stageOrCfg==='number'?makeFinalCStage(stageOrCfg):stageOrCfg;
 return makeDenseEncounter(c,seed);
}
