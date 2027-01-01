// Phase-C3 formal ownership bridge (preflight only). The currently unresolved
// damage-type specialization cannot be chosen by this owner snapshot, nor
// normalizeBuild's old implicit direct-damage default.
import {catalog} from '../battle/engine/catalog.mjs';
import {validateProgressionState} from './acquisition.mjs';
import {readEquippedGear} from './equipment.mjs';
import {validateAppearanceState} from '../main-city/appearance-authority.mjs';
import {invariant,copy} from '../player-state/model.mjs';
const activeIds=new Set(catalog.skills.map(s=>s.id));
const nonCombatIds=new Set(catalog.nonCombat.map(s=>s.id));
const damageIds=new Set(catalog.damageSkillIds);
// This is not the engine input shape: consumers must explicitly resolve
// specialization after the user decides how the formal game should handle it.
// No old story witness, weekly gate, aggregate-only gear or debug player.
export function buildOwnedBattleSnapshot(state){
 validateProgressionState(state);
 validateAppearanceState(state);
 invariant(!state.settings?.explorationFixture,'隔離AB舊樣本不得作新版正式戰力');
 const skills={},nonCombatRanks={};
 for(const [id,rank] of Object.entries(state.skills)){
  invariant(activeIds.has(id)||nonCombatIds.has(id),'不合法的技能所有權');
  (activeIds.has(id)?skills:nonCombatRanks)[id]=rank;
 }
 const ownership={skills,nonCombatRanks,items:copy(state.items),equipment:readEquippedGear(state)};
 return {ownership,entryEligible:Object.keys(skills).some(id=>damageIds.has(id)),specResolutionRequired:true};
}
