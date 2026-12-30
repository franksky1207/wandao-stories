// Story activity state authority, isolated from production saves, holdings and rewards.
// Call succeed() only after the mounted authoritative level reports success (or after
// pure narrative/ending is completed). Attempt tokens invalidate stale callbacks on
// retry, abandonment, or mode changes. No persistence or economic transactions here.
const ALL_HALLS = Object.freeze(['activity','workshop','battle','contest','shop','library','arcade','residence']);
const STORY_HALLS = Object.freeze(['activity','workshop','shop','library','arcade','residence']);
const DAILY = 5, WEEKLY = 30, REVIEW_LENGTH = 40;
const clone = value => structuredClone(value);
const text = value => typeof value === 'string' && value.trim().length > 0;
const nonnegative = (value, label) => {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`Invalid ${label}`);
  return value;
};
const own = (obj,key) => Object.hasOwn(obj,key);

/**
 * Catalogue of test stories or future formally authored stories. Level rows must be
 * ordered by legal route order; IDs are stable and globally unique. Input metadata is
 * kept but future levels aren't exposed by the selection API. Short fixture stories
 * can test progression; only a genuine 40-level completed row is replay-eligible.
 * `initial` is isolated state injection, not a proposed production save schema.
 */
export function createStoryProgress({stories, initial = {}} = {}) {
  if (!Array.isArray(stories) || !stories.length) throw new TypeError('Story catalogue required');
  const catalogue = new Map(), levelIds = new Set();
  let total = 0;
  for (const input of clone(stories)) {
    if (!text(input?.id) || !text(input.title) || !text(input.academyId) || catalogue.has(input.id) || !Array.isArray(input.levels) || !input.levels.length) {
      throw new TypeError('Invalid or duplicate story');
    }
    for (const level of input.levels) {
      if (!text(level?.id) || !text(level.academyId) || !['N','Q','C','narrative','quiz','challenge'].includes(level.type) || levelIds.has(level.id)) {
        throw new TypeError('Invalid or duplicate story level');
      }
      levelIds.add(level.id);
    }
    if (input.levels[0].academyId !== input.academyId) throw new TypeError('First level must match owning academy');
    catalogue.set(input.id,input);
    total += input.levels.length;
  }
  const {completed: seedCompleted = {}, started: seedStarted = []} = initial;
  if (!seedCompleted || typeof seedCompleted !== 'object' || Array.isArray(seedCompleted) || !Array.isArray(seedStarted)) throw new TypeError('Invalid initial progress');
  const completed = new Map();
  for (const [id] of Object.entries(seedCompleted)) if (!catalogue.has(id)) throw new TypeError('Unknown initial story: '+id);
  const started = new Set(seedStarted);
  for (const id of started) if (!catalogue.has(id)) throw new TypeError('Unknown started story: '+id);
  let finished = 0;
  for (const [id,story] of catalogue) {
    const count = nonnegative(own(seedCompleted,id)?seedCompleted[id]:0,'completed count');
    if (count > story.levels.length) throw new RangeError('Completed count exceeds route');
    completed.set(id,count); finished += count;
    if (count > 0) started.add(id);
  }
  let phase = initial.phase ?? 'sunday';
  if (!['story','sunday'].includes(phase)) throw new TypeError('Invalid activity phase');
  let week = nonnegative(initial.week ?? (phase==='story'?1:0),'week');
  let weekSuccesses = nonnegative(initial.weekSuccesses ?? 0,'weekly success count');
  if (weekSuccesses > WEEKLY || weekSuccesses > finished || (phase==='story' && week===0)) throw new RangeError('Invalid weekly fixture state');
  if (phase==='story' && (weekSuccesses===WEEKLY || finished===total)) phase='sunday';
  let paused = Boolean(initial.paused) && phase==='story';
  let active = null, last = null, review = null, attemptId = 0;
  const remaining = () => total-finished;
  const mode = () => review?'review':'story';
  const day = () => phase==='sunday'?7:Math.floor(weekSuccesses/DAILY)+1;
  const daySuccesses = () => phase==='sunday'&&weekSuccesses>0&&weekSuccesses%DAILY===0?DAILY:weekSuccesses%DAILY;
  const summary = story => {
    const {levels,...metadata} = story;
    return {...clone(metadata),length:levels.length};
  };
  function levelAt(story,index) {
    if (!story || index<0 || index>=story.levels.length) return null;
    return {story:summary(story),level:clone(story.levels[index]),index};
  }
  function nextLevel(id) {
    return levelAt(catalogue.get(id),completed.get(id));
  }
  function snapshot() {
    return {
      week,phase,weekSuccesses,day:day(),daySuccesses:daySuccesses(),
      dayRemaining:phase==='story'?DAILY-daySuccesses():0,
      weekRemaining:phase==='story'?WEEKLY-weekSuccesses:0,
      total,finished,remainingTotal:remaining(),paused,mode:mode(),
      canStartStoryWeek:phase==='sunday'&&!review&&remaining()>0,
      completed:Object.fromEntries(completed),started:[...started],
      active:clone(active),last:clone(last),review:clone(review),
    };
  }
  function choices({academyId=last?.academyId ?? null}={}) {
    const continuation=[], newStories=[], local=[], replay=[];
    for (const [id,story] of catalogue) {
      const row=nextLevel(id);
      if (!row) {
        if (phase==='sunday'&&!review&&story.levels.length===REVIEW_LENGTH) replay.push(summary(story));
        continue;
      }
      if (started.has(id)) continuation.push(row); else newStories.push(row);
      // A successful level's own story already has a dedicated continue button.
      // Abandonment is different: the same current level must be offered again.
      if (academyId!==null&&row.level.academyId===academyId&&!(last?.reason==='success'&&last.academyId===academyId&&last.storyId===id)) local.push(row);
    }
    const byAcademy = (a,b) => a.academyId.localeCompare(b.academyId,'zh-Hant',{numeric:true});
    newStories.sort((a,b)=>byAcademy(a.story,b.story)); replay.sort(byAcademy);
    return {continue:continuation,newStories,local,review:replay,academyId};
  }
  function startWeek() {
    if (phase!=='sunday'||review||active||remaining()===0) return false;
    week++; weekSuccesses=0; phase='story'; paused=false; last=null;
    return true;
  }
  function newAttempt(story,index,status='playing') {
    const row=levelAt(story,index);
    if (!row) return null;
    return {...row,token:`story-attempt-${++attemptId}`,mode:mode(),status};
  }
  function enter(id) {
    if (phase!=='story'||paused||review||active) return null;
    const row=nextLevel(id);
    if (!row) return null;
    started.add(id);
    active = newAttempt(catalogue.get(id),row.index);
    return clone(active);
  }
  const matches = token => active!==null&&active.token===token;
  function fail(token) {
    if (!matches(token)||active.status!=='playing') return false;
    active.status='failed';
    return true;
  }
  function retry(token) {
    if (!matches(token)) return null;
    active = newAttempt(catalogue.get(active.story.id),active.index);
    return clone(active);
  }
  function finishReview(token,skip) {
    if (!review||!matches(token)||(!skip&&active.status!=='playing')) return null;
    const completedLevel=clone(active),story=catalogue.get(review.storyId);
    const endedReview=review.index+1===story.levels.length;
    if (endedReview) { review=null; active=null; }
    else { review.index++; active=newAttempt(story,review.index); }
    return {ok:true,mode:'review',completedLevel,skipped:skip,endedReview,endedStory:endedReview,endedWeek:false,next:clone(active)};
  }
  function succeed(token) {
    if (review) return finishReview(token,false);
    if (phase!=='story'||paused||!matches(token)||active.status!=='playing') return null;
    const id=active.story.id, index=active.index;
    if (completed.get(id)!==index) return null;
    const completedLevel=clone(active), prevDay=day();
    completed.set(id,index+1); finished++; weekSuccesses++;
    last={reason:'success',academyId:completedLevel.level.academyId,storyId:id,levelId:completedLevel.level.id,index};
    active=null;
    const endedWeek=weekSuccesses>=WEEKLY||remaining()===0;
    if (endedWeek) { phase='sunday'; paused=false; }
    const endedStory=index+1===catalogue.get(id).levels.length;
    return {ok:true,mode:'story',completedLevel,endedWeek,endedDay:day()!==prevDay,endedStory,endedReview:false,next:null,nextLevel:nextLevel(id)};
  }
  function abandon(token) {
    if (review||phase!=='story'||paused||!matches(token)) return null;
    const abandonedLevel=clone(active), {academyId}=active.level;
    last={reason:'abandon',academyId,storyId:active.story.id,levelId:active.level.id,index:active.index};
    active=null;
    return {ok:true,mode:'story',abandonedLevel,academyId};
  }
  function pause() {
    if (phase!=='story'||paused||active||review) return false;
    paused=true; return true;
  }
  function resume() {
    if (phase!=='story'||!paused||active||review) return false;
    paused=false; return true;
  }
  function enterReview(id) {
    const story=catalogue.get(id);
    if (phase!=='sunday'||active||review||story?.levels.length!==REVIEW_LENGTH||completed.get(id)!==story.levels.length) return null;
    review={storyId:id,index:0};
    active=newAttempt(story,0);
    return clone(active);
  }
  const skip = token => finishReview(token,true);
  function leaveReview() {
    if (!review) return false;
    review=null; active=null; return true;
  }
  function canEnterHall(id) {
    if (review||active) return false;
    return phase==='sunday'?ALL_HALLS.includes(id):paused&&STORY_HALLS.includes(id);
  }
  return Object.freeze({snapshot,choices,startWeek,nextLevel,enter,fail,retry,succeed,abandon,pause,resume,enterReview,skip,leaveReview,canEnterHall});
}
