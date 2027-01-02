import {advanceTime,acknowledgeSleep} from './time.mjs';
import {parseExport,AB02_NAMESPACE,isCDVNamespace,finalizeInterruptedEquipment} from './repository.mjs';
import {movePlayer,recoverAfterReload,interruptActivity} from './activities.mjs';
import {copy, invariant,validateLocation,id} from './model.mjs';
const randomId=()=>globalThis.crypto.randomUUID();
/** One owning time/save service; future gameplay adapters send domain commands here.
 * This class does not mount/alter official player UI. Inject clocks and event target for reproducible tests.
 * On unexpected browser close, last committed snapshot remains authoritative; no unload dependency.
 */
export function createPlayerService({repo,owner=randomId(),wallNow=()=>Date.now(),monoNow=()=>performance.now(),
 documentRef=globalThis.document,windowRef=globalThis.window,checkpointMs=10000,locationDebounceMs=1000,
 autoSample=true,onChange=()=>{},onError=()=>{},validateSave=()=>{},resetState,recoverState}={}){
 invariant(repo&&id(owner),'invalid player service');
 let started=false,view=null,lastMono=null,hidden=!!documentRef?.hidden,queue=Promise.resolve(),timer=null,locationTimer=null,position=null,closed=false,recoveryStatus=null,writerFence=null;
 const publish=next=>{
  view=next;
  // A debounce queued while a craft commit was in flight cannot move the
  // player once the candidate is durable. Drop it before rendering.
  if(next.state.gear.pending){position=null;stopLocationTimer();}
  onChange(copy(next));return next;
 };
 const checkImport=doc=>{const parsed=parseExport(doc,{expectedScope:repo.scope});if(repo.namespace===AB02_NAMESPACE)invariant(parsed.state.settings.explorationFixture==='ab02-v1','not an AB-02 exploration save');if(isCDVNamespace(repo.namespace))invariant(parsed.state.settings.progressionFixture==='cdv-v1','not a CDV progression save');validateSave(parsed.state);};
 const recover=s=>{const result=recoverAfterReload(s);recoverState?.(s);return result;};
 const claimAndRecover=async(takeover)=>{const claimed=await repo.claim(owner,{takeover});writerFence=claimed.fence;publish(claimed);lastMono=monoNow();return transact('boot-recovery',null,recover,{mode:'offline'});};
 const serialize=fn=>{const p=queue.then(fn);queue=p.catch(()=>{});return p;};
 const writable=()=>!closed&&view?.owner===owner&&view?.fence===writerFence;
 const lease=()=>{invariant(writable(),'service has no write authority');return {owner,fence:view.fence,revision:view.revision};};
 // Capture the invocation generation, not whichever generation exists
 // when a previously queued callback eventually runs.
 const guardGeneration=fence=>invariant(writable()&&writerFence===fence,'stale or non-owning writer generation');
 function observation(mode){const mono=monoNow();return {mono,opt:{now:wallNow(),mode,monotonicElapsedMs:mode==='active'?Math.max(0,mono-(lastMono??mono)):null}};}
 async function transact(kind,input,mutator,{operationId=randomId(),mode=hidden?'offline':'active',recordReceipt=true}={}){
  const ticket=lease(),{mono,opt}=observation(mode);
  // A blocked action has not occurred. Do not permanently consume its operation ID.
  if(view.state.time.sleepNotice&&!['boot-recovery','clock','sleep-ack'].includes(kind))return {...copy(view),result:{timing:{kind:'sleep-awaiting-confirmation'},result:{status:'blocked-by-sleep'}}};
  const request={...ticket,operationId,kind,input,recordReceipt};
  try{
   const result=await repo.commit(request,s=>{
    const timing=advanceTime(s,opt);
    // A mandatory long-absence recovery replaces the selection panel. Treat
    // that as an interruption in this same clock commit, not an extra charge
    // or an unreachable pending selection after acknowledgement.
    if(s.time.sleepNotice&&s.gear.pending)finalizeInterruptedEquipment(s);
    if(['sleep','sleep-awaiting-confirmation'].includes(timing.kind)&&!['boot-recovery','clock','sleep-ack'].includes(kind))return {timing,result:{status:'blocked-by-sleep'}};
    return {timing,result:mutator?.(s)??null};
   });
   // A duplicate returns past result but no fresh time observation was committed.
   if(!result.duplicate)lastMono=mono;
   return publish(result);
  }catch(e){
   // A durable receipt conclusively distinguishes lost response from an
   // aborted or rejected operation; never replay the mutator or re-acquire.
   if(recordReceipt&&typeof repo.readReceipt==='function'){
    try{const committed=await repo.readReceipt(request);if(committed){if(committed.revision!==ticket.revision)lastMono=mono;return publish(committed);}}catch{/* stale writer or incompatible receipt: fall through */}
   }
   try{const fresh=await repo.read();publish(fresh);if(fresh.owner===owner&&fresh.fence===ticket.fence&&fresh.revision!==ticket.revision)lastMono=mono;}catch{}
   throw e;
  }
 }
 const flushPosition=async(mode)=>{
  if(!position)return null;if(view.state.gear.pending){position=null;return null;}const latest=position;position=null;
  try{return await transact('location',latest,s=>movePlayer(s,latest),{mode,recordReceipt:false});}
  catch(e){if(writable()&&!position&&view?.state&&!view.state.activity&&!view.state.time.sleepNotice)position=latest;throw e;}
 };
 const internalCheckpoint=(mode=hidden?'offline':'active')=>serialize(async()=>{
  if(closed||!view)return null;if(!writable())return publish(await repo.read());
  if(position&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending)return flushPosition(mode);
  return transact('clock',null,null,{mode,recordReceipt:false});
 });
 function launch(p){void p.catch(onError);}
 function stopLocationTimer(){if(locationTimer!==null){clearTimeout(locationTimer);locationTimer=null;}}
 function handleVisibility(){
  const next=!!documentRef.hidden;if(next===hidden)return;
  const previous=hidden;hidden=next;
  // Browser hide checkpoints the prior foreground elapsed interval; return uses true offline gap.
  if(next){launch(serialize(async()=>{if(!writable())return null;if(view.state.activity?.type==='task-quiz')return transact('quiz-background-discard',null,s=>interruptActivity(s,s.activity.id),{mode:previous?'offline':'active'});if(position&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending)return flushPosition('active');return transact('clock',null,null,{mode:'active',recordReceipt:false});}));}
  else launch(internalCheckpoint('offline'));
 }
 function pagehide(){launch(serialize(async()=>{
  if(!writable())return null;
  if(view.state.activity?.type==='task-quiz')return transact('quiz-pagehide-discard',null,s=>interruptActivity(s,s.activity.id),{mode:hidden?'offline':'active'});
  if(position&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending)return flushPosition(hidden?'offline':'active');
  return transact('clock',null,null,{mode:hidden?'offline':'active',recordReceipt:false});
 }));}
 function startListeners(){
  documentRef?.addEventListener?.('visibilitychange',handleVisibility);windowRef?.addEventListener?.('pagehide',pagehide);
  if(autoSample)timer=setInterval(()=>{if(!hidden)launch(internalCheckpoint('active'));},checkpointMs);
 }
 function stopListeners(){documentRef?.removeEventListener?.('visibilitychange',handleVisibility);windowRef?.removeEventListener?.('pagehide',pagehide);if(timer!==null)clearInterval(timer);stopLocationTimer();}
 return {
  namespace:repo.namespace,
  getSnapshot(){return view?copy(view):null;},
  isWritable(){return writable();},
  getRecoveryStatus(){return recoveryStatus?copy(recoveryStatus):null;},
  async open({takeover=false}={}){
   invariant(!closed&&!started,'service closed or already opened');started=true;
   return serialize(async()=>{
    try{const result=await claimAndRecover(takeover);startListeners();return result;}catch(error){
     if(!takeover){try{const current=await repo.read();if(current.owner!==owner&&current.owner!==null){startListeners();return publish(current);}}catch{} }
     try{recoveryStatus=await repo.status();}catch{}
     throw error;
    }
   });
  },
  checkpoint(){return internalCheckpoint();},
  takeover(){return serialize(async()=>{invariant(!closed&&started,'service unavailable');position=null;stopLocationTimer();return claimAndRecover(true);});},
  acknowledgeSleep(){const fence=writerFence;return serialize(()=>{guardGeneration(fence);return transact('sleep-ack',null,acknowledgeSleep,{mode:hidden?'offline':'active'});});},
  exportSave(){return serialize(async()=>{invariant(!view?.state.gear.pending,'請先完成裝備選擇');if(position&&writable())await flushPosition(hidden?'offline':'active');return repo.exportSave();});},
  importSave(doc){checkImport(doc);const fence=writerFence;return serialize(async()=>{guardGeneration(fence);invariant(view&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending,'resolve current activity first');position=null;stopLocationTimer();const imported=await repo.importSave(lease(),doc);writerFence=imported.fence;publish(imported);lastMono=monoNow();return transact('boot-recovery',null,recover,{mode:'offline'});});},
  resetSave(now=wallNow(),{gender}={}){const fence=writerFence;return serialize(async()=>{guardGeneration(fence);invariant(view&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending,'resolve current activity first');position=null;stopLocationTimer();lastMono=monoNow();const reset=await repo.reset(lease(),now,undefined,{...(resetState?{testInitialState:resetState(now)}:{}),...(gender!==undefined?{formalGender:gender}:{})});writerFence=reset.fence;return publish(reset);});},
  recoverBackup(){return serialize(async()=>{invariant(recoveryStatus&&!recoveryStatus.currentOK,'current save is not corrupt');const ticket=await repo.claimRecovery(owner);const recovered=await repo.recoverBackup(ticket);writerFence=recovered.fence;publish(recovered);recoveryStatus=null;lastMono=monoNow();startListeners();return transact('boot-recovery',null,recover,{mode:'offline'});});},
  restoreExternal(doc){checkImport(doc);return serialize(async()=>{invariant(recoveryStatus&&!recoveryStatus.currentOK,'current save is not corrupt');const recovered=await repo.restoreExternal(owner,doc);writerFence=recovered.fence;publish(recovered);recoveryStatus=null;lastMono=monoNow();startListeners();return transact('boot-recovery',null,recover,{mode:'offline'});});},
  /** Queue a validated safe world position. Coalesce rapid movement writes. */
  queueLocation(location){
   invariant(writable()&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending,'location save blocked');
   validateLocation(location);position=copy(location);stopLocationTimer();
   locationTimer=setTimeout(()=>{locationTimer=null;launch(internalCheckpoint());},locationDebounceMs);
  },
  flushLocation(){stopLocationTimer();return serialize(()=>flushPosition(hidden?'offline':'active'));},
  command(kind,input,mutator,{operationId=randomId()}={}){
   invariant(!closed&&!hidden,'foreground command unavailable');stopLocationTimer();const fence=writerFence;
   return serialize(async()=>{guardGeneration(fence);invariant(!closed&&!hidden,'foreground command unavailable');if(position)await flushPosition('active');guardGeneration(fence);invariant(!closed&&!hidden,'foreground command unavailable');return transact(kind,input,mutator,{operationId,mode:'active'});});
  },
  async dispose(){
   if(closed)return;stopListeners();
   await serialize(async()=>{if(writable()){try{if(position&&!view.state.activity&&!view.state.time.sleepNotice&&!view.state.gear.pending)await flushPosition(hidden?'offline':'active');await transact('clock',null,null,{mode:hidden?'offline':'active',recordReceipt:false});await repo.release({owner,fence:view.fence});}catch(e){onError(e)}}closed=true;repo.close();});
  }
 };
}
