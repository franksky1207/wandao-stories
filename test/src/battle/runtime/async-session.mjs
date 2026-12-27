// Async facade; worker use changes scheduling, never authoritative results.
// No transparent restart after an active worker fails (would duplicate events).
import {createDevelopmentBattleSession} from './development-session.mjs';
async function direct(input){
 const s=await createDevelopmentBattleSession(input);
 let disposed=false,lastResult=null,busy=false;
 const initial={snapshot:s.snapshot(),events:s.drainEvents()};
 return {backend:'direct',initial,result:()=>lastResult,async advanceTo(target,options={}){
  if(disposed||busy)throw Error('authority session unavailable or busy');
  busy=true;const start=performance.now();
  try{const update=s.advanceTo(target,options),snapshot=s.snapshot(),events=s.drainEvents(),result=update.done?s.result():null;if(result)lastResult=result;return {update,snapshot,events,result,authorityMs:performance.now()-start};}finally{busy=false;}
 },dispose(){if(!disposed){disposed=true;s.dispose();}}};
}
export async function createAsyncBattleSession(input,{preferWorker=true,WorkerClass=globalThis.Worker,initTimeoutMs=15000}={}){
 if(!preferWorker||typeof WorkerClass!=='function')return direct(input);
 let worker,disposed=false,sequence=0,pending=null,lastResult=null;
 const rpc=(type,extra={})=>new Promise((resolve,reject)=>{
  if(disposed||pending){reject(Error('authority worker unavailable or busy'));return;}
  const id=++sequence;pending={id,resolve,reject};
  try{worker.postMessage({id,type,...extra});}catch(e){pending=null;reject(e);}
 });
 function fail(error){const p=pending;pending=null;disposed=true;p?.reject(error);try{worker?.terminate()}catch{}}
 try{
  worker=new WorkerClass(new URL('./session-worker.mjs',import.meta.url),{type:'module'});
  worker.onmessage=({data:m})=>{if(!pending||m?.id!==pending.id){if(!disposed)fail(Error('unexpected authority worker reply'));return;}const p=pending;pending=null;if(m.error)p.reject(Error(m.error));else p.resolve(m.value);};
  worker.onerror=e=>fail(Error(e?.message??'authority worker failed'));
  worker.onmessageerror=()=>fail(Error('authority worker data error'));
  let timer,initial;
  try{initial=await Promise.race([rpc('init',{input}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('authority worker initialization timeout')),initTimeoutMs);})]);}finally{clearTimeout(timer);}
  return {backend:'worker',initial,result:()=>lastResult,async advanceTo(target,options={}){const v=await rpc('advance',{target,options});if(v.result)lastResult=v.result;return v;},dispose(){if(disposed)return;fail(Error('authority session disposed'));}};
 }catch(e){
  fail(e);const d=await direct(input);d.workerInitError=e?.message??String(e);return d;
 }
}
