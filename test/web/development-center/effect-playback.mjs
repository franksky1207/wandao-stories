// Pure test-center playback planning. Never generates targets, authority events or outcomes;
// each fixture's existing renderer duration is the scheduling boundary.
import {combinationLimit,combinationModes} from '../../src/battle/presentation/studio-schedule.mjs';
export {combinationLimit,fixtureDuration,scheduleFixtures} from '../../src/battle/presentation/studio-schedule.mjs';
const MAX_COMBINATION=combinationLimit;
const isProfile=p=>p&&typeof p.id==='string';
const tierOrder={'I':1,'II':2,'III':3,'IV':4};
const formalKey=p=>{
  const match=/^(\d{2})([AB])-(I|II|III|IV)$/.exec(p?.id||'');
  if(p?.category==='skill'&&match&&Number(match[1])>=1&&Number(match[1])<=40)return [+match[1],match[2]==='A'?0:1,tierOrder[match[3]]];
  const item=/^(\d{2})D$/.exec(p?.id||'');
  if(p?.category==='item'&&item&&Number(item[1])>=1&&Number(item[1])<=40)return [+item[1],2,0];
  return null;
};
const compareKey=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2];
const rows=profiles=>Array.isArray(profiles)?profiles:Object.values(profiles||{});
const school=id=>id.slice(0,2);
const ability=id=>id.split('-')[0];
const validModes=new Set(combinationModes);
const rnd=rng=>Math.max(0,Math.min(1-Number.EPSILON,Number(rng())||0));

export function formalEffects(profiles){
  const keyed=[],seen=new Set();
  for(const p of rows(profiles)){
    if(!isProfile(p)||seen.has(p.id))continue;
    const key=formalKey(p);
    if(key){seen.add(p.id);keyed.push({p,key});}
  }
  return keyed.sort((a,b)=>compareKey(a.key,b.key)).map(x=>x.p);
}

export function legalVariants(profile){
  const raw=profile?.supportedVariants;
  const result=Array.isArray(raw)?raw.filter(v=>typeof v==='string'&&v.length):[];
  return [...new Set(result.length?result:['default'])];
}
export function legalVariant(profile,preferred='default',rng){
  const legal=legalVariants(profile);
  if(typeof rng==='function'&&(preferred==null||preferred==='random'))return legal[Math.floor(rnd(rng)*legal.length)];
  return legal.includes(preferred)?preferred:legal.includes('default')?'default':legal[0];
}

export function randomEffects(profiles,count=MAX_COMBINATION,rng=Math.random){
  const pool=formalEffects(profiles).map(p=>p.id);
  const n=Math.max(0,Math.min(MAX_COMBINATION,pool.length,Number.isFinite(+count)?Math.trunc(+count):0));
  for(let i=0;i<n;i++){
    const j=i+Math.floor(rnd(rng)*(pool.length-i));
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool.slice(0,n);
}

// All group selections are authoritative profile IDs. SYS can play individually;
// it is never counted in a school, all-school, tier or random/selected skill mix.
export function effectQueue(profiles,{scope='single',effectId,ids=[],mode='simultaneous'}={}){
  const all=rows(profiles).filter(isProfile),formals=formalEffects(all),validIds=new Set(formals.map(p=>p.id)),selected=all.find(p=>p.id===effectId);
  if(scope==='combo'){
    const distinct=[...new Set(Array.isArray(ids)?ids:[])];
    if(!distinct.length)return [];
    if(distinct.length>MAX_COMBINATION)throw new RangeError('A presentation combination can contain at most '+MAX_COMBINATION+' effects.');
    if(distinct.some(id=>!validIds.has(id)))throw new RangeError('A presentation combination must contain only formal effect IDs.');
    if(!validModes.has(mode))throw new RangeError('Unknown combination playback mode '+mode);
    return [{ids:distinct,mode}];
  }
  let list=[];
  if(scope==='all')list=formals.map(p=>p.id);
  else if(scope==='single'){
    if(selected&&(validIds.has(selected.id)||selected.category==='system'))list=[selected.id];
  } else if((scope==='school'||scope==='tiers')&&selected&&validIds.has(selected.id)){
    list=formals.filter(p=>scope==='school'?school(p.id)===school(selected.id):ability(p.id)===ability(selected.id)).map(p=>p.id);
  } else if(!['school','tiers'].includes(scope))throw new RangeError('Unknown playback scope '+scope);
  return list.map(id=>({ids:[id],mode:'simultaneous'}));
}

/**
 * Single cancellable transport for UI host.
 * onPlay is an async clip/scene setup callback. The host checks context.isCurrent()
 * before applying every async result and honors context.isPaused(). Playback itself
 * is driven by the existing renderer, so there are no wall-clock finish timers.
 * Feed complete(token) only for the renderer's matching completed clip.
 */
export function createPlaybackTransport({onPlay=()=>{},onStop=()=>{},onPause=()=>{},onResume=()=>{},onChange=()=>{},onError=()=>{}}={}){
  let queue=[],index=-1,loop=false,status='idle',token=0,ready=false;
  const cloneStep=step=>({ids:[...step.ids],mode:step.mode});
  function getState(){return {queue:queue.map(cloneStep),index,step:index<0||!queue[index]?null:cloneStep(queue[index]),loop,status,token,ready};}
  const notify=()=>onChange(getState());
  const context=t=>({token:t,isCurrent:()=>t===token&&['loading','playing','paused'].includes(status),isPaused:()=>status==='paused',getState});
  function cancel(reason){
    const oldToken=token;token++;ready=false;
    onStop({reason,token:oldToken});
  }
  function launch(i){
    index=i;status='loading';ready=false;const t=++token,c=context(t);
    notify();
    let result;
    try{result=onPlay(cloneStep(queue[index]),c);}catch(error){result=Promise.reject(error);}
    return Promise.resolve(result).then(()=>{
      if(!c.isCurrent())return false;
      ready=true;
      if(status==='paused')onPause(c);else status='playing';
      notify();return true;
    }).catch(error=>{
      if(!c.isCurrent())return false;
      cancel('error');status='error';onError(error);notify();return false;
    });
  }
  function start(steps,options={}){
    if(!Array.isArray(steps)||steps.some(s=>!s||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>MAX_COMBINATION||!validModes.has(s.mode)))throw new TypeError('Invalid presentation playback queue.');
    cancel('replace');queue=steps.map(cloneStep);loop=Boolean(options.loop);index=-1;
    if(!queue.length){status='idle';notify();return Promise.resolve(false);}
    return launch(0);
  }
  function complete(t){
    if(t!==token||status!=='playing'||!ready)return false;
    const next=index+1;
    if(next<queue.length||loop){
      cancel('advance');void launch(next<queue.length?next:0);
    }else{
      cancel('finished');status='finished';notify();
    }
    return true;
  }
  function pause(){
    if(status!=='playing'&&status!=='loading')return false;
    status='paused';onPause(context(token));notify();return true;
  }
  function resume(){
    if(status!=='paused')return false;
    status=ready?'playing':'loading';if(ready)onResume(context(token));notify();return true;
  }
  function replay(){return start(queue,{loop});}
  function stop(){cancel('stop');status='idle';index=-1;notify();}
  function setLoop(value){loop=Boolean(value);notify();}
  return {getState,start,complete,pause,resume,replay,stop,setLoop};
}
