import {advanceTime} from './time.mjs';
import {movePlayer,recoverAfterReload,interruptActivity} from './activities.mjs';
import {copy, invariant,validateLocation,id} from './model.mjs';
const randomId=()=>globalThis.crypto.randomUUID();
/** One owning time/save service; future gameplay adapters send domain commands here.
 * This class does not mount/alter official player UI. Inject clocks and event target for reproducible tests.
 * On unexpected browser close, last committed snapshot remains authoritative; no unload dependency.
 */
export function createPlayerService({repo,owner=randomId(),wallNow=()=>Date.now(),monoNow=()=>performance.now(),
 documentRef=globalThis.document,windowRef=globalThis.window,checkpointMs=10000,locationDebounceMs=1000,
 autoSample=true,onChange=()=>{},onError=()=>{}}={}){
 invariant(repo&&id(owner),'invalid player service');
 let started=false,view=null,lastMono=null,hidden=!!documentRef?.hidden,queue=Promise.resolve(),timer=null,locationTimer=null,position=null,closed=false;
 const publish=next=>{view=next;onChange(copy(next));return next;};
 const serialize=fn=>{const p=queue.then(fn);queue=p.catch(()=>{});return p;};
 const lease=()=>{invariant(view?.owner===owner,'service has no write authority');return {owner,fence:view.fence,revision:view.revision};};
 function observation(mode){const mono=monoNow();return {mono,opt:{now:wallNow(),mode,monotonicElapsedMs:mode==='active'?Math.max(0,mono-(lastMono??mono)):null}};}
 async function transact(kind,input,mutator,{operationId=randomId(),mode=hidden?'offline':'active',recordReceipt=true}={}){
  const ticket=lease(),{mono,opt}=observation(mode);
  try{
   const result=await repo.commit({...ticket,operationId,kind,input,recordReceipt},s=>{
    const timing=advanceTime(s,opt);
    if(['sleep','sleep-awaiting-confirmation'].includes(timing.kind)&&!['boot-recovery','clock','sleep-ack'].includes(kind))return {timing,result:{status:'blocked-by-sleep'}};
    return {timing,result:mutator?.(s)??null};
   });
   // A duplicate returns past result but no fresh time observation was committed.
   if(!result.duplicate)lastMono=mono;
   return publish(result);
  }catch(e){
   // Refresh only; never retry on a new ID or silently re-acquire stale writer.
   try{const fresh=await repo.read();publish(fresh);if(fresh.owner===owner&&fresh.fence===ticket.fence&&fresh.revision!==ticket.revision)lastMono=mono;}catch{}
   throw e;
  }
 }
 const flushPosition=async(mode)=>{
  if(!position)return null;const latest=position;position=null;
  try{return await transact('location',latest,s=>movePlayer(s,latest),{mode,recordReceipt:false});}
  catch(e){if(!position&&view?.state&&!view.state.activity&&!view.state.time.sleepNotice)position=latest;throw e;}
 };
 const internalCheckpoint=(mode=hidden?'offline':'active')=>serialize(async()=>{
  if(closed||view?.owner!==owner)return null;
  if(position&&!view.state.activity&&!view.state.time.sleepNotice)return flushPosition(mode);
  return transact('clock',null,null,{mode,recordReceipt:false});
 });
 function launch(p){void p.catch(onError);}
 function stopLocationTimer(){if(locationTimer!==null){clearTimeout(locationTimer);locationTimer=null;}}
 function handleVisibility(){
  const next=!!documentRef.hidden;if(next===hidden)return;
  const previous=hidden;hidden=next;
  // Browser hide checkpoints the prior foreground elapsed interval; return uses true offline gap.
  if(next){launch(serialize(async()=>{if(view?.owner!==owner||closed)return null;if(view.state.activity?.type==='task-quiz')return transact('quiz-background-discard',null,s=>interruptActivity(s,s.activity.id),{mode:previous?'offline':'active'});if(position&&!view.state.activity&&!view.state.time.sleepNotice)return flushPosition('active');return transact('clock',null,null,{mode:'active',recordReceipt:false});}));}
  else launch(internalCheckpoint('offline'));
 }
 function pagehide(){launch(internalCheckpoint(hidden?'offline':'active'));}
 function startListeners(){
  documentRef?.addEventListener?.('visibilitychange',handleVisibility);windowRef?.addEventListener?.('pagehide',pagehide);
  if(autoSample)timer=setInterval(()=>{if(!hidden)launch(internalCheckpoint('active'));},checkpointMs);
 }
 function stopListeners(){documentRef?.removeEventListener?.('visibilitychange',handleVisibility);windowRef?.removeEventListener?.('pagehide',pagehide);if(timer!==null)clearInterval(timer);stopLocationTimer();}
 return {
  getSnapshot(){return view?copy(view):null;},
  async open({takeover=false}={}){
   invariant(!closed&&!started,'service closed or already opened');started=true;
   return serialize(async()=>{
    const claimed=await repo.claim(owner,{takeover});publish(claimed);
    lastMono=monoNow();const result=await transact('boot-recovery',null,recoverAfterReload,{mode:'offline'});
    startListeners();return result;
   });
  },
  checkpoint(){return internalCheckpoint();},
  /** Queue a validated safe world position. Coalesce rapid movement writes. */
  queueLocation(location){
   invariant(!closed&&view?.owner===owner&&!view.state.activity&&!view.state.time.sleepNotice,'location save blocked');
   validateLocation(location);position=copy(location);stopLocationTimer();
   locationTimer=setTimeout(()=>{locationTimer=null;launch(internalCheckpoint());},locationDebounceMs);
  },
  flushLocation(){stopLocationTimer();return serialize(()=>flushPosition(hidden?'offline':'active'));},
  command(kind,input,mutator,{operationId=randomId()}={}){
   invariant(!closed&&!hidden,'foreground command unavailable');stopLocationTimer();
   return serialize(async()=>{if(position)await flushPosition('active');return transact(kind,input,mutator,{operationId,mode:'active'});});
  },
  async dispose(){
   if(closed)return;stopListeners();
   await serialize(async()=>{if(view?.owner===owner){try{if(position&&!view.state.activity&&!view.state.time.sleepNotice)await flushPosition(hidden?'offline':'active');await transact('clock',null,null,{mode:hidden?'offline':'active',recordReceipt:false});await repo.release({owner,fence:view.fence});}catch(e){onError(e)}}closed=true;repo.close();});
  }
 };
}
