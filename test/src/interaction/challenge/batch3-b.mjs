import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C03, C24 and C26: three independent formal finite puzzle rules. M11 not imported. */
import {createSession} from '../shared/session.mjs';
const clone=x=>structuredClone(x);
const parse=rows=>rows.join('').split('').map(c=>c==='.'?null:c);
const coords=(r,c,w)=>r*w+c;
const rc=(i,w)=>[Math.floor(i/w),i%w];
const spot=(i,w)=>'第'+(Math.floor(i/w)+1)+'列第'+(i%w+1)+'格';
const range=n=>Array.from({length:n},(_,i)=>i);
const coordsToIndices=(cells,w)=>cells.map(([r,c])=>r*w+c);
const defs={S:[[0,0]],H2:[[0,0],[0,1]],H3:[[0,0],[0,1],[0,2]],H4:[[0,0],[0,1],[0,2],[0,3]],H6:range(6).map(c=>[0,c]),V2:[[0,0],[1,0]],V4:range(4).map(r=>[r,0]),O:[[0,0],[0,1],[1,0],[1,1]],L:[[0,0],[1,0],[1,1]]};
const shapes=names=>names.map(type=>({shape:defs[type],type}));
const M={
 'C03-1:07':{rows:6,cols:6,initial:parse(["CBAABD", "BABBDB", "AAEBAC", "ADEDBD", "DEAECE", "ACDDAD"]),queues:[[], [], [], [], [], []],maxMoves:3,target:'A',quota:6,needCross:true,symbols:{A:'水珠',B:'冰霰',C:'薄霧',D:'雲片',E:'風紋'},label:'氣象學院｜兩股水痕相遇',context:'收集氣象樣品盤的水珠；橫直交會同一顆只計一次。三次交換內須安排前置消除。',style:'weather'},
 'C03-1:21':{rows:6,cols:6,initial:parse(["CACBCA", "BCCABB", "CCBACB", "CACBBA", "AABAAC", "ABABBC"]),queues:[[], [], [], [], [], []],maxMoves:3,target:'A',quota:7,needCross:true,symbols:{A:'赤晶',B:'青礦',C:'金晶'},label:'破壺城｜長簷赤晶交會',context:'三次交換內須安排前置消除，同一拍收集七枚赤晶；取現有礦樣，不會憑空合成材料。',style:'alchemy'},
 'C03-2:07':{rows:6,cols:6,initial:parse(["DCBDAB", "ABBADC", "ABDADD", "DCBDBA", "CCBACB", "BDCBCC"]),queues:[["B", "B", "C", "B"], ["C", "D", "B", "D"], ["C", "B", "B"], ["D", "A", "D", "D"], ["C", "D", "A"], ["D", "D", "B"]],maxMoves:3,chain:[{symbol:'B',quota:3},{symbol:'A',quota:3}],symbols:{A:'清水滴',B:'冷冰霰',C:'霧珠',D:'雲片'},label:'氣象學院｜冰霰落後水滴接力',context:'各欄固定補件依實際欄頭次序落入；先創造合適局勢，再讓冷冰霰與清水滴在同一手連鎖。',style:'weather'},
 'C03-2:21':{rows:6,cols:6,initial:parse(["ABBABB", "ABBACB", "BCCBCC", "ABABBA", "BAACAA", "ACBBAB"]),queues:[["B", "B", "C", "C"], ["C", "A", "A"], ["B", "A", "C", "C"], ["B", "B", "B", "B"], ["C", "A", "B"], ["B", "C"]],maxMoves:3,chain:[{symbol:'A',quota:3},{symbol:'C',quota:3}],symbols:{A:'赤晶',B:'青礦',C:'金晶'},label:'破壺城｜赤晶與金晶接力',context:'以本盤固定礦樣安排連鎖；先消赤晶，下一拍消金晶。補件不會隨機改變。',style:'alchemy'}
};
const P={
 'C24-1:04':{cols:5,rows:5,initial:[0,1,2,5,6,7],groups:[shapes(['H2','H2','V2']),shapes(['H4','V2','L'])],quota:4,label:'空間學院｜替大衣櫃空出四條路',context:'標本模型盤上，滿整列或欄的格片會一起清出。這是展示模型，不任意改變真實空間。',style:'space',piece:'模型片'},
 'C24-1:05':{cols:6,rows:6,initial:[],groups:[shapes(['O','O','H4']),shapes(['H6','V4','V4']),shapes(['V2','V2','H6'])],quota:5,label:'千肩原｜岩棚空盤接力',context:'六格岩片盤初始全空，第一組是兩塊方板與一塊長板，用有限試樣拼出至少五條滿線；前一組留下的岩片能當下組鋪墊。',style:'earth',piece:'岩片'},
 'C24-2:39':{cols:4,rows:4,initial:[0,1,2,4,5,6,10,14],groups:[shapes(['V2','O','S']),shapes(['S','S','S'])],requirements:[{rowsMin:2},{colsMin:1}],label:'遺座鄉｜先留地方給大板',context:'展示盤第3直欄起初就滿了，但要等你合法放下一片後才一起清掉。第一組清兩條橫列，第二組清一條直欄；每片都要用完。',style:'relic',piece:'托板'},
 'C24-2:04':{cols:6,rows:6,initial:coordsToIndices([[2,3],[2,4],[2,5],[3,2],[4,2],[5,2],[4,0],[4,1],[4,3],[4,5],[0,4],[1,4],[3,4],[5,4]],6),groups:[shapes(['H2','V2','S']),shapes(['S','S','S'])],requirements:[{pair:[2,2]},{pair:[4,4]}],label:'空間學院｜帽子樣品的十字洞',context:'兩組片要完成兩次不同的指定交叉，第3列及第3欄先一起滿，第5列及第5欄再一起滿，並用完所有片。',style:'space',piece:'帽模片'}
};
const piece=(cells,air=[])=>({shape:cells,air});
const region=(rows,cols,holes=[],high=[])=>({rows,cols,holes,high});
const C={
 'C26-1:05':{regions:[region(4,4,[5,9])],pieces:[piece([[0,0],[0,1],[0,2],[1,0]]),piece([[0,0],[1,0],[1,1],[1,2]]),piece([[0,1],[1,1],[1,0]]),piece([[0,0],[0,1],[1,1]])],label:'千肩原｜碎石幕中央裂開',context:'兩個洞留空，四塊實材岩片要把其餘14格拼滿；可轉不可翻面。',style:'earth',piece:'岩幕片'},
 'C26-1:33':{regions:[region(4,4,[5],[5])],pieces:[piece([[0,0],[0,2]],[[0,1]]),piece(defs.H4),piece([[0,0],[1,0],[2,0]]),piece(defs.O),piece(defs.V2)],label:'厚塗岩階｜高光跨橋鑲嵌',context:'一個凸起高光格不能蓋住。拱橋拼片兩腳著地，中間的拱身只可跨過凸高光，不算占格。其餘低地要填滿。',style:'art',piece:'鑲嵌片'},
 'C26-2:05':{regions:[region(2,3),region(2,4)],pieces:[piece([[0,0],[0,1],[1,0]]),piece([[0,0],[0,1],[1,0]]),piece(defs.O),piece(defs.O)],label:'千肩原｜兩塊岩凳分到哪一邊',context:'兩個不相接的實物展示框，左6格、右8格，所有岩片可分配到任一框，但同片不可跨框。',style:'earth',piece:'岩凳片'},
 'C26-2:28':{regions:[region(3,3,[4]),region(3,3)],pieces:[piece([[0,0],[0,1],[0,2],[1,0]]),piece([[0,2],[1,0],[1,1],[1,2]]),piece([[0,0],[0,1],[1,0]]),piece([[0,1],[1,0],[1,1]]),piece(defs.H3)],label:'歷史學院｜兩張餐墊分開賣',context:'兩組現有墊片需分配在左8格有洞、右9格完整餐墊框，不能跨框也不能鏡射翻面。',style:'history',piece:'墊片'}
};
export const fixtureKeys=Object.freeze([...Object.keys(M),...Object.keys(P),...Object.keys(C)]);
export function fixture(key){let f=M[key]??P[key]??C[key];if(!f)throw Error('未知題材 '+key);return clone(f);}
const active=s=>s.status==='active';
const fail=(s,feedback)=>({...s,status:'complete',result:{success:false},feedback,type:'error'});
const win=(s,feedback)=>({...s,status:'complete',result:{success:true},feedback,type:'ok'});
const feedback=(s,text,type='info')=>({...s,feedback:text,type});
const validIndex=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const adjacent=(i,j,cols)=>{const [a,b]=rc(i,cols),[c,d]=rc(j,cols);return Math.abs(a-c)+Math.abs(b-d)===1;};
export function findMatches(board,rows,cols){
 const lines=[],union=new Set();
 for(let axis of ['h','v'])for(let x=0;x<(axis==='h'?rows:cols);x++){
  const line=range(axis==='h'?cols:rows).map(y=>axis==='h'?x*cols+y:y*cols+x);let start=0;
  while(start<line.length){const symbol=board[line[start]];let end=start+1;while(end<line.length&&board[line[end]]===symbol)end++;
   if(symbol&&end-start>=3){const cells=line.slice(start,end);lines.push({axis,line:x,symbol,cells});cells.forEach(i=>union.add(i));}start=end;
  }
 }
 return {lines,indices:[...union].sort((a,b)=>a-b)};
}
export function dropAndFill(board,queues,rows,cols){
 const b=Array(board.length).fill(null),q=clone(queues),inserted=[];
 for(let c=0;c<cols;c++){let r=rows-1;for(let from=rows-1;from>=0;from--){const v=board[from*cols+c];if(v)b[r--*cols+c]=v;}
  while(r>=0&&q[c].length){const i=r--*cols+c;b[i]=q[c].shift();inserted.push(i);}
 }
 return {board:b,queues:q,inserted};
}
function swap(board,i,j){const b=[...board];[b[i],b[j]]=[b[j],b[i]];return b;}
export function legalSwaps(f,board){const result=[];for(let i=0;i<board.length;i++){if(!board[i])continue;for(const j of [i+1,i+f.cols])if(validIndex(j,board.length)&&adjacent(i,j,f.cols)&&board[j]&&board[i]!==board[j]&&findMatches(swap(board,i,j),f.rows,f.cols).indices.length)result.push([i,j]);}return result;}
const crossed=(lines,symbol)=>lines.some(l=>l.axis==='h'&&l.symbol===symbol&&lines.some(v=>v.axis==='v'&&v.symbol===symbol&&l.cells.some(i=>v.cells.includes(i))));
const countBy=(b,indices)=>{const result={};for(const i of indices)result[b[i]]=(result[b[i]]??0)+1;return result;};
export function resolveSwap(f,board,queues,i,j){
 if(!validIndex(i,board.length)||!validIndex(j,board.length)||!board[i]||!board[j]||!adjacent(i,j,f.cols)||board[i]===board[j])return null;
 let b=swap(board,i,j),q=clone(queues),rounds=[],achieved=false;
 for(;;){
  const match=findMatches(b,f.rows,f.cols);if(!match.indices.length)break;
  const by=countBy(b,match.indices);const before=[...b];
  const cleared=b.map((v,p)=>match.indices.includes(p)?null:v);
  const dropped=dropAndFill(cleared,q,f.rows,f.cols);b=dropped.board;q=dropped.queues;
  rounds.push({...match,by,before,after:[...b],inserted:dropped.inserted});
  if(f.chain){achieved=rounds.length>=f.chain.length&&f.chain.every((g,k)=> (rounds[k].by[g.symbol]??0)>=g.quota);}
  else{const cross=crossed(match.lines,f.target);achieved=(by[f.target]??0)>=f.quota&&(!f.needCross||cross);}
  // Original C03-2 ends when the specified chain has occurred; no extra needless third phase.
  if(achieved)break;
 }
 return rounds.length?{board:b,queues:q,rounds,achieved}:null;
}
export function initialMatch(f){return {board:[...f.initial],queues:clone(f.queues),selected:null,moves:0,lastRounds:[],lastSwap:[],best:0,status:'active',type:'info',feedback:'先點一枚物件，再點與它相鄰的另一枚交換。'};}
export function reduceMatch(f,s,a){
 if(!active(s)||a.type!=='cell'||!validIndex(a.i,s.board.length))return s;
 const i=a.i;if(!s.board[i])return feedback(s,spot(i,f.cols)+'是空格，無物件可交換。','error');
 if(s.selected===null)return {...feedback(s,'已選擇'+f.symbols[s.board[i]]+'（'+spot(i,f.cols)+'），再點一格相鄰物件。'),selected:i};
 if(s.selected===i)return {...feedback(s,'已取消選擇。'),selected:null};
 const j=s.selected;
 if(!adjacent(i,j,f.cols))return {...feedback(s,'兩格不相鄰，已改選'+spot(i,f.cols)+'；只有上下左右相鄰格可以交換。','error'),selected:i};
 const resolved=resolveSwap(f,s.board,s.queues,j,i);
 if(!resolved)return {...feedback(s,spot(j,f.cols)+'與'+spot(i,f.cols)+'交換不形成三連，原盤保留、不消耗交換額。','error'),selected:null,lastSwap:[j,i],lastRounds:[]};
 const best=f.chain?Math.max(s.best,resolved.rounds.length):Math.max(s.best,...resolved.rounds.map(r=>r.by[f.target]??0));
 let next={...s,...resolved,selected:null,moves:s.moves+1,lastRounds:resolved.rounds,lastSwap:[j,i],best,feedback:'有效交換，實際連鎖 '+resolved.rounds.length+' 拍。',type:'info'};
 if(resolved.achieved)return win(next,'成功！'+(f.chain?'同一手接續出現指定的消除拍。':'同一拍橫直相交，目標物件消除數已達標。'));
 if(next.moves>=f.maxMoves)return fail(next,'失敗：合法交換額已用完，'+(f.chain?'未發生指定兩拍的連鎖。':'同一拍未達指定物件數及橫直條件。')+'最後盤面及消除紀錄保留，可免費重試。');
 if(!legalSwaps(f,next.board).length)return fail(next,'失敗：目前沒有相鄰交換能形成三連，且尚未達成目標。保留盤面，可免費重試。');
 return next;
}
export function fullLines(board,rows,cols){
 const horizontal=range(rows).filter(r=>range(cols).every(c=>board[r*cols+c]!==null));
 const vertical=range(cols).filter(c=>range(rows).every(r=>board[r*cols+c]!==null));
 const cells=new Set();horizontal.forEach(r=>range(cols).forEach(c=>cells.add(r*cols+c)));vertical.forEach(c=>range(rows).forEach(r=>cells.add(r*cols+c)));
 return {horizontal,vertical,cells:[...cells].sort((a,b)=>a-b)};
}
function placedCells(shape,anchor,rows,cols){if(!validIndex(anchor,rows*cols))return null;const [r,c]=rc(anchor,cols);const list=shape.map(([dy,dx])=>[r+dy,c+dx]);if(list.some(([y,x])=>y<0||x<0||y>=rows||x>=cols))return null;return list.map(([y,x])=>y*cols+x);}
export function checkLinePlacement(f,s,index,anchor){
 if(!validIndex(index,f.groups[s.group].length)||s.used.includes(index))return {ok:false,why:'這一片已用完或不存在。'};
 const cells=placedCells(f.groups[s.group][index].shape,anchor,f.rows,f.cols);if(!cells)return {ok:false,why:'拼片會超出盤面邊界，請換位置。'};
 const collision=cells.find(i=>s.board[i]!==null);if(collision!==undefined)return {ok:false,why:'拼片會壓到'+spot(collision,f.cols)+'已有的格片。'};
 return {ok:true,cells};
}
export function legalLinePlacement(f,s){for(let p=0;p<f.groups[s.group].length;p++)if(!s.used.includes(p))for(let i=0;i<s.board.length;i++)if(checkLinePlacement(f,s,p,i).ok)return true;return false;}
const roundCondition=(rq,state)=>!rq||((state.roundRows>= (rq.rowsMin??0))&&(state.roundCols>=(rq.colsMin??0))&&(!rq.pair||state.roundPair));
export function initialLines(f){return {board:range(f.rows*f.cols).map(i=>f.initial.includes(i)?'base':null),group:0,used:[],selected:0,moves:0,totalRows:0,totalCols:0,roundRows:0,roundCols:0,roundPair:false,roundHistory:[],lastClear:{horizontal:[],vertical:[],cells:[]},status:'active',type:'info',feedback:'選一片拼片，再點盤面左上角落點。'};}
export function reduceLines(f,s,a){
 if(!active(s))return s;
 if(a.type==='select'){if(!validIndex(a.p,f.groups[s.group].length)||s.used.includes(a.p))return feedback(s,'這片已使用，請選仍在托盤上的拼片。','error');return {...feedback(s,'已選拼片 '+String.fromCharCode(65+a.p)+'。點盤面要放它左上角的位置。'),selected:a.p};}
 if(a.type!=='place'||!validIndex(a.i,s.board.length))return s;
 const test=checkLinePlacement(f,s,s.selected,a.i);if(!test.ok)return feedback(s,test.why,'error');
 const board=[...s.board];const tag='p'+s.group+'-'+s.selected;test.cells.forEach(i=>board[i]=tag);
 const clear=fullLines(board,f.rows,f.cols);clear.cells.forEach(i=>board[i]=null);
 const used=[...s.used,s.selected],rq=f.requirements?.[s.group];
 let next={...s,board,used,moves:s.moves+1,lastClear:clear,lastPlaced:test.cells,totalRows:s.totalRows+clear.horizontal.length,totalCols:s.totalCols+clear.vertical.length,roundRows:s.roundRows+clear.horizontal.length,roundCols:s.roundCols+clear.vertical.length,roundPair:s.roundPair||!!rq?.pair&&clear.horizontal.includes(rq.pair[0])&&clear.vertical.includes(rq.pair[1]),feedback:'已放入拼片 '+String.fromCharCode(65+s.selected)+'。'+(clear.cells.length?' 同拍清 '+clear.horizontal.length+' 橫、'+clear.vertical.length+' 直，共 '+clear.cells.length+' 個不重複格。':' 尚未滿線。'),type:'info'};
 if(f.quota&&next.totalRows+next.totalCols>=f.quota)return win(next,'成功！累計 '+(next.totalRows+next.totalCols)+' 條線，達到目標即可收。');
 if(used.length===f.groups[s.group].length){
  if(!roundCondition(rq,next))return fail(next,'失敗：這組拼片都用完了，但第'+(s.group+1)+'輪指定清線條件尚未達成。盤面保留，可免費重試。');
  const roundHistory=[...s.roundHistory,{rows:next.roundRows,cols:next.roundCols,pair:next.roundPair}];
  if(s.group===f.groups.length-1)return f.requirements?win({...next,roundHistory},'成功！每輪指定清線達成，所有拼片都已用完。'):fail({...next,roundHistory},'失敗：有限拼片已全用，但累計清線未達目標。保留盤面，免費重試。');
  next={...next,roundHistory,group:s.group+1,used:[],selected:0,roundRows:0,roundCols:0,roundPair:false,feedback:next.feedback+' 下一組已到，盤面照原樣保留。'};
 }else next.selected=range(f.groups[s.group].length).find(i=>!used.includes(i));
 if(!legalLinePlacement(f,next))return fail(next,'失敗：這組剩餘拼片都沒有合法落點，尚未達標。可看保留的盤面，免費重試。');
 return next;
}
function normalized(shape,air=[]){const all=[...shape,...air],minR=Math.min(...all.map(p=>p[0])),minC=Math.min(...all.map(p=>p[1]));return {shape:shape.map(([r,c])=>[r-minR,c-minC]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),air:air.map(([r,c])=>[r-minR,c-minC]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};}
export function rotatePiece(p,t){let n=normalized(p.shape,p.air??[]);for(let i=0;i<(t%4+4)%4;i++)n=normalized(n.shape.map(([r,c])=>[c,-r]),n.air.map(([r,c])=>[c,-r]));return n;}
export function initialCover(f){return {placements:f.pieces.map(()=>null),turns:f.pieces.map(()=>0),selected:0,moves:0,status:'active',type:'info',feedback:'選一片，再點其左上角要放的位置。可旋轉90°，不可翻面；已放置拼片可取回。'};}
export function getCoverage(f,s){const boards=f.regions.map(r=>Array(r.rows*r.cols).fill(null)),bridges=f.regions.map(()=>[]);
 for(let i=0;i<s.placements.length;i++){const p=s.placements[i];if(!p)continue;p.cells.forEach(c=>boards[p.zone][c]=i);p.air.forEach(c=>bridges[p.zone].push({cell:c,piece:i}));}
 return {boards,bridges};
}
export function checkCoverPlacement(f,s,which,zone,anchor,turn=s.turns[which]){
 if(!validIndex(which,f.pieces.length)||!validIndex(zone,f.regions.length))return {ok:false,why:'找不到指定拼片或區域。'};
 if(s.placements[which])return {ok:false,why:'這片還在盤面上，先取回再重新放。'};
 const r=f.regions[zone],piece=rotatePiece(f.pieces[which],turn),cells=placedCells(piece.shape,anchor,r.rows,r.cols),air=piece.air.length?placedCells(piece.air,anchor,r.rows,r.cols):[];
 if(!cells||!air)return {ok:false,why:'拼片超出這個區域邊界，不能跨區或壓出盤面。'};
 const bad=cells.find(i=>r.holes.includes(i));if(bad!==undefined)return {ok:false,why:'實體格腳會蓋到'+spot(bad,r.cols)+'禁區／洞，這裡必須留空。'};
 if(air.some(i=>!r.high.includes(i)))return {ok:false,why:'跨橋片中間拱身必須跨過高光障礙；不能蓋普通有效格。'};
 const boards=getCoverage(f,s),collision=cells.find(i=>boards.boards[zone][i]!==null);
 if(collision!==undefined)return {ok:false,why:'會重疊到'+spot(collision,r.cols)+'已放置的拼片。'};
 if(air.some(i=>boards.bridges[zone].some(x=>x.cell===i)))return {ok:false,why:'此高光格已有另一段橋身。'};
 return {ok:true,cells,air,zone,anchor,turn};
}
export function coverGoals(f,s){
 const boards=getCoverage(f,s).boards;const counts=f.regions.map((r,i)=>({filled:boards[i].filter(v=>v!==null).length,need:r.rows*r.cols-r.holes.length}));return {counts,allUsed:s.placements.every(Boolean),complete:s.placements.every(Boolean)&&counts.every(c=>c.filled===c.need)};
}
export function reduceCover(f,s,a){
 if(!active(s))return s;
 if(a.type==='select'&&validIndex(a.p,f.pieces.length))return {...feedback(s,'已選拼片 '+String.fromCharCode(65+a.p)+(s.placements[a.p]?'；它已放在盤中，可先取回。':'；可旋轉或放置。')),selected:a.p};
 const selected=s.selected;
 if(a.type==='rotate'){
  if(s.placements[selected])return feedback(s,'請先取回已放置的拼片，再旋轉。','error');
  const turns=[...s.turns];turns[selected]=(turns[selected]+1)%4;return {...feedback(s,'拼片 '+String.fromCharCode(65+selected)+' 已順時針轉90°。'),turns};
 }
 if(a.type==='take'){
  if(!s.placements[selected])return feedback(s,'這片仍在托盤，不需要取回。','error');
  const placements=[...s.placements];placements[selected]=null;return {...feedback(s,'已取回拼片 '+String.fromCharCode(65+selected)+'。可轉向或換區擺放。'),placements,moves:s.moves+1};
 }
 if(a.type!=='place')return s;
 const test=checkCoverPlacement(f,s,selected,a.zone,a.i);if(!test.ok)return feedback(s,test.why,'error');
 const placements=[...s.placements];placements[selected]={zone:test.zone,anchor:a.i,turn:test.turn,cells:test.cells,air:test.air};
 const next={...s,placements,lastPiece:selected,moves:s.moves+1,feedback:'已把拼片 '+String.fromCharCode(65+selected)+' 放進'+(f.regions.length>1?'第'+(a.zone+1)+'區':'展示框')+'。'+(test.air.length?'跨橋兩端著地，中間高光格沒有被占用。':''),type:'info'};
 if(coverGoals(f,next).complete)return win(next,'成功！每個有效格恰好填滿、洞及禁區保留，所有拼片都已使用。');
 next.selected=range(f.pieces.length).find(i=>!placements[i])??selected;return next;
}
export function makePrototype(key,config){ const f=config??fixture(key),family=key.slice(0,3);return {kind:'challenge',canPause:true,initial:()=>family==='C03'?initialMatch(f):family==='C24'?initialLines(f):initialCover(f),reduce:(s,a)=>family==='C03'?reduceMatch(f,s,a):family==='C24'?reduceLines(f,s,a):reduceCover(f,s,a)};}
const guide=(key,config)=>{
 const f=config??fixture(key),family=key.slice(0,3);
 if(family==='C03'){
  const goal=f.chain?'同一次交換後連續兩拍：第一拍至少消 '+f.chain[0].quota+' 枚'+f.symbols[f.chain[0].symbol]+'，第二拍至少消 '+f.chain[1].quota+' 枚'+f.symbols[f.chain[1].symbol]+'。':'在同一拍消除至少 '+f.quota+' 枚'+f.symbols[f.target]+'，而且其中有橫、直真正交會的同符長線。';
  return {goal,controls:'點選兩個上下或左右相鄰物件交換；排成至少3個相同符號連線才算有效交換。不符合會復原。一拍是同時消除一次；掉下來再連成線，就算下一拍。',success:goal.replace(/。$/,'')+'；最多 '+f.maxMoves+' 次有效交換。',failure:'沒有匹配的交換不計額。交換額耗盡，或無任何合法交換而還沒達標，才算失敗；可免費同盤重試。',rules:[f.context,'同一拍所有相同符號的橫直三連以上一起消除；兩線共享的那格只算一次。消除後每欄向底部落下，仍有固定補件才從低處空格依序補；補件用完空格保留。',f.chain?'落定後再檢查下一拍，兩拍須來自同一次交換。各欄的固定供應就在盤面上方公開，不能隨機補件。':'橫直同色線要至少有一格實際交會；這題沒有補件，留意有效交換額。'],demo:'例：A、A、B、A 同列，若能交換其中的 B 讓三個以上 A 相連才算有效手；橫線3、直線3共享一格時共消5枚，而非6枚。',hint:f.chain?'看盤面欄頭等待補入的圖示。想想哪一欄先消掉，落下和補件後可能接成另一條線。':'盤面找橫線和直線差一枚的交會處。只看顏色不夠，符號相同才算，交會格不會重複計數。'};
 }
 if(family==='C24'){
  const requirements=f.requirements?.map((r,i)=>'第'+(i+1)+'組：'+(r.pair?'同一手清第'+(r.pair[0]+1)+'橫列和第'+(r.pair[1]+1)+'直欄':(r.rowsMin?'清至少 '+r.rowsMin+' 橫列':'')+(r.colsMin?'清至少 '+r.colsMin+' 直欄':''))).join('；');
  return {goal:f.quota?'使用有限'+f.piece+'累計清掉 '+f.quota+' 條橫／直滿線。':requirements+'，所有拼片全用。',controls:'先選托盤的拼片，再點盤面要放它外框左上角的位置。拼片方向固定、只能填空格。',success:f.quota?'任何合法次序累計 '+f.quota+' 條線即通關，可提前收，不必用完餘件。':requirements+'；各組所有片均須合法放完。',failure:'沒有合法落點、有限拼片全用仍沒達標，或指定輪的拼片用完且該輪條件未達，會失敗。可以免費重試同一盤，無倒數或額外步額。',rules:[f.context,'每次放片後，先找全盤所有滿的橫列及直欄，再同時清掉。橫直都滿算兩條，但交會的格只清一次。每組片用完才給下一組，原盤保留。未來組拼片在托盤下方公開。','拼片不可旋轉。放置越界或重疊不計手，不扣片。'],demo:'例如一橫列和一直欄都在交會格差一格，放入最後一格後兩條線同時清除。',hint:'觀察缺洞形狀，先留能擺大拼片的區域；前一輪留下的拼片也可幫助下一輪。'+(f.requirements?'每組的指定方向不同，不要只盯著已經達成的線數。':'清滿一線能騰出空間，但不要把所有空地切成小碎格。')};
 }
 const total=f.regions.reduce((t,r)=>t+r.rows*r.cols-r.holes.length,0),multi=f.regions.length>1,bridge=f.pieces.some(p=>p.air.length);
 return {goal:'將全部有限'+f.piece+'恰好填滿'+(multi?'兩個分離的區域':'有效框')+'的 '+total+' 格。洞與禁區要留空。'+(bridge?'跨橋片兩腳著地、拱身要跨凸高光。':''),controls:'點選拼片，按「轉90°」選方向，再點它外框左上角要放的位置。已放片可選後按「取回本片」重放。',success:'每個能填的格子都填滿，沒有拼片重疊或壓進禁區，全部拼片都已放好。'+(multi?'單片不可跨框。':'')+(bridge?'橋身只跨高光障礙，不占它底下的格。':''),failure:'沒有倒數、步數限制、永久失敗；重疊、出界或禁區放置會拒絕。可取回已放片反覆調整、免費重試。',rules:[f.context,'所有片可四向旋轉，但不可鏡射翻面。以拼片最小外框左上角作為落點，即使外框左上角本身不著地也可點。',multi?'各區大小不同，任一片可嘗試任一區；只要當下合法便能放，不會由系統替玩家猜正確分配。':'洞不算需要填滿的格。'],demo:'例如 L 形三格片，左上定位框只有三格實體；缺的第四格不占盤面。',hint:multi?'先比較兩區還缺多少格與未用片的格數、形狀；不必照固定次序，自由調整組合。':bridge?'注意橋身與兩腳不是同一塊著地面，凸高光本身不能被填掉；先確認周圍是否留有足夠的腳位。':'看看邊角與狹窄缺口，較大的片通常需要連續空位；如果剩下的形狀不合，可以取回前片再轉向。'};
};
const palette={weather:['#89d3ff','#b5ebdf'],alchemy:['#c4a5f8','#d6ce81'],space:['#bdb3f5','#96e0e9'],earth:['#d9b380','#9ddcc2'],relic:['#c8b289','#8bceb8'],art:['#e7b3d5','#f1d48f'],history:['#c6cca5','#d7a889']};
const colors=['#5bb2d6','#b68be7','#e0ae64','#82c3a4','#e78591','#8c9fe7','#bdbd66','#cf9cbc','#98bfd1'];
const glyphs={A:'◆',B:'●',C:'✦',D:'⬟',E:'▲'};
const ca=v=>colors[(v.charCodeAt(0)-65)%colors.length]??colors[0];
const colorForTag=v=>v==='base'?'#8b9ca8':colors[(Number(v.split('-')[0]?.slice(1)||0)*3+Number(v.split('-')[1]||0))%colors.length];
const el=(tag,cls='',text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,attr={})=>{const b=el('button','',text);b.type='button';Object.assign(b.dataset,attr);return b;};
const CSS=`
.b3b{box-sizing:border-box;--accent:#a8dceb;color:#f2f7fa;border-radius:16px;border:1px solid #6c879f99;background:radial-gradient(ellipse at 20% 0%,color-mix(in srgb,var(--accent) 17%,#182b40),#152333 60%);padding:.65rem;max-width:100%;box-shadow:0 10px 24px #10172340}
.b3b *{box-sizing:border-box}.b3b h3,.b3b h4,.b3b p{margin:.2rem 0}.b3b .b3b-title{color:var(--accent);font-size:1rem;font-weight:800;letter-spacing:.02em}.b3b .b3b-summary{display:flex;flex-wrap:wrap;gap:.22rem;margin:.45rem 0}.b3b .pill{background:#101e2f;border:1px solid #8ba6b875;border-radius:14px;padding:.26rem .55rem;font-size:.8rem;line-height:1.25}.b3b .pill.good{border-color:#95dfb7;color:#c6f7d9;background:#214738}.b3b .b3b-play{display:grid;grid-template-columns:minmax(0,1fr) minmax(122px,185px);gap:.55rem;align-items:start}.b3b .b3b-play.match{grid-template-columns:1fr}.b3b .b3b-desk{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}.b3b .b3b-desk button,.b3b .b3b-reset{border-radius:8px;background:linear-gradient(#46617b,#253d52);border:1px solid #7796aa;color:#eff6fa;min-height:42px;padding:.4rem .65rem;font:600 .86rem system-ui;cursor:pointer}
.b3b button:focus-visible{outline:2px solid white;outline-offset:2px}.b3b button:disabled{opacity:.55;cursor:default}.b3b .b3b-reset{margin:.35rem 0;min-width:100px}.b3b .b3b-board{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:3px;padding:5px;background:#0c1623;box-shadow:inset 0 0 12px #0008;border:1px solid #7996a7a8;border-radius:10px;width:min(100%,405px);margin:auto;position:relative}.b3b .b3b-cell{aspect-ratio:1;min-width:0;min-height:0;position:relative;display:grid;place-items:center;background:linear-gradient(145deg,#33485b,#27394c);border:1px solid #63839b6e;color:#dce8ed;border-radius:7px;padding:0;font:inherit;overflow:hidden;cursor:pointer}
.b3b .b3b-cell:disabled{opacity:1;cursor:default}.b3b .b3b-cell.empty{background:linear-gradient(140deg,#243548,#1c2c3c)}.b3b .b3b-cell.selected{outline:2px solid #fff;z-index:2}.b3b .b3b-cell.last-swap{border-color:#f2d58a}.b3b .b3b-cell.target-line{box-shadow:inset 0 0 0 1.5px #f2ca7e}.b3b .b3b-cell.sigil{background:radial-gradient(ellipse at 45% 35%,color-mix(in srgb,var(--gem) 43%,#293d54),#142135 78%);border-color:color-mix(in srgb,var(--gem) 60%,#416173)}.b3b .gem-svg{width:76%;height:76%;filter:drop-shadow(0 2px 3px #0009)}.b3b .symbol-id{position:absolute;left:3px;bottom:2px;font-size:.65rem;font-weight:bold;color:#fff;background:#10212bd9;padding:1px 4px;border-radius:3px}
.b3b .b3b-cell.covered{background:linear-gradient(142deg,color-mix(in srgb,var(--gem) 58%,#283748),color-mix(in srgb,var(--gem) 30%,#223448));border-color:var(--gem);box-shadow:inset 0 0 0 1px #fff2}.b3b .piece-mark{font-size:clamp(.8rem,4vw,1.35rem);font-weight:900;color:#f8fafc;text-shadow:0 1px 4px #161620}.b3b .b3b-cell.hole{background:repeating-linear-gradient(135deg,#151e2a 0 8px,#303744 8px 12px);border:1px dashed #b4a58c;color:#c4b6a4;font-size:.72rem}.b3b .b3b-cell.high{background:radial-gradient(circle,#ffe7ac 0 7%,#a98b4f 8% 24%,#2d3138 25% 42%,#282d35);color:#fff5d4}.b3b .b3b-cell.bridge-air::after{content:'⌒';position:absolute;top:3%;left:0;right:0;color:#fadcf0;font-size:2rem;line-height:1.1;text-shadow:0 1px 5px #111;pointer-events:none}.b3b .b3b-cell.clear{animation:b3b-glow .5s ease-out;box-shadow:inset 0 0 0 2px #e9d388}.b3b .b3b-cell.placed{animation:b3b-appear .22s ease-out}.b3b .b3b-cell.preview{outline:2px dashed #fbe2a1;outline-offset:-3px;background:linear-gradient(140deg,#5d6249,#334355)}.b3b .b3b-cell.preview-bad{outline:2px solid #f19a93;outline-offset:-3px}@keyframes b3b-glow{from{background:#f6d385;box-shadow:0 0 12px #ffe18b}to{filter:brightness(1)}}@keyframes b3b-appear{from{transform:scale(.86)}to{transform:scale(1)}}
.b3b .b3b-regions{display:flex;gap:.5rem;align-items:start;justify-content:center;flex-wrap:wrap}.b3b .b3b-region{width:min(100%,var(--region-w,405px));min-width:0;flex:1 1 0}.b3b .b3b-region h4{text-align:center;font-size:.84rem;color:#d3e2ee}.b3b .b3b-tray{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem;align-items:start}.b3b .b3b-piece{min-width:0;padding:.28rem .25rem;display:flex;flex-direction:column;align-items:center;gap:.2rem;border:1px solid #7395ab;border-radius:8px;min-height:76px;background:#23364a;color:#fff;cursor:pointer;font:600 .73rem system-ui;line-height:1.15}.b3b .b3b-piece.active{border-color:#fff2bb;outline:2px solid #fff2bb77;background:#3a4653}.b3b .b3b-piece.used{background:#253a36;border-color:#79bd9e}.b3b .b3b-mini{display:grid;grid-template-columns:repeat(var(--cols),var(--miniSize,12px));gap:2px;align-content:center;justify-content:center;margin:1px auto;position:relative}.b3b .b3b-mini span{display:block;width:var(--miniSize,12px);height:var(--miniSize,12px);border-radius:2px;background:transparent;border:1px solid #52667455}.b3b .b3b-mini span.solid{background:var(--gem);border-color:#f4fafc95}.b3b .b3b-mini span.air{border:1px dashed #f7cbe9;background:#f7cbe91a}.b3b .b3b-mini .origin{outline:1px solid #fff5cb;outline-offset:1px}
.b3b .b3b-text,.b3b .b3b-feedback,.b3b .b3b-events{padding:.55rem .65rem;background:#101d2c;border:1px solid #68849a75;border-radius:9px;margin:.4rem 0 0;font-size:.82rem;line-height:1.45}.b3b .b3b-feedback[data-kind="error"]{border-color:#daaa7a;color:#ffe0ba}.b3b .b3b-feedback[data-kind="ok"]{border-color:#89dfae;color:#c4f2d4;background:#204638}.b3b .b3b-legend{display:flex;gap:.5rem;flex-wrap:wrap;font-size:.8rem}.b3b .b3b-legend span{white-space:nowrap}.b3b .b3b-queues{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.3rem}.b3b .b3b-queues span{border:1px solid #6587a06b;border-radius:5px;padding:.22rem .4rem;background:#253347}
.b3b .b3b-events:empty{display:none}.b3b .b3b-rounds{display:flex;gap:.45rem;flex-wrap:wrap}.b3b .b3b-round{flex:1 1 110px;min-width:105px;max-width:210px;background:#1c2e42;border-radius:5px;padding:.35rem}.b3b .b3b-round strong{display:block;color:#e1d39c}.b3b .b3b-round-grid{display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:2px;margin:.28rem 0;max-width:125px}.b3b .b3b-round-grid span{display:grid;place-items:center;aspect-ratio:1;line-height:1;font-size:.65rem;border:1px solid #4d657d;background:#26384c;border-radius:3px}.b3b .b3b-round-grid .removed{border:1px solid #ffdf89;background:#74603c;color:#fff5d2}
@media(max-width:650px){.b3b{padding:.45rem}.b3b .b3b-play{grid-template-columns:minmax(0,1fr)}.b3b .b3b-tray{grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:.25rem}.b3b .b3b-piece{min-height:66px}.b3b .b3b-board{width:min(100%,365px)}.b3b .b3b-regions{flex-wrap:nowrap}.b3b .b3b-region .b3b-board{max-width:100%}}
@media(orientation:landscape) and (max-height:550px){.b3b .b3b-board{max-width:min(405px,calc(100vh - 86px))}.b3b .b3b-region{max-width:calc((100vh - 86px) * .72)}.b3b .b3b-play:not(.match){grid-template-columns:minmax(0,1fr) minmax(122px,165px)}.b3b .b3b-tray{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:425px) and (orientation:portrait){.b3b .b3b-board{gap:2px;padding:4px;width:min(100%,318px)}.b3b .b3b-cell{border-radius:5px}.b3b .b3b-legend{font-size:.72rem}.b3b .symbol-id{font-size:.57rem}.b3b .b3b-tray{grid-template-columns:repeat(auto-fit,minmax(55px,1fr));gap:.17rem}.b3b .b3b-mini{--miniSize:10px}}
.b3b .b3b-match-wrap{min-width:0;width:100%}.b3b .b3b-queuehead{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:3px;width:min(100%,405px);padding:0 6px;margin:auto;box-sizing:border-box}.b3b .b3b-queue-caption{grid-column:1/-1;text-align:center;font-size:.76rem;margin:2px 0;color:#f7e4ae}.b3b .b3b-queuecol{min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;background:#142438;border-radius:5px;color:#e4eefa;padding:2px}.b3b .b3b-queuecol small{font-size:.63rem;white-space:nowrap}.b3b .b3b-queuetoken{display:flex;align-items:center;justify-content:center;gap:1px;width:100%;height:24px}.b3b .b3b-queuetoken .gem-svg{width:20px;height:20px}.b3b .b3b-future{border-top:1px solid #7896ae77;margin-top:8px;padding-top:5px}.b3b .b3b-futurerow{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:4px 0}.b3b .b3b-futurerow strong{width:100%;font-size:.74rem}.b3b .b3b-futurepiece{font-size:.7rem;text-align:center;background:#203245;border-radius:4px;padding:2px 4px}.b3b .b3b-futurepiece .b3b-mini{--miniSize:8px!important}
@media(max-width:650px){.b3b .b3b-queuehead{width:min(100%,365px)}}@media(max-width:425px) and (orientation:portrait){.b3b .b3b-queuehead{width:min(100%,318px);gap:2px;padding:0 5px}}@media(orientation:landscape) and (max-height:550px){.b3b .b3b-queuehead{max-width:min(405px,calc(100vh - 86px))}.b3b .b3b-queuetoken{height:19px}.b3b .b3b-queuetoken .gem-svg{height:16px;width:16px}}
@media(prefers-reduced-motion:reduce){.b3b .b3b-cell{animation:none!important}}
`;
function gem(symbol,style){
 const c=ca(symbol),forms={A:'<path d="m30 5 23 24-23 26L7 29Z"/><path d="m30 5-9 24 9 26 9-26Z" fill="#fff3"/>',B:'<circle cx="30" cy="30" r="22"/><path d="M18 14c-6 12-8 27 8 36" fill="none"/>',C:'<path d="M30 3 37 20 56 29 37 38 30 56 22 38 4 30 22 21Z"/>',D:'<path d="M30 6 51 17 51 43 30 54 9 43 9 17Z"/><path d="M30 6v48M9 17l42 26M51 17 9 43" fill="none"/>',E:'<path d="M30 7 53 48 7 48Z"/><path d="M30 7v41M7 48l30-16M53 48 23 32" fill="none"/>'};
 return '<svg class="gem-svg" viewBox="0 0 60 60" aria-hidden="true" fill="'+c+'" stroke="#eefaff" stroke-width="1.5" stroke-linejoin="round">'+forms[symbol]+'</svg>';
}
function mini(shape,air,color){const h=Math.max(...[...shape,...air].map(p=>p[0]))+1,w=Math.max(...[...shape,...air].map(p=>p[1]))+1;
 const holder=el('div','b3b-mini');holder.style.setProperty('--cols',w);holder.style.setProperty('--gem',color);holder.style.setProperty('--miniSize',w>4?'10px':w===4?'clamp(12px,3.7vw,16px)':'clamp(13px,4.1vw,19px)');
 for(let r=0;r<h;r++)for(let c=0;c<w;c++){const s=el('span',shape.some(p=>p[0]===r&&p[1]===c)?'solid':air.some(p=>p[0]===r&&p[1]===c)?'air':'');if(r===0&&c===0)s.classList.add('origin');holder.append(s);}return holder;
}
function boardElement(rows,cols,zone=0){
 const b=el('div','b3b-board');b.style.setProperty('--cols',cols);b.setAttribute('role','group');b.setAttribute('aria-label',zone===0?'第一區盤面':'第二區盤面');
 const cells=range(rows*cols).map(i=>{const c=btn('',{cell:String(i),zone:String(zone)});c.className='b3b-cell';b.append(c);return c;});return {b,cells};
}
const pill=(text,ok)=>el('span','pill'+(ok?' good':''),text);
function reqText(rq){return rq.pair?'同一手清第'+(rq.pair[0]+1)+'橫列＋第'+(rq.pair[1]+1)+'直欄':(rq.rowsMin?'清 '+rq.rowsMin+' 橫列 ':'')+(rq.colsMin?'清 '+rq.colsMin+' 直欄':'');}
function mountGame(key,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config}),id=key.slice(0,3),match=id==='C03',lines=id==='C24',cover=id==='C26';
 const host=el('section','b3b');host.style.setProperty('--accent',palette[f.style][0]);const css=el('style');css.textContent=CSS;host.append(css,el('h3','b3b-title',f.label));
 const summary=el('div','b3b-summary'),play=el('div','b3b-play'+(match?' match':'')),boards=match||lines?[boardElement(f.rows,f.cols)]:f.regions.map((r,z)=>boardElement(r.rows,r.cols,z));
 const controls=el('div','b3b-desk'),tray=el('div','b3b-tray'),side=el('div','b3b-side');side.append(el('h4','','拼片托盤'),tray);
 if(cover){controls.append(btn('轉90°',{action:'rotate'}),btn('取回本片',{action:'take'}));side.append(controls);}
 const queueHead=el('div','b3b-queuehead'),future=el('div','b3b-future');
 if(match){queueHead.style.setProperty('--cols',f.cols);queueHead.setAttribute('aria-label','各欄固定補件順序');}

 const retry=btn('免費重試',{action:'reset'});retry.className='b3b-reset';
 const info=el('div','b3b-text'),events=el('div','b3b-events'),note=el('div','b3b-feedback');note.setAttribute('aria-live','polite');note.setAttribute('role','status');
 if(cover){const wrapper=el('div','b3b-regions');boards.forEach((b,i)=>{const r=el('div','b3b-region');r.style.setProperty('--region-w',(f.regions[i].cols*65)+'px');if(boards.length>1)r.append(el('h4','',i===0?'左區':'右區'));r.append(b.b);wrapper.append(r);});play.append(wrapper,side);}
 else if(lines){side.append(note,future);play.append(boards[0].b,side);}
 else {const wrap=el('div','b3b-match-wrap');wrap.append(queueHead,boards[0].b);play.append(wrap);}
 if(match)host.append(summary,play,info,note,events,retry);
 else if(lines)host.append(summary,play,info,events,retry);
 else host.append(summary,play,info,note,events,retry);
 container.append(host);let announced=false,lastMove=0;
 function renderMatch(s,animate){
  const goals=f.chain?'同一手指定兩拍':'單拍交叉消除'+f.symbols[f.target]+' '+f.quota+'枚';
  summary.append(pill(goals),pill('剩餘交換 '+(f.maxMoves-s.moves)+'／'+f.maxMoves),pill(f.chain?'單手最多 '+s.best+' 拍':'單拍最多 '+s.best+'／'+f.quota+' 枚'));
  if(f.chain)f.chain.forEach((g,i)=>{const n=s.lastRounds[i]?.by[g.symbol]??0;summary.append(pill('第'+(i+1)+'拍 '+f.symbols[g.symbol]+' '+n+'/'+g.quota,n>=g.quota));});
  else summary.append(pill('橫直交會：'+(s.lastRounds.some(r=>crossed(r.lines,f.target))?'有':'未達成'),s.lastRounds.some(r=>crossed(r.lines,f.target))));
  boards[0].cells.forEach((b,i)=>{
   const v=s.board[i];b.className='b3b-cell'+(v?' sigil':' empty')+(s.selected===i?' selected':'')+(s.lastSwap.includes(i)?' last-swap':'')+(animate&&s.lastRounds.at(-1)?.inserted.includes(i)?' placed':'');b.replaceChildren();
   if(v){b.style.setProperty('--gem',ca(v));b.innerHTML=gem(v,f.style);b.append(el('span','symbol-id',v));}
   b.setAttribute('aria-label',spot(i,f.cols)+'：'+(v?f.symbols[v]+' '+v:'空格')+(s.selected===i?'（已選）':''));b.setAttribute('aria-pressed',String(s.selected===i));b.disabled=s.paused||s.status==='complete';
  });
  const legend=el('div','b3b-legend');Object.keys(f.symbols).forEach(v=>{const item=el('span','',glyphs[v]+' '+v+' '+f.symbols[v]);item.style.color=ca(v);legend.append(item);});
  queueHead.replaceChildren();
  if(f.queues.some(q=>q.length)){
   queueHead.append(el('p','b3b-queue-caption','固定補件：由上往下依序，先補低處空格'));
   s.queues.forEach((q,i)=>{const col=el('div','b3b-queuecol');col.setAttribute('aria-label','第'+(i+1)+'欄：'+(q.length?q.map(v=>f.symbols[v]).join('、'):'無補件'));col.append(el('small','','第'+(i+1)+'欄'));
    q.forEach((v,j)=>{const token=el('span','b3b-queuetoken');token.innerHTML=gem(v,f.style);token.append(el('small','',String(j+1)+'・'+v));token.title=f.symbols[v];col.append(token);});
    if(!q.length)col.append(el('small','','無'));queueHead.append(col);});
  }else queueHead.append(el('p','b3b-queue-caption','本盤沒有補件，消除留下空格。'));
  info.replaceChildren(legend);events.replaceChildren();
  if(s.lastRounds.length){events.append(el('strong','','上次交換的真實消除紀錄'));const row=el('div','b3b-rounds');
   s.lastRounds.forEach((r,i)=>{const card=el('div','b3b-round');card.append(el('strong','','第'+(i+1)+'拍／'+r.indices.length+'枚'));
    const grid=el('div','b3b-round-grid');grid.style.setProperty('--cols',f.cols);r.before.forEach((v,p)=>grid.append(el('span',r.indices.includes(p)?'removed':'',v??'·')));
    card.append(grid,el('span','',Object.entries(r.by).map(([v,n])=>f.symbols[v]+n).join('・')));row.append(card);});events.append(row);}
 }
 function renderLines(s,animate){
  const group=f.groups[s.group],rq=f.requirements?.[s.group];
  summary.append(pill('第 '+(s.group+1)+'／'+f.groups.length+' 組'),pill('累計 '+s.totalRows+' 橫、'+s.totalCols+' 直'),pill('本組 '+s.used.length+'／'+group.length+' 片'));
  if(f.quota)summary.append(pill('清線 '+(s.totalRows+s.totalCols)+'／'+f.quota,s.status==='complete'&&s.result?.success));
  if(rq)summary.append(pill(reqText(rq),roundCondition(rq,s)));
  boards[0].cells.forEach((b,i)=>{
   const v=s.board[i],r=Math.floor(i/f.cols),c=i%f.cols,target=rq?.pair&&(rq.pair[0]===r||rq.pair[1]===c);
   b.className='b3b-cell'+(v?' covered':' empty')+(target?' target-line':'')+(animate&&s.lastClear.cells.includes(i)?' clear':'')+(animate&&s.lastPlaced?.includes(i)&&v?' placed':'');b.replaceChildren();
   if(v){b.style.setProperty('--gem',colorForTag(v));b.append(el('span','piece-mark',v==='base'?'▧':'◆'));}
   b.setAttribute('aria-label',spot(i,f.cols)+'：'+(v?'已有拼片':'空格')+(target?'、指定清線':''));b.disabled=s.paused||s.status==='complete';
  });
  tray.replaceChildren();group.forEach((p,i)=>{
   const used=s.used.includes(i),b=btn('',{piece:String(i)});b.className='b3b-piece'+(s.selected===i&&!used?' active':'')+(used?' used':'');b.append(mini(p.shape,[],colors[i]),el('span','',String.fromCharCode(65+i)+'・'+p.shape.length+'格'+(used?' ✓':'')));b.setAttribute('aria-label','拼片 '+String.fromCharCode(65+i)+' '+p.shape.length+'格'+(used?'已使用':'可選'));b.setAttribute('aria-pressed',String(s.selected===i));b.disabled=s.paused||s.status==='complete';tray.append(b);
  });
  future.replaceChildren();
  if(s.group+1<f.groups.length){future.append(el('h4','','後續固定拼片（不可提前使用）'));
   f.groups.slice(s.group+1).forEach((group,j)=>{const row=el('div','b3b-futurerow');row.append(el('strong','','第 '+(s.group+j+2)+' 組'));group.forEach((p,i)=>{const card=el('div','b3b-futurepiece');card.append(mini(p.shape,[],colors[i]),el('small','',p.shape.length+'格'));row.append(card);});future.append(row);});
  }else future.append(el('small','','沒有後續組'));
  info.textContent='目前選擇：拼片 '+String.fromCharCode(65+s.selected)+'。小卡雙框是外框左上角。移鼠或手指按住格子可預覽，正常點放才會放置。'+(rq?'本輪：'+reqText(rq)+'；已清 '+s.roundRows+' 橫、'+s.roundCols+' 直。':'每組用完才補下一組；達目標可提前收。');
  events.replaceChildren();if(s.lastClear.cells.length)events.append(el('p','','上手同拍清除：'+s.lastClear.horizontal.map(i=>'第'+(i+1)+'橫列').concat(s.lastClear.vertical.map(i=>'第'+(i+1)+'直欄')).join('、')+'，共 '+s.lastClear.cells.length+' 格（交會格只算一次）。'));
  if(s.roundHistory.length)events.append(el('p','','已結束輪次：'+s.roundHistory.map((x,i)=>'第'+(i+1)+'組 '+x.rows+'橫/'+x.cols+'直').join('；')));
 }
 function renderCover(s,animate){
  const g=coverGoals(f,s),cov=getCoverage(f,s);
  g.counts.forEach((r,i)=>summary.append(pill((f.regions.length>1?(i===0?'左區':'右區'):'框面')+' '+r.filled+'／'+r.need+' 格',r.filled===r.need)));
  summary.append(pill('拼片 '+s.placements.filter(Boolean).length+'／'+f.pieces.length,g.allUsed));
  boards.forEach((board,z)=>{const r=f.regions[z];board.cells.forEach((b,i)=>{const v=cov.boards[z][i],hole=r.holes.includes(i),high=r.high.includes(i),bridge=cov.bridges[z].find(x=>x.cell===i);
   b.className='b3b-cell'+(hole?' hole':'')+(high?' high':'')+(bridge?' bridge-air':'')+(v!==null?' covered':' empty')+(animate&&v===s.lastPiece?' placed':'');b.replaceChildren();
   if(v!==null){b.style.setProperty('--gem',colors[v]);b.append(el('span','piece-mark',String.fromCharCode(65+v)));}
   else if(hole)b.append(el('span','',high?'高光':'洞'));
   b.setAttribute('aria-label',(f.regions.length>1?(z===0?'左區 ':'右區 '):'')+spot(i,r.cols)+'：'+(v!==null?'拼片 '+String.fromCharCode(65+v):hole?high?'禁放凸高光'+(bridge?'，橋身跨越':''):'無效洞':'有效空格'));
   b.disabled=s.paused||s.status==='complete';});});
  tray.replaceChildren();f.pieces.forEach((p,i)=>{const rp=rotatePiece(p,s.turns[i]),placed=s.placements[i],b=btn('',{piece:String(i)});b.className='b3b-piece'+(s.selected===i?' active':'')+(placed?' used':'');b.append(mini(rp.shape,rp.air,colors[i]),el('span','',String.fromCharCode(65+i)+(rp.air.length?' 橋':'')+'・'+rp.shape.length+'格'+(placed?' ✓':'')));b.setAttribute('aria-label','拼片 '+String.fromCharCode(65+i)+' '+rp.shape.length+'格'+(placed?'已放置':'可選'));b.setAttribute('aria-pressed',String(s.selected===i));b.disabled=s.paused||s.status==='complete';tray.append(b);});
  info.textContent='目前選擇：拼片 '+String.fromCharCode(65+s.selected)+'。'+(s.placements[s.selected]?'這片在盤中；取回後才能轉、移。':'轉90°後小卡會更新形狀。點外框左上角落點（小卡左上雙框），實體格不能碰洞。')+(f.pieces.some(p=>p.air.length)?'高光凸格不計覆蓋，橋中空格只可跨高光。':'');
  controls.querySelectorAll('button').forEach(b=>b.disabled=s.paused||s.status==='complete');
 }
 function render(s){
  if(s.status==='idle')return;const animate=s.moves>lastMove;lastMove=s.moves;summary.replaceChildren();
  if(match)renderMatch(s,animate);else if(lines)renderLines(s,animate);else renderCover(s,animate);
  note.textContent=s.paused?'已暫停，回來仍可繼續原盤。':s.feedback;note.dataset.kind=s.type;
  if(s.status==='complete'&&!announced){announced=true;onResult({success:s.result.success,gameId:id,versionId,academyId,moves:s.moves});playSound(s.result.success?'success':'failure');}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:id,versionId,academyId,fixtureId:key},onChange:render});
 function clearPreview(){boards.forEach(board=>board.cells.forEach(cell=>{cell.classList.remove('preview','preview-bad');}));}
 function preview(e){
  if(match)return;const b=e.target.closest('[data-cell]');if(!b||!host.contains(b)){clearPreview();return;}
  clearPreview();const s=session.getState();if(!active(s)||s.paused)return;
  const zone=Number(b.dataset.zone),i=Number(b.dataset.cell);
  const check=lines?checkLinePlacement(f,s,s.selected,i):checkCoverPlacement(f,s,s.selected,zone,i);
  if(!check.ok){b.classList.add('preview-bad');return;}
  [...check.cells,...(check.air??[])].forEach(j=>boards[zone].cells[j].classList.add('preview'));
 }
 session.listen(host,'pointerover',preview);session.listen(host,'pointerleave',clearPreview);session.listen(host,'focusin',preview);session.listen(host,'pointercancel',clearPreview);session.listen(host,'focusout',e=>{if(!e.relatedTarget?.closest?.('[data-cell]')||!host.contains(e.relatedTarget))clearPreview();});
 // Touch preview is visual only: implicit touch capture still allows us to inspect the
 // actual cell below the finger. Only the existing browser click commits placement.
 let touchPreview=null;
 if(lines){
  session.listen(host,'pointerdown',e=>{if(e.pointerType!=='touch'||!e.target.closest('[data-cell]'))return;touchPreview=e.pointerId;preview(e);});
  session.listen(host,'pointermove',e=>{if(e.pointerId!==touchPreview)return;const target=document.elementFromPoint(e.clientX,e.clientY);if(target&&host.contains(target)&&target.closest('[data-cell]'))preview({target});else clearPreview();});
  const endPreview=e=>{if(e.pointerId!==touchPreview)return;touchPreview=null;clearPreview();};
  session.listen(host,'pointerup',endPreview);session.listen(host,'pointercancel',endPreview);session.listen(host,'lostpointercapture',endPreview);
 }

 function reset(){onReset();announced=false;lastMove=0;session.reset();}
 function action(a){const before=session.getState();if(!session.dispatch(a))return;const after=session.getState();if(after.status!=='complete')playSound(after.type==='error'?'error':after.moves!==before.moves?'interaction':'click');}
 session.listen(host,'click',e=>{const b=e.target.closest('button');if(!b||!host.contains(b))return;const a=b.dataset.action;
  if(a==='reset')return reset();if(a)return action({type:a});
  if(b.dataset.piece!==undefined)return action({type:'select',p:Number(b.dataset.piece)});
  if(b.dataset.cell!==undefined)return action({type:match?'cell':'place',i:Number(b.dataset.cell),zone:Number(b.dataset.zone)});
 });
 session.start();session.bindFocus(document,window);return {dispose(){session.leave();host.remove();},reset,getState:session.getState};
}
const entry=(id,name,versions)=>({id,name,versions:versions.map(([v,n,academies])=>({id:v,name:n,themes:academies.map(academyId=>({academyId,label:fixture(v+':'+academyId).label,playerGuide:guide(v+':'+academyId)}))})),resolveConfig,mount:options=>mountGame(options.versionId+':'+options.academyId,options)});
export const games=[
 entry('C03','三消',[['C03-1','交叉消除',['07','21']],['C03-2','有限連鎖',['07','21']]]),
 entry('C24','拼塊消行',[['C24-1','達線即可收',['04','05']],['C24-2','跨輪指定方向',['39','04']]]),
 entry('C26','拼片覆蓋',[['C26-1','缺口/禁區',['05','33']],['C26-2','多區面積',['05','28']]])
];

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>fixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>fixture(key),validate:f=>{
  assertFixtureShape(f,templates);
 if(versionId.startsWith('C03-')&&(f.initial.length!==f.rows*f.cols||f.queues.length!==f.cols||f.initial.some(x=>!Object.hasOwn(f.symbols,x))||!Number.isInteger(f.maxMoves)||f.maxMoves<1))throw Error('三消盤面不合法');
 if(versionId.startsWith('C24-')&&(f.initial.some(i=>!Number.isInteger(i)||i<0||i>=f.rows*f.cols)||new Set(f.initial).size!==f.initial.length||!f.groups.length))throw Error('消行盤面不合法');
 if(versionId.startsWith('C26-')&&(!f.regions.length||f.regions.some(r=>!Number.isInteger(r.rows)||!Number.isInteger(r.cols)||r.rows<1||r.cols<1||r.holes.some(i=>!Number.isInteger(i)||i<0||i>=r.rows*r.cols)||r.high.some(i=>!Number.isInteger(i)||i<0||i>=r.rows*r.cols))))throw Error('覆蓋區域不合法');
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
