// Batch 10: one gameplay bridge, with no story/weekly progression or save writes.
// Challenge outcomes remain owned by the registered challenge modules; quiz outcomes
// use the existing shared session and quiz authority. No offline witness is imported.
import {createSession} from '../interaction/shared/session.mjs';
import {createQuizPrototype,QUIZ_RULES} from '../interaction/shared/prototypes.mjs';
import {getQuizTheme,quizDiagram} from '../interaction/quiz/batch1-quiz.mjs';
import {gameById,guideFor,quizGuideFor,resolveChallengeConfig} from '../interaction/registry.mjs';
import {element,action,progressBar,resultPanel} from '../interaction/shared/view.mjs';

const kindOf = level => ({Q:'quiz',C:'challenge',N:'narrative'})[level?.kind ?? level?.type] ?? (level?.kind ?? level?.type);
const validAcademy = id => typeof id==='string' && /^(0[1-9]|[1-3][0-9]|40)$/.test(id);
const noop = () => {};

// Reject mismatched academy/version IDs; never quietly substitute another board.
// Currently all registered challenge configurations are the approved representatives.
// Later content production can extend the descriptor's configuration resolver.
export function resolveLevel(level) {
 const kind=kindOf(level);
 if(!validAcademy(level?.academyId)) throw new Error('關卡須指定合法的學院編號');
 if(kind==='quiz'){
  const fixture=level.bank==null;
  const theme=fixture?getQuizTheme(level.academyId):null;
  const bank=level.bank??theme.bank;
  const prototype=createQuizPrototype(bank,level.random??Math.random);
  return {kind,academyId:level.academyId,prototype,fixture,scenePath:level.scenePath??theme?.scene??null,
   guide:quizGuideFor(level.academyId)??{goal:'完成全部10題，答對至少6題。',controls:'每題需在10秒內選一個答案。',success:'十題結算時答對至少6題。',failure:'逾時算錯；解析不計時，未通過可免費重新抽題。'}};
 }
 if(kind==='challenge'){
  if(level.config!==undefined||level.formal===true){const r=resolveChallengeConfig({roster:level.roster,versionId:level.versionId,academyId:level.academyId,config:level.config,configId:level.configId,revision:level.revision});return {kind,...r,theme:{academyId:level.academyId,label:r.label}};}
  const versionId=level.versionId;
  const derived=/^(C\d{2})-[1-9]\d*$/.exec(versionId??'')?.[1];
  const gameId=level.gameplayId??level.gameId??derived;
  const game=gameById.get(gameId);
  const version=game?.versions.find(v=>v.id===versionId);
  const theme=version?.themes.find(t=>t.academyId===level.academyId);
  if(!theme||gameId!==derived)throw Error('不存在或尚未實作的挑戰題材：'+versionId+'／'+level.academyId);
  const guide=guideFor(game,version,theme);
  if(!guide)throw Error('挑戰缺少公開引導：'+versionId);
  return {kind,academyId:level.academyId,game,version,theme,guide};
 }
 if(kind==='narrative')throw Error('純劇情由共用故事呈現系統承接，不建立假玩法結果');
 throw Error('未支援的關卡類型');
}

// H1/H2/H5 are shared presentation of the public guide. H3/H4 remain within
// the original game, whose real state determines both feedback and results.
export function makeLevelGuide(guide,{quiz=false}={}){
 const panel=element('section','iw-player-guide');
 panel.setAttribute('aria-label','這關怎麼玩');
 const row=(label,value,cls='')=>{const e=element('p',cls);e.append(element('strong','',label),document.createTextNode('：'+value));return e;};
 panel.append(row('任務',guide.goal,'iw-guide-goal'),row('怎麼玩',guide.controls,'iw-guide-controls'),row('過關條件',guide.success,'iw-guide-success'));
 const more=element('details','iw-guide-more');
 more.append(element('summary','','規則與重試說明'),row('規則',guide.failure));
 for(const [key,label] of [['rules','補充'],['demo','操作示例']]){
  if(guide[key])for(const value of [guide[key]].flat())more.append(row(label,value));
 }
 panel.append(more);
 if(!quiz&&guide.hint){
  const hint=element('details','iw-guide-hint');hint.append(element('summary','','卡關時，可以這樣想'));
  for(const value of [guide.hint].flat())hint.append(element('p','',value));
  panel.append(hint);
 }
 return panel;
}

/**
 * Host API: mountLevel({container,level,assetURL,playSound,onResult,onRetry}).
 * onResult receives a real terminal result once per attempt. No next/settle
 * callback is callable by a player without completing the authority module.
 * onRetry receives {kind,previousResult}, including null for native challenge
 * resets before any terminal outcome. Return false to reject a host-side retry.
 * Caller owns abandon/return, progression and post-success dialogue.
 */
export function mountLevel({container,level,assetURL=p=>p,playSound=noop,onResult=noop,onRetry=noop}={}){
 if(!container?.replaceChildren)throw Error('關卡需具有掛載區');
 const resolved=resolveLevel(level),{kind}=resolved;
 const frame=element('article','iw-frame story-level-frame'+(kind==='challenge'?' iw-game-frame':''));
 const bar=element('header','iw-frame-head');
 const tags=element('div','iw-tags');
 const status=element('span','iw-chip iw-round-status','準備開始');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');tags.append(status);
 bar.append(tags);frame.append(bar);
 const area=element('section','iw-play-area'),footer=element('div','iw-actions');
 frame.append(area,footer);container.replaceChildren(frame);
 let disposed=false,round=0,terminal=null,blocked=false,session=null,challenge=null,previous=null,clock=null;
 const sound=cue=>{if(!disposed&&!blocked)playSound(cue);};
 function resetAttempt(){
  if(disposed||blocked||terminal?.success)return false;
  if(onRetry({kind,previousResult:terminal&&structuredClone(terminal)})===false)return false;
  round++;terminal=null;
  delete frame.dataset.result;status.textContent='遊玩中';
  return true;
 }
 function finish(result){
  if(disposed||blocked||terminal||typeof result?.success!=='boolean')return;
  terminal=structuredClone(result);
  const ownRound=round,final=terminal;
  frame.dataset.result=result.success?'success':'failure';
  status.textContent=result.success?'✓ 通關':'○ 未通關';
  // Native outcome callbacks may run during the game's render. Let its last
  // frame and sound finish synchronously before notifying the outer flow.
  queueMicrotask(()=>{
   if(disposed||blocked||ownRound!==round||terminal!==final)return;
   if(result.success&&kind==='challenge')challengeRoot.inert=true;
   onResult(structuredClone(final));
  });
 }
 let challengeRoot=null;
 if(kind==='challenge'){
  const {game,version,theme,guide}=resolved;
  const heading=element('span','iw-chip',game.name+'・'+version.name);
  tags.prepend(heading);
  const mount=element('div','iw-game-mount');challengeRoot=mount;
  area.append(makeLevelGuide(guide),mount);
  status.textContent='遊玩中';
  challenge=game.mount({container:mount,versionId:version.id,academyId:theme.academyId,...(resolved.config!==undefined?{config:resolved.config,configId:resolved.configId,revision:resolved.revision}:{}),assetURL,
   playSound:sound,onResult:finish,onReset:()=>{
    // A few realtime modules call reset() during their initial mount. That
    // initializes the first attempt, rather than restarting a player attempt.
    if(!challenge)return;
    if(!resetAttempt()){blocked=true;mount.inert=true;}
   }});
  if(!challenge||typeof challenge.dispose!=='function'||typeof challenge.getState!=='function'||typeof challenge.reset!=='function'){
   challenge?.dispose?.();frame.remove();throw Error('挑戰缺少完整掛載生命週期');
  }
 }else{
  const {prototype,academyId,guide,scenePath}=resolved;
  // Reuse one thumbnail across all ten questions and their reviews. Start
  // decoding it during the untimed ready screen, not after a timer starts.
  const thumb=scenePath?element('img','iw-quiz-thumb'):null;
  if(thumb){
   thumb.alt='學院場景';thumb.decoding='async';thumb.src=assetURL(scenePath);
   void thumb.decode?.().catch(()=>{});
  }
  function dispatch(type,info={}){
   if(disposed||terminal)return;
   const s=session.getState();
   const accepted=session.dispatch({type,sessionId:s.sessionId,...info});
   if(accepted&&type==='answer')sound('interaction');
  }
  function replay(){
   if(!session||!terminal||terminal.success||!resetAttempt())return false;
   previous=null;clock=null;session.reset();
   frame.scrollIntoView?.({block:'start',behavior:'instant'});return true;
  }
  function render(s){
   if(disposed||s.status==='idle')return;
   // A timer tick does not replace focus, SVG, or answer targets.
   if(previous&&s.status==='active'&&!s.review&&!previous.review&&s.index===previous.index&&s.sessionId===previous.sessionId&&clock){
    clock.update(s.remainingMs);previous=s;return;
   }
   previous=s;area.replaceChildren();footer.replaceChildren();clock=null;
   if(s.status==='complete'){
    const {correct,total,success}=s.result;
    const panel=resultPanel(success?'問答通過':'問答未通過',
     '答對 '+correct+'／'+total+' 題。'+(success?'已達通關條件。':'還差 '+(QUIZ_RULES.passCorrect-correct)+' 題才通過，可免費重新抽題。'),{success});
    const distribution=element('div','iw-distribution');
    for(const [i,a] of s.answers.entries()){
     const cell=element('span',a.correct?'':'wrong',(i+1)+(a.correct?'✓':'×'));
     cell.setAttribute('aria-label','第'+(i+1)+'題'+(a.correct?'正確':'錯誤'));distribution.append(cell);
    }
    panel.append(distribution);area.append(panel);
    if(!success)footer.append(action('免費重抽重試',replay,{primary:true,id:'retry'}));
    sound(success?'success':'failure');finish({...s.result,answers:s.answers.map(a=>({correct:a.correct,timeout:a.timeout}))});
    return;
   }
   const top=element('div','iw-quiz-top');
   if(thumb)top.append(thumb);
   if(!s.review){clock=progressBar();clock.update(s.remainingMs);top.append(clock.outer);}
   else top.append(element('span','iw-chip','解析不計時'));
   const info=element('div','iw-quiz-progress');
   info.append(element('span','iw-chip','第 '+(s.index+1)+'／'+s.total+' 題'),element('span','iw-chip','已答對 '+s.answers.filter(a=>a.correct).length+' 題｜目標至少6題'));
   area.append(top,info,element('h3','iw-question',s.question.prompt));
   const diagram=quizDiagram(s.question.diagram);if(diagram)area.append(diagram);
   const opts=element('div','iw-options');
   for(const [i,answer] of s.question.options.entries()){
    const b=action('',()=>dispatch('answer',{index:i,expectedIndex:s.index}),{disabled:!!s.review,id:'answer-'+i});
    b.classList.add('iw-option');b.append(element('strong','',String.fromCharCode(65+i)),element('span','',answer));
    if(s.review&&i===s.review.correctIndex)b.classList.add('iw-correct');
    if(s.review&&!s.review.correct&&i===s.review.selectedIndex)b.classList.add('iw-wrong');
    opts.append(b);
   }
   area.append(opts);
   if(s.review){
    const review=element('div','iw-review');review.setAttribute('role','status');
    review.append(element('strong','',s.review.timeout?'時間到，這題未答對':s.review.correct?'答對了':'這題未答對'),
      element('div','',s.review.timeout?'你沒有在10秒內選答案。':'你的答案：'+s.question.options[s.review.selectedIndex]),
      element('div','','正確答案：'+s.question.options[s.review.correctIndex]),element('div','','為什麼：'+s.review.explanation),
      element('small','','看完解析再繼續，不計時。'));
    area.append(review);footer.append(action(s.index===s.total-1?'查看結算':'下一題',()=>{
     dispatch('next',{expectedIndex:s.index});frame.scrollIntoView?.({block:'start',behavior:'instant'});
    },{primary:true,id:'next'}));
   }
  }
  session=createSession({prototype,context:{gameplayId:'Q',versionId:'Q',academyId,fixtureId:level.fixtureId??(resolved.fixture?'test-only':'external-bank')},onChange:render});
  // The existing quiz prototype deliberately does not pause its active clock.
  // Background policy remains an unresolved formal rule; we do not invent one.
  const ready=element('div','iw-quiz-top');if(thumb){ready.append(thumb,element('span','iw-sub','學院知識問答'));area.append(ready);}
  area.append(makeLevelGuide(guide,{quiz:true}),element('h3','iw-question','準備好再開始十題問答'),
   element('p','iw-sub','每題作答10秒；看完解析再自行進入下一題。'));
  footer.append(action('開始問答',()=>{
   if(disposed||session.getState().status!=='idle')return;
   status.textContent='遊玩中';session.start();frame.scrollIntoView?.({block:'start',behavior:'instant'});
  },{primary:true,id:'start'}));
 }
 return {
  kind,
  getState:()=>({kind,terminal:terminal&&structuredClone(terminal),state:challenge?.getState()??session?.getState()??null,disposed}),
  retry(){
   if(disposed||blocked||terminal?.success)return false;
   if(kind==='challenge'){challenge.reset();return !blocked;}
   const button=footer.querySelector('[data-action="retry"]');
   if(!button||!terminal)return false;button.click();return !terminal;
  },
  pause(){return challenge?.pause?.()??session?.pause?.()??false;},
  resume(){return challenge?.resume?.()??session?.resume?.()??false;},
  dispose(){
   if(disposed)return;disposed=true;round++;session?.leave();challenge?.dispose();frame.remove();
  }
 };
}
