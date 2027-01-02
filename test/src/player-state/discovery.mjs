// Permanent bounded discovery sets; mutate only in authorized world commands.
// Canonical ID shape is checked against the existing 120/80 asset indexes
// in museum-migration.cjs. Do not grant anything from UI visibility alone.
const academy=Array.from({length:40},(_,i)=>String(i+1).padStart(2,'0'));
const valid={scenes:new Set(academy.flatMap(a=>['01','02','03'].map(i=>'bg-'+a+'-'+i))),characters:new Set(academy.flatMap(a=>['01','02'].map(i=>'npc-'+a+'-'+i)))};
const invariant=(ok,msg)=>{if(!ok)throw Error(msg)};
export const canonicalDiscoveryIds=kind=>[...valid[kind]];
export const newDiscoveries=()=>({version:1,scenes:[],characters:[]});
export function validateDiscoveries(d){
 invariant(d&&Object.getPrototypeOf(d)===Object.prototype&&Object.keys(d).length===3&&d.version===1,'invalid discovery schema');
 for(const kind of Object.keys(valid)){const a=d[kind];invariant(Array.isArray(a)&&a.length<=valid[kind].size&&a.every((k,i)=>valid[kind].has(k)&&(!i||a[i-1]<k)),'invalid, duplicate or unsorted '+kind)}
 return d;
}
export function recordDiscovery(state,kind,id){
 const d=validateDiscoveries(state.collections.discovered);
 invariant(Object.hasOwn(valid,kind)&&valid[kind].has(id),'unknown discovery ID');
 const a=d[kind];if(a.includes(id))return false;
 a.push(id);a.sort();return true;
}
// Only verified historical enter-scene receipts and lawful current scene
// are reliable visit evidence. NPC select/direct receipts can precede bypassed
// dialogue, so do not infer them. 'dialogue' is the actual no-action talk path.
function validScenePose(p){return p&&valid.scenes.has(p.sceneId)&&p.mapId==='academy-'+p.sceneId.slice(3,5)}
export function migrateMuseum(state,receipts={}){
 if(Object.hasOwn(state.collections,'discovered')){
  validateDiscoveries(state.collections.discovered);
  invariant(!state.collections.discovered.scenes.length&&!state.collections.discovered.characters.length,'conflicting legacy discovery extension');
 }
 state.collections.discovered=newDiscoveries();
 state.settings.helpSeen??=newHelpSeen();
 if(validScenePose(state.location))recordDiscovery(state,'scenes',state.location.sceneId);
 for(const row of Object.values(receipts)){
  const result=row?.result?.result;
  if(row?.kind==='world-enter-scene'&&validScenePose(result))recordDiscovery(state,'scenes',result.sceneId);
  if(row?.kind==='world-interact-npc'&&result?.mode==='dialogue'&&typeof result?.dialogue==='string'&&result.dialogue.trim()&&valid.characters.has(result.npc?.id)&&result.npc.mapId==='academy-'+result.npc.id.slice(4,6))recordDiscovery(state,'characters',result.npc.id);
 }
 return state;
}
export function observeScene(state,scene){if(scene.kind==='academy-scene')return recordDiscovery(state,'scenes',scene.id);return false}
export function observeDialogue(state,npc,mode,dialogue){
 if(['dialogue','task-opening'].includes(mode)&&valid.characters.has(npc.id)&&npc.mapId==='academy-'+npc.id.slice(4,6)&&typeof dialogue==='string'&&dialogue.trim())return recordDiscovery(state,'characters',npc.id);
 return false;
}
// Single projection shared by navigation transaction and workshop branch.
// requestedActionKey is selected before input using owning route generation;
// it cannot grant a non-existent action. No visual interaction may call the
// collection mutator on its own.
export function npcPresentation(actions,requestedActionKey=null,keyOf=null){
 const chosen=requestedActionKey===null||typeof keyOf!=='function'?null:actions.find(a=>keyOf(a)===requestedActionKey);
 const direct=chosen??(actions.length===1?actions[0]:null);
 if(direct?.type==='task-accept')return {kind:'task-opening',action:direct};
 if(direct&&['task-item','task-report'].includes(direct.type))return {kind:'dialogue',action:direct};
 if(direct&&!['task-accept','task-item','task-report'].includes(direct.type))return {kind:'activity',action:direct};
 return {kind:'dialogue',action:null};
}

// First-use help is optional UI state, never content acquisition.
export const HELP_KEYS=Object.freeze(['resources','exploration','tasks','study','contest','battle','gear','collection','quiz','challenge','narrative']);
export const newHelpSeen=()=>({version:1,keys:[]});
export function validateHelpSeen(h){
 invariant(h&&Object.getPrototypeOf(h)===Object.prototype&&Object.keys(h).length===2&&h.version===1&&Array.isArray(h.keys)&&h.keys.length<=HELP_KEYS.length&&h.keys.every((k,i)=>HELP_KEYS.includes(k)&&(!i||h.keys[i-1]<k)),'invalid help state');
 return h;
}
export function recordHelpSeen(state,key){
 invariant(HELP_KEYS.includes(key),'unknown help key');const h=validateHelpSeen(state.settings.helpSeen);
 if(h.keys.includes(key))return false;h.keys.push(key);h.keys.sort();return true;
}
// UI calls only after a legitimate first-time hint is actually presented;
// do not show a hint during a timed or otherwise locked activity.
export async function markHelpSeen(service,key){
 invariant(HELP_KEYS.includes(key),'unknown help key');
 const state=service.getSnapshot()?.state;
 if(!state||state.activity||state.gear.pending||state.time.sleepNotice||state.settings.helpSeen.keys.includes(key))return false;
 const result=await service.command('ui-help-seen',{key},s=>{
  if(s.activity||s.gear.pending||s.time.sleepNotice)return false;
  return recordHelpSeen(s,key);
 });
 return result?.result?.result===true;
}
