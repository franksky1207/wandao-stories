import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** Batch 2, C02/C12: fixed-grid movement and axis-constrained transport.
 * Rules are immutable fixtures plus pure state transitions; the browser does not import M11.
 * "success" always comes from the authority, never from animations or click counts.
 */
import {createSession} from '../shared/session.mjs';
const D={up:[-1,0],right:[0,1],down:[1,0],left:[0,-1]};
const route={up:'↑',right:'→',down:'↓',left:'←'};
const dirName={up:'上',right:'右',down:'下',left:'左'};
const clone=x=>structuredClone(x);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const at=(p)=>'第'+(p[0]+1)+'列、第'+(p[1]+1)+'格';
const sq=(r,c)=>[r,c];
const crate=(id,r,c,kind='a')=>({id,pos:sq(r,c),kind});
const slot=(r,c,kind='any')=>({pos:sq(r,c),kind});
const vehicle=(id,r,c,axis,length,name,type='block',exit=null)=>({id,pos:sq(r,c),axis,length,name,type,exit});
const gate=(side,line)=>({side,line});
const maps={
 'C02-1:06':{layout:['#######','#..#..#','#.....#','##...##','#.....#','#..#..#','#######'],player:sq(3,2),boxes:[crate('a1',3,3),crate('a2',4,3),crate('a3',4,4)],goals:[slot(2,2),slot(4,4),slot(5,4)],label:'退潮碼頭的浮具',academy:'海洋學院',look:'dock',caption:'把浮具送回碼頭的繫泊印記；窄口要留走位空間。',materials:{a:{name:'浮具箱',mark:'錨',colour:'#50baa9'}},floor:{},reject:{}},
 'C02-1:36':{layout:['#######','#.....#','#.....#','###.###','#.....#','#.....#','#######'],player:sq(2,5),boxes:[crate('a1',4,2),crate('a2',1,4),crate('a3',2,4)],goals:[slot(3,3),slot(1,4),slot(2,4)],label:'石門後的香料庫',academy:'美食學院',look:'pantry',caption:'搬運香料時留出石門的通路，三箱全部歸位。',materials:{a:{name:'香料箱',mark:'香',colour:'#e2a05c'}},floor:{},reject:{}},
 'C02-2:27':{layout:['#######','#.....#','#...g.#','#..#..#','#.....#','#.....#','#######'],player:sq(1,1),boxes:[crate('a1',2,3,'a'),crate('b1',4,4,'b')],goals:[slot(4,2,'a'),slot(2,5,'b')],label:'工坊借物歸還',academy:'工藝學院',look:'craft',caption:'圓形瓷罐與方形工具箱各回自己的收納位置；瓷罐不能經過凹凸鐵網。',materials:{a:{name:'瓷罐',mark:'○',colour:'#64d1c6'},b:{name:'工具箱',mark:'□',colour:'#e5ba69'}}, floor:{g:{name:'凸鐵網',mark:'網',desc:'只讓工具箱經過'}},reject:{a:['g']}},
 'C02-2:30':{layout:['#######','#.....#','#..m..#','#.....#','#..m..#','#.....#','#######'],player:sq(2,5),boxes:[crate('b1',2,4,'b'),crate('a1',4,4,'a')],goals:[slot(2,2,'b'),slot(3,4,'a')],label:'重力坑的諾言石',academy:'法律學院',look:'law',caption:'依公開地面規則運送輕木箱與重的諾言石，分別放進對應印章格。',materials:{a:{name:'輕木箱',mark:'□',colour:'#e4ac66'},b:{name:'諾言石',mark:'◆',colour:'#b0a7ed'}},floor:{m:{name:'泥地',mark:'泥',desc:'輕木箱可過，重石不可過'}},reject:{b:['m']}},
};
const traffic={
 'C12-1:20':{rows:6,cols:6,label:'退役城堡運出工場',academy:'機械學院',look:'machine',caption:'移開長幕架前面的支架，把小城堡整座運出右門。',walls:[],vehicles:[
 vehicle('T',2,0,'h',2,'城堡','target',gate('right',2)),
 vehicle('A',1,3,'v',3,'長幕架'),vehicle('B',4,2,'h',3,'短支架'),
 vehicle('C',3,0,'v',2,'吊鉤架'),vehicle('D',0,1,'h',2,'軌道箱')
 ]},
 'C12-1:32':{rows:6,cols:6,label:'白塔展品的上行門',academy:'音樂學院',look:'music',caption:'不要旋轉上行的三格樂器運架，先從交叉軌道挪走擋路的短架。',walls:[],vehicles:[
 vehicle('T',2,2,'v',3,'樂器運架','target',gate('up',2)),
 vehicle('A',1,1,'h',3,'展台'),vehicle('B',0,4,'v',2,'琴架'),vehicle('C',4,3,'h',2,'音箱架'),vehicle('D',0,0,'v',2,'譜架')
 ]},
 'C12-2:33':{rows:6,cols:6,label:'正面漂亮街的雙向展車',academy:'美術學院',look:'gallery',caption:'畫框從右門、雕塑從下門離場，一件展品出場才多一塊轉運空間。',walls:[sq(0,3)],vehicles:[
 vehicle('T1',2,0,'h',2,'畫框','target',gate('right',2)),
 vehicle('T2',1,3,'v',2,'雕塑','target',gate('down',3)),
 vehicle('A',4,2,'h',3,'畫架'),vehicle('B',3,0,'v',2,'漆桶架'),
 vehicle('C',0,1,'h',2,'工具車')
 ]},
 'C12-2:35':{rows:6,cols:6,label:'兩片景板各回自己的出口',academy:'表演學院',look:'theatre',caption:'月景走右門，星景走左門；中間的長景板會輪流擋住兩條路。',walls:[sq(0,3)],vehicles:[
 vehicle('T1',1,0,'h',2,'月景','target',gate('right',1)),
 vehicle('T2',4,4,'h',2,'星景','target',gate('left',4)),
 vehicle('A',1,3,'v',3,'長景板'),vehicle('B',3,2,'v',2,'燈架')
 ]},
};
export function getFixture(key){
 if(maps[key]){const f=maps[key];return clone({...f,key,gameId:'C02',rows:f.layout.length,cols:f.layout[0].length});}
 if(traffic[key])return clone({...traffic[key],key,gameId:'C12'});
 throw Error('不存在的測試題材 '+key);
}
export const listFixtures=()=>[...Object.keys(maps),...Object.keys(traffic)];
const inside=(f,p)=>p[0]>=0&&p[1]>=0&&p[0]<f.rows&&p[1]<f.cols;
const floor=(f,p)=>inside(f,p)?f.layout[p[0]][p[1]]:'#';
export const vehicleCells=v=>Array.from({length:v.length},(_,i)=>add(v.pos,v.axis==='h'?[0,i]:[i,0]));
const result=(success,reason)=>({success,reason});
const reject=(state,reason,position=null)=>({...state,last:{accepted:false,reason,position}});
const accept=(state,reason,position=null)=>({...state,moves:state.moves+1,last:{accepted:true,reason,position}});
export function sokobanSummary(f,s){
 const found=f.goals.map(g=>{const b=s.boxes.find(b=>same(b.pos,g.pos));return {goal:g,box:b??null,met:!!b&&(g.kind==='any'||b.kind===g.kind)};});
 const dead=s.boxes.filter(b=>!f.goals.some(g=>same(g.pos,b.pos)&&(g.kind==='any'||g.kind===b.kind))&&
  (floor(f,add(b.pos,D.up))==='#'||floor(f,add(b.pos,D.down))==='#')&&
  (floor(f,add(b.pos,D.left))==='#'||floor(f,add(b.pos,D.right))==='#'));
 return {found,dead,matched:found.filter(g=>g.met).length};
}
export function initialState(f){
 return f.gameId==='C02'?{player:[...f.player],boxes:clone(f.boxes),moves:0,last:null,result:null,status:'active'}:
 {vehicles:clone(f.vehicles),moves:0,last:null,result:null,status:'active'};
}
export function reduceSokoban(f,s,action){
 if(s.status!=='active')return s;
 if(action.type==='tap'){
  if(!Array.isArray(action.pos)||action.pos.length!==2||action.pos.some(n=>!Number.isInteger(n)))return s;
  const dir=Object.keys(D).find(d=>same(add(s.player,D[d]),action.pos));
  if(!dir)return reject(s,'人物一次只能走到旁邊一格；請點相鄰格或按方向鍵。',action.pos);
  action={type:'move',dir};
 }
 if(action.type!=='move'||!Object.hasOwn(D,action.dir))return s;
 const delta=D[action.dir],n=add(s.player,delta);
 if(floor(f,n)==='#')return reject(s,at(n)+'是牆或外側，不能走過去。',n);
 const box=s.boxes.find(b=>same(b.pos,n));
 let next;
 if(box){
  const dest=add(n,delta),other=s.boxes.find(b=>same(b.pos,dest));
  const material=f.materials[box.kind].name;
  if(floor(f,dest)==='#')return reject(s,material+'前面是牆（'+at(dest)+'），不能推。',dest);
  if(other)return reject(s,at(dest)+'還有'+f.materials[other.kind].name+'；一次只能推一箱，兩箱不能一起推。',dest);
  if(f.reject[box.kind]?.includes(floor(f,dest)))return reject(s,material+'不能通過'+f.floor[floor(f,dest)].name+'（'+at(dest)+'）。'+f.floor[floor(f,dest)].desc+'。',dest);
  next=accept({...s,player:n,boxes:s.boxes.map(b=>b.id===box.id?{...b,pos:dest}:b)},
   '已向'+dirName[action.dir]+'推動'+material+'，到'+at(dest)+'。',dest);
 }else next=accept({...s,player:n},'已向'+dirName[action.dir]+'走一格，到'+at(n)+'。',n);
 const stats=sokobanSummary(f,next);
 if(stats.matched===f.goals.length)return {...next,status:'complete',result:result(true,'所有箱子同時放在合格目標。')};
 return next;
}
function permittedOutside(f,vehicle,p){
 if(!vehicle.exit)return false;
 const {side,line}=vehicle.exit;
 return side==='right'?p[0]===line&&p[1]>=f.cols:
 side==='left'?p[0]===line&&p[1]<0:
 side==='up'?p[1]===line&&p[0]<0:
 side==='down'?p[1]===line&&p[0]>=f.rows:false;
}
export function trafficSummary(f,s){
 return f.vehicles.filter(v=>v.type==='target').map(target=>{
  const active=s.vehicles.find(v=>v.id===target.id);
  const remaining=active?vehicleCells(active).filter(p=>inside(f,p)).length:0;
  return {target,active,remaining,exited:!active};
 });
}
export function reduceTraffic(f,s,action){
 if(s.status!=='active'||action.type!=='slide'||!Object.hasOwn(D,action.dir))return s;
 const v=s.vehicles.find(v=>v.id===action.id);
 if(!v)return reject(s,'請先點一個還在盤上的運架。');
 const horizontal=action.dir==='left'||action.dir==='right';
 if(horizontal!==(v.axis==='h'))return reject(s,v.name+'只能'+(v.axis==='h'?'左右':'上下')+'滑移，不能轉彎。',v.pos);
 const advanced={...v,pos:add(v.pos,D[action.dir])},occupied=vehicleCells(advanced);
 for(const p of occupied){
  if(!inside(f,p)&&!permittedOutside(f,v,p))return reject(s,v.name+'不能穿過這一側的邊界；只有指定運架能走指定出口。',p);
  if(f.walls.some(w=>same(w,p)))return reject(s,at(p)+'有固定柱，'+v.name+'無法穿過。',p);
  const other=s.vehicles.find(b=>b.id!==v.id&&vehicleCells(b).some(x=>same(x,p)));
  if(other)return reject(s,at(p)+'被'+other.name+'擋住，'+v.name+'不能穿過。',p);
 }
 const exited=occupied.every(p=>!inside(f,p));
 const rem=occupied.filter(p=>inside(f,p)).length;
 const next=accept({...s,vehicles:exited?s.vehicles.filter(b=>b.id!==v.id):s.vehicles.map(b=>b.id===v.id?advanced:b)},
 exited?'已讓'+v.name+'完整離開出口。':v.name+'已向'+dirName[action.dir]+'移動一格。'+(rem<v.length?'還有 '+rem+' 格在盤內，尚未完整離場。':''),advanced.pos);
 if(trafficSummary(f,next).every(t=>t.exited))return {...next,status:'complete',result:result(true,'指定運架全部從各自出口完整離場。')};
 return next;
}
export const reduceState=(f,s,a)=>f.gameId==='C02'?reduceSokoban(f,s,a):reduceTraffic(f,s,a);
const prototype=f=>({kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduceState(f,s,a)});
const guides=f=>{
 if(f.gameId==='C02'){
  const typed=Object.keys(f.materials).length>1;
  return {goal:'把'+Object.values(f.materials).map(m=>m.name).join('、')+'推到'+(typed?'相同符號的':'所有帶金框的')+'收納格。'+f.caption,controls:'點人物旁邊一格，或按下方方向鍵。人物遇到箱子時會向前推一格；只能從箱子後面推，不能拉。',success:'所有 '+f.goals.length+' 個收納格同時放入合格箱子。'+(typed?'箱上符號須與收納格一致。':''),failure:'遇牆、其他箱子'+(typed?'或不適合的地面':'')+'不能推，盤面保留；箱子若被推進非目標死角可免費重試相同盤面。',rules:['一格一格走或推；不能穿過箱子、推連在一起的兩箱或拉回箱子。',typed?'地板上有特別標記，右側圖例會說明哪種箱子可以通行。':'箱子沒有固定配對；任意箱子可以進入任一收納格。','不限制時間及步數。'],demo:['人物站在箱子左邊，按右就會推箱向右一格；若箱前有牆，人物與箱子都不會動。'],hint:'推箱之前，想想能否走到它的另一側。不要讓箱子堵住唯一入口或把箱推進非收納死角；'+(typed?'留意箱子、地面及收納格的符號。':'已到收納格的箱也可以暫時移開。')};
 }
 const targets=f.vehicles.filter(v=>v.type==='target');
 return {goal:targets.map(v=>v.name+'從'+dirName[v.exit.side]+'方帶同名標記的門完整移出').join('；')+'。'+f.caption,controls:'點任一運架，再按可移方向（橫架只能左右、直架只能上下）。每按一次移一格；可以點別的運架換人搬。',success:'指定的 '+targets.length+' 個運架都要從各自出口完全離開盤面，仍在盤內一部分不算。',failure:'運架撞到其他架、固定柱或錯誤邊界時不會移動；看下方文字指出擋路的架或格。可免費重試。',rules:['運架須沿原來長軸行進，不能旋轉、穿越或重疊。','一般運架留在盤內；只有指定運架可以穿越自己標明的出口。','沒有倒數或步數上限。'],demo:['一個橫架佔兩格，按右前要確認最右邊的新格空著；第一格出門還要再滑，直到兩格都在門外。'],hint:'較長的架即使移動一格仍可能堵著路；先觀察每件物品沿長軸能移到哪裡，再決定要騰出什麼空間。雙出口時記得查看另一個運架的路線。'};
};
const palette={
 dock:['#153d48','#295867','#437d82','#55d4d4'],pantry:['#533823','#634a32','#917150','#ffd598'],
 craft:['#30414a','#4d6568','#738b83','#9affd5'],law:['#352d4f','#4f496c','#70678d','#dbc9ff'],
 machine:['#334750','#536674','#708998','#e9bf72'],music:['#47314d','#624564','#976b88','#f3c0dc'],
 gallery:['#3e425d','#5b587b','#827b9b','#f4ce8d'],theatre:['#533847','#704a5b','#af6b80','#ffd798']
};
const css=`
.b2a{--size:3rem;color:#f4f0df;box-sizing:border-box;display:flex;flex-direction:column;gap:9px;max-width:100%}
.b2a *{box-sizing:border-box}
.b2a .b2a-plaque{border:1px solid var(--glow);border-radius:13px;background:linear-gradient(135deg,var(--deep),var(--floor));padding:9px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:0 5px 18px #0004}
.b2a .b2a-title{font-size:1rem;font-weight:800;color:#fff8e8}
.b2a .b2a-score{border-radius:999px;background:#17212bc9;padding:5px 11px;white-space:nowrap;font-size:.95rem;color:#f5dd9a;font-variant-numeric:tabular-nums}
.b2a .b2a-room{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:start}
.b2a .b2a-board{width:min(100%,560px);min-width:0;margin:auto;display:grid;gap:2px;padding:5px;background:linear-gradient(145deg,#a68a58,#5a4938 35%,#392e27 65%,#9d8350);border-radius:10px;box-shadow:inset 0 0 0 1px #d8b573,0 7px 19px #0006;position:relative;overflow:hidden}
.b2a .b2a-board.traffic{padding:0;gap:0;border:5px solid #7b6b53;background:var(--deep);contain:layout paint}
.b2a .b2a-cell{position:relative;min-width:0;aspect-ratio:1;display:grid;place-items:center;border:0;border-radius:5px;padding:1px;margin:0;overflow:hidden;color:#fff9e5;background:linear-gradient(135deg,var(--floor),var(--deep));box-shadow:inset 0 0 0 1px #fbf7ca12}
.b2a button{font-family:inherit;touch-action:manipulation;cursor:pointer}
.b2a .b2a-cell.wall{background:repeating-linear-gradient(0deg,#211d27 0 43%,#6e6860 44% 48%,#2f2930 49% 95%,#948b73 96% 100%);box-shadow:inset 0 0 0 1px #0007,inset 0 0 5px #1a1624;cursor:default}
.b2a .b2a-cell.mud{background:repeating-linear-gradient(135deg,#5f4632 0 15%,#947457 16% 25%,#73523f 26% 40%)}
.b2a .b2a-cell.grate{background:repeating-linear-gradient(45deg,#35464c 0 11%,#93a8a8 12% 21%,#25353c 22% 33%)}
.b2a .b2a-cell .b2a-groundmark{position:absolute;bottom:0;right:1px;font-size:clamp(.58rem,2.3vw,.83rem);color:#fff9e5;background:#10171aaf;padding:0 3px;border-radius:3px}
.b2a .b2a-cell .b2a-goal{position:absolute;inset:8%;outline:2px dashed #ffdf82;border-radius:8px;background:#fff0b413;color:#f7deb4;font-weight:800;display:grid;place-items:center;font-size:clamp(.85rem,3vw,1.3rem);text-shadow:0 2px #2c231b}
.b2a .b2a-cell.met{box-shadow:inset 0 0 0 2px #9df1a9,inset 0 0 10px #7ed89c66}
.b2a .b2a-cell.met .b2a-goal{outline:2px solid #a6ffbc}
.b2a .b2a-cell.wrong .b2a-goal{outline:2px solid #ffad91}
.b2a .b2a-cell .b2a-icon{position:relative;width:95%;height:95%;z-index:1;filter:drop-shadow(0 2px 2px #101010aa)}
.b2a .b2a-cell .b2a-icon svg{width:100%;height:100%;display:block}
.b2a .b2a-cell.adjacent{box-shadow:inset 0 0 0 1.5px #a9f8f477,inset 0 0 8px #b0ffe022}
.b2a .b2a-cell.last-accepted{animation:b2a-glow .22s ease-out}
.b2a .b2a-cell.last-rejected{box-shadow:inset 0 0 0 3px #ffbf80,inset 0 0 8px #ff9b6270}
@keyframes b2a-glow{0%{filter:brightness(1.5)}100%{filter:brightness(1)}}
.b2a .traffic .b2a-cell{border-radius:0;border-right:1px solid #dbcba02b;border-bottom:1px solid #dbcba02b;box-shadow:none}
.b2a .traffic .b2a-cell.gate{background:linear-gradient(135deg,#1a6461,#43958e);box-shadow:inset 0 0 0 2px #bdfbea}
.b2a .b2a-gate{position:absolute;inset:5%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:clamp(.72rem,3vw,1rem);font-weight:900;background:#11383cd9;color:#caffec;border-radius:5px;line-height:1.08;text-align:center}
.b2a .b2a-vehicle{position:absolute;z-index:2;border-radius:8px;border:1px solid #f4e2bb77;display:flex;flex-direction:column;justify-content:center;align-items:center;line-height:1.05;background:linear-gradient(130deg,#756a5a,#524535 62%,#352f2a);box-shadow:inset 0 0 0 3px #1b20224d,0 3px 7px #000a;color:white;overflow:hidden;padding:3px;transition:left .12s ease,top .12s ease;font-weight:700;text-shadow:0 1px #1b2228}
.b2a .b2a-vehicle:before{content:'';position:absolute;inset:5px;border:1px dashed #ffebad72;border-radius:5px;pointer-events:none}
.b2a .b2a-vehicle.target{background:radial-gradient(ellipse at 28% 20%,#388f8d,#235e67 68%,#143746);border:2px solid #f5d3a0;color:#ffedb7;box-shadow:0 2px 7px #0008,inset 0 0 8px #baeedd42}
.b2a .b2a-vehicle.selected{z-index:3;outline:3px solid #bffff1;outline-offset:-2px;filter:brightness(1.13)}
.b2a .b2a-vehicle .b2a-car-icon{height:clamp(16px,3.2vw,30px);width:clamp(19px,3.8vw,38px);color:#f1d79e;line-height:1}.b2a .b2a-vehicle .b2a-car-icon svg{width:100%;height:100%;display:block}
.b2a .b2a-vehicle strong{position:relative;display:block;font-size:clamp(.73rem,3vw,.96rem);word-break:normal;text-align:center}
.b2a .b2a-vehicle .b2a-car-axis{font-size:clamp(.7rem,2.4vw,.85rem);color:#e2eee3;font-weight:800;letter-spacing:1px}
.b2a .b2a-vehicle.selected .b2a-car-axis{color:#c2ffdf}
.b2a .b2a-vehicle.axis-h{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:1fr 1fr;gap:0 2px;align-items:center}
.b2a .b2a-vehicle.axis-h .b2a-car-icon{grid-row:1/3;width:clamp(15px,2.6vw,28px);height:clamp(15px,2.6vw,28px)}
.b2a .b2a-vehicle.axis-h strong{grid-column:2;grid-row:1;align-self:end}
.b2a .b2a-vehicle.axis-h .b2a-car-axis{grid-column:2;grid-row:2;align-self:start;text-align:center}
.b2a .b2a-controls{display:grid;grid-template-columns:minmax(90px,1fr) max-content minmax(90px,1fr);align-items:center;gap:5px;max-width:560px;width:100%;margin:auto}
.b2a .b2a-dpad{display:grid;grid-template-columns:repeat(3,minmax(43px,1fr));gap:4px;width:max-content;margin:auto}
.b2a .b2a-control{min-width:43px;min-height:42px;padding:5px 8px;background:linear-gradient(145deg,#324e55,#1e3338);border:1px solid #c6c9a56b;border-radius:7px;color:#fff6dc;font-size:1.16rem;font-weight:800;box-shadow:0 2px 2px #0005}
.b2a .b2a-control:active{background:#426d70;transform:translateY(1px)}
.b2a .b2a-control:focus-visible,.b2a .b2a-vehicle:focus-visible,.b2a .b2a-cell:focus-visible{outline:3px solid #fff2b0;outline-offset:-2px}
.b2a .b2a-control.blocked-axis{opacity:.57}
.b2a .b2a-control[data-dir=up]{grid-column:2}
.b2a .b2a-control[data-dir=left]{grid-column:1;grid-row:2}
.b2a .b2a-control[data-dir=down]{grid-column:2;grid-row:2}
.b2a .b2a-control[data-dir=right]{grid-column:3;grid-row:2}
.b2a .b2a-control[data-action]{font-size:.83rem;min-width:0;min-height:36px}
.b2a .b2a-controlbox{display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center}
.b2a .b2a-summary,.b2a .b2a-feedback{padding:7px 10px;background:#1b2c34;border:1px solid #8ea4a43b;border-radius:9px;line-height:1.45;font-size:.89rem}
.b2a .b2a-feedback{min-height:39px;color:#e1efe9;margin:0}
.b2a .b2a-feedback.reject{border-color:#e7a270;color:#ffca97}
.b2a .b2a-feedback.success{border-color:#a4e3bb;color:#d8ffde}
.b2a .b2a-summary{display:flex;flex-wrap:wrap;justify-content:space-between;gap:5px;color:#e8e7d9}
.b2a .b2a-summary strong{color:#f6dea0}
.b2a .b2a-progress{display:flex;flex-wrap:wrap;gap:4px;list-style:none;padding:0;margin:0}
.b2a .b2a-progress li{background:#25383b;border:1px solid #7f929680;border-radius:6px;padding:3px 7px;font-size:.85rem}
.b2a .b2a-progress li.done{background:#204e46;border-color:#87dcb0;color:#c8f4ce}
.b2a .b2a-legend{display:flex;gap:6px;flex-wrap:wrap;font-size:.86rem}
.b2a .b2a-legend span{padding:4px 7px;border:1px solid #94a19c4f;border-radius:6px;background:#182b33;color:#f0e6ca}
.b2a .b2a-room .b2a-info{display:flex;flex-direction:column;gap:6px;min-width:0}.b2a .b2a-controls{order:-2}.b2a .b2a-feedback{order:-1}
.b2a .b2a-paused{outline:2px solid #e7c66d;opacity:.82}
@media(min-width:810px){.b2a .b2a-room{grid-template-columns:minmax(0,1.35fr) minmax(180px,1fr)}.b2a .b2a-controls{display:flex;flex-wrap:wrap;justify-content:center}.b2a .b2a-dpad{order:-1;flex-basis:100%;grid-template-columns:repeat(3,46px);justify-content:center;width:100%}.b2a .b2a-controlbox{flex-basis:45%}.b2a .b2a-board{align-self:start}}@media(orientation:landscape) and (max-height:550px) and (min-width:650px){.b2a .b2a-room{grid-template-columns:minmax(0,1fr) minmax(205px,.92fr)}.b2a .b2a-board{width:min(100%,78vh)}.b2a .b2a-controls{display:flex;flex-wrap:wrap;justify-content:center}.b2a .b2a-dpad{flex-basis:100%;order:-1;grid-template-columns:repeat(3,44px);justify-content:center;width:100%}.b2a .b2a-controlbox{flex-basis:45%}}
@media(max-width:480px){.b2a .b2a-controls{grid-template-columns:minmax(55px,1fr) max-content minmax(55px,1fr)}.b2a .b2a-summary,.b2a .b2a-feedback{padding:6px 7px}.b2a .b2a-board{padding:3px;gap:1px}.b2a .b2a-cell{border-radius:3px}}
@media(prefers-reduced-motion:reduce){.b2a *{animation:none!important;transition:none!important}}
`;
const human=()=>`<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="31" cy="50" rx="22" ry="6" fill="#0b2734" opacity=".65"/><path d="M13 49L18 30 30 22l12 8 5 19-12 4-5-15-5 15z" fill="#32636b" stroke="#d7f6e1" stroke-width="1.4"/><circle cx="30" cy="19" r="11" fill="#efce9c"/><path d="M17 17L21 8 29 5 39 8 43 16 39 23 35 12 24 12 20 23z" fill="#4a4141"/><path d="M18 9Q30-1 43 9L46 15H15z" fill="#a3ebe6" stroke="#17454c" stroke-width="1.5"/><path d="M23 21h3m8 0h3" stroke="#453233" stroke-width="2" stroke-linecap="round"/><path d="M24 29l6 8 7-8M28 37v9" fill="none" stroke="#d4c482" stroke-width="2.5"/></svg>`;
const boxSvg=(f,b)=>{
 const m=f.materials[b.kind];const title=m.mark;
 if(f.look==='law'&&b.kind==='b')return `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="51" rx="23" ry="7" fill="#171323" opacity=".5"/><path d="M7 40L10 20 22 9 44 12 53 24 51 45 37 53 15 50z" stroke="#ddd3ff" stroke-width="2" fill="#8b80ba"/><path d="M10 20L30 22 44 12 53 24 34 35 37 53 15 50 7 40z" fill="#c5b9e8" opacity=".35"/><path d="M30 22L34 35 20 43M34 35L51 45" stroke="#413959" fill="none" stroke-width="2"/><text x="30" y="40" text-anchor="middle" fill="#fff5f2" stroke="#4f3c70" stroke-width=".6" font-size="20" font-weight="900">◆</text></svg>`;
 if(f.look==='craft'&&b.kind==='a')return `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="50" rx="22" ry="6" fill="#1b333b" opacity=".5"/><path d="M20 7h20l-2 9C56 28 54 49 44 52H16C6 47 5 28 22 16z" fill="#56b4ad" stroke="#ecfff9" stroke-width="2"/><path d="M11 34Q30 42 49 34M12 38Q30 46 48 38" stroke="#cff3dd" stroke-width="2" fill="none"/><ellipse cx="30" cy="7" rx="11" ry="4" fill="#bdf3ea" stroke="#1c6465" stroke-width="2"/><circle cx="30" cy="27" r="7" fill="none" stroke="#fff3c8" stroke-width="3"/></svg>`;
 return `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="31" cy="53" rx="24" ry="5" fill="#070f12" opacity=".4"/><path d="M6 16 26 6l28 9v36L31 56 6 45z" fill="${m.colour}" stroke="#d8b689" stroke-width="1.5"/><path d="M6 16l25 10 23-11M31 26v30" fill="none" stroke="#493f2e" stroke-width="2.4"/><path d="M9 25l19 8m-19-2 19 8m-19-2 19 8m7-13 15-6m-15 13 15-6" stroke="#382f2b" stroke-width="1.2" opacity=".55"/><path d="M9 18l19 8v21L9 39zm25 8 17-8v25l-17 7z" fill="none" stroke="#f3e2af" stroke-width="2.5"/><circle cx="38" cy="34" r="10" fill="#23373d" stroke="#e4dfae" stroke-width="1.5"/><text x="38" y="39" text-anchor="middle" fill="#fdf2bf" font-size="13" font-weight="bold">${title}</text></svg>`;
};
const carIcon=(f,v)=>{
 const gold='#ffe5ad',pale='#d2f4e8',edge='#1d3037';
 let body='';
 if(v.type!=='target')body='<rect x="6" y="9" width="36" height="17" rx="3" fill="#bfaa81" stroke="'+gold+'"/><path d="M12 10v15m9-15v15m9-15v15m8-15v15" stroke="#635747" stroke-width="2"/><circle cx="12" cy="28" r="4" fill="#37464e"/><circle cx="36" cy="28" r="4" fill="#37464e"/>';
 else if(f.look==='machine')body='<path d="M4 26V12l8-2v7h7V6h8v6h5V9h10v17z" fill="'+gold+'" stroke="'+edge+'"/><path d="M19 26v-8q5-7 10 0v8M7 15h6m22 0h5" fill="#59797a" stroke="'+edge+'" stroke-width="2"/>';
 else if(f.look==='music')body='<path d="M10 4q-4 14 8 21h11Q43 15 37 4Q30 10 24 13Q17 7 10 4z" stroke="'+gold+'" fill="#6c8b81" stroke-width="3"/><path d="M17 9v14m7-10v13m6-14v11" stroke="'+gold+'" stroke-width="1.4"/><path d="M10 27h28" stroke="'+gold+'" stroke-width="3"/>';
 else if(f.look==='gallery'&&v.id==='T1')body='<rect x="5" y="3" width="37" height="25" rx="2" fill="'+gold+'" stroke="'+edge+'"/><rect x="9" y="7" width="29" height="17" fill="#537e87"/><circle cx="30" cy="11" r="3" fill="#fff7cd"/><path d="M10 23l12-12 7 8 4-4 5 8z" fill="'+pale+'"/>';
 else if(f.look==='gallery')body='<path d="M20 3q12 1 9 9l-3 4 7 6H15l5-7-4-6z" fill="'+pale+'" stroke="'+gold+'"/><rect x="11" y="22" width="25" height="6" rx="2" fill="'+gold+'"/>';
 else if(v.id==='T1')body='<path d="M33 5Q12 1 12 16Q12 29 32 27Q22 20 22 14Q22 8 33 5z" fill="'+gold+'"/><path d="M7 7l2 4 4-1-3 3 1 4-4-2-3 2 1-4-3-3 4 1z" fill="'+pale+'"/>';
 else body='<path d="M24 1l5 10 12 1-9 8 2 11-10-5-10 5 2-11-9-8 12-1z" fill="'+gold+'" stroke="'+edge+'" stroke-width="1.2"/>';
 return '<svg viewBox="0 0 48 32" aria-hidden="true">'+body+'</svg>';
};
function mountGame(gameId,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config});
 if(f.gameId!==gameId)throw Error('玩法與題材不符');
 const sb=gameId==='C02',el=document.createElement('section');
 el.className='b2a';el.tabIndex=0;
 const [deep,ground,bed,glow]=palette[f.look];
 for(const [k,v] of Object.entries({deep,floor:ground,bed,glow}))el.style.setProperty('--'+k,v);
 el.innerHTML=`<style>${css}</style><div class="b2a-plaque"><span class="b2a-title">${f.label}</span><span class="b2a-score" data-stat="progress"></span></div><div class="b2a-room">
 <div class="b2a-board ${sb?'':'traffic'}" aria-label="${sb?'搬箱地圖':'運架軌道地圖'}" style="grid-template-columns:repeat(${f.cols},minmax(0,1fr))"></div>
 <div class="b2a-info"><div class="b2a-summary"><span data-stat="selected"></span><span data-stat="moves"></span></div><ul class="b2a-progress" aria-label="目標進度"></ul><p class="b2a-feedback" role="status" aria-live="polite"></p><div class="b2a-legend"></div>
 <div class="b2a-controls"><div class="b2a-controlbox"><button class="b2a-control" data-action="reset">免費重試</button></div><div class="b2a-dpad" aria-label="方向操作">${Object.entries(route).map(([d,g])=>'<button class="b2a-control" data-dir="'+d+'" aria-label="向'+dirName[d]+'一格">'+g+'</button>').join('')}</div><div class="b2a-controlbox"><button class="b2a-control" data-action="pause">暫停</button><button class="b2a-control" data-action="resume" hidden>繼續</button></div></div></div></div>`;
 container.append(el);
 const board=el.querySelector('.b2a-board'),legend=el.querySelector('.b2a-legend'),progress=el.querySelector('.b2a-progress'),status=el.querySelector('.b2a-feedback');
 const cells=Array.from({length:f.rows*f.cols},(_,i)=>{
  const c=document.createElement(sb?'button':'div');if(sb)c.type='button';c.className='b2a-cell';c.dataset.index=String(i);
  board.append(c);return c;
 });
 const pieces=new Map();
 const addLegend=(str)=>{const p=document.createElement('span');p.textContent=str;legend.append(p);};
 if(sb){addLegend('小人＝你');addLegend('金色虛線＝收納格');addLegend('綠框＝已到位');for(const m of Object.values(f.materials))addLegend(m.mark+' '+m.name);for(const t of Object.values(f.floor))addLegend(t.mark+' '+t.name+'：'+t.desc);}
 else{addLegend('星標＝需要運出的架');addLegend('門上文字＝對應的架');addLegend('↔ 左右移動　↕ 上下移動');}
 let selected=null,announced=false;
 const mountState=()=>session.getState();
 function render(s){
  if(s.status==='idle')return;
  const done=s.status==='complete',disabled=done||s.paused;
  el.classList.toggle('b2a-paused',s.paused);progress.replaceChildren();
  el.querySelector('[data-stat=moves]').textContent='操作 '+s.moves+' 次';
  const stat=el.querySelector('[data-stat=progress]'),sel=el.querySelector('[data-stat=selected]');
  let detail=[];
  if(sb){
   const q=sokobanSummary(f,s);
   stat.textContent='已歸位 '+q.matched+'／'+f.goals.length;
   sel.textContent='走位或推箱：點鄰格 / 方向鍵';
   for(let i=0;i<cells.length;i++){
    const p=sq(Math.floor(i/f.cols),i%f.cols),b=cells[i],fl=floor(f,p),box=s.boxes.find(b=>same(b.pos,p)),person=same(s.player,p),g=q.found.find(x=>same(x.goal.pos,p));
    const adjacent=Object.values(D).some(d=>same(add(s.player,d),p));
    const fm=f.floor[fl];const gmark=g?.goal.kind==='any'?'✧':f.materials[g?.goal.kind]?.mark;
    b.className='b2a-cell'+(fl==='#'?' wall':fl==='m'?' mud':fl==='g'?' grate':'')+(g?.met?' met':g?.box?' wrong':'')+(adjacent?' adjacent':'')+(s.last?.position&&same(p,s.last.position)?s.last.accepted?' last-accepted':' last-rejected':'');
    b.innerHTML=(fm?'<span class="b2a-groundmark">'+fm.mark+'</span>':'')+(g?'<span class="b2a-goal">'+gmark+'</span>':'')+(person||box?'<span class="b2a-icon">'+(person?human():boxSvg(f,box))+'</span>':'');
    b.disabled=disabled;b.setAttribute('aria-label',at(p)+(fl==='#'?' 牆':' '+(fm?fm.name:'地板'))+(person?' 你的位置':'')+(box?' '+f.materials[box.kind].name:'')+(g?' 收納格 '+(g.goal.kind==='any'?'不限箱種':f.materials[g.goal.kind].name)+(g.met?' 已到位':g.box?' 箱子不相符':' 未完成'):'')+(adjacent?' 相鄰':''));
   }
   for(const [i,g] of q.found.entries()){
    const li=document.createElement('li');li.classList.toggle('done',g.met);li.textContent=(g.met?'✓ ':'◌ ')+'格 '+(i+1)+' '+(g.goal.kind==='any'?'收納位':f.materials[g.goal.kind].name)+(g.met?' 已到位':g.box?' 箱種不符':' 尚空');progress.append(li);
   }
   if(q.dead.length)detail.push(q.dead.map(b=>f.materials[b.kind].name+'位於'+at(b.pos)).join('、')+'的兩側是牆且不是相符收納格；箱不能拉出死角，可重試。');
  }else{
   const q=trafficSummary(f,s);stat.textContent='已出場 '+q.filter(x=>x.exited).length+'／'+q.length;
   const sv=s.vehicles.find(v=>v.id===selected);
   if(!sv)selected=null;
   sel.textContent=sv?'選取：'+sv.name+'（'+(sv.axis==='h'?'左右':'上下')+'）':'點一個運架，再按方向鍵';
   for(let i=0;i<cells.length;i++){
    const p=sq(Math.floor(i/f.cols),i%f.cols),b=cells[i],wall=f.walls.some(w=>same(w,p));
    const gateTarget=f.vehicles.find(v=>v.exit&&same(p,v.exit.side==='right'?sq(v.exit.line,f.cols-1):v.exit.side==='left'?sq(v.exit.line,0):v.exit.side==='up'?sq(0,v.exit.line):sq(f.rows-1,v.exit.line)));
    b.className='b2a-cell'+(wall?' wall':gateTarget?' gate':'')+(s.last?.position&&same(s.last.position,p)&&!s.last.accepted?' last-rejected':'');
    b.innerHTML=gateTarget?'<span class="b2a-gate"><b>'+route[gateTarget.exit.side]+'</b><span>'+gateTarget.name+'</span></span>':'';
   }
   for(const [id,b] of pieces)if(!s.vehicles.some(v=>v.id===id)){b.remove();pieces.delete(id);}
   for(const v of s.vehicles){
    let b=pieces.get(v.id);
    if(!b){
     b=document.createElement('button');b.type='button';b.dataset.vehicle=v.id;
     b.innerHTML='<span class="b2a-car-icon">'+carIcon(f,v)+'</span><strong>'+(v.type==='target'?'✦ ':'')+v.name+'</strong><span class="b2a-car-axis">'+(v.axis==='h'?'← →':'↑ ↓')+'</span>';
     pieces.set(v.id,b);board.append(b);
    }
    b.className='b2a-vehicle axis-'+v.axis+(v.type==='target'?' target':'')+(selected===v.id?' selected':'');
    b.disabled=disabled;
    b.setAttribute('aria-pressed',String(selected===v.id));
    b.setAttribute('aria-label',v.name+' '+(v.axis==='h'?'左右':'上下')+'移 '+v.length+'格長 '+at(v.pos)+(v.exit?' 指定'+dirName[v.exit.side]+'門':''));
    b.style.left='calc('+(v.pos[1]*100/f.cols)+'% + 3px)';
    b.style.top='calc('+(v.pos[0]*100/f.rows)+'% + 3px)';
    b.style.width='calc('+(100*(v.axis==='h'?v.length:1)/f.cols)+'% - 6px)';
    b.style.height='calc('+(100*(v.axis==='v'?v.length:1)/f.rows)+'% - 6px)';
   }
   for(const t of q){const li=document.createElement('li');li.classList.toggle('done',t.exited);li.textContent=(t.exited?'✓ ':'◌ ')+t.target.name+' '+route[t.target.exit.side]+' '+(t.exited?'已出場':t.remaining+' 格仍在盤內');progress.append(li);}
  }
  for(const b of el.querySelectorAll('[data-dir]')){
   const d=b.dataset.dir;const v=!sb?s.vehicles.find(v=>v.id===selected):null;
   b.classList.toggle('blocked-axis',!!v&&(v.axis==='h')!==(d==='left'||d==='right'));b.disabled=disabled;
  }
  const pause=el.querySelector('[data-action=pause]'),resume=el.querySelector('[data-action=resume]');
  pause.hidden=!!s.paused||done;resume.hidden=!s.paused;
  status.className='b2a-feedback'+(done?' success':s.last?.accepted===false?' reject':'');
  status.textContent=done?'成功！'+s.result.reason:s.paused?'已暫停；按繼續即可回到原來的盤面。':
   (s.last?.reason??(sb?'看金框收納位置，從箱子後面推向想要的方向。':'需要出場的架上有星標，點運架就能沿箭頭移動。'))+(detail.length?' '+detail.join('；'):'');
  if(done&&!announced){announced=true;onResult({success:true,gameId,versionId,academyId,moves:s.moves});playSound('success');}
 }
 const session=createSession({prototype:prototype(f),context:{gameplayId:gameId,versionId,academyId,fixtureId:f.key},onChange:render});
 function step(dir){
  const s=mountState();if(s.paused||s.status!=='active')return;
  if(session.dispatch(sb?{type:'move',dir}:{type:'slide',id:selected,dir})){
   const t=mountState();if(t.status!=='complete')playSound(t.last?.accepted?'interaction':'error');
  }
 }
 function reset(){onReset();selected=null;announced=false;session.reset();}
 session.listen(el,'click',e=>{
  const b=e.target.closest('button');if(!b||!el.contains(b))return;
  if(b.dataset.dir){step(b.dataset.dir);return;}
  if(b.dataset.action==='reset'){reset();return;}
  if(b.dataset.action==='pause'){session.pause();return;}
  if(b.dataset.action==='resume'){session.resume();return;}
  const s=mountState();if(s.paused||s.status!=='active')return;
  if(sb&&b.dataset.index!==undefined){
   const i=Number(b.dataset.index),p=sq(Math.floor(i/f.cols),i%f.cols);
   if(session.dispatch({type:'tap',pos:p})){const t=mountState();if(t.status!=='complete')playSound(t.last?.accepted?'interaction':'error');}
  }else if(!sb&&b.dataset.vehicle){selected=b.dataset.vehicle;render(s);status.textContent='已選 '+s.vehicles.find(v=>v.id===selected).name+'；按亮起方向可以移動。';playSound('click');}
 });
 session.listen(el,'keydown',e=>{
  const d={ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left'}[e.key];
  if(!d)return;e.preventDefault();if(!e.repeat)step(d);
 });
 session.start();session.bindFocus(document,window);
 return {getState:mountState,reset,dispose(){session.leave();el.remove();}};
}
const descriptors=[
 ['C02','推箱子',[['C02-1','基本推箱',['06','36']],['C02-2','材質通行',['27','30']]]],
 ['C12','交通脫困',[['C12-1','依序讓位',['20','32']],['C12-2','多出口有限行程',['33','35']]]]
];
export const games=descriptors.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guides(f)};})})),resolveConfig,mount:o=>mountGame(id,o)}));


export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const resolved=resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
  const templates=version.themes.map(t=>getFixture(versionId+':'+t.academyId));
  assertFixtureShape(f,templates);
 const inside=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=0&&p[0]<f.rows&&p[1]>=0&&p[1]<f.cols;
 if(versionId.startsWith('C02-')){
  if(f.layout.length!==f.rows||f.layout.some(r=>r.length!==f.cols)||!inside(f.player)||f.layout[f.player[0]][f.player[1]]==='#'||!f.boxes.length||f.boxes.length!==f.goals.length||new Set(f.boxes.map(b=>b.id)).size!==f.boxes.length||[...f.boxes,...f.goals].some(x=>!inside(x.pos)||f.layout[x.pos[0]][x.pos[1]]==='#')||new Set([f.player,...f.boxes.map(x=>x.pos)].map(x=>x.join(','))).size!==f.boxes.length+1)throw Error('推箱初態重疊或超界');
 }else{
  if(!Array.isArray(f.walls)||f.walls.some(p=>!inside(p))||new Set(f.vehicles.map(v=>v.id)).size!==f.vehicles.length||f.vehicles.some(v=>!['h','v'].includes(v.axis)||!Number.isInteger(v.length)||v.length<1||v.length>6||!vehicleCells(v).every(inside)))throw Error('車陣形狀不合法');
  const all=[...f.walls,...f.vehicles.flatMap(vehicleCells)];if(new Set(all.map(x=>x.join(','))).size!==all.length)throw Error('車陣占格重疊');
 }
  if(templates.some(t=>typeof t.mode==='string')&&!templates.some(t=>t.mode===f.mode))throw Error('資料模式與版本不符');
  if(f.rows!==undefined&&(!Number.isInteger(f.rows)||f.rows<1||f.rows>20)||f.cols!==undefined&&(!Number.isInteger(f.cols)||f.cols<1||f.cols>20))throw Error('盤面尺寸不合法');
  if(f.key!==undefined&&f.key!==key)throw Error('資料版本／學院不符');
  if(f.gameId!==undefined&&f.gameId!==versionId.split('-')[0])throw Error('玩法ID不符');
 }});
 if('key' in getFixture(versionId+':'+version.themes[0].academyId))resolved.key=key;
 if('gameId' in getFixture(versionId+':'+version.themes[0].academyId))resolved.gameId=versionId.split('-')[0];
 return resolved;
}

// Formal challenge guide uses the exact externally resolved fixture.
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guides(f));};
