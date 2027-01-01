/** C33 actual member positions and capacity paths; C68 physical movement and public evidence only. */
import {createSession} from '../shared/session.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const clone=structuredClone,key=p=>p.join(','),xy=k=>k.split(',').map(Number),eq=(a,b)=>key(a)===key(b),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},DIR={left:'左',right:'右',up:'上',down:'下'},dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),inside=(f,p)=>p[0]>=0&&p[0]<f.w&&p[1]>=0&&p[1]<f.h;
const allowed=(f,p)=>inside(f,p)&&!f.walls.some(q=>eq(p,q));
const formation=(label,look,w,h,axis,leader,walls,goal)=>({label,look,w,h,axis,leader,walls,goal});
const queue=(label,look,agents,upperCap,lowerCap,variant)=>({label,look,w:8,h:7,agents,upperCap,lowerCap,variant,common:variant===1?[[0,3],[1,3],[2,3]]:[[0,3],[1,3],[2,3]],upper:variant===1?[[2,2],[3,2],[4,2],[5,2]]:[[2,2],[2,1],[3,1],[4,1],[5,1]],lower:variant===1?[[2,4],[3,4],[4,4],[5,4],[6,4]]:[[2,4],[3,4],[4,4],[5,4]],upperSlots:variant===1?[[5,1],[6,2],[5,3]]:[[5,0],[6,1],[5,2]],lowerSlots:variant===1?[[6,5],[7,4],[6,3]]:[[5,5],[6,4],[5,3]]});
const search=(label,look,w,h,start,walls,candidates,worlds,steps,probes,stations=null)=>({label,look,w,h,start,walls,candidates,worlds,steps,probes,stations});
const fixtures={
'C33-1:06':formation('白砂港・浮標隊過窄橋','harbor',8,5,'right',[2,2],[[3,0],[3,1],[3,3],[3,4],[4,0],[4,1],[4,3],[4,4]],{axis:0,min:5}),
'C33-1:10':formation('百哨城・三珠模型接力','beast',5,8,'up',[2,5],[[0,3],[1,3],[3,3],[4,3],[0,4],[1,4],[3,4],[4,4]],{axis:1,max:2}),
'C33-2:06':queue('白砂港・雙泊位模型','harbor',[{id:'A',type:'both'},{id:'B',type:'upper'},{id:'C',type:'both'},{id:'D',type:'upper'}],2,2,1),
'C33-2:11':queue('半席嘉年華・小物分流','forest',[{id:'A',type:'both'},{id:'B',type:'lower'},{id:'C',type:'both'},{id:'D',type:'upper'}],3,1,2),
'C68-1:04':search('一扇荒原・回聲印記','stone',3,3,[0,0],[],{A:[0,2],B:[2,0],C:[2,2]},[['A'],['B'],['C']],4,2),
'C68-1:05':search('石幕之間・繞壁回聲','rock',4,3,[0,0],[[1,1],[2,1]],{A:[0,2],B:[2,0],C:[3,2],D:[1,2]},[['A'],['B'],['C'],['D']],6,2),
'C68-2:08':search('掛影工坊・兩枚光印','light',3,3,[1,1],[],{A:[0,0],B:[2,0],C:[0,2],D:[2,2]},[['A','B'],['A','C'],['B','D'],['C','D']],6,2,[{id:'N',name:'北域站',p:[1,1],area:{axis:1,op:'eq',v:0}},{id:'E',name:'東域站',p:[2,1],area:{axis:0,op:'eq',v:2}}]),
'C68-2:20':search('百幕機城・雙印感測廊','machine',4,3,[1,1],[[2,1]],{A:[0,0],B:[3,0],C:[0,2],D:[3,2]},[['A','B'],['A','C'],['B','D'],['C','D']],7,2,[{id:'W',name:'西域站',p:[1,1],area:{axis:0,op:'eq',v:0}},{id:'S',name:'南域站',p:[1,2],area:{axis:1,op:'eq',v:2}}])
};
const hiddenIndex={'C68-1:04':1,'C68-1:05':0,'C68-2:08':1,'C68-2:20':0};
export const listFixtures=()=>Object.keys(fixtures);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures,hiddenWorlds:hiddenIndex});}
export function getFixture(k,config){if(config!==undefined){const data=resolveConfig({versionId:k.split(':')[0],academyId:k.split(':')[1],config});return {...data,key:k,gameId:k.split('-')[0],mode:Number(k.split('-')[1][0])};}if(!fixtures[k])throw Error('未知題材');return clone({...fixtures[k],key:k,gameId:k.split('-')[0],mode:Number(k.split('-')[1][0])});}
const event=(s,accepted,text)=>({...s,last:{accepted,text}});
const finish=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
const transform=(f,p)=>f.axis==='right'?p:[p[1],-p[0]];
const localOffsets={wide:[[0,0],[-1,-1],[-1,1]],file:[[0,0],[-1,0],[-2,0]]};
const positions=(f,leader,shape)=>localOffsets[shape].map(p=>add(leader,transform(f,p)));
const inGoal=(f,p)=>f.goal.min!==undefined?p[f.goal.axis]>=f.goal.min:p[f.goal.axis]<=f.goal.max;
export function formationGoal(f,s){return s.shape==='wide'&&s.members.every(p=>inGoal(f,p));}
const queueNodes=f=>[...f.common,...f.upper,...f.lower,...f.upperSlots.slice(0,f.upperCap),...f.lowerSlots.slice(0,f.lowerCap)];
export function initialState(f){
 if(f.gameId==='C33'&&f.mode===1)return {status:'active',leader:f.leader,members:positions(f,f.leader,'wide'),shape:'wide',moves:0,last:null,result:null,trace:[]};
 if(f.gameId==='C33'&&f.mode===2)return {status:'active',agents:f.agents.map((a,i)=>({...a,status:i===0?'travel':'waiting',p:i===0?f.common[0]:null,route:null,index:i===0?0:-1})),gate:null,steps:0,last:null,result:null,trace:[]};
 return {status:'active',p:f.start,steps:f.steps,probes:f.probes,logs:[],collected:[],unique:false,last:null,result:null,moves:[f.start]};
}
function formationReduce(f,s,a){
 if(a.type==='submit')return finish(s,formationGoal(f,s),formationGoal(f,s)?'三位成員皆通過窄道，並在接收區展回扇形。':'尚有成員未進接收區，或仍未展回扇形；可免費重試。');
 if(a.type==='move'&&dirs[a.id]){const d=dirs[a.id],members=s.members.map(p=>add(p,d));if(!members.every(p=>allowed(f,p)))return event(s,false,'有成員碰到障礙或外界，整隊保持原位置。');return event({...s,leader:add(s.leader,d),members,moves:s.moves+1,trace:[...s.trace,{type:'move',members}]},true,'整隊每位成員同向移動一格。');}
 if(a.type==='shape'){
  const shape=a.id;if(!localOffsets[shape]||shape===s.shape)return event(s,false,'目前已是這種隊形。');
  // Sequential, adjacency-checked, individual physical reconfiguration. No teleport/overlap.
  const tasks=shape==='file'?[[1,[-1,0]],[2,[-2,1]],[2,[-2,0]]]:[[2,[-2,1]],[2,[-1,1]],[1,[-1,-1]]];
  const members=s.members.map(p=>[...p]),trace=[];
  for(const [i,local]of tasks){const p=add(s.leader,transform(f,local));if(dist(p,members[i])!==1||!allowed(f,p)||members.some((q,j)=>j!==i&&eq(q,p)))return event(s,false,'換隊的中途有人撞牆或占位衝突，整個換隊拒絕；先移到空間足夠的區域。');trace.push({member:i,from:members[i],to:p});members[i]=p;}
  return event({...s,members,shape,trace:[...s.trace,{type:'shape',steps:trace,members}]},true,shape==='file'?'兩側成員依序走到後方，收成單列。':'兩後方成員依序走到兩側，展開扇形。');
 }
 return s;
}
const routeCap=(f,route)=>route==='upper'?f.upperCap:f.lowerCap;
function queueReduce(f,s,a){
 if(a.type==='gate'&&['upper','lower','hold'].includes(a.id))return event({...s,gate:a.id==='hold'?null:a.id},true,'路口設為 '+(a.id==='upper'?'上路':a.id==='lower'?'下路':'暫停放行')+'。下一步才移動。');
 if(a.type==='submit'){const doneAll=s.agents.every(x=>x.status==='received');return finish(s,doneAll,doneAll?'全部個體合法停進接收槽。':'尚有個體未抵接收區；可免費重試。');}
 if(a.type!=='step')return s;
 const old=s.agents,agents=clone(old),occupied=new Set(old.filter(x=>x.p).map(x=>key(x.p))),claimed=new Set(),moves=[],usedSlots=route=>old.filter(x=>x.status==='received'&&x.route===route).length;
 const fail=(reason)=>finish(event({...s,steps:s.steps+1,trace:[...s.trace,{failure:reason}]},false,reason),false,reason+' 本步未移動任何成員，可免費重試。');
 for(let i=0;i<old.length;i++){
  const o=old[i],n=agents[i];if(o.status!=='travel')continue;let target=null,route=o.route,index=o.index;
  if(!route&&o.index<f.common.length-1){target=f.common[index+1];index++;}
  else if(!route){if(s.gate){route=s.gate;index=0;target=f[route][0];}}
  else if(o.index<f[route].length-1){target=f[route][index+1];index++;}
  else{
   if(o.type!=='both'&&o.type!==route)return fail(o.id+' 抵達不相容的'+(route==='upper'?'上':'下')+'接收區，無法收件。');
   const slots=f[route+'Slots'].slice(0,routeCap(f,route));target=slots.find(p=>!occupied.has(key(p))&&!claimed.has(key(p)));
   if(!target)return fail(o.id+' 抵達已滿的'+(route==='upper'?'上':'下')+'接收區，沒有合法空槽。');
   if(dist(o.p,target)!==1)throw Error('接收槽不相鄰');
   n.status='received';n.p=target;n.route=route;claimed.add(key(target));moves.push({id:o.id,from:o.p,to:target,received:true});continue;
  }
  if(target&&!occupied.has(key(target))&&!claimed.has(key(target))){if(dist(o.p,target)!==1)throw Error('通路非正交相鄰');n.p=target;n.route=route;n.index=index;claimed.add(key(target));moves.push({id:o.id,from:o.p,to:target});}
 }
 const waiting=agents.find(x=>x.status==='waiting');
 if(waiting&&!occupied.has(key(f.common[0]))&&!claimed.has(key(f.common[0]))){waiting.status='travel';waiting.p=f.common[0];waiting.index=0;moves.push({id:waiting.id,from:null,to:waiting.p});}
 const n=event({...s,agents,steps:s.steps+1,trace:[...s.trace,moves]},true,moves.length?'本步移動／進場 '+moves.length+' 位個體；占格以舊快照計算。':'本步無可走個體；查看路口、等待與占格。');
 return agents.every(x=>x.status==='received')?finish(n,true,'所有個體依相容通路，逐格抵達未超容量的接收槽。'):n;
}
export function inArea(st,p){return p[st.area.axis]===st.area.v;}
export function compatibleWorlds(f,logs){return f.worlds.filter(w=>logs.every(l=>l.kind==='distance'?dist(l.p,f.candidates[w[0]])===l.value:w.filter(id=>inArea(f.stations.find(st=>st.id===l.station),f.candidates[id])).length===l.value));}
function searchReduce(f,s,a,worldIndex=f.hiddenWorldIndex??hiddenIndex[f.key]){
 const world=f.worlds[worldIndex];if(!world)throw Error('無效藏點世界');
 if(a.type==='move'&&typeof a.id==='string'){
  const p=xy(a.id);if(!allowed(f,p)||dist(p,s.p)!==1)return event(s,false,'只能走上下左右相鄰可通行格，不能穿牆或跳格。');
  if(s.steps<1)return event(s,false,'移動額度已用完；只能在目前位置合法探測／回收或免費重試。');
  return event({...s,p,steps:s.steps-1,moves:[...s.moves,p]},true,'已移動一格，剩 '+(s.steps-1)+' 步。');
 }
 if(a.type==='probe'){
  if(s.probes<1)return event(s,false,'探測次數已用完。');
  let log;
  if(f.mode===1)log={kind:'distance',p:s.p,value:dist(s.p,f.candidates[world[0]])};
  else{const st=f.stations.find(st=>eq(st.p,s.p));if(!st)return event(s,false,'必須走到公開扇掃站才能掃描。');if(s.logs.some(l=>l.station===st.id))return event(s,false,'此站已掃描過，每站只能使用一次。');log={kind:'scan',p:s.p,station:st.id,value:world.filter(id=>inArea(st,f.candidates[id])).length};}
  const logs=[...s.logs,log],unique=compatibleWorlds(f,logs).length===1;
  return event({...s,logs,unique,probes:s.probes-1},true,f.mode===1?'回聲距離 '+log.value+' 格（不計牆壁繞行距離）。':'扇掃實際共有 '+log.value+' 枚印記。');
 }
 if(a.type==='collect'){
  const unique=compatibleWorlds(f,s.logs).length===1;
  if(!unique){const msg='目前證據還不能唯一辨識藏點集合，不能盲猜回收。';return s.steps===0&&s.probes===0?finish(event(s,false,msg),false,msg+' 移動與探測額度也已用完。可免費重試。'):event(s,false,msg);}
  const id=Object.keys(f.candidates).find(k=>eq(s.p,f.candidates[k]));
  if(!id||!world.includes(id)||s.collected.includes(id)){const msg='目前位置沒有可合法回收的未取印記，未提供額外情報。';return s.steps===0?finish(event(s,false,msg),false,msg+' 移動額度已用完，可免費重試。'):event(s,false,msg);}
  const n=event({...s,collected:[...s.collected,id]},true,'已在當地取回 '+id+' 印記。');
  if(n.collected.length===world.length)return finish(n,true,'證據唯一辨識藏點，且所有印記皆經實際移動回收。');
  return s.steps===0?finish(n,false,'已取回一枚，但移動額度不足以到另一枚。可免費重試。'):n;
 }
 if(a.type==='submit'){const n=event(s,false,'仍有印記未回收。');return finish(n,false,'未能以唯一證據實際到達並取回所有印記。可免費重試。');}
 return s;
}
export function reduce(f,s,a,worldIndex){if(s.status!=='active')return s;return f.gameId==='C33'?(f.mode===1?formationReduce(f,s,a):queueReduce(f,s,a)):searchReduce(f,s,a,worldIndex);}
const css=`.b9a{box-sizing:border-box;color:#fff1d4;background:radial-gradient(ellipse at top,#435d59,#243a43 72%);border:1px solid #a99364;border-radius:12px;padding:8px;font:14px system-ui}.b9a *{box-sizing:border-box}.b9a [hidden]{display:none!important}.b9a header{display:flex;justify-content:space-between;gap:8px;align-items:center;color:#f5d99e;border-bottom:1px solid #a99060;padding:4px 0 8px}.b9a header strong{font-size:17px}.b9a-layout{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:8px;align-items:start;margin-top:8px}.b9a-grid{display:grid;gap:2px;padding:4px;border:3px double #bfa774;border-radius:9px;background:#283e46;max-width:min(455px,var(--board-desk,455px));margin:auto}.b9a-grid .cell{min-width:0;min-height:0;aspect-ratio:1;position:relative;padding:0;border:1px solid #6e8a87;border-radius:3px;background:radial-gradient(ellipse at top,#526c63,#2e4d49);overflow:hidden}.b9a-grid .cell svg{width:100%;height:100%;display:block;pointer-events:none}.b9a-grid .cell.wall{background:#454d50;border-color:#66716b}.b9a-grid .cell.goalzone{background:#416e54;border-color:#a9c58d}.b9a-grid .cell.route{background:#3d6769;border-color:#86b5b1}.b9a-grid .cell.upper{background:#5a7895}.b9a-grid .cell.lower{background:#926746}.b9a-grid .cell.station{border:2px solid #c3def0}.b9a-grid .cell.candidate{border:2px solid #dfc388}.b9a-grid .cell.current{outline:3px solid #fff0a7;outline-offset:-3px}.b9a-grid .tag{position:absolute;top:2px;left:1px;right:1px;font-size:10px;line-height:1.05;text-shadow:0 1px 2px #1c3037;color:#fff2ca;pointer-events:none}.b9a-grid .cell.candidate .tag{font-size:13px}.b9a-panel{display:grid;gap:6px}.b9a-status,.b9a-state,.b9a-note{background:#172d36;padding:7px;border-radius:7px;line-height:1.4;margin:0}.b9a-state p{margin:4px 0}.b9a-status{border-left:4px solid #8fbb93;min-height:43px}.b9a-status.bad{border-color:#f19885;color:#ffd3bd}.b9a-status.good{border-color:#b9e18b;color:#eeffcb}.b9a button{min-height:40px;padding:6px;background:linear-gradient(#4f665c,#223f46);color:#fff1d3;border:1px solid #a88e61;border-radius:7px;font:700 14px system-ui;cursor:pointer;touch-action:manipulation}.b9a button:disabled{opacity:.65}.b9a-grid button.cell:disabled{opacity:.9}.b9a button:focus-visible{outline:2px solid #ffebad}.b9a button.primary{background:linear-gradient(#ba965e,#79552f);border-color:#f0ce91}.b9a button.chosen{background:#547c60;border-color:#d8e7a4}.b9a-buttons{display:flex;flex-wrap:wrap;gap:4px}.b9a-buttons button{flex:1}.b9a-dir{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.b9a-dir [data-id=up]{grid-column:2}.b9a-dir [data-id=left]{grid-column:1}.b9a-dir [data-id=down]{grid-column:2}.b9a-dir [data-id=right]{grid-column:3}.b9a-goal{display:inline-block;padding:3px 5px;margin:2px;border:1px solid #b88a6c;border-radius:5px;background:#594237;color:#ffe3c5;font-size:13px}.b9a-goal.met{background:#2e5145;border-color:#9abf88;color:#efffce}.b9a-note{font-size:12px;color:#e0dbc1}.b9a-list{margin:5px 0;padding-left:20px;line-height:1.35}.b9a-agent{display:inline-flex;align-items:center;gap:4px;padding:3px 5px;border-radius:5px;margin:2px;background:#36534e;color:#fff2d4;border:1px solid #ac9a6988}.b9a .station-shade{background:#435b70}.b9a-search .b9a-grid{max-width:360px}@media(max-width:590px) and (orientation:portrait){.b9a-layout{grid-template-columns:1fr;gap:5px}.b9a-grid{max-width:min(350px,var(--board-phone,350px))}.b9a-search .b9a-grid{max-width:300px}.b9a-panel{gap:5px}.b9a button{min-height:40px}.b9a-grid .tag{font-size:9px}}@media(max-height:580px) and (orientation:landscape){.b9a-layout{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:5px}.b9a-grid{max-width:min(310px,var(--board-land,310px))}.b9a-search .b9a-grid{max-width:270px}.b9a button{min-height:34px;padding:4px}.b9a-grid .cell{padding:0;min-height:0}.b9a-panel{gap:4px}} @media (max-width:640px) and (orientation:portrait){.b9a:not(.b9a-search) .b9a-grid{position:sticky;top:0;z-index:2;align-self:start;width:100%;background:#274140}} @media (orientation:landscape) and (max-height:550px){.b9a:not(.b9a-search) .b9a-grid{position:sticky;top:0;align-self:start;background:#274140}}`;
const btn=(act,label,id='',extra='')=>'<button type="button" data-action="'+act+'" '+(id?'data-id="'+id+'" ':'')+extra+'>'+label+'</button>';
const good=(text,yes)=>'<span class="b9a-goal '+(yes?'met':'')+'">'+text+'</span>';
const pos=p=>'第'+(p[1]+1)+'列第'+(p[0]+1)+'格';
const types={both:'兩路皆可',upper:'只收上路',lower:'只收下路'};
function orb(label,color,look){return '<g><ellipse cx="26" cy="42" rx="15" ry="5" fill="#182c34" opacity=".5"/>'+(look==='beast'?'<path d="M11 29Q7 12 17 9L22 15 31 15 38 9Q47 11 40 29L33 43 18 43Z" fill="'+color+'" stroke="#f4e2b1" stroke-width="2"/>':'<path d="M26 9L42 18 43 33 26 44 9 33 10 18Z" fill="'+color+'" stroke="#f4e2b1" stroke-width="2"/><path d="M13 22L26 13 39 22" fill="none" stroke="#fff5d0" stroke-width="2" opacity=".7"/>')+'<text x="26" y="31" text-anchor="middle" fill="#26343a" font-size="15" font-weight="900">'+label+'</text></g>';}
function cellGraphic(f,s,p){
 let out='<svg viewBox="0 0 52 52" aria-hidden="true">',tag='',classes=[],interactive=false;
 if(f.gameId==='C33'&&f.mode===1){
  const wall=f.walls.some(a=>eq(a,p)),goal=inGoal(f,p),i=s.members.findIndex(q=>eq(q,p));if(wall){classes.push('wall');out+='<path d="M4 11L20 4 42 13 48 33 25 48 7 39Z" fill="#65746d" stroke="#adb29a" stroke-width="2"/><path d="M12 29L25 16 43 27" stroke="#3a4d4a" stroke-width="3" fill="none"/>';}
  else if(goal)classes.push('goalzone');
  if(i>=0){out+=orb(['領','甲','乙'][i],['#ecd58b','#9ad9bc','#c6aceb'][i],f.look);if(i===0)classes.push('current');}
 }else if(f.gameId==='C33'){
  const common=f.common.some(q=>eq(q,p)),upper=f.upper.some(q=>eq(q,p)),lower=f.lower.some(q=>eq(q,p)),up=f.upperSlots.slice(0,f.upperCap).some(q=>eq(q,p)),down=f.lowerSlots.slice(0,f.lowerCap).some(q=>eq(q,p));
  if(common||upper||lower){classes.push('route');if(upper||lower)classes.push(upper?'upper':'lower');const paths=[f.common,[f.common.at(-1),...f.upper],[f.common.at(-1),...f.lower],...f.upperSlots.slice(0,f.upperCap).map(q=>[f.upper.at(-1),q]),...f.lowerSlots.slice(0,f.lowerCap).map(q=>[f.lower.at(-1),q])];for(const path of paths)for(let j=1;j<path.length;j++)if(eq(path[j-1],p)||eq(path[j],p)){const other=eq(path[j-1],p)?path[j]:path[j-1],dx=other[0]-p[0],dy=other[1]-p[1];out+='<path d="M26 26L'+(26+dx*26)+' '+(26+dy*26)+'" stroke="#d8dcb9" stroke-width="4" stroke-dasharray="5 3"/>';}}
  else if(up||down){classes.push(up?'upper':'lower','goalzone');out+='<rect x="8" y="8" width="36" height="36" rx="5" fill="none" stroke="#f4dca3" stroke-width="3" stroke-dasharray="4 3"/>';tag=up?'上槽':'下槽';}
  else classes.push('wall');
  if(eq(p,f.common.at(-1))){tag='路口';out+='<path d="M26 41V16M26 16L14 7M26 16L38 7" stroke="#f0d5a1" stroke-width="4" fill="none"/>';}
  if(eq(p,f.common[0]))tag='入口';
  const a=s.agents.find(x=>x.p&&eq(x.p,p));if(a)out+=orb(a.id,a.type==='upper'?'#a5c3ec':a.type==='lower'?'#efc28b':'#aedbb2',f.look);
 }else{
  interactive=true;
  if(!allowed(f,p)){classes.push('wall');out+='<path d="M6 10L23 5 44 17 45 34 25 47 7 38Z" fill="#5e6e6c" stroke="#a6b0a4" stroke-width="2"/><path d="M11 30L24 17 40 27" stroke="#3d5557" stroke-width="3" fill="none"/>';tag='牆';}
  const c=Object.keys(f.candidates).find(k=>eq(p,f.candidates[k]));if(c){classes.push('candidate');tag=c;out+='<path d="M26 10L42 26 26 42 10 26Z" fill="#cbb37a" fill-opacity=".2" stroke="#ebd29d" stroke-width="2" stroke-dasharray="4 3"/>';if(s.collected.includes(c))out+='<path d="M16 26L23 34 38 18" stroke="#b4f5b1" stroke-width="4" fill="none"/>';}
  const activeStation=f.stations?.find(st=>eq(s.p,st.p));if(activeStation&&inArea(activeStation,p))classes.push('station-shade');
  const station=f.stations?.find(st=>eq(p,st.p));if(station){classes.push('station');tag=station.name;out+='<circle cx="26" cy="26" r="16" fill="none" stroke="#bbdef7" stroke-width="2"/><path d="M26 26L16 11M26 26L36 11" stroke="#c8e9f0" stroke-width="2"/>';}
  if(eq(p,s.p)){classes.push('current');out+=orb('你','#d5e7a3',f.look);}
 }
 return {graphic:out+'</svg>',tag,classes,interactive};
}
function tile(f,s,p){
 const c=cellGraphic(f,s,p),inner=c.graphic+(c.tag?'<span class="tag">'+c.tag+'</span>':'');
 return c.interactive?btn('move',inner,key(p),'class="cell '+c.classes.join(' ')+'" aria-label="'+pos(p)+' '+c.tag+'"'):'<div class="cell '+c.classes.join(' ')+'">'+inner+'</div>';
}
function queueForecast(f,s){if(s.status!=='active')return '';const next=queueReduce(f,clone(s),{type:'step'}),trace=next.trace.at(-1);if(trace?.failure)return '<p data-queue-forecast style="border:1px solid #ed998a">下一步：'+trace.failure+'；所有成員不移動。</p>';return '<div data-queue-forecast style="border:1px solid #93c8bd;padding:5px;border-radius:6px"><strong>下一步・目前路口</strong><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px">'+s.agents.map(a=>{const m=Array.isArray(trace)&&trace.find(m=>m.id===a.id);return '<span class="b9a-agent">'+a.id+' '+(m?(m.from?pos(m.from):'候隊')+' → '+pos(m.to)+(m.received?'（入槽）':''):a.status==='received'?'已入槽':'原地等待')+'</span>';}).join('')+'</div></div>'; }
function stateHtml(f,s){
 if(f.gameId==='C33'&&f.mode===1)return good('接收區 '+s.members.filter(p=>inGoal(f,p)).length+'/3',s.members.every(p=>inGoal(f,p)))+good('扇形展開',s.shape==='wide')+'<p>目前：'+(s.shape==='wide'?'扇形':'單列')+'｜移動 '+s.moves+' 步</p><p>領隊 '+pos(s.members[0])+'<br>甲 '+pos(s.members[1])+'<br>乙 '+pos(s.members[2])+'</p>'+(s.trace.at(-1)?.type==='shape'?'<p>換隊實際走位：'+s.trace.at(-1).steps.map(m=>['領','甲','乙'][m.member]+' '+pos(m.from)+'→'+pos(m.to)).join('；')+'</p>':'');
 if(f.gameId==='C33'){const u=s.agents.filter(a=>a.status==='received'&&a.route==='upper').length,d=s.agents.filter(a=>a.status==='received'&&a.route==='lower').length;return good('上路接收 '+u+'/'+f.upperCap,u===f.upperCap)+good('下路接收 '+d+'/'+f.lowerCap,d===f.lowerCap)+'<p>路口：'+(s.gate==='upper'?'上路':s.gate==='lower'?'下路':'暫停放行')+'｜已推進 '+s.steps+' 步</p>'+s.agents.map(a=>'<span class="b9a-agent">'+a.id+'：'+types[a.type]+'・'+(a.status==='waiting'?'候隊':a.status==='received'?'已到'+(a.route==='upper'?'上':'下')+'槽':pos(a.p))+'</span>').join('')+queueForecast(f,s);}
 const unique=s.unique,station=f.stations?.find(st=>eq(st.p,s.p));
 return good('剩 '+s.steps+'/'+f.steps+' 步',s.steps>0)+good('探測 '+s.probes+'/'+f.probes,s.probes>0)+good(unique?'證據已唯一':'證據尚未唯一',unique)+good('已回收 '+s.collected.length+'/'+f.worlds[0].length,s.collected.length===f.worlds[0].length)+'<p>你在 '+pos(s.p)+(station?'｜'+station.name:'')+'</p>'+(f.stations?'<p>公開掃描區（在站上時，藍底顯示掃描格）：'+f.stations.map(st=>st.name+'照 '+Object.keys(f.candidates).filter(k=>inArea(st,f.candidates[k])).join('、')).join('；')+'</p><p>允許的雙印集合：'+f.worlds.map(w=>w.join('＋')).join('、')+'</p>':'<p>候選藏點：'+Object.keys(f.candidates).join('、')+'。距離=水平格差＋垂直格差（不繞牆）。</p>')+'<p>探測紀錄：</p>'+(s.logs.length?'<ol class="b9a-list">'+s.logs.map(l=>'<li>'+ (l.kind==='scan'?f.stations.find(st=>st.id===l.station).name+': '+l.value+' 枚':pos(l.p)+': 距離 '+l.value)+'</li>').join('')+'</ol>':'<p>尚未探測。</p>');
}
function dynamic(f,s){
 if(f.gameId==='C33'&&f.mode===1)return '<div class="b9a-buttons">'+btn('shape','展開扇形','wide','class="'+(s.shape==='wide'?'chosen':'')+'"')+btn('shape','收成單列','file','class="'+(s.shape==='file'?'chosen':'')+'"')+'</div><div class="b9a-dir">'+btn('move','↑ 上','up')+btn('move','← 左','left')+btn('move','↓ 下','down')+btn('move','右 →','right')+'</div>'+btn('submit','送驗','','class="primary"');
 if(f.gameId==='C33')return '<div class="b9a-buttons">'+btn('gate','上路','upper','class="'+(s.gate==='upper'?'chosen':'')+'"')+btn('gate','下路','lower','class="'+(s.gate==='lower'?'chosen':'')+'"')+btn('gate','停路口','hold','class="'+(!s.gate?'chosen':'')+'"')+'</div>'+btn('step','推進一步（全員）','','class="primary"');
 return '<div class="b9a-buttons">'+btn('probe',f.mode===1?'在此測距':'在此扇掃','','class="primary"')+btn('collect','在此回收','','class="primary"')+'</div>'+btn('submit','結束本次查找');
}
function mountGame(gameId,{container,config,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=getFixture(versionId+':'+academyId,config),el=document.createElement('section');el.className='b9a'+(gameId==='C68'?' b9a-search':'');
 el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span>'+ (gameId==='C33'?'個體真占位':'只公開探測證據')+'</span></header><div class="b9a-layout"><div class="b9a-grid"></div><div class="b9a-panel"><div class="b9a-state"></div><p class="b9a-status" role="status" aria-live="polite"></p><div class="b9a-panel b9a-dynamic"></div><p class="b9a-note">'+(gameId==='C33'?(f.mode===1?'金框領隊、甲乙皆有自己位置；綠色為接收區，換隊每位成員實際走動。':'路口由你分配；每步個體走到空的相鄰通路格，擁塞者等待。藍上路、橙下路。'):'點可通行的上下左右相鄰格；藏點不會因經過自動揭曉。必須自己根據紀錄辨認後在當地回收。')+'</p><div class="b9a-buttons">'+btn('reset','免費重試')+btn('pause','暫停')+btn('resume','繼續','','hidden')+'</div></div></div>';
 container.append(el);const board=el.querySelector('.b9a-grid'),state=el.querySelector('.b9a-state'),status=el.querySelector('.b9a-status'),dyn=el.querySelector('.b9a-dynamic');board.style.gridTemplateColumns='repeat('+f.w+',minmax(0,1fr))';board.style.setProperty('--board-desk',Math.round(530*f.w/f.h)+'px');board.style.setProperty('--board-phone',Math.round(365*f.w/f.h)+'px');board.style.setProperty('--board-land',Math.round(285*f.w/f.h)+'px');let announced=false;
 function render(s){if(s.status==='idle')return;const done=s.status==='complete',blocked=done||s.paused,focus=document.activeElement,prior=focus?.closest('.b9a')===el?{action:focus.dataset.action,id:focus.dataset.id}:null;
  board.innerHTML=Array.from({length:f.w*f.h},(_,i)=>tile(f,s,[i%f.w,Math.floor(i/f.w)])).join('');
  state.innerHTML=stateHtml(f,s);dyn.innerHTML=dynamic(f,s);el.querySelectorAll('.b9a-grid button,.b9a-dynamic button').forEach(b=>b.disabled=blocked);
  if(prior?.action&&!blocked)el.querySelector('[data-action="'+prior.action+'"]'+(prior.id?'[data-id="'+prior.id+'"]':''))?.focus({preventScroll:true});
  el.querySelector('[data-action=pause]').hidden=blocked;el.querySelector('[data-action=resume]').hidden=!s.paused;
  status.className='b9a-status '+(done?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');status.textContent=s.paused?'已暫停。':done?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??(gameId==='C33'?'看每位成員、通道與目標，安排群體通過。':'先查看候選位置與探測規則，再決定走訪路徑。');
  if(done&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId,versionId,academyId});}
 }
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{gameplayId:gameId,versionId,academyId},onChange:render});
 function reset(){announced=false;onReset();session.reset();}
 session.listen(el,'click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset')return reset();if(type==='pause')return session.pause();if(type==='resume')return session.resume();const accepted=session.dispatch({type,id:b.dataset.id}),s=session.getState();if(accepted&&s.status!=='complete'&&s.last)playSound(s.last.accepted?'interaction':'error');});
 session.start();session.bindFocus(document,window);return {getState:()=>session.getState(),reset,dispose(){session.leave();el.remove();}};
}
function guide(f){
 if(f.gameId==='C33'&&f.mode===1)return {goal:'引導領隊、甲、乙三個成員通過窄道，最後全部位於綠色接收區並展回扇形。',controls:'用四方向每次移一格。狹窄處先按收成單列；空間足夠再展開。換隊時成員會沿相鄰格逐個改位。',success:'三位個體都合法通過障礙、位於接收區且為扇形。',failure:'移動或換隊途中任一個成員碰牆、互相占位即整步拒絕；送驗未達條件可免費重試。',rules:['每位成員有實際獨立格位，整隊移動同向一格。','收隊／展隊中途逐個相鄰移動，不穿牆，不可互占同格。','地圖綠色是目標區；不限移動次數及時間。'],demo:['例（非本關）：單列三人通過只有一格寬的橋，寬扇形兩側仍會碰牆。通過後先讓所有人離開窄橋，再展開。'],hint:'換隊不只看領隊，還要留足後面兩個成員移動的空間；狹道出口也要等尾端完全通過。'};
 if(f.gameId==='C33')return {goal:'將四個個體依其可接收路線分配到上、下接收槽，每個都實際沿通路抵達，容量不得超過。',controls:'先選路口上路／下路／停路口，再按推進一步。每步所有可通過的個體一起走相鄰格，路口設定只在個體抵達路口時生效。',success:'四位個體皆到相容且未滿的接收槽。',failure:'個體真正抵達不相容或已滿接收區則未通過，保留盤面可免費重試。',rules:['上槽容量 '+f.upperCap+'、下槽容量 '+f.lowerCap+'；個體卡標明只收上、只收下或兩路皆可。','各通路格容量1，依本步開始前的占格推進；前格被占，後方等待，不會穿過其他個體。','路口分流後不可倒退改道，沒有時間或推進步數限制。'],demo:['例（非本關）：上槽只有兩位，若把兩個自由個體先送去上槽，只能進上槽的個體到達時就無空位。'],hint:'先保留只有單一路徑個體必需的槽位，再決定自由個體去向；注意路口現在是誰，而不是只看候隊順序。'};
 if(f.mode===1)return {goal:'走訪格盤，利用有限測距證據唯一辨認一枚隱藏印記，再實際前往當地回收。',controls:'點上下左右相鄰格移動，每格扣一步；在所在格按測距，得到水平格差＋垂直格差的距離。自己比較候選位置與紀錄，走到推定藏點按回收。',success:'原始探測證據只剩一個可能藏點，實際站在該處並回收。',failure:'穿牆、跳格、額度不足或證據未唯一會拒絕，不能盲猜；若結束仍未回收則未通過，免費重試。',rules:['移動額度 '+f.steps+'、測距 '+f.probes+' 次；只能點上下左右相鄰的可通行格。','距離是水平格差＋垂直格差，不是繞牆的實際路程。','走過候選點不會揭曉印記；不自動標記答案，證據必須唯一才可回收。'],demo:['例（非本關）：從(0,0)測到(2,1)的距離為3；若另一候選也距3，需換位置再測才能區分。'],hint:'先用較少走路得到能排除多個候選的距離；若兩個位置距離相同，找一個讓它們距離不同的合法觀測格。'};
 return {goal:'使用公開扇掃站分辨哪一組藏有兩枚印記，依步數預算走到兩處各回收一次，不須返回起點。',controls:'點上下左右相鄰格移動；只有站在扇掃站才可按掃描，得到該站區域內真實印記數。比較允許的雙印集合及紀錄，唯一後到兩個藏點按回收。',success:'整組兩印證據唯一辨認，且兩枚均經實際走訪回收。',failure:'不在探測站、探測次數或移動步數不足、證據仍有多種可能時拒絕；結束本次仍未回收則未通過，免費重試。',rules:['移動 '+f.steps+' 步，探測 '+f.probes+' 次，每站只能掃一次。只返回0、1或2的區內實際總數，不提供藏點位置。','允許雙印集合與各站公開掃描區在畫面列出；先取得唯一證據，再到兩個實際位置回收。','移動只能到上下左右相鄰格，須繞開障礙；每枚只可回收一次，不需返起點。'],demo:['例（非本關）：允許甲乙或甲丙兩種組合，若某站只照乙、掃出0，便能排除甲乙；若兩組掃描結果都1，則須選能區分的站。'],hint:'先想每個合法雙印組合在某站會有幾枚；若第一站已足夠區分，不必多走第二站，節省回收路程。'};
}
const defs=[['C33','群形導引',[['C33-1','群形過障',['06','10']],['C33-2','群體容量',['06','11']]]],['C68','回聲尋徑',[['C68-1','走訪測距',['04','05']],['C68-2','定點扇掃與雙印回收（B14的區域計數結合移動）',['08','20']]]]];
export const games=defs.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:o=>mountGame(id,o)}));

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getFixture(key,config);return guide(f);};}
