// Real integration entrypoint binds the one shared authority kernel; trusted game-base adapters remain external.
// Development studio uses prepareDebugBattle + the same model, intentionally never imports a progress store.
import {createBattleSession} from './model.mjs';
import {startFormalBattle,prepareDebugBattle} from './battle-gate.mjs';
export function createOfficialBattle(options={}){
 if(!options||Object.keys(options).some(k=>!['stage','ownershipProvider','progressStore'].includes(k)))throw Error('only official stage and trusted game-base adapters are accepted');
 return startFormalBattle({...options,engineFactory:createBattleSession});
}
export function createDebugBattle(options={}){
 return createBattleSession(prepareDebugBattle(options));
}
