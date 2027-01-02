import {assertOperation} from '../shared/ab-contract.mjs';
import {createProgressionInitialState,createCDVInitialState} from '../progression/economy.mjs';
import {copy, freshPlayerState, id, integer, invariant, migrateState, plain, validateJson, validateState, sameKeys, SCHEMA_VERSION} from './model.mjs';
export const FORMAL_NAMESPACE='wandao.player.formal.v1';
export const AB01_NAMESPACE='wandao.player.ab01b.test.v1';
export const AB02_NAMESPACE='wandao.player.ab02.test.v1';
export const CDV_NAMESPACE='wandao.player.cdv.test.v1';
// P1/P4 isolated session names use exactly the same CDV validation and
// activity authority as the original persistent CDV fixture. Never formal.
export const isCDVNamespace=namespace=>namespace===CDV_NAMESPACE||typeof namespace==='string'&&namespace.startsWith(CDV_NAMESPACE+'.session.')&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(namespace.slice(CDV_NAMESPACE.length+9));
// A newly claimed writer must never render old paid-selection UI. Finalize
// in the same atomic record as claim/recovery/import; no unload handler.
export function finalizeInterruptedEquipment(state){
 const p=state.gear.pending;if(p===null)return false;
 if(p.kind==='craft'){
  const first=p.candidates[0];invariant(first&&id(first.id)&&!Object.hasOwn(state.gear.inventory,first.id),'invalid interrupted craft candidate');
  state.gear.inventory[first.id]={...copy(first),newUnread:true};
 }else invariant(p.kind==='wash','invalid interrupted equipment selection');
 state.gear.pending=null;return true;
}
export const EXPORT_FORMAT='wandao-player-state';
const STORE='snapshot',KEY='single';
const sorted=x=>Array.isArray(x)?x.map(sorted):plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
export function canonicalJson(x){validateJson(x);return JSON.stringify(sorted(x));}
/** Corruption check only, not cryptographic authentication or anti-cheat. */
export function checksum(x){
 const bytes=new TextEncoder().encode(canonicalJson(x));let h=0x811c9dc5;
 for(const b of bytes){h^=b;h=Math.imul(h,0x01000193);}
 return (h>>>0).toString(16).padStart(8,'0');
}
const seal=(state,receipts={})=>{validateState(state);validateReceipts(receipts);const body={state:copy(state),receipts:copy(receipts)};return {body,checksum:checksum(body)};};
function validateReceipts(receipts){
 invariant(plain(receipts),'invalid receipts');for(const [k,v] of Object.entries(receipts))invariant(id(k)&&sameKeys(v,['kind','fingerprint','result'])&&id(v.kind)&&typeof v.fingerprint==='string','invalid receipt');validateJson(receipts);
}
function openSeal(sealed,{migrate=false}={}){
 invariant(sameKeys(sealed,['body','checksum'])&&sameKeys(sealed.body,['state','receipts'])&&sealed.checksum===checksum(sealed.body),'corrupt snapshot checksum');
 validateReceipts(sealed.body.receipts);
 const state=migrate?migrateState(sealed.body.state,sealed.body.receipts):validateState(copy(sealed.body.state));
 return {state,receipts:copy(sealed.body.receipts)};
}
function makeRecord(state,receipts={}){return {revision:0,fence:0,owner:null,current:seal(state,receipts),backup:null};}
function checkMeta(r){invariant(sameKeys(r,['revision','fence','owner','current','backup'])&&integer(r.revision)&&integer(r.fence)&&(r.owner===null||id(r.owner)),'corrupt save metadata');}
function snapshot(r,options){checkMeta(r);const v=openSeal(r.current,options);return {revision:r.revision,fence:r.fence,owner:r.owner,state:v.state};}
function assertWriter(r,{owner,fence,revision},checkRevision=true){checkMeta(r);invariant(id(owner)&&r.owner===owner&&fence===r.fence,'stale or non-owning writer');if(checkRevision)invariant(revision===r.revision,'revision conflict');}
function updateRecord(r,state,receipts){const current=seal(state,receipts);return {...r,revision:r.revision+1,backup:r.current,current};}
function createExport(current,scope){const payload=openSeal(current),body={format:EXPORT_FORMAT,version:SCHEMA_VERSION,scope,payload};return {...body,checksum:checksum(body)};}
export function parseExport(serialized,{expectedScope}={}){
 const e=typeof serialized==='string'?JSON.parse(serialized):copy(serialized);
 invariant(sameKeys(e,['format','version','scope','payload','checksum'])&&e.format===EXPORT_FORMAT&&[0,1,2,3,4,5,SCHEMA_VERSION].includes(e.version)&&['formal','isolated-test'].includes(e.scope)&&(!expectedScope||e.scope===expectedScope)&&sameKeys(e.payload,['state','receipts'])&&e.payload.state.version===e.version&&e.checksum===checksum({format:e.format,version:e.version,scope:e.scope,payload:e.payload}),'invalid export, checksum or namespace scope');
 validateReceipts(e.payload.receipts);return {state:migrateState(e.payload.state,e.payload.receipts),receipts:copy(e.payload.receipts)};
}
/** Pure atomic record transition, reusable by IDB and deterministic tests. */
export function commitRecord(r,request,mutator){
 const {operationId,owner,fence,revision,kind,input=null,recordReceipt=true}=request;
 assertOperation({operationId,revision,fence});invariant(id(operationId)&&id(kind)&&typeof mutator==='function','invalid transaction');
 assertWriter(r,{owner,fence,revision},false);
 const {state,receipts}=openSeal(r.current), fingerprint=checksum(input);
 if(Object.hasOwn(receipts,operationId)){
  const previous=receipts[operationId];invariant(previous.kind===kind&&previous.fingerprint===fingerprint,'operation ID reused with different input');
  return {record:r,result:copy(previous.result),duplicate:true};
 }
 assertWriter(r,{owner,fence,revision});
 // A paid selection blocks ordinary gameplay even if a caller bypasses UI.
 invariant(!state.gear.pending||['equipment-choice','clock','sleep-ack'].includes(kind),'請先完成裝備選擇');
 invariant(recordReceipt||['clock','location'].includes(kind),'durable receipt required for this operation');
 const result=mutator(state);
 invariant(!(result&&typeof result.then==='function'),'async mutator prohibited');validateJson(result??null);validateState(state);
 if(recordReceipt)receipts[operationId]={kind,fingerprint,result:copy(result??null)};
 const updated=updateRecord(r,state,receipts);return {record:updated,result:copy(result??null),duplicate:false};
}
/** Real browser IndexedDB implementation. A read/write transaction serializes all writes including writer takeover.
 * No fake localStorage fallback. DB names MUST be explicit; the AB01 tool calls the isolated test name.
 */
export async function openPlayerRepository({namespace,indexedDB=globalThis.indexedDB,initialState,initialExport,requireMissing=false}={}){
 invariant(id(namespace)&&(namespace===FORMAL_NAMESPACE||(namespace.startsWith('wandao.player.')&&namespace.includes('.test.'))),'explicit formal or isolated test DB namespace required');
 const scope=namespace===FORMAL_NAMESPACE?'formal':'isolated-test';
 // Load the authoritative catalogue only when opening a progression save;
 // legacy workshop routes do not need the battle catalogue on boot.
 const progressionValidator=(namespace===FORMAL_NAMESPACE||isCDVNamespace(namespace))?(await import('../progression/acquisition.mjs')).validateProgressionState:null;
 const equipmentModule=progressionValidator?await import('../progression/equipment.mjs'):null;
 const appearanceValidator=progressionValidator?(await import('../main-city/appearance-authority.mjs')).validateAppearanceState:null;
 const verifyProgression=s=>{progressionValidator(s);equipmentModule.validateEquipmentState(s);appearanceValidator(s);};
 const identity=s=>{
  if(namespace===AB02_NAMESPACE)invariant(s.settings.explorationFixture==='ab02-v1'&&!s.settings.progressionFixture,'not an AB-02 exploration save');
  if(isCDVNamespace(namespace)){invariant(s.settings.progressionFixture==='cdv-v1'&&!s.settings.explorationFixture,'not a CDV progression save');verifyProgression(s);}
  if(namespace===FORMAL_NAMESPACE){invariant(!s.settings.explorationFixture&&!s.settings.progressionFixture,'isolated fixture cannot enter formal save');verifyProgression(s);}
  return s;
 };
 invariant(initialExport===undefined||namespace===FORMAL_NAMESPACE,'initial export only permitted for formal entry');
 const imported=initialExport===undefined?null:parseExport(initialExport,{expectedScope:'formal'});if(imported){identity(imported.state);finalizeInterruptedEquipment(imported.state);identity(imported.state);}
 const defaultInitial=(now=Date.now(),location)=>namespace===FORMAL_NAMESPACE?createProgressionInitialState(now,location):isCDVNamespace(namespace)?createCDVInitialState(now,location?{location}:{}):freshPlayerState(now,location);
 const initial=()=>{const state=copy(initialState??defaultInitial());if(namespace===AB02_NAMESPACE)state.settings.explorationFixture='ab02-v1';identity(state);finalizeInterruptedEquipment(state);return identity(state);};
 invariant(indexedDB&&typeof indexedDB.open==='function','IndexedDB unavailable');
 const db=await new Promise((resolve,reject)=>{
  let blocked=false;const req=indexedDB.open(namespace,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
  req.onsuccess=()=>{if(blocked)req.result.close();else resolve(req.result)};req.onerror=()=>reject(req.error??new Error('IndexedDB open failed'));req.onblocked=()=>{blocked=true;reject(new Error('IndexedDB open blocked'));};
 });
 let closed=false;db.onversionchange=()=>{closed=true;db.close();};
 // A failure injection callback is ONLY usable in non-formal namespace explicitly designated .test.
 let faultHook=null;
 const atomic=(mode,fn)=>new Promise((resolve,reject)=>{
  if(closed){reject(new Error('repository closed'));return;}
  let tx,answer,error;
  try{tx=db.transaction(STORE,mode);}catch(e){reject(e);return;}
  tx.oncomplete=()=>resolve(answer);tx.onerror=()=>reject(error??tx.error??new Error('transaction failed'));tx.onabort=()=>reject(error??tx.error??new Error('transaction aborted'));
  const store=tx.objectStore(STORE),get=store.get(KEY);
  get.onsuccess=()=>{
   try{
    const current=get.result??null;
    if(mode==='readwrite')faultHook?.('before-write',tx);
    const next=fn(current);
    answer=next.result;
    if(mode==='readwrite'&&next.write){store.put(next.record,KEY);faultHook?.('after-put-before-complete',tx);}
   }catch(e){error=e;try{tx.abort();}catch{}}
  };get.onerror=()=>{error=get.error;try{tx.abort();}catch{}};
 });
 try{
 await atomic('readwrite',r=>{
  if(r!==null){
   invariant(!imported&&!requireMissing,'existing formal save; initial creation cannot overwrite it');
   // Version migration is atomic and preserves the verified previous snapshot.
   if([0,1,2,3,4,5].includes(r.current?.body?.state?.version)){
    try{checkMeta(r);const migrated=openSeal(r.current,{migrate:true});const next={...updateRecord(r,identity(migrated.state),migrated.receipts),fence:r.fence+1,owner:null};return {write:true,record:next,result:true};}catch{/* retain corrupted/unsupported source for explicit recovery */}
   }
   return {write:false,result:true};
  }
  const next=imported?makeRecord(imported.state,imported.receipts):makeRecord(initial());return {write:true,record:next,result:true};
 });
 }catch(e){db.close();throw e;}
 const read=()=>atomic('readonly',r=>{const v=snapshot(r);identity(v.state);return {result:v};});
 const claim=(owner,{takeover=false}={})=>atomic('readwrite',r=>{
  invariant(id(owner),'invalid writer ID');checkMeta(r);const {state,receipts}=openSeal(r.current);identity(state);invariant(r.owner===null||r.owner===owner||takeover,'another writer owns the save; explicit takeover required');
  const recovered=finalizeInterruptedEquipment(state);
  const next={...(recovered?updateRecord(r,identity(state),receipts):r),fence:r.fence+1,owner};return {write:true,record:next,result:snapshot(next)};
 });
 const release=({owner,fence})=>atomic('readwrite',r=>{
  assertWriter(r,{owner,fence},false);const next={...r,owner:null};return {write:true,record:next,result:true};
 });
 const commit=async(request,mutator)=>{
  const value=await atomic('readwrite',r=>{
   const c=commitRecord(r,request,s=>{const result=mutator(s);identity(s);return result;});
   return {write:!c.duplicate,record:c.record,result:{...snapshot(c.record),duplicate:c.duplicate,result:c.result}};
  });
  // Simulates UI response loss after the data is durable; duplicate retry returns saved receipt.
  faultHook?.('after-commit',null);
  return value;
 };
 // If the browser loses the completion response *after* a durable commit,
 // resolve only the exact original receipt under the original owning fence.
 // This read never runs the mutator or writes the record.
 const readReceipt=request=>atomic('readonly',r=>{
  assertOperation(request);invariant(id(request.operationId)&&id(request.kind),'invalid receipt request');assertWriter(r,request,false);
  const {receipts}=openSeal(r.current);if(!Object.hasOwn(receipts,request.operationId))return {result:null};
  const receipt=receipts[request.operationId];
  invariant(receipt.kind===request.kind&&receipt.fingerprint===checksum(request.input??null),'operation ID reused with different input');
  return {result:{...snapshot(r),duplicate:true,result:copy(receipt.result)}};
 });
 const exportSave=()=>atomic('readonly',r=>{checkMeta(r);identity(openSeal(r.current).state);return {result:JSON.stringify(createExport(r.current,scope),null,2)};});
 const replace=(request,next)=>atomic('readwrite',r=>{
  assertWriter(r,request);invariant(!openSeal(r.current).state.gear.pending,'請先完成裝備選擇');
  // Fence advances to invalidate all callbacks from the replaced state even in same tab.
  const updated={...updateRecord(r,next.state,next.receipts),fence:r.fence+1};
  return {write:true,record:updated,result:snapshot(updated)};
 });
 const importSave=(request,serialized)=>{const next=parseExport(serialized,{expectedScope:scope});identity(next.state);finalizeInterruptedEquipment(next.state);identity(next.state);return replace(request,next);};
 const reset=(request,now,location,{testInitialState,formalGender}={})=>{invariant(formalGender===undefined||namespace===FORMAL_NAMESPACE&&['male','female'].includes(formalGender),'invalid formal character selection');invariant(!testInitialState||namespace.includes('.test.'),'custom reset state forbidden');const state=testInitialState?validateState(copy(testInitialState)):defaultInitial(now,location);if(namespace===AB02_NAMESPACE)state.settings.explorationFixture='ab02-v1';if(formalGender!==undefined)state.settings.exploreGender=formalGender;return replace(request,{state:identity(state),receipts:{}});};
 const recoverBackup=({owner,fence,revision},{validate=()=>{}}={})=>atomic('readwrite',r=>{
  assertWriter(r,{owner,fence,revision});invariant(r.backup!==null,'no backup available');
  const backup=openSeal(r.backup,{migrate:true});identity(backup.state);finalizeInterruptedEquipment(backup.state);identity(backup.state);validate(backup.state);
  // Keep backup verified. Do not save corrupted current as a backup.
  const updated={...r,revision:r.revision+1,fence:r.fence+1,current:seal(backup.state,backup.receipts),backup:r.backup};
  return {write:true,record:updated,result:snapshot(updated)};
 });
 const status=()=>atomic('readonly',r=>{
  checkMeta(r);let currentOK=true,backupOK=false;try{identity(openSeal(r.current).state)}catch{currentOK=false}try{if(r.backup){identity(openSeal(r.backup,{migrate:true}).state);backupOK=true}}catch{}
  return {result:{owner:r.owner,fence:r.fence,revision:r.revision,currentOK,backupOK}};
 });
 // A corrupt current cannot be claimed normally. Recovery is explicit, and a valid previous snapshot is mandatory.
 const claimRecovery=owner=>atomic('readwrite',r=>{
  invariant(id(owner),'invalid recovery owner');checkMeta(r);invariant(r.backup!==null,'no recoverable backup');identity(openSeal(r.backup,{migrate:true}).state);
  const next={...r,owner,fence:r.fence+1};return {write:true,record:next,result:{owner,fence:next.fence,revision:next.revision}};
 });
 // User-confirmed external recovery when the current save is corrupt, even if no internal backup survives.
 // Validate the export before opening a write transaction; never auto-reset or silently destroy a readable save.
 const restoreExternal=(owner,serialized,{validate=()=>{}}={})=>{
  invariant(id(owner),'invalid recovery owner');const next=parseExport(serialized,{expectedScope:scope});identity(next.state);finalizeInterruptedEquipment(next.state);identity(next.state);validate(next.state);
  return atomic('readwrite',r=>{
   let valid=true;try{validate(identity(snapshot(r).state))}catch{valid=false}
   invariant(!valid,'current valid; use ordinary import');
   let backup=null;try{if(r?.backup){identity(openSeal(r.backup,{migrate:true}).state);backup=r.backup}}catch{}
   const updated={revision:integer(r?.revision)?r.revision+1:0,fence:integer(r?.fence)?r.fence+1:1,owner,current:seal(next.state,next.receipts),backup};
   return {write:true,record:updated,result:snapshot(updated)};
  });
 };
 const repo={namespace,scope,read,claim,release,commit,readReceipt,exportSave,importSave,reset,recoverBackup,status,claimRecovery,restoreExternal,close(){closed=true;db.close();}};
 if(namespace.includes('.test.'))repo.setFaultHook=fn=>{invariant(fn===null||typeof fn==='function','invalid fault hook');faultHook=fn;};
 return repo;
}

/** Observe a pre-existing save without creating a player state or claiming a writer. */
export async function peekPlayerRepository(namespace,indexedDB=globalThis.indexedDB){
 if(!indexedDB?.open)return null;
 return new Promise((resolve,reject)=>{
  let missing=false,req=indexedDB.open(namespace);
  req.onupgradeneeded=()=>{missing=true;req.transaction.abort();};
  req.onerror=()=>missing?resolve(null):reject(req.error??new Error('save inspection failed'));
  req.onblocked=()=>reject(new Error('save inspection blocked'));
  req.onsuccess=()=>{
   const db=req.result;
   try{
    if(!db.objectStoreNames.contains(STORE)){db.close();resolve(null);return;}
    const tx=db.transaction(STORE,'readonly'),get=tx.objectStore(STORE).get(KEY);
    get.onsuccess=()=>{try{resolve(get.result?snapshot(get.result,{migrate:true}):null);}catch(error){reject(error);}};
    get.onerror=()=>reject(get.error);
    tx.oncomplete=tx.onabort=()=>db.close();
   }catch(error){db.close();reject(error);}
  };
 });
}

export async function needsExplorationRecovery(indexedDB=globalThis.indexedDB){
 try{const snapshot=await peekPlayerRepository(AB02_NAMESPACE,indexedDB);return !!(snapshot?.state.activity||snapshot?.state.time.sleepNotice);}
 catch(error){return !['SecurityError','InvalidStateError','NotSupportedError'].includes(error?.name);}
}


export async function needsCDVRecovery(indexedDB=globalThis.indexedDB){
 try{const snapshot=await peekPlayerRepository(CDV_NAMESPACE,indexedDB);return !!(snapshot?.state.activity||snapshot?.state.time.sleepNotice);}
 catch(error){return !['SecurityError','InvalidStateError','NotSupportedError'].includes(error?.name);}
}
