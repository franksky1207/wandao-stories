import {ACTIVITY_TYPES, DIRECTIONS, stableId, locationRef} from '../shared/ab-contract.mjs';
export {ACTIVITY_TYPES};
/** AB-01B: isolated-capable, versioned on-device player state. No gameplay adapter is wired here. */
export const SCHEMA_VERSION=2;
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
 gear:{inventory:{},equipped:{weapon:null,armor:null,accessory:null}},appearance:{residences:['residence-00'],outfits:['initial'],residenceId:'residence-00',outfitId:'initial'},
 collections:{},tasks:{},contest:{q:record(CONTEST_KEYS,24),used:[],trophies:{}},battle:{cleared:0,successesToday:0},
 quotas:{story:{points:100,remainingMs:QUOTA_MS},study:{points:100,remainingMs:QUOTA_MS}},
 time:{wallMs:now,day:dayKey(now),lastResetDay:dayKey(now),covered:[],untrusted:[],dayLedger:[[dayKey(now),dayKey(now)+1]],sleepNotice:null,anomaly:null},activity:null,activityIds:{},settings:{}};
}
export function validateActivity(a){
 invariant(sameKeys(a,['id','type','startDay','payload','returnPoint'])&&id(a.id)&&ACTIVITY_TYPES.includes(a.type)&&integer(a.startDay),'invalid activity');
 invariant(plain(a.payload),'invalid activity payload');validateJson(a.payload);validateLocation(a.returnPoint);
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
 invariant(sameKeys(s.gear,['inventory','equipped'])&&plain(s.gear.inventory)&&sameKeys(s.gear.equipped,['weapon','armor','accessory'])&&Object.values(s.gear.equipped).every(v=>v===null||(id(v)&&Object.hasOwn(s.gear.inventory,v))),'invalid gear references');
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
 
 return s;
}
export function spendQuota(q,n,{saturate=false}={}){
 invariant(integer(n,1),'invalid quota spend');invariant(q.points>0&&(saturate||q.points>=n),'insufficient quota');
 q.points=Math.max(0,q.points-n);return q.points;
}
/** No silent fallback: invoke an explicit migration on supported versions only. */
export function migrateState(raw){
 invariant(plain(raw),'invalid save');
 if(raw.version===SCHEMA_VERSION)return validateState(copy(raw));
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
  return validateState(migrated);
 }
 throw new Error('unsupported save version');
}
