import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** 第2批 C23、C25、C59：三種獨立權威，重用格盤呈現與生命週期。
 * 固定示範盤面是可更換的代表性合法題材，不是正式故事關卡；M11 見證不在玩家端。
 */
import {createSession} from '../shared/session.mjs';
const clone=structuredClone;
const DIR={U:{r:-1,c:0,label:'上',arrow:'↑'},D:{r:1,c:0,label:'下',arrow:'↓'},L:{r:0,c:-1,label:'左',arrow:'←'},R:{r:0,c:1,label:'右',arrow:'→'}};
const axisName=a=>a==='r'?'橫列':'直欄';
const cells=s=>s.split('');
const fixtures={};
function tile(key,{rows,cols,initial,target,lockedRows=[],lockedCols=[],...theme}){
 fixtures[key]={...theme,rows,cols,initial:cells(initial),target:cells(target),lockedRows,lockedCols,mode:key.startsWith('C23')?'axis':'slide'};
}
tile('C23-1:27',{rows:3,cols:3,initial:'528763914',target:'123456789',label:'借來的三排扇片',object:'扇片',skin:'craft',lex:'digits',intro:'工藝學院的扇片樣板亂了順序：把編號扇片循環轉回正確紋樣。'});
tile('C23-1:09',{rows:3,cols:4,initial:'BCKIHAGLEJFD',target:'ABCDEFGHIJKL',label:'山背展布的雙列錯印',object:'展布印片',skin:'cloth',lex:'letters',intro:'醫學學院為展覽準備的十二枚印片，長方布框每條可獨立捲動；先前捲過的印片也會被直欄帶走。'});
tile('C23-2:07',{rows:4,cols:4,initial:'CACBBABCADDDACDB',target:'AABBAABBCCDDCCDD',lockedRows:[1],lockedCols:[2],label:'看不出哪一滴是第一滴',object:'氣象圖牌',skin:'weather',lex:'weather',intro:'氣象學院把雲雨風晴標記排成四區；同一圖形代表同一種天氣，而非真實天候操作。'});
tile('C23-2:15',{rows:3,cols:4,initial:'BBAAAABABBAB',target:'AABBABABBBAA',lockedRows:[2],lockedCols:[1,2],label:'三排窗只有兩個字',object:'記憶窗片',skin:'memory',lex:'memory',intro:'記憶窗只刻著兩種圖樣；部分捲軸被封住，窗片仍可跟其他可用捲軸一起轉動，不改寫真實記憶。'});
tile('C25-1:04',{rows:3,cols:3,initial:'1356482_7',target:'1234_5678',label:'把借景窗的葉子排回原處',object:'窗片',skin:'leaf',lex:'digits',intro:'空間學院的借景窗樣板由八片葉刻拼成，中央保留空窗作為景物通孔；空窗不是普通片。'});
tile('C25-1:09',{rows:3,cols:4,initial:'ACFDIEBH_JGK',target:'ABCDEFGHIJK_',label:'異形椅展的完整門牌',object:'門牌印片',skin:'cloth',lex:'letters',intro:'十二格門牌展框要排回正確幕次，右下保留抽換口；開口只能借給緊鄰的牌片。'});
tile('C25-2:27',{rows:3,cols:4,initial:'51248#3796_A',target:'12345#6789A_',label:'那枚舊扣不動',object:'袖套扣片',skin:'craft',lex:'digits',intro:'袖套試板中央的舊扣固定不動，四周的扣片只能繞著它慢慢滑入空位。'});
tile('C25-2:14',{rows:4,cols:3,initial:'4126#37A598_',target:'1234#56789A_',label:'河岸的紙格不能搬',object:'渡口紙格',skin:'paper',lex:'digits',intro:'空帆渡口的紙格樣板旁有真石扣，紙格能滑，石扣卻不能穿過或抬起。'});
tile('C25-3:09',{rows:3,cols:3,initial:'ABBA_CCBC',target:'AABBBCCC_',label:'一疊同款的帽口紙片',object:'帽口紙片',skin:'cloth',lex:'flower',intro:'把三種帽口章花排成展示圖；同圖樣的紙片完全可以互相替代。'});
tile('C25-3:28',{rows:3,cols:4,initial:'AAABABCB_CCB',target:'AABBAABBCCC_',label:'兩岸餐墊不必全一樣',object:'餐墊',skin:'stone',lex:'food',intro:'歷史學院席案上的三種餐墊各有圖案，同款不分先後；把紋樣排成展覽桌的席次。'});
const baseFaces={top:'1',bottom:'6',north:'2',south:'5',east:'3',west:'4'};
function die(key,theme){fixtures[key]={...theme,mode:'die',initialFaces:baseFaces,gates:theme.gates??{},walls:theme.walls??[]};}
die('C59-1:20',{rows:4,cols:4,start:12,goal:3,walls:[5,10],goalTop:'3',goalNorth:'6',label:'百幕機城六面機件',object:'機件',skin:'metal',lex:'gear',intro:'六面機件必須以指定面向放進展示料位。只是縮尺剛體試件，不操作天幕巨掌。'});
die('C59-1:27',{rows:3,cols:5,start:10,goal:4,walls:[5,8],goalTop:'6',goalNorth:'5',label:'百面袖套的六面骰具',object:'骰具',skin:'craft',lex:'tools',intro:'工匠試做六面袖套標記塊，必須把成品翻到展示槽並對準上緣。'});
die('C59-2:04',{rows:4,cols:4,start:12,goal:3,walls:[4,10,14],gates:{9:'2',7:'3'},goalTop:'2',goalNorth:'4',label:'摺路固定接合的骰道',object:'方磚',skin:'leaf',lex:'leaves',intro:'固定接合的地表模型有兩枚底印門；方磚只能以相符的一面壓上門印，兩道門都要經過。'});
die('C59-2:39',{rows:3,cols:5,start:0,goal:14,walls:[3,9,11],gates:{6:'5',13:'4'},goalTop:'1',goalNorth:'2',label:'退休器座的六面承紋仿塊',object:'仿塊',skin:'stone',lex:'runes',intro:'退休器座仿塊的底印必須與承座相合；只翻滾仿塊，不改造真正承紋坯。'});
const glyphs={
 digits:{'1':'✿','2':'◈','3':'❖','4':'✦','5':'☽','6':'❋','7':'✚','8':'⌘','9':'❈','A':'◆'},
 letters:{A:'✛',B:'❖',C:'❋',D:'✦',E:'☽',F:'✥',G:'✾',H:'◈',I:'✺',J:'✚',K:'✧',L:'❈'},
 weather:{A:'☁',B:'☂',C:'≋',D:'☀'}, memory:{A:'✧',B:'☾'}, flower:{A:'✿',B:'✤',C:'❋'},food:{A:'◇',B:'≋',C:'❋'},
 gear:{'1':'✹','2':'◈','3':'✚','4':'☽','5':'✢','6':'❖'},tools:{'1':'❋','2':'✦','3':'◈','4':'✥','5':'☾','6':'❖'},
 leaves:{'1':'❧','2':'✦','3':'✿','4':'◈','5':'☽','6':'❋'},runes:{'1':'◆','2':'✦','3':'⟐','4':'✕','5':'☽','6':'❖'}
};
export const listFixtures=()=>Object.keys(fixtures);
export function getFixture(key){if(!fixtures[key])throw Error('未實作的題材 '+key);return clone(fixtures[key]);}
export function adjacent(f,i,j){return Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<f.rows*f.cols&&j>=0&&j<f.rows*f.cols&&Math.abs(Math.floor(i/f.cols)-Math.floor(j/f.cols))+Math.abs(i%f.cols-j%f.cols)===1;}
function posName(f,i){return Number.isInteger(i)&&i>=0&&i<f.rows*f.cols?'第'+(Math.floor(i/f.cols)+1)+'列第'+(i%f.cols+1)+'格':'盤外';}
function allCells(f,b){const count=f.target.reduce((n,x,i)=>n+(x!=='#'&&x===b[i]?1:0),0),total=f.target.filter(x=>x!=='#').length;return {count,total,success:count===total&&f.target.every((v,i)=>v===b[i])};}
export function axisShift(f,board,axis,index,dir){
 const n=axis==='r'?f.rows:f.cols;
 if(!['r','c'].includes(axis)||!Number.isInteger(index)||index<0||index>=n||![-1,1].includes(dir))return {error:'請按盤面旁的方向鍵，選一個橫列或直欄。'};
 if((axis==='r'?f.lockedRows:f.lockedCols).includes(index))return {error:'第'+(index+1)+axisName(axis)+'的捲軸已鎖，不能直接轉這一條；仍可轉其他未鎖的捲軸。'};
 const ix=axis==='r'?Array.from({length:f.cols},(_,c)=>index*f.cols+c):Array.from({length:f.rows},(_,r)=>r*f.cols+index);
 const next=board.slice();for(let k=0;k<ix.length;k++)next[ix[(k+dir+ix.length)%ix.length]]=board[ix[k]];
 return {board:next,affected:ix,feedback:'第'+(index+1)+axisName(axis)+'整條向'+(axis==='r'?(dir===1?'右':'左'):(dir===1?'下':'上'))+'移一格，最末的牌從另一端回來。'};
}
export function slideTile(f,board,index){
 if(!Number.isInteger(index)||index<0||index>=board.length)return {error:'請在盤面內選牌片。'};
 const blank=board.indexOf('_');
 if(board[index]==='#')return {error:posName(f,index)+'的舊扣固定，不可移走或滑進。'};
 if(index===blank)return {error:posName(f,index)+'是空位；請點緊鄰它的牌片。'};
 if(!adjacent(f,index,blank))return {error:posName(f,index)+'的牌片不貼著空位，不能跳格。先挪與空位相鄰的牌片。'};
 const out=board.slice();out[blank]=board[index];out[index]='_';
 return {board:out,affected:[index,blank],feedback:'將 '+board[index]+' 牌從'+posName(f,index)+'滑到'+posName(f,blank)+'；空位隨之換到原處。'};
}
export function rollFaces(p,d){
 const {top,bottom,north,south,east,west}=p;
 if(d==='R')return {top:west,bottom:east,north,south,east:top,west:bottom};
 if(d==='L')return {top:east,bottom:west,north,south,east:bottom,west:top};
 if(d==='U')return {top:south,bottom:north,north:top,south:bottom,east,west};
 if(d==='D')return {top:north,bottom:south,north:bottom,south:top,east,west};
 return null;
}
export function rollStep(f,s,d){
 if(!DIR[d])return {error:'請選上、下、左、右四個方向之一。'};
 const {r,c,label}=DIR[d],rr=Math.floor(s.position/f.cols)+r,cc=s.position%f.cols+c;
 if(rr<0||rr>=f.rows||cc<0||cc>=f.cols)return {error:'從'+posName(f,s.position)+'向'+label+'會翻出盤面，沒有落腳處。'};
 const position=rr*f.cols+cc;
 if(f.walls.includes(position))return {error:posName(f,position)+'有固定石屏，不能翻上去。'};
 const faces=rollFaces(s.faces,d),needed=f.gates[position];
 if(needed&&faces.bottom!==needed)return {error:posName(f,position)+'底印門需要 '+needed+'，這次向'+label+'翻後底面是 '+faces.bottom+'，無法通過；方塊留在原格。'};
 const visited=[...new Set([...s.visited,...(needed?[position]:[])])];
 return {position,faces,visited,affected:[s.position,position],feedback:'向'+label+'翻到'+posName(f,position)+'；頂面 '+faces.top+'、底面 '+faces.bottom+(needed?'，已通過底印門 '+needed+'。':'。')};
}
export function goalState(f,s){
 if(f.mode!=='die')return allCells(f,s.board);
 const reached=s.position===f.goal,top=s.faces.top===f.goalTop,north=s.faces.north===f.goalNorth,gates=Object.keys(f.gates).map(Number).filter(i=>!s.visited.includes(i));
 return {reached,top,north,gates,success:reached&&top&&north&&gates.length===0};
}
export function makePrototype(key,config){ const f=config??getFixture(key);
 const initial=()=>({board:f.initial?.slice()??null,position:f.start??null,faces:f.initialFaces?clone(f.initialFaces):null,visited:[],moves:0,rejected:0,feedback:'',error:false,affected:[],result:null});
 return {kind:'challenge',canPause:true,initial,reduce(s,a){
  if(s.status==='complete')return s;let next;
  if(f.mode==='axis'&&a.type==='axis')next=axisShift(f,s.board,a.axis,a.index,a.dir);
  else if(f.mode==='slide'&&a.type==='tile')next=slideTile(f,s.board,a.index);
  else if(f.mode==='die'&&a.type==='roll')next=rollStep(f,s,a.dir);
  else if(f.mode==='die'&&a.type==='tile'){
   if(a.index===s.position)next={error:'這是目前'+f.object+'的位置；請點上下左右緊鄰的格子，或使用箭頭。'};
   else if(!adjacent(f,s.position,a.index))next={error:posName(f,a.index)+'不與目前格相鄰；每次翻一格。'};
   else next=rollStep(f,s,Object.keys(DIR).find(d=>s.position+DIR[d].r*f.cols+DIR[d].c===a.index));
  }else return s;
  if(next.error)return {...s,rejected:s.rejected+1,feedback:next.error,error:true,affected:[]};
  const out={...s,...next,moves:s.moves+1,error:false};
  const g=goalState(f,out);
  if(g.success)return {...out,status:'complete',result:{success:true,moves:out.moves},feedback:'成功！所有公開目標都達成了。'};
  if(f.mode==='die'&&g.reached)out.feedback+=' 已到終點，但'+[!g.top?'頂面還不對':'',!g.north?'上緣還不對':'',g.gates.length?'仍缺 '+g.gates.length+' 道底印門':''].filter(Boolean).join('、')+'，可繼續翻滾。';
  return out;
 }};
}
function guideFor(f){
 const obj=f.object,axis=f.mode==='axis',die=f.mode==='die',same=f.mode!=='die'&&new Set(f.target.filter(v=>v!=='#'&&v!=='_')).size<f.target.filter(v=>v!=='#'&&v!=='_').length;
 if(axis)return {goal:'照「目標樣板」，把全部'+obj+'排回指定圖樣。',controls:'按盤面四周箭頭，每次捲動整條橫列或直欄；跑出邊緣的牌會從另一端回來。',success:'每一格圖樣和樣板相同（✓）即過關。',failure:'沒有時間或步數上限。可繼續調整；免費重試會回到同一盤。',rules:[f.intro,...(f.lockedRows.length?['鎖住的是整條捲軸的按鈕，而不是格子；未鎖的另一方向仍可搬動格內牌片。']:[]),...(same?['相同圖樣完全等價，無隱藏身份。']:[])],demo:'想像一列 甲乙丙，按向右變成 丙甲乙。按同一列向左又還原；盤面沒有空格。',hint:'先挑一條有多枚牌不在正位的橫列或直欄想想。兩種方向互相影響；剛對好的牌也可能被另一條帶動。'};
 if(!die)return {goal:'依樣板移動'+obj+'，把每一格和唯一空位排回指定位置。',controls:'直接點緊鄰空位的牌片，就會滑進空位；不能斜走、跳格或任意對換。可滑的牌有亮邊。',success:'所有牌片和空位都與樣板一致即通過。',failure:'不限時、不限步數。若不能移動，畫面會說明位置及原因；可免費重試同一盤。',rules:[f.intro,...(f.target.includes('#')?['固定舊扣不能滑進或滑出；只能沿外側繞路。']:[]),...(same?['相同圖案的牌片不問原來是哪一枚，可以互換。']:[])],demo:'一列「甲、空位、乙」中，點甲會成「空位、甲、乙」；此時乙不相鄰，不能直接跳到空位。',hint:'留意空位現在在哪裡。先把它帶到想移動的牌旁邊；搬完一片後空位會換位置，後續要再繞路。'};
 const hasGates=Object.keys(f.gates).length>0;
 return {goal:'把'+obj+'翻到金色終點，讓頂面 '+f.goalTop+'、朝畫面上方的面 '+f.goalNorth+' 對準終點標記'+(hasGates?'，並經過全部底印門。':'。'),controls:'點方塊上下左右緊鄰的格子（或箭頭）。每走一格，所有六個面都會一起翻轉。',success:'正確到終點、頂面與上緣兩面都相符'+(hasGates?'，且每道底印門都實際通過。':'。'),failure:'沒有時間或步數限制；撞石屏、翻出界'+(hasGates?'、底面印記錯誤':'')+'會被拒絕並保留當前位置。終點朝向不符仍可以出去重翻。',rules:[f.intro,'上緣指方塊朝盤面上方的側面；六面圖會同時更新，數字不隨機。',...(hasGates?['底印門看的是翻到門格後著地的那一面，不是翻之前的底面。通過的門會留 ✓。']:[])],demo:'向右翻，原本左側的面會變成頂面，原頂面則變成右側；向左翻會回到原朝向。',hint:'只走最近路不一定會讓印記對準。六面圖記錄目前哪一面朝哪裡；沿小圈翻滾可改變朝向，再決定要從哪裡進終點。'};
}
const style=`
.b2c{--accent:#eac888;--light:#a9e7db;--base:#162f38;--tile:#214c4e;--shade:#153638;color:#f0f7f4;font:inherit;container-type:inline-size;margin-top:.5rem;min-width:0}
.b2c.skin-craft{--accent:#f4c67a;--base:#30231d;--tile:#644532;--shade:#342b23;--light:#efd7a0}
.b2c.skin-cloth{--accent:#ffcfa5;--base:#301e37;--tile:#603652;--shade:#382238;--light:#c8d7f4}
.b2c.skin-weather{--accent:#f3d98b;--base:#20354b;--tile:#345a7f;--shade:#223548;--light:#9ee9f3}
.b2c.skin-memory{--accent:#edc8fe;--base:#27223e;--tile:#584271;--shade:#36334c;--light:#bfe9fb}
.b2c.skin-leaf{--accent:#f2cf73;--base:#213d39;--tile:#386b56;--shade:#263f35;--light:#d2f1c8}
.b2c.skin-paper{--accent:#eecb89;--base:#3f322a;--tile:#785a40;--shade:#4a392e;--light:#f4e7cc}
.b2c.skin-stone{--accent:#f2d28c;--base:#34373c;--tile:#565d6c;--shade:#343744;--light:#a7f2e2}
.b2c.skin-metal{--accent:#f2d276;--base:#1e3441;--tile:#3f657e;--shade:#233d4c;--light:#bee9f9}
.b2c,.b2c *{box-sizing:border-box}
.b2c-intro{padding:.5rem .75rem;color:#e9f1ef;font-size:.9rem;line-height:1.5;margin:0;border-left:2px solid var(--accent)}
.b2c-shell{background:radial-gradient(ellipse at 40% 0%,var(--tile),transparent 70%),var(--base);border:1px solid color-mix(in srgb,var(--accent) 45%,transparent);border-radius:16px;padding:.65rem;box-shadow: inset 0 0 0 4px #0002,0 6px 20px #0003;min-width:0}
.b2c-status,.b2c-progress,.b2c-act{margin:.2rem 0 .45rem;line-height:1.4;overflow-wrap:anywhere}.b2c-status{font-weight:650;color:var(--light);font-size:.94rem}.b2c-status.error{color:#ffd0b9}.b2c-msg{background:#09191bd0;padding:.45rem .6rem;border-radius:9px;border-left:3px solid var(--accent);min-height:3.2rem}.b2c-msg.done{border-color:#91e5b3}
.b2c-progress{font-size:.82rem;color:#dbe5e9}.b2c-progress strong{color:var(--accent)}
.b2c-area{display:flex;gap:.7rem;flex-wrap:wrap;align-items:flex-start;justify-content:center;min-width:0}.b2c-side{flex: 1 1 145px;max-width:220px;min-width:120px}.b2c-boardbox{flex:1 1 270px;min-width:0;max-width:460px}.b2c-title{font-size:.87rem;color:var(--accent);letter-spacing:.06em;margin:0 0 .35rem;text-align:center;font-weight:700}
.b2c-board,.b2c-target{display:grid;gap:4px;grid-template-columns:repeat(var(--cols),minmax(0,1fr));align-items:center;min-width:0}
.b2c-board.axis{grid-template-columns: minmax(28px,.66fr) repeat(var(--cols), minmax(0,1.4fr)) minmax(28px,.66fr);grid-auto-rows:auto}
.b2c-tile{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;aspect-ratio:1;border-radius:9px;border:1px solid #b6d9db55;background:linear-gradient(150deg,#ffffff16,#0004),var(--tile);box-shadow:inset 0 0 0 2px #17202335;min-width:0;color:#fff;padding:1px;line-height:1.15}
.b2c-board button.b2c-tile{cursor:pointer;touch-action:manipulation;font:inherit}.b2c-tile .mark{font-size:clamp(19px,7cqi,36px);font-family:serif;line-height:1;text-shadow:0 2px 2px #0008;display:block;color:var(--accent)}.b2c-tile small{font-size:clamp(10px,2.8cqi,15px);color:#f8f6ec;font-weight:800}
.b2c-tile.ok{border-color:#9edaaa;background:linear-gradient(145deg,#c4f5c229,#112d2b9e),var(--tile)}.b2c-tick{position:absolute;top:1px;right:3px;font-size:.75rem;color:#bcffd0;font-weight:800;pointer-events:none}
.b2c-tile.highlight{outline:2px solid var(--accent);outline-offset:-3px;filter:brightness(1.1)}.b2c-tile.can-slide{border:2px solid #fff1a8;box-shadow:0 0 7px #eed87e60}
.b2c-tile.blank{background:#071819a0;box-shadow:inset 0 2px 7px #000b;border:1px dashed var(--light)}.b2c-tile.blank .mark{color:var(--light)}.b2c-locked,.b2c-tile.wall{background:repeating-linear-gradient(135deg,#26333c,#26333c 5px,#405160 6px,#405160 9px);color:#f6f1db}.b2c-tile.b2c-locked .mark,.b2c-tile.wall .mark{color:#f9e2ba}
.b2c-axis,.b2c-btn{font:inherit;color:#f7f1d1;border:1px solid #a9c4c67a;background:linear-gradient(#546570,#253944);border-radius:7px;font-weight:bold;cursor:pointer;min-height:34px;touch-action:manipulation;padding:.15rem .2rem;line-height:1.1}.b2c-axis:hover,.b2c-btn:hover{filter:brightness(1.25)}.b2c-axis[aria-disabled=true]{background:#252d36;border-style:dashed;color:#d8c0ad;font-size:.75rem}.b2c-axis span{display:block;font-size:1.15rem;color:var(--accent)}
.b2c-target{gap:3px;padding:4px;background:#09191b85;border-radius:10px;border:1px solid #fff2}.b2c-target .b2c-tile{border-radius:4px}.b2c-target .b2c-tile .mark{font-size:clamp(14px,4cqi,23px)}.b2c-target .b2c-tile small{font-size:.72rem}
.b2c-help{font-size:.76rem;color:#d6e4e5;line-height:1.45;padding:.35rem 0;margin:0}.b2c-actions{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;justify-content:center;margin-top:.6rem}.b2c-btn{padding:.45rem .7rem;min-height:40px}.b2c-btn:disabled,.b2c-board button:disabled,.b2c-axis:disabled{cursor:default;opacity:.8}
.b2c-board.dice .b2c-tile{background:linear-gradient(145deg,#ffffff13,#0003),var(--shade)}.b2c-board.dice .goal{border:2px solid #ffe281;background:radial-gradient(#b7892b99,#2b3425);box-shadow:0 0 8px #eecd7855}.b2c-board.dice .gate{border:2px dashed #8bdcc9}.b2c-board.dice .passed{border-style:solid;border-color:#c5ffaa}.b2c-board.dice .near{border-color:var(--light);cursor:pointer}
.b2c-board.dice .cubeTile{background:linear-gradient(145deg,#efe0b827,#0002),var(--tile);outline:2px solid var(--accent);outline-offset:-2px}.b2c-cube{width:78%;height:auto;max-height:84%;filter:drop-shadow(1px 3px 2px #0008)}.b2c-note{font-size:.69rem;text-align:center;color:#fff0ae}.b2c-gate-num{font-size:1.08rem;font-weight:900;color:#f4ffdb}.b2c-die-stat{font-size:.9rem;line-height:1.4;color:#edf5ea}
.b2c-net{display:grid;gap:3px;grid-template-columns:repeat(4,minmax(0,1fr));max-width:210px;margin:.2rem auto}.b2c-net .b2c-tile{aspect-ratio:1.12;border-radius:6px}.b2c-net .b2c-tile .mark{font-size:1.05rem}.b2c-net .b2c-tile small{font-size:.62rem}.b2c-net .current-top{border:2px solid var(--accent)}.b2c-net .current-bottom{border:1px dashed var(--light)}.b2c-dir{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-width:240px;margin:.5rem auto}.b2c-dir button{min-height:39px;white-space:nowrap}
.b2c-tile.shown{animation:b2cflash .32s ease-out}@keyframes b2cflash{from{filter:brightness(1.6);transform:scale(.96)}to{filter:brightness(1);transform:scale(1)}}
.b2c button:focus-visible{outline:3px solid #fff0a0!important;outline-offset:2px}.b2c.success .b2c-shell{border-color:#85e6ac}.b2c-paused{color:#fbe8b0;text-align:center;margin:.3rem 0}
@container (max-width:535px){.b2c-shell{padding:.45rem}.b2c-area{gap:.35rem;display:flex;flex-direction:column}.b2c-side{display:flex;align-items:center;gap:.45rem;max-width:100%;width:100%;flex:auto}.b2c-side>div:first-child{width:min(42%,128px);flex:0 0 auto}.b2c-side .b2c-help{flex:1}.b2c-boardbox{width:100%;flex:auto;max-width:380px;align-self:center}.b2c-side.dice-side>div:first-child{width:46%;min-width:126px}.b2c-net{gap:2px}.b2c-tile .mark{font-size:clamp(16px,6.5cqi,30px)}.b2c-board.axis{grid-template-columns:minmax(38px,.66fr) repeat(var(--cols),minmax(0,1.4fr)) minmax(38px,.66fr)}.b2c-axis{min-height:38px}.b2c-board .b2c-tile{max-height:72px}.b2c-board.dice .b2c-tile{max-height:64px}.b2c-status{font-size:.86rem}.b2c-msg{min-height:2.9em}.b2c-intro{font-size:.82rem;padding:.3rem .5rem}}
@media(prefers-reduced-motion:reduce){.b2c-tile.shown{animation:none}}
`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const glyph=(f,v)=>glyphs[f.lex]?.[v]??v;
function symbol(f,v){return v==='_'?'<span class="mark">□</span><small>空位</small>':v==='#'?'<span class="mark">▣</span><small>固定</small>':'<span class="mark" aria-hidden="true">'+esc(glyph(f,v))+'</span><small>'+esc(v)+'</small>';}
const dataBtn=(axis,index,dir)=>'data-b2c-axis="'+axis+'" data-index="'+index+'" data-dir="'+dir+'"';
function aBtn(f,axis,i,d){
 const locked=(axis==='r'?f.lockedRows:f.lockedCols).includes(i),way=axis==='r'?(d===1?'右':'左'):(d===1?'下':'上'),arrow=axis==='r'?(d===1?'→':'←'):(d===1?'↓':'↑');
 return '<button type="button" class="b2c-axis" '+dataBtn(axis,i,d)+' aria-label="第'+(i+1)+axisName(axis)+'向'+way+(locked?'（鎖住）':'')+'" aria-disabled="'+locked+'"><span>'+arrow+'</span>'+(locked?'鎖':'')+'</button>';
}
function tileView(f,s,i,target=false){
 const v=(target?f.target:s.board)[i],same=v===f.target[i]&&v!=='#',blank=v==='_',wall=v==='#',canSlide=f.mode==='slide'&&!target&&!wall&&!blank&&adjacent(f,i,s.board.indexOf('_')),tag=target||f.mode==='axis'?'div':'button';
 const cls='b2c-tile '+(blank?'blank ':wall?'b2c-locked ':'')+(!target&&same?'ok ':'')+(!target&&s.affected.includes(i)?'highlight shown ':'')+(canSlide?'can-slide':'');
 const label=posName(f,i)+'：'+(blank?'空位':wall?'固定舊扣':v+' 牌')+(same&&!target?'，已對準目標':'')+(canSlide?'，可滑入空位':'');
 return '<'+tag+' class="'+cls+'" '+(tag==='button'?'type="button" data-b2c-tile="'+i+'"':'')+' aria-label="'+esc(label)+'">'+symbol(f,v)+(!target&&same?'<span class="b2c-tick" aria-hidden="true">✓</span>':'')+'</'+tag+'>';
}
function tileBoard(f,s){
 if(f.mode==='slide')return s.board.map((_,i)=>tileView(f,s,i)).join('');
 const cols=f.cols,rows=f.rows;let out='<span></span>';
 for(let i=0;i<cols;i++)out+=aBtn(f,'c',i,-1);out+='<span></span>';
 for(let r=0;r<rows;r++){out+=aBtn(f,'r',r,-1);for(let c=0;c<cols;c++)out+=tileView(f,s,r*cols+c);out+=aBtn(f,'r',r,1);}
 out+='<span></span>';for(let i=0;i<cols;i++)out+=aBtn(f,'c',i,1);out+='<span></span>';return out;
}
function cubeSVG(f,faces){
 return '<svg viewBox="0 0 72 78" class="b2c-cube" aria-hidden="true"><path d="M36 5 65 20 36 35 7 20Z" fill="#c9ab6c" stroke="#f5e1b0" stroke-width="2"/><path d="M7 20 36 35 36 70 7 55Z" fill="#4c696a" stroke="#bad3ce" stroke-width="2"/><path d="M36 35 65 20 65 55 36 70Z" fill="#795a39" stroke="#d3b484" stroke-width="2"/><g text-anchor="middle" font-family="system-ui" font-weight="bold" fill="#fff"><text x="36" y="25" fill="#322817" font-size="17">'+esc(faces.top)+'</text><text x="22" y="48" font-size="15">'+esc(faces.south)+'</text><text x="51" y="48" font-size="15">'+esc(faces.east)+'</text></g><path d="M36 5 65 20 36 35 7 20Z" fill="none" stroke="#ffefbf" stroke-width="1"/></svg>';
}
function dieBoard(f,s){
 return Array.from({length:f.cols*f.rows},(_,i)=>{
   const wall=f.walls.includes(i),gate=f.gates[i],goal=i===f.goal,on=i===s.position,near=adjacent(f,s.position,i),passed=s.visited.includes(i);
   const dir=Object.keys(DIR).find(d=>near&&s.position+DIR[d].r*f.cols+DIR[d].c===i);
   const cls='b2c-tile '+(wall?'wall ':gate?'gate ':'')+(goal?'goal ':'')+(on?'cubeTile ':'')+(near?'near ':'')+(passed?'passed ':'')+(s.affected.includes(i)?'shown':'');
   const mark=on?cubeSVG(f,s.faces):wall?'<span class="mark">▩</span><small>石屏</small>':goal?'<span class="mark">✦</span><small>終點</small>':gate?'<span class="b2c-gate-num">'+gate+(passed?' ✓':'')+'</span><small>底印門</small>':near?'<span class="mark">'+DIR[dir]?.arrow+'</span><small>翻至此格</small>':'<span class="mark" style="opacity:.3">·</span>';
   return '<button type="button" class="'+cls+'" data-b2c-tile="'+i+'" aria-label="'+esc(posName(f,i)+(on?'，'+f.object+'在此，頂面'+s.faces.top:wall?'，石屏':goal?'，終點':gate?'，底印門 '+gate+(passed?'已通過':'未通過'):near?'，可選擇翻至此格':''))+'">'+mark+'</button>';
 }).join('');
}
const faceLayout=[['north','上緣',1,0],['west','左側',0,1],['top','頂面',1,1],['east','右側',2,1],['bottom','底面',3,1],['south','下緣',1,2]];
function netView(f,s){
 return faceLayout.map(([k,label,c,r])=>'<div class="b2c-tile '+(k==='top'?'current-top':k==='bottom'?'current-bottom':'')+'" style="grid-column:'+(c+1)+';grid-row:'+(r+1)+'" aria-label="'+label+' '+s.faces[k]+'"><span class="mark">'+esc(s.faces[k])+'</span><small>'+label+'</small></div>').join('');
}
function progressText(f,s){
 const g=goalState(f,s);if(f.mode!=='die')return '對準 <strong>'+g.count+'／'+g.total+'</strong> 格（✓），尚差 <strong>'+(g.total-g.count)+'</strong> 格。';
 return '<strong>'+(g.reached?'✓':'○')+'</strong> 到終點 ・ <strong>'+(g.top?'✓':'○')+'</strong> 頂面 '+f.goalTop+' ・ <strong>'+(g.north?'✓':'○')+'</strong> 上緣 '+f.goalNorth+(Object.keys(f.gates).length?' ・ 底印門 '+(Object.keys(f.gates).length-g.gates.length)+'／'+Object.keys(f.gates).length:'');
}
function mount(key,{container,onResult=()=>{},onReset=()=>{},playSound=()=>{},config}){
 const f=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});const el=document.createElement('section');el.className='b2c skin-'+f.skin;const die=f.mode==='die';
 el.innerHTML='<style>'+style+'</style><p class="b2c-intro">'+esc(f.intro)+'</p><div class="b2c-shell"><div class="b2c-msg" role="status" aria-live="polite"><p class="b2c-status"></p><p class="b2c-progress"></p></div><div class="b2c-area"><aside class="b2c-side '+(die?'dice-side':'')+'"><div><div class="b2c-title">'+(die?'目前六面':'目標樣板')+'</div><div class="'+(die?'b2c-net':'b2c-target')+'" style="--cols:'+f.cols+'"></div></div><p class="b2c-help"></p></aside><div class="b2c-boardbox"><div class="b2c-title">操作盤</div><div class="b2c-board '+(die?'dice':f.mode==='axis'?'axis':'')+'" style="--cols:'+f.cols+'"></div>'+
 (die?'<div class="b2c-dir"><span></span><button type="button" class="b2c-btn" data-b2c-roll="U">↑ 上</button><span></span><button type="button" class="b2c-btn" data-b2c-roll="L">← 左</button><button type="button" class="b2c-btn" data-b2c-roll="D">↓ 下</button><button type="button" class="b2c-btn" data-b2c-roll="R">右 →</button></div>':'')+'</div></div><p class="b2c-paused" hidden>已暫停，恢復後繼續原盤。</p><div class="b2c-actions"><button type="button" class="b2c-btn" data-action="pause">暫停</button><button type="button" class="b2c-btn" data-action="reset">免費重試</button><span class="b2c-act"></span></div></div>';
 container.append(el);let announced=false,disposed=false;
 const query=q=>el.querySelector(q);
 function render(s){
  if(disposed||s.status==='idle')return;
  const active=document.activeElement;let focus=null;
  if(active&&el.contains(active)){if(active.dataset.b2cAxis)focus='[data-b2c-axis="'+active.dataset.b2cAxis+'"][data-index="'+active.dataset.index+'"][data-dir="'+active.dataset.dir+'"]';else if(active.dataset.b2cTile!==undefined)focus='[data-b2c-tile="'+active.dataset.b2cTile+'"]';}
  const complete=s.status==='complete',status=query('.b2c-status');status.textContent=s.feedback|| (die?'從方塊相鄰的格子開始翻滾。':f.mode==='axis'?'先按你想捲動的橫列或直欄旁的箭頭。':'先點一塊貼著空位、亮邊的牌片。');status.classList.toggle('error',s.error);
  query('.b2c-progress').innerHTML=progressText(f,s);
  query('.b2c-board').innerHTML=die?dieBoard(f,s):tileBoard(f,s);
  if(die){query('.b2c-net').innerHTML=netView(f,s);query('.b2c-help').textContent='終點要頂面 '+f.goalTop+'、上緣 '+f.goalNorth+'，目前在'+posName(f,s.position)+'。'+(Object.keys(f.gates).length?'「底印門」數字是翻後著地面；✓表示曾合法通過。':'朝向不對可翻出去重新對準。');}
  else {const target=query('.b2c-target');if(!target.childElementCount)target.innerHTML=f.target.map((_,i)=>tileView(f,s,i,true)).join('');query('.b2c-help').textContent=f.mode==='axis'?'箭頭捲整條；✓ 表示該格與樣板一致。'+(f.lockedRows.length?'「鎖」不可直接捲動。':''):'對準的牌有 ✓；亮邊相鄰牌可滑，空位用虛框標示。'+(f.target.includes('#')?'固定扣不可穿過。':'');}
  query('.b2c-act').textContent='已操作 '+s.moves+' 次';
  query('.b2c-paused').hidden=!s.paused;query('[data-action=pause]').textContent=s.paused?'繼續':'暫停';query('[data-action=pause]').disabled=complete;
  for(const b of el.querySelectorAll('.b2c-board button,.b2c-dir button'))b.disabled=complete||s.paused;
  if(focus&&!complete&&!s.paused)query(focus)?.focus({preventScroll:true});
  el.classList.toggle('success',complete);query('.b2c-msg').classList.toggle('done',complete);
  if(complete&&!announced){announced=true;playSound('success');onResult({success:true,gameId:key.split('-')[0],versionId:key.split(':')[0],academyId:key.split(':')[1],moves:s.moves});}
 }
 const proto=makePrototype(key,f);
 const session=createSession({prototype:proto,context:{gameplayId:key.split('-')[0],versionId:key.split(':')[0],academyId:key.split(':')[1],fixtureId:key},onChange:render});
 function reset(){onReset();announced=false;session.reset();}
 function dispatch(a){const before=session.getState();if(!session.dispatch(a))return;const after=session.getState();if(after.status!=='complete')playSound(after.error?'error':after.moves>before.moves?'interaction':'click');}
 session.listen(el,'click',event=>{const b=event.target.closest('button');if(!b||!el.contains(b))return;
  if(b.dataset.action==='reset'){reset();return;}if(b.dataset.action==='pause'){session.getState().paused?session.resume():session.pause();return;}
  if(b.dataset.b2cAxis!==undefined){dispatch({type:'axis',axis:b.dataset.b2cAxis,index:Number(b.dataset.index),dir:Number(b.dataset.dir)});return;}
  if(b.dataset.b2cTile!==undefined){dispatch({type:'tile',index:Number(b.dataset.b2cTile)});return;}
  if(b.dataset.b2cRoll!==undefined)dispatch({type:'roll',dir:b.dataset.b2cRoll});
 });
 session.start();session.bindFocus(document,window);
 return {dispose(){disposed=true;session.leave();el.remove();},reset,getState:session.getState};
}
function makeGame(id,name,versions){
 return {id,name,versions:versions.map(([versionId,versionName])=>({id:versionId,name:versionName,themes:Object.keys(fixtures).filter(k=>k.startsWith(versionId+':')).map(k=>({academyId:k.split(':')[1],label:fixtures[k].label,playerGuide:guideFor(fixtures[k])}))})),resolveConfig,mount:options=>mount(options.versionId+':'+options.academyId,options)};
}
export const games=[
 makeGame('C23','循環置換',[['C23-1','列欄交錯'],['C23-2','部分鎖定/同符']]),
 makeGame('C25','空格滑圖',[['C25-1','精確位置'],['C25-2','固定障礙'],['C25-3','等價符號']]),
 makeGame('C59','面向骰路',[['C59-1','終點朝向'],['C59-2','底印門檻']])
];

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>getFixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
  const shapes=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[['gates'].includes(k)?k:k,['gates'].includes(k)?{}:v]));assertFixtureShape(shapes(f),templates.map(shapes));
 const n=f.rows*f.cols,idx=i=>Number.isInteger(i)&&i>=0&&i<n;
 if(f.mode==='die'){if(!idx(f.start)||!idx(f.goal)||f.start===f.goal||f.walls.some(i=>!idx(i)||i===f.start||i===f.goal)||Object.keys(f.gates).some(i=>!idx(+i)||f.walls.includes(+i))||new Set(Object.values(f.initialFaces)).size!==6||!Object.values(f.initialFaces).includes(f.goalTop)||!Object.values(f.initialFaces).includes(f.goalNorth))throw Error('骰盤越界或面向不合法');}
 else {if(f.initial.length!==n||f.target.length!==n||JSON.stringify([...f.initial].sort())!==JSON.stringify([...f.target].sort())||f.lockedRows.some(i=>!Number.isInteger(i)||i<0||i>=f.rows)||f.lockedCols.some(i=>!Number.isInteger(i)||i<0||i>=f.cols)||f.mode==='slide'&&(f.initial.filter(x=>x==='_').length!==1||f.target.filter(x=>x==='_').length!==1))throw Error('循環或空格盤不合法');}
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
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guideFor(f));};
