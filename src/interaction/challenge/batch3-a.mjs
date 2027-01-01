import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** 第3批A線：C06翻牌配對、C10踩地雷、C13數織。
 * 玩家端只有正式規則、可見狀態與判定，M11獨立離線。
 */
import {createSession} from '../shared/session.mjs';
const clone=x=>structuredClone(x);
const range=n=>Array.from({length:n},(_,i)=>i);
const position=(f,i)=>'第'+(Math.floor(i/f.cols)+1)+'列、第'+(i%f.cols+1)+'格';
const validIndex=(f,i)=>Number.isInteger(i)&&i>=0&&i<f.rows*f.cols;
const pairs={
 'C06-1:34':{rows:3,cols:4,label:'旅客落下的手套',look:'literature',cards:['A','B','C','D','E','F','A','C','B','D','F','E'],limit:12,matching:'same',rule:'free',object:'手套'},
 'C06-1:18':{rows:2,cols:6,label:'同面有相反兩半',look:'myth',cards:['A+','B−','C+','D−','E+','F−','C−','F+','A−','E−','B+','D+'],limit:12,matching:'complement',rule:'free',object:'半符石牌'},
 'C06-2:18':{rows:2,cols:6,label:'兩家紀念品店借錯杯',look:'cups',cards:['A','B','C','F','A','D','D','E','F','B','C','E'],limit:8,matching:'same',rule:'cross',object:'紀念杯'},
 'C06-2:38':{rows:4,cols:3,label:'戲片接續挑戰',look:'film',cards:['A+','B−','C+','D−','E+','F−','C−','A−','F+','E−','D+','B+'],limit:7,matching:'complement',rule:'chain',object:'電影片段'},
};
const mines={
 'C10-1:34':{rows:4,cols:5,label:'爛尾館的木鵝零件',look:'literature',hazard:'鬆脫零件',adjacency:8,hazards:{14:1,6:1,2:1,3:1},opening:[8,10,13,16]},
 'C10-1:30':{rows:5,cols:5,label:'重力坑的諾言石',look:'law',hazard:'諾言石',adjacency:8,hazards:{3:1,15:1,2:1,4:1,7:1},opening:[0,1,6,11,23]},
 'C10-2:03':{rows:5,cols:5,label:'慢拍巷四鄰餘拍石板',look:'time',hazard:'餘拍陷阱',adjacency:4,hazards:{22:1,4:1,19:1,16:1,9:1},opening:[6,8,15,20,23]},
 'C10-2:30':{rows:4,cols:5,label:'萬匣崖輕重箱雷',look:'weights',hazard:'箱雷',adjacency:8,hazards:{2:1,11:1,6:2,17:2},opening:[5,14,16,19],weighted:true},
};
const N=(...counts)=>counts.map(n=>[1,n]),A=n=>[1,n],B=n=>[2,n];
// Literal public clues only. The completed images used to construct these boards
// live in the offline witness tool, not in the player runtime.
const puzzles={
 'C13-1:07':{rows:5,cols:5,label:'風紋窗的吹風面孔',look:'weather',rowClues:[N(2),N(3),N(3),N(2,1),N(2)],colClues:[N(1,1),N(2,2),N(3,1),N(1),N(2)],anchors:{},colours:[{name:'風紋',shape:'◆',colour:'#55b8d8'}]},
 'C13-1:35':{rows:6,cols:6,label:'老票的舞台高帽',look:'film',rowClues:[N(2),N(2),N(4),N(4),N(6),N(2)],colClues:[N(1),N(3),N(6),N(6),N(3),N(1)],anchors:{},colours:[{name:'票紋',shape:'◆',colour:'#e3aa5c'}]},
 'C13-2:10':{rows:5,cols:5,label:'磨爪磚的雙色刮痕譜',look:'beast',rowClues:[[A(1),A(1),A(1)],[A(1),A(1),A(1)],[A(1),B(3),A(1)],[B(3)],[B(1)]],colClues:[[A(3)],[B(2)],[A(2),B(3)],[B(2)],[A(3)]],anchors:{},colours:[{name:'深爪紋',shape:'◆',colour:'#d89b5e'},{name:'淺爪紋',shape:'●',colour:'#64b9a7'}]},
 'C13-2:33':{rows:5,cols:5,label:'群青與赭紅雙色岩階',look:'gallery',rowClues:[[A(1),B(2)],[A(1),A(1),B(2)],[A(2),B(1)],[B(3),A(2)],[B(1),A(2)]],colClues:[[A(1),B(2)],[A(1),A(1),B(1)],[A(2),B(1)],[B(2),A(2)],[B(3),A(2)]],anchors:{},colours:[{name:'群青',shape:'◆',colour:'#6289e2'},{name:'赭紅',shape:'●',colour:'#de785a'}]},
 'C13-3:30':{rows:5,cols:5,label:'崖底沙漏封條',look:'law',rowClues:[N(5),N(3),null,N(3),N(5)],colClues:[N(1,1),N(2,2),null,N(2,2),N(1,1)],anchors:{12:1},colours:[{name:'印章色',shape:'◆',colour:'#d4a774'}]},
 'C13-3:33':{rows:5,cols:6,label:'定彩鎖格的舊牆底稿',look:'gallery',rowClues:[N(2),null,N(6),N(1,1),N(4)],colClues:[N(1),N(4),N(3,1),N(3,1),null,N(1)],anchors:{0:0,10:1,19:1},colours:[{name:'底稿色',shape:'◆',colour:'#8eb6e6'}]},
};
export const listFixtures=()=>[...Object.keys(pairs),...Object.keys(mines),...Object.keys(puzzles)];
export function getFixture(key){const f=pairs[key]??mines[key]??puzzles[key];if(!f)throw Error('不存在的題材 '+key);return clone({...f,key,gameId:key.split('-')[0]});}
const refuse=(s,text,index=null)=>({...s,last:{accepted:false,text,index}});
const ok=(s,text,index=null)=>({...s,last:{accepted:true,text,index}});
const terminal=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
export function near(f,a,b,orthogonal=true){const dr=Math.abs(Math.floor(a/f.cols)-Math.floor(b/f.cols)),dc=Math.abs(a%f.cols-b%f.cols);return orthogonal?dr+dc===1:dr<=1&&dc<=1&&dr+dc>0;}
const zone=(f,i)=>(i%f.cols)<f.cols/2?'left':'right';
export function matchCard(f,a,b){
 const x=f.cards[a],y=f.cards[b];return f.matching==='same'?x===y:x[0]===y[0]&&x[1]!==y[1];
}
export function allowedFirst(f,s,i){
 return validIndex(f,i)&&!s.matched.includes(i)&&(f.rule!=='chain'||s.lastPair.length===0||s.lastPair.some(j=>near(f,i,j)));
}
export function allowedSecond(f,s,i){
 return validIndex(f,i)&&i!==s.first&&!s.matched.includes(i)&&(f.rule!=='cross'||zone(f,s.first)!==zone(f,i));
}
export function initialState(f){
 if(f.gameId==='C06')return {status:'active',phase:'preview',matched:[],lastPair:[],first:null,second:null,tries:0,last:null,result:null};
 if(f.gameId==='C10')return {status:'active',revealed:[...f.opening],flags:{},inspect:null,boom:null,moves:0,last:null,result:null};
 const marks=Array(f.rows*f.cols).fill(null);for(const [k,v]of Object.entries(f.anchors))marks[k]=v;
 return {status:'active',marks,last:null,moves:0,result:null};
}
function reduceMatch(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='start'){
  if(s.phase!=='preview')return refuse(s,'已經開始配牌，不能再次看未翻的牌；免費重試可回到同盤預覽。');
  return ok({...s,phase:'play'},'全部未配牌已蓋上，先翻一張牌。');
 }
 if(a.type==='continue'){
  if(s.phase!=='mismatch')return refuse(s,'目前沒有需要蓋回的錯配牌。');
  return ok({...s,phase:'play',first:null,second:null},'兩張錯配牌已蓋回原位，記住剛才看到的符號。');
 }
 if(a.type!=='card'||!validIndex(f,a.index))return s;
 const i=a.index;
 if(s.phase==='preview')return refuse(s,'目前是預覽，先記住牌的位置，再按「蓋牌開始」。',i);
 if(s.phase==='mismatch')return refuse(s,'先看清楚剛才不相配的兩張，再按「蓋回繼續」。',i);
 if(s.matched.includes(i))return refuse(s,position(f,i)+'的牌已配成，不必再翻。',i);
 if(s.first===null){
  if(!allowedFirst(f,s,i))return refuse(s,position(f,i)+'不在最近一對牌的上下左右，這次第一張要從亮框格開始。',i);
  return ok({...s,first:i},'第一張：'+f.cards[i]+'（'+position(f,i)+'）。請翻另一張。',i);
 }
 if(s.first===i)return refuse(s,'同一張牌不能翻兩次，請選另一張。',i);
 if(!allowedSecond(f,s,i))return refuse(s,position(f,i)+'和第一張在同一家店；第二張要從另一家店翻。',i);
 const first=s.first,good=matchCard(f,first,i),tries=s.tries+1;
 const pair=[first,i],names=f.cards[first]+' 與 '+f.cards[i];
 if(good){
  const matched=[...s.matched,...pair],n=ok({...s,matched,lastPair:pair,first:null,second:null,tries},'配對成功：'+names+'（'+position(f,first)+'、'+position(f,i)+'）。',i);
  if(matched.length===f.cards.length)return terminal(n,true,'所有 '+f.cards.length/2+' 對都配好了，使用 '+tries+'／'+f.limit+' 次配對。');
  if(tries>=f.limit)return terminal(n,false,'配對額度已用完，還有 '+(f.cards.length-matched.length)/2+' 對未配成。');
  if(f.rule==='chain'&&!range(f.cards.length).some(j=>allowedFirst(f,n,j)))return terminal(n,false,'最近配成的兩張周圍已沒有未配牌，接片斷了；還有 '+(f.cards.length-matched.length)/2+' 對未完成。');
  return n;
 }
 const n=refuse({...s,phase:'mismatch',second:i,tries},names+' 不相配（'+position(f,first)+'、'+position(f,i)+'）；已用掉一次配對。',i);
 if(tries>=f.limit)return terminal(n,false,'最後一次配對失敗：'+n.last.text+' 尚有 '+(f.cards.length-s.matched.length)/2+' 對未完成。');
 return n;
}
export function neighbors(f,i){return range(f.rows*f.cols).filter(j=>near(f,i,j,f.adjacency===4));}
export const weightAt=(f,i)=>f.hazards[i]??0;
export const clueAt=(f,i)=>neighbors(f,i).reduce((sum,j)=>sum+weightAt(f,j),0);
export const mineStats=f=>{const weights=Object.values(f.hazards);return {count:weights.length,light:weights.filter(x=>x===1).length,heavy:weights.filter(x=>x===2).length,safe:f.rows*f.cols-weights.length,weight:weights.reduce((a,b)=>a+b,0)};};
function reduceMine(f,s,a){
 if(s.status!=='active'||!validIndex(f,a.index))return s;
 const i=a.index;
 if(a.type==='inspect'){
  if(!s.revealed.includes(i))return refuse(s,'只有已翻開的安全格有公開數字。',i);
  return ok({...s,inspect:i},position(f,i)+'顯示 '+clueAt(f,i)+'；亮框標出它計算的鄰格。',i);
 }
 if(a.type==='flag'){
  if(s.revealed.includes(i))return refuse(s,position(f,i)+'已翻開為安全格，不需放旗。',i);
  if(a.weight!==1&&!(f.weighted&&a.weight===2))return refuse(s,'旗標種類不符這一盤規則。',i);
  const flags={...s.flags},same=flags[i]===a.weight;
  if(same)delete flags[i];else flags[i]=a.weight;
  return ok({...s,flags,moves:s.moves+1},same?'已取下'+position(f,i)+'的旗。':'已在'+position(f,i)+'放上 '+a.weight+' 點旗（這只是你的推測，並不代表答案）。',i);
 }
 if(a.type!=='reveal')return s;
 if(s.revealed.includes(i))return reduceMine(f,s,{type:'inspect',index:i});
 if(s.flags[i])return refuse(s,position(f,i)+'有旗，先用旗標模式把旗取下，才能翻開。',i);
 if(weightAt(f,i)){
  return terminal(refuse({...s,boom:i,moves:s.moves+1},position(f,i)+'翻到 '+weightAt(f,i)+' 點的'+f.hazard+'。',i),false,'翻到了危險格：'+position(f,i)+'，踩中 '+weightAt(f,i)+' 點的'+f.hazard+'。');
 }
 const revealed=[...s.revealed,i],n=ok({...s,revealed,inspect:i,moves:s.moves+1},position(f,i)+'安全，數字是 '+clueAt(f,i)+'。亮框為計數範圍。',i);
 if(revealed.length===mineStats(f).safe)return terminal(n,true,'所有 '+revealed.length+' 個安全格都翻開了，沒有踩中危險。');
 return n;
}
export function runs(xs){
 const r=[];let last=0;
 for(const x of xs){
  if(x!==1&&x!==2){last=0;continue;}
  if(last===x)r[r.length-1][1]++;else r.push([x,1]);
  last=x;
 }
 return r;
}
const sameClue=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function lineStats(f,s){
 const norm=v=>v===1||v===2?v:0;
 const row=range(f.rows).map(i=>runs(s.marks.slice(i*f.cols,(i+1)*f.cols).map(norm)));
 const col=range(f.cols).map(j=>runs(range(f.rows).map(i=>norm(s.marks[i*f.cols+j]))));
 return {row,col,rowOk:row.map((a,i)=>f.rowClues[i]===null?null:sameClue(a,f.rowClues[i])),colOk:col.map((a,i)=>f.colClues[i]===null?null:sameClue(a,f.colClues[i]))};
}
function reduceNonogram(f,s,a){
 if(s.status!=='active'||a.type!=='mark'||!validIndex(f,a.index))return s;
 const i=a.index,v=a.value;
 if(![null,0,1,...(f.colours.length===2?[2]:[])].includes(v))return refuse(s,'目前的色票不能用在這一盤。',i);
 if(Object.hasOwn(f.anchors,i))return refuse(s,position(f,i)+'是已封住的固定格（錨點），不能改色。',i);
 const marks=s.marks.slice();marks[i]=s.marks[i]===v?null:v;
 const name=x=>x===null?'未標記':x===0?'空白叉記':f.colours[x-1].name;
 const n=ok({...s,marks,moves:s.moves+1},position(f,i)+'已改為'+name(marks[i])+'。',i),stats=lineStats(f,n);
 if([...stats.rowOk,...stats.colOk].every(x=>x!==false))return terminal(n,true,'所有公開行列線索都相符，固定格保持原樣。');
 return n;
}
export function reduceState(f,s,a){return f.gameId==='C06'?reduceMatch(f,s,a):f.gameId==='C10'?reduceMine(f,s,a):reduceNonogram(f,s,a);}
const makePrototype=f=>({kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduceState(f,s,a)});
export function playerGuide(f){
 if(f.gameId==='C06'){
  const comp=f.matching==='complement',extra=f.rule==='cross'?'每一對須各從左右一家店翻一張。':f.rule==='chain'?'第一對自由；往後第一張必須在最近配好那對牌的上下左右相鄰格（不含斜角，亮框），第二張不限區。':'兩張可以在任意未配位置。';
  return {goal:'記住預覽中 '+f.cards.length/2+' 對'+f.object+'的位置。'+(comp?'配同字母、不同正反記號（+配−）。':'配完全相同的字母及圖樣。')+extra,controls:'先不限時看預覽，記好後按「蓋牌開始」。依序點兩張未配牌。配錯時先看兩張，再按「蓋回繼續」。',success:f.limit+' 次配對以內全部 '+f.cards.length/2+' 對配成。只有合法第二張翻開時計一次。',failure:'配錯扣一次配對；配對用完尚未配齊則失敗。'+(f.rule==='chain'?'最近一對四周沒有可翻的首牌也會失敗。':''),rules:[extra,'已配成功的牌保持正面且不能再選；同一張不能翻兩次。非法點選不扣配對。','免費重試同盤，重新給相同完整預覽。'],demo:[comp?'A+ 可以配 A−，不能配 B−。':'A只和A配，A與B不相配。',f.rule==='chain'?'最近成交的兩張旁邊若有未配格，下一對第一張從那些格開始；對角不算相鄰。':'第一張不計次，只有第二張完成配對才計一次。'],hint:f.rule==='chain'?'先觀察配完一對後還有哪些未配牌在附近；避免讓最後一對周圍都被清空。':f.rule==='cross'?'把兩家店分開看，記住同字母分別在哪一側，配對時不能只翻同側的杯。':'用位置分組記住同一圖樣；錯配時利用已見牌的位置，不要一直翻忘記的同一對。'};
 }
 if(f.gameId==='C10'){
  const d=f.weighted?'數字是附近箱雷的重量總和，輕箱1、重箱2。':f.adjacency===4?'數字只算上下左右四格，斜角不計。':'數字算上下左右加斜角的八格。';
  return {goal:'避開所有'+f.hazard+'，從已翻開的安全格數字推理，翻開其餘安全格。'+d,controls:'用「翻開」模式點未開石板；想標記可切「旗標」。點已亮數字會框出計數的鄰格。',success:'翻開全部 '+mineStats(f).safe+' 塊安全格，不能踩到危險。旗標是筆記，不需全插對才成功。',failure:'翻到危險格會失敗，保留踩中的位置及重量；可免費重試同盤。已插旗格不得直接翻，先取下旗。',rules:[d,f.weighted?'盤上有 '+mineStats(f).light+' 個輕雷（1點）、'+mineStats(f).heavy+' 個重雷（2點）。旗1/2切換只是筆記。':'盤上有 '+mineStats(f).count+' 個危險格。旗只記推測，不代表正確。','已給安全起始線索；不需要盲猜。'],demo:['數字0表示它計算的鄰格都安全。',f.weighted?'數字2可能是兩個1點雷，也可能是一個2點雷。':'已知數字1的鄰域若只有一個未翻格，其餘已安全，該未翻格必有一個雷。'],hint:'先找數字0的鄰格，再比較重疊的計數範圍。如果某個較大的數字範圍包含較小範圍，試著扣掉重疊部分，找出能確定安全的格子。'};
 }
 const double=f.colours.length===2,missing=f.rowClues.includes(null)||f.colClues.includes(null);
 return {goal:'依盤上方及左方的數字，在正確格子塗上'+f.colours.map(x=>x.name).join('、')+'。'+(missing?'有些數字被封住，從其餘公開數字與鎖格推理。':''),controls:'選盤面上方色票或叉記，再點格子；再點同一格的同色可擦除；空白叉只做筆記。數字由左到右、由上到下依序表示連續色塊。',success:'每個公開行列的連續色塊長度、順序與數字相符。未填格視為空白，不用每格都畫叉。'+(missing?'鎖住的格必須保持原樣。':''),failure:'不同線索仍未符合時可以隨時改色，沒有倒數、錯填次數限制或扣分。鎖格不能改動。',rules:[double?'同色的兩段中間至少空一格；不同色可直接接在一起，不必留空。':'同色的兩段之間至少空一格。數字0表示整行均空。','數字旁的✓只代表目前該行或欄的實際排列符合這組公開線索，不代表某格一定是答案。',...(missing?['? 代表沒有公開提示，不是0；鎖格是已確定的公開格。']:[])],demo:[double?'◆2、●1：先連續兩格◆、再一格●，二色可以直接相連。':'2、1：先連續兩格色塊，至少空一格，再一格色塊。'],hint:'先看一行中較長或需要填滿全部格的數字；把不同可能位置都會重疊的部分先確定，再用另一方向的數字交叉推理。'};
}
const palettes={
 literature:['#3b4053','#546377','#d1ac78','#f8e6b2'],myth:['#4e3d62','#715d82','#bb8c79','#f4d2a2'],cups:['#354b4a','#687a60','#d2a761','#f7e1a8'],film:['#543d4c','#76546a','#d3a66b','#ffdfaa'],
 law:['#493c58','#65516c','#c7a982','#fce2a7'],time:['#2a4d59','#537986','#8fb8ba','#caedc5'],weights:['#394354','#62677d','#c9aa84','#fbdfa9'],weather:['#244958','#3e7889','#9ad0d8','#dafff4'],beast:['#3e504b','#67795c','#b7c892','#f7e5a3'],gallery:['#3b3c61','#646285','#c4a8c9','#f1e6ca']
};
const css=`
.b3a{display:flex;flex-direction:column;gap:8px;color:#f7efdc;box-sizing:border-box;max-width:100%;min-width:0;font-size:.94rem}
.b3a *{box-sizing:border-box}
.b3a .b3a-head{display:flex;justify-content:space-between;align-items:center;gap:7px;flex-wrap:wrap;border:1px solid var(--gold);background:linear-gradient(125deg,var(--deep),var(--floor));padding:8px 12px;border-radius:12px;box-shadow:0 4px 10px #0004;font-weight:770}
.b3a .b3a-count{display:block;border:1px solid #e2cf9c65;background:#12272bc9;color:#fce6b2;padding:4px 8px;border-radius:999px;white-space:nowrap;font-size:.86rem}
.b3a .b3a-body{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:8px}
.b3a .b3a-play{min-width:0;display:grid;gap:6px}
.b3a .b3a-panel{display:flex;flex-direction:column;min-width:0;gap:6px}
.b3a .b3a-board{width:100%;min-width:0;max-width:560px;margin:auto;display:grid;gap:3px;padding:7px;border-radius:11px;border:1px solid #c2a07b;background:#25343b;box-shadow:0 5px 14px #0006;position:relative}
.b3a button{font-family:inherit;touch-action:manipulation;cursor:pointer;font-weight:700}
.b3a button:focus-visible{outline:3px solid #faffb2;outline-offset:0}
.b3a .b3a-control{background:linear-gradient(145deg,#415e63,#263e43);border:1px solid #d5cda677;color:#fff3d6;min-height:42px;padding:5px 11px;border-radius:8px;box-shadow:0 2px 4px #0005;white-space:normal;font-size:.93rem}
.b3a .b3a-control.selected{background:#275e58;outline:2px solid #a0f0cd;color:#e1ffdb;outline-offset:-2px}
.b3a .b3a-control.primary{background:linear-gradient(130deg,#937647,#634d31);border-color:#f1d7a2;color:#fff6d9}
.b3a .b3a-control[hidden],.b3a [hidden]{display:none!important}
.b3a .b3a-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}
.b3a .b3a-status{min-height:38px;line-height:1.45;padding:7px 9px;background:#172b32;color:#e4f1e5;border:1px solid #90ad9e65;border-radius:8px;margin:0;overflow-wrap:anywhere}
.b3a .b3a-status.reject{color:#ffcead;border-color:#e99b75}
.b3a .b3a-status.success{color:#d9ffde;border-color:#97dfb5}
.b3a .b3a-legend{display:flex;flex-wrap:wrap;gap:4px;font-size:.85rem;color:#f1e3c6;line-height:1.3}
.b3a .b3a-legend span{padding:4px 6px;background:#263a3f;border:1px solid #a3aa9158;border-radius:5px}
.b3a .b3a-phase{background:#2d474b;line-height:1.35;border:1px solid #819a8a80;border-radius:8px;padding:7px 10px;color:#dfeee9;font-size:.89rem}
.b3a .b3a-card{min-width:0;min-height:52px;aspect-ratio: .9;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:3px;border:1.5px solid #debe8b85;border-radius:7px;position:relative;overflow:hidden;box-shadow:inset 0 0 0 3px #30333577,0 2px 4px #0007;text-shadow:0 1px #161c23;transition:background .12s ease,filter .14s ease;color:#f4e1b7}
.b3a .b3a-card.back{background:repeating-linear-gradient(45deg,#2f4559 0 8%,#3a526b 9% 11%,#263e50 12% 22%);}
.b3a .b3a-card.back:before{content:'';position:absolute;inset:9%;border:1px solid #a8966eaa;border-radius:4px;pointer-events:none}
.b3a .b3a-card.back:after{content:'✧';position:absolute;font-size:clamp(16px,4vw,28px);color:#d1c4a092;pointer-events:none}
.b3a .b3a-card[data-zone=left]{border-left-color:#91e0ce}
.b3a .b3a-card[data-zone=right]{border-right-color:#e4b775}
.b3a .b3a-card.face{background:linear-gradient(145deg,var(--floor),var(--deep));color:#fff3c7;box-shadow:inset 0 0 0 3px #221f2866,0 2px 5px #0009}
.b3a .b3a-card.available:not(.face){outline:2px solid #a5e6ce;outline-offset:-3px}
.b3a .b3a-card.paired{background:linear-gradient(135deg,#265b49,#1c423a);border-color:#a7ebbb;opacity:.92}
.b3a .b3a-card.last-pair{border:2px solid #f5cf79}
.b3a .b3a-card.first{border:2px solid #dbf4a2;box-shadow:0 0 7px #f4d97f77}
.b3a .b3a-card.wrong{border:2px solid #ffb68e;box-shadow:inset 0 0 0 2px #b95e42}
.b3a .b3a-card svg{width:min(70%,42px);height:auto;max-height:42%;display:block;filter:drop-shadow(0 1px 1px #0006)}
.b3a .b3a-card strong{font-size:clamp(17px,4.6vw,24px);font-weight:900;line-height:1.05;color:#fcebbd}
.b3a .b3a-card small{font-size:.73rem;line-height:1;text-align:center;color:#e5e5cf}
.b3a .b3a-zone-legend{display:flex;justify-content:space-around;gap:5px;color:#e8d5a6;font-weight:700;font-size:.89rem}
.b3a .b3a-tile{min-width:0;min-height:0;aspect-ratio:1;display:grid;place-content:center;position:relative;padding:1px;overflow:hidden;border:1px solid #c0ad8677;border-radius:6px;font-size:clamp(1rem,4vw,1.55rem);font-weight:900;color:#f6eacb;text-shadow:0 1px #161e21;background:linear-gradient(135deg,var(--floor),var(--deep));box-shadow:inset 0 1px 2px #fff2b82b,0 2px 1px #0d1418}
.b3a .b3a-tile.covered:before{content:'';position:absolute;inset:8%;border:1px solid #c7bc9754;border-radius:4px;background:repeating-linear-gradient(135deg,transparent 0 30%,#e8dbb011 31% 33%,transparent 34% 65%);pointer-events:none}
.b3a .b3a-tile.revealed{background:linear-gradient(135deg,#738781,#526f6c);border-color:#c4e1c9;box-shadow:inset 0 0 9px #18352f99;color:#fffbd6}
.b3a .b3a-tile.revealed.zero{background:linear-gradient(130deg,#587972,#3c5a55);color:#d0ece1}
.b3a .b3a-tile.neighbor{outline:2px solid #b4f4bf;outline-offset:-2px}
.b3a .b3a-tile.inspect{outline:3px solid #ffd275;outline-offset:-3px}
.b3a .b3a-tile.mine-boom{border:2px solid #ffd0aa;background:#873f36;color:#fff2cf;animation:b3a-crack .25s ease}
.b3a .b3a-tile svg{width:100%;height:100%;max-height:34px;max-width:38px}
.b3a .b3a-nboard{display:grid;gap:2px;align-items:stretch;min-width:0;max-width:560px;width:100%;margin:auto;padding:5px;background:linear-gradient(145deg,#736a48,#2e3335 37%,#39372f 72%,#90764b);border:1px solid #d3b782;border-radius:10px;box-shadow:0 5px 16px #0006}
.b3a .b3a-ncorner{display:grid;align-content:center;justify-items:center;color:#e5ce98;font-size:.75rem;line-height:1.15}
.b3a .b3a-clue{min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;background:#283f43;border:1px solid #9baf9b44;border-radius:4px;position:relative;color:#efe8d2;padding:2px;font-size:clamp(.73rem,2.8vw,1rem);font-weight:850;line-height:1.1}
.b3a .b3a-clue.column{flex-direction:column;min-height:38px;justify-content:end;padding-bottom:4px}
.b3a .b3a-clue.row{flex-wrap:nowrap;justify-content:flex-end;padding-right:4px;gap:4px}.b3a .b3a-clue.row>span:not(.b3a-clue-ok){padding:1px 2px;background:#10262b85;border-radius:3px;border:1px solid #8ca3923b;white-space:nowrap}
.b3a .b3a-clue.match{background:#315747;border-color:#91e5ae}
.b3a .b3a-clue.unknown{background:repeating-linear-gradient(135deg,#65543b 0 12%,#746343 13% 22%);color:#ffe4a4}
.b3a .b3a-clue .b3a-clue-ok{color:#d1ffd9;font-size:.75em;line-height:1;position:absolute;left:2px;top:1px}
.b3a .b3a-ntile{min-width:0;aspect-ratio:1;display:grid;place-items:center;padding:1px;overflow:hidden;border:1px solid #607a7777;border-radius:3px;color:#fef8da;font-size:clamp(14px,3.8vw,26px);font-weight:800;background:linear-gradient(145deg,#4e6565,#33484d);box-shadow:inset 0 0 0 1px #b4c8b319;position:relative}
.b3a .b3a-ntile.paint{background:linear-gradient(145deg,var(--paint),#26313c);box-shadow:inset 0 0 9px #f8eebc33;border-color:var(--paint);text-shadow:0 1px 2px #0008}
.b3a .b3a-ntile.cross{background:linear-gradient(140deg,#30454c,#263338);color:#a9d3d0}
.b3a .b3a-ntile.locked{border:2px solid #f4d49b}
.b3a .b3a-ntile.locked:after{content:'鎖';font-size:clamp(9px,1.8vw,11px);position:absolute;bottom:0;right:1px;background:#1c3238c9;color:#fff1c1;border-radius:2px;line-height:1.1;padding:1px}
.b3a .b3a-ntile.touched{outline:2px solid #f9c97e;outline-offset:-2px}
.b3a .b3a-swatch{display:inline-block;width:14px;height:14px;border-radius:3px;box-shadow:inset 0 0 0 1px #ffe8b4a6;vertical-align:-2px;margin-right:4px}
.b3a .b3a-pause{filter:saturate(.6)}
@keyframes b3a-crack{from{filter:brightness(1.9)}to{filter:brightness(1)}}
@media(min-width:850px){.b3a .b3a-body{grid-template-columns:minmax(0,1.45fr) minmax(165px,.85fr)}}
@media(orientation:landscape) and (max-height:550px) and (min-width:650px){.b3a .b3a-body{grid-template-columns:minmax(0,1.18fr) minmax(185px,.9fr)}.b3a .b3a-board.mineboard,.b3a .b3a-nboard{max-width:min(100%,83vh)}.b3a .b3a-board.cards{max-width:min(100%,110vh)}.b3a .b3a-card{aspect-ratio:1}}
@media(max-width:480px){.b3a .b3a-board{padding:4px;gap:2px}.b3a .b3a-card{padding:2px;border-radius:5px}.b3a .b3a-control{padding:5px 8px;min-height:42px}.b3a .b3a-clue{font-size:.75rem;gap:2px}.b3a .b3a-clue.row{gap:4px}.b3a .b3a-nboard{padding:3px;gap:1px}}
@media(prefers-reduced-motion:reduce){.b3a *{animation:none!important;transition:none!important}}
`;
const marks={A:'M9 22Q6 12 14 7L18 14 21 4 27 8 25 17 31 15Q38 24 29 34L14 36z',B:'M7 31Q11 5 22 8Q32 2 37 28L27 36H14z',C:'M22 3L39 15 34 35 10 35 6 15z',D:'M11 9Q22 1 33 9L36 31 22 38 8 31z',E:'M22 3L29 13 40 19 30 27 32 39 22 31 12 39 14 27 4 19 15 13z',F:'M7 18Q22 1 37 18L31 33H13z'};
const cardIcon=(f,code)=>{
 const letter=code[0], c=['#75d0ba','#e5a874','#bdd3ef','#d4a1c8','#e9d482','#91c9e5'][letter.charCodeAt(0)-65],base=marks[letter];
 const custom=f.look==='cups'?'<path d="M10 9H30L28 28Q20 35 12 28z" fill="'+c+'" stroke="#fff2cf" stroke-width="2"/><path d="M30 13q12 0 8 9q-2 4-9 2" stroke="'+c+'" stroke-width="3" fill="none"/><path d="M12 18q8 3 17 0" stroke="#fff2cf" fill="none" stroke-width="2"/>':
 f.look==='film'?'<rect x="4" y="6" width="36" height="31" rx="3" fill="'+c+'" stroke="#fae7ad" stroke-width="1.5"/><path d="M7 11h30M7 31h30" stroke="#313d46" stroke-width="4" stroke-dasharray="3 3"/><path d="'+base+'" transform="translate(8 8) scale(.63)" fill="#344750"/>':
 '<path d="'+base+'" fill="'+c+'" stroke="#fff2cf" stroke-width="1.7"/><path d="M14 21l8-8 8 8-8 8z" fill="#203d4d" stroke="#ffe8b5"/>';
 return '<svg viewBox="0 0 44 42" aria-hidden="true">'+custom+'</svg>';
};
const flagSvg=w=>'<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M11 34V6M8 34h17" stroke="#fff1bc" stroke-width="3" stroke-linecap="round"/><path d="M13 7Q25 3 35 11L31 24Q22 16 13 21z" fill="'+(w===2?'#e59569':'#8eded2')+'" stroke="#f6e6bb" stroke-width="1.5"/><text x="23" y="17" text-anchor="middle" font-size="13" fill="#25343c" font-weight="900">'+w+'</text></svg>';
const boomSvg=w=>'<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M20 3l6 10 11-4-3 12 6 8-13 1-6 10-6-10-13-2 8-9-2-10 9 4z" fill="#eac485" stroke="#fcf0c3" stroke-width="2"/><text x="21" y="27" text-anchor="middle" font-size="19" fill="#744734" font-weight="900">'+w+'</text></svg>';
const htmlEl=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
const addLegend=(el,items)=>{el.replaceChildren(...items.map(txt=>htmlEl('span','',txt)));};
function mountGame(gameId,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config});if(f.gameId!==gameId)throw Error('題材不符玩法');
 const matching=gameId==='C06',mine=gameId==='C10',el=htmlEl('section','b3a');el.tabIndex=0;
 const [deep,boardColor,metal,gold]=palettes[f.look];for(const [k,v]of Object.entries({deep,floor:boardColor,metal,gold}))el.style.setProperty('--'+k,v);
 el.innerHTML=`<style>${css}</style><header class="b3a-head"><span>${f.label}</span><span class="b3a-count" data-stat="progress"></span></header><div class="b3a-body"><section class="b3a-play"><div class="b3a-mode b3a-actions"></div><div class="b3a-zone-slot"></div><div class="b3a-board-slot"></div></section><section class="b3a-panel"><p class="b3a-phase" data-stat="phase"></p><p class="b3a-status" role="status" aria-live="polite"></p><div class="b3a-legend"></div><div class="b3a-actions"><button type="button" class="b3a-control primary" data-action="start" hidden>蓋牌開始</button><button type="button" class="b3a-control primary" data-action="continue" hidden>蓋回繼續</button><button type="button" class="b3a-control" data-action="reset">免費重試</button><button type="button" class="b3a-control" data-action="pause">暫停</button><button type="button" class="b3a-control" data-action="resume" hidden>繼續</button></div></section></div>`;
 container.append(el);
 const zoneSlot=el.querySelector('.b3a-zone-slot'),slot=el.querySelector('.b3a-board-slot'),modeBar=el.querySelector('.b3a-mode');
 const legend=el.querySelector('.b3a-legend'),status=el.querySelector('.b3a-status'),phase=el.querySelector('[data-stat=phase]'),count=el.querySelector('[data-stat=progress]');
 let mode=mine?'reveal':1,announced=false;
 const board=document.createElement('div');board.className=matching?'b3a-board cards':mine?'b3a-board mineboard':'b3a-nboard';slot.append(board);
 const cells=[],rowClue=[],colClue=[];
 function button(label,code,swatch=null){
  const b=htmlEl('button','b3a-control',label);b.type='button';b.dataset.mode=String(code);
  if(swatch){const sp=htmlEl('span','b3a-swatch');sp.style.backgroundColor=swatch;b.prepend(sp);}
  modeBar.append(b);return b;
 }
 if(matching){
  modeBar.hidden=true;el.querySelector('.b3a-play').append(el.querySelector('.b3a-panel .b3a-actions'));board.style.gridTemplateColumns='repeat('+f.cols+',minmax(0,1fr))';board.style.maxWidth='min(calc(100% - 1px), '+(f.cols*(f.rows===4?84:100)+14)+'px)';
  if(f.rule==='cross'){const sites=htmlEl('div','b3a-zone-legend');sites.append(htmlEl('span','','左店・水綠邊'),htmlEl('span','','右店・金邊'));zoneSlot.append(sites);}
  addLegend(legend,[f.matching==='same'?'同字母配成一對':'同字母「+」與「−」才成一對','✓ 已配好牌保持明面',...(f.rule==='cross'?['每對跨兩家店']:f.rule==='chain'?['亮框＝可翻首牌','金框＝最近成功的一對']:[])]);
 }else if(mine){
  board.style.gridTemplateColumns='repeat('+f.cols+',minmax(0,1fr))';
  button('翻開','reveal');button(f.weighted?'旗標1（輕）':'旗標','flag1');if(f.weighted)button('旗標2（重）','flag2');
  addLegend(legend,[f.adjacency===4?'上、下、左、右（四鄰）':'上下左右和斜角（八鄰）',f.weighted?'輕雷1點、重雷2點':'數字表示附近危險格數','旗是推測、不是答案','點已開數字看亮框範圍']);
 }else{
  const longest=Math.max(...f.rowClues.filter(x=>x!==null).map(x=>x.length),1);
  const minClue=Math.max(48,longest*(f.colours.length>1?26:17)+8),maxClue=Math.max(56,longest*(f.colours.length>1?34:23)+10);board.style.gridTemplateColumns='minmax(clamp('+minClue+'px,19vw,'+maxClue+'px),.9fr) repeat('+f.cols+',minmax(0,1fr))';
  for(let i=0;i<f.colours.length;i++)button(f.colours[i].shape+' '+f.colours[i].name,i+1,f.colours[i].colour);
  button('× 叉記',0);button('擦除','erase');
  board.append(htmlEl('div','b3a-ncorner','上：欄 / 左：列'));
  for(let i=0;i<f.cols;i++){const n=htmlEl('div','b3a-clue column');n.dataset.col=String(i);board.append(n);colClue.push(n);}
  addLegend(legend,['✓ 當前排列與該線索相符','空白叉記可選',f.colours.length>1?'同色須隔空格、異色可相接':'同色段之間至少一格空白',...(Object.keys(f.anchors).length?['鎖＝不能改','?＝未提供線索']:[])]);
 }
 for(let i=0;i<f.rows*f.cols;i++){
  if(!matching&&!mine&&i%f.cols===0){const n=htmlEl('div','b3a-clue row');n.dataset.row=String(i/f.cols);board.append(n);rowClue.push(n);}
  const b=document.createElement('button');b.type='button';b.dataset.index=String(i);board.append(b);cells.push(b);
 }
 function renderClue(node,clue,match,direction,index){
  node.classList.toggle('match',match===true);node.classList.toggle('unknown',clue===null);node.replaceChildren();
  if(clue===null)node.append(htmlEl('span','','?'));else if(!clue.length)node.append(htmlEl('span','','0'));else for(const [c,n]of clue){const a=htmlEl('span','',String(n));if(f.colours.length>1){const shape=htmlEl('span','',f.colours[c-1].shape);shape.style.color=f.colours[c-1].colour;shape.style.fontWeight='900';a.prepend(shape);}node.append(a);}
  if(match===true)node.append(htmlEl('span','b3a-clue-ok','✓'));
  node.setAttribute('aria-label',direction+' '+(index+1)+' '+(clue===null?'沒有公開提示':clue.length?clue.map(([c,n])=>f.colours[c-1].name+' '+n).join('、'):'0 整線空白')+(match===true?' 目前符合':''));
 }
 function render(s){
  if(s.status==='idle')return;
  const done=s.status==='complete',blocked=done||s.paused;
  el.classList.toggle('b3a-pause',s.paused);
  el.querySelector('[data-action=pause]').hidden=done||s.paused;el.querySelector('[data-action=resume]').hidden=!s.paused;
  for(const b of modeBar.querySelectorAll('button')){const selected=b.dataset.mode===String(mode);b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));b.disabled=blocked;}
  let nextStatus='';
  if(matching){
   count.textContent='已配 '+s.matched.length/2+'/'+f.cards.length/2+' 對　剩 '+(f.limit-s.tries)+' 次';
   const preview=s.phase==='preview',mismatch=s.phase==='mismatch';
   el.querySelector('[data-action=start]').hidden=!preview||blocked;
   el.querySelector('[data-action=continue]').hidden=!mismatch||blocked;
   phase.textContent=preview?'預覽：不限時看清全部牌面，準備好再蓋牌。':mismatch?'錯配：先記住兩張的位置，再蓋回原處。':s.first!==null?'第一張已翻開，請選第二張。':'選第一張未配牌。';
   nextStatus=preview?'預覽不耗配對次數；翻牌後不能再返回預覽。':s.first!==null?'選另一張合法未配的牌。':'選框示出可以開始的首牌。';
   for(let i=0;i<cells.length;i++){
    const b=cells[i],paired=s.matched.includes(i),flip=s.first===i||s.second===i,
     visible=!s.paused&&(preview||paired||flip),available=!preview&&!mismatch&&!paired&&(s.first===null?allowedFirst(f,s,i):allowedSecond(f,s,i)),
     code=visible?f.cards[i]:null;
    b.className='b3a-card '+(visible?'face':'back')+(paired?' paired':'')+(available?' available':'')+(s.lastPair.includes(i)?' last-pair':'')+(s.first===i?' first':'')+(mismatch&&flip?' wrong':'');
    if(f.rule==='cross')b.dataset.zone=zone(f,i);
    b.disabled=blocked;
    b.innerHTML=visible?cardIcon(f,code)+'<strong>'+code+'</strong>'+(paired?'<small>✓配好</small>':''):'<small style="position:absolute;bottom:3px;color:#dccfae">'+(Math.floor(i/f.cols)+1)+'·'+(i%f.cols+1)+'</small>';
    b.setAttribute('aria-label',position(f,i)+(visible?' '+code:' 未翻牌')+(paired?' 已配好':available?' 可選':'')+(f.rule==='cross'?' '+(zone(f,i)==='left'?'左店':'右店'):''));
   }
  }else if(mine){
   const stats=mineStats(f),flagW=Object.values(s.flags).reduce((a,b)=>a+b,0);
   count.textContent='安全 '+s.revealed.length+'/'+stats.safe+'｜旗 '+flagW+'/'+stats.weight+' 點';
   phase.textContent=(mode==='reveal'?'翻開模式：選你已推理為安全的石板。':mode==='flag1'?'旗標模式：點格放旗，再點同種旗取下。':'重雷旗標：只記你推測的2點格。')+' 旗不確認答案。';
   nextStatus='先查看已亮數字；點數字可框出它計數的鄰格。';
   const ns=s.inspect===null?[]:neighbors(f,s.inspect);
   for(let i=0;i<cells.length;i++){
    const b=cells[i],open=s.revealed.includes(i),flag=s.flags[i]??0,boom=s.boom===i,num=open?clueAt(f,i):null,
     mark=boom?boomSvg(weightAt(f,i)):open?String(num):flag?flagSvg(flag):'';
    b.className='b3a-tile '+(boom?'mine-boom':open?'revealed'+(num===0?' zero':''):'covered')+(ns.includes(i)?' neighbor':'')+(s.inspect===i?' inspect':'');
    b.disabled=blocked;b.innerHTML=mark;
    b.setAttribute('aria-label',position(f,i)+(boom?' 踩到危險':open?' 已開 數字'+num:flag?' '+flag+' 點旗':' 未翻格')+(ns.includes(i)?' 選取數字的鄰格':''));
   }
  }else{
   const stats=lineStats(f,s),visible=[...stats.rowOk,...stats.colOk].filter(x=>x!==null),yes=visible.filter(Boolean).length;
   count.textContent='符合公開線索 '+yes+'/'+visible.length;
   phase.textContent='目前工具：'+(mode==='erase'?'擦除':mode===0?'叉記空白':f.colours[mode-1].name)+'。'+(yes===visible.length?'公開線索已符合。':'仍可任意調整未鎖格。');
   nextStatus='數字提示是連續色塊；未畫格視空白，先看最長提示。';
   rowClue.forEach((n,i)=>renderClue(n,f.rowClues[i],stats.rowOk[i],'列',i));colClue.forEach((n,i)=>renderClue(n,f.colClues[i],stats.colOk[i],'欄',i));
   for(let i=0;i<cells.length;i++){
    const b=cells[i],v=s.marks[i],locked=Object.hasOwn(f.anchors,i),colored=v===1||v===2;
    b.className='b3a-ntile'+(colored?' paint':v===0?' cross':'')+(locked?' locked':'')+(s.last?.index===i?' touched':'');
    if(colored)b.style.setProperty('--paint',f.colours[v-1].colour);else b.style.removeProperty('--paint');
    b.textContent=colored?f.colours[v-1].shape:v===0?'×':'';
    b.disabled=blocked;b.setAttribute('aria-label',position(f,i)+' '+(colored?f.colours[v-1].name:v===0?'空白叉記':'未標記')+(locked?' 固定鎖格':''));
   }
  }
  status.className='b3a-status'+(done?(s.result.success?' success':' reject'):s.last?.accepted===false?' reject':'');
  status.textContent=done?(s.result.success?'成功！':'失敗：')+s.result.reason:s.paused?'已暫停，保留盤面。按繼續回到本局。':s.last?.text??nextStatus;
  if(done&&!announced){announced=true;onResult({success:s.result.success,gameId,versionId,academyId,...(matching?{turns:s.tries}:{moves:s.moves})});playSound(s.result.success?'success':'failure');}
 }
 const session=createSession({prototype:makePrototype(f),context:{gameplayId:gameId,versionId,academyId,fixtureId:f.key},onChange:render});
 function dispatch(a){
  if(session.dispatch(a)){const s=session.getState();if(s.status!=='complete')playSound(s.last?.accepted?'interaction':'error');}
 }
 function reset(){onReset();mode=mine?'reveal':1;announced=false;session.reset();}
 session.listen(el,'click',e=>{
  const b=e.target.closest('button');if(!b||!el.contains(b))return;
  if(b.dataset.action){
   if(b.dataset.action==='reset')reset();else if(b.dataset.action==='pause')session.pause();else if(b.dataset.action==='resume')session.resume();else dispatch({type:b.dataset.action});return;
  }
  const s=session.getState();if(s.paused||s.status!=='active')return;
  if(b.dataset.mode!==undefined){mode=mine?b.dataset.mode:b.dataset.mode==='erase'?'erase':Number(b.dataset.mode);render(s);playSound('click');return;}
  if(b.dataset.index===undefined)return;
  const i=Number(b.dataset.index);
  if(matching)dispatch({type:'card',index:i});
  else if(mine)dispatch(mode==='reveal'?{type:'reveal',index:i}:{type:'flag',index:i,weight:mode==='flag2'?2:1});
  else dispatch({type:'mark',index:i,value:mode==='erase'?null:mode});
 });
 session.start();session.bindFocus(document,window);
 return {getState:session.getState,reset,dispose(){session.leave();el.remove();}};
}
const defs=[
 ['C06','翻牌配對',[['C06-1','同符/互補',['34','18']],['C06-2','分區與相鄰首牌',['18','38']]]],
 ['C10','踩地雷',[['C10-1','經典八鄰',['34','30']],['C10-2','明示四鄰/權重',['03','30']]]],
 ['C13','數織',[['C13-1','單色連續段',['07','35']],['C13-2','雙色間隔',['10','33']],['C13-3','部分線索與固定錨點',['30','33']]]]
];
export const games=defs.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:playerGuide(f)};})})),resolveConfig,mount:o=>mountGame(id,o)}));

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>getFixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
  const shapes=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[['hazards', 'anchors'].includes(k)?k:k,['hazards', 'anchors'].includes(k)?{}:v]));assertFixtureShape(shapes(f),templates.map(shapes));
 const n=f.rows*f.cols,idx=i=>Number.isInteger(i)&&i>=0&&i<n;
 if(versionId.startsWith('C10-')){if(![4,8].includes(f.adjacency)||!Object.keys(f.hazards).length||Object.entries(f.hazards).some(([i,v])=>!idx(+i)||![1,2].includes(v)||!f.weighted&&v!==1)||f.opening.some(i=>!idx(i)||f.hazards[i]))throw Error('危險格或開盤位置不合法');}
 else if(versionId.startsWith('C13-')){if(f.rowClues.length!==f.rows||f.colClues.length!==f.cols||Object.entries(f.anchors).some(([i,v])=>!idx(+i)||!Number.isInteger(v)||v<0||v>f.colours.length)||[...f.rowClues,...f.colClues].some(line=>line!==null&&line.some(c=>!Number.isInteger(c[0])||c[0]<1||c[0]>f.colours.length||!Number.isInteger(c[1])||c[1]<1)))throw Error('紙圖線索不合法');}
 else if(f.cards.length!==n||!Number.isInteger(f.limit)||f.limit<1)throw Error('配對卡數或上限不合法');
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
