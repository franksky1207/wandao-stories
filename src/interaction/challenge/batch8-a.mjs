/** C29 生長調度：有限父子分枝、舊快照同步接力及雙樣品相依週期。 */
import {createSession} from '../shared/session.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const clone=structuredClone;
const point=(x,y)=>[x,y];
const branch=(label,look,w,h,root,fork,targets,walls,protectedCells,dirs,supply,reserve)=>({label,look,w,h,root,fork,targets,walls,protectedCells,dirs,supply,reserve});
const wave=(label,look,w,h,seeds,targets,walls,protectedCells,supply,reserve)=>({label,look,w,h,seeds,targets,walls,protectedCells,supply,reserve,feedLimit:2,isoLimit:2});
const cycle=(label,look,stages,initial,goal,supply,reserve,rolls,requirements)=>({label,look,stages,initial,goal,supply,reserve,rolls,requirements});
const fixtures={
'C29-1:12':branch('藤蔓懸圃・保留根口','leaf',5,5,[0,2],[2,2],[[4,0],[4,4]],[[1,1],[1,3],[3,2]],[[0,0],[0,4]],['right','up','down'],13,2),
'C29-1:21':branch('破壺礦材環廊・雙端晶枝','amber',5,5,[2,4],[2,2],[[0,0],[4,0]],[[1,3],[3,3],[2,1]],[[0,3],[4,3]],['left','right','up'],12,2),
'C29-2:12':wave('藤蔓懸圃・相鄰芽點','leaf',4,4,[[1,1]],[[3,1],[1,3]],[],[[1,0],[0,1],[2,0],[0,2]],6,1),
'C29-2:11':wave('半席嘉年華・雙根模型接力','forest',5,4,[[1,1],[3,1]],[[0,1],[4,1],[2,0],[2,2]],[[1,2],[3,2]],[[1,0],[3,0]],7,2),
'C29-3:12':cycle('藤蔓懸圃・花種互養','leaf',['休眠','抽芽','開花','成熟'],{A:1,B:1},{A:2,B:3},5,1,1,{A:{2:{min:1}},B:{1:{eq:3},2:{min:2}}}),
'C29-3:21':cycle('破壺城・雙胎晶相','amber',['原胎','晶芽','成膜','定質'],{A:0,B:2},{A:3,B:1},5,1,2,{A:{1:{eq:3},2:{min:1}},B:{2:{min:1}}})
};
export const listFixtures=()=>Object.keys(fixtures);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export function getFixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key,mode:Number(key.split('-')[1][0])};}if(!fixtures[key])throw Error('未知題材');return clone({...fixtures[key],key,mode:Number(key.split('-')[1][0])});}
const keyOf=p=>p.join(','),xy=k=>k.split(',').map(Number),dirNames={right:'右',left:'左',up:'上',down:'下'},dirs={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]},add=(a,b)=>[a[0]+b[0],a[1]+b[1]],within=(f,p)=>p[0]>=0&&p[0]<f.w&&p[1]>=0&&p[1]<f.h;
const position=k=>'第'+(xy(k)[1]+1)+'列第'+(xy(k)[0]+1)+'格';
const exists=(a,k)=>a.some(p=>keyOf(p)===k),event=(s,accepted,text)=>({...s,last:{accepted,text}});
const finish=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
export function initialState(f){
 if(f.mode===1)return {status:'active',parents:{[keyOf(f.root)]:null},selected:null,supply:f.supply,last:null,result:null};
 if(f.mode===2)return {status:'active',grown:f.seeds.map(keyOf),feed:[],isolate:[],supply:f.supply,steps:0,last:null,result:null,history:[]};
 return {status:'active',stages:{...f.initial},supply:f.supply,rolls:f.rolls,history:[],last:null,result:null};
}
const children=(s,k)=>Object.values(s.parents).filter(p=>p===k).length;
const capacity=(f,k)=>k===keyOf(f.root)||k===keyOf(f.fork)?2:1;
export function branchStatus(f,s){return {targets:f.targets.map(p=>Object.hasOwn(s.parents,keyOf(p))),reserve:s.supply>=f.reserve,root:children(s,keyOf(f.root))<=1,protect:f.protectedCells.every(p=>!Object.hasOwn(s.parents,keyOf(p))),connected:Object.entries(s.parents).every(([k,p])=>p===null?k===keyOf(f.root):Object.hasOwn(s.parents,p))};}
function branchReduce(f,s,a){
 if(a.type==='submit'){const r=branchStatus(f,s),miss=[r.targets.some(x=>!x)?'尚有接點未長到':null,!r.reserve?'保留枝料不足':null,!r.root?'根口已用滿，無法保留另一用途':null,!r.protect?'保留格被占':null,!r.connected?'枝幹不連通':null].filter(Boolean);return finish(s,!miss.length,miss.length?miss.join('；')+'。可免費重試。':'枝幹連通兩指定接點，根口、保留枝料與保護格皆符合。');}
 if(a.type!=='cell')return s;
 const k=a.id,p=xy(k);if(!within(f,p))return event(s,false,'這個位置不在培育盤。');
 if(Object.hasOwn(s.parents,k))return event({...s,selected:k},true,'已選 '+position(k)+' 枝端；可長 '+Math.max(0,capacity(f,k)-children(s,k))+' 枝。');
 if(!s.selected)return event(s,false,'先點已生長的根或枝端。');
 if(exists(f.walls,k)||exists(f.protectedCells,k))return event(s,false,'此格是障礙或保留用途，不可讓枝條長入。');
 const old=xy(s.selected),difference=[p[0]-old[0],p[1]-old[1]],dir=Object.keys(dirs).find(d=>keyOf(dirs[d])===keyOf(difference));
 if(!dir||!f.dirs.includes(dir))return event(s,false,'枝條只能朝公開方向長到正交相鄰的空格，不可跳格或反向。');
 if(children(s,s.selected)>=capacity(f,s.selected))return event(s,false,'這個枝端的分枝口已用滿。');
 if(s.supply<1)return event(s,false,'枝料用完，不能再生長。');
 return event({...s,parents:{...s.parents,[k]:s.selected},selected:k,supply:s.supply-1},true,'新枝由 '+position(s.selected)+' 長到 '+position(k)+'，使用一份枝料。');
}
export function waveCandidates(f,s){
 const prior=new Set(s.grown),iso=new Set(s.isolate),walls=new Set(f.walls.map(keyOf)),out=new Set();
 for(const k of s.feed)if(prior.has(k))for(const d of Object.values(dirs)){const p=add(xy(k),d),next=keyOf(p);if(within(f,p)&&!prior.has(next)&&!iso.has(next)&&!walls.has(next))out.add(next);}
 return [...out].sort();
}
export function waveStatus(f,s){return {targets:f.targets.map(p=>s.grown.includes(keyOf(p))),reserve:s.supply>=f.reserve,protect:f.protectedCells.every(p=>!s.grown.includes(keyOf(p)))};}
function waveReduce(f,s,a){
 if(a.type==='submit'){const r=waveStatus(f,s),miss=[r.targets.some(x=>!x)?'指定接點尚未全部生長':null,!r.reserve?'必要餘料不足':null,!r.protect?'保護格受侵入':null].filter(Boolean);return finish(s,!miss.length,miss.length?miss.join('；')+'。可免費重試。':'指定接點全部接力生長，保護格與供料餘量均符合。');}
 if(a.type==='clear')return event({...s,feed:[],isolate:[]},true,'清除本波選擇，已培育格不變。');
 if(a.type==='cell'){
  const k=a.id,p=xy(k);if(!within(f,p)||exists(f.walls,k))return event(s,false,'障礙或盤外不能選。');
  const name=s.grown.includes(k)?'feed':'isolate',list=s[name],limit=name==='feed'?f.feedLimit:f.isoLimit;
  if(list.includes(k))return event({...s,[name]:list.filter(x=>x!==k)},true,'已取消此格'+(name==='feed'?'餵料':'隔離')+'。');
  if(list.length>=limit)return event(s,false,(name==='feed'?'本波餵料格':'本波隔離空格')+'最多 '+limit+' 個；先取消一個。');
  return event({...s,[name]:[...list,k]},true,'已標記此格'+(name==='feed'?'準備餵料':'暫時隔離')+'，尚未執行本波。');
 }
 if(a.type!=='wave')return s;
 if(!s.feed.length)return event(s,false,'先選本波要餵料的已生長格。');
 const candidates=waveCandidates(f,s);
 if(!candidates.length)return event(s,false,'本波沒有可生長空格，沒有扣供料。');
 if(candidates.length>s.supply)return event(s,false,'同波需 '+candidates.length+' 份供料，目前 '+s.supply+'；整波拒絕，不做部分生長。');
 const n=event({...s,grown:[...s.grown,...candidates],supply:s.supply-candidates.length,steps:s.steps+1,history:[...s.history,{feed:s.feed,isolate:s.isolate,new:candidates}],feed:[],isolate:[]},true,'第 '+(s.steps+1)+' 波同步新生 '+candidates.length+' 格（重複接力格只算一次）。');
 const contamination=f.protectedCells.filter(p=>candidates.includes(keyOf(p)));
 return contamination.length?finish(n,false,'蔓延到 '+contamination.map(p=>position(keyOf(p))).join('、')+' 保護用途格，這局未通過。可免費重試。'):n;
}
function requirement(f,s,id){const other=id==='A'?'B':'A',stage=s.stages[id],r=f.requirements[id]?.[stage];if(!r)return null;if(r.eq!==undefined&&s.stages[other]!==r.eq)return other+' 必須在「'+f.stages[r.eq]+'」階段';if(r.min!==undefined&&s.stages[other]<r.min)return other+' 至少要「'+f.stages[r.min]+'」階段';return null;}
export function cycleStatus(f,s){return {A:s.stages.A===f.goal.A,B:s.stages.B===f.goal.B,reserve:s.supply>=f.reserve};}
function cycleReduce(f,s,a){
 if(a.type==='submit'){const r=cycleStatus(f,s),miss=[!r.A?'A 階段不符':null,!r.B?'B 階段不符':null,!r.reserve?'養料保留量不足':null].filter(Boolean);return finish(s,!miss.length,miss.length?miss.join('；')+'。可免費重試。':'兩樣品均達指定用途，且剩餘養料符合。');}
 const id=a.id;if(!['A','B'].includes(id))return s;
 if(a.type==='advance'){
  if(s.stages[id]>=3)return event(s,false,id+' 已達最高階段。');
  if(s.supply<=0)return event(s,false,'養料不足，沒有促進生長。');
  const req=requirement(f,s,id);if(req)return event(s,false,id+' 要進到下一階段：'+req+'；本次沒有扣料。');
  const stages={...s.stages,[id]:s.stages[id]+1};return event({...s,stages,supply:s.supply-1,history:[...s.history,{type:a.type,id,stages}]},true,id+' 從 '+f.stages[s.stages[id]]+' 進到 '+f.stages[stages[id]]+'，消耗一份養料。');
 }
 if(a.type==='rollback'){
  if(s.stages[id]===0)return event(s,false,id+' 已在最初階段。');
  if(s.rolls<=0)return event(s,false,'回退劑已用完。');
  const stages={...s.stages,[id]:s.stages[id]-1};return event({...s,stages,rolls:s.rolls-1,history:[...s.history,{type:a.type,id,stages}]},true,id+' 回到 '+f.stages[stages[id]]+'；消耗一份回退劑，不返還養料。');
 }
 return s;
}
export function reduce(f,s,a){if(s.status!=='active')return s;return f.mode===1?branchReduce(f,s,a):f.mode===2?waveReduce(f,s,a):cycleReduce(f,s,a);}
const css=`.b8a{box-sizing:border-box;color:#fff1d4;background:radial-gradient(ellipse at top,#465d50,#243b40 72%);border:1px solid #aa9667;border-radius:12px;padding:8px;font:14px system-ui}.b8a *{box-sizing:border-box}.b8a [hidden]{display:none!important}.b8a header{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:4px 0 8px;border-bottom:1px solid #a78e5f;color:#f4d99f}.b8a header strong{font-size:17px}.b8a-layout{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:8px;margin-top:8px;align-items:start}.b8a-panel{display:grid;gap:6px}.b8a-state,.b8a-status,.b8a-note{background:#192f36;padding:7px;border-radius:7px;line-height:1.4;margin:0}.b8a-state p{margin:4px 0}.b8a-status{border-left:4px solid #8fc39b;min-height:44px}.b8a-status.bad{color:#ffd7c2;border-color:#f28e83}.b8a-status.good{color:#efffce;border-color:#bce38c}.b8a-grid{display:grid;border:3px double #c7ad78;border-radius:9px;overflow:hidden;max-width:440px;margin:auto;background:#29433f;gap:2px;padding:4px}.b8a button{min-height:40px;padding:6px;background:linear-gradient(#4d6456,#253f42);color:#fff2d5;border:1px solid #a99061;border-radius:7px;font:700 14px system-ui;cursor:pointer;touch-action:manipulation}.b8a button:disabled{opacity:.65}.b8a button:focus-visible{outline:2px solid #ffefb9}.b8a button.primary{background:linear-gradient(#b99258,#79572d);border-color:#efce92}.b8a button.cell{position:relative;width:100%;min-width:0;min-height:0;aspect-ratio:1;padding:0;border:1px solid #7f9376;border-radius:3px;background:radial-gradient(ellipse at center,#476255,#294641);overflow:hidden}.b8a button.cell svg{display:block;width:100%;height:100%;pointer-events:none}.b8a button.cell.wall{background:#414949;border-color:#64716c}.b8a button.cell.protect{background:#604b40;border-color:#bd986d}.b8a button.cell.target{border:2px solid #e8bf68}.b8a button.cell.selected{outline:2px solid #ffec97;outline-offset:-3px;background:#526f4a}.b8a-wave button.cell.selected{outline-color:#a9f1a3}.b8a button.cell.isolate{outline:3px dashed #8ddbea;outline-offset:-4px;background:#3c6069}.b8a .cell .label{position:absolute;top:2px;left:2px;right:2px;font-size:10px;line-height:1.1;text-shadow:0 1px 2px #15262e;color:#fff0bf;pointer-events:none}.b8a .goal{display:inline-block;border:1px solid #b88768;padding:3px 5px;margin:2px;border-radius:5px;color:#ffe0c0;background:#59443b;font-size:13px}.b8a .goal.met{color:#efffd3;background:#2f5144;border-color:#99bb8e}.b8a-buttons{display:flex;flex-wrap:wrap;gap:5px}.b8a-buttons button{flex:1}.b8a-note{font-size:12px;color:#e1dbc0}.b8a-phase{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.b8a-sample{border:1px solid #b39b6b88;background:linear-gradient(#3f5a4c,#253d42);padding:8px;border-radius:8px;text-align:center}.b8a-sample svg{width:100%;max-height:130px;display:block}.b8a-sample h3{color:#f5d79a;margin:4px 0}.b8a-phase button{width:100%;margin:4px 0}.b8a-sample .stagebar{display:flex;gap:2px;margin:5px 0}.b8a-sample .stagebar span{flex:1;background:#20383c;color:#d2d9c2;border-radius:4px;font-size:11px;padding:4px 1px}.b8a-sample .stagebar span.now{background:#6b8b56;color:#fff5c6;border:1px solid #c9db9a}.b8a-sample small{display:block;line-height:1.4;text-align:left;color:#f0e3c6}.b8a-sample .goal{margin:3px}.b8a-cycle .b8a-layout{grid-template-columns:1.5fr 1fr}.b8a details{padding:6px}@media(max-width:590px) and (orientation:portrait){.b8a-layout,.b8a-cycle .b8a-layout{grid-template-columns:1fr;gap:5px}.b8a-grid{max-width:330px}.b8a-panel{gap:5px}.b8a-sample{padding:5px}.b8a-sample svg{max-height:95px}}@media(max-height:580px) and (orientation:landscape){.b8a-layout,.b8a-cycle .b8a-layout{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:5px}.b8a-grid{max-width:270px}.b8a button{min-height:34px;padding:4px}.b8a-panel{gap:4px}.b8a-sample svg{max-height:80px}}`;
const btn=(action,label,id='',extra='')=>'<button type="button" data-action="'+action+'" '+(id?'data-id="'+id+'" ':'')+extra+'>'+label+'</button>';
const good=(text,yes)=>'<span class="goal '+(yes?'met':'')+'">'+text+'</span>';
function stem(f,k,s){
 const grown=f.mode===1?Object.hasOwn(s.parents,k):s.grown.includes(k),root=f.mode===1?k===keyOf(f.root):exists(f.seeds,k);
 const target=exists(f.targets,k),wall=exists(f.walls,k),protect=exists(f.protectedCells,k),fork=f.mode===1&&k===keyOf(f.fork);let out='<svg viewBox="0 0 52 52" aria-hidden="true">';
 if(wall)return out+'<path d="M5 11L19 3 35 9 47 25 38 46 11 43 4 28Z" fill="#596761" stroke="#9eae92" stroke-width="2"/><path d="M9 27L23 14 42 22M22 14L27 39" fill="none" stroke="#344f48" stroke-width="3"/></svg>';
 if(protect&&!grown)out+='<rect x="12" y="12" width="28" height="28" rx="6" fill="#a87555" fill-opacity=".45" stroke="#f0bb85" stroke-dasharray="4 3"/><path d="M17 17L35 35M35 17L17 35" stroke="#f2cc99" stroke-width="3"/>';
 if(fork&&!grown)out+='<path d="M26 40V25M26 25L12 12M26 25L40 12M9 20L12 12 20 14M32 14L40 12 43 20" fill="none" stroke="#eeca84" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
 if(target)out+='<circle cx="26" cy="26" r="16" fill="#c5a770" fill-opacity=".3" stroke="#ffe3a2" stroke-width="2" stroke-dasharray="4 3"/>';
 if(grown){
  const crystal=f.look==='amber',c=crystal?'#ddaf68':'#a1d58b';let neighbors=[];
  if(f.mode===1){const parent=s.parents[k];if(parent)neighbors.push(xy(parent));neighbors.push(...Object.entries(s.parents).filter(([_,p])=>p===k).map(([n])=>xy(n)));}
  else neighbors=Object.values(dirs).map(d=>add(xy(k),d)).filter(p=>s.grown.includes(keyOf(p)));
  for(const p of neighbors){const delta=[p[0]-xy(k)[0],p[1]-xy(k)[1]],x=26+delta[0]*26,y=26+delta[1]*26;out+='<path d="M26 26L'+x+' '+y+'" stroke="#284b4a" stroke-width="9" stroke-linecap="round"/><path d="M26 26L'+x+' '+y+'" stroke="'+c+'" stroke-width="5" stroke-linecap="round"/>';}
  if(crystal)out+='<path d="M26 11L38 22 32 38 19 37 15 23Z" fill="#b98247" stroke="#f7d08d" stroke-width="2"/><path d="M26 11L26 32 38 22M26 32L19 37" stroke="#f6d9a0" fill="none" opacity=".75"/>';
  else out+='<path d="M26 29Q9 11 6 26Q15 40 26 29M26 29Q43 11 46 24Q35 39 26 29" fill="#8abd75" stroke="#d3e9ae" stroke-width="1.5"/><circle cx="26" cy="26" r="5" fill="#e6e998"/>';
  if(root)out+='<circle cx="26" cy="26" r="10" fill="none" stroke="#ffefad" stroke-width="2.5"/>';if(fork)out+='<circle cx="42" cy="40" r="8" fill="#e8c879" stroke="#5c4930"/><text x="42" y="43" text-anchor="middle" fill="#342e28" font-size="10" font-weight="800">2</text>';
 }
 if(f.mode===2&&s.feed.includes(k))out+='<path d="M42 5Q35 14 42 18Q49 14 42 5Z" fill="#b4f0b2" stroke="#fff5c0"/>';
 if(f.mode===2&&s.isolate.includes(k))out+='<path d="M10 10L42 10 42 42 10 42Z" fill="#79cfe3" fill-opacity=".2" stroke="#b8eff9" stroke-width="3" stroke-dasharray="5 3"/>';
 return out+'</svg>';
}
function cellHtml(f,s,k){
 const grown=f.mode===1?Object.hasOwn(s.parents,k):s.grown.includes(k),root=f.mode===1?k===keyOf(f.root):exists(f.seeds,k),target=exists(f.targets,k),wall=exists(f.walls,k),protect=exists(f.protectedCells,k),fork=f.mode===1&&k===keyOf(f.fork),sel=f.mode===1?s.selected===k:s.feed.includes(k),iso=f.mode===2&&s.isolate.includes(k);
 const label=wall?'障礙':protect?'保護':root?'根':fork?'分叉':target?'接點':iso?'隔離':sel?'餵料':'';
 const predicted=f.mode===2&&waveCandidates(f,s).includes(k);
 const name='第'+(xy(k)[1]+1)+'列第'+(xy(k)[0]+1)+'格 '+label+(grown?' 已生長':' 空格')+(predicted?(protect?' 本波會侵入保護格':' 本波將新生'):'');
 return btn('cell',stem(f,k,s)+(label?'<span class="label">'+label+'</span>':'')+(predicted?'<span aria-hidden="true" style="position:absolute;bottom:1px;right:1px;background:#172b32;color:'+(protect?'#ffb8a6':'#d5ffb7')+';border:1px solid currentColor;border-radius:4px;padding:2px;font-size:10px">'+(protect?'!':'＋')+'</span>':''),k,'data-wave-predicted="'+predicted+'" data-wave-danger="'+(predicted&&protect)+'" class="cell '+(wall?'wall ':'')+(protect?'protect ':'')+(target?'target ':'')+(sel?'selected ':'')+(iso?'isolate':'')+'" aria-label="'+name+'" aria-pressed="'+(sel||iso)+'"');
}
function sampleSvg(f,stage){
 const crystal=f.look==='amber';let out='<svg viewBox="0 0 120 130" aria-hidden="true"><ellipse cx="60" cy="114" rx="41" ry="9" fill="#172b30"/><path d="M25 90H95L85 116H35Z" fill="#a17c52" stroke="#e2c28b" stroke-width="2"/><ellipse cx="60" cy="90" rx="35" ry="8" fill="#705b42" stroke="#dbbc84"/>';
 if(crystal){out+='<path d="M43 91L40 69 61 51 81 72 75 91Z" fill="#a97549" stroke="#e0b87c" stroke-width="2"/>';if(stage>=1)out+='<path d="M57 72L45 42 57 20 72 46 64 75Z" fill="#dcad65" stroke="#f8d39b" stroke-width="2"/>';if(stage>=2)out+='<path d="M47 73L21 52 17 27 43 39 58 71Z M64 73L97 44 100 27 77 36 64 73Z" fill="#98c7c4" stroke="#e6f4d1" stroke-width="2" opacity=".86"/>';if(stage>=3)out+='<circle cx="60" cy="33" r="22" fill="#f1d294" opacity=".18"/><path d="M60 8L65 23 81 26 68 36 72 52 60 42 48 52 52 36 39 26 55 23Z" fill="#f8e2a6" stroke="#ffefc6"/>';}
 else{out+='<ellipse cx="60" cy="88" rx="10" ry="6" fill="#daa977"/>';if(stage>=1)out+='<path d="M60 87Q53 63 60 42M60 65Q35 41 32 63 48 77 60 65M60 58Q84 34 91 51 75 69 60 58" fill="#87b874" stroke="#cce3a6" stroke-width="2"/>';if(stage>=2)out+='<circle cx="60" cy="39" r="8" fill="#e6bb70"/><g fill="#e0a6bc" stroke="#f4cbd4"><ellipse cx="60" cy="24" rx="9" ry="13"/><ellipse cx="75" cy="39" rx="13" ry="9"/><ellipse cx="60" cy="54" rx="9" ry="13"/><ellipse cx="45" cy="39" rx="13" ry="9"/></g><circle cx="60" cy="39" r="9" fill="#e8c477"/>';if(stage>=3)out+='<ellipse cx="60" cy="37" rx="13" ry="17" fill="#c48555" stroke="#f2c78e" stroke-width="2"/><path d="M54 29L65 44M64 28L54 45" stroke="#fce2ae" stroke-width="2"/>';}
 return out+'</svg>';
}
function cycleHtml(f,s){
 return ['A','B'].map(id=>{const stage=s.stages[id],other=id==='A'?'B':'A',rules=f.requirements[id],reqs=Object.entries(rules??{}).map(([n,r])=>f.stages[Number(n)]+'→'+f.stages[Number(n)+1]+'：'+other+(r.eq!==undefined?' 必須為 '+f.stages[r.eq]:' 至少 '+f.stages[r.min]));
 return '<article class="b8a-sample"><h3>樣品 '+id+'・'+f.stages[stage]+'</h3>'+sampleSvg(f,stage)+'<div class="stagebar">'+f.stages.map((v,i)=>'<span class="'+(i===stage?'now':'')+'">'+v+'</span>').join('')+'</div>'+good('目標：'+f.stages[f.goal[id]],stage===f.goal[id])+'<small>相依：'+(reqs.length?reqs.join('；'):'各階無另加相依')+'</small>'+btn('advance','促進下一階',id,'class="primary"')+btn('rollback','回退一階',id)+'</article>';
 }).join('');
}
function stateHtml(f,s){
 if(f.mode===1){const r=branchStatus(f,s),root=children(s,keyOf(f.root)),selected=s.selected?children(s,s.selected)+'/'+capacity(f,s.selected):'尚未選枝';return good('接點 '+r.targets.filter(Boolean).length+'/'+f.targets.length,r.targets.every(Boolean))+good('枝料 '+s.supply+'／至少留 '+f.reserve,r.reserve)+good('根口已用 '+root+'/2，須留一口',r.root)+'<p>選取枝端：'+(s.selected?position(s.selected):'無')+'｜分枝口 '+selected+'</p><p>續生方向：'+f.dirs.map(d=>dirNames[d]).join('、')+'；普通枝端1口、標記分叉2口。</p>';}
 if(f.mode===2){const r=waveStatus(f,s),next=waveCandidates(f,s),danger=next.filter(k=>exists(f.protectedCells,k));return '<p data-wave-preview style="border:1px dashed #c8e6af;padding:5px;border-radius:5px">本波將新增 '+next.length+' 格（＋）・需 '+next.length+' 份供料；'+(danger.length?'! 若執行會侵入 '+danger.length+' 個保護格':'無保護格衝突')+(next.length>s.supply?'；供料不足，整波拒絕':'')+'</p>'+good('接點 '+r.targets.filter(Boolean).length+'/'+f.targets.length,r.targets.every(Boolean))+good('供料 '+s.supply+'／至少留 '+f.reserve,r.reserve)+good('保護用途格未被長入',r.protect)+'<p>本波餵料 '+s.feed.length+'/'+f.feedLimit+'（綠框）｜隔離 '+s.isolate.length+'/'+f.isoLimit+'（藍虛框）</p><p>已執行 '+s.steps+' 波｜已生長 '+s.grown.length+' 格</p>';}
 const r=cycleStatus(f,s);return good('樣品A '+f.stages[s.stages.A]+'／要 '+f.stages[f.goal.A],r.A)+good('樣品B '+f.stages[s.stages.B]+'／要 '+f.stages[f.goal.B],r.B)+good('養料 '+s.supply+'／至少留 '+f.reserve,r.reserve)+'<p>回退劑剩 '+s.rolls+'/'+f.rolls+'｜兩樣品當前階段共同約束下一步。</p>';
}
function mountGame({container,config,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=getFixture(versionId+':'+academyId,config),el=document.createElement('section');el.className='b8a'+(f.mode===3?' b8a-cycle':f.mode===2?' b8a-wave':'');
 el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span>有限培育</span></header><div class="b8a-layout"><div class="'+(f.mode===3?'b8a-phase':'b8a-grid')+'"></div><div class="b8a-panel"><div class="b8a-state"></div><p class="b8a-status" role="status" aria-live="polite"></p><div class="b8a-buttons">'+(f.mode===2?btn('wave','執行本波','','class="primary"')+btn('clear','清除選擇'):'')+btn('submit','送驗','','class="primary"')+'</div><p class="b8a-note">'+(f.mode===1?'點根或已有枝條，再點可續生的空格；金色接點必須到達，障礙及保護格不可占。':f.mode===2?'點已生長格標記餵料、點空格標記暫時隔離。隔離只作用本波；同步生長後清除選擇。紅褐保護格不能生長。':'先查看兩個樣品的相依條件；回退用有限劑且不返還養料。')+'</p><div class="b8a-buttons">'+btn('reset','免費重試')+btn('pause','暫停')+btn('resume','繼續','','hidden')+'</div></div></div>';
 container.append(el);const board=el.querySelector(f.mode===3?'.b8a-phase':'.b8a-grid'),status=el.querySelector('.b8a-status');if(f.mode!==3)board.style.gridTemplateColumns='repeat('+f.w+',minmax(0,1fr))';let announced=false;
 function render(s){if(s.status==='idle')return;const done=s.status==='complete',blocked=done||s.paused;
  const focus=document.activeElement,prior=focus?.closest('.b8a')===el?{action:focus.dataset.action,id:focus.dataset.id}:null;
  board.innerHTML=f.mode===3?cycleHtml(f,s):Array.from({length:f.w*f.h},(_,i)=>cellHtml(f,s,keyOf([i%f.w,Math.floor(i/f.w)]))).join('');board.querySelectorAll('button').forEach(b=>b.disabled=blocked);
  if(prior?.action&&!blocked)board.querySelector('[data-action="'+prior.action+'"]'+(prior.id?'[data-id="'+prior.id+'"]':''))?.focus({preventScroll:true});
  el.querySelector('.b8a-state').innerHTML=stateHtml(f,s);
  for(const b of el.querySelectorAll('[data-action=wave],[data-action=clear],[data-action=submit]'))b.disabled=blocked;
  el.querySelector('[data-action=pause]').hidden=blocked;el.querySelector('[data-action=resume]').hidden=!s.paused;
  status.className='b8a-status '+(done?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');status.textContent=s.paused?'已暫停。':done?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??'先看公開目標、障礙與材料，再安排培育。';
  if(done&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId:'C29',versionId,academyId});}
 }
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{gameplayId:'C29',versionId,academyId},onChange:render});
 function reset(){announced=false;onReset();session.reset();}
 session.listen(el,'click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset')return reset();if(type==='pause')return session.pause();if(type==='resume')return session.resume();const changed=session.dispatch({type,id:b.dataset.id}),s=session.getState();if(changed&&s.status!=='complete'&&s.last)playSound(s.last.accepted?'interaction':'error');});
 session.start();session.bindFocus(document,window);return {getState:()=>session.getState(),reset,dispose(){session.leave();el.remove();}};
}
function guide(f){
 if(f.mode===1)return {goal:'讓根上的有限枝條連通全部金色接點，保留另一根口用途、保護格與至少 '+f.reserve+' 枝料。',controls:'先點已生長根或枝條，再點公開方向的相鄰空格長一枝；新枝會成為目前選取枝端。要分叉，可再點標有分叉的已長枝端。',success:'兩接點皆連至根、根口只用至多一口、餘料與保護格符合。',failure:'分枝口用滿、方向不符、非相鄰或保護格會拒絕；送驗未達目標可免費重試。',rules:['每新枝使用一份枝料，與其父枝相連。普通格最多一個子枝，根及分叉格最多兩個；不能拆除已長枝條。','可續生方向：'+f.dirs.map(d=>dirNames[d]).join('、')+'。障礙及保護用途格不能占。','根的兩個分枝口必須保留至少一口，不得將所有接點各從根分出去。'],demo:['例（非本關）：主枝先長到中間的雙口分叉，再由它長兩支，僅用掉根的一口；若從根各長兩支，就沒有留另一根口。'],hint:'先找出能分叉的枝端，讓兩個接點盡量共用前段枝條；枝料有限，別把普通單口枝端當成分叉。'};
 if(f.mode===2)return {goal:'從既有芽格接力生長，到達所有金色接點，保護用途格不被蔓延且至少保留 '+f.reserve+' 份供料。',controls:'點已生長格標餵料（綠框），點空格標本波隔離（藍虛框），各最多2格；再點執行本波。再點同格會取消選取。',success:'指定接點全部長到、保護格空著、供料餘量符合。',failure:'同波供料不足時整波拒絕；若生長入保護用途格就未通過，免費重試。',rules:['每波以開始時的已生長格為準；每個餵料格同時向所有未占、非隔離、非障礙的上下左右相鄰格生長。','同一新格即使被兩個餵料格接力，只長一次、只扣一份供料；新格要下一波才可被選餵料。','隔離只維持該波，執行後餵料及隔離選擇清空，不會刪除已生長格。'],demo:['例（非本關）：相距一格的兩個芽同波餵料，中央空格雖由兩芽接力，仍只新生一格；中央新格不能在該波再向外擴散。'],hint:'餵料前先看所有相鄰空格，利用暫隔離保住不該蔓延的用途；同波重合的新格可節約供料。'};
 return {goal:'安排兩個互相支援的樣品階段，使A到 '+f.stages[f.goal.A]+'、B到 '+f.stages[f.goal.B]+'，至少保留 '+f.reserve+' 份養料。',controls:'各樣品卡公開下一階段相依條件。按促進下一階消耗一份養料；按回退一階消耗一份回退劑，階段即時改變。達成再送驗。',success:'A及B均處於指定階段用途，養料保留量符合。',failure:'相依未成、材料不足或到階段邊界均拒絕；送驗條件未成可免費重試。',rules:['每次促進只前進一階，若該段要求另一樣品處於某階段，必須實際成立。沒有等待或自動生長。','回退只退一階，耗有限回退劑，不返還養料；兩樣品後續相依會立即改變。','目標是最後各樣品保有其不同用途，不以累積生長次數取代狀態。'],demo:['例（非本關）：若乙由二階到三階需要甲在三階，先使甲三階，再讓乙進階，之後可用回退劑讓甲回二階保存另一用途。'],hint:'先看彼此哪一段需要另一個樣品支援；達成某個中間階段後再考慮回退，不能只盯著最終階段。'};
}
export const games=[{id:'C29',name:'生長調度',versions:[['C29-1','分枝生長',['12','21']],['C29-2','相鄰接力',['12','11']],['C29-3','週期回退',['12','21']]].map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:mountGame}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getFixture(key,config);return guide(f);};}
