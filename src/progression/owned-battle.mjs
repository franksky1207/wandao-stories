// C3 formal ownership bridge: the same stored acquisition and equipped-item
// authority feeds task battle and off-campus battle. Selection of a damage
// specialization belongs exclusively to the isolated research workbench.
import {catalog} from '../battle/engine/catalog.mjs';
import {buildBattlePlayer} from './acquisition.mjs';
const damageIds=new Set(catalog.damageSkillIds);
export function buildOwnedBattleSnapshot(state){
 const ownership=buildBattlePlayer(state);
 return {ownership,entryEligible:Object.keys(ownership.skills).some(id=>damageIds.has(id))};
}
