// Development test entry only. Formal battle-gate / official engine are not modified.
import {createBattleSession} from '../engine/model.mjs';
export function isVisualObservation(input){
 const config=input?.visualImmortalPlayer,marker=input?.encounter?.visualImmortalPlayer;
 if(config===undefined&&marker===undefined)return false;
 if(config!==true||marker!==true)throw Error('visual observation requires explicit matching development-only markers');
 return true;
}
export async function createDevelopmentBattleSession(input){
 if(!isVisualObservation(input))return createBattleSession(input);
 // Imported only for opt-in quick observation; canonical formal callers use their
 // existing direct entry and fingerprint, never this development-only projection.
 const {createBattleSession:createVisual}=await import('../engine/visual-observation-model.generated.mjs');
 return createVisual(input);
}
