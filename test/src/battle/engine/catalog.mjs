// Browser authority catalog: data compiled from pinned formal source, arithmetic retained from research.
import {createHash} from './sha256.mjs';
import {parsed,studyText,sourceFiles as generatedSources} from './catalog.generated.mjs';
import {runtimeCodeHashes,fingerprintStatus} from './model-id.generated.mjs';
const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
const hash=x=>createHash('sha256').update(x).digest('hex');
export const sourceFiles=Object.freeze(generatedSources);
export const sourceFingerprint=hash(JSON.stringify(sourceFiles));
export const modelVersion='off-campus-v2-engine-7';
export const RNG_VERSION='sha256-stream-uint32/xorshift32-v1';
export {fingerprintStatus};
const deepFreeze=(x)=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))deepFreeze(v);Object.freeze(x);}return x;};
const uniqueMap=(rows,what)=>{const m=new Map(rows.map(x=>[x.id,x]));check(m.size===rows.length,`duplicate ${what} IDs`);return m;};
const R=['I','II','III','IV'];
const idTier=(id,tier)=>{
 if(typeof id==='object'&&id){tier=id.tier;id=id.id||id.effectId;}
 check(typeof id==='string','skill ID required');
 const m=/^(\d\d[AB])-(I|II|III|IV)$/.exec(id);
 if(m){check(tier===undefined||tier===R.indexOf(m[2])+1||tier===m[2],`conflicting tier ${id}`);return [m[1],R.indexOf(m[2])+1];}
 if(typeof tier==='string')tier=R.indexOf(tier)+1;
 check(Number.isInteger(tier)&&tier>=1&&tier<=4,`illegal skill tier ${id}:${tier}`);return [id,tier];
};
const numeric=parsed.numeric;
const matrix=uniqueMap(parsed.matrix.rows,'matrix');
const allSkills=uniqueMap(numeric.skills,'skill');const nonCombat=uniqueMap(numeric.nonCombat,'noncombat');
const allItems=uniqueMap(numeric.items,'item');const actorIndex=uniqueMap(parsed.index.assets,'battle asset');
check(allSkills.size===64&&allItems.size===40&&nonCombat.size===16&&matrix.size===296,'source coverage');
const compiled=new Map();let segmentCount=0,controlCount=0;
for(const s of allSkills.values()){
 check(s.numeric.tiers.length===4,`tier count ${s.id}`);
 for(let t=1;t<=4;t++){
  const nt=s.numeric.tiers[t-1], effectId=`${s.id}-${R[t-1]}`, row=matrix.get(effectId);
  check(nt.tier===t&&row?.category==='skill'&&row.tier===R[t-1],`tier source mismatch ${effectId}`);
  const sourceSegments=row.candidate.segments;check(nt.segments.length===sourceSegments.length,`candidate segment count ${effectId}`);
  check(nt.segments.every((seg,i)=>seg.index===sourceSegments[i].index&&seg.kind===sourceSegments[i].kind&&seg.eventFamily===sourceSegments[i].eventFamily),`candidate segment identity mismatch ${effectId}`);
  segmentCount+=nt.segments.length;controlCount+=nt.controlEffects.length;
  compiled.set(effectId,deepFreeze({...s,name:row.name,effectId,tier:t,formal:row.formal,formalSource:row.presentation.research_source,segments:nt.segments,controlEffects:nt.controlEffects,baseAttackPct:nt.baseAttackPct,range:s.numeric.range.reach,area:s.numeric.range.areaRadius,cd:s.numeric.cooldownSeconds,duration:s.numeric.durationSeconds,tick:s.numeric.tickSeconds,canDamage:nt.segments.some(k=>['P','S','T'].includes(k.eventFamily)&&k.coefficientPct>0)}));
 }
}
check(segmentCount===829&&controlCount===41,`candidate counts ${segmentCount}/${controlCount}`);
const itemMap=new Map();for(const s of allItems.values()){
 const row=matrix.get(s.id);check(row?.category==='item',`item matrix missing ${s.id}`);itemMap.set(s.id,deepFreeze({...s,name:row.name,formal:row.formal,formalSource:row.presentation.research_source}));
}
export function skill(id,tier){const [base,t]=idTier(id,tier); const c=compiled.get(`${base}-${R[t-1]}`);check(c,`unknown active skill ${base}`);return c;}
export function item(id){if(typeof id==='object'&&id)id=id.id;const i=itemMap.get(id);check(i,`unknown item ${id}`);return i;}
const rawEnemies=uniqueMap(parsed.enemies.rows,'enemy config'), orders=uniqueMap(parsed.order.rows,'enemy order');const enemies=new Map(),bossStages=new Map();let skillSlots=0,itemSlots=0;
for(const e of rawEnemies.values()){
 const order=orders.get(e.id), asset=actorIndex.get(e.id);check(order&&asset&&asset.sha256===e.image_sha256&&order.image_sha256===e.image_sha256&&order.rank===e.rank&&order.first_stage===e.first_stage,`enemy source ${e.id}`);
 const kind=asset.type==='boss'?'boss':'enemy';check(e.basic_attack===true&&e.skills.length>=(kind==='boss'?2:1)&&e.skills.length<=(kind==='boss'?4:2)&&e.items.length<=(kind==='boss'?2:1),`enemy slots ${e.id}`);
 const ss=e.skills.map(s=>{const c=skill(s.id);check(c.name===s.name,`enemy skill name ${e.id}/${s.id}`);return c;});const ii=e.items.map(s=>{const c=item(s.id);check(c.name===s.name,`enemy item name ${e.id}/${s.id}`);return c;});
 check(new Set(ss.map(s=>s.id)).size===ss.length&&new Set(ii.map(s=>s.id)).size===ii.length,`duplicate enemy slot ${e.id}`);
 skillSlots+=ss.length;itemSlots+=ii.length;
 const c=deepFreeze({...e,kind,team:'enemy',sizeClass:asset.size_class,skills:ss,items:ii,sourceConfig:e,order,basicAttack:true});enemies.set(e.id,c);
 if(kind==='boss'){check(e.first_stage===e.rank*5&&!bossStages.has(e.first_stage),`boss schedule ${e.id}`);bossStages.set(e.first_stage,c);}
}
check(enemies.size===80&&orders.size===80&&bossStages.size===40&&skillSlots===177&&itemSlots===23,'enemy source coverage');
export function enemy(id){const c=enemies.get(id);check(c,`unknown enemy ${id}`);return c;}
export function bossAtStage(stage){check(Number.isInteger(stage)&&stage>=1&&stage<=200,'invalid stage');return bossStages.get(stage)??null;}
export function stageKind(stage){return bossAtStage(stage)?'boss':'regular';}
export const FORMAL_CAPS=Object.freeze({crit:.75,critd:2.5,dodge:.35,cd:.55});
// Formal players use the same fixed direct-damage specialization as the sealed
// 200-stage research. The general normalizeBuild adapter still allows explicit
// research scenarios of all three kinds; formal ownership selects this constant.
export const FORMAL_PLAYER_DAMAGE_SPEC='直擊';
// Player-facing support is a projection of the *executed* tier routes, not the
// old research tags. Keep the pinned numeric source and runtime skill object
// intact: they are used by the battle engine and its historical certificates.
const affixTags=Object.freeze({cd:'冷',qty:'數',area:'範',dur:'持',speed:'速',reach:'距',dotrate:'頻',summonrate:'召'});
const flyingSkills=new Set(['13A','16A','17B','20A','24B']); // H.projectile / flight timing
const nameByFamily={P:'直擊',S:'召喚',T:'持續'};
function acceptsShownAffix(sk,id,tag){
 if(id==='cd')return true; // model.mjs schedules every successful skill root
 if(!sk.numeric.supportedAffixes.includes(tag))return false;
 if(id==='qty')return !!(sk.numeric.summon?.quantityEligible||sk.segments.some(s=>s.qualifiesForQuantity));
 if(id==='speed')return flyingSkills.has(sk.id);
 if(id==='reach')return sk.range>0;
 if(id==='area'){
  if(!(sk.area>0))return false;
  if(sk.id==='15B')return sk.tier>=3; // palm/finger use reach; III seal uses area
  if(sk.id==='19B')return sk.tier>=3; // main shout max(reach,area); legal area cannot exceed base reach; returnSound can
  if(sk.id==='30A')return sk.tier===4; // only judgmentShock uses area
  if(sk.id==='39A')return sk.tier>=2; // main direct uses reach; return arc etc. use area
  return true;
 }
 if(id==='dur'){
  if(sk.numeric.summon||sk.controlEffects.some(c=>c.affectedByDuration))return true;
  return sk.numeric.durationSeconds>0&&sk.segments.some(s=>['S','T'].includes(s.eventFamily)||['summonExit','orbitExit','waveExit','endingShatter','flameEnd','wallMerge'].includes(s.kind));
 }
 if(id==='dotrate')return !sk.numeric.summon&&sk.numeric.durationSeconds>0&&sk.segments.some(s=>s.eventFamily==='T');
 if(id==='summonrate')return !!sk.numeric.summon&&sk.segments.some(s=>s.eventFamily==='S');
 return false;
}
const displaySupports=new Map();
for(const sk of compiled.values()){
 const damageFamilies=[...new Set(sk.segments.filter(s=>s.coefficientPct>0&&Object.hasOwn(nameByFamily,s.eventFamily)).map(s=>s.eventFamily))];
 const specialAffixIds=Object.entries(affixTags).filter(([id,tag])=>acceptsShownAffix(sk,id,tag)).map(([id])=>id);
 const notes=[];
 if(sk.id==='02A'&&sk.tier===4)notes.push({affixId:'dur',effect:'只延後最後退場攻擊，不增加原巡軌接觸次數。'});
 if(sk.id==='19B'&&sk.tier>=3)notes.push({affixId:'area',effect:'僅回聲範圍可能增加，須超過半射程，非主聲環擴張。'});
 if(sk.id==='26B'&&sk.tier>=3)notes.push({affixId:'dur',effect:'延長可計算持傷的時間；單用合法上限不必然增加一次傷害，可與持續傷害頻率併用。'});
 displaySupports.set(sk.effectId,deepFreeze({id:sk.effectId,damageTypes:damageFamilies.map(f=>nameByFamily[f]),hasDirectDamage:damageFamilies.includes('P'),specialAffixIds,notes}));
}
// The display adapter does not include general weapon/armor effects in the
// tier-specific accessory list. Direct damage support follows each actual
// damaging family P segment, not a mixed skill's visual category.
export function skillAffixSupport(id,tier){const sk=skill(id,tier);return displaySupports.get(sk.effectId);}
const affectedFamilies=id=>[...allSkills.keys()].filter(skillId=>[1,2,3,4].some(t=>{
 const meta=skillAffixSupport(skillId,t);return id==='typ'?meta.hasDirectDamage:meta.specialAffixIds.includes(id);
}));
export const FORMAL_AFFIXES=deepFreeze(numeric.gear.detail.map(({id,kind,name,b,pool,affected})=>({id,kind,name:id==='typ'?'直擊傷害':name,base:id==='hp'?200:b,pool,cap:FORMAL_CAPS[id]??null,affected:id==='typ'||Object.hasOwn(affixTags,id)?affectedFamilies(id):affected})));
const affixMap=uniqueMap(FORMAL_AFFIXES,'affix');check(affixMap.size===19,'affix source coverage');
const tierFactors=Object.freeze([1,1.5,2,2.5]);
export const BATTLE_START=Object.freeze({hp:1150,maxHp:1150,attack:108,critChance:.05,critDamage:1.5});
export function effectiveGear(raw={},base={}){
 check(Object.entries(raw).every(([id,v])=>affixMap.has(id)&&Number.isFinite(v)&&v>=0),'illegal affix');
 const critBase=base.critChance??BATTLE_START.critChance, critDamageBase=base.critDamage??BATTLE_START.critDamage;
 check(Number.isFinite(critBase)&&critBase>=0&&Number.isFinite(critDamageBase)&&critDamageBase>=1,'invalid actor critical base');
 const totals={...Object.fromEntries(FORMAL_AFFIXES.map(({id})=>[id,raw[id]??0])),crit:critBase+(raw.crit??0),critd:critDamageBase+(raw.critd??0)};
 const effective={...totals,crit:Math.min(totals.crit,FORMAL_CAPS.crit),critd:Math.min(totals.critd,FORMAL_CAPS.critd),dodge:Math.min(totals.dodge,FORMAL_CAPS.dodge),cd:Math.min(totals.cd,FORMAL_CAPS.cd)};
 return {raw:{...raw},totals,effective};
}
export function normalDamage({attack,coefficient,global=0,type=0,enemy=0,critical=1,vulnerability=1}){return attack*coefficient*(1+global)*(1+type)*(1+enemy)*critical*vulnerability;}
export function extraQuantity(value,randomDraw){check(Number.isFinite(value)&&value>=0&&typeof randomDraw==='function','invalid quantity');const whole=Math.floor(value),frac=value-whole;return whole+(frac>0&&randomDraw()<frac?1:0);}
export function affixBaseline(id,tier,main=false){const a=affixMap.get(id);check(a&&Number.isInteger(tier)&&tier>=1&&tier<=4,'illegal affix/tier');check(main?a.pool!=='副':a.pool!=='主','illegal affix slot');return a.base*tierFactors[tier-1]*(main&&id!=='hp'?2:1);}
export function sampleAffix(id,tier,main,rng){const b=affixBaseline(id,tier,main);let z;do{z=Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng());}while(Math.abs(z)>3);return b*(1+z/12);}
const kindAlias={weapon:'W',armor:'A',accessory:'X',W:'W',A:'A',X:'X'};
// Accept existing curve-loadout slots[].selected.lines or lifecycle rolls. Reject unproven aggregate-only combat gear.
export function normalizeGear(input=[]){
 check(Array.isArray(input),'equipment must be explicit slots array');const slots=[],raw={},used=new Set();
 for(const entry of input){if(entry==null)continue;const e=entry.selected??entry;const kind=kindAlias[e.kind??entry.kind],tier=e.tier;
  check(kind&&!used.has(kind)&&Number.isInteger(tier)&&tier>=1&&tier<=4,'illegal duplicate/unknown equipment slot or tier'); used.add(kind);
  let lines=e.lines??e.rolls;
  if(!lines&&e.main&&typeof e.main==='object'&&Array.isArray(e.subs))lines=[{...e.main,main:true},...e.subs.map(x=>({...x,main:false}))];
  check(Array.isArray(lines)&&lines.length===tier+1&&lines.filter(x=>x.main===true).length===1,'equipment must have exactly one main and tier subaffixes');
  const subs=new Set(),clean=[];for(const x of lines){check(typeof x.main==='boolean','affix main flag required');const a=affixMap.get(x.id);check(a?.kind===kind,`affix ${x.id} belongs to another slot`);if(!x.main){check(!subs.has(x.id),`duplicate subaffix ${x.id}`);subs.add(x.id);}
   const baseline=affixBaseline(x.id,tier,x.main);const value=x.value??(Number.isFinite(x.q)?x.q*baseline:NaN);const eps=1e-10*Math.max(1,baseline);
   check(Number.isFinite(value)&&value>=.75*baseline-eps&&value<=1.25*baseline+eps,`affix ${x.id} outside tier roll envelope`);
   if(x.baseline!==undefined)check(Math.abs(x.baseline-baseline)<=eps,`forged affix baseline ${x.id}`);
   if(x.q!==undefined)check(Number.isFinite(x.q)&&Math.abs(x.q*baseline-value)<=eps,`affix quality conflicts ${x.id}`);
   raw[x.id]=(raw[x.id]??0)+value;clean.push({id:x.id,main:x.main,baseline,value,q:value/baseline});
  }
  const main=clean.find(x=>x.main).id;if(typeof e.main==='string')check(e.main===main,'main identity conflict');slots.push({kind,tier,main,lines:clean});
 }
 return {...effectiveGear(raw),slots};
}
const requirements=new Map();for(const line of studyText.split(/\r?\n/)){
 const m=/^\|\s*(\d\d[ABN])\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/.exec(line);if(m){const id=m[1],ax=[m[4].trim(),m[5].trim()].filter(s=>!['—','-',''].includes(s));check(!requirements.has(id),'duplicate study requirements');requirements.set(id,ax);}
}
check(requirements.size===80,'80 formal study requirement rows expected');
export const skillRequirements=deepFreeze(Object.fromEntries(requirements));
const thresholds=[0,40,120,360,1080];
const craftRank={W:'20N',A:'23N',X:'27N'};
function rankPairs(input){if(input==null)return [];if(Array.isArray(input))return input.map(s=>{if(typeof s==='string')return idTier(s);return idTier(s.id??s.effectId,s.tier);});check(typeof input==='object','ranks must be array/object');return Object.entries(input).filter(([,t])=>t!==0).map(([id,t])=>idTier(id,t));}
function recordRanks(pairs,map,what){const r={};for(const [id,t] of pairs){check(map.has(id),`unknown ${what} ${id}`);check(!Object.hasOwn(r,id),`duplicate ${what} ${id}; highest tier only`);r[id]=t;}return r;}
// Actual-learned ranks are trusted caller input snapshots; an optional old progress witness is checked exactly.
export function normalizeBuild(input={}){
 const src=input.player??input.combat??input;
 const declared=src.skills??src.ranks??{};const ranks=recordRanks(rankPairs(declared),allSkills,'active skill');
 if(src.skills&&src.ranks)check(stableJSON(ranks)===stableJSON(recordRanks(rankPairs(src.ranks),allSkills,'active skill')),'conflicting active rank fields');
 const nc=recordRanks(rankPairs(input.nonCombatRanks??src.nonCombatRanks??{}),nonCombat,'noncombat skill');
 const equipped=normalizeGear(input.equipment??input.slots??src.equipment??src.slots??[]);
 const rawInput=src.rawGear??src.gear;
 if(rawInput){const allowed=new Set(FORMAL_AFFIXES.map(x=>x.id));check(Object.entries(rawInput).every(([id,v])=>allowed.has(id)&&Number.isFinite(v)&&v>=0),'invalid historical raw gear');check(FORMAL_AFFIXES.every(({id})=>Math.abs((rawInput[id]??0)-(equipped.raw[id]??0))<1e-8),'aggregate gear lacks matching legal slot witness');}
 for(const slot of equipped.slots)check((nc[craftRank[slot.kind]]??0)>=slot.tier,`missing actual crafting tier ${craftRank[slot.kind]}`);
 const active=Object.keys(ranks).sort().map(id=>skill(id,ranks[id]));const itemIds=(src.items??[]).map(i=>typeof i==='string'?i:i.id);check(new Set(itemIds).size===itemIds.length,'duplicate item');const owned=itemIds.slice().sort().map(item);const all={...ranks,...nc};
 for(const i of owned){const same=[...allSkills.keys(),...nonCombat.keys()].filter(id=>id.startsWith(i.id.slice(0,2)));check(same.length===2&&same.every(id=>(all[id]??0)>=3),`item ${i.id} requires both actual academy ranks >=3`);}
 const witness=input.progress??src.progress;
 if(witness){const story=witness.storyByRoute,study=witness.attainedStudy;check(story&&study,'progress witness missing required fields');
  for(const [id,tier] of Object.entries(all)){check(Number.isFinite(story[id])&&story[id]>=10*tier,`story authority insufficient ${id}`);for(const a of requirements.get(id))check(Number.isFinite(study[a])&&study[a]>=thresholds[tier],`study requirement insufficient ${id}/${a}`);}
  for(const i of owned)check(Number.isFinite(story[i.id])&&story[i.id]>=40,`item fragments incomplete ${i.id}`);
 }
 const spec=src.spec??'直擊';check(['直擊','召喚','持續'].includes(spec),'invalid damage type specialization');
 const maxHp=(BATTLE_START.hp+equipped.effective.hp)*(1+equipped.effective.hpp);
 // No arbitrary HP/attack or direct-stat overrides are legal player build inputs. Historical snapshots use BATTLE_START values.
 if(src.attack!==undefined)check(src.attack===BATTLE_START.attack,'player attack override prohibited');
 if(src.hp!==undefined)check(src.hp===BATTLE_START.hp||Math.abs(src.hp-maxHp)<1e-8,'player hp override prohibited');
 if(src.maxHp!==undefined)check(Math.abs(src.maxHp-maxHp)<1e-8||src.maxHp===BATTLE_START.hp,'player maxHP override prohibited');
 return {id:'player',kind:'player',team:'player',sizeClass:'player',hp:maxHp,maxHp,attack:BATTLE_START.attack,gear:equipped.effective,rawGear:equipped.raw,equipment:equipped.slots,skills:active,items:owned,spec,ranks,nonCombatRanks:nc,entryEligible:active.some(x=>x.canDamage),progress:witness??null,progressWitnessChecked:!!witness};
}
// Observed historic legal ownership snapshots (no past victory, stage, time or result reuse).
export function adaptLegacySnapshot(input){
 if(input?.player&&Array.isArray(input.gear)&&input.ranks){
  const nc=Object.fromEntries(Object.entries(input.ranks).filter(([id,t])=>nonCombat.has(id)&&t>0));
  return normalizeBuild({...input,nonCombatRanks:nc,equipment:input.gear});
 }
 return normalizeBuild(input);
}
// Existing compact ownership capsules carry ordered 80 ranks + actual equipped pieces + original raw combat SHA.
// Recreate the old pure arithmetic byte-for-byte solely for provenance, then normalize to current legal contract.
export function adaptLegacyOwnership(provenance,rankOrder){
 const p=provenance;
 check(p&&Array.isArray(rankOrder)&&rankOrder.length===80&&new Set(rankOrder).size===80&&rankOrder.every(id=>allSkills.has(id)||nonCombat.has(id)), 'invalid legacy rankOrder');
 check(typeof p.rankCode==='string'&&/^[0-4]{80}$/.test(p.rankCode)&&Array.isArray(p.gear)&&Array.isArray(p.items),'invalid legacy ownership capsule');
 const ranks=Object.fromEntries(rankOrder.map((id,i)=>[id,Number(p.rankCode[i])]));
 const active=Object.fromEntries(rankOrder.filter(id=>allSkills.has(id)&&ranks[id]>0).map(id=>[id,ranks[id]]));
 const raw={};for(const e of p.gear){if(e==null)continue;check(Number.isInteger(e.tier)&&e.tier>=1&&e.tier<=4&&Array.isArray(e.rolls),'invalid old equip rolls');for(const line of e.rolls){const a=affixMap.get(line.id);check(a&&Number.isFinite(line.q),'invalid old affix');const v=line.q*tierFactors[e.tier-1]*(line.id==='hp'?200:a.base*(line.main?2:1));raw[line.id]=(raw[line.id]??0)+v;}}
 const player={ranks:active,items:p.items,gear:raw,spec:p.spec};
 check(typeof p.combatInputSha==='string'&&hash(JSON.stringify(player))===p.combatInputSha,'legacy ownership combat SHA mismatch');
 return adaptLegacySnapshot({player,ranks,gear:p.gear,equipLedger:p.equipLedger,crafted:p.crafted,washes:p.washes});
}
export function canEnterBattle(input){return normalizeBuild(input).entryEligible;}
export const damageSkillIds=Object.freeze([...allSkills.keys()].filter(id=>skill(id,1).canDamage));
check(damageSkillIds.length===62&&[...compiled.values()].filter(s=>s.canDamage).length===248,'formal damage eligibility 62/248');
export const defaultParams=deepFreeze({status:'replaceable research candidates, not final stage balance',scale:.07,movementBase:.12,speedMultiplier:{small:1.15,medium:1,large:.8,boss:.7},stopGap:.005,basicGap:.012,basicInterval:{small:2.6,medium:2.8,large:3.2,boss:2.8},basicCoefficient:1,step:.05,dr:[1,.5,.25,0],recovery:5,decoyHpRatio:1,playerX:.5,playerY:.85,enemySkillCooldownMultiplier:1,enemySkillDamageMultiplier:1,bossSlowFactor:.4,repulsionCellSize:.12,repulsionPasses:2,repulsionBudget:.06});
export const formalContract=deepFreeze(parsed.contract.fixed_rules);
export const catalog=deepFreeze({skills:[...compiled.values()],items:[...itemMap.values()],enemies:[...enemies.values()],nonCombat:[...nonCombat.values()],damageSkillIds,skillRequirements,sourceFiles,sourceFingerprint,counts:{activeFamilies:64,skillTiers:compiled.size,items:itemMap.size,segments:segmentCount,controlRecords:controlCount,enemies:enemies.size,enemySkillSlots:skillSlots,enemyItemSlots:itemSlots,bosses:bossStages.size}});
export function stableJSON(value){if(value===null||typeof value==='string'||typeof value==='boolean')return JSON.stringify(value);if(typeof value==='number'){check(Number.isFinite(value),'non-finite fingerprint data');return JSON.stringify(value);}if(Array.isArray(value))return '['+value.map(stableJSON).join(',')+']';check(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype,'nonplain/undefined fingerprint data');return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stableJSON(value[k])).join(',')+'}';}
export function seedFor(seed,stream='battle',key=null){check(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff,'seed must be uint32');const d=createHash('sha256').update(stableJSON([RNG_VERSION,seed,stream,key])).digest();return new DataView(d.buffer,d.byteOffset,d.byteLength).getUint32(0,true)||1;}
export function seededRandom(seed,stream='battle',key=null){let x=seedFor(seed,stream,key);return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2**32;};}
export const makeRandom=seededRandom;
// Compiler hashes actual runtime modules when all are present. A staging fingerprint cannot imply historical research cache equivalence.
export function modelFingerprint(){return hash(stableJSON({modelVersion,sourceFingerprint,hashes:runtimeCodeHashes,fingerprintStatus,RNG_VERSION}));}
export const paramsFingerprint=params=>hash(stableJSON(params));
export function inputFingerprint({player,encounter,params,seed,modelHash,mode='formal',rngVersion=RNG_VERSION}){check(modelHash===modelFingerprint(),'model fingerprint required and must match current model');check(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff,'seed required');check(params&&encounter&&player&&rngVersion===RNG_VERSION,'complete authority inputs required');return hash(stableJSON({version:modelVersion,sourceFingerprint,modelHash,player,encounter,params,seed,mode,rngVersion}));}
