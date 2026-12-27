// Shared 4B presentation-only preview compiler. No simulation, target selection or combat outcome calculation.
import {referenceShape} from './candidate-geometry.mjs';
import {allSourceProfiles} from './all-profile-source.mjs';
import {design01to20} from './design-01-20.mjs';
import {design21to40} from './design-21-40.mjs';
import {profiles as representativeProfiles,buildFixture as representativeFixture} from './profiles.mjs';
const reps=new Map(representativeProfiles.map(p=>[p.id,p]));
const designs=new Map([...design01to20,...design21to40].map(d=>[d.id,d]));
const safeColor=/^#[\da-f]{6}$/i;
const pt=(x,y)=>({x,y}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const p0=pt(.5,.85),scale=.07,eps=1e-9;
const aliases={droplet:'vial',zigzag:'lightning',shards:'crystal',rings:'orbit',blocks:'stone',chalk:'glyph',joints:'loom',formation:'blade',tablet:'relic',punctuation:'ink',gavel:'verdict',box:'grid',strings:'thread',lanes:'ink',panel:'frame',bowl:'steam',pool:'water',hand:'stone'};
function sampleTarget(p){let reach=Number(p.reference?.range?.reach)||0,rad=Number(p.reference?.range?.areaRadius)||0;return pt(.5,clamp(.85-Math.min(.27,Math.max(.055,(reach||rad||4)*scale*.70)),.25,.8));}
const actualDependency=(s,d)=>Boolean(s.requires||s.everyValidRoots||s.eventFamily==='S'||s.eventFamily==='heal'||s.generationGroup||s.allowRetargetOnce||d?.conditional||isPositionDependent.test(s.kind));
const isStraight=new Set(['projectile','penetration','direct','sameTarget','palm','writtenBlade','letterBlade','edgeCut','soundline','sweep','archLeg','sidePalm','vertical','shortFlame']);
const isArea=new Set(['direct','dot','blast','freezeImpact','floorTile','rootCore','inner','seal','repeat','fixedReplay','grappleImpact']);
const isPoint=new Set(['direct','sameTarget','wordPin','ledgerThreshold','seal','noteEnd','center','palmSeal','heart']);
const isPositionDependent=/return|transfer|chain|bounce|branch|split|retarget|summon|orbit|portal|kill|exit|ending|intersection|shatter|imitation|flank|grapple|wall|relay|ledger|frame|corner|fold|replay/i;
const repVariants={
 '01A-I':['default','miss'],'01A-II':['default','miss'],'01A-III':['default','miss'],'01A-IV':['default','miss'],
 '04B-IV':['default','boss','miss'],'07A-IV':['default','solo','miss'],'09A-IV':['default'],'11A-IV':['default','solo','miss'],'13A-IV':['default','miss'],
 '14A-IV':['default','miss'],'20D':['default'],'24B-IV':['default','miss'],'30D':['default','wall'],'31A-IV':['default','miss'],
 '33A-IV':['default','miss'],'35A-IV':['default','boss','earlyDeath'],'36A-IV':['default'],'38D':['default'],'40A-IV':['default','miss'],
 'SYS-BOSS':['default'],'SYS-DEATH':['default']
};
function demonstrable(p,s,d) {
 if(!d||s.requires||s.everyValidRoots||s.eventFamily==='S'||s.eventFamily==='heal'||s.generationGroup||s.allowRetargetOnce||d.conditional||isPositionDependent.test(s.kind))return false;
 if(d.geometry==='line')return isStraight.has(s.kind)&&s.index===0&&Number(p.reference?.range?.reach)>0;
 if(d.geometry==='point')return isPoint.has(s.kind)&&s.index===0;
 if(d.geometry==='area')return isArea.has(s.kind)&&Number(p.reference?.range?.areaRadius)>0&&s.index===0;
 return false;
}
function profile(row){
 const d=designs.get(row.id);if(!d)throw Error('Missing 4B design '+row.id);
 if(!Array.isArray(d.palette)||!d.palette.length||!d.palette.every(c=>safeColor.test(c)))throw Error('Invalid palette '+row.id);
 if(d.segments.length!==row.segments.length||d.segments.some((s,i)=>s.index!==row.segments[i].index||s.kind!==row.segments[i].kind))throw Error('Source segment mismatch '+row.id);
 const visual={palette:d.palette,style:d.style,motif:d.motif,motifKind:d.motifKind,tierCue:d.tierCue??row.tierCue,decorative:d.decorative??'',description:d.description??row.requiredSequence,fixtureNote:d.fixtureNote??row.presentationRisk};
 const segmentCues=d.segments.map((s,i)=>{const src=row.segments[i],shape=referenceShape(row,src,p0,sampleTarget(row));return {...s,motifKind:aliases[s.motif]??s.motif??d.motifKind,previewMode:shape?(actualDependency(src,s)?'conditional-geometry':'nominal'):demonstrable(row,src,s)?'nominal':'conditional',shapeSource:shape?'3A研究樣本幾何':'來源方向提示'};});
 const special=reps.get(row.id);
 const selfHeal=row.category==='skill'&&row.segments.every(s=>s.eventFamily==='heal'),summon=Boolean(row.summonConfig);
 // Source fields are not overwritten by visual-only design rows. Numeric sources are read-only candidates, not formal live numbers.
 if(special)return {...row,...visual,rank:row.tier,segmentCues,previewKind:'representative',supportedVariants:repVariants[row.id]??['default'],supportedTeams:['01A','04B','07A','40A'].includes(row.skillId)?['player','enemy']:['player'],fixtureNote:'4A已驗代表性隔離合成樣本，數值與座標非實戰；'+visual.fixtureNote};
 const partly=segmentCues.some(s=>s.previewMode==='nominal'||s.previewMode==='conditional-geometry')||['02D','03D','39D'].includes(row.id);
 return {...row,...visual,rank:row.tier,segmentCues,previewKind:partly||selfHeal||summon?'nominal':'conditional',supportedVariants:['default'],supportedTeams:['player'],fixtureNote:(summon?'合法施放樣本顯示原生召物及自然生命週期；攻擊、命中、移動與條件段仍須權威事件。':selfHeal?'合法自療樣本選已失血施術者，僅按候選段示意有效缺口截斷，不聲稱實際引擎。':partly?'部分來源幾何可展示，其餘條件段僅為非判定提示。':'條件序列、原生段次及視覺母題可展示；未知觸發只提示，不宣稱實際發動。')+visual.fixtureNote};
}
export const profiles=Object.freeze([...allSourceProfiles.map(profile),...representativeProfiles.filter(p=>p.category==='system').map(p=>({...p,previewKind:'representative',supportedVariants:['default'],supportedTeams:['player'],fixtureNote:'4A已驗代表性隔離合成系統事件。'}))]);
const byId=new Map(profiles.map(p=>[p.id,p]));
export const getProfile=id=>byId.get(id);
const actor=(id,team,kind,p,hp=1000)=>({id,team,kind,sizeClass:kind==='player'?'player':kind==='boss'?'boss':'medium',x:p.x,y:p.y,slot:kind==='player'?'player':kind==='boss'?'boss':'enemy',hp,maxHp:1000});
const cueModule=(p,h,s)=>{
 const candidates=s?.eventFamily==='S'?['V09','V08']:s?.eventFamily==='T'?['V06','V10','V07']:h==='line'?['V02','V01']:h==='path'?['V01','V04','V03']:h==='area'?['V06','V05']:h==='cone'?['V05','V02']:h==='summon'?['V09','V08']:h==='orbit'?['V05','V07']:['V13','V10','V07','V12'];
 return candidates.find(x=>p.moduleIds.includes(x))??p.moduleIds.find(x=>!['V12','V16','V15'].includes(x))??'V16';
};
// No collision or state calculations: scene coordinates merely instantiate a legal in-range example.
function genericFixture(p){
 const actors=[],events=[];const reach=Number(p.reference?.range?.reach)||0;
 const refRadius=Number(p.reference?.range?.areaRadius)||0;
 const selfHeal=p.segments.length>0&&p.segments.every(s=>s.eventFamily==='heal');
 const summon=p.summonConfig;
 const target=sampleTarget(p);
 actors.push(actor('player','player','player',p0,selfHeal?650:1000),actor('enemy-1','enemy','enemy',target));
 const root=p.id+'::sample';let last=0;
 const emit=(t,type,fields={})=>{events.push({t,type,effectId:p.id,actorId:'player',team:'player',rootId:root,sourcePoint:p0,point:p0,module:'V16',...fields});last=Math.max(last,t+(fields.duration??0));};
 const cue=(t,module,point,s,h,note)=>emit(t,'cast',{module,point,duration:.36,previewOnly:true,cueOnly:true,decorative:true,candidateSegmentIndex:s?.index,candidateFamily:s?.eventFamily,candidateTargetCap:s?.targetCap,candidateKind:s?.kind,geometryHint:h,condition:note,motifKind:s?p.segmentCues[s.index].motifKind:p.motifKind,kind:'previewCue'});
 if(p.category==='item'){
   // A conditional item cue must never imply an actual proc or fifth skill tier.
   const n=p.itemNumeric;
   // Visual cue is shortened for this isolated display; no independent periodic timer claimed.
   cue(0,'V14',target,null,'point',p.trigger+'；'+p.guard);
   const condition=p.trigger+'；'+p.guard;
   // Conditional source effect illustration, no proc, no new root, no actual HP/target/control.
   const targetPoint=n.resolution==='heal'?p0:target;
   if(!['02D','03D','39D','replay','pairedObject'].includes(p.id)&&!['replay','pairedObject'].includes(n.resolution)){
     const areaTypes=['collisionArea','markOnKill','dotArea','contactObject','timedMark','directAndDisplacement'],radius=n.radius??n.siteRadius;
     let geometry={kind:'point',point:targetPoint};
     if(areaTypes.includes(n.resolution)&&Number(radius)>0)geometry={kind:'area',center:targetPoint,radius:radius*scale};
     else if(['projectile','wave','killLine','charge'].includes(n.resolution)&&Number(n.maxDistance)>0)geometry={kind:'line',start:targetPoint,end:pt(targetPoint.x,targetPoint.y-n.maxDistance*scale),width:0};
     emit(.35,'segment',{module:'V14',kind:'conditionalItemSample',geometry,point:targetPoint,previewOnly:true,conditionalPreview:true,condition,candidateTrigger:n.legalTrigger,candidateTargetCap:n.targetCap,motifKind:p.motifKind,duration:.5});
   }
   // Show proven independent fixed-area geometry only for the periodic slow zone; no actual slowed state.
   if(p.id==='02D'&&Number(n.segments?.[1]?.radius)>0){
    emit(.3,'segment',{module:'V14',point:target,geometry:{kind:'point',point:target},duration:.3,previewOnly:true,kind:'periodicCenter',candidateItemSegment:0,targetCap:n.segments[0].targetCap});
    emit(.3,'segment',{module:'V14',point:target,geometry:{kind:'area',center:target,radius:n.segments[1].radius*scale},duration:.3,previewOnly:true,kind:'periodicFragments',candidateItemSegment:1,targetCap:n.segments[1].targetCap,excludeCenter:true});
   }else if(p.id==='39D'&&Number(n.maxDistance)>0){
    emit(.3,'segment',{module:'V14',point:target,geometry:{kind:'line',start:p0,end:pt(p0.x,p0.y-n.maxDistance*scale),width:0},duration:.5,previewOnly:true,kind:'periodicRoller',candidateItemSegment:0,targetCap:n.segments[0].targetCap});
    cue(.8,'V14',pt(p0.x,p0.y-n.maxDistance*scale),null,'point','滾輪碎片須由合法接觸終點及互異靶生成；此處只顯示提示。');
   }else if(p.id==='03D'&&Number(n.radius)>0&&Number(n.durationSeconds)>0){
    emit(.3,'segment',{module:'V06',point:target,geometry:{kind:'area',center:target,radius:n.radius*scale},duration:n.durationSeconds,persistent:true,markerOnly:true,previewOnly:true,kind:'independentPeriodicZone',instanceId:root+'::zone',candidateTrigger:n.legalTrigger});
    emit(.3+n.durationSeconds,'end',{instanceId:root+'::zone',point:target});
   }
 }else if(selfHeal){
   // Chosen legal injured caster; exact candidate percent, explicit synthetic effective heal.
   emit(0,'cast',{decorative:true,duration:.16});let hp=650;for(let s of p.segments){let amount=Math.min(1000-hp,s.healMaxHpPct*10);if(!(amount>0)){cue(s.delaySeconds,'V07',p0,s,'point','已滿血，無有效治療');continue;}
     emit(s.delaySeconds,'segment',{module:'V07',point:p0,geometry:{kind:'point',point:p0},previewOnly:true,segmentIndex:s.index,family:s.eventFamily,kind:s.kind,targetCap:s.targetCap,duration:.3});
     emit(s.delaySeconds,'heal',{module:'V12',point:p0,targetId:'player',segmentIndex:s.index,family:'heal',amount,hpBefore:hp,hpAfter:hp+amount,syntheticAmount:true,previewOnly:true,duration:.45});hp+=amount;
   }
 }else{
   emit(0,'cast',{decorative:true,duration:.16});
   // Explicit legal cast with one base native summon, no quantity copies, no fabricated movement/contact.
   if(summon){const decoy=p.skillId==='35A',site=['14B','18A','35A'].includes(p.skillId)?target:pt(p0.x-.0252,p0.y),id='summon-1',life=summon.lifespanCandidateSeconds;
     const shell={...actor(id,'player',decoy?'decoy':'summon',site,decoy?1000*summon.hpAsPlayerHpFraction:1000),sizeClass:decoy?'player':'medium',maxHp:decoy?1000*summon.hpAsPlayerHpFraction:1000,slot:'summon'};
     emit(0,'spawn',{module:'V09',point:site,targetId:id,actor:shell,kind:shell.kind,previewOnly:true,duration:life});
     emit(life+.01,'summonEnd',{module:'V09',targetId:id,point:site,normalEnd:true,previewOnly:true,duration:.25});
   }
   if(['40A','36B','26B'].includes(p.skillId)&&p.segments.some(s=>s.kind==='dot')&&p.reference?.durationSeconds>0){
      const pulse=p.segments.find(s=>s.kind==='dot'),g=referenceShape(p,pulse,p0,target);if(g){if(g.kind==='path')g.filled=false;emit(0,'segment',{module:'V06',point:target,geometry:g,previewOnly:true,conditionalPreview:true,markerOnly:true,persistent:true,instanceId:root+'::zone',duration:p.reference.durationSeconds,kind:'zonePreview'});emit(p.reference.durationSeconds,'end',{instanceId:root+'::zone',point:target});}
   }
   for(let s of p.segments){
     const d=p.segmentCues[s.index],m=cueModule(p,d.geometry,s);
     if(d.previewMode==='nominal'||d.previewMode==='conditional-geometry'){
       // Reference scale from research model. Width zero means center-line only, never an invented hitbox.
       const center=/以玩家為圓心|周身|原點|自身周圍/.test(p.aim)?p0:target;
       const shape=referenceShape(p,s,p0,target);
       const g=shape??(d.geometry==='area'?{kind:'area',center,radius:refRadius*scale}:d.geometry==='line'?{kind:'line',start:p0,end:target,width:0}:{kind:'point',point:target});
       const conditional=d.previewMode==='conditional-geometry';
       emit(s.delaySeconds,'segment',{module:m,point:g.center??g.point??g.end??center,geometry:g,previewOnly:true,conditionalPreview:conditional,condition:conditional?[s.requires,d.conditional,p.guard].filter(Boolean).join('；'):undefined,duration:.35,segmentIndex:s.index,family:s.eventFamily,kind:s.kind,targetCap:s.targetCap,geometryHint:d.geometry,motifKind:d.motifKind});
     }else {
       // Only preview an art motif at the nominal stage's source timing; never output actual target/hit/health/control/summon.
       cue(s.delaySeconds,m,selfHeal?p0:target,s,d.geometry,[s.requires,s.everyValidRoots?'每'+s.everyValidRoots+'個合法根':null,d.conditional,p.guard].filter(Boolean).join('；'));
     }
   }
 }
 events.sort((a,b)=>a.t-b.t);
 return {events,duration:Math.max(1.5,last+.5),scene:{actors},effectId:p.id,synthetic:true,previewKind:p.previewKind,description:'4B隔離演出預覽；座標、參考節拍為樣本。未確定的條件／狀態只以非判定圖元提示，不計算生命、命中、位移、召物、勝負。',fixtureNote:p.fixtureNote};
}
export function buildFixture(id,opts={}){
 const p=getProfile(id);if(!p)throw Error('Unknown presentation profile '+id);
 const v=p.supportedVariants.includes(opts.variant??'default')?(opts.variant??'default'):'default';
 const team=p.supportedTeams.includes(opts.team??'player')?(opts.team??'player'):'player';
 let out=p.previewKind==='representative'?representativeFixture(id,{...opts,variant:v==='default'?undefined:v,team}):genericFixture(p);
 const fallback=(opts.variant&&opts.variant!==v)||(opts.team&&opts.team!==team);
 return {...out,previewKind:p.previewKind,fixtureNote:p.fixtureNote+(fallback?'；不支援本分支／隊伍，已明確回到合法預設。':'')};
}
export function buildCombinedFixture(ids,opts={}){
 const fixtures=ids.map(id=>buildFixture(id,opts)),events=[],actors=[];let duration=0;
 fixtures.forEach((f,i)=>{const prefix='f'+i+'-',map=k=>!k?k:k==='player'?'player':prefix+k;
  for(const a of f.scene.actors)if(a.id!=='player'||!actors.some(x=>x.id==='player'))actors.push({...a,id:map(a.id)});
  const offset=opts.sequential?duration:i*.08;
  for(const e of f.events)events.push({...e,t:e.t+offset,actorId:map(e.actorId),targetId:map(e.targetId),sourceId:map(e.sourceId),actor:e.actor?{...e.actor,id:map(e.actor.id)}:undefined,rootId:e.rootId?prefix+e.rootId:undefined,instanceId:e.instanceId?prefix+e.instanceId:undefined});
  duration=Math.max(duration,offset+f.duration);
 });
 return {events:events.sort((a,b)=>a.t-b.t),duration,scene:{actors},synthetic:true,description:'4B合成多個隔離演出；不構成正式同場戰鬥或傷害結果。'};
}
export function buildStressFixture(opts={}){
 const ids=['01A-IV','07A-IV','14A-IV','35A-IV','33A-IV','40A-IV','24B-IV','09A-IV','36A-IV','31A-IV'];
 const f=buildCombinedFixture(ids,opts),density=Math.max(f.scene.actors.length,Math.min(200,Number(opts.density)||67));
 for(let i=f.scene.actors.length;i<density;i++)f.scene.actors.push(actor('spectator-'+i,'enemy','enemy',pt(.1+.8*((i*.61803398875)%1),.1+.58*((i*.41421356)%1))));
 return {...f,description:'隔離呈現壓測；新增角色只為背景圖層負載，不進行正式判定。'};
}
