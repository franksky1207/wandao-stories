// In-page development-test handoff only. No localStorage game progress, official
// transactions, or persistent relationship to the standalone city fixture.
const halls = new Set(['activity','workshop','battle','contest','shop','library','arcade','residence']);
const launchModes = new Set(['story','review']);
let progress = null, launch = null, cityReturn = null;
export function getStorySession(){return progress;}
export function setStorySession(session){
 if(session!==null && (typeof session?.snapshot!=='function' || typeof session?.canEnterHall!=='function'))throw new TypeError('故事試玩需要有效進度管理器');
 progress=session;return progress;
}
export function cityStoryStatus(){
 const snapshot=progress?.snapshot()??null;
 return {active:!!progress,isStoryWeek:snapshot?.phase==='story',snapshot};
}
export function canEnterCityHall(hall){return halls.has(hall)&&(!progress||progress.canEnterHall(hall));}
export function queueStoryLaunch(mode){
 if(!launchModes.has(mode))return false;
 const {snapshot}=cityStoryStatus();
 if(mode==='review'&&snapshot?.phase==='story')return false;
 if(mode==='story'&&snapshot?.phase==='sunday'&&snapshot.remainingTotal===0)return false;
 launch={mode};cityReturn=null;return true;
}
export function consumeStoryLaunch(){const value=launch;launch=null;return value;}
export function queueCityReturn(hall){
 if(!['activity','library'].includes(hall))return false;
 cityReturn={hall};launch=null;return true;
}
export function consumeCityReturn(){const value=cityReturn;cityReturn=null;return value;}
