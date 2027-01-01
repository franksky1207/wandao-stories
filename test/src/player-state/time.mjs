import {CONTEST_KEYS, RESOURCE_KEYS, QUOTA_MS, QUOTA_MAX, integer, invariant, dayKey} from './model.mjs';
export const SLEEP_MS=72*3600000, OFFLINE_PRODUCTION_MS=12*3600000;
// Diagnostic tolerance, not anti-cheat authority. Only compare same live active-session observations.
export const CLOCK_DRIFT_MS=5000;
function recover(q,dt){
 if(!dt||q.points===QUOTA_MAX)return;
 if(dt<q.remainingMs){q.remainingMs-=dt;return;}
 const gained=1+Math.floor((dt-q.remainingMs)/QUOTA_MS);
 const remaining=QUOTA_MS-((dt-q.remainingMs)%QUOTA_MS);
 q.points=Math.min(QUOTA_MAX,q.points+gained);q.remainingMs=q.points===QUOTA_MAX?QUOTA_MS:remaining;
}
function produce(s,ms){
 // Integer balances + exact remainder; rates in whole units/hour. BigInt avoids precision loss across long spans.
 for(const k of RESOURCE_KEYS){
  const n=BigInt(s.production.rates[k])*BigInt(ms)+BigInt(s.production.remainder[k]);
  const value=BigInt(s.resources[k])+n/3600000n;invariant(value<=BigInt(Number.MAX_SAFE_INTEGER),'production balance overflow');
  s.resources[k]=Number(value);s.production.remainder[k]=Number(n%3600000n);
 }
}
/** Record half-open [from,to) ranges and return only gaps not previously recorded. */
function coverage(list,from,to){
 if(to<=from)return [];
 let cursor=from;const gaps=[];
 for(const [a,b] of list){
  if(b<=cursor)continue;if(a>=to)break;
  if(a>cursor)gaps.push([cursor,Math.min(a,to)]);
  cursor=Math.max(cursor,b);if(cursor>=to)break;
 }
 if(cursor<to)gaps.push([cursor,to]);
 const merged=[];for(const r of [...list,[from,to]].sort((a,b)=>a[0]-b[0])){
  const last=merged.at(-1);if(last&&r[0]<=last[1])last[1]=Math.max(last[1],r[1]);else merged.push([...r]);
 }
 list.splice(0,list.length,...merged);return gaps;
}
const duration=ranges=>ranges.reduce((sum,[a,b])=>sum+b-a,0);
function validReset(s,fromDay,toDay){
 const fresh=coverage(s.time.dayLedger,fromDay+1,toDay+1),count=duration(fresh);
 if(count){for(const k of CONTEST_KEYS)s.contest.q[k]+=5*count;s.contest.used=[];s.battle.successesToday=0;s.time.day=fresh.at(-1)[1]-1;s.time.lastResetDay=Math.max(s.time.lastResetDay,s.time.day);}
 return count;
}
/** Pure draft mutation. Caller must persist returned cursor, rewards and daily flags atomically. */
export function advanceTime(s,{now,mode='offline',monotonicElapsedMs=null}={}){
 invariant(integer(now)&&['offline','active'].includes(mode),'invalid clock observation');
 invariant((mode==='offline'&&monotonicElapsedMs===null)||(Number.isFinite(monotonicElapsedMs)&&monotonicElapsedMs>=0),'invalid monotonic interval');
 const before=s.time.wallMs,elapsed=now-before;
 if(s.time.sleepNotice!==null){
  // Recovery has not been acknowledged: re-anchor without credit, including any subsequent elapsed time.
  if(elapsed>0){coverage(s.time.covered,before,now);coverage(s.time.dayLedger,dayKey(before)+1,dayKey(now)+1);}
  s.time.wallMs=now;s.time.day=dayKey(now);s.time.lastResetDay=Math.max(s.time.lastResetDay,s.time.day);
  return {kind:'sleep-awaiting-confirmation',creditedMs:0,productionMs:0,resets:0};
 }
 if(elapsed<0||(mode==='active'&&monotonicElapsedMs!==null&&Math.abs(elapsed-monotonicElapsedMs)>CLOCK_DRIFT_MS)){
  s.time.wallMs=now;s.time.anomaly={from:before,to:now,reason:elapsed<0?'backward':'clock-drift'};
  return {kind:'anomaly',creditedMs:0,productionMs:0,resets:0};
 }
 if(mode==='offline'&&elapsed>=SLEEP_MS){
  s.time.wallMs=now;coverage(s.time.covered,before,now);coverage(s.time.dayLedger,dayKey(before)+1,dayKey(now)+1);s.time.lastResetDay=Math.max(s.time.lastResetDay,dayKey(now));s.time.day=dayKey(now);
  // Retain the oldest outstanding notice, but carry the latest skipped interval.
  s.time.sleepNotice={from:before,to:now};s.time.anomaly=null;
  return {kind:'sleep',creditedMs:0,productionMs:0,resets:0};
 }
 // Offline wall intervals are never granted twice after a clock rollback.
 // Verified live monotonic observations represent actual new active play even during a corrected wall-clock overlap.
 const gaps=coverage(s.time.covered,before,now);
 const creditedMs=mode==='offline'?duration(gaps):elapsed;
 const resets=validReset(s,dayKey(before),dayKey(now));
 recover(s.quotas.story,creditedMs);recover(s.quotas.study,creditedMs);
 const productionMs=mode==='offline'?Math.min(creditedMs,OFFLINE_PRODUCTION_MS):creditedMs;
 produce(s,productionMs);s.time.wallMs=now;s.time.anomaly=null;
 return {kind:'normal',creditedMs,productionMs,resets};
}
export function acknowledgeSleep(s){invariant(s.time.sleepNotice!==null,'no sleep notice');s.time.sleepNotice=null;return {acknowledged:true};}
