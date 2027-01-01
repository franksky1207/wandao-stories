import {CONTEST_KEYS, RESOURCE_KEYS, QUOTA_MS, QUOTA_MAX, integer, invariant, dayKey, resourceUnitScale, validResourceAmount} from './model.mjs';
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
 // Rates are whole player-facing units/hour. Gold uses whole units;
 // material balances use exact quarter units. BigInt preserves the entire
 // fractional elapsed numerator, even across reloads or changing rates.
 for(const k of RESOURCE_KEYS){
  invariant(validResourceAmount(k,s.resources[k]),'invalid production balance');
  const unit=resourceUnitScale(k),scale=BigInt(unit);
  const n=BigInt(s.production.rates[k])*scale*BigInt(ms)+BigInt(s.production.remainder[k]);
  const ticks=BigInt(s.resources[k]*unit)+n/3600000n;invariant(ticks<=BigInt(Number.MAX_SAFE_INTEGER),'production balance overflow');
  s.resources[k]=Number(ticks)/unit;s.production.remainder[k]=Number(n%3600000n);
 }
}
/** Return gaps within a half-open [from,to) range without mutating the ledger. */
function uncovered(list,from,to){
 if(to<=from)return [];
 let cursor=from;const gaps=[];
 for(const [a,b] of list){
  if(b<=cursor)continue;if(a>=to)break;
  if(a>cursor)gaps.push([cursor,Math.min(a,to)]);
  cursor=Math.max(cursor,b);if(cursor>=to)break;
 }
 if(cursor<to)gaps.push([cursor,to]);
 return gaps;
}
/** Record half-open [from,to) ranges and return only gaps not previously recorded. */
function coverage(list,from,to){
 if(to<=from)return [];
 const gaps=uncovered(list,from,to);
 const merged=[];for(const r of [...list,[from,to]].sort((a,b)=>a[0]-b[0])){
  const last=merged.at(-1);if(last&&r[0]<=last[1])last[1]=Math.max(last[1],r[1]);else merged.push([...r]);
 }
 list.splice(0,list.length,...merged);return gaps;
}
const duration=ranges=>ranges.reduce((sum,[a,b])=>sum+b-a,0);
// Crossed calendar-day boundaries are (from,to], including an anomalous jump endpoint.
function trustedDays(s,from,to){
 const excluded=[];
 for(const [a,b] of s.time.untrusted)coverage(excluded,dayKey(a)+1,dayKey(b)+1);
 return uncovered(excluded,dayKey(from)+1,dayKey(to)+1);
}
function trustedWall(s,from,to){return uncovered(s.time.untrusted,from,to);}
function recordSkipped(s,from,to){
 for(const [a,b] of trustedWall(s,from,to))coverage(s.time.covered,a,b);
 for(const [a,b] of trustedDays(s,from,to))coverage(s.time.dayLedger,a,b);
}
function validReset(s,from,to){
 const fresh=trustedDays(s,from,to).flatMap(([a,b])=>coverage(s.time.dayLedger,a,b)),count=duration(fresh);
 if(count){for(const k of CONTEST_KEYS)s.contest.q[k]+=5*count;s.contest.used=[];s.battle.successesToday=0;s.time.day=fresh.at(-1)[1]-1;s.time.lastResetDay=Math.max(s.time.lastResetDay,s.time.day);}
 return count;
}
/** Pure draft mutation. Caller must persist returned cursor, rewards and daily flags atomically. */
export function advanceTime(s,{now,mode='offline',monotonicElapsedMs=null}={}){
 invariant(integer(now)&&['offline','active'].includes(mode),'invalid clock observation');
 invariant((mode==='offline'&&monotonicElapsedMs===null)||(Number.isFinite(monotonicElapsedMs)&&monotonicElapsedMs>=0),'invalid monotonic interval');
 const before=s.time.wallMs,elapsed=now-before;
 // A skipped clock jump is not a genuinely elapsed interval. Quarantine it separately instead of
 // permanently poisoning the credit/day ledgers (a bad far-future clock must not freeze play).
 // Older v1 snapshots have no quarantine; recover the currently recorded anomaly if available.
 const oldAnomaly=s.time.anomaly;
 s.time.untrusted??=(oldAnomaly&&oldAnomaly.to!==oldAnomaly.from?[[Math.min(oldAnomaly.from,oldAnomaly.to),Math.max(oldAnomaly.from,oldAnomaly.to)]]:[]);
 const drift=mode==='active'&&monotonicElapsedMs!==null&&Math.abs(elapsed-monotonicElapsedMs)>CLOCK_DRIFT_MS;
 if(elapsed<0||drift){
  // A standalone rollback also exposes previously unvisited time to fake offline replay.
  if(elapsed!==0)coverage(s.time.untrusted,Math.min(before,now),Math.max(before,now));
  s.time.wallMs=now;s.time.anomaly={from:before,to:now,reason:elapsed<0?'backward':'clock-drift'};
  if(s.time.sleepNotice!==null){
   s.time.day=dayKey(now);s.time.lastResetDay=Math.max(s.time.lastResetDay,s.time.day);
   return {kind:'sleep-awaiting-confirmation',creditedMs:0,productionMs:0,resets:0};
  }
  return {kind:'anomaly',creditedMs:0,productionMs:0,resets:0};
 }
 // A positive live observation agreeing with monotonic time establishes a coherent new baseline.
 // Release a skipped range only after a coherent observation starts within or before it (i.e. has
 // returned from the suspect future). A normal checkpoint beyond its endpoint merely demonstrates
 // local elapsed time at that future clock, not a correction. Purely local clocks cannot verify
 // absolute dates or distinguish every offline observation from manipulated time.
 if(mode==='active'&&elapsed>0&&monotonicElapsedMs>0)
  s.time.untrusted=s.time.untrusted.filter(([,end])=>before>=end);
 if(s.time.sleepNotice!==null){
  // Recovery has not been acknowledged: re-anchor without credit, including any subsequent elapsed time.
  if(elapsed>0)recordSkipped(s,before,now);
  s.time.wallMs=now;s.time.day=dayKey(now);s.time.lastResetDay=Math.max(s.time.lastResetDay,s.time.day);
  return {kind:'sleep-awaiting-confirmation',creditedMs:0,productionMs:0,resets:0};
 }
 if(mode==='offline'&&elapsed>=SLEEP_MS){
  s.time.wallMs=now;recordSkipped(s,before,now);s.time.lastResetDay=Math.max(s.time.lastResetDay,dayKey(now));s.time.day=dayKey(now);
  // Retain the oldest outstanding notice, but carry the latest skipped interval.
  s.time.sleepNotice={from:before,to:now};s.time.anomaly=null;
  return {kind:'sleep',creditedMs:0,productionMs:0,resets:0};
 }
 // Offline wall intervals are never granted twice after a clock rollback.
 // Verified live monotonic observations represent actual new active play even during a corrected wall-clock overlap.
 const gaps=trustedWall(s,before,now).flatMap(([a,b])=>coverage(s.time.covered,a,b));
 const creditedMs=mode==='offline'?duration(gaps):elapsed;
 const resets=validReset(s,before,now);
 recover(s.quotas.story,creditedMs);recover(s.quotas.study,creditedMs);
 const productionMs=mode==='offline'?Math.min(creditedMs,OFFLINE_PRODUCTION_MS):creditedMs;
 produce(s,productionMs);s.time.wallMs=now;s.time.anomaly=null;
 return {kind:'normal',creditedMs,productionMs,resets};
}
export function acknowledgeSleep(s){invariant(s.time.sleepNotice!==null,'no sleep notice');s.time.sleepNotice=null;return {acknowledged:true};}
