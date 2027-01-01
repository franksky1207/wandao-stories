import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** 第4A批A線：C04一筆畫、C11滿格連線。真實邊ID、獨立通道ID及占位權威；
 * runtime不含M11遍歷見證、求解器及正解路線。
 */
import {createSession} from '../shared/session.mjs';
const clone=x=>structuredClone(x),range=n=>Array.from({length:n},(_,i)=>i);
const node=(id,x,y,label=id)=>({id,x,y,label});
const edge=(id,a,b,curve=null,label=id,at=null,bridge=false)=>({id,a,b,curve,label,at,bridge});
const graph={
 'C04-1:37':{label:'兩間店之間的長廊',look:'sport',nodes:[node('A',10,23),node('B',31,43),node('C',10,70),node('D',43,30),node('E',56,55),node('G',68,43),node('H',90,23),node('I',90,70)],edges:[edge('AB','A','B'),edge('BC','B','C'),edge('CA','C','A'),edge('BD','B','D'),edge('DE','D','E'),edge('EG','E','G'),edge('GH','G','H'),edge('HI','H','I'),edge('IG','I','G')],start:'B',end:'G',caption:'巡過商店兩圈及其間長廊。每條小路只准走一次。'},
 'C04-1:02':{label:'谷底光痕別走漏',look:'stars',nodes:[node('A',14,15),node('B',38,42),node('C',18,72),node('D',7,43),node('E',65,42),node('F',91,18),node('G',91,68)],edges:[edge('AB','A','B'),edge('BC','B','C'),edge('CD','C','D'),edge('DA','D','A'),edge('BE','B','E'),edge('EF','E','F'),edge('FG','F','G'),edge('GE','G','E')],start:'B',end:'E',caption:'沿著兩座古觀星台留下完整光痕，中間只有一座橋。'},
 'C04-2:15':{label:'六個窗角一條手',look:'memory',nodes:[node('A',10,43),node('B',36,14),node('C',36,72),node('D',64,14),node('E',64,72),node('F',90,43)],edges:[edge('AB','A','B'),edge('BC','B','C'),edge('CA','C','A'),edge('DE','D','E'),edge('EF','E','F'),edge('FD','F','D'),edge('CD','C','D',null,'CD',[42,56],true),edge('BE','B','E',null,'BE',[42,29]),edge('BD','B','D')],start:'C',end:'E',caption:'從窗框C出發至E，兩道斜線相交處沒有停靠點，不能在那裡轉向。'},
 'C04-2:37':{label:'兩趟不同門繞同一條街',look:'sport2',nodes:[node('A',24,33),node('B',72,33),node('C',75,73),node('D',18,73)],edges:[edge('AB1','A','B',[48,1],'AB①',[48,14]),edge('AB2','A','B',[46,59],'AB②',[46,46]),edge('BC','B','C'),edge('CD','C','D'),edge('DA','D','A'),edge('AC','A','C',null,'AC',[49,58],true)],start:'B',end:'C',caption:'AB有各自獨立的上弧和下弧，兩條都要走。沒有圓點的線交叉不相接。'},
};
const rc=(r,c,cols=5)=>(r-1)*cols+c-1;
const pair=(id,r1,c1,r2,c2,name)=>({id,a:rc(r1,c1),b:rc(r2,c2),name});
const flows={
 'C11-1:14':{rows:5,cols:5,label:'三道夢色繞滿空帆',look:'dream',bridges:[],pairs:[pair('A',1,1,2,3,'晨光'),pair('B',2,2,3,5,'幻羽'),pair('C',4,5,5,5,'星帆')],walls:[]},
 'C11-1:34':{rows:5,cols:5,label:'紅帶要接到紅帶',look:'literature',bridges:[],pairs:[pair('A',1,1,2,1,'紅帶'),pair('B',1,3,2,3,'藍帶'),pair('C',3,1,5,3,'綠帶'),pair('D',3,4,5,5,'黃帶')],walls:[]},
 'C11-2:31':{rows:5,cols:5,label:'先支後補橋的貨運路',look:'market',bridges:[rc(3,3)],pairs:[pair('A',3,2,3,5,'木箱'),pair('B',1,3,5,3,'布卷'),pair('C',2,2,5,1,'藥材'),pair('D',1,4,2,4,'石片'),pair('E',4,4,5,4,'茶葉')],walls:[]},
 'C11-2:03':{rows:5,cols:5,label:'沉刻谷的雙定相橋',look:'time',bridges:[rc(2,2),rc(4,4)],pairs:[pair('A',1,1,5,4,'曉光'),pair('B',1,2,5,2,'砂帶'),pair('C',5,3,5,5,'暮光'),pair('D',3,1,5,1,'晨滴'),pair('E',1,3,2,4,'鐘跡'),pair('F',1,5,3,5,'浮砂')],walls:[]},
};
export const listFixtures=()=>[...Object.keys(graph),...Object.keys(flows)];
export function getFixture(key){const f=graph[key]??flows[key];if(!f)throw Error('不存在的題材 '+key);return clone({...f,key,gameId:key.split('-')[0]});}
const rejected=(s,text,where=null)=>({...s,last:{accepted:false,text,where}});
const accepted=(s,text,where=null)=>({...s,last:{accepted:true,text,where}});
const complete=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
const other=(e,n)=>e.a===n?e.b:e.b===n?e.a:null;
export function edgeChoices(f,s){return f.edges.filter(e=>!s.used.includes(e.id)&&other(e,s.current)!==null);}
function reduceGraph(f,s,a){
 if(s.status!=='active'||a.type!=='edge')return s;
 const e=f.edges.find(x=>x.id===a.id);if(!e)return rejected(s,'沒有這條路可以走。');
 if(s.used.includes(e.id))return rejected(s,e.label+' 已走過，不能再次通行。',e.id);
 const target=other(e,s.current);
 if(target===null)return rejected(s,'你在 '+s.current+'，'+e.label+' 不接在這個站點上。只能走從目前站點出發的路。',e.id);
 const n=accepted({...s,current:target,used:[...s.used,e.id],trail:[...s.trail,target]},'沿 '+e.label+' 從 '+s.current+' 到 '+target+'。',e.id);
 if(n.used.length===f.edges.length)return n.current===f.end?complete(n,true,'所有 '+f.edges.length+' 條具名路線都恰好走一次，並抵達終點 '+f.end+'。'):complete(n,false,'路線全部走完，但最後停在 '+n.current+'，不是指定終點 '+f.end+'。');
 if(!edgeChoices(f,n).length)return complete(n,false,'停在 '+target+'，沒有未走過的路可離開，還有 '+(f.edges.length-n.used.length)+' 條路沒走；這次無法再續畫。');
 return n;
}
const key=(i,layer='')=>layer?i+':'+layer:String(i);
export const physical=n=>Number(String(n).split(':')[0]);
export const layerOf=n=>String(n).includes(':')?String(n).split(':')[1]:null;
const validCell=(f,i)=>Number.isInteger(i)&&i>=0&&i<f.rows*f.cols&&!f.walls.includes(i);
const pos=(f,i)=>'第'+(Math.floor(i/f.cols)+1)+'列、第'+(i%f.cols+1)+'格';
const dir=(f,a,b)=>{
 const ar=Math.floor(a/f.cols),ac=a%f.cols,br=Math.floor(b/f.cols),bc=b%f.cols;
 const dr=br-ar,dc=bc-ac;
 if(Math.abs(dr)+Math.abs(dc)!==1)return null;
 return dc<0?'left':dc>0?'right':dr<0?'up':'down';
};
const axis=d=>d==='left'||d==='right'?'h':'v';
export function endpointAt(f,i){for(const p of f.pairs){if(p.a===i||p.b===i)return p;}return null;}
export function pathComplete(f,p,path){return path.length>1&&((physical(path[0])===p.a&&physical(path.at(-1))===p.b)||(physical(path[0])===p.b&&physical(path.at(-1))===p.a));}
export function flowStats(f,s){
 const occupied=new Map();
 for(const p of f.pairs)for(const n of s.paths[p.id])occupied.set(n,p.id);
 const connected=f.pairs.map(p=>({id:p.id,name:p.name,done:pathComplete(f,p,s.paths[p.id])}));
 return {occupied,connected,filled:occupied.size,total:f.rows*f.cols-f.walls.length+f.bridges.length,done:connected.filter(x=>x.done).length};
}
export function channelStep(f,from,i){
 const d=dir(f,physical(from),i);
 if(!d||!validCell(f,i))return null;
 const old=layerOf(from),a=axis(d);
 if(old&&old!==a)return null;
 return f.bridges.includes(i)?key(i,a):key(i);
}
export function initialState(f){
 if(f.gameId==='C04')return {status:'active',current:f.start,used:[],trail:[f.start],last:null,result:null};
 return {status:'active',selected:null,paths:Object.fromEntries(f.pairs.map(p=>[p.id,[]])),moves:0,last:null,result:null};
}
function reduceFlow(f,s,a){
 if(s.status!=='active')return s;
 const p=f.pairs.find(p=>p.id===s.selected),old=p?s.paths[p.id]:[];
 if(a.type==='undo'){
  if(!p||old.length<=1)return rejected(s,'目前這條線還沒有可退回的步驟。');
  return accepted({...s,paths:{...s.paths,[p.id]:old.slice(0,-1)},moves:s.moves+1},'已退回 '+p.name+' 最後一格。',physical(old.at(-2)));
 }
 if(a.type==='clear'){
  if(!p||!old.length)return rejected(s,'先選一對端點，才有可以清除的線。');
  return accepted({...s,paths:{...s.paths,[p.id]:[]},selected:null,moves:s.moves+1},'已清除 '+p.name+' 的路線，可由任一端點重新接。');
 }
 if(a.type!=='cell'||!Number.isInteger(a.index)||a.index<0||a.index>=f.rows*f.cols)return s;
 const i=a.index;
 if(!validCell(f,i))return rejected(s,pos(f,i)+'是無效格，不能接線。',i);
 const endpoint=endpointAt(f,i);
 // Click a different pair's terminal to switch only when no current open route is
 // extending adjacent into that terminal. Explicit pair selection is also available.
 if(a.select===true||!p||!old.length||pathComplete(f,p,old)){
  if(!endpoint)return rejected(s,'先點任一個有符號的端點，才能開始接線。',i);
  return accepted({...s,selected:endpoint.id,paths:{...s.paths,[endpoint.id]:[key(i)]},moves:s.moves+1},'由 '+endpoint.name+' 的端點開始（'+pos(f,i)+'），沿相鄰格接至同符號另一端。',i);
 }
 const tail=old.at(-1),tailPos=physical(tail);
 if(old.length>1&&physical(old.at(-2))===i){
  return accepted({...s,paths:{...s.paths,[p.id]:old.slice(0,-1)},moves:s.moves+1},'已沿原路退回一格。',i);
 }
 if(tailPos===i)return rejected(s,'這就是目前 '+p.name+' 的線尾。請點相鄰的格。',i);
 if(!dir(f,tailPos,i)){
  if(endpoint)return accepted({...s,selected:endpoint.id,paths:{...s.paths,[endpoint.id]:[key(i)]},moves:s.moves+1},'已由 '+endpoint.name+' 的端點重新開始，其他線保留。',i);
  return rejected(s,pos(f,i)+'不在目前線尾的上下左右；接線不能跳格。',i);
 }
 if(endpoint&&endpoint.id!==p.id)return rejected(s,pos(f,i)+'是 '+endpoint.name+' 的端點，不是目前 '+p.name+' 的另一端。要改接該線，請按該對同顏色／字母的「重畫」按鈕。',i);
 const n=channelStep(f,tail,i);
 if(n===null)return rejected(s,'這座橋只能沿進入的'+(layerOf(tail)==='h'?'水平（左右）':'垂直（上下）')+'通道直行，不能在橋內轉彎。',i);
 const ownAt=s.paths[p.id].indexOf(n);
 if(ownAt!==-1)return rejected(s,pos(f,i)+'這個通道已走過，不能讓同一條線重疊。可以退一步。',i);
 const owner=flowStats(f,s).occupied.get(n);
 if(owner)return rejected(s,pos(f,i)+(layerOf(n)==='h'?'的上層橫橋':layerOf(n)==='v'?'的下層直橋':'')+'已被 '+f.pairs.find(x=>x.id===owner).name+' 占用，兩條線不能共用同一格或同一橋層。',i);
 const path=[...old,n],next=accepted({...s,paths:{...s.paths,[p.id]:path},moves:s.moves+1},'已接上 '+pos(f,i)+(layerOf(n)==='h'?'的上層橫橋':layerOf(n)==='v'?'的下層直橋':'')+'。'+(pathComplete(f,p,path)?p.name+'的兩端已接通！':''),i);
 const stats=flowStats(f,next);
 if(stats.done===f.pairs.length&&stats.filled===stats.total)return complete(next,true,'全部 '+stats.done+' 對都接通，'+stats.total+' 個有效格／橋層都已使用。');
 return next;
}
export function reduceState(f,s,a){return f.gameId==='C04'?reduceGraph(f,s,a):reduceFlow(f,s,a);}
const prototype=f=>({kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduceState(f,s,a)});
export function playerGuide(f){
 if(f.gameId==='C04'){
  const parallel=f.edges.some((e,i)=>f.edges.some((b,j)=>i!==j&&((e.a===b.a&&e.b===b.b)||(e.a===b.b&&e.b===b.a))));
  return {goal:'從起點 '+f.start+' 出發，將所有 '+f.edges.length+' 條路各走一次，最後停在 '+f.end+'。'+f.caption,controls:'點目前站點旁還沒走過的線，或點同名的亮綠路線按鈕。走過的路會變成金色，帶亮框的站點就是你的位置。',success:'圖上每一條路各走一次，不漏、不重複，且停在指定終點。',failure:'點不相鄰或已走路線不會前進。若目前站點沒有未走路線但仍漏路，這次失敗，保留已走路線，可免費同盤重試。',rules:['站點是有名稱的圓點，在沒有站點的線交叉不能轉彎。',...(parallel?['同一對站點間兩條弧線各有自己的編號，必須各走一次。']:[]),'不限時間，不能跳線或把兩個同名外觀的不同實邊當成同一條。'],demo:['例如目前在A，已走過A到B，就不能用同一條路回A；若另有一條獨立的A—B路，可以再走那條。'],hint:'考慮走過某條路後，剩下的路有沒有被隔在另一邊。進入一區之前查看還能否離開，也要留意最後應停的位置。'};
 }
 const bridge=f.bridges.length>0;
 return {goal:'把每個同符號的兩端接起來，還要填滿整個盤面。'+(bridge?'橋格有上下兩條獨立路，一橫一直都要使用。':'一般格只能經過一條線，不可留下未填的有效格。'),controls:'先點任一端點，或按其顏色／字母的「重畫」按鈕開始，再依序點它旁邊的格。點前一格能退回一格，也可按退一步／清除目前線。',success:'全部 '+f.pairs.length+' 對接通；所有 '+(f.rows*f.cols-f.walls.length+f.bridges.length)+' 個有效格'+(bridge?'/橋層':'')+'都各被一條合法線使用。',failure:'撞到其他線、非相鄰格、錯端點或禁止轉彎的橋時，保留原線並說明位置與原因。尚未接齊或仍有空格可任意重畫，免費同盤重試。',rules:['只能往上下左右相鄰格延伸。一般格不能重疊，也不能占用另一對端點。',...(bridge?['從左右進橋必沿上層水平直出，從上下進橋必沿下層垂直直出。橋內不能轉彎，也不能換層；同層只能給一條線。']:[]),'按另一對同色／字母的「重畫」按鈕可切換目前線，不會重置其他線；重畫該對時清掉它原本路徑。沒有倒數或步數限制。'],demo:[bridge?'若橫線先經過橋格，垂直線仍能從下層通過；但橫線不能在橋格轉向下層。':'兩對端點都在鄰格時，不一定走最短就夠滿格；其他格也要留給合適的路徑。'],hint:'接端點時留意還有多少格沒有使用。不要只看哪條路最短；先想其他對的端點還有沒有通路，必要時退回或重畫。'+(bridge?'橋的兩個方向分開占位。':'')};
}
const palette={sport:['#253c44','#546b65','#ead095'],stars:['#26334c','#536787','#d0d9e8'],memory:['#44374d','#786380','#ead3aa'],sport2:['#354452','#72827b','#f3d0a8'],dream:['#344058','#627c87','#e7d6bd'],literature:['#4b414e','#786b68','#f0d3a3'],market:['#374749','#747b66','#e9d0a0'],time:['#274956','#537d8a','#cfe6cb']};
const colors={A:{c:'#fb9182',shape:'◆'},B:{c:'#78b9ff',shape:'●'},C:{c:'#90d4aa',shape:'▲'},D:{c:'#f4d074',shape:'■'},E:{c:'#dca9ff',shape:'✦'},F:{c:'#ffac7b',shape:'✿'}};
const css=`
.b4a{display:flex;flex-direction:column;gap:8px;min-width:0;color:#f6eedb;box-sizing:border-box;font-size:.92rem}
.b4a *{box-sizing:border-box}
.b4a .b4a-head{border:1px solid var(--gold);background:linear-gradient(125deg,var(--deep),var(--floor));padding:8px 12px;border-radius:12px;display:flex;flex-wrap:wrap;gap:7px;justify-content:space-between;align-items:center;font-weight:800;box-shadow:0 4px 13px #0005}
.b4a .b4a-count{background:#142a30cf;border:1px solid #d5c8b270;border-radius:999px;padding:5px 9px;color:#fff0bc;font-size:.86rem;white-space:nowrap}
.b4a .b4a-body{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;align-items:start}
.b4a .b4a-play,.b4a .b4a-panel{display:flex;flex-direction:column;min-width:0;gap:6px}
.b4a button{font:inherit;font-weight:750;cursor:pointer;touch-action:manipulation}
.b4a button:focus-visible,.b4a [role=button]:focus-visible{outline:3px solid #fcdf9f;outline-offset:-2px}
.b4a [hidden]{display:none!important}
.b4a .b4a-control{min-height:42px;padding:6px 10px;background:linear-gradient(145deg,#3c5b5f,#263b3d);color:#fdf0d5;border:1px solid #cbd3ae66;border-radius:7px;box-shadow:0 2px 3px #0007;font-size:.89rem}
.b4a .b4a-control.primary{background:linear-gradient(145deg,#8a6d45,#5a4932);border-color:#edca8f}
.b4a .b4a-action-row,.b4a .b4a-legend{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center}
.b4a .b4a-legend{justify-content:flex-start}
.b4a .b4a-legend span{background:#24393f;border:1px solid #899f965c;border-radius:5px;padding:4px 6px;color:#f3e5c4;font-size:.82rem}
.b4a .b4a-status,.b4a .b4a-current{background:#1d353d;border:1px solid #9bb3a360;border-radius:8px;padding:8px 9px;line-height:1.4;min-height:36px;margin:0;color:#e3f1df}
.b4a .b4a-status.reject{color:#ffbf9c;border-color:#ed9a72}
.b4a .b4a-status.success{color:#ccffda;border-color:#87e4a9}
.b4a .b4a-diagram{width:100%;max-width:550px;margin:auto;display:block;overflow:visible;background:radial-gradient(ellipse at top,var(--floor),var(--deep));border:1px solid #cbb18b;border-radius:10px;box-shadow:0 5px 14px #0006}
.b4a .b4a-diagram .etrail{fill:none;stroke:#23353c;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.b4a .b4a-diagram .eline{fill:none;stroke:#d0d9bd;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}
.b4a .b4a-diagram .eline.used{stroke:#f5cf76;stroke-width:2.6;filter:drop-shadow(0 0 1px #ffd483)}
.b4a .b4a-diagram .eline.available{stroke:#bbeed7;stroke-width:2.3}
.b4a .b4a-diagram .eline.refuse{stroke:#ffac86;stroke-width:2.6}
.b4a .b4a-diagram .ehit{fill:none;stroke:transparent;stroke-width:7;pointer-events:stroke;cursor:pointer}
.b4a .b4a-diagram .elabel{font-weight:900;font-size:3px;fill:#fff1ce;paint-order:stroke;stroke:#24383f;stroke-width:1.4;stroke-linejoin:round;text-anchor:middle;pointer-events:none}
.b4a .b4a-diagram .elabel.available{fill:#d1ffe7}
.b4a .b4a-diagram .elabel.used{fill:#ffdc8f}
.b4a .b4a-diagram .vertex{fill:#426472;stroke:#ece0ac;stroke-width:1.05}
.b4a .b4a-diagram .vertex.current{fill:#6d9c89;stroke:#c9ffe1;stroke-width:2}
.b4a .b4a-diagram .vertex.end{fill:#8d6549;stroke:#ffe6a4;stroke-width:1.5}
.b4a .b4a-diagram .vertex.start{fill:#486f58;stroke:#c6ecc3}
.b4a .b4a-diagram .vertex-name{font-size:4.1px;font-weight:900;fill:#fff7ce;paint-order:stroke;stroke:#2a3c42;stroke-width:.8;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.b4a .b4a-diagram .terminal-label{font-size:2.8px;font-weight:900;fill:#ffdf9d;paint-order:stroke;stroke:#21353d;stroke-width:1.1;text-anchor:middle;pointer-events:none}
.b4a .b4a-edgebuttons{display:flex;flex-wrap:wrap;justify-content:flex-start;gap:5px}
.b4a .b4a-edgebuttons .b4a-control{min-width:58px}
.b4a .b4a-edgebuttons .available{background:#306754;outline:2px solid #a3ecc4;outline-offset:-2px;color:#e4ffe0}
.b4a .b4a-edgebuttons .used{background:#503f2a;color:#f2c885;opacity:.86}
.b4a .b4a-grid{max-width:515px;width:100%;display:grid;gap:2px;padding:5px;border:1px solid #bfa17e;background:linear-gradient(145deg,#ad966b,#4c4936 34%,#3d4340 74%,#a58c57);box-shadow:0 5px 15px #0006;border-radius:10px;margin:auto;min-width:0}
.b4a .b4a-cell{min-width:0;min-height:0;padding:0;aspect-ratio:1;display:grid;place-items:center;background:linear-gradient(145deg,var(--floor),var(--deep));border:1px solid #d3c7a35c;border-radius:4px;position:relative;overflow:hidden;color:#faedc5;box-shadow:inset 0 0 0 1px #172a3a83}
.b4a .b4a-cell svg{display:block;width:100%;height:100%;pointer-events:none}
.b4a .b4a-cell.endpoint{border-color:var(--route);box-shadow:inset 0 0 0 2px var(--route)}
.b4a .b4a-cell.bridge{background:linear-gradient(135deg,#566964,#35494c);border-color:#dbb979}
.b4a .b4a-cell.bridge.both{box-shadow:inset 0 0 0 2px #c6f1bd}
.b4a .b4a-cell.tail{outline:2px solid #fff0ae;outline-offset:-2px}
.b4a .b4a-cell.refuse{outline:3px solid #ffb281;outline-offset:-3px}
.b4a .b4a-cell .bridge-text{font-size:7px;fill:#f1dfb5;paint-order:stroke;stroke:#253a3d;stroke-width:2;pointer-events:none}
.b4a .b4a-pairbar{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
.b4a .b4a-pair{min-height:38px;padding:4px 7px;display:flex;align-items:center;gap:4px;background:#233a42;border:1px solid var(--pc);border-radius:7px;color:#f7e8c9;font-size:.85rem}
.b4a .b4a-pair.current{background:#365a52;outline:2px solid #f8e2a8;outline-offset:-2px}
.b4a .b4a-pair.done{background:#214c40;color:#e1fbd9}
.b4a .b4a-pair .icon{color:var(--pc);font-size:1.02rem}
.b4a .b4a-lines{display:flex;flex-wrap:wrap;gap:4px;font-size:.82rem}
.b4a .b4a-lines span{background:#273a3f;border:1px solid #a9ae9258;padding:4px 7px;border-radius:5px;color:#ecdab4}
.b4a .b4a-lines .ok{background:#244f44;border-color:#b2e9b6;color:#defbd8}
.b4a .b4a-paused{opacity:.82;filter:saturate(.5)}
@media(min-width:850px){.b4a .b4a-body{grid-template-columns:minmax(0,1.35fr) minmax(180px,.85fr)}}
@media(orientation:landscape) and (max-height:550px) and (min-width:650px){.b4a .b4a-body{grid-template-columns:minmax(0,1fr) minmax(180px,.85fr)}.b4a .b4a-diagram{max-width:min(100%,88vh)}.b4a .b4a-grid{max-width:min(100%,80vh)}}
@media(max-width:650px) and (orientation:portrait){.b4a .b4a-body{display:flex;flex-direction:column}.b4a .b4a-play,.b4a .b4a-panel{display:contents}.b4a .b4a-pairbar{order:0}.b4a .b4a-board-slot{order:1}.b4a .b4a-status{order:2}.b4a .b4a-undo-row,.b4a .b4a-edgebuttons{order:3}.b4a .b4a-current{order:4}.b4a .b4a-lines{order:5}.b4a .b4a-legend{order:6}.b4a .b4a-panel>.b4a-action-row{order:7}}@media(max-width:480px){.b4a .b4a-grid{padding:3px;gap:1px}.b4a .b4a-pair{min-height:41px}.b4a .b4a-control{min-height:42px}}
`;
const mk=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
const legend=(el,items)=>{el.replaceChildren(...items.map(t=>mk('span','',t)));};
const midpoint=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2];
function drawGraph(f,s){
 const ns=Object.fromEntries(f.nodes.map(n=>[n.id,n]));
 const avail=new Set(edgeChoices(f,s).map(e=>e.id)),last=s.last;
 let out='<defs><pattern id="b4a-stargrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 4v4M4 6h4" stroke="#f2e4bb" stroke-width=".25" opacity=".18"/></pattern></defs><rect width="100" height="86" rx="3" fill="url(#b4a-stargrid)"/>';
 const path=e=>{const a=ns[e.a],b=ns[e.b];return e.curve?'M'+a.x+' '+a.y+' Q'+e.curve.join(' ')+' '+b.x+' '+b.y:'M'+a.x+' '+a.y+' L'+b.x+' '+b.y;};
 const style=e=>s.used.includes(e.id)?'used':last?.where===e.id&&!last.accepted?'refuse':avail.has(e.id)?'available':'';
 // Draw crossings with a wider contrasting stroke underneath each route;
 // later bridge stroke lies above another straight edge without creating a node.
 const ordered=[...f.edges.filter(e=>!e.bridge),...f.edges.filter(e=>e.bridge)];
 for(const e of ordered)out+='<path class="etrail" d="'+path(e)+'"/><path class="eline '+style(e)+'" d="'+path(e)+'"/>';
 for(const e of ordered){const [x,y]=e.at??midpoint(ns[e.a],ns[e.b]);out+='<path class="ehit" d="'+path(e)+'" data-edge="'+e.id+'" role="button" tabindex="0" aria-label="路線 '+e.label+'：'+e.a+' 到 '+e.b+(s.used.includes(e.id)?' 已走':avail.has(e.id)?' 可走':'')+'"/><text class="elabel '+style(e)+'" x="'+x+'" y="'+(y-1.3)+'">'+e.label+'</text>';}
 for(const n of f.nodes){out+='<circle class="vertex '+(n.id===f.start?' start':'')+(n.id===f.end?' end':'')+(n.id===s.current?' current':'')+'" cx="'+n.x+'" cy="'+n.y+'" r="4.8"/><text class="vertex-name" x="'+n.x+'" y="'+n.y+'">'+n.label+'</text>';
  if(n.id===f.start||n.id===f.end)out+='<text class="terminal-label" x="'+n.x+'" y="'+(n.y-7)+'">'+(n.id===f.start?'起點':'終點')+(n.id===s.current?' ·你':'')+'</text>';
 }
 if(![f.start,f.end].includes(s.current)){const n=ns[s.current];out+='<text class="terminal-label" x="'+n.x+'" y="'+(n.y-7)+'">你在這</text>';}
 return out;
}
const endPoints={up:[24,0],down:[24,48],left:[0,24],right:[48,24]};
function drawSegment(f,n,path,color,under=false){
 const k=path.indexOf(n);if(k===-1)return '';
 const physicalI=physical(n),adj=[path[k-1],path[k+1]].filter(x=>x!==undefined).map(x=>dir(f,physicalI,physical(x))).filter(Boolean);
 let d='';for(const direction of adj){const [x,y]=endPoints[direction];d+='M24 24 L'+x+' '+y+' ';}
 if(!d)return '<circle cx="24" cy="24" r="4" fill="'+color+'"/>';
 return (under?'':'<path d="'+d+'" fill="none" stroke="#243138" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')+'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+(under?6:7)+'" stroke-linecap="round" stroke-linejoin="round"'+(under?' stroke-dasharray="4 2"':'')+'/>';
}
function drawFlowCell(f,s,index,stats){
 const endpoint=endpointAt(f,index),bridge=f.bridges.includes(index),normal=key(index),selected=s.paths[s.selected]?.at(-1);
 let out='<svg viewBox="0 0 48 48" aria-hidden="true">';
 if(bridge){
  const h=key(index,'h'),v=key(index,'v'),hp=stats.occupied.get(h),vp=stats.occupied.get(v);
  out+='<path d="M24 0V48" fill="none" stroke="#1d3038" stroke-width="13"/><path d="M24 0V48" fill="none" stroke="#abc2ad" stroke-width="3" stroke-dasharray="4 4"/>';
  if(vp)out+=drawSegment(f,v,s.paths[vp],colors[vp].c,true);
  out+='<path d="M0 24H48" fill="none" stroke="#24353c" stroke-width="16"/><path d="M0 24H48" fill="none" stroke="#d0bb8f" stroke-width="9"/><path d="M0 24H48" fill="none" stroke="#56655e" stroke-width="4"/>';
  if(hp)out+=drawSegment(f,h,s.paths[hp],colors[hp].c,false);
  out+='<text x="4" y="11" class="bridge-text">上</text><text x="36" y="43" class="bridge-text">下</text>';
  if(selected===h||selected===v){const d=selected===h?'M1 13H47V35H1Z':'M13 1H35V47H13Z';out+='<path data-current-bridge-layer="'+(selected===h?'上':'下')+'" d="'+d+'" fill="none" stroke="#fff4b5" stroke-width="2.5" stroke-dasharray="'+(selected===h?'':'3 2')+'"/>';}
 }else{
  const owner=stats.occupied.get(normal);
  if(owner)out+=drawSegment(f,normal,s.paths[owner],colors[owner].c,false);
  if(endpoint){
   const {c,shape}=colors[endpoint.id];
   out+='<circle cx="24" cy="24" r="14" fill="#20363e" stroke="'+c+'" stroke-width="2.5"/><circle cx="24" cy="24" r="10.5" fill="'+c+'" opacity=".22"/><text x="24" y="28" text-anchor="middle" fill="'+c+'" font-size="12" font-weight="900">'+shape+endpoint.id+'</text>';
  }else if(owner)out+='<circle cx="24" cy="24" r="3.2" fill="'+colors[owner].c+'"/>';
  if(selected===normal)out+='<circle cx="24" cy="24" r="17" fill="none" stroke="#fff3b0" stroke-width="2"/>';
 }
 return out+'</svg>';
}
function mountGame(gameId,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config});if(f.gameId!==gameId)throw Error('玩法與題材不符');
 const isGraph=gameId==='C04',el=mk('section','b4a');el.tabIndex=0;
 const [deep,ground,gold]=palette[f.look];el.style.setProperty('--deep',deep);el.style.setProperty('--floor',ground);el.style.setProperty('--gold',gold);
 el.innerHTML=`<style>${css}</style><header class="b4a-head"><span>${f.label}</span><span class="b4a-count" data-stat="progress"></span></header><div class="b4a-body"><div class="b4a-play"><div class="b4a-pairbar"></div><div class="b4a-board-slot"></div><div class="b4a-action-row b4a-undo-row"><button type="button" data-action="undo" class="b4a-control">退一步</button><button type="button" data-action="clear" class="b4a-control">清除目前線</button></div></div><div class="b4a-panel"><p class="b4a-current" data-stat="current"></p><p class="b4a-status" role="status" aria-live="polite"></p><div class="b4a-edgebuttons" aria-label="可走路線及所有具名邊"></div><div class="b4a-lines"></div><div class="b4a-legend"></div><div class="b4a-action-row"><button type="button" class="b4a-control primary" data-action="reset">免費重試</button><button type="button" class="b4a-control" data-action="pause">暫停</button><button type="button" class="b4a-control" data-action="resume" hidden>繼續</button></div></div></div>`;
 container.append(el);const slot=el.querySelector('.b4a-board-slot'),pairbar=el.querySelector('.b4a-pairbar'),status=el.querySelector('.b4a-status'),current=el.querySelector('[data-stat=current]'),progress=el.querySelector('[data-stat=progress]'),lines=el.querySelector('.b4a-lines'),edgebar=el.querySelector('.b4a-edgebuttons');
 const edgeBtns=new Map(),pairBtns=new Map(),cells=[];
 let board,announced=false;
 if(isGraph){
  pairbar.hidden=true;el.querySelector('.b4a-undo-row').hidden=true;
  board=document.createElementNS('http://www.w3.org/2000/svg','svg');board.setAttribute('class','b4a-diagram');board.setAttribute('viewBox','0 0 100 86');board.setAttribute('aria-label','具名路線及站點圖');slot.append(board);
  for(const e of f.edges){const b=mk('button','b4a-control',e.label);b.type='button';b.dataset.edge=e.id;edgebar.append(b);edgeBtns.set(e.id,b);}
  legend(el.querySelector('.b4a-legend'),['亮綠路／鈕：目前可走','金色路：已走過','亮框站點：你的位置','沒有圓點的交叉不是站點']);
 }else{
  edgebar.hidden=true;board=mk('div','b4a-grid');board.style.gridTemplateColumns='repeat('+f.cols+',minmax(0,1fr))';board.setAttribute('aria-label','滿格連線盤面');slot.append(board);
  for(const p of f.pairs){
   const c=colors[p.id],b=mk('button','b4a-pair');b.type='button';b.dataset.pair=p.id;b.style.setProperty('--pc',c.c);b.append(mk('span','icon',c.shape+p.id),mk('span','',p.name+' 重畫'));pairbar.append(b);pairBtns.set(p.id,b);
  }
  for(let i=0;i<f.rows*f.cols;i++){const b=mk('button','b4a-cell');b.type='button';b.dataset.index=String(i);const p=endpointAt(f,i);if(p)b.style.setProperty('--route',colors[p.id].c);board.append(b);cells.push(b);}
  legend(el.querySelector('.b4a-legend'),['同字母／形符：一對端點','亮框：目前線尾','點前一格可退回',...(f.bridges.length?['上層：左右實線','下層：上下虛線','橋格兩層皆須占用，不能轉彎']:[])]);
 }
 function render(s){
  if(s.status==='idle')return;
  const done=s.status==='complete',blocked=done||s.paused;el.classList.toggle('b4a-paused',s.paused);
  el.querySelector('[data-action=pause]').hidden=done||s.paused;el.querySelector('[data-action=resume]').hidden=!s.paused;
  let intro;
  if(isGraph){
   progress.textContent='已走 '+s.used.length+'/'+f.edges.length+' 條';
   current.textContent='目前站點 '+s.current+'　起點 '+f.start+' → 終點 '+f.end;
   board.innerHTML=drawGraph(f,s);
   const avail=new Set(edgeChoices(f,s).map(e=>e.id));
   for(const [id,b]of edgeBtns){
    const used=s.used.includes(id),e=f.edges.find(x=>x.id===id);
    b.className='b4a-control'+(used?' used':avail.has(id)?' available':'');
    b.textContent=e.label+(used?' ✓':'');b.disabled=blocked;b.setAttribute('aria-label',e.label+' '+e.a+' 到 '+e.b+(used?' 已走過':avail.has(id)?' 目前可走':' 不接目前站'));
   }
   intro='從 '+f.start+' 出發，點目前站點旁的亮綠線或同名按鈕；金色線不要重走。';
  }else{
   const st=flowStats(f,s),selected=f.pairs.find(p=>p.id===s.selected),on=selected?s.paths[selected.id]:[];
   progress.textContent='接妥 '+st.done+'/'+f.pairs.length+' 對｜已用格 '+st.filled+'/'+st.total;
   current.textContent=selected?'目前接 '+selected.name+'（'+selected.id+'）'+(on.length?'，線尾：'+pos(f,physical(on.at(-1))):''):'先點任一個符號端點，或按對應顏色／字母的「重畫」按鈕開始。';
   lines.replaceChildren();
   for(const p of f.pairs){const con=pathComplete(f,p,s.paths[p.id]),b=pairBtns.get(p.id);
    b.classList.toggle('done',con);b.classList.toggle('current',s.selected===p.id);b.disabled=blocked;b.setAttribute('aria-pressed',String(s.selected===p.id));b.setAttribute('aria-label','從端點重畫 '+p.id+' '+p.name+' '+pos(f,p.a));
    const item=mk('span',con?'ok':'',(con?'✓ ':'◌ ')+p.name+' '+(con?'接通':s.paths[p.id].length?'未接妥':'尚未開始'));lines.append(item);
   }
   for(const i of f.bridges){const row=mk('div','');row.dataset.bridgeSection=String(i);row.style.cssText='display:grid;gap:3px;padding:5px;border:1px solid #adbea8;border-radius:6px;flex:1 1 140px;min-width:0';row.append(mk('strong','','橋 '+pos(f,i)+' ・上下不相通'));
   for(const [layer,title,dir] of [['h','上層','← →'],['v','下層','↑ ↓']]){const occupant=st.occupied.get(key(i,layer)),tail=on.at(-1)===key(i,layer),part=mk('span','',''+dir+' '+title+'：'+(occupant?'已用 '+occupant:'空')+(tail?'・目前線尾':''));part.dataset.layer=layer;part.dataset.occupant=occupant??'';part.style.cssText='display:block;padding:3px;border:2px '+(layer==='h'?'solid':'dashed')+' '+(tail?'#fff4b5':occupant?colors[occupant].c:'#a9b4b7')+';border-radius:4px';row.append(part);}lines.append(row);}
   for(let i=0;i<cells.length;i++){
    const b=cells[i],endpoint=endpointAt(f,i),bridge=f.bridges.includes(i),o=st.occupied.get(key(i)),h=st.occupied.get(key(i,'h')),v=st.occupied.get(key(i,'v')),tail=on.length&&physical(on.at(-1))===i;
    b.className='b4a-cell'+(endpoint?' endpoint':'')+(bridge?' bridge':'')+(bridge&&h&&v?' both':'')+(tail?' tail':'')+(s.last?.where===i&&!s.last.accepted?' refuse':'');b.disabled=blocked;
    b.innerHTML=drawFlowCell(f,s,i,st);
    b.setAttribute('aria-label',pos(f,i)+(endpoint?' '+endpoint.id+' '+endpoint.name+' 端點':bridge?' 雙層橋 上層'+(h?'已用 '+h:'空')+' 下層'+(v?'已用 '+v:'空'):o?' '+o+' 路線':' 未占格')+(tail?' 目前線尾':''));
   }
   el.querySelector('[data-action=undo]').disabled=blocked||!selected||on.length<=1;
   el.querySelector('[data-action=clear]').disabled=blocked||!selected||!on.length;
   intro='先點端點。接妥各對之外，仍要使用全部有效格和橋層。';
  }
  status.className='b4a-status'+(done?(s.result.success?' success':' reject'):s.last?.accepted===false?' reject':'');
  status.textContent=done?(s.result.success?'成功！':'失敗：')+s.result.reason:s.paused?'已暫停並保留畫過的路線。':s.last?.text??intro;
  if(done&&!announced){announced=true;onResult({success:s.result.success,gameId,versionId,academyId,moves:isGraph?s.used.length:s.moves});playSound(s.result.success?'success':'failure');}
 }
 const session=createSession({prototype:prototype(f),context:{gameplayId:gameId,versionId,academyId,fixtureId:f.key},onChange:render});
 function dispatch(a){if(session.dispatch(a)){const s=session.getState();if(s.status!=='complete')playSound(s.last?.accepted?'interaction':'error');}}
 function reset(){onReset();announced=false;session.reset();}
 session.listen(el,'click',e=>{
  const hit=e.target.closest('[data-edge],[data-index],[data-pair],[data-action]');if(!hit||!el.contains(hit))return;
  if(hit.dataset.action){const a=hit.dataset.action;if(a==='reset')reset();else if(a==='pause')session.pause();else if(a==='resume')session.resume();else dispatch({type:a});return;}
  if(hit.dataset.edge)dispatch({type:'edge',id:hit.dataset.edge});
  else if(hit.dataset.pair){const p=f.pairs.find(x=>x.id===hit.dataset.pair);dispatch({type:'cell',index:p.a,select:true});}
  else if(hit.dataset.index!==undefined)dispatch({type:'cell',index:Number(hit.dataset.index)});
 });
 if(isGraph)session.listen(el,'keydown',e=>{const hit=e.target.closest('svg [data-edge]');if(hit&&(e.key==='Enter'||e.key===' ')){e.preventDefault();dispatch({type:'edge',id:hit.dataset.edge});}});
 session.start();session.bindFocus(document,window);
 return {getState:session.getState,reset,dispose(){session.leave();el.remove();}};
}
const defs=[['C04','一筆畫',[['C04-1','環與橋',['37','02']],['C04-2','重邊與指定端',['15','37']]]],['C11','滿格連線',[['C11-1','普通覆格',['14','34']],['C11-2','雙層橋',['31','03']]]]];
export const games=defs.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:playerGuide(f)};})})),resolveConfig,mount:o=>mountGame(id,o)}));

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>getFixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
  assertFixtureShape(f,templates);
 if(versionId.startsWith('C04-')){const ids=new Set(f.nodes.map(n=>n.id));if(ids.size!==f.nodes.length||!ids.has(f.start)||!ids.has(f.end)||new Set(f.edges.map(e=>e.id)).size!==f.edges.length||f.edges.some(e=>!ids.has(e.a)||!ids.has(e.b)||e.a===e.b))throw Error('巡線節點不合法');}
 else{let valid=i=>Number.isInteger(i)&&i>=0&&i<f.rows*f.cols;if(!f.pairs.length||f.pairs.some(p=>!valid(p.a)||!valid(p.b)||p.a===p.b)||f.walls.some(i=>!valid(i))||f.bridges.some(i=>typeof i==='number'&&!valid(i)))throw Error('連線座標不合法');}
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
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(playerGuide(f));};
