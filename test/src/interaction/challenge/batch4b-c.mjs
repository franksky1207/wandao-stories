import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C61 界域防守：無害幻想展架、測試球、固定路線、有限護障與耐久。
 * No combat system dependency. All state and results use true discrete visitor motion.
 */
import {createSession} from '../shared/session.mjs';
const clone=structuredClone;
const ball=(id,path)=>({id,path});
const node=(id,label,x,y,goal=false)=>({id,label,x,y,goal});
const fixtures={
 'C61-1:23':{mode:'preset',label:'真城牆工位・交錯護欄試驗',skin:'stone',object:'測試球',intro:'小型城牆模型用測試球檢查護欄；薄屋白不是承撞材料，兩個靶板受四條交錯路線測試；普通及加厚護欄只可安在公開護位。',nodes:[node('A','甲入口',72,45),node('B','乙入口',72,115),node('C','丙入口',72,185),node('D','丁入口',72,255),node('X','交會槽',225,115),node('Y','下層護位',225,255),node('G','共用護位',387,115),node('H','後側護位',387,255),node('T','展品靶',535,85,true),node('U','側展品靶',535,255,true)],waves:[[ball('甲',['A','X','G','T']),ball('乙',['B','X','G','T']),ball('丙',['C','X','H','U']),ball('丁',['D','Y','G','U'])]],budget:4,types:{normal:{name:'普通護欄',cost:1,hp:1,allowed:['X','Y','G','H']},strong:{name:'加厚護欄',cost:2,hp:2,allowed:['X','G']}},initial:{}},
 'C61-1:05':{mode:'preset',label:'石架坡道・三球護靶',skin:'earth',object:'滾球',intro:'大地學院石架坡道的普通模型球沿固定兩處斜道前進，不操控地脈；有限護板保護兩塊展品靶板。',nodes:[node('A','甲入口',68,48),node('B','乙入口',68,148),node('C','丙入口',68,248),node('X','交會槽',225,98),node('G','甲護位',385,98),node('Y','下坡槽',225,248),node('H','乙護位',385,248),node('T','甲靶板',535,98,true),node('U','乙靶板',535,248,true)],waves:[[ball('甲',['A','X','G','T']),ball('乙',['B','X','G','T']),ball('丙',['C','Y','H','U'])]],budget:3,types:{normal:{name:'普通護板',cost:1,hp:1,allowed:['A','B','C','X','G','Y','H']},strong:{name:'加厚護板',cost:2,hp:2,allowed:['X','G']}},initial:{}},
 'C61-2:22':{mode:'charge',label:'刻邊苞石・屏蔽模型',skin:'magic',object:'試光球',intro:'魔法學院的普通屏蔽模型用兩枚預置試光球；器座只允許有限動力，留有主尾空位，沒有實際攻擊或改動正式戰鬥。',nodes:[node('X','前護位',155,135),node('G','後護位',340,135),node('T','展品靶',535,135,true)],waves:[[ball('甲',['X','G','T'])],[ball('乙',['X','G','T'])]],budget:1,types:{normal:{name:'屏障',cost:1,hp:1,allowed:['X','G']}},initial:{X:{type:'normal',hp:1,cap:1,cost:0}}},
 'C61-2:20':{mode:'charge',label:'百幕機城・雙路護架',skin:'metal',object:'試驗球',intro:'百幕機城的小型護架試驗：球只沿看得見的固定路線前進，剩下的動力可留到下一輪。',nodes:[node('X','甲線護位',155,67),node('Y','乙線護位',155,213),node('G','共用護位',340,140),node('T','展品靶',535,140,true)],waves:[[ball('甲',['X','G','T'])],[ball('乙',['X','G','T']),ball('丙',['Y','G','T'])],[ball('丁',['Y','G','T'])]],budget:3,types:{normal:{name:'普通護架',cost:1,hp:1,allowed:['X','Y','G']},strong:{name:'雙層護架',cost:2,hp:2,allowed:['G']}},initial:{X:{type:'normal',hp:1,cap:1,cost:0}}}
};
export const listFixtures=()=>Object.keys(fixtures);
export function getFixture(key){if(!fixtures[key])throw Error('未實作題材 '+key);return clone(fixtures[key]);}
const goal=(f,id)=>f.nodes.find(n=>n.id===id)?.goal;
const label=(f,id)=>f.nodes.find(n=>n.id===id)?.label??id;
const fail=(s,feedback)=>({...s,status:'complete',phase:'finished',result:{success:false},feedback,error:true});
const win=(s,feedback)=>({...s,status:'complete',phase:'finished',result:{success:true},feedback,error:false});
const reject=(s,feedback)=>({...s,rejected:s.rejected+1,feedback,error:true});
const changed=(s,feedback,extra={})=>({...s,...extra,moves:s.moves+1,feedback,error:false});
function initial(f){return {round:0,phase:'prepare',budget:f.budget,barriers:clone(f.initial),tool:'normal',prepUsed:false,guests:[],tick:0,events:[],history:[],lastEvents:[],blockedTotal:0,breaches:[],moves:0,rejected:0,error:false,feedback:'',result:null};}
function availableTools(f){return [...Object.keys(f.types),...(f.mode==='preset'?['remove']:['charge','skip'])];}
function toolLabel(f,t){return f.types[t]?.name??{remove:'收回護障',charge:'補1點耐久',skip:'略過準備'}[t];}
export function prepare(f,s,a){
 if(a.type==='tool'){
  if(!availableTools(f).includes(a.tool))return reject(s,'這個模型沒有這種準備工具。');
  if(s.prepUsed&&f.mode==='charge')return reject(s,'本輪準備機會已用完，請開始本輪觀察。');
  return {...s,tool:a.tool,feedback:'已選 '+toolLabel(f,a.tool)+'；'+(a.tool==='skip'?'按開始即可略過。':'請點下方護位卡。'),error:false};
 }
 if(a.type==='skip'){
  if(f.mode!=='charge'||s.prepUsed)return reject(s,'本輪不能再使用準備機會。');
  return changed(s,'本輪略過準備，保留能源。',{prepUsed:true,tool:'skip'});
 }
 if(a.type==='place'){
  if(!f.nodes.some(n=>n.id===a.node)||goal(f,a.node))return reject(s,'只能在公開護位安裝或調整護障。');
  if(f.mode==='charge'&&s.prepUsed)return reject(s,'本輪已做一項準備，不能再補能或建造。');
  const old=s.barriers[a.node],tool=s.tool,barriers={...s.barriers},place=label(f,a.node);
  if(tool==='remove'&&f.mode==='preset'){
   if(!old)return reject(s,place+'沒有護障可收回。');
   delete barriers[a.node];return changed(s,'已收回 '+place+' 的護障，資源退回 '+old.cost+' 枚。',{barriers,budget:s.budget+old.cost});
  }
  if(tool==='charge'&&f.mode==='charge'){
   if(!old)return reject(s,place+'尚未建護障，不能直接補能。');
   if(s.budget<1)return reject(s,'能源不足，補1點耐久需要1枚。');
   const hp=Math.min(old.cap,old.hp+1);barriers[a.node]={...old,hp};
   return changed(s,old.hp===old.cap?place+'原本已滿耐久，仍消耗1枚能源，耐久不再增加。':place+'補1點耐久：'+old.hp+'→'+hp+'，消耗1枚能源。',{barriers,budget:s.budget-1,prepUsed:true});
  }
  const type=f.types[tool];if(!type)return reject(s,'請選普通護障、加厚護障或合法準備項目。');
  if(!type.allowed.includes(a.node))return reject(s,type.name+'不能安裝在'+place+'；可用護位已公開標示。');
  if(old)return reject(s,place+'已有一個護障，不可疊放。'+(f.mode==='preset'?'可先收回原護障。':'現有護障只能補能。'));
  if(s.budget<type.cost)return reject(s,'建'+type.name+'需要 '+type.cost+' 枚，目前只剩 '+s.budget+' 枚。');
  barriers[a.node]={type:tool,hp:type.hp,cap:type.hp,cost:type.cost};
  return changed(s,'已在'+place+'建 '+type.name+'，耐久 '+type.hp+'，消耗 '+type.cost+' 枚。',{barriers,budget:s.budget-type.cost,prepUsed:f.mode==='charge'?true:s.prepUsed});
 }
 if(a.type==='launch'){
  const guests=f.waves[s.round].map((v,i)=>({...v,order:i,position:-1,status:'moving'}));
  return changed(s,'第 '+(s.round+1)+' 輪已出發；每拍依公開到達順序一格一格前進。',{phase:'running',guests,tick:0,lastEvents:[],prepUsed:true});
 }
 return s;
}
/** Advance all currently moving visitors one route cell, public order stable.
 * Only a true intact shield at the visited node intercepts a visitor and loses 1 HP.
 * Spent shield remains at position with hp=0; no invisible extra intercepts.
 */
export function stepWave(f,s){
 if(s.phase!=='running')return reject(s,'先完成準備並開始本輪。');
 const barriers=clone(s.barriers),guests=s.guests.map(x=>({...x})),tick=s.tick+1,events=[],breaches=[...s.breaches];
 for(const g of guests){
  if(g.status!=='moving')continue;const index=g.position+1,at=g.path[index];
  if(at===undefined){throw Error('合法路線缺少終點');}
  g.position=index;const q=barriers[at];
  if(q&&q.hp>0){const before=q.hp;q.hp--;g.status='blocked';events.push({tick,id:g.id,node:at,kind:'blocked',before,after:q.hp,order:g.order});}
  else if(goal(f,at)){g.status='breached';breaches.push({round:s.round,tick,id:g.id,node:at});events.push({tick,id:g.id,node:at,kind:'breached',order:g.order});}
  else events.push({tick,id:g.id,node:at,kind:'moved',spent:!!q&&q.hp===0,order:g.order});
 }
 const hit=events.filter(e=>e.kind==='blocked'),broken=events.filter(e=>e.kind==='breached'),feedback=events.map(e=>e.kind==='blocked'?e.id+' 在'+label(f,e.node)+'被攔下，護障耐久 '+e.before+'→'+e.after:e.kind==='breached'?e.id+' 到達'+label(f,e.node)+'、模型失守':e.id+' 到'+label(f,e.node)+(e.spent?'（護障耐久0、不能再攔）':'')).join('；')+'。';
 let out=changed(s,'第 '+tick+' 拍：'+feedback,{barriers,guests,tick,lastEvents:events,events:[...s.events,...events.map(e=>({...e,round:s.round}))],blockedTotal:s.blockedTotal+hit.length,breaches});
 if(broken.length)return fail(out,'未通過：第 '+(s.round+1)+' 輪第 '+tick+' 拍，'+broken.map(e=>{const spent=[...s.events.filter(x=>x.round===s.round),...events].filter(x=>x.id===e.id&&x.spent).map(x=>label(f,x.node));return e.id+' 到達'+label(f,e.node)+(spent.length?'（曾經過耐久已耗盡的 '+[...new Set(spent)].join('、')+'）':'（路上沒有仍可用護障）');}).join('、')+'。保留路線與耗損狀態，重試可重新安排護障／補能。');
 if(guests.every(x=>x.status==='blocked')){
  const history=[...s.history,{round:s.round,guests:guests.map(g=>({id:g.id,at:g.path[g.position],status:g.status})),tick,barriers:clone(barriers),budget:s.budget}];
  out={...out,history};
  if(s.round===f.waves.length-1)return win(out,'成功！全部 '+out.blockedTotal+' 個'+f.object+'均被有耐久的護障攔下，所有展品靶完整。剩餘資源 '+s.budget+' 枚。');
  return {...out,round:s.round+1,phase:'prepare',prepUsed:false,tool:'normal',feedback:'第 '+(s.round+1)+' 輪全部攔下。耐久與能源保留到下一輪；現在可做下一輪一項準備。'};
 }
 return out;
}
export function makePrototype(key,config){ const f=config??getFixture(key);return {kind:'challenge',canPause:true,initial:()=>initial(f),reduce(s,a){
 if(s.status==='complete')return s;
 if(s.phase==='prepare')return prepare(f,s,a);
 if(s.phase==='running'){
   if(a.type==='step')return stepWave(f,s);
   if(a.type==='resolve'){let out=s;const max=Math.max(...f.waves[s.round].map(v=>v.path.length))+1;for(let i=0;i<max&&out.phase==='running';i++)out=stepWave(f,out);if(out.phase==='running')throw Error('路線未在有限步內結束');return out;}
   if(['place','tool','skip','launch'].includes(a.type))return reject(s,'來球已出發，本輪護位配置固定。可逐拍觀看，或播放至本輪結束。');
 }
 return s;
 }};}
function guide(f){
 const total=f.waves.reduce((n,w)=>n+w.length,0),charge=f.mode==='charge',strong=f.types.strong;
 return {goal:charge?'保護展品靶，跨 '+f.waves.length+' 輪攔下全部 '+total+' 個'+f.object+'；能源有限，須留意下一輪。':'在出發前安排有限護障，攔下全部 '+total+' 個'+f.object+'，不能讓它們碰到任何展品靶。',
 controls:charge?'每輪出發前只可準備一項：建護障、補1點耐久或略過。選工具後點下方護位卡（上圖顯示位置），再按開始本輪；接著按下一拍或快速跑完。':'選護障工具，再點下方護位卡（上圖顯示位置）；出發前可收回重放。開始本輪後按下一拍或快速跑完，來球便沿固定路線前進。',
 success:'每個'+f.object+'都被真正尚有耐久的護障攔下，沒有任何一個抵達展品靶。',
 failure:'護障每攔一次耗1耐久，0耐久不能再攔；只要有球抵達展品靶就未通過。保留失守位置與各護障耐久，可免費原盤重試。',
 rules:[f.intro,'同一拍多球抵達，同一護障依公開甲、乙、丙…球順序處理；先被攔的球立刻移出路線，不會再被另一護障消耗。','普通護障耗1枚、耐久1'+(strong?'；加厚／雙層耗2枚、耐久2，只在指定共用護位可裝。':'。'),...(charge?['每輪只有一次準備機會，耐久、已建護障及能源都跨輪保留；對已滿耐久的護障補能仍會消耗1枚能源但不增加耐久。']:['同格最多一個護障，開始前收回可退還原成本。']),'可逐拍觀看或快速跑完本輪；兩者使用完全相同的真實移動／耗損判定。'],
 demo:'例如兩顆球同到有1點耐久的護欄，第一顆會被攔下、護欄剩0，第二顆會繼續沿路前進。',
 hint:charge?'先比下一輪公開來球路線與尚存耐久。若這輪已有足夠耐久，可把能源留給後輪；共用護位可攔不同來向，但耐久不是無限。':'共用護位可以攔不同入口的球，但每顆會真耗耐久；想想哪些路線相交，安排足以承受所有來球的護位。'
 };
}
const css=`
.b61{--tone:#455f71;--dark:#243746;--gold:#f0d28e;--lite:#bee7da;color:#eef5ec;font:inherit;container-type:inline-size;margin:.45rem 0;min-width:0}.b61,.b61 *{box-sizing:border-box}.b61.stone{--tone:#666955;--dark:#363b36}.b61.earth{--tone:#795d47;--dark:#43352d}.b61.magic{--tone:#5e507d;--dark:#302b4d}.b61.metal{--tone:#426375;--dark:#243c4a}
.b61-intro{font-size:.88rem;line-height:1.45;margin:.3rem 0 .5rem;color:#dcece3}.b61-shell{background:radial-gradient(ellipse at 40% 0%,var(--tone),transparent 80%),var(--dark);border:1px solid #e2d29875;border-radius:15px;padding:.65rem;box-shadow:inset 0 0 0 3px #0002,0 6px 15px #0003;min-width:0}
.b61-status{margin:0 0 .5rem;background:#10232ce7;border-left:3px solid var(--gold);border-radius:9px;padding:.45rem .65rem;color:var(--lite);font-size:.9rem;line-height:1.45;min-height:2.7rem;font-weight:650;overflow-wrap:anywhere}.b61-status.error{color:#ffd2bc}.b61-meta{text-align:center;color:#e4eddf;font-size:.82rem;line-height:1.45;margin:.35rem 0}.b61-meta strong{color:var(--gold)}.b61-title{text-align:center;color:var(--gold);font-size:.9rem;font-weight:750;letter-spacing:.04em;margin:.4rem 0}
.b61-board{width:100%;max-width:670px;display:block;margin:.35rem auto;aspect-ratio:600/300;border-radius:12px;border:1px solid #d0e1c07a;background:radial-gradient(ellipse at center,#ffffff18,#0e253481)}.b61-board text{fill:#f1f1df;font:650 14px system-ui;text-anchor:middle}.b61-board .route{fill:none;stroke:#c8e0cd74;stroke-width:4;stroke-linecap:round;stroke-dasharray:4 4}.b61-board .route.active{stroke:#eae4ab;stroke-width:5;stroke-dasharray:8 5}.b61-board .position{fill:#1e3442;stroke:#b1d3c4;stroke-width:2}.b61-board .target{fill:#684d35;stroke:#f4d493;stroke-width:2}.b61-board .target.lost{fill:#783c38;stroke:#fdb9a4}.b61-board .screen{fill:#97c6c2;stroke:#f8f2cd;stroke-width:1.7}.b61-board .screen.spent{fill:#5c6b73;stroke:#b6b9ad;stroke-dasharray:3 2}.b61-board .ball{fill:#f0be70;stroke:#ffeaca;stroke-width:1.3}.b61-board .hit-ring{fill:none;stroke:#baf4cf;stroke-width:2;animation:b61pulse .5s ease-out}.b61-board .breach-ring{fill:none;stroke:#ff9e84;stroke-width:2;animation:b61pulse .5s ease-out}@keyframes b61pulse{from{r:11;opacity:1}to{r:25;opacity:.15}}
.b61-btn{font:inherit;font-weight:650;touch-action:manipulation;cursor:pointer;min-height:42px;background:linear-gradient(#657883,#2a424c);color:#f4f5e9;border:1px solid #c0d8c780;border-radius:8px;padding:.4rem .55rem;min-width:0;overflow-wrap:anywhere}.b61-btn.primary{background:linear-gradient(#e3c080,#8c683c);color:#202a22;border-color:#ffe5ae}.b61-btn[aria-pressed=true]{border:2px solid #d5f5c3;background:linear-gradient(#89a997,#456f60);color:#fff}.b61-btn:disabled{opacity:.54;cursor:default}.b61-btn:focus-visible{outline:3px solid #f8dfa2;outline-offset:2px}.b61-actions{display:flex;flex-wrap:wrap;gap:5px;margin:.55rem 0 .2rem;justify-content:center;align-items:center}
.b61-tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:5px;margin:.35rem 0}.b61-tools .b61-btn{font-size:.85rem}.b61-nodes{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:5px}.b61-node{display:flex;align-items:center;justify-content:center;flex-direction:column;line-height:1.3;min-height:78px;font-size:.83rem;padding:.35rem;background:linear-gradient(#ffffff1d,#102532a0),var(--tone);text-align:center}.b61-node b{color:var(--gold)}.b61-node.armed{border:2px solid #a0e6b8}.b61-node.empty{border-style:dashed}.b61-shield{font-size:1.25rem;color:#b0e3d4;line-height:1.1}.b61-node small{font-size:.72rem;color:#dce8df}.b61-routes{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:5px}.b61-route-card{background:#102a3bbc;border:1px solid #c0ddc570;border-radius:8px;padding:.35rem;line-height:1.4;font-size:.82rem;min-width:0}.b61-route-card b{color:var(--gold)}.b61-route-card .blocked{color:#b0e7b9;font-weight:650}.b61-route-card .breached{color:#ffc2b0;font-weight:650}
.b61-history{display:flex;gap:4px;flex-wrap:wrap;margin:.4rem 0;justify-content:center}.b61-history span{font-size:.78rem;border:1px solid #c9d7c787;background:#102d3ca0;color:#e7eecb;border-radius:5px;padding:.3rem}.b61-events{max-height:10rem;overflow:auto;margin:.4rem 0;font-size:.8rem;background:#0d2432b0;border:1px solid #c3d5ca55;border-radius:8px;padding:.3rem .55rem;line-height:1.5}.b61-events p{margin:.3em 0}.b61-paused{text-align:center;color:#f5dfa0}.b61.success .b61-shell{border-color:#8de3a4}
@container(max-width:500px){.b61-shell{padding:.4rem}.b61-board{aspect-ratio:600/315}.b61-board text{font-size:17px}.b61-intro{font-size:.82rem}.b61-status{font-size:.84rem}.b61-tools{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}.b61-nodes{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.b61-node{font-size:.76rem;min-height:65px;padding:.25rem .1rem}.b61-route-card{font-size:.76rem}.b61-routes{gap:4px;grid-template-columns:repeat(2,minmax(0,1fr))}}
@container(min-width:501px){.b61-core{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:start}.b61-core .b61-nodes{grid-template-columns:repeat(3,minmax(0,1fr))}.b61-core .b61-tools{grid-template-columns:repeat(2,minmax(0,1fr))}.b61-core .b61-node{min-height:62px;padding:.25rem .15rem}}
@media(orientation:landscape) and (max-height:500px){.b61-core .b61-observation{position:sticky;top:0;align-self:start}}
@media(prefers-reduced-motion:reduce){.b61-board .hit-ring,.b61-board .breach-ring{animation:none}}
`;
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(text,attrs='',primary=false)=>'<button type="button" class="b61-btn '+(primary?'primary':'')+'" '+attrs+'>'+text+'</button>';
const title=s=>'<div class="b61-title">'+esc(s)+'</div>';
const coord=(f,id)=>[f.nodes.find(x=>x.id===id).x,f.nodes.find(x=>x.id===id).y];
function svg(f,s){
 const paths=new Map();for(const wave of f.waves)for(const v of wave)for(let i=1;i<v.path.length;i++)paths.set(v.path[i-1]+':'+v.path[i],[v.path[i-1],v.path[i]]);
 const current=f.waves[Math.min(s.round,f.waves.length-1)],activeEdges=new Set(current.flatMap(g=>g.path.slice(1).map((id,i)=>g.path[i]+':'+id)));
 const routes=[...paths].map(([key,[a,b]])=>{const [x,y]=coord(f,a),[xx,yy]=coord(f,b);return '<path class="route '+(activeEdges.has(key)?'active':'')+'" d="M'+x+' '+y+'L'+xx+' '+yy+'" marker-end="url(#b61arrow)"/>';}).join('');
 const boards=f.nodes.map(n=>{const q=s.barriers[n.id],lost=s.breaches.some(v=>v.node===n.id);
  if(n.goal)return '<g><rect x="'+(n.x-42)+'" y="'+(n.y-23)+'" width="84" height="46" rx="7" class="target '+(lost?'lost':'')+'"/><path d="M'+(n.x-16)+' '+(n.y-5)+'h32m-27 10h22" stroke="#f7db9b" stroke-width="2"/><text x="'+n.x+'" y="'+(n.y+43)+'">'+esc(n.label+(lost?' ×':' ✓'))+'</text></g>';
  return '<g><circle cx="'+n.x+'" cy="'+n.y+'" r="23" class="position"/>'+ (q?'<path class="screen '+(q.hp?'':'spent')+'" d="M'+(n.x-13)+' '+(n.y-13)+'Q'+n.x+' '+(n.y-17)+' '+(n.x+13)+' '+(n.y-13)+'V'+(n.y+7)+'L'+n.x+' '+(n.y+17)+'L'+(n.x-13)+' '+(n.y+7)+'Z"/><text x="'+n.x+'" y="'+(n.y+4)+'" fill="#fff" style="paint-order:stroke;stroke:#263646;stroke-width:2">'+q.hp+'</text>':'<text x="'+n.x+'" y="'+(n.y+4)+'">＋</text>')+'<text x="'+n.x+'" y="'+(n.y+41)+'">'+esc(n.label)+'</text></g>';}).join('');
 const currentBalls=s.phase==='running'||s.phase==='finished'?s.guests:[];const balls=currentBalls.filter(g=>g.status==='moving'&&g.position>=0).map((g,i)=>{const [x,y]=coord(f,g.path[g.position]),off=(i%3-1)*13;return '<g><circle class="ball" cx="'+(x+off)+'" cy="'+(y-15)+'" r="10"/><text x="'+(x+off)+'" y="'+(y-11)+'" style="paint-order:stroke;stroke:#634a32;stroke-width:2;font-size:11px">'+g.id+'</text></g>';}).join('');
 const hits=s.lastEvents.filter(e=>e.kind!=='moved').map(e=>{const [x,y]=coord(f,e.node);return '<circle cx="'+x+'" cy="'+y+'" r="25" class="'+(e.kind==='blocked'?'hit-ring':'breach-ring')+'"/>';}).join('');
 return '<svg class="b61-board" viewBox="0 0 600 300" role="img" aria-label="固定試驗球路線、護位耐久及靶板完整狀態"><defs><marker id="b61arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#c6d9b4"/></marker></defs>'+routes+boards+balls+hits+'</svg>';
}
function routeCards(f,s){
 const inWave=f.waves[Math.min(s.round,f.waves.length-1)];
 return '<div class="b61-routes">'+inWave.map(v=>{const g=s.phase==='prepare'?null:s.guests.find(x=>x.id===v.id),route=v.path.map(n=>esc(label(f,n))).join(' → ');const status=g?(g.status==='blocked'?'<span class="blocked">已於 '+esc(label(f,g.path[g.position]))+' 攔下</span>':g.status==='breached'?'<span class="breached">已到靶板・失守</span>':g.position>=0?'目前：'+esc(label(f,g.path[g.position])):'即將出發'):'等待出發';
 return '<article class="b61-route-card"><b>'+esc(v.id)+' '+esc(f.object)+'</b><br>'+route+'<br>'+status+'</article>';}).join('')+'</div>';
}
function futureView(f,s){const waves=f.waves.slice(s.round+1);return waves.length?title('後續來球預告（現在就可規劃）')+'<div class="b61-routes">'+waves.map((w,i)=>'<div class="b61-route-card"><b>第 '+(s.round+i+2)+' 輪</b><br>'+w.map(g=>esc(g.id+'：'+g.path.map(n=>label(f,n)).join(' → '))).join('<br>')+'</div>').join('')+'</div>':'';}
function preparationView(f,s){
 const tools=availableTools(f).filter(t=>t!=='skip'),used=f.mode==='charge'&&s.prepUsed;
 return '<p class="b61-meta">'+(f.mode==='charge'?'本輪準備：'+(used?'已使用1/1':'可用1/1'):'出發前可調整、收回。')+'</p><div class="b61-tools">'+tools.map(t=>btn(esc(toolLabel(f,t))+'<br><small>'+ (f.types[t]?f.types[t].cost+'枚・耐久'+f.types[t].hp:t==='remove'?'退回資源':t==='skip'?'不耗能源':'耗1枚')+'</small>','data-b61="tool" data-tool="'+t+'" aria-pressed="'+(s.tool===t)+'"')).join('')+'</div>'+title('下方護位卡・上圖標示位置')+'<div class="b61-nodes">'+f.nodes.filter(n=>!n.goal).map(n=>{const q=s.barriers[n.id],allowed=f.types[s.tool]?.allowed.includes(n.id);return '<button type="button" class="b61-btn b61-node '+(q?.hp?'armed':q?'spent':'empty')+'" data-b61="place" data-node="'+n.id+'"><b>'+esc(n.label)+'</b><span class="b61-shield" aria-hidden="true">'+(q?'⬟':'＋')+'</span><span>'+(q?esc(f.types[q.type].name)+' '+q.hp+'/'+q.cap:'未建護障')+'</span><small>'+(used?'本輪已準備':f.types[s.tool]?(q?(f.mode==='charge'?'已有，請選補能':'已有，請先收回'):allowed?'可建該護障':'此類不可建'):s.tool==='charge'?(q?'可補能':'需先建'):s.tool==='remove'?(q?'可收回':'空位'):'')+'</small></button>';}).join('')+'</div><div class="b61-actions">'+(f.mode==='charge'&&!used?btn('略過準備（留能源）','data-b61="skip"'):'')+btn('開始本輪','data-b61="launch"',true)+'</div>';
}
function activityView(f,s){
 return '<div class="b61-actions">'+btn('下一拍・每球一格','data-b61="step"',true)+btn('快速跑完本輪','data-b61="resolve"')+'</div><div class="b61-nodes">'+f.nodes.filter(n=>!n.goal).map(n=>{const q=s.barriers[n.id];return '<div class="b61-btn b61-node '+(q?.hp?'armed':q?'spent':'empty')+'"><b>'+esc(n.label)+'</b><span class="b61-shield" aria-hidden="true">'+(q?'⬟':'＋')+'</span><span>'+(q?esc(f.types[q.type].name)+' '+q.hp+'/'+q.cap:'未建護障')+'</span></div>';}).join('')+'</div>';
}
function eventView(f,s){
 if(!s.events.length)return '';
 return '<details class="b61-events"><summary>實際來球紀錄（'+s.events.length+'筆）</summary>'+s.events.map(e=>'<p>第'+(e.round+1)+'輪・第'+e.tick+'拍 '+esc(e.id)+' 到 '+esc(label(f,e.node))+' '+(e.kind==='blocked'?'攔下，耐久 '+e.before+'→'+e.after:e.kind==='breached'?'失守':e.spent?'護障已耗盡，繼續':'前進')+'</p>').join('')+'</details>';
}
function boardView(f,s){
 const total=f.waves.reduce((n,w)=>n+w.length,0);
 return '<p class="b61-meta">第 <strong>'+(s.round+1)+'/'+f.waves.length+'</strong> 輪 ・ '+(f.mode==='charge'?'能源':'建置資源')+' <strong>'+s.budget+'/'+f.budget+'</strong> ・ 攔下 '+s.blockedTotal+'/'+total+' ・ 靶板 '+(s.breaches.length?'失守':'完整')+'</p>'+'<div class="b61-core"><div class="b61-observation">'+svg(f,s)+'</div><div>'+(s.phase==='prepare'?preparationView(f,s):activityView(f,s))+'</div></div>'+title('本輪固定路線・依甲乙丙…順序')+routeCards(f,s)+futureView(f,s)+'<div class="b61-history">'+s.history.map(h=>'<span>第'+(h.round+1)+'輪 ✓ 攔下'+h.guests.length+'</span>').join('')+'</div>'+eventView(f,s);
}
function mount(key,{container,onResult=()=>{},onReset=()=>{},playSound=()=>{},config}){
 const f=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config}),el=document.createElement('section');el.className='b61 '+f.skin;el.innerHTML='<style>'+css+'</style><p class="b61-intro">'+esc(f.intro)+'</p><div class="b61-shell"><div class="b61-status" role="status" aria-live="polite"></div><div class="b61-game"></div><p class="b61-paused" hidden>已暫停，恢復後續原狀態。</p><div class="b61-actions"><button type="button" class="b61-btn" data-action="pause">暫停</button><button type="button" class="b61-btn" data-action="reset">免費重試</button></div></div>';container.append(el);
 let disposed=false,announced=false;const q=x=>el.querySelector(x),root=q('.b61-game');
 function render(s){if(disposed||s.status==='idle')return;const complete=s.status==='complete',msg=q('.b61-status');msg.textContent=s.feedback||(f.mode==='charge'?'先看本輪來球與現有耐久，再決定要不要花能源準備。':'先選護障，再點下方護位卡（上圖顯示位置）；設完才開始。');msg.classList.toggle('error',s.error);
  const active=document.activeElement&&root.contains(document.activeElement)?{...document.activeElement.dataset}:null,open=root.querySelector('details')?.open;root.innerHTML=boardView(f,s);root.querySelector('.b61-observation').append(msg);if(open&&root.querySelector('details'))root.querySelector('details').open=true;
  if(active?.b61&&!complete&&!s.paused)[...root.querySelectorAll('button')].find(b=>Object.keys(active).every(k=>b.dataset[k]===active[k]))?.focus({preventScroll:true});
  for(const b of root.querySelectorAll('button'))b.disabled=complete||s.paused;
  q('.b61-paused').hidden=!s.paused;q('[data-action=pause]').disabled=complete;q('[data-action=pause]').textContent=s.paused?'繼續':'暫停';el.classList.toggle('success',complete&&s.result.success);
  if(complete&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({success:s.result.success,gameId:'C61',versionId:key.split(':')[0],academyId:key.split(':')[1],moves:s.moves});}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:'C61',versionId:key.split(':')[0],academyId:key.split(':')[1],fixtureId:key},onChange:render});
 function reset(){onReset();announced=false;session.reset();}
 session.listen(el,'click',e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const d=b.dataset;if(d.action==='reset'){reset();return;}if(d.action==='pause'){session.getState().paused?session.resume():session.pause();return;}
  const before=session.getState();if(session.dispatch({type:d.b61,tool:d.tool,node:d.node})){const after=session.getState();if(after.status!=='complete')playSound(after.error?'error':after.blockedTotal>before.blockedTotal?'hit':'interaction');}
 });
 session.start();session.bindFocus(document,window);
 return {dispose(){disposed=true;session.leave();el.remove();},reset,getState:session.getState};
}
const vers=[['C61-1','預置耐久'],['C61-2','回合充能']];
export const games=[{id:'C61',name:'界域防守',versions:vers.map(([id,name])=>({id,name,themes:Object.keys(fixtures).filter(k=>k.startsWith(id+':')).map(k=>({academyId:k.split(':')[1],label:fixtures[k].label,playerGuide:guide(fixtures[k])}))})),resolveConfig,mount:o=>mount(o.versionId+':'+o.academyId,o)}];

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>getFixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
  assertFixtureShape({...f,initial:{}},templates.map(t=>({...t,initial:{}})));
 const ids=new Set(f.nodes.map(n=>n.id));if(ids.size!==f.nodes.length||!Number.isInteger(f.budget)||f.budget<1||!f.waves.length||f.waves.some(w=>!w.length||w.some(x=>!x.path.length||x.path.some(n=>!ids.has(n))||!f.nodes.find(n=>n.id===x.path.at(-1))?.goal))||Object.values(f.types).some(t=>!Number.isInteger(t.cost)||t.cost<1||!Number.isInteger(t.hp)||t.hp<1||t.allowed.some(n=>!ids.has(n))))throw Error('護欄路徑配置不合法');
 if(Object.entries(f.initial).some(([id,b])=>!ids.has(id)||!f.types[b.type]?.allowed.includes(id)||!Number.isInteger(b.hp)||!Number.isInteger(b.cap)||b.hp<0||b.hp>b.cap||b.cap!==f.types[b.type].hp||!Number.isInteger(b.cost)||b.cost<0))throw Error('初始護障不合法');
  if(templates.some(t=>typeof t.mode==='string')&&!templates.some(t=>t.mode===f.mode))throw Error('資料模式與版本不符');
  if(f.rows!==undefined&&(!Number.isInteger(f.rows)||f.rows<1||f.rows>20)||f.cols!==undefined&&(!Number.isInteger(f.cols)||f.cols<1||f.cols>20))throw Error('盤面尺寸不合法');
  if(f.key!==undefined&&f.key!==key)throw Error('資料版本／學院不符');
  if(f.gameId!==undefined&&f.gameId!==versionId.split('-')[0])throw Error('玩法ID不符');
 }});
 if('key' in templates[0])resolved.key=key;
 if('gameId' in templates[0])resolved.gameId=versionId.split('-')[0];
 return resolved;
}

// Formal challenge guide uses the exact externally resolved fixture.
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guide(f));};
