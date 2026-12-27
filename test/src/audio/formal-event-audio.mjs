// Read-only projection of the stage3 authored sound mapping onto actual normalized events.
// No authority calculation, target selection, or simulated event fabrication.
import {FORMAL_AUDIO_MAP,GLOBAL_AUDIO_MAP} from './formal-audio-map.generated.mjs';
const reject=new Set(['immune','resisted','resist','immunity','resistance','rejected-immunity','hard-control-immune','control-immune','抗性','免疫','免控']);
const typeOf=e=>e.type??e.eventType??e.kind;
const isFloating=v=>['floating','air','float'].includes(v);
const g=(key,priority,role='global')=>(GLOBAL_AUDIO_MAP['au-global-'+key]??[]).map(id=>({id,priority,role,requirementId:'au-global-'+key}));
const cue=(bindings,roles,priority)=>bindings.filter(b=>roles.includes(b[1])).flatMap(b=>b[2].map(id=>({id,priority,role:b[1],requirementId:b[0]})));
const marker=(row,reg)=>row.sequence.filter(x=>reg.test(x[0])).flatMap(x=>x[1]);
function skillSegment(row,e){
 const n=e.segmentIndex??e.segment;
 const i=typeof n==='string'&&/^\d+(?:\.\d+)?$/.test(n)?Number(n.split('.')[0]):n;
 if(Number.isInteger(i)&&i>=0&&row.segments[i]?.[0]===i)return row.segments[i];
 // Alternate source events may carry only an explicit semantic kind; never use an arbitrary segment.
 const same=row.segments.filter(s=>s[1]===e.kind);return same.length===1?same[0]:null;
}
function itemBindings(row,type){
 const stages=row.sequence.filter(([event,bs])=>bs.length);
 // Explicit item identity on the event is mandatory. No inference from normal hits/deaths.
 if(type==='heal'){return stages.filter(([event])=>/^heal$/.test(event)).flatMap(x=>x[1]).concat(stages.length===1?stages[0][1]:[])}
 if(type==='segment'){const s=stages.filter(([event])=>/segment|^authority:(?!R；|P；|N\d+；|Q；|C；)/i.test(event)&&!/^hit$/.test(event));return (s.length?s:stages.slice(0,1)).flatMap(x=>x[1])}
 if(type==='hit'||type==='damage'){const selected=stages.filter(([event])=>/\bhit\b|^authority:(?!R；|P；|N\d+；|Q；|C；)/i.test(event));return (selected.length?selected.slice(-1):stages.slice(-1)).flatMap(x=>x[1])}
 if(type==='control'){return (stages.filter(([event])=>/control|displacement|移|Q；/i.test(event)).length?stages.filter(([event])=>/control|displacement|移|Q；/i.test(event)):stages.slice(-1)).flatMap(x=>x[1])}
 return stages.slice(0,1).flatMap(x=>x[1]);
}
const distinct=entries=>{const keep=new Map();for(const c of entries){const a=keep.get(c.id);if(a){a.priority=Math.min(a.priority,c.priority);if(c.requirementId&&!a.requirementIds.includes(c.requirementId))a.requirementIds.push(c.requirementId)}else keep.set(c.id,{...c,requirementIds:c.requirementId?[c.requirementId]:[]})}return [...keep.values()]};
export function mapFormalAudioEvent(e){
 if(!e||typeof e!=='object'||e.accepted===false&&typeOf(e)!=='control'||e.previewOnly&&e.cueOnly)return [];
 const type=typeOf(e),row=FORMAL_AUDIO_MAP[e.effectId],item=/^\d\dD$/.test(e.effectId??''), seg=row&&!item?skillSegment(row,e):null,bs=seg?.[3]??[],kind=seg?.[1]??e.kind;
 const actorKind=e.actor?.kind??e.actorKind??e.kind;
 const targetPlayer=e.targetTeam==='player'&&(e.targetKind==='player'||e.targetId==='player')||e.targetKind==='player'||e.targetId==='player';
 const damage=Number(e.amount??e.actual??e.effectiveDamage??e.damage??0);
 let out=[];
 const add=(b,roles,p)=>out.push(...cue(b,roles,p));
 const global=(name,p)=>out.push(...g(name,p));
 const priority=e.major||e.critical?1:2;
 if(type==='bossEnter')global('boss-enter',0);
 else if(type==='death'){
  const victim=e.targetKind;
  if(victim==='boss'&&e.targetTeam==='enemy')global('boss-death',0);
  else if(victim==='enemy'&&e.targetTeam==='enemy')global(isFloating(e.targetLocomotion??e.locomotion)?'death-ethereal':'death-ground',2);
  else if(victim==='summon'||victim==='decoy')return []; // their authority summonEnd owns exit.
 }
 else if(type==='cast'){
  if(item&&row)add(itemBindings(row,type),['itemTrigger'],2);
  else if(row)add(row.cast,['cast'],3);
  else if(e.family==='B'||e.skillId==='B'||e.effectId==='SYS-BASIC')global('basic-windup',3);
 }
 else if(type==='heal'){
  if(!(damage>0)||e.accepted===false||['regen','onkill'].includes(e.source))return [];
  if(item&&row)add(itemBindings(row,type),['itemTrigger'],1);
  else if(row)add(bs,['heal','hit','segment'],1);
  if(!out.length)out.push({id:'S17-a',priority:1,role:'heal'});
 }
 else if(type==='control'){
  if(e.accepted!==true){
   if(e.accepted===false&&reject.has(String(e.reason??e.status??'')))out.push({id:'G06',priority:1,role:'immunity'});
   return distinct(out)
  }
  if(item&&row)add(itemBindings(row,type),['itemTrigger'],1);
  else if(row){
   add(bs,['control','controlOrSegment'],1);add(marker(row,/^control$|move\/control/i),['control','controlOrSegment'],1);
   if(['induce','taunt'].includes(e.kind))add(marker(row,/合法目標轉向/i),['retarget'],1)
  }
  if(!out.length)out.push({id:'S18-a',priority:1,role:'control'});
 }
 else if(type==='hit'||type==='damage'){
  if(!(damage>0)||e.hit===false)return [];
  if(seg?.[2]==='heal'||seg?.[2]==='control')return [];
  if(item&&row)add(itemBindings(row,type),['itemTrigger'],priority);
  else if(row){add(bs,['hit'],priority);add(bs.filter(b=>b[1]==='segmentOrSummonEnd'&&/-contact$|-hit$/.test(b[0])),['segmentOrSummonEnd'],priority)}
  // A contact is itself authority; if a skill has only origin/flight art, apply material receiver cue.
  if(!out.length){
   if(targetPlayer&&e.hpAfter!=null&&e.maxHp>0&&e.hpAfter/e.maxHp<=.25)out.push({id:'G01',priority:0,role:'critical-hurt'});
   else global(isFloating(e.targetLocomotion)?'hit-ethereal':e.targetSizeClass==='large'||e.targetKind==='boss'?'hit-hard':'hit-soft',targetPlayer?1:priority);
  }else if(targetPlayer){const critical=e.hpAfter!=null&&e.maxHp>0&&e.hpAfter/e.maxHp<=.25;out.forEach(c=>c.priority=Math.min(c.priority,critical?0:1));if(critical)out.push({id:'G01',priority:0,role:'critical-hurt'});}
 }
 else if(type==='segment'){
  if(!row||seg?.[2]==='heal'||seg?.[2]==='control'||kind==='heal'||kind==='control')return [];
  if(item&&row)add(itemBindings(row,type),['itemTrigger'],2);
  else{
   add(bs.filter(b=>b[1]!=='segmentOrSummonEnd'||!/-contact$|-hit$/.test(b[0])),['segment','start','endOrSegment','segmentOrSummonEnd'],2);
   if(kind==='dotTransfer')add(marker(row,/authority transfer\/segment/i),['segment'],2);
  }
 }
 else if(type==='spawn'){
  if(!['summon','decoy'].includes(actorKind))return [];
  if(row){
   add(marker(row,/^spawn$/i),['start','segment','spawn'],2)
   if(!out.length){
    const entry=row.segments.find(s=>s[1]==='summonEntry')??row.segments.find(s=>s[1]==='summon');
    add(entry?.[3]??[],['start','segment','spawn'],2)
   }
  }
 }
 else if(type==='summonEnd'||type==='summon-end'){
  if(row){const ending=row.segments.filter(s=>s[1]==='summonExit');for(const s of ending) if(e.normalEnd!==false)add(s[3].filter(b=>!/-contact$|-hit$/.test(b[0])),['endOrSegment','segmentOrSummonEnd'],2)}
  // The explicit life-cycle event is distinct from an attack on exit. Do not play a legal-hit cue.
  if(!out.length)global('death-ethereal',2);
 }
 else if(type==='retarget'&&row&&e.accepted===true)add(marker(row,/合法目標轉向/i),['retarget'],2);
 // IDs resolve only to the authoritative 123. Require actual triggers for unavailable presentation details.
 return distinct(out);
}
export function movementCues(e){
 if(!e||!e.from||!e.to||!Number.isFinite(e.t)||e.kind==='player'||e.teleport||e.controlMove)return [];
 const d=Math.hypot(e.to.x-e.from.x,e.to.y-e.from.y);
 if(!(d>0&&d<.075))return []; // presentation-only micro step, exclude discontinuous warps.
 const float=isFloating(e.locomotion);
 return g(float?'hover-pass':e.sizeClass==='large'||e.kind==='boss'?'step-heavy':'step-light',3)
}

// Static route properties only, never event IDs, coordinates, authority damage
// magnitude, or a random/voice selection. The mapper's event predicates are
// retained exactly (including HP critical threshold, accepted/immune, and actor
// lifecycle). Each cached value stays internal to the audio dispatcher.
export function createFormalAudioResolver({limit=8192}={}){
 const cache=new Map();let hits=0,misses=0;
 function resolve(e){
  if(!e||typeof e!=='object')return [];
  const type=typeOf(e),amount=Number(e.amount??e.actual??e.effectiveDamage??e.damage??0);
  const targetPlayer=e.targetTeam==='player'&&(e.targetKind==='player'||e.targetId==='player')||e.targetKind==='player'||e.targetId==='player';
  const segment=e.segmentIndex??e.segment,seg=typeof segment==='string'&&/^\d+(?:\.\d+)?$/.test(segment)?Number(segment.split('.')[0]):segment;
  const key=JSON.stringify([type,e.effectId,seg,e.kind,e.actor?.kind??e.actorKind??e.kind,e.accepted,e.previewOnly&&e.cueOnly?1:0,
   !!(amount>0),e.hit===false,targetPlayer,e.targetKind,e.targetTeam,isFloating(e.targetLocomotion),isFloating(e.targetLocomotion??e.locomotion),e.targetSizeClass,
   !!(e.hpAfter!=null&&e.maxHp>0&&e.hpAfter/e.maxHp<=.25),e.reason??e.status,e.family,e.skillId,e.source,!!e.major,!!e.critical,e.normalEnd===false]);
  if(cache.has(key)){hits++;return cache.get(key);}
  misses++;const found=mapFormalAudioEvent(e);if(cache.size>=limit)cache.delete(cache.keys().next().value);cache.set(key,found);return found;
 }
 return {resolve,clear(){cache.clear();},getStats(){return {hits,misses,size:cache.size,limit}}};
}
