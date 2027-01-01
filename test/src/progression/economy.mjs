// C0/C1 economy authority: actual owned production ranks, no weekly clock.
import {AXES,RESOURCE_KEYS,freshPlayerState,makeLocation,integer,invariant,copy} from '../player-state/model.mjs';
export const MATERIAL_RATE=Object.freeze([5,20,40,80,160]);
export const GOLD_RATE=Object.freeze([100,400,800,1600,3200]);
export const CRAFT_MATERIAL_COST=Object.freeze([null,400,800,1600,3200]);
export const WASH_MATERIAL_COST=Object.freeze([5,20,40,80,160]);
export const PRODUCTION_SKILL_BY_RESOURCE=Object.freeze({
 gold:'31N',岩芯鋼:'05N',韌藤絲:'12N',隕晶砂:'02N',幻獸鱗:'10N',護苔絮:'11N',耐蝕鹽:'06N',
 偏光片:'08N',定彩粉:'33N',承紋坯:'39N',定相砂:'03N',映靈露:'13N'
});
export function deriveProductionRates(skills={}){
 return Object.fromEntries(RESOURCE_KEYS.map(k=>{
  const rank=skills[PRODUCTION_SKILL_BY_RESOURCE[k]]??0;
  invariant(integer(rank,0,4),'invalid production skill tier');
  return [k,(k==='gold'?GOLD_RATE:MATERIAL_RATE)[rank]];
 }));
}
// Called only inside the same player-service draft *after* advanceTime has
// credited elapsed time at the formerly learned rates. Remainders survive.
export function refreshProductionRates(draft){
 draft.production.rates=deriveProductionRates(draft.skills);
 return copy(draft.production.rates);
}
export function createProgressionInitialState(now=Date.now(),location=makeLocation()){
 const s=freshPlayerState(now,location);refreshProductionRates(s);return s;
}
// Explicit representative isolation, not an initial formal player benefit.
export function createCDVInitialState(now=Date.now(),{representative=true,location=makeLocation()}={}){
 const s=createProgressionInitialState(now,location);s.settings.progressionFixture='cdv-v1';
 if(representative)for(const axis of AXES)s.abilities[axis]=40;
 return s;
}
export function validateEconomyState(s){
 const expected=deriveProductionRates(s.skills);
 invariant(RESOURCE_KEYS.every(k=>s.production.rates[k]===expected[k]),'production rates do not match learned skills');
 return s;
}
