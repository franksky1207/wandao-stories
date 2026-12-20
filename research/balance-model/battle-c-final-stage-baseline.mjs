// Pre-overlay C study baseline. Only 184/185 differ from the final stage factory.
// Keep the original core/adjacency/holdout seeds independently reproducible.
import {makeDenseStage} from './battle-dense-curves.mjs';
import {makeFinalCStage as finalStage,makeFinalCEncounter as encounter,adjustmentAt as finalAdjustment,VERIFIED_MOB_HP_OVERLAY} from './battle-c-final-stages.mjs';
export {LOCAL_BANDS,mobs,bosses,BASIS} from './battle-c-final-stages.mjs';
export const adjustmentAt=s=>Object.hasOwn(VERIFIED_MOB_HP_OVERLAY,s)?[1,1,1,1]:finalAdjustment(s);
export const makeFinalCStage=s=>Object.hasOwn(VERIFIED_MOB_HP_OVERLAY,s)?makeDenseStage(s,'C'):finalStage(s);
export const makeFinalCEncounter=(s,seed)=>encounter(typeof s==='number'?makeFinalCStage(s):s,seed);
