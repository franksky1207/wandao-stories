import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C09 / C15: genuine local adversarial board games, exact optimal fixed opponent.
 * Opponent evaluation is runtime authority, not a player guide or M11 solver.
 * No offline histories or player optimal witness imported.
 */
import {createSession} from '../shared/session.mjs';
const clone=x=>structuredClone(x);
const parse=r=>r.split('/').join('').split('');
const O={
 'C09-1:01':{start:parse('.WWWWW.B/BBBBBBBB/BBBWBBBB/BBWBWBBB/WWBBW.BB/WWBBWBBB/.BBBBBBB/.B.BBB.B'),player:'W',label:'數學學院｜桌上決鬥的角落',context:'標準黑白棋短終盤，角與邊上的棋子往往比較穩。最後看真實棋子數，不比當下一手翻多少。',style:'math'},
 'C09-1:20':{start:parse('BWB.WWW./WWWBBBB./.WBWWBBW/.BWWWWBW/BBBBWWBW/BBBWBWBW/BBWWWBBW/BWW.WWB.'),player:'W',label:'百幕機城｜齒輪盤的四角',context:'機城晚市的小棋桌，棋子用兩面不同的機件圓片；利用最後角邊的實際翻棋位置獲勝。',style:'gear'},
 'C09-2:01':{start:parse('B.BWWB../BBWWBB.W/.BBWBB.W/WWBBBBBW/WWBBWBBB/WWWWWBBW/WBWWWBWW/BBBWWWWW'),player:'B',label:'數學學院｜螃蟹守最後一角',context:'這次不是比當下一手翻幾枚：多翻可能讓對手立刻接上新位置。比較落點與後續可走的棋。',style:'math'},
 'C09-2:25':{start:parse('...BBBWW/B.WBBBW./B.WWWWBB/BWWBWWBW/BWWBBWW./BBBBWWW./BWWWBWWW/BWWBBBBB'),player:'B',label:'倒匣原｜雙色落件棋局',context:'黑白圓片是可見的兩色棋件，翻面只依夾棋規則，不讀取隱藏資訊。這局重點是留下或限制後續可走的空位。',style:'data'}
};
const C={
 'C15-1:17':{start:parse('.....XO/.....OO/XO.X.XO/OXXOOOX/XXOXXOO/OXXOXOX'),player:'X',label:'心靈學院｜念偶只想下棋',context:'念偶今天不演戲，只玩一局四子棋。對方已有馬上連四個的機會，先看哪一欄可以擋住。',style:'mind'},
 'C15-1:20':{start:parse('......./X..X..O/OX.OOXX/XOOOXOX/XOXXXOX/XOOXOOO'),player:'X',label:'百幕機城｜臨場封鎖棋道',context:'兩人輪流將圓片投入實體棋架，對手已逼近四連。善用橫列或斜線回擊，而不是任意把棋送進高處。',style:'gear'},
 'C15-2:17':{start:parse('X...O../X.X.OX./XOOOXOO/OXXXOXX/OOOXOXO/XOOXXXO'),player:'X',label:'心靈學院｜最後一盞誰要點',context:'兩條可能連線若能同時準備好，對手一手也許擋不完。選擇落子順序。',style:'mind'},
 'C15-2:26':{start:parse('X..O..O/OX.X..X/XXOXO.X/XOOOXOO/OOXOXOO/XOXXOXX'),player:'X',label:'教育學院｜練習架的雙重機會',context:'共用的落子桌遊，沒有額外教學得分。嘗試找兩個不同欄位的四連機會，使對方難以同時擋掉。',style:'learn'},
 'C15-3:17':{start:parse('.OO...O/.OX..XX/.XOO.XX/.XOXXOX/XXOOXXO/OOXOOXO'),player:'X',label:'心靈學院｜海上四盞引路燈',context:'兩人玩港邊的雙色棋架。斜線高位要有棋堆墊住，先安排低位再思考斜線。',style:'mind'},
 'C15-3:22':{start:parse('X...OX./XX.OOX./OO.XOX./XX.OXOO/OXXOXOX/OXXOXOO'),player:'O',label:'魔法學院｜符牌棋架斜線',context:'符牌是普通桌遊棋子，只能沿棋架向下掉。你有機會在高位連斜線，但低處要先有其他棋承托。',style:'arcane'}
};
export const fixtureKeys=Object.freeze([...Object.keys(O),...Object.keys(C)]);
export function fixture(key){const f=O[key]??C[key];if(!f)throw Error('未知棋盤 '+key);return clone(f);}
const otherO=p=>p==='B'?'W':'B',otherC=p=>p==='X'?'O':'X';
const inside=(r,c,rows,cols)=>r>=0&&r<rows&&c>=0&&c<cols;
const labelO=p=>p==='B'?'黑棋':'白棋',labelC=p=>p==='X'?'藍棋 X':'橘棋 O';
const at=(i,w)=>'第'+(Math.floor(i/w)+1)+'列第'+(i%w+1)+'格';
const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const directions=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const range=n=>Array.from({length:n},(_,i)=>i);
const feedback=(s,text,type='info')=>({...s,feedback:text,type});
const cellCount=(b,p)=>b.filter(v=>v===p).length;
export function othelloFlips(board,i,side){
 if(!valid(i,64)||board[i]!=='.'||!['B','W'].includes(side))return [];
 const row=Math.floor(i/8),col=i%8,enemy=otherO(side),flips=[];
 for(const [dr,dc] of directions){
  let r=row+dr,c=col+dc,buffer=[];
  while(inside(r,c,8,8)&&board[r*8+c]===enemy){buffer.push(r*8+c);r+=dr;c+=dc;}
  if(buffer.length&&inside(r,c,8,8)&&board[r*8+c]===side)flips.push(...buffer);
 }
 return flips;
}
export function othelloLegal(board,side){return range(64).filter(i=>othelloFlips(board,i,side).length);}
export function othelloPlace(board,i,side){const flips=othelloFlips(board,i,side);if(!flips.length)return null;const b=[...board];b[i]=side;flips.forEach(j=>b[j]=side);return {board:b,flips};}
function othelloValue(board,turn,player,memo){
 const k=board.join('')+turn;
 if(memo.has(k))return memo.get(k);
 const legal=othelloLegal(board,turn);let value;
 if(!legal.length){const enemy=otherO(turn);value=othelloLegal(board,enemy).length?othelloValue(board,enemy,player,memo):cellCount(board,player)-cellCount(board,otherO(player));}
 else{const scores=legal.map(i=>othelloValue(othelloPlace(board,i,turn).board,otherO(turn),player,memo));value=(turn===player?Math.max:Math.min)(...scores);}
 memo.set(k,value);return value;
}
/** Only used for the opposing side during an ordinary legal turn. Tied optimal moves choose row-major first. */
export function chooseOthelloOpponent(board,player){
 const enemy=otherO(player),legal=othelloLegal(board,enemy);if(!legal.length)return null;
 const memo=new Map();let best=legal[0],score=Infinity;
 for(const i of legal){const v=othelloValue(othelloPlace(board,i,enemy).board,player,player,memo);if(v<score){score=v;best=i;}}
 return best;
}
export function initialOthello(f){return {board:[...f.start],player:f.player,moves:0,history:[],events:[],lastPlayer:null,lastEnemy:null,status:'active',type:'info',feedback:'你先下。選有小圓點的空格，夾住對手棋子便會翻成你的顏色。'};}
function othelloEnd(s){
 const mine=cellCount(s.board,s.player),theirs=cellCount(s.board,otherO(s.player)),success=mine>theirs;
 return {...s,status:'complete',result:{success,draw:mine===theirs,own:mine,opponent:theirs},type:success?'ok':'error',
  feedback:'雙方都沒有合法落點，正式結束。你有 '+mine+' 枚、對手 '+theirs+' 枚。'+(success?'成功！你的棋子較多。':mine===theirs?'棋子同數，平局不算通關；可以免費重試。':'失敗：對手棋子較多；可以免費重試，盤面保留。')};
}
function appendO(s,e){return {...s,history:[...s.history,e],events:[...s.events,e]};}
function settleOthello(f,s){
 const own=s.player,enemy=otherO(own),legalEnemy=othelloLegal(s.board,enemy),legalOwn=othelloLegal(s.board,own);
 if(!legalEnemy.length&&!legalOwn.length)return othelloEnd(s);
 let next=s;
 if(!legalEnemy.length)next=appendO(next,{side:enemy,type:'pass'});
 else{
  const i=chooseOthelloOpponent(next.board,own),placed=othelloPlace(next.board,i,enemy);
  next=appendO({...next,board:placed.board,lastEnemy:i},{side:enemy,type:'place',i,flips:placed.flips});
 }
 if(!othelloLegal(next.board,own).length&&!othelloLegal(next.board,enemy).length)return othelloEnd(next);
 return {...next,feedback:next.events.map(e=>(e.side===own?'你':'對手')+(e.type==='pass'?'沒有合法落子，略過回合。':'在'+at(e.i,8)+'落子，翻 '+e.flips.length+' 枚。')).join(' ')+(!othelloLegal(next.board,own).length?'你目前沒有合法落點，按「略過回合」讓對手續下。':'輪到你。'),type:'info'};
}
export function reduceOthello(f,s,a){
 if(s.status!=='active')return s;
 const own=s.player;
 if(a.type==='pass'){
  if(othelloLegal(s.board,own).length)return feedback(s,'你還有帶圓點的合法空格，不能略過這一回合。','error');
  if(!othelloLegal(s.board,otherO(own)).length)return othelloEnd(s);
  return settleOthello(f,appendO({...s,events:[],lastPlayer:null,lastEnemy:null},{side:own,type:'pass'}));
 }
 if(a.type!=='place'||!valid(a.i,64))return s;
 if(s.board[a.i]!=='.')return feedback(s,at(a.i,8)+'已經有棋子；需要選空格。','error');
 const placed=othelloPlace(s.board,a.i,own);
 if(!placed)return feedback(s,at(a.i,8)+'沒有從任一方向夾住連續的對手棋子，因此不可落在這裡。可落點用圓點標出。','error');
 return settleOthello(f,appendO({...s,board:placed.board,moves:s.moves+1,events:[],lastPlayer:a.i,lastEnemy:null},{side:own,type:'place',i:a.i,flips:placed.flips}));
}
export function connectLegal(board){return range(7).filter(c=>board[c]==='.');}
export function connectDrop(board,col,side){
 if(!valid(col,7)||!['X','O'].includes(side))return null;for(let r=5;r>=0;r--){const i=r*7+col;if(board[i]==='.'){const b=[...board];b[i]=side;return {board:b,i};}}
 return null;
}
export function connectLines(board,i,side){
 if(!valid(i,42)||board[i]!==side)return [];const r=Math.floor(i/7),c=i%7,wins=[];
 for(const [dr,dc] of [[1,0],[0,1],[1,1],[1,-1]]){
  const cells=[i];for(const sign of [-1,1]){
   let y=r+dr*sign,x=c+dc*sign;
   while(inside(y,x,6,7)&&board[y*7+x]===side){cells.push(y*7+x);y+=dr*sign;x+=dc*sign;}
  }
  if(cells.length>=4)wins.push({direction:dr===0?'橫線':dc===0?'直線':'斜線',cells});
 }
 return wins;
}
function connectValue(board,turn,player,memo){
 const key=board.join('')+turn;if(memo.has(key))return memo.get(key);const legal=connectLegal(board);if(!legal.length)return 0;
 let best=turn===player?-1:1;
 for(const col of legal){const placed=connectDrop(board,col,turn),v=connectLines(placed.board,placed.i,turn).length?(turn===player?1:-1):connectValue(placed.board,otherC(turn),player,memo);
  best=turn===player?Math.max(best,v):Math.min(best,v);if(turn===player?best===1:best===-1)break;
 }
 memo.set(key,best);return best;
}
/** Exact win/draw/loss opponent. Equal outcomes choose leftmost legal column. */
export function chooseConnectOpponent(board,player){
 const enemy=otherC(player),legal=connectLegal(board);if(!legal.length)return null;const memo=new Map();
 let best=legal[0],score=Infinity;
 for(const col of legal){const p=connectDrop(board,col,enemy),value=connectLines(p.board,p.i,enemy).length?-1:connectValue(p.board,player,player,memo);if(value<score){score=value;best=col;}}
 return best;
}
export function initialConnect(f){return {board:[...f.start],player:f.player,moves:0,history:[],events:[],lastPlayer:null,lastEnemy:null,winLines:[],status:'active',type:'info',feedback:'你先投棋。點一個欄位，棋子會落在那欄最低空格。'};}
function appendC(s,e){return {...s,history:[...s.history,e],events:[...s.events,e]};}
function endConnect(s,side,lines=[]){
 const success=side===s.player,draw=!side;
 return {...s,winLines:lines,status:'complete',result:{success,draw,winner:side??null},type:success?'ok':'error',
  feedback:draw?'平局：棋架已滿，雙方都沒有四連；平局不通關，可免費重試。':(success?'成功！你':'失敗：對手')+'先形成'+lines.map(l=>l.direction).join('、')+'四連，已圈出實際連線位置。'+(success?'':'可免費重試，盤面保留。')};
}
export function reduceConnect(f,s,a){
 if(s.status!=='active'||a.type!=='drop'||!valid(a.col,7))return s;
 const own=s.player,p=connectDrop(s.board,a.col,own);
 if(!p)return feedback(s,'第'+(a.col+1)+'欄已經填滿，這一手無效。請選仍有空格的欄。','error');
 let next=appendC({...s,board:p.board,moves:s.moves+1,lastPlayer:p.i,lastEnemy:null,events:[]},{type:'drop',side:own,col:a.col,i:p.i});
 const ownLine=connectLines(next.board,p.i,own);
 if(ownLine.length)return endConnect(next,own,ownLine);
 if(!connectLegal(next.board).length)return endConnect(next,null);
 const col=chooseConnectOpponent(next.board,own),enemy=otherC(own),op=connectDrop(next.board,col,enemy);
 next=appendC({...next,board:op.board,lastEnemy:op.i},{type:'drop',side:enemy,col,i:op.i});
 const enemyLine=connectLines(next.board,op.i,enemy);
 if(enemyLine.length)return endConnect(next,enemy,enemyLine);
 if(!connectLegal(next.board).length)return endConnect(next,null);
 return {...next,feedback:'你投第'+(a.col+1)+'欄，落在'+at(p.i,7)+'。對手投第'+(col+1)+'欄，落在'+at(op.i,7)+'。輪到你。',type:'info'};
}
export function makePrototype(key,config){ const f=config??fixture(key),o=key.startsWith('C09');return {kind:'challenge',canPause:true,initial:()=>o?initialOthello(f):initialConnect(f),reduce:(s,a)=>o?reduceOthello(f,s,a):reduceConnect(f,s,a)};}
function guide(key,config){
 const f=config??fixture(key),o=key.startsWith('C09'),v=key.split(':')[0];
 if(o)return {
  goal:'你執'+labelO(f.player)+'，在標準8×8黑白棋結束時，棋子數要比對手多。',
  controls:'點一個帶圓點的空格。新棋要和原本同色棋子夾住中間連續的對手棋，橫、直、斜八個方向都算；被夾的棋會一起翻成你的顏色。',
  success:'雙方都無法合法落子才結束；你擁有的棋子嚴格多於對手才通關。',
  failure:'沒有合法空格時要按「略過回合」，仍有合法落點不能略過。終局平手或對手棋子較多都不通關，可免費重試同一局。',
  rules:[f.context,'帶圓點的是你現在依公開棋規可以落子的格，並不代表哪格較好。','對手依固定策略選擇最有利的最終棋子數差；同等結果按由上到下、由左到右的順序選。先走玩家，對手再依正式棋規落子或略過。不可移動已落棋。'],
  demo:'例：橫列「空、白、白、黑」，黑棋可在左端空格落子，兩枚白棋被夾住後一起翻黑。只有隔著空格或未被兩端夾住就不能翻。',
  hint:v==='C09-1'?'角落一旦取得，通常不易被對手夾翻；但要同時注意下一回合能走的空格。不要只看目前棋子數。':'當下一手翻得多未必好。比較不同落點會留下哪些空格，以及對手可能如何夾翻；最後才比較實際棋數。'
 };
 return {
  goal:'你執'+labelC(f.player)+'；比對手先把4枚自己的棋連成一線，不論橫、直、斜都可以。',
  controls:'點上方欄號或棋格，棋子會掉到那一欄最低的空格。對手接著落一枚。不能選高處空格直接放棋。',
  success:'你首先在任一方向得到連續4枚同色棋（4枚以上也算）就通關。',
  failure:'對手先連成4枚，或棋架填滿而沒有你先成四連，則未通關；可以免費同盤重試。滿欄不接受新子、不算一手。',
  rules:[f.context,'對手依固定策略選擇最有利的終局勝、平、敗結果；同等結果選最左合法欄。沒有額外倒數或步數限制，不能移動棋子，先四連立刻結束。'],
  demo:'例：一欄最下面已有兩枚棋，在這欄投下一枚，它只能堆在第三格，不會落到更高處或跳過棋子。',
  hint:v==='C15-1'?'先從對手的棋看起：哪一段已連成3枚？還有哪個空缺下一手能被填到？再想自己如何建立連線。':v==='C15-2'?'不必一開始就攻同一條線。若能同時留出兩條下一手可成四連的路，對手一次只投一枚棋。': '斜線的空缺有些還懸在高處。先看每一欄現在最低的可落格，思考需要哪幾個低位先被填起來。'
 };
}
const element=(tag,cls='',text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const button=(text,dataset={})=>{const e=element('button','',text);e.type='button';Object.assign(e.dataset,dataset);return e;};
const pal={math:['#c3d6f1','#6a8aa9'],gear:['#ebc68f','#b79b69'],data:['#90dceb','#5daab9'],mind:['#ceaee8','#886fb0'],learn:['#a1d8ce','#6f9d9d'],arcane:['#deb3f0','#a678a8']};
const CSS=`
.b4ab{--accent:#c8d9d7;--tone:#779a9a;box-sizing:border-box;max-width:100%;border:1px solid #798ba571;border-radius:16px;background:radial-gradient(ellipse at 15% 0%,color-mix(in srgb,var(--accent) 16%,#213247),#152334 64%);color:#eef4f9;padding:.65rem;box-shadow:0 12px 25px #0d152040}
.b4ab *{box-sizing:border-box}.b4ab h3,.b4ab p,.b4ab h4{margin:.2rem 0}.b4ab .title{color:var(--accent);font-size:1.03rem;letter-spacing:.015em;font-weight:800}.b4ab .summary{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem;margin:.4rem 0}.b4ab .pill{display:flex;align-items:center;gap:.3rem;border:1px solid #6c8b9d99;background:#122237;color:#ebf5f8;border-radius:16px;padding:.25rem .55rem;font-size:.82rem;font-variant-numeric:tabular-nums}.b4ab .pill.turn{border-color:#a6e5c7;color:#d4fae4;background:#254b40}.b4ab .pill .disc{width:21px;height:21px;position:relative;font-size:.64rem;line-height:1;transform:none}
.b4ab .arena{display:grid;grid-template-columns:minmax(0,1fr) minmax(110px,154px);gap:.65rem;align-items:start}.b4ab .frame{width:min(100%,420px);margin:auto;padding:8px 8px 6px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--tone) 48%,#2b3b49),#223245 60%);border:1px solid color-mix(in srgb,var(--accent) 65%,#6c8496);box-shadow:inset 0 2px 5px #dbe4ec29,0 7px 16px #0005}
.b4ab .board{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:2px;padding:3px;background:#0a1b1d;box-shadow:inset 0 2px 5px #0009;border-radius:7px;border:1px solid #96b8a45e}.b4ab .board.othello{background:#102c29}.b4ab .board.connect{background:#152d49;padding:5px;gap:3px;border:1px solid #7398b38c}
.b4ab .cell{aspect-ratio:1;min-width:0;min-height:0;position:relative;display:grid;place-items:center;padding:0;border-radius:3px;border:1px solid #6489724d;background:linear-gradient(145deg,#325d4d,#234338);cursor:pointer;color:#e3efe9;font:inherit}.b4ab .cell.conn{border-radius:40%;border:1px solid #5a7b9c;background:radial-gradient(circle,#142032 48%,#2e4b6a 61%,#3c5d79 64%,#213b56 76%);box-shadow:inset 0 3px 4px #001a2b70}.b4ab .cell:focus-visible,.b4ab button:focus-visible{outline:2px solid #fff;outline-offset:1px;z-index:2}.b4ab .cell:disabled{cursor:default;opacity:1}.b4ab .cell.own-last{outline:2px solid #f4d580;outline-offset:-2px;z-index:1}.b4ab .cell.enemy-last{outline:2px dashed #e6a7a4;outline-offset:-2px;z-index:1}.b4ab .cell.win{outline:3px solid #aaf5c7;outline-offset:-3px;background:#347658}.b4ab .cell.loss{outline:3px solid #e7a594;outline-offset:-3px}.b4ab .cell.corner{box-shadow:inset 0 0 0 1px #d5c49788}.b4ab .cell.legal .mark{width:18%;height:18%;min-width:5px;min-height:5px;background:#bde9b8b0;border-radius:50%;box-shadow:0 0 12px #c9f4b2a0}.b4ab .cell.legal:hover{background:#456f58}.b4ab .cell.legal:focus-visible{outline-color:#fae7ac}.b4ab .cell.landing::after{content:'';width:16%;height:16%;position:absolute;border-radius:100%;background:#c4e2f2a0;outline:1px solid #fff5;pointer-events:none}
.b4ab .disc{width:83%;height:83%;aspect-ratio:1;border-radius:100%;box-shadow:0 2px 3px #09141bbf,inset 0 1px 1px #eef6ff70;display:grid;place-items:center;position:absolute;left:auto;top:auto;font-weight:900;flex:none;letter-spacing:.02em;font-size:clamp(.7rem,2.7vw,1.2rem)}.b4ab .disc:after{content:'';position:absolute;width:70%;height:70%;border:1px solid #bac0c437;border-radius:50%}.b4ab .disc.B{background:radial-gradient(circle at 31% 27%,#737c82,#30373e 44%,#10191d 87%);border:1px solid #83959a;color:#e0e6e8}.b4ab .disc.W{background:radial-gradient(circle at 30% 28%,#fffdf5,#e6e2cd 58%,#9f9b8b 95%);border:1px solid #fff6df;color:#223037}.b4ab .disc.X{background:radial-gradient(circle at 28% 25%,#aedfff,#4d9fd3 46%,#24558c 91%);border:1px solid #b1e4ff;color:#f1fbff}.b4ab .disc.O{background:radial-gradient(circle at 28% 25%,#ffe2a9,#df9950 49%,#985735 91%);border:1px solid #ffd5a2;color:#472711}.b4ab .cell.flipped .disc{animation:b4ab-flip .28s ease-out}.b4ab .cell.dropped .disc{animation:b4ab-drop .3s ease-out}.b4ab .cell.dropped.enemy-last .disc{animation-delay:120ms}.b4ab .cell.conn{overflow:hidden}@keyframes b4ab-flip{from{transform:rotateY(85deg);filter:brightness(1.5)}to{transform:rotateY(0);filter:brightness(1)}}@keyframes b4ab-drop{from{transform:translateY(-120%);opacity:.35}to{transform:translateY(0);opacity:1}}
.b4ab .column-row{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;padding:0 6px 5px}.b4ab .column-row button{background:linear-gradient(#536c87,#2a405c);border:1px solid #8ba9c2;color:#fff;border-radius:5px;padding:.35rem 0;min-height:36px;font:700 .82rem system-ui;cursor:pointer;line-height:1.2}.b4ab .column-row button.full{background:#394350;color:#bfbdc1;border-color:#686f75}.b4ab .column-row button:disabled{cursor:default}.b4ab .coordinates{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));padding:0 4px 3px;font-size:.68rem;text-align:center;color:#e6eadb}.b4ab .coord-row{position:absolute;left:2px;top:1px;font-size:.55rem;color:#dfefdf;opacity:.8;pointer-events:none}
.b4ab .side{display:grid;gap:.4rem;align-items:start}.b4ab .side button,.b4ab .reset{border:1px solid #7896ac;border-radius:8px;background:linear-gradient(#49627a,#293f55);color:#edf8ff;min-height:42px;padding:.45rem .55rem;font:700 .83rem system-ui;cursor:pointer}.b4ab .side button.pass.unavailable{background:#293d50;color:#d3dce3;border-color:#8199ac}.b4ab .side button.pass{border-color:#eee1b9;color:#fff4d0;background:linear-gradient(#6a5d46,#3c3a31)}.b4ab .side button:disabled{opacity:.6;cursor:default}.b4ab .legend{padding:.45rem;background:#14273a;border:1px solid #64849b65;border-radius:8px;font-size:.76rem;line-height:1.4;color:#c8e1e8}.b4ab .feedback,.b4ab .recent{padding:.6rem .7rem;background:#102033;border:1px solid #6e8da778;border-radius:9px;margin:.4rem 0 0;font-size:.82rem;line-height:1.5}.b4ab .feedback[data-kind="error"]{border-color:#e5ae85;color:#ffe0bf}.b4ab .feedback[data-kind="ok"]{border-color:#89e0b1;color:#d2fbe4;background:#244d41}.b4ab .recent ol{padding-left:1.3rem;margin:.22rem 0}.b4ab .recent li{padding:.2rem 0;border-bottom:1px solid #314557}.b4ab .recent:empty{display:none}
@media(max-width:620px){.b4ab{padding:.4rem}.b4ab .arena{grid-template-columns:minmax(0,1fr)}.b4ab .side{grid-template-columns:repeat(2,minmax(0,1fr))}.b4ab .legend{grid-column:1/-1}.b4ab .frame{padding:5px;width:min(100%,355px)}.b4ab .board{gap:1px;padding:3px}.b4ab .column-row button{min-height:39px}.b4ab .coordinates{font-size:.64rem}}
@media(orientation:landscape) and (max-height:550px){.b4ab .frame.othello-frame{max-width:min(420px,calc(100vh - 76px))}.b4ab .frame.connect-frame{max-width:min(420px,calc(100vh - 62px))}.b4ab .arena{grid-template-columns:minmax(0,1fr) minmax(105px,140px)}.b4ab .side{grid-template-columns:1fr}.b4ab .column-row button{min-height:32px;padding:.25rem 0}}
@media(prefers-reduced-motion:reduce){.b4ab .disc{animation:none!important}}
`;
const disc=(v,o)=>element('span','disc '+v,o?'':v);
const countPill=(name,v,o,n)=>{const p=element('span','pill');p.append(disc(v,o),document.createTextNode(name+' '+n+' 枚'));return p;};
function mount(key,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config}),o=key.startsWith('C09'),id=o?'C09':'C15',own=f.player,enemy=o?otherO(own):otherC(own),n=o?8:7,rows=o?8:6;
 const host=element('section','b4ab');host.style.setProperty('--accent',pal[f.style][0]);host.style.setProperty('--tone',pal[f.style][1]);const css=element('style');css.textContent=CSS;host.append(css,element('h3','title',f.label));
 const summary=element('div','summary'),arena=element('div','arena'),frame=element('div','frame '+(o?'othello-frame':'connect-frame')),board=element('div','board '+(o?'othello':'connect'));
 board.style.setProperty('--cols',n);board.setAttribute('role','group');board.setAttribute('aria-label',o?'8乘8黑白棋盤':'6列7欄四子棋架');
 const colRow=element('div',o?'coordinates':'column-row');if(o){colRow.style.setProperty('--cols',8);range(8).forEach(c=>colRow.append(element('span','',String(c+1))));}
 else range(7).forEach(c=>{const b=button(String(c+1)+' ↓',{col:String(c)});b.setAttribute('aria-label','投入第'+(c+1)+'欄');colRow.append(b);});
 const cells=range(rows*n).map(i=>{const b=button('',{cell:String(i)});b.className='cell'+(o?'':' conn');board.append(b);return b;});
 frame.append(colRow,board);const side=element('div','side'),retry=button('免費重試',{action:'reset'}),pass=o?button('略過回合',{action:'pass'}):null;
 retry.className='reset';if(pass){pass.className='pass';side.append(pass);}side.append(retry,element('div','legend',o?'● 圓點：目前可以合法落子。實黃框：你上手。虛紅框：對手上手。金細框：角落。':'點欄號或棋格都會投進同一欄最低空格。實黃框：你上手。虛紅框：對手上手。連四時圈出真正連線。'));
 arena.append(frame,side);const note=element('div','feedback'),recent=element('div','recent');note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 host.append(summary,arena,note,recent);container.append(host);let announced=false,lastEventCount=0;
 function render(s){
  if(s.status==='idle')return;
  const turn=s.status==='active'&&!s.paused,animated=s.history.length>lastEventCount;lastEventCount=s.history.length;
  const mine=cellCount(s.board,own),theirs=cellCount(s.board,enemy),legals=o?othelloLegal(s.board,own):connectLegal(s.board);
  summary.replaceChildren(countPill('你｜'+(o?labelO(own):labelC(own)),own,o,mine),countPill('對手｜'+(o?labelO(enemy):labelC(enemy)),enemy,o,theirs),element('span','pill',o?'現在可落 '+legals.length+' 格':'還有 '+legals.length+' 欄'),element('span','pill'+(turn?' turn':''),s.status==='complete'?(s.result.success?'已通關':s.result.draw?'平局':'未通關'):s.paused?'暫停':'輪到你'));
  if(!o)colRow.querySelectorAll('button').forEach((b,c)=>{b.className=legals.includes(c)?'':'full';b.textContent=legals.includes(c)?(c+1)+' ↓':(c+1)+' 滿';b.setAttribute('aria-label',legals.includes(c)?'投入第'+(c+1)+'欄':'第'+(c+1)+'欄已滿');b.disabled=!turn;});
  const flipSet=new Set(o?s.events.flatMap(e=>e.flips??[]):[]);const won=new Set(s.winLines?.flatMap(l=>l.cells)??[]);
  cells.forEach((b,i)=>{
   const v=s.board[i],legal=o?legals.includes(i):false,landing=!o&&v==='.'&&connectDrop(s.board,i%7,own)?.i===i;
   b.className='cell'+(o?'':' conn')+(legal?' legal':'')+(landing?' landing':'')+(o&&[0,7,56,63].includes(i)?' corner':'')+(i===s.lastPlayer?' own-last':'')+(i===s.lastEnemy?' enemy-last':'')+(won.has(i)?s.result?.success?' win':' loss':'')+(animated&&o&&flipSet.has(i)?' flipped':'')+(animated&&!o&&(i===s.lastPlayer||i===s.lastEnemy)?' dropped':'');
   b.replaceChildren();if(v!=='.')b.append(disc(v,o));else if(legal)b.append(element('span','mark'));
   if(i%n===0)b.append(element('span','coord-row',String(Math.floor(i/n)+1)));
   b.setAttribute('aria-label',at(i,n)+'：'+(v==='.'?legal?'可落子':landing?'該欄最低可落空格':'空格':o?labelO(v):labelC(v))+(i===s.lastPlayer?'；你上手':i===s.lastEnemy?'；對手上手':'')+(won.has(i)?'；四連位置':''));
   b.disabled=!turn;
  });
  if(pass){pass.disabled=!turn;pass.textContent=legals.length?'有落點｜不可略過':'無合法落點｜略過';pass.classList.toggle('unavailable',legals.length>0);}
  note.textContent=s.paused?'已暫停，回來仍可繼續原盤。':s.feedback;note.dataset.kind=s.type;
  recent.replaceChildren();
  if(s.history.length){recent.append(element('strong','','最近落子紀錄'));const list=element('ol');for(const e of s.history.slice(-4)){
   const name=e.side===own?'你':'對手',txt=e.type==='pass'?name+'｜沒有合法落點，略過':o?name+'｜'+at(e.i,8)+'，翻 '+e.flips.length+' 枚':name+'｜第'+(e.col+1)+'欄，落到第'+(Math.floor(e.i/7)+1)+'列';list.append(element('li','',txt));}recent.append(list);}
  if(s.status==='complete'&&!announced){announced=true;onResult({success:s.result.success,gameId:id,versionId,academyId,moves:s.moves,draw:s.result.draw});playSound(s.result.success?'success':'failure');}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:id,versionId,academyId,fixtureId:key},onChange:render});
 function reset(){onReset();announced=false;lastEventCount=0;session.reset();}
 function action(a){const before=session.getState();if(!session.dispatch(a))return;const after=session.getState();if(after.status==='complete')return;playSound(after.type==='error'?'error':after.history.length>before.history.length?'interaction':'click');}
 session.listen(host,'click',e=>{const b=e.target.closest('button');if(!b||!host.contains(b))return;if(b.dataset.action==='reset')return reset();if(b.dataset.action==='pass')return action({type:'pass'});if(b.dataset.col!==undefined)return action({type:'drop',col:Number(b.dataset.col)});if(b.dataset.cell!==undefined)return action(o?{type:'place',i:Number(b.dataset.cell)}:{type:'drop',col:Number(b.dataset.cell)%7});});
 session.start();session.bindFocus(document,window);return {dispose(){session.leave();host.remove();},reset,getState:session.getState};
}
const entry=(id,name,versions)=>({id,name,versions:versions.map(([v,n,academies])=>({id:v,name:n,themes:academies.map(academyId=>({academyId,label:fixture(v+':'+academyId).label,playerGuide:guide(v+':'+academyId)}))})),resolveConfig,mount:options=>mount(options.versionId+':'+options.academyId,options)});
export const games=[
 entry('C09','黑白棋',[['C09-1','角邊爭奪',['01','20']],['C09-2','少翻與行動控制',['01','25']]]),
 entry('C15','四子棋',[['C15-1','必要封堵',['17','20']],['C15-2','雙威脅與欄序',['17','26']],['C15-3','斜線支撐',['17','22']]])
];

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>fixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>fixture(key),validate:f=>{
  assertFixtureShape(f,templates);
 const isO=versionId.startsWith('C09-'),size=isO?64:42;if(f.start.length!==size||!f.start.every(v=>(isO?['.','W','B']:['.','X','O']).includes(v))||!(isO?['W','B']:['X','O']).includes(f.player))throw Error('棋盤不合法');
 if(!isO&&f.start.some((v,i)=>v!=='.'&&i<35&&f.start[i+7]==='.'))throw Error('四子棋不可浮空');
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
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guide(key,f));};
