import {ACTIVITY_TYPES, DIRECTIONS, stableId, locationRef} from '../shared/ab-contract.mjs';
export {ACTIVITY_TYPES};
/** AB-01B: isolated-capable, versioned on-device player state. No gameplay adapter is wired here. */
import {newDiscoveries,validateDiscoveries,migrateMuseum,newHelpSeen,validateHelpSeen} from './discovery.mjs';
export const SCHEMA_VERSION=6;
export const QUOTA_MAX=100;
export const QUOTA_MS=600000;
export const AXES=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
export const MATERIAL_KEYS=['岩芯鋼','韌藤絲','隕晶砂','幻獸鱗','護苔絮','耐蝕鹽','偏光片','定彩粉','承紋坯','定相砂','映靈露'];
// String form of OFFICIAL_CONTESTS[*].id (not display artId or old rotation index).
export const CONTEST_KEYS=Array.from({length:13},(_,i)=>String(i));
export const RESOURCE_KEYS=['gold',...MATERIAL_KEYS];
// Gold is integral; materials use exact quarters (e.g. 5 × 0.75 = 3.75).
// Balances stay in player-facing units, not hidden multiplied display values.
export const resourceUnitScale=k=>k==='gold'?1:4;
export function validResourceAmount(key,value){
 return RESOURCE_KEYS.includes(key)&&Number.isFinite(value)&&value>=0&&Number.isSafeInteger(value*resourceUnitScale(key));
}

export const copy=x=>structuredClone(x);
export function invariant(ok,message){if(!ok)throw new Error(message)}
export const integer=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
export const id=x=>typeof x==='string'&&x.trim().length>=1&&x.length<=200&&!/[\u0000-\u001f]/u.test(x)&&x!=='__proto__'&&x!=='constructor'&&x!=='prototype';
export const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
export const sameKeys=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const record=(keys,value)=>Object.fromEntries(keys.map(k=>[k,typeof value==='function'?value(k):value]));
export const dayKey=ms=>Math.floor((ms+3*3600000)/86400000); // UTC+8 05:00, fixed offset
export function makeLocation(mapId='radial',x=768,y=490,direction='down',sceneId=null){
 const l={mapId,sceneId,x,y,direction};validateLocation(l);return l;
}
export function validateLocation(x){
 invariant(sameKeys(x,['mapId','sceneId','x','y','direction'])&&id(x.mapId)&&(x.sceneId===null||id(x.sceneId))&&Number.isFinite(x.x)&&Number.isFinite(x.y)&&DIRECTIONS.includes(x.direction),'invalid location');
 locationRef(x);return x;
}
export function validateJson(x,depth=0){
 invariant(depth<=30,'data nesting exceeds limit');
 if(x===null||typeof x==='string'||typeof x==='boolean')return;
 if(typeof x==='number'){invariant(Number.isFinite(x)&&Math.abs(x)<=Number.MAX_SAFE_INTEGER,'invalid numeric value');return;}
 if(Array.isArray(x)){invariant(x.length<=100000,'array too large');for(const v of x)validateJson(v,depth+1);return;}
 invariant(plain(x),'not JSON-compatible data');
 for(const [k,v] of Object.entries(x)){invariant(id(k),'unsafe key');validateJson(v,depth+1);}
}
function validateQuota(q){invariant(sameKeys(q,['points','remainingMs'])&&integer(q.points,0,QUOTA_MAX)&&integer(q.remainingMs,1,QUOTA_MS)&&(q.points!==QUOTA_MAX||q.remainingMs===QUOTA_MS),'invalid quota');}
export function freshPlayerState(now=Date.now(),location=makeLocation()){
 invariant(integer(now),'invalid initial time');validateLocation(location);
 return {version:SCHEMA_VERSION,location:copy(location),abilities:record(AXES,0),skills:{},fragments:{},items:[],
 resources:record(RESOURCE_KEYS,0),production:{rates:record(RESOURCE_KEYS,0),remainder:record(RESOURCE_KEYS,0)},
 gear:{inventory:{},equipped:{weapon:null,armor:null,accessory:null},pending:null},appearance:{residences:['residence-00'],outfits:['initial'],residenceId:'residence-00',outfitId:'initial'},
 collections:{discovered:newDiscoveries(),actions:{version:1,ordered:[],selected:null},trackedTask:null,studyPlan:null,studySummary:null},tasks:{},contest:{q:record(CONTEST_KEYS,24),used:[],trophies:{}},battle:{cleared:0,successesToday:0},
 quotas:{story:{points:100,remainingMs:QUOTA_MS},study:{points:100,remainingMs:QUOTA_MS}},
 time:{wallMs:now,day:dayKey(now),lastResetDay:dayKey(now),covered:[],untrusted:[],dayLedger:[[dayKey(now),dayKey(now)+1]],sleepNotice:null,anomaly:null},activity:null,activityIds:{},settings:{helpSeen:newHelpSeen()}};
}
export function validateActivity(a){
 invariant(sameKeys(a,['id','type','startDay','payload','returnPoint'])&&id(a.id)&&ACTIVITY_TYPES.includes(a.type)&&integer(a.startDay),'invalid activity');
 invariant(plain(a.payload),'invalid activity payload');validateJson(a.payload);validateLocation(a.returnPoint);
}
const validRef=x=>sameKeys(x,['kind','id'])&&['task','study'].includes(x.kind)&&id(x.id);
const validAxes=x=>sameKeys(x,AXES)&&Object.values(x).every(v=>integer(v));
const validTargets=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
export function validateActionCollections(s){
 const c=s.collections,a=c.actions,p=c.studyPlan,m=c.studySummary;
 invariant(sameKeys(a,['version','ordered','selected'])&&a.version===1&&Array.isArray(a.ordered)&&a.ordered.every(validRef),'invalid action collection');
 const keys=a.ordered.map(x=>x.kind+':'+x.id);
 invariant(new Set(keys).size===keys.length,'duplicated action');
 invariant(a.selected===null||((sameKeys(a.selected,['kind','id'])||sameKeys(a.selected,['kind','id','actionKey']))&&['task','study'].includes(a.selected.kind)&&id(a.selected.id)&&keys.includes(a.selected.kind+':'+a.selected.id)&&(!Object.hasOwn(a.selected,'actionKey')||(a.selected.kind==='task'&&typeof a.selected.actionKey==='string'&&a.selected.actionKey.length>0&&a.selected.actionKey.length<=2048))),'invalid selected action');
 invariant(c.trackedTask===null||c.trackedTask===undefined||id(c.trackedTask),'invalid tracked task');
 const studies=a.ordered.filter(x=>x.kind==='study');
 invariant((p===null&&studies.length===0)||(plain(p)&&studies.length===1&&studies[0].id===p.id),'study action does not match plan');
 if(p!==null){
  invariant(sameKeys(p,['id','segments','done','activeBatchId','cancelAfterBatch','status','beforeAbilities','greatCount','gains','newTargets'])&&id(p.id)&&Array.isArray(p.segments)&&p.segments.length>0&&p.segments.length<=QUOTA_MAX&&p.segments.every(x=>sameKeys(x,['academyId','count'])&&/^(0[1-9]|[1-3][0-9]|40)$/.test(x.academyId)&&integer(x.count,1,QUOTA_MAX)),'invalid study plan');
  const total=p.segments.reduce((n,x)=>n+x.count,0);
  invariant(integer(total,1,QUOTA_MAX)&&integer(p.done,0,total-1)&&integer(p.greatCount,0,p.done)&&validAxes(p.beforeAbilities)&&validAxes(p.gains)&&validTargets(p.newTargets)&&typeof p.cancelAfterBatch==='boolean'&&['running','paused'].includes(p.status),'invalid study plan progress');
  invariant(p.activeBatchId===null||id(p.activeBatchId),'invalid plan batch');
  if(p.activeBatchId!==null)invariant(s.activity?.type==='study'&&s.activity.id===p.activeBatchId&&s.activity.payload.studyPlanId===p.id,'plan batch missing');
  else invariant(!p.cancelAfterBatch,'invalid plan cancellation');
 }
 if(s.activity?.type==='study'&&s.activity.payload.studyPlanId)invariant(p?.id===s.activity.payload.studyPlanId&&p.activeBatchId===s.activity.id,'orphaned plan batch');
 if(m!==null)invariant(sameKeys(m,['id','status','done','total','gains','greatCount','newTargets'])&&id(m.id)&&['completed','cancelled'].includes(m.status)&&integer(m.total,1,QUOTA_MAX)&&integer(m.done,0,m.total)&&(m.status!=='completed'||m.done===m.total)&&integer(m.greatCount,0,m.done)&&validAxes(m.gains)&&validTargets(m.newTargets),'invalid study summary');
 return s;
}
function migrateActions(s){
 invariant(plain(s.collections)&&plain(s.tasks),'invalid legacy collections/tasks');
 const prior=s.collections.trackedTask??null;invariant(prior===null||id(prior),'invalid legacy tracked task');
 const ordered=[];
 // AB02 isolated predecessor does not contain the formal progression domain.
 if(!s.settings?.explorationFixture){
  for(const [taskId,t] of Object.entries(s.tasks))if(t?.accepted===true&&t.completed!==true)ordered.push({kind:'task',id:taskId});
  if(prior&&!s.tasks[prior]?.completed&&!ordered.some(x=>x.id===prior))ordered.push({kind:'task',id:prior});
 }
 const selected=ordered.some(x=>x.id===prior)?{kind:'task',id:prior}:null;
 s.collections.actions={version:1,ordered,selected};
 s.collections.trackedTask=selected?.id??null;
 s.collections.studyPlan=null;s.collections.studySummary=null;
 return s;
}
export function validateState(s){
 validateJson(s);
 invariant(sameKeys(s,Object.keys(freshPlayerState(0)))&&s.version===SCHEMA_VERSION,'unsupported or invalid state version');
 validateLocation(s.location);
 invariant(sameKeys(s.abilities,AXES)&&Object.values(s.abilities).every(v=>integer(v)),'invalid abilities');
 invariant(plain(s.skills)&&Object.values(s.skills).every(v=>integer(v,1,4)),'invalid skill rank');
 invariant(plain(s.fragments)&&Object.values(s.fragments).every(v=>integer(v,0,4)),'invalid fragment count');
 invariant(Array.isArray(s.items)&&s.items.every(id)&&new Set(s.items).size===s.items.length,'invalid items');
 invariant(sameKeys(s.resources,RESOURCE_KEYS)&&RESOURCE_KEYS.every(k=>validResourceAmount(k,s.resources[k])),'invalid resources');
 invariant(sameKeys(s.production,['rates','remainder'])&&sameKeys(s.production.rates,RESOURCE_KEYS)&&Object.values(s.production.rates).every(v=>integer(v))&&sameKeys(s.production.remainder,RESOURCE_KEYS)&&Object.values(s.production.remainder).every(v=>integer(v,0,3599999)),'invalid production');
 invariant(sameKeys(s.gear,['inventory','equipped','pending'])&&plain(s.gear.inventory)&&sameKeys(s.gear.equipped,['weapon','armor','accessory'])&&Object.values(s.gear.equipped).every(v=>v===null||(id(v)&&Object.hasOwn(s.gear.inventory,v)))&& (s.gear.pending===null||plain(s.gear.pending)),'invalid gear references');
 if(s.gear.pending!==null){const p=s.gear.pending;invariant(sameKeys(p,['id','kind','cost','lockedLineIds','originalId','originalRevision','candidates'])&&id(p.id)&&['craft','wash'].includes(p.kind)&&plain(p.cost)&&Object.entries(p.cost).every(([k,v])=>validResourceAmount(k,v)&&v>0)&&Array.isArray(p.lockedLineIds)&&p.lockedLineIds.every(id)&&Array.isArray(p.candidates)&&p.candidates.length>=2&&p.candidates.length<=3&&!s.activity,'invalid structural equipment selection');}
 invariant(sameKeys(s.appearance,['residences','outfits','residenceId','outfitId'])&&['residences','outfits'].every(k=>Array.isArray(s.appearance[k])&&s.appearance[k].every(id)&&new Set(s.appearance[k]).size===s.appearance[k].length)&&s.appearance.residences.includes(s.appearance.residenceId)&&s.appearance.outfits.includes(s.appearance.outfitId),'invalid appearance');
 invariant(plain(s.collections)&&plain(s.tasks)&&plain(s.settings),'invalid collections/tasks/settings');
 invariant(sameKeys(s.contest,['q','used','trophies'])&&sameKeys(s.contest.q,CONTEST_KEYS)&&Object.values(s.contest.q).every(v=>Number.isFinite(v)&&v>=24)&&Array.isArray(s.contest.used)&&s.contest.used.every(k=>CONTEST_KEYS.includes(k))&&new Set(s.contest.used).size===s.contest.used.length&&plain(s.contest.trophies),'invalid contest progress');
 invariant(sameKeys(s.battle,['cleared','successesToday'])&&integer(s.battle.cleared,0,200)&&integer(s.battle.successesToday,0,10),'invalid battle progress');
 invariant(sameKeys(s.quotas,['story','study']),'invalid quota pools');validateQuota(s.quotas.story);validateQuota(s.quotas.study);
 invariant((sameKeys(s.time,['wallMs','day','lastResetDay','covered','dayLedger','sleepNotice','anomaly'])||sameKeys(s.time,['wallMs','day','lastResetDay','covered','dayLedger','sleepNotice','anomaly','untrusted']))&&integer(s.time.wallMs)&&integer(s.time.day)&&integer(s.time.lastResetDay)&&s.time.day<=s.time.lastResetDay,'invalid time cursor');
 invariant(s.time.sleepNotice===null||(sameKeys(s.time.sleepNotice,['from','to'])&&integer(s.time.sleepNotice.from)&&integer(s.time.sleepNotice.to)&&s.time.sleepNotice.to-s.time.sleepNotice.from>=259200000),'invalid sleep notice');
 invariant(s.time.anomaly===null||(sameKeys(s.time.anomaly,['from','to','reason'])&&integer(s.time.anomaly.from)&&integer(s.time.anomaly.to)&&['backward','clock-drift'].includes(s.time.anomaly.reason)),'invalid clock anomaly');
 // Earlier v1 snapshots are migrated; advanceTime initializes the optional quarantine on next write.
 for(const list of [s.time.covered,s.time.dayLedger,...(Object.hasOwn(s.time,'untrusted')?[s.time.untrusted]:[])]){
  invariant(Array.isArray(list)&&list.every((r,i)=>Array.isArray(r)&&r.length===2&&integer(r[0])&&integer(r[1])&&r[0]<r[1]&&(!i||list[i-1][1]<r[0])),'invalid elapsed interval ledger');
 }
 invariant(plain(s.activityIds)&&Object.values(s.activityIds).every(v=>v===true),'invalid activity ID ledger');
 if(s.activity!==null){validateActivity(s.activity);invariant(Object.hasOwn(s.activityIds,s.activity.id),'active ID not reserved');}
 validateActionCollections(s);validateDiscoveries(s.collections.discovered);validateHelpSeen(s.settings.helpSeen);
 return s;
}
export function spendQuota(q,n,{saturate=false}={}){
 invariant(integer(n,1),'invalid quota spend');invariant(q.points>0&&(saturate||q.points>=n),'insufficient quota');
 q.points=Math.max(0,q.points-n);return q.points;
}
function migrateEquipment(s){
 // Prior schemas had no paid candidate transaction. Preserve inventory and
 // equipped IDs exactly; reject an unrecognized legacy pending payload.
 invariant(plain(s.gear)&&(!Object.hasOwn(s.gear,'pending')||s.gear.pending===null),'invalid legacy equipment transaction');
 s.gear.pending=null;return s;
}
// v5 adds only a presentation flag. Existing owned pieces are not suddenly
// new; a paid unfinished craft still grants a genuinely new piece on recovery.
// Old wash candidates preserve the already-owned original's read status.
function migrateEquipmentUnread(s){
 invariant(plain(s.gear?.inventory),'invalid legacy equipment inventory');
 for(const item of Object.values(s.gear.inventory)){invariant(plain(item),'invalid legacy equipment item');item.newUnread=false;}
 const p=s.gear.pending;
 if(p!==null){
  invariant(plain(p)&&['craft','wash'].includes(p.kind)&&Array.isArray(p.candidates),'invalid legacy equipment selection');
  for(const item of p.candidates){invariant(plain(item),'invalid legacy equipment candidate');item.newUnread=p.kind==='craft';}
 }
 return s;
}
/** No silent fallback: invoke an explicit migration on supported versions only. */
export function migrateState(raw,receipts={}){
 invariant(plain(raw),'invalid save');
 if(raw.version===SCHEMA_VERSION)return validateState(copy(raw));
 if(raw.version===5){const migrated=copy(raw);migrated.version=SCHEMA_VERSION;return validateState(migrateMuseum(migrated,receipts));}
 if(raw.version===4){const migrated=copy(raw);migrated.version=SCHEMA_VERSION;return validateState(migrateMuseum(migrateEquipmentUnread(migrated),receipts));}
 if(raw.version===3){const migrated=copy(raw);migrated.version=SCHEMA_VERSION;return validateState(migrateMuseum(migrateEquipmentUnread(migrateEquipment(migrated)),receipts));}
 if(raw.version===2){const migrated=copy(raw);migrated.version=SCHEMA_VERSION;return validateState(migrateMuseum(migrateEquipmentUnread(migrateEquipment(migrateActions(migrated))),receipts));}
 // Explicit synthetic predecessor contract for migration testing, not an import of any legacy workshop.
 // v0 lacked elapsed coverage/day ledger and activity-ID history; preserve all existing fields,
 // resume from its committed time anchor, and conservatively mark the old processed day range.
 if(raw.version===0||raw.version===1){
  const migrated=copy(raw);migrated.version=SCHEMA_VERSION;
  if(!Object.hasOwn(migrated,'activityIds'))migrated.activityIds=migrated.activity?{[migrated.activity.id]:true}:{};
  if(plain(migrated.time)){
   migrated.time.covered??=[];
   migrated.time.dayLedger??=[[migrated.time.day,migrated.time.lastResetDay+1]];
  }
  // v0/v1 accrued whole-resource balances plus a fractional numerator
  // (denominator 3,600,000). Convert the numerator to quarter units,
  // releasing any already accrued quarters without losing the remainder.
  invariant(sameKeys(migrated.resources,RESOURCE_KEYS)&&sameKeys(migrated.production?.remainder,RESOURCE_KEYS)&&RESOURCE_KEYS.every(k=>integer(migrated.resources[k])&&integer(migrated.production.remainder[k],0,3599999)),'invalid legacy resource balance');
  for(const key of RESOURCE_KEYS){
   const scale=BigInt(resourceUnitScale(key));
   const n=BigInt(migrated.production.remainder[key])*scale;
   const ticks=BigInt(migrated.resources[key])*scale+n/3600000n;
   invariant(ticks<=BigInt(Number.MAX_SAFE_INTEGER),'legacy resource precision overflow');
   migrated.resources[key]=Number(ticks)/Number(scale);
   migrated.production.remainder[key]=Number(n%3600000n);
  }
  return validateState(migrateMuseum(migrateEquipmentUnread(migrateEquipment(migrateActions(migrated))),receipts));
 }
 throw new Error('unsupported save version');
}
