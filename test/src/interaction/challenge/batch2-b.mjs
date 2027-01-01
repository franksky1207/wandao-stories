import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C16/E17 and C21/E22: independent finite grid contracts. No offline witness in runtime. */
import {createSession} from '../shared/session.mjs';
const clone=x=>structuredClone(x);
const dirs={up:[-1,0],right:[0,1],down:[1,0],left:[0,-1]};
const dirText={up:'向上',right:'向右',down:'向下',left:'向左'};
const dirIcon={up:'↑',right:'→',down:'↓',left:'←'};
const keyDir={ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left'};
const spot=(i,cols)=>'第'+(Math.floor(i/cols)+1)+'列第'+(i%cols+1)+'格';
const SLIDES={
 'C16-1:20':{cols:5,rows:5,blocks:[0,11,19,24],start:[21],targets:[2],marks:[],quota:0,players:['齒輪車'],block:'止車柱',dest:'安裝座',label:'百幕機城｜齒輪車歸位',context:'千臂原的小型機件在導軌上只能滑到止車柱或邊框；讓檢修中的齒輪車完整停進安裝座。',style:'mechanic'},
 'C16-1:05':{cols:6,rows:5,blocks:[5,8,22],start:[7],targets:[3],marks:[],quota:0,players:['岩樣座'],block:'石擋',dest:'採樣基座',label:'大地學院｜岩樣歸槽',context:'在岩樣檢視架上移送採集好的實體岩塊，利用固定石擋讓岩樣座滑至採樣基座。',style:'house'},
 'C16-2:08':{cols:5,rows:5,blocks:[4,6,7,20],start:[23,0],targets:[14,16],marks:[],quota:0,players:['亮晶座','銀鏡座'],block:'石槽擋塊',dest:'對應底座',label:'背光城｜雙座調位',context:'把鑲著晶岩和銀鏡的兩個實體滑座送回各自底座。光可以穿過晶體，但這兩個實物不能穿石槽或彼此。',style:'prism'},
 'C16-2:27':{cols:6,rows:5,blocks:[10,17,18],start:[8,9],targets:[13,5],marks:[],quota:0,players:['紅線梭','藍線梭'],block:'織架擋片',dest:'線軸槽',label:'有縫之城｜雙梭歸架',context:'兩支織架線梭都要回到對應線軸槽；它們互相擋住，是可以主動調整的停點。',style:'spool'},
 'C16-3:02':{cols:5,rows:5,blocks:[0,1,2,11,18],start:[15],targets:[3],marks:[24,17,19],quota:3,players:['星礫樣品'],block:'樣架立柱',dest:'觀測托盤',label:'群月之下｜星礫巡架',context:'移動的是採集後的小塊星礫，不是天空天體；讓樣品通過三座標本檢查印，再停在觀測托盤。',mark:'檢查印',style:'star'},
 'C16-3:39':{cols:6,rows:5,blocks:[6,7,10,15,26],start:[4],targets:[2],marks:[0,5,17],quota:2,players:['展品滑座'],block:'護欄墩',dest:'展示座',label:'遺座鄉｜舊物巡展',context:'退休大鐘旁的手推展品底座要經過任兩處展標再歸座，展標是現場指引，不會移動或重塑舊物。',mark:'展標',style:'relic'}
};
const finiteSupply=pattern=>Array.from({length:32},(_,i)=>pattern[i%pattern.length]);
const MERGES={
 'C21-1:21':{initial:[2,0,0,0,2,4,0,0,4,2,0,0,2,4,0,0],supply:finiteSupply([2,2,4,2]),reverse:false,goals:[{value:16}],chip:'礦樣',label:'破壺城｜合量礦盤',context:'以相同批量的礦樣合併成一盒16份試樣，這是分類裝盒，不是無中生有的鍊金。',style:'alchemy'},
 'C21-1:36':{initial:[0,0,4,4,0,2,2,0,0,2,0,0,8,2,0,4],supply:finiteSupply([2,4,2,2]),reverse:true,goals:[{value:32}],chip:'點心盒',label:'開席谷｜大份宴盒',context:'把同份量的點心盒併成一盒32份；桌上各盒按原料份數加總，不會自動變出食物。',style:'food'},
 'C21-2:25':{initial:[0,8,0,0,4,4,8,0,2,0,0,0,0,8,0,2],supply:finiteSupply([2,2,4,2]),reverse:false,goals:[{at:15,value:16}],chip:'落件包',label:'倒匣原｜指定接盤',context:'接盤內的落件包依已知資料份數拼合，在右下金框留下恰好16份；不代表憑空取得新資訊。',style:'data'},
 'C21-2:40':{initial:[2,4,8,0,0,0,0,0,2,2,4,8,0,0,0,4],supply:finiteSupply([2,4,2,2]),reverse:true,goals:[{at:0,value:16},{at:15,value:8}],chip:'實材樣盒',label:'初殼城｜雙箱留料',context:'把採集好的實材樣盒分配至兩個指定位置：左上16份、右下8份；材料有來源，不是自由造物。',style:'shell'}
};
export const fixtureKeys=Object.freeze([...Object.keys(SLIDES),...Object.keys(MERGES)]);
export function fixture(key){const f=SLIDES[key]??MERGES[key];if(!f)throw Error('未知玩法題材 '+key);return clone(f);}
const inside=(r,c,f)=>r>=0&&c>=0&&r<f.rows&&c<f.cols;
export function slidePath(f,positions,which,direction){
 const d=dirs[direction];if(!d||!Number.isInteger(which)||which<0||which>=positions.length)return [];
 let r=Math.floor(positions[which]/f.cols),c=positions[which]%f.cols;const path=[];
 while(inside(r+d[0],c+d[1],f)){
  const q=(r+d[0])*f.cols+c+d[1];if(f.blocks.includes(q)||positions.some((p,i)=>i!==which&&p===q))break;
  path.push(q);r+=d[0];c+=d[1];
 }
 return path;
}
export function slideGoals(f,state){
 const arrived=f.targets.map((target,i)=>state.positions[i]===target);
 return {arrived,stamps:state.visited.length,complete:arrived.every(Boolean)&&state.visited.length>=f.quota};
}
export function slideInitial(f){return {positions:[...f.start],selected:0,visited:[],moves:0,path:[],from:-1,feedback:'選滑件，再按方向。它會滑到有東西擋住或碰到邊框為止。',feedbackType:'info',status:'active'};}
export function reduceSlide(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='select'){
  if(!Number.isInteger(a.cell)||a.cell<0||a.cell>=f.cols*f.rows)return s;
  const i=s.positions.indexOf(a.cell);
  if(i<0){const kind=f.blocks.includes(a.cell)?f.block:f.targets.includes(a.cell)?'目標座':'空地';return {...s,feedback:spot(a.cell,f.cols)+'是'+kind+'，請點選有 '+(f.players.length>1?'A／B':'A')+' 記號的滑件。',feedbackType:'error'};}
  return {...s,selected:i,feedback:'已選擇'+f.players[i]+'。按任一方向開始滑行。',feedbackType:'info',path:[]};
 }
 if(a.type!=='move'||!dirs[a.dir])return s;
 const idx=s.selected,start=s.positions[idx],path=slidePath(f,s.positions,idx,a.dir);
 if(!path.length){const [dr,dc]=dirs[a.dir],r=Math.floor(start/f.cols)+dr,c=start%f.cols+dc,cell=r*f.cols+c;
  const blocker=!inside(r,c,f)?'邊框':f.blocks.includes(cell)?f.block:f.players[s.positions.indexOf(cell)]??'障礙物';
  return {...s,path:[],feedback:f.players[idx]+dirText[a.dir]+'緊接著是'+blocker+'，原地無法滑動。試試其他方向'+(f.players.length>1?'或移動另一個滑件':'')+'。',feedbackType:'error'};
 }
 const positions=[...s.positions],end=path.at(-1);positions[idx]=end;
 const newly=path.filter(p=>f.marks.includes(p)&&!s.visited.includes(p));const visited=[...new Set([...s.visited,...newly])];
 const [dr,dc]=dirs[a.dir],r=Math.floor(end/f.cols)+dr,c=end%f.cols+dc,cell=r*f.cols+c;
 const blocker=!inside(r,c,f)?'邊框':f.blocks.includes(cell)?f.block:f.players[positions.indexOf(cell)]??'障礙物';
 let feedback=f.players[idx]+dirText[a.dir]+'滑過'+path.length+'格，因'+blocker+'停在'+spot(end,f.cols)+'。';
 if(path.slice(0,-1).includes(f.targets[idx]))feedback+='途中經過目標座但沒有停住，還未完成停靠。';
 if(newly.length)feedback+='新取得'+newly.length+'個'+f.mark+'。';
 if(end===f.targets[idx]&&visited.length<f.quota)feedback+='已停到目標，但缺少'+(f.quota-visited.length)+'個'+f.mark+'，繼續找印再回來。';
 const next={...s,positions,visited,path,from:start,moves:s.moves+1,feedback,feedbackType:'info'};
 if(slideGoals(f,next).complete)return {...next,status:'complete',result:{success:true},feedback:'成功！所有必要印記及停靠位置都符合目標。',feedbackType:'success'};
 return next;
}
/** A line is compacted and merged pairwise once along movement. Values cannot re-merge within one move. */
export function mergeLine(values){
 const a=values.filter(Boolean),out=[];
 for(let i=0;i<a.length;i++){
  if(i+1<a.length&&a[i]===a[i+1]){out.push(a[i]*2);i++;}else out.push(a[i]);
 }
 return out.concat(Array(values.length-out.length).fill(0));
}
export function compressedBoard(board,dir){
 if(!dirs[dir]||board.length!==16)return [...board];
 const out=[...board];
 for(let i=0;i<4;i++){
  const ids=Array.from({length:4},(_,j)=>dir==='up'||dir==='down'?j*4+i:i*4+j);
  if(dir==='down'||dir==='right')ids.reverse();
  const line=mergeLine(ids.map(j=>board[j]));
  ids.forEach((j,k)=>out[j]=line[k]);
 }
 return out;
}
const equal=(a,b)=>a.every((v,i)=>v===b[i]);
export function mergeGoals(f,board){return f.goals.map(g=>g.at===undefined?board.includes(g.value):board[g.at]===g.value);}
export function spawnIndex(f,board){const indices=Array.from({length:16},(_,i)=>f.reverse?15-i:i);return indices.find(i=>board[i]===0)??-1;}
export function canMergeMove(board){return Object.keys(dirs).some(dir=>!equal(compressedBoard(board,dir),board));}
export function mergeInitial(f){return {board:[...f.initial],nextIndex:0,spawn:-1,moves:0,changed:[],merged:0,feedback:'每次按方向，全盤的盒子一起滑向該邊。',feedbackType:'info',status:'active'};}
export function reduceMerge(f,s,a){
 if(s.status!=='active'||a.type!=='move'||!dirs[a.dir])return s;
 const board=compressedBoard(s.board,a.dir);
 if(equal(board,s.board))return {...s,feedback:dirText[a.dir]+'沒有盒子能移動或合併；不會補新盒，試試另一方向。',feedbackType:'error',spawn:-1,changed:[],merged:0};
 const merged=s.board.filter(Boolean).length-board.filter(Boolean).length;const changed=board.map((v,i)=>v!==s.board[i]?i:-1).filter(i=>i>=0);
 const supplyRemaining=s.nextIndex<f.supply.length;
 const spawn=supplyRemaining?spawnIndex(f,board):-1,newValue=f.supply[s.nextIndex];
 if(spawn>=0)board[spawn]=newValue;
 // All valid moves leave an empty slot: a full board can only change via a merge.
 const next={...s,board,merged,changed,nextIndex:s.nextIndex+(spawn>=0?1:0),spawn,moves:s.moves+1,
  feedback:dirText[a.dir]+'滑動完成，合併 '+merged+' 組。'+(spawn>=0?'在'+spot(spawn,4)+'補入'+newValue+'份'+f.chip+'。':!supplyRemaining?'供應已用完，不再補新盒。':''),feedbackType:'info'};
 if(mergeGoals(f,board).every(Boolean))return {...next,status:'complete',result:{success:true},feedback:'成功！所有指定份量及位置都達到了。',feedbackType:'success'};
 if(!canMergeMove(board))return {...next,status:'complete',result:{success:false},feedback:'失敗：16格都滿了，各方向沒有空格可滑動，也沒有相鄰同份量的盒子可合併。查看目前盤面，再免費重試。',feedbackType:'error'};
 return next;
}
export function makePrototype(key,config){ const f=config??fixture(key),slide=key.startsWith('C16');
 return {kind:'challenge',canPause:true,initial:()=>slide?slideInitial(f):mergeInitial(f),reduce:(s,a)=>slide?reduceSlide(f,s,a):reduceMerge(f,s,a)};
}
const palette={mechanic:['#86d9e8','#b8f7f5'],house:['#e6be80','#f7dca2'],prism:['#92ddff','#efb5ff'],spool:['#ff999a','#8eafff'],star:['#e6d18a','#a7dbf9'],relic:['#d6c28d','#98dbd0'],alchemy:['#9fe6ca','#dbb4f2'],food:['#ffc186','#ffe7ab'],data:['#82e5f1','#86a0fa'],shell:['#9de2d5','#fff0bb']};
function slideIcon(style,i){
 const fill=palette[style][i]??palette[style][0];
 const art={
 mechanic:'<circle cx="30" cy="30" r="19" fill="none" stroke-width="8" stroke-dasharray="6 4"/><circle cx="30" cy="30" r="14" fill="currentColor" stroke-width="2"/><circle cx="30" cy="30" r="5" fill="#102836"/>',
 house:'<path d="M8 35 14 15 31 8 50 19 53 40 36 50 12 47Z" fill="currentColor"/><path d="m14 15 16 16 20-12m-20 12 6 19M8 35l22-4" fill="none"/>',
 prism:'<path d="M29 7 49 25 37 51H18L10 25Z" fill="currentColor"/><path d="M29 7 27 29 37 51M10 25 27 29 49 25" fill="none"/>',
 spool:'<rect x="12" y="14" width="36" height="32" rx="6" fill="currentColor"/><path d="M14 20h32m-32 7h32m-32 7h32m-32 7h32" stroke="#182638" fill="none"/><path d="M12 13v35M48 13v35" stroke-width="5"/>',
 star:'<path d="m29 7 7 15 16 3-12 12 3 16-14-8-15 8 3-16L5 25l17-3Z" fill="currentColor"/><path d="M21 31h15M28 24v15" fill="none"/>',
 relic:'<path d="M18 12h24v9l-5 8 10 17H13l10-17-5-8Z" fill="currentColor"/><path d="M18 12h24M24 28h12M13 46h34" stroke-width="3" fill="none"/>'
 }[style];
 return '<svg viewBox="0 0 60 60" aria-hidden="true" style="color:'+fill+'" stroke="#e7fafb" stroke-width="1.4" stroke-linejoin="round">'+art+'</svg>';
}
function tileIcon(style){
 const art={alchemy:'<path d="m14 4 9 10-9 10L5 14Z M14 4v20M5 14h18"/>',food:'<rect x="4" y="9" width="20" height="14" rx="3"/><path d="M3 9h22M14 9v14M14 9C3 5 8 1 14 9m0 0C25 5 20 1 14 9"/>',data:'<rect x="4" y="6" width="20" height="16" rx="3"/><path d="M4 12h20M10 14v4m4-4v4m4-4v4"/>',shell:'<path d="M4 23c-2-8 4-17 10-18 6 1 12 10 10 18Z M14 5v18M8 9l3 14m9-14-3 14"/>'}[style];
 return '<svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">'+art+'</svg>';
}
function guide(key,config){
 const f=config??fixture(key),slide=key.startsWith('C16'),two=slide&&f.start.length>1,stamps=slide&&f.quota>0;
 if(slide){
  const goal=two?'把'+f.players.join('、')+'各自停在對應的目標座。':'讓'+f.players[0]+(stamps?'經過'+(f.quota===f.marks.length?'全部':'任')+f.quota+'個'+f.mark+'，最後':'')+'停在'+f.dest+'。';
  return {goal,controls:(two?'先點要移動的滑件，再':'')+'按上下左右方向。滑件一直滑到邊框、'+f.block+(two?'或另一個滑件':'')+'前才停；不能中途煞車。',success:two?'滑件 A 與 B 要分別停在 A座、B座。':(stamps?'取得'+f.quota+'個'+f.mark+'，並':'')+'實際停住在金框目標；路過不算停靠。',failure:'沒有倒數或步數限制；方向被擋時原地不動。未達成全部條件時可以繼續調整，也可免費重試同一盤。',rules:[f.context,'滑件不能穿過障礙物或離開盤面。'+(two?'另一個滑件也會擋住路線，可先移它，再讓目前的滑件停靠。':''),stamps?'印記只要滑過就會留下記錄；重複滑過同一印記不增加數量。':'每次停靠後可以再往任意方向滑動。'],demo:'舉例：方向上連續兩格空地、第三格是柱子，滑件會直接停在第二格。',hint:two?'想想另一個滑件能不能先當臨時擋塊；不必讓兩件同時從一開始就靠近各自目標。':stamps?'留意哪些路線會經過印記，也想想回到落點之前需要哪個阻擋讓你停下。':'先觀察各方向最後的停點，再找哪個停點的直線能通到目標。'};
 }
 const requirements=f.goals.map(g=>g.at===undefined?'任意一格恰好'+g.value+'份':spot(g.at,4)+'恰好'+g.value+'份').join('、');
 return {goal:'合併'+f.chip+'，達成'+requirements+'。',controls:'按一下方向，全盤盒子一起滑向那一邊；相鄰同份量的盒子會合成一個。每次真的改變盤面後補入一盒，有限供件用完就不再補。',success:'盤面必須同時符合：'+requirements+'。',failure:'如果所有格子都滿了、四個方向都不能滑動或合併，挑戰失敗；可以免費重試同一盤。沒有倒數或步數限制。',rules:[f.context,'一次滑動中，每個盒子最多合併一次。先靠邊的盒子優先合併。','有效移動後，補件依'+(f.reverse?'從右下往左、逐列向上':'從左上往右、逐列向下')+'找第一個空格，盒內份量按可見的固定有限供應列。供應用完不再補件，沒有移動也不會補件。'],demo:'舉例：一列 2、2、4、空，向左滑後是 4、4、空、空（再補新盒），不會在同一手直接變成8。',hint:'保持一些空格，讓兩塊相同份量的盒子能排在一起。'+(f.goals.some(g=>g.at!==undefined)?'留意金框位置；過多的大盒有時會占掉目標的路。':'留意每手新盒的份量與補入方向，避免太早把格子填滿。')};
}
const CSS=`
.b2b{--accent:#9fe6ca;--accent2:#d7b9f7;box-sizing:border-box;max-width:100%;padding:.7rem;border-radius:17px;background:radial-gradient(ellipse at 24% 4%,color-mix(in srgb,var(--accent) 16%,#17263b),#142134 60%);color:#f3f6f7;border:1px solid #65829a70;box-shadow:0 10px 28px #100e1f40}
.b2b *{box-sizing:border-box}.b2b h3,.b2b p{margin:.2rem 0}.b2b .b2b-theme{font-weight:800;letter-spacing:.02em;color:var(--accent);font-size:1.03rem}.b2b .b2b-summary{display:flex;flex-wrap:wrap;gap:.3rem;margin:.45rem 0}.b2b .b2b-pill{border:1px solid #71909c65;border-radius:20px;font-size:.85rem;padding:.28rem .58rem;background:#121e2c}.b2b .b2b-pill[data-ok="true"]{border-color:#8ceab1;background:#214e3e;color:#cdf9d9}
.b2b .b2b-play{display:grid;grid-template-columns:minmax(0,1fr) minmax(112px,138px);align-items:start;gap:.6rem}.b2b .b2b-board{display:grid;gap:4px;grid-template-columns:repeat(var(--cols),minmax(0,1fr));padding:6px;border:1px solid #81a9b58f;border-radius:10px;background:#0d1726;box-shadow:inset 0 0 13px #0008;touch-action:pan-y;position:relative;width:min(100%,420px);margin:auto;isolation:isolate}
.b2b .b2b-cell{min-width:0;aspect-ratio:1;padding:0;border:1px solid #65809765;border-radius:8px;position:relative;color:#d6e4e9;background:linear-gradient(140deg,#314257,#202e43);display:grid;place-items:center;overflow:hidden;min-height:0;line-height:1.1;font:inherit}
.b2b button{cursor:pointer;font:inherit}.b2b button:focus-visible,.b2b-board:focus-visible{outline:2px solid #fff;outline-offset:2px}.b2b .b2b-cell.block{background:repeating-linear-gradient(135deg,#3a3c47 0 9px,#272d39 9px 13px);border:2px solid #ad9a81;color:#f0d9b8;font-weight:800;font-size:clamp(.67rem,2.3vw,.9rem)}.b2b .b2b-cell.path{background:linear-gradient(120deg,#44626b,#314257);border-color:var(--accent)}
.b2b .b2b-cell.goal{box-shadow:inset 0 0 0 2px #f6cc75;background:radial-gradient(circle,#544628,#293447 70%)}.b2b .b2b-cell.goal.good{box-shadow:inset 0 0 0 2px #81e6a5;background:#214b47}.b2b .b2b-cell.selected{outline:2px solid #fff;outline-offset:1px;z-index:2}.b2b .b2b-cell svg{width:78%;height:78%;filter:drop-shadow(0 3px 3px #0008)}.b2b .b2b-marker{position:absolute;right:3px;top:3px;border-radius:5px;min-width:16px;padding:2px 3px;font-size:clamp(.58rem,2.1vw,.75rem);color:#fbd881;background:#182333d9;z-index:3}.b2b .b2b-stamp{display:grid;place-items:center;font-size:clamp(1.1rem,5vw,2rem);color:#f5d376;text-shadow:0 0 8px #ffe18a99}.b2b .b2b-stamp.ok{color:#8ceab1}.b2b .b2b-glyph{position:absolute;bottom:2px;left:2px;padding:2px 4px;background:#15253cde;line-height:1;color:white;border-radius:4px;font-size:.67rem;font-weight:700}
.b2b .b2b-cell.goal .b2b-target{font-size:clamp(.8rem,3vw,1.35rem);color:#ffe2a1;font-weight:800}.b2b .b2b-cell.tile{background:linear-gradient(150deg,color-mix(in srgb,var(--tilecol) 45%,#35455c),color-mix(in srgb,var(--tilecol) 10%,#203047));color:#fff;box-shadow:inset 0 0 1px 1px #fff2,0 3px 4px #0004;border-color:var(--tilecol)}.b2b .b2b-cell.tile svg{height:33%;width:33%;opacity:.65;position:absolute;right:4px;bottom:3px}.b2b .b2b-cell.tile.goal{box-shadow:inset 0 0 0 2px #f6cc75}.b2b .b2b-cell.tile.goal.good{box-shadow:inset 0 0 0 2px #8be8b2}.b2b .b2b-number{font-size:clamp(1rem,5vw,1.85rem);font-weight:900;font-variant-numeric:tabular-nums;text-shadow:0 2px 4px #0009}.b2b .b2b-cell.new{animation:b2b-pop .24s ease-out}.b2b .b2b-cell.path-piece{animation:b2b-arrive .22s ease-out;overflow:visible;z-index:4}.b2b .b2b-cell.changed{animation:b2b-arrive .22s ease-out}@keyframes b2b-pop{from{transform:scale(.76);opacity:.65}to{transform:scale(1);opacity:1}}@keyframes b2b-arrive{from{filter:brightness(1.65)}to{filter:brightness(1)}}
.b2b .b2b-control{display:grid;gap:.4rem;justify-items:center}.b2b .b2b-control h4{margin:.1rem 0;font-size:.85rem;color:#d7e8ec}.b2b .b2b-arrows{display:grid;grid-template-columns:repeat(3, minmax(36px,1fr));grid-template-rows:repeat(2, minmax(43px,1fr));gap:3px;width:100%}.b2b .b2b-arrows button,.b2b .b2b-reset{border:1px solid #7395ac;border-radius:8px;color:#e8f4fc;background:linear-gradient(#384e66,#27364a);font-weight:800;min-height:44px;min-width:0;line-height:1.1}.b2b .b2b-arrows button{font-size:1.45rem}.b2b .b2b-arrows button[data-dir="up"]{grid-column:2}.b2b .b2b-arrows button[data-dir="left"]{grid-column:1;grid-row:2}.b2b .b2b-arrows button[data-dir="down"]{grid-column:2;grid-row:2}.b2b .b2b-arrows button[data-dir="right"]{grid-column:3;grid-row:2}.b2b button:disabled{opacity:.55;cursor:default}.b2b .b2b-reset{width:100%;padding:.3rem}.b2b .b2b-keynote{font-size:.73rem;color:#bdccdb;line-height:1.3;text-align:center}.b2b .b2b-note,.b2b .b2b-feedback{margin-top:.45rem;padding:.55rem .7rem;border-radius:9px;font-size:.84rem;line-height:1.45;background:#101d2b;border:1px solid #64839870}.b2b .b2b-feedback[data-kind="error"]{border-color:#d39b72;color:#ffe2ba}.b2b .b2b-feedback[data-kind="success"]{border-color:#85e6aa;color:#befbce;background:#20483a}.b2b .b2b-supply{display:flex;align-items:center;flex-wrap:wrap;gap:.2rem}.b2b .b2b-supply span{padding:.2rem .42rem;border:1px solid #526f88;border-radius:6px}.b2b .b2b-supply .next{color:#ffe6a4;border-color:#ffe6a4;font-weight:bold}
@media(max-width:640px){.b2b{padding:.45rem}.b2b .b2b-play{grid-template-columns:minmax(0,1fr) minmax(82px,95px);gap:.35rem}.b2b .b2b-arrows{grid-template-columns:repeat(3,minmax(25px,1fr));grid-template-rows:repeat(2,minmax(41px,1fr));gap:2px}.b2b .b2b-arrows button{min-height:40px;font-size:1.25rem}.b2b .b2b-keynote{font-size:.68rem}.b2b .b2b-reset{font-size:.8rem}.b2b .b2b-board{gap:2px;padding:3px}.b2b .b2b-cell{border-radius:5px}}
@media(max-width:420px) and (orientation:portrait){.b2b .b2b-play{grid-template-columns:minmax(0,1fr)}.b2b .b2b-control{grid-template-columns:1fr 1fr;align-items:center;justify-items:stretch}.b2b .b2b-control h4,.b2b .b2b-keynote{display:none}.b2b .b2b-arrows{grid-template-columns:repeat(4,minmax(38px,1fr));grid-template-rows:auto;grid-column:1/-1}.b2b .b2b-arrows button[data-dir]{grid-column:auto;grid-row:1}.b2b .b2b-reset{grid-column:1/-1}.b2b .b2b-board{max-width:320px}}
@media(orientation:landscape) and (max-height:550px){.b2b .b2b-board{max-width:min(420px,calc(100vh - 86px));}}
@media(prefers-reduced-motion:reduce){.b2b .b2b-cell{animation:none!important}}
`;
const tileColor=v=>({2:'#9cbbd9',4:'#8bd1be',8:'#dacb85',16:'#eabb67',32:'#e88a79',64:'#b3a1ec'}[v]??'#e6c591');
function element(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function mount(key,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config}),slide=key.startsWith('C16'),cols=slide?f.cols:4,n=slide?f.cols*f.rows:16;
 const el=element('section','b2b');el.style.setProperty('--accent',palette[f.style][0]);el.style.setProperty('--accent2',palette[f.style][1]);
 const style=element('style');style.textContent=CSS;el.append(style,element('h3','b2b-theme',f.label));
 const summary=element('div','b2b-summary'),play=element('div','b2b-play'),board=element('div','b2b-board');
 board.style.setProperty('--cols',cols);board.setAttribute('role','group');board.setAttribute('aria-label',slide?'直滑盤面':'2048合量盤面');board.tabIndex=0;
 const control=element('div','b2b-control');control.append(element('h4','','方向控制'));
 const arrows=element('div','b2b-arrows');
 for(const d of ['up','left','down','right']){const b=element('button','',dirIcon[d]);b.type='button';b.dataset.dir=d;b.setAttribute('aria-label',dirText[d]);arrows.append(b);}
 const retry=element('button','b2b-reset','免費重試');retry.type='button';retry.dataset.action='reset';
 control.append(arrows,retry,element('p','b2b-keynote','也可使用方向鍵。'));
 const cells=Array.from({length:n},(_,i)=>{const b=element(slide?'button':'div','b2b-cell');b.dataset.cell=i;if(slide)b.type='button';board.append(b);return b;});
 play.append(board,control);const info=element('div','b2b-note'),feedback=element('div','b2b-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 el.append(summary,play,info,feedback);container.append(el);let announced=false,lastAnimatedMove=0;
 const pill=(name,ok)=>{const e=element('span','b2b-pill',name);if(ok!==undefined)e.dataset.ok=String(ok);return e;};
 function render(s){
  if(s.status==='idle')return;
  summary.replaceChildren(pill('操作 '+s.moves+' 次'));
  const animateMove=s.moves>lastAnimatedMove;lastAnimatedMove=s.moves;
  if(slide){
   const goals=slideGoals(f,s);
   goals.arrived.forEach((ok,i)=>summary.append(pill((i===0?'A ':'B ')+f.players[i]+'：'+(ok?'已停靠':'未停靠'),ok)));
   if(f.quota)summary.append(pill(f.mark+' '+s.visited.length+'／'+f.quota,s.visited.length>=f.quota));
   for(let i=0;i<n;i++){
    const b=cells[i],p=s.positions.indexOf(i),target=f.targets.indexOf(i),block=f.blocks.includes(i),mark=f.marks.includes(i),visited=s.visited.includes(i);
    b.className='b2b-cell'+(block?' block':'')+(target>=0?' goal':'')+(target>=0&&target===p?' good':'')+(s.path.includes(i)?' path':'')+(p===s.selected?' selected':'')+(p>=0&&s.path.at(-1)===i?' path-piece':'');
    b.replaceChildren();
    if(block)b.append(element('span','',f.block));
    else if(p>=0){b.innerHTML=slideIcon(f.style,p);b.append(element('span','b2b-glyph',p===0?'A':'B'));
      if(animateMove&&s.path.at(-1)===i&&s.from>=0&&!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches){const from=cells[s.from].getBoundingClientRect(),to=b.getBoundingClientRect();b.querySelector('svg')?.animate?.([{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px)'},{transform:'translate(0,0)'}],{duration:220,easing:'cubic-bezier(.12,.56,.3,1)'});}}
    else if(target>=0)b.append(element('span','b2b-target',target===0?'◎ A':'◎ B'));
    else if(mark)b.append(element('span','b2b-stamp'+(visited?' ok':''),visited?'✓':'✦'));
    if(target>=0)b.append(element('span','b2b-marker',target===p?'✓':target===0?'A座':'B座'));
    if(mark&&p>=0)b.append(element('span','b2b-marker',visited?'✓':'✦'));
    b.setAttribute('aria-label',spot(i,cols)+'：'+(block?f.block:p>=0?f.players[p]+'（'+(p===s.selected?'已選擇':'可選')+'）':target>=0?f.players[target]+'的'+f.dest:mark?f.mark+(visited?'已取得':'未取得'):'空地'));
    b.setAttribute('aria-pressed',String(p===s.selected));b.disabled=s.paused||s.status==='complete';
   }
   info.textContent='目前選擇：'+(s.selected===0?'A ':'B ')+f.players[s.selected]+'。金框 A'+(f.players.length>1?'／B':'')+' 是對應停靠座；'+f.block+'會擋住滑件。'+(f.quota?'✦ 是沿途印記，✓ 表示已經收集。':'')+(f.players.length>1?'另一個滑件也能成為阻擋。':'');
  }else{
   const goals=mergeGoals(f,s.board);
   f.goals.forEach((g,i)=>summary.append(pill((g.at===undefined?'任一格':spot(g.at,4))+'：'+g.value+'份 '+(goals[i]?'✓':'未達成'),goals[i])));
   summary.append(pill('空位 '+s.board.filter(v=>!v).length),pill('最高 '+Math.max(...s.board)+'份'));
   const supply=element('div','b2b-supply');supply.append(element('strong','','接下來補件：'));
   const remaining=f.supply.length-s.nextIndex;
   for(let i=0;i<Math.min(4,remaining);i++)supply.append(element('span',i===0?'next':'',String(f.supply[s.nextIndex+i])));
   if(!remaining)supply.append(element('span','','供應已用完'));
   const scan=f.reverse?'右下起向左掃，逐列向上':'左上起向右掃，逐列向下';
   const period=Math.min(4,f.supply.length),pattern=f.supply.slice(0,period),repeating=period>0&&f.supply.length%period===0&&f.supply.every((v,i)=>v===pattern[i%period]);
   const full=repeating?'固定順序 '+pattern.join('→')+'，共'+(f.supply.length/period)+'組'+f.supply.length+'盒。':'補件依固定序列。';
   info.replaceChildren(supply,element('p','','剩餘供件 '+remaining+'／'+f.supply.length+'。補件順序：'+scan+'找第一個空格。'+full+'用完不再補件，沒有移動也不補。'));
   if(!repeating){const d=element('details');d.append(element('summary','','完整固定供件'),element('p','',f.supply.join(' → ')));info.append(d);}
   for(let i=0;i<n;i++){
    const b=cells[i],v=s.board[i],target=f.goals.find(g=>g.at===i);b.className='b2b-cell'+(v?' tile':'')+(target?' goal':'')+(target&&target.value===v?' good':'')+(animateMove&&s.spawn===i?' new':animateMove&&s.changed?.includes(i)&&v?' changed':'');
    b.style.setProperty('--tilecol',tileColor(v));b.replaceChildren();
    if(v){b.append(element('span','b2b-number',String(v)));b.insertAdjacentHTML('beforeend',tileIcon(f.style));}
    if(target)b.append(element('span','b2b-marker','目標 '+target.value+(target.value===v?' ✓':'')));
    b.setAttribute('aria-label',spot(i,4)+'：'+(v?v+'份'+f.chip:'空格')+(target?'；目標'+target.value+'份':''));
   }
  }
  feedback.textContent=s.paused?'暫停中，回到遊戲後原盤續玩。':s.feedback;feedback.dataset.kind=s.feedbackType;
  arrows.querySelectorAll('button').forEach(b=>{b.disabled=s.paused||s.status==='complete';});
  if(s.status==='complete'&&!announced){announced=true;onResult({success:s.result.success,gameId:key.slice(0,3),versionId,academyId,moves:s.moves});playSound(s.result.success?'success':'failure');}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:key.slice(0,3),versionId,academyId,fixtureId:key},onChange:render});
 function reset(){onReset();announced=false;lastAnimatedMove=0;session.reset();}
 function action(a){
  const before=session.getState();if(!session.dispatch(a))return;
  const after=session.getState();if(after.status==='complete')return;
  playSound(after.feedbackType==='error'?'error':after.moves!==before.moves?'interaction':'click');
 }
 session.listen(el,'click',e=>{
  const b=e.target.closest('button');if(!b||!el.contains(b))return;
  if(b.dataset.dir)action({type:'move',dir:b.dataset.dir});
  else if(b.dataset.action==='reset')reset();
  else if(slide&&b.dataset.cell!==undefined)action({type:'select',cell:Number(b.dataset.cell)});
 });
 session.listen(el,'keydown',e=>{if(!keyDir[e.key]||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return;e.preventDefault();action({type:'move',dir:keyDir[e.key]});});
 session.start();session.bindFocus(document,window);
 return {dispose(){session.leave();el.remove();},reset,getState:session.getState};
}
const entries=(id,name,versions)=>({id,name,versions:versions.map(([versionId,versionName,academies])=>({id:versionId,name:versionName,themes:academies.map(academyId=>({academyId,label:fixture(versionId+':'+academyId).label,playerGuide:guide(versionId+':'+academyId)}))})),resolveConfig,mount:options=>mount(options.versionId+':'+options.academyId,options)});
export const games=[
 entries('C16','直滑停靠',[['C16-1','固定阻擋',['20','05']],['C16-2','可動借位',['08','27']],['C16-3','沿途穿印及終點',['02','39']]]),
 entries('C21','2048',[['C21-1','單值目標',['21','36']],['C21-2','位置/雙目標',['25','40']]])
];

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>fixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>fixture(key),validate:f=>{
  assertFixtureShape(f,templates);
 if(versionId.startsWith('C16-')){const len=f.cols*f.rows,ok=x=>Number.isInteger(x)&&x>=0&&x<len;
 if(![f.blocks,f.start,f.targets,f.marks].every(a=>a.every(ok))||new Set(f.start).size!==f.start.length||f.start.some(x=>f.blocks.includes(x))||f.targets.some(x=>f.blocks.includes(x))||f.start.length!==f.targets.length||!Number.isInteger(f.quota)||f.quota<0||f.quota>f.marks.length)throw Error('滑件位置或印記額度不合法');
 }else{const power=v=>v===0||Number.isSafeInteger(v)&&v>0&&(v&(v-1))===0;
 if(f.initial.length!==16||!f.initial.every(power)||!f.supply.every(v=>v>0&&power(v))||!f.goals.length||f.goals.some(g=>!power(g.value)||g.value<=0||g.index!==undefined&&(!Number.isInteger(g.index)||g.index<0||g.index>15)))throw Error('合併題盤不合法');}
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
