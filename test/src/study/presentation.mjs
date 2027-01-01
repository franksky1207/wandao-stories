// Read-only study animation projection. The locked batch remains the only
// source of results; the authoritative player service still commits the whole
// batch atomically. This module never writes player state or rolls RNG.
import {AXES,STUDY_MS} from './session.mjs';
const zeroGains=()=>Object.fromEntries(AXES.map(axis=>[axis,0]));
export const positiveStudyGains=values=>AXES.flatMap(axis=>values?.[axis]>0?[{axis,value:values[axis]}]:[]);
export function finishedStudyRolls(elapsed,count){
 return Math.min(count,Math.max(0,Math.floor((Number.isFinite(elapsed)?elapsed:0)/STUDY_MS)));
}
function itineraryPrefix(plan,academy){
 const segments=plan.segments,overallTotal=segments.reduce((n,s)=>n+s.count,0);
 let offset=plan.done,index=0;
 for(;index<segments.length;index++){if(offset<segments[index].count)break;offset-=segments[index].count;}
 // Count adjacent entries as one academy visit. Returning to this academy
 // after a different visit begins a new local ordinal, while overall gains
 // retain their durable prefix.
 let start=index,end=index;
 while(start>0&&segments[start-1].academyId===academy)start--;
 while(end+1<segments.length&&segments[end+1].academyId===academy)end++;
 const group=segments.slice(start,end+1);
 return {academyDone:offset+segments.slice(start,index).reduce((n,s)=>n+s.count,0),academyTotal:group.reduce((n,s)=>n+s.count,0),overallDone:plan.done,overallTotal};
}
/** Capture the durable prefix once, before playback. If the current batch is
 * reloaded, the same durable prefix is captured again and this batch starts
 * from zero completed rolls, as required by the existing recovery contract. */
export function createStudyPresentation(batch,authorityState){
 const {id,academy,axes,results}=batch;
 const candidate=authorityState?.collections?.studyPlan;
 const plan=candidate?.activeBatchId===id?candidate:null;
 const prefix=plan?itineraryPrefix(plan,academy):{academyDone:0,academyTotal:results.length,overallDone:0,overallTotal:results.length};
 const base=Object.freeze({...zeroGains(),...(plan?.gains??{})});
 const locked=Object.freeze({axes:Object.freeze([...axes]),results:Object.freeze([...results])});
 return {
  batchId:id,planId:plan?.id??null,
  at(elapsed){
   const completed=finishedStudyRolls(elapsed,locked.results.length),gains={...base};
   for(let i=0;i<completed;i++)locked.axes.forEach((axis,j)=>gains[axis]+=(j===0?3:1)*(locked.results[i]?2:1));
   const academyDone=prefix.academyDone+completed,overallDone=prefix.overallDone+completed;
   const last=completed?{academyNumber:academyDone,great:locked.results[completed-1],gains:locked.axes.map((axis,j)=>({axis,value:(j===0?3:1)*(locked.results[completed-1]?2:1)}))}:null;
   // If no current roll is active (the last one finished), the ordinal
   // remains on that completed roll, not a fictitious next batch item.
   const academyNumber=Math.min(prefix.academyTotal,academyDone+(completed<locked.results.length?1:0));
   return {planId:plan?.id??null,batchId:id,completedBatch:completed,batchSize:locked.results.length,academyDone,academyNumber,academyTotal:prefix.academyTotal,overallDone,overallTotal:prefix.overallTotal,gains,positive:positiveStudyGains(gains),last};
  }
 };
}
