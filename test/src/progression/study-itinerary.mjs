import {layouts} from '../study/layouts.mjs';
import {AXES,invariant,integer,id,copy} from '../player-state/model.mjs';
import {beginActivity,ensureFree} from '../player-state/activities.mjs';
import {lockStudyResult} from './study-authority.mjs';
import {ACQUISITION_TARGETS,readAcquisitionStatus} from './acquisition.mjs';
import {OFFICIAL_CONTESTS} from '../contest/authority.mjs';
import {contestEligibility} from '../contest/live-authority.mjs';

const planOf=s=>s.collections.studyPlan;
const layoutOf=academyId=>layouts.find(x=>x.id===academyId);
export const studySceneId=academyId=>'bg-'+layoutOf(academyId).background.match(/(\d{2}-\d{2})\.webp$/)[1];
export const totalStudyPlan=p=>p.segments.reduce((n,x)=>n+x.count,0);
export function studyPlanTargets(s){
 const targets=ACQUISITION_TARGETS.filter(t=>t.kind==='skill'&&readAcquisitionStatus(s,t.id).available).map(t=>t.id);
 return [...targets,...OFFICIAL_CONTESTS.filter(c=>contestEligibility(s,c.id).qualified).map(c=>'contest-'+c.id)];
}
function actions(s){
 return s.collections.actions??={version:1,ordered:[],selected:null};
}
export function confirmStudyPlan(s,{id:planId,segments}){
 ensureFree(s);invariant(id(planId)&&!planOf(s)&&!s.collections.studySummary&&Array.isArray(segments)&&segments.length>0&&segments.length<=100,'invalid or existing study plan');
 invariant(segments.every(x=>layoutOf(x.academyId)&&integer(x.count,1,100)),'invalid study segment');
 const p={id:planId,segments:segments.map(({academyId,count})=>({academyId,count})),done:0,activeBatchId:null,cancelAfterBatch:false,status:'running',beforeAbilities:copy(s.abilities),gains:Object.fromEntries(AXES.map(k=>[k,0])),newTargets:[],greatCount:0};
 invariant(totalStudyPlan(p)<=s.quotas.study.points,'insufficient study quota for itinerary');
 s.collections.studyPlan=p;
 const a=actions(s);a.ordered.push({kind:'study',id:planId});a.selected={kind:'study',id:planId};s.collections.trackedTask=null;
 return copy(p);
}
function requirePlan(s,planId){const p=planOf(s);invariant(p&&p.id===planId,'unknown itinerary');return p;}
function summarize(s,p,status){
 s.collections.studySummary={id:p.id,status,done:p.done,total:totalStudyPlan(p),gains:copy(p.gains),greatCount:p.greatCount,newTargets:[...p.newTargets]};
 s.collections.studyPlan=null;
 const a=actions(s);a.ordered=a.ordered.filter(x=>!(x.kind==='study'&&x.id===p.id));if(a.selected?.kind==='study'&&a.selected.id===p.id)a.selected=null;
 return copy(s.collections.studySummary);
}
export function cancelStudyPlan(s,planId){const p=requirePlan(s,planId);if(p.activeBatchId){p.cancelAfterBatch=true;return {status:'cancel-after-batch'};}return summarize(s,p,'cancelled');}
export function resumeStudyPlan(s,planId){ensureFree(s);const p=requirePlan(s,planId);invariant(!p.activeBatchId,'active study batch');p.status='running';return copy(p);}
export function pauseStudyPlan(s,planId){const p=requirePlan(s,planId);p.status='paused';return copy(p);}
export function acknowledgeStudySummary(s,planId){invariant(s.collections.studySummary?.id===planId,'wrong summary');s.collections.studySummary=null;}
export function nextStudyBatch(s){
 const p=planOf(s);if(!p||p.status!=='running'||p.activeBatchId||p.cancelAfterBatch)return null;
 let done=p.done;
 for(const {academyId,count} of p.segments){if(done>=count){done-=count;continue;}return {id:p.id,planId:p.id,academyId,count:Math.min(count-done,10),sceneId:studySceneId(academyId)};}
 return null;
}
export function startStudyPlanBatch(s,{planId,activityId,gender='male'},rng=Math.random){
 const p=requirePlan(s,planId),next=nextStudyBatch(s);invariant(next,'study plan paused or active');
 const payload={...lockStudyResult(s,{academyId:next.academyId,count:next.count,gender},rng),studyPlanId:p.id};
 const a=beginActivity(s,{id:activityId,type:'study',payload});p.activeBatchId=activityId;return a;
}
/** Called inside the same transaction as ability increment and activity clearance. */
export function settleStudyPlanBatch(s,activity){
 const planId=activity.payload.studyPlanId;if(!planId)return null;
 const p=requirePlan(s,planId);invariant(p.activeBatchId===activity.id,'itinerary batch identity mismatch');
 const delta=Object.fromEntries(AXES.map(k=>[k,0]));activity.payload.results.forEach(great=>activity.payload.axes.forEach((axis,i)=>delta[axis]+=(i===0?3:1)*(great?2:1)));
 const before={...s,abilities:Object.fromEntries(AXES.map(k=>[k,s.abilities[k]-delta[k]]))};const previous=new Set(studyPlanTargets(before));
 for(const k of AXES)p.gains[k]+=delta[k];p.newTargets=[...new Set([...p.newTargets,...studyPlanTargets(s).filter(k=>!previous.has(k))])];
 p.done+=activity.payload.count;p.greatCount+=activity.payload.results.filter(Boolean).length;p.activeBatchId=null;
 invariant(p.done<=totalStudyPlan(p),'itinerary overflow');
 if(p.done===totalStudyPlan(p))return summarize(s,p,'completed');
 if(p.cancelAfterBatch)return summarize(s,p,'cancelled');
 return null;
}
export function recoverStudyPlan(s){if(planOf(s))planOf(s).status='paused';}
