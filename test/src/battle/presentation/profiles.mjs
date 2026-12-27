// 4A representative synthetic authority-event fixtures. Not a damage/AI simulator.
// Timing from preserved research segments; coordinates are explicitly isolated test inputs.
import {sourceProfiles} from './profile-data.mjs';
const styles={'01A':['尺規光刃','#70d8e8'],'07A':['風雷電弧','#b2e7ff'],'13A':['靈舟流線','#95a9ff'],'04B':['異口門面','#b686ff'],'11A':['孢子附著','#acda72'],'14A':['流動夢幕','#e4a4ea'],'35A':['木帛偶影','#e5b78d'],'33A':['畫框刷痕','#f7b4ac'],'09A':['急救清光','#82f4cb'],'36A':['熱湯蒸氣','#f4bd6e'],'38D':['回勢結帶','#4cf0a4'],'30D':['紅砂裁決','#f8aa73'],'20D':['青銅砲片','#d7b879'],'31A':['刻紋重砝碼','#ffd76e'],'40A':['方域格壁','#89d0f9'],'24B':['異界碎晶','#dcbcff']};
const system=(id,name,description)=>({id,skillId:null,tier:null,name,category:'system',school:'戰鬥演出',sourceID:id,source:'research/art/戰鬥呈現與美術規劃.md Q08/Q09',moduleIds:['V12','V16'],modules:['V12','V16'],optionalModuleIds:['V15'],description,motif:name,tierCue:'權威系統事件，非技能',segments:[]});
export const profiles=Object.freeze([...sourceProfiles.map(p=>({...p,style:styles[p.skillId][0],palette:[styles[p.skillId][1]],rank:p.tier})),system('SYS-BOSS','魔王登場','40王共用框外提示、不暫停、不切換BGM'),system('SYS-DEATH','有效擊倒與魔王退場','一般消散、魔王較華麗；只有實際死亡事件')]);
const byId=new Map(profiles.map(p=>[p.id,p]));
export const getProfile=id=>byId.get(id);
const pt=(x,y)=>({x,y}),p0=pt(.5,.85),v=(p,q)=>({x:q.x-p.x,y:q.y-p.y}),norm=(p,q)=>{let d=v(p,q),a=Math.hypot(d.x,d.y)||1;return pt(d.x/a,d.y/a)},dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const lerp=(p,q,a)=>pt(p.x+(q.x-p.x)*a,p.y+(q.y-p.y)*a);
const line=(start,end,width=.0126)=>({kind:'line',start,end,width});
const path=(points,width=.0126,filled=false)=>({kind:'path',points,width,filled});
const point=(center)=>({kind:'point',point:center,center});
const area=(center,radius)=>({kind:'area',center,radius});
const cone=(origin,direction,range,halfAngle)=>({kind:'cone',origin,center:origin,direction,range,halfAngle});
const square=(c,r,fill=false)=>path([pt(c.x-r,c.y-r),pt(c.x+r,c.y-r),pt(c.x+r,c.y+r),pt(c.x-r,c.y+r),pt(c.x-r,c.y-r)],.011,fill);
const actor=(id,team,kind,p,slot=id,hp=1000,maxHp=1000)=>({id,team,kind,sizeClass:kind==='player'?'player':kind==='boss'?'boss':'medium',x:p.x,y:p.y,slot,hp,maxHp});
const E=(i,p,kind='enemy')=>actor('enemy-'+i,'enemy',kind,p);
function entry(id,opts={}) {
 const p=getProfile(id); if(!p)throw new Error('Unknown 4A fixture '+id);
 let team=opts.team==='enemy'&&(['01A','04B','07A','40A'].includes(p.skillId))?'enemy':'player';const actors=[],events=[];const positions=new Map();let serial=0;
 const add=(a)=>{actors.push(a);positions.set(a.id,pt(a.x,a.y));return a.id;};
 add(actor('player','player','player',p0,'player',opts.fullHp?1000:650));
 let source='player',targetSide='enemy';
 if(team==='enemy'){source=add(E(9,pt(.5,.45)));targetSide='player';}
 const start=()=>positions.get(source);
 const addEnemy=(i,p,kind='enemy')=>team==='enemy'?'player':add(kind==='boss'?actor('boss','enemy','boss',p,'boss'):E(i,p));
 const at=id=>positions.get(id);
 const root=()=>id+'::'+source+'::'+serial;
 function emit(t,type,fields={}){events.push({t,type,effectId:id,module:fields.module??p.moduleIds[0],actorId:source,team,rootId:fields.rootId??root(),...fields});}
 const cast=(t=0)=>{serial++;emit(t,'cast',{module:'V16',point:start(),sourcePoint:start(),decorative:true,duration:.15});};
 function seg(i,g,targets=[],options={}) {
   const s=p.segments[i];if(!s)throw Error(id+' invalid segment '+i);
   const {base=0,t=base+s.delaySeconds,module=p.moduleIds[0],duration=.3,show=true,...rest}=options;
   const ids=[...new Set(targets)];if(ids.length>(s.targetCap??0)&&s.eventFamily!=='heal')throw Error(id+' segment cap');
   if(show)emit(t,'segment',{segmentIndex:i,kind:s.kind,family:s.eventFamily,geometry:g,module,sourcePoint:start(),point:g.center??g.end??g.point??start(),duration,...rest});
   for(const k of ids)emit(t+(rest.travelTime??0),'hit',{module:'V12',sourcePoint:start(),point:at(k),targetId:k,segmentIndex:i,kind:s.kind,family:s.eventFamily,amount:30,syntheticAmount:true});
 }
 function control(t,targetId,accepted,from,to,kind,reason,segIndex) {
  emit(t,'control',{module:'V11',point:from,targetId,accepted,status:accepted?'accepted':reason,kind,reason,segmentIndex:segIndex,duration:accepted?.32:.22,from,to,geometry:accepted?line(from,to):point(from)});
  if(accepted&&dist(from,to)>0){emit(t,'move',{module:'V11',targetId,point:to,from,to});positions.set(targetId,to);}
 }
 const isMiss=opts.variant==='miss';let duration=2.5;
 if(p.skillId==='01A'){
   const tier=['I','II','III','IV'].indexOf(p.tier)+1;
   const a=start();const e1=addEnemy(1,pt(.5,.67)),e2=addEnemy(2,pt(.5,.52)),e3=addEnemy(3,tier>=3?pt(.61,.30):pt(.5,.39));
   let points=tier>=3?[a,pt(.5,.52),pt(.65,.2602)]:[a,pt(.5,tier===1?.7126:.4326)];
   if(team==='enemy')points=[a,pt(.5,.8054)];if(isMiss)points=[a,pt(a.x+.25,a.y-.15)];
   const ids=team==='enemy'?['player']:tier===1?[e1]:[e1,e2,e3];
   cast();seg(0,path(points),isMiss?[]:ids,{duration:.45,travelTime:.2});
   if(tier===4)seg(1,path([...points].reverse()),isMiss?[]:ids,{duration:.45,travelTime:.2});
 } else if(p.skillId==='07A'){
   let a=addEnemy(1,pt(.5,.54)),b=addEnemy(2,pt(.61,.47)),c=addEnemy(3,pt(.5,.38));
   let ids=[...new Set(opts.variant==='solo'||team==='enemy'?[a]:[a,b,c])];cast();
   seg(0,path([start(),...ids.map(at)]),isMiss?[]:ids,{module:'V03',duration:.22});
   if(!isMiss){seg(1,point(at(ids.at(-1))),[ids.at(-1)],{module:'V07'});seg(2,point(at(ids[0])),[ids[0]],{module:'V13'});}
 } else if(p.skillId==='13A'){
   let a=addEnemy(1,pt(.5,.43));const finish=isMiss?pt(.85,.42):pt(.5,.4726),origin=start();
   let out=dist(origin,finish)/(.07*4.5);cast();seg(0,line(origin,finish),isMiss?[]:[a],{duration:out,travelTime:out});
   seg(1,line(finish,origin),isMiss?[]:[a],{t:out,duration:out,travelTime:out});
   if(!isMiss)seg(2,line(origin,pt(.5,.29)),[a],{t:2*out,duration:.25});duration=2*out+.6;
 } else if(p.skillId==='04B'){
   const boss=opts.variant==='boss'||team==='enemy',a=addEnemy(1,pt(.5,.53),boss?'boss':'enemy'),from=at(a),d=norm(start(),from),to=pt(from.x+d.x*.14,from.y+d.y*.14),ok=!boss&&!isMiss;cast();
   seg(0,area(from,.1155),isMiss?[]:[a],{module:'V04'});
   if(!isMiss)control(0,a,ok,from,ok?to:from,'fold',ok?'accepted':team==='enemy'?'not-applicable':'immune',0);
   const c=at(a);if(!isMiss)seg(1,area(c,.1155),[a],{module:'V04'});
   if(ok){const end=pt(c.x+d.x*.084,c.y+d.y*.084);seg(2,point(c),[],{module:'V11'});control(.48,a,true,c,end,'push','accepted',2);}
 } else if(p.skillId==='11A'){
   const a=addEnemy(1,pt(.5,.52)),b=addEnemy(2,pt(.61,.48)),hasNeighbor=opts.variant!=='solo'&&team==='player';
   cast();for(let i=0;i<p.segments.length;i++){let s=p.segments[i],k=s.kind;
    if(k==='dotTransfer'&&!hasNeighbor)continue;const tgt=k==='dotTransfer'?(hasNeighbor?b:a):k==='sporeBurst'?(hasNeighbor?b:a):a;
    seg(i,k==='sporeBurst'?area(at(tgt),.084):point(at(tgt)),isMiss?[]:[tgt],{module:k==='sporeBurst'?'V05':'V10',duration:.34,persistent:false});}
   duration=3.7;
 } else if(p.skillId==='14A'){
   const tgt=addEnemy(1,pt(.5,.47)),a=start(),b=at(tgt);cast();
   for(let i=0;i<p.segments.length;i++){let s=p.segments[i],c=lerp(a,b,Math.min(1,s.delaySeconds/3));
    const g=s.kind==='waveExit'?line(b,lerp(b,a,.1015/dist(a,b)),.055825):area(s.kind==='waveStop'?b:c,.1015);
    seg(i,g,isMiss||s.kind==='dot'&&dist(c,b)>.1015+.03?[]:[tgt],{module:'V06',duration:.3});}
   duration=3.8;
 } else if(p.skillId==='35A'){
   const tgt=addEnemy(1,pt(.5,.52),opts.variant==='boss'?'boss':'enemy'),c=at(tgt),sid='summon-1';cast();
   positions.set(sid,c);emit(0,'spawn',{module:'V09',targetId:sid,point:c,kind:'decoy',actor:actor(sid,team,'decoy',c,'summon',150,150),hp:150,maxHp:150,duration:3.2});
   for(let i=0;i<p.segments.length;i++){let s=p.segments[i];if(opts.variant==='earlyDeath'&&s.delaySeconds>=1.2)continue;
    const geometry=s.kind==='summonEntry'?line(pt(c.x-.126,c.y),pt(c.x+.126,c.y),.0441):s.kind==='summonLash'?cone(c,norm(start(),c),.126,Math.PI/2):area(c,.126);
    seg(i,geometry,isMiss?[]:[tgt],{module:'V09',sourceId:sid});}
   if(!isMiss&&team==='player'&&opts.variant!=='boss')control(0,tgt,true,c,c,'induce','accepted',0);
   if(opts.variant==='earlyDeath'){
    // Synthetic accepted enemy basic hit while ordinary taunt is legal, not a simulated damage formula.
    emit(1.2,'hit',{effectId:'SYS-BASIC',module:'V12',actorId:tgt,sourceId:tgt,team:'enemy',rootId:'basic::'+tgt+'::1',targetId:sid,point:c,sourcePoint:at(tgt),family:'B',kind:'basic',amount:150,syntheticAmount:true,hpBefore:150,hpAfter:0});
    emit(1.2,'death',{effectId:'SYS-DEATH',module:'V12',actorId:tgt,team:'enemy',rootId:'basic::'+tgt+'::1',targetId:sid,point:c,kind:'decoy',duration:.25});
    emit(1.2,'summonEnd',{module:'V09',targetId:sid,point:c,normalEnd:false,reason:'killed'});
   }
   else emit(3.21,'summonEnd',{module:'V09',targetId:sid,point:c,normalEnd:true});duration=4;
 } else if(p.skillId==='33A'){
   const tgt=addEnemy(1,pt(.5,.57)),c=team==='enemy'?p0:pt(.5,.43),r=.14;cast();
   const corner=[[1,-1],[-1,-1],[1,1],[-1,1]];
   for(let i=0;i<p.segments.length;i++){let s=p.segments[i],g=s.kind==='frame'?square(c,r):s.kind==='corner'?area(pt(c.x+corner[i-1][0]*r,c.y+corner[i-1][1]*r),r*.33):s.kind==='edge'?line(pt(c.x+(i===5?1:-1)*r*1.3,c.y-r),pt(c.x+(i===5?1:-1)*r*1.3,c.y+r)):line(pt(c.x-r,c.y-r),pt(c.x+r,c.y+r));
    seg(i,g,!isMiss&&s.kind==='frame'?[tgt]:[],{module:'V05'});}
 } else if(p.skillId==='09A'||p.skillId==='36A'){
   let hp=opts.fullHp?1000:650;if(hp<1000){cast();for(let i=0;i<p.segments.length;i++){const s=p.segments[i],actual=Math.min(1000-hp,s.healMaxHpPct*10); if(actual<=0)continue;seg(i,point(start()),[],{module:'V07'});emit(s.delaySeconds,'heal',{module:'V12',targetId:source,point:start(),amount:actual,segmentIndex:i,family:'heal',hpBefore:hp});hp+=actual;}}
   duration=2.5;
 } else if(p.skillId==='38D'){
   const tgt=addEnemy(1,pt(.5,.52));if(!isMiss){emit(0,'hit',{module:'V12',targetId:tgt,point:at(tgt),effectId:'01B-I',sourcePoint:start(),family:'P',amount:100,syntheticAmount:true});
    if(!opts.fullHp)emit(0,'heal',{module:'V14',targetId:source,point:start(),family:'I',amount:2.5,itemId:id,terminal:true});}
 } else if(p.skillId==='30D'){
   const tgt=addEnemy(1,pt(.5,.52),opts.variant==='wall'?'enemy':'boss');const c=at(tgt);
   if(!isMiss){let immune=opts.variant!=='wall';control(0,tgt,false,c,c,'push',immune?'immune':'blocked',null);
    if(immune){emit(0,'segment',{module:'V14',family:'I',kind:'rejectedControl',itemId:id,terminal:true,geometry:point(c),duration:.3});emit(0,'hit',{module:'V12',targetId:tgt,point:c,family:'I',terminal:true,amount:35,itemId:id});}}
 } else if(p.skillId==='20D'){
   const tgt=addEnemy(1,pt(.5,.45)),secondary=addEnemy(2,pt(.55,.47));
   if(!isMiss){emit(0,'segment',{module:'V01',family:'S',geometry:line(start(),at(tgt)),duration:.4,kind:'same-cannonball',effectId:'20A-IV'});
   emit(.4,'hit',{module:'V12',family:'S',targetId:tgt,point:at(tgt),amount:60,syntheticAmount:true,effectId:'20A-IV'});
   emit(.4,'segment',{module:'V14',family:'I',terminal:true,geometry:area(at(tgt),.077),duration:.3,kind:'terminalSplash'});if(team==='player')emit(.4,'hit',{module:'V12',family:'I',terminal:true,targetId:secondary,point:at(secondary),amount:22,itemId:id});}
 } else if(p.skillId==='31A'){
   const tgt=addEnemy(1,pt(.5,.52)),c=at(tgt); for(let n=0;n<3;n++){let base=n*5.6;cast(base);seg(0,area(c,.0595),isMiss?[]:[tgt],{base,module:'V13'});
    if(n===2&&!isMiss){seg(1,area(c,.07735),[tgt],{base,module:'V13'});seg(2,point(c),[tgt],{base,module:'V13'});seg(3,area(c,.119),[tgt],{base,module:'V08'});}}
   duration=12.5;
 } else if(p.skillId==='40A'){
   const tgt=addEnemy(1,pt(.5,.52)),c=isMiss?pt(.75,.35):at(tgt),baseR=.154,r=baseR*.70710678;cast();
   // Persistent authoritative zone outline, separate from discrete damage pulses; no new segment or hit.
   emit(0,'segment',{module:'V06',kind:'zoneMarker',geometry:square(c,r),persistent:true,markerOnly:true,instanceId:root()+'::zone',duration:p.reference.durationSeconds,point:c});
   for(let i=0;i<p.segments.length;i++){let s=p.segments[i];const g=s.kind==='wall'?line(pt(c.x+(i===3?1:-1)*r,c.y-r),pt(c.x+(i===3?1:-1)*r,c.y+r)):square(c,s.kind==='wallMerge'?baseR*.85:r,true);
    seg(i,g,isMiss||s.kind==='wall'?[]:[tgt],{module:'V06',duration:.3});}
   emit(p.reference.durationSeconds,'end',{module:'V06',instanceId:root()+'::zone',point:c});duration=3.5;
 } else if(p.skillId==='24B'){
   const pts=[pt(.5,.5),pt(.4,.45),pt(.6,.45),pt(.44,.36),pt(.56,.36)];
   const ids=pts.map((q,i)=>addEnemy(i+1,q));cast();
   for(let i=0;i<5;i++){const k=ids[i],c=at(k),can=team!=='enemy'||i<3;const d=dist(start(),c),end=lerp(start(),c,Math.max(0,d-.0426)/d),travel=dist(start(),end)/(.07*4.5);seg(i,line(start(),end),isMiss||!can?[]:[k],{duration:travel,travelTime:travel});if(!isMiss&&can&&team==='player')seg(i+5,area(c,.049),[k],{t:Math.max(.42,travel),module:'V05'});}
 } else if(id==='SYS-BOSS'){
   addEnemy(1,pt(.5,.32),'boss');emit(.3,'bossEnter',{module:'V16',targetId:'boss',point:pt(.5,.32),large:true,duration:.8});duration=2;
 } else if(id==='SYS-DEATH'){
   const a=addEnemy(1,pt(.4,.45)),b=addEnemy(2,pt(.64,.4),'boss');emit(.4,'death',{module:'V12',targetId:a,point:at(a),large:false,duration:.35});emit(1.2,'death',{module:'V16',targetId:b,point:at(b),large:true,duration:.8});duration=2.7;
 }
 events.sort((a,b)=>a.t-b.t);
 return {events,duration,scene:{actors},effectId:id,synthetic:true,description:'4A 合成權威事件樣本；數字為示意結算，非正式數值或實戰引擎。'};
}
export function buildFixture(id,opts={}) {return entry(id,opts);}
export function buildCombinedFixture(ids,opts={}){
 const fixtures=ids.map(id=>entry(id,opts));const actors=[],events=[];let duration=0;
 fixtures.forEach((f,i)=>{const prefix='f'+i+'-';const map=k=>!k?k:k==='player'?'player':prefix+k;
   for(let a of f.scene.actors)if(a.id!=='player'||!actors.some(x=>x.id==='player'))actors.push({...a,id:map(a.id)});
   const offset=opts.sequential?duration:i*.08;
   for(let e of f.events)events.push({...e,t:e.t+offset,actorId:map(e.actorId),targetId:map(e.targetId),sourceId:map(e.sourceId),actor:e.actor?{...e.actor,id:map(e.actor.id)}:undefined,rootId:prefix+e.rootId,instanceId:e.instanceId?prefix+e.instanceId:undefined});
   duration=Math.max(duration,offset+f.duration);});
 return {events:events.sort((a,b)=>a.t-b.t),duration,scene:{actors},synthetic:true};
}
export function buildStressFixture(opts={}){
 const ids=['01A-IV','07A-IV','14A-IV','35A-IV','33A-IV','40A-IV','24B-IV','09A-IV','36A-IV','31A-IV'];
 const f=buildCombinedFixture(ids,opts);const density=Math.max(f.scene.actors.length,Math.min(200,Number(opts.density)||67));
 for(let i=f.scene.actors.length;i<density;i++){
  let x=.1+.8*((i*.61803398875)%1),y=.10+.58*((i*.41421356)%1);
  f.scene.actors.push(actor('spectator-'+i,'enemy','enemy',pt(x,y),'enemy'));
 }
 return {...f,description:'合成同場密度壓測：額外角色僅背景展示，不是正式生成，也不產生新傷害判定。'};
}
