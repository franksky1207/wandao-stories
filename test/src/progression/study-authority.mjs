// Formal study entry payload assembled from the approved forty academy
// layouts and the live player location. Presentation cannot choose results.
import {layouts} from '../study/layouts.mjs';
import {integer,invariant} from '../player-state/model.mjs';
export function lockStudyResult(state,{academyId,gender='male',count=1}={},rng=Math.random){
 const layout=layouts.find(x=>x.id===academyId);
 invariant(layout&&integer(count,1,10)&&['male','female'].includes(gender),'invalid study option');
 const sceneId='bg-'+layout.background.match(/(\d{2}-\d{2})\.webp$/)[1];
 invariant(state.location.mapId==='academy-'+academyId&&state.location.sceneId===sceneId,'enter the academy study scene first');
 invariant(state.quotas.study.points>=count,'insufficient study quota');
 return {academyId,gender,count,axes:[...layout.axes],results:Array.from({length:count},()=>rng()<.1)};
}
