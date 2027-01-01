import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C55/C56/C63: public trick-taking, finite sow/capture puzzles and optimal opposite take-away.
 * No bets, no hidden cards, no random opponent, no M11 imports or player solution.
 */
import {createSession} from '../shared/session.mjs';
const clone=x=>structuredClone(x),range=n=>Array.from({length:n},(_,i)=>i);
const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const sum=a=>a.reduce((t,x)=>t+x,0);
const say=(s,feedback,type='info')=>({...s,feedback,type});
const win=(s,feedback)=>({...s,status:'complete',type:'ok',result:{success:true},feedback});
const lose=(s,feedback)=>({...s,status:'complete',type:'error',result:{success:false},feedback});
const suits={R:'紅',B:'藍',G:'金'},suitOrder=['R','B','G'],rank=c=>Number(c.slice(1)),suit=c=>c[0],cardText=c=>c?suits[suit(c)]+' '+rank(c):'未出牌';
const Cards={
 'C55-1:01':{own:['R3','R1','B2'],enemy:['R2','B3','B1'],trump:null,goal:3,label:'數學學院｜三墩公開牌',context:'棋桌上的三墩小牌局，牌全公開、不下注。按照跟色及下一墩先手規則拿下全部3墩。',style:'math'},
 'C55-1:37':{own:['R1','B5','B3','R4'],enemy:['R5','B2','R2','B4'],trump:null,goal:3,label:'競技學院｜四墩旗牌',context:'休息站的旗牌桌遊，四墩中至少贏三墩；留意較大的牌要在什麼時候使用。不下注。',style:'sport'},
 'C55-2:01':{own:['R1','R2','G1'],enemy:['B1','R3','B3'],trump:'G',goal:2,label:'數學學院｜金牌先手',context:'金色是公開王牌；仍須優先跟花色。想想無法跟色時怎麼爭回下一墩先手。',style:'math'},
 'C55-2:37':{own:['R5','G5','G2','B4'],enemy:['R3','B5','G4','R2'],trump:'G',goal:3,label:'競技學院｜雙金旗與先手',context:'兩方都有金旗，金旗是王牌；同金比點數，先手因贏墩轉換。四墩至少取得三墩，不下注。',style:'sport'}
};
const Sow={
 'C56-1:01':{counts:[1,2,0,0],names:['A','B','C','收集槽'],slot:3,allowed:[0,1,2],goal:2,budget:2,capture:false,label:'數學學院｜環槽收珠',context:'每手拿起一坑全部籌珠，沿固定方向每坑撒一顆。限2手收2珠。',style:'math'},
 'C56-1:12':{counts:[2,3,1,0,0,0],names:['A','B','C','D','E','收集槽'],slot:5,allowed:[0,1,2,3,4],goal:3,budget:4,capture:false,label:'植物學院｜五盆播種試盤',context:'五盆種籌的模型遊戲；種籌只是計數物件，不會自動生長或補出。限4手收3籌。',style:'plant'},
 'C56-2:01':{counts:[1,2,1,0,2,2,1],names:['A','B','C','收集槽','D','E','F'],slot:3,allowed:[0,1,2],goal:5,budget:3,capture:true,pairs:{0:6,1:5,2:4},label:'數學學院｜空坑取籌',context:'單人有限播種盤，另一側的籌珠固定，並沒有對手回合。末珠落進空己坑時，捕取相對坑的籌。',style:'math'},
 'C56-2:12':{counts:[1,1,1,0,2,3,1],names:['A','B','C','收集槽','D','E','F'],slot:3,allowed:[0,1,2],goal:4,budget:2,capture:true,pairs:{0:6,1:5,2:4},label:'植物學院｜兩畦借位收籌',context:'兩畦種籌模型，另一側籌子固定。你有2手可安排先空出一坑、再用末珠捕籌，所有籌均來自現有坑。',style:'plant'}
};
const Take={
 'C63-1:01':{piles:[7],max:2,label:'數學學院｜七珠奪尾',context:'七枚籌珠，兩人輪流只能取1或2，最後拿走珠子的人勝。',style:'math'},
 'C63-1:37':{piles:[10],max:2,label:'競技學院｜十籌對決',context:'十枚競技籌珠，固定每回合只拿1或2，最後拿的人勝。休息桌遊，不附獎金。',style:'sport'},
 'C63-2:01':{piles:[1,2,3,1],max:null,label:'數學學院｜四堆籌珠',context:'四堆珠，每次只選一堆，可拿掉該堆任意正數。不可同時動別堆。',style:'math'},
 'C63-2:37':{piles:[2,3,4,6],max:null,label:'競技學院｜四托盤奪尾',context:'四個不同份量托盤，每手選其中一盤、拿任意合法數量。全空時最後拿者獲勝。',style:'sport'}
};
export const fixtureKeys=Object.freeze([...Object.keys(Cards),...Object.keys(Sow),...Object.keys(Take)]);
export function fixture(key){const f=Cards[key]??Sow[key]??Take[key];if(!f)throw Error('未知題材 '+key);return clone(f);}
const lowest=hand=>[...hand].sort((a,b)=>rank(a)-rank(b)||suitOrder.indexOf(suit(a))-suitOrder.indexOf(suit(b)))[0];
export function legalFollow(hand,lead){const matches=hand.filter(c=>suit(c)===suit(lead));return matches.length?matches:[...hand];}
export function trickWinner(lead,reply,leader,trump){
 if(suit(lead)===suit(reply))return rank(lead)>rank(reply)?leader:leader==='you'?'enemy':'you';
 if(suit(reply)===trump)return leader==='you'?'enemy':'you';
 return leader;
}
export function initialCards(f){return {own:[...f.own],enemy:[...f.enemy],leader:'you',lead:null,tricks:[],youWins:0,enemyWins:0,moves:0,status:'active',type:'info',feedback:'你先出牌。選自己一張牌，對手會依公開固定規則跟牌。'};}
export function reduceCards(f,s,a){
 if(s.status!=='active'||a.type!=='card')return s;
 const card=a.card;
 if(!s.own.includes(card))return say(s,'這張牌不在你的剩餘手牌中，不能出。','error');
 if(s.leader==='enemy'&&!legalFollow(s.own,s.lead).includes(card))return say(s,'對手先出 '+cardText(s.lead)+'，你仍有'+suits[suit(s.lead)]+'色牌，必須先跟這個花色。'+(f.trump?'即使想出金王牌也要先跟色。':''),'error');
 const own=s.own.filter(c=>c!==card);let enemy=[...s.enemy],lead,reply,rivalCard;
 if(s.leader==='you'){
  lead=card;rivalCard=lowest(legalFollow(enemy,lead));reply=rivalCard;enemy=enemy.filter(c=>c!==rivalCard);
 }else{lead=s.lead;reply=card;rivalCard=s.lead;}
 const winner=trickWinner(lead,reply,s.leader,f.trump);
 const reason=suit(lead)===suit(reply)?'同花色比點數，較大者贏。':suit(reply)===f.trump?'不同花色時，金王牌贏非金牌。':'沒有跟同色，也沒有以王牌壓過先手，先出牌的人贏。';
 const entry={leader:s.leader,you:card,enemy:rivalCard,winner,reason};
 const next={...s,own,enemy,leader:winner,lead:null,moves:s.moves+1,tricks:[...s.tricks,entry],youWins:s.youWins+(winner==='you'?1:0),enemyWins:s.enemyWins+(winner==='enemy'?1:0),feedback:'這墩你出 '+cardText(card)+'、對手出 '+cardText(rivalCard)+'；'+(winner==='you'?'你':'對手')+'贏。'+reason,type:'info'};
 if(!own.length&&!enemy.length){
  const result={...next,status:'complete',result:{success:next.youWins>=f.goal,own:next.youWins,enemy:next.enemyWins}};
  return next.youWins>=f.goal?say(result,'成功！全 '+f.own.length+' 墩結束，你贏 '+next.youWins+' 墩，達到至少 '+f.goal+' 墩目標。','ok'):say(result,'失敗：全 '+f.own.length+' 墩結束，你只贏 '+next.youWins+' 墩，還差 '+(f.goal-next.youWins)+' 墩。可免費重試。','error');
 }
 if(winner==='enemy'){
  const newLead=lowest(enemy);next.lead=newLead;next.enemy=enemy.filter(c=>c!==newLead);
  next.feedback+=' 對手取得先手，已出 '+cardText(newLead)+'。'+(own.some(c=>suit(c)===suit(newLead))?'你有同色，請先跟色。':'你沒有同色，可選任一剩牌。');
 }else next.feedback+=' 你取得下一墩先手。';
 return next;
}
export function sowStep(f,counts,pit){
 if(!f.allowed.includes(pit)||counts[pit]<=0)return null;
 const beforeTotal=sum(counts),n=[...counts],taken=n[pit],path=[];n[pit]=0;let last=pit,prior=0;
 for(let i=0;i<taken;i++){last=(last+1)%n.length;prior=n[last];n[last]++;path.push(last);}
 let capture=null;
 if(f.capture&&f.allowed.includes(last)&&prior===0){
  const opposite=f.pairs[last];if(valid(opposite,n.length)&&n[opposite]>0){const amount=n[opposite]+n[last];capture={last,opposite,amount,oppositeBefore:n[opposite]};n[opposite]=0;n[last]=0;n[f.slot]+=amount;}
 }
 if(sum(n)!==beforeTotal)throw Error('播種捕籌總量失衡');
 return {counts:n,path,last,prior,taken,capture};
}
export function initialSow(f){return {counts:[...f.counts],total:sum(f.counts),moves:0,history:[],path:[],last:null,capture:null,capturedTotal:0,status:'active',type:'info',feedback:'選一個有籌珠的己方普通坑。這坑的珠子會整堆拿起、按箭頭逐坑撒。'};}
export function reduceSow(f,s,a){
 if(s.status!=='active'||a.type!=='pit'||!valid(a.i,s.counts.length))return s;
 if(a.i===f.slot)return say(s,'這是收集槽。籌珠只能收進槽，不能再次從槽取出。','error');
 if(!f.allowed.includes(a.i))return say(s,f.names[a.i]+' 是對面坑，本盤只可拿起己方普通坑。','error');
 if(!s.counts[a.i])return say(s,f.names[a.i]+' 坑目前沒有籌珠，不能播種；不耗手數。','error');
 const step=sowStep(f,s.counts,a.i),entry={from:a.i,...step},next={...s,...step,moves:s.moves+1,history:[...s.history,entry],capturedTotal:s.capturedTotal+(step.capture?.amount??0),feedback:'從 '+f.names[a.i]+' 坑拿起 '+step.taken+' 珠，逐坑撒完。末珠落在 '+f.names[step.last]+'。',type:'info'};
 if(step.capture)next.feedback+=' 末珠落入原本空的己坑且對面有 '+step.capture.oppositeBefore+' 珠，連同末珠收進槽 '+step.capture.amount+' 珠。';
 else if(f.capture)next.feedback+=f.allowed.includes(step.last)?step.prior>0?'末珠落下前那坑已有珠，這手不捕籌。':'對面坑沒有珠，這手不捕籌。':'末珠沒有落入空己坑，這手不捕籌。';
 const achieved=next.counts[f.slot]>=f.goal&&(!f.capture||next.capturedTotal>0);
 if(achieved)return win(next,next.feedback+' 成功！槽內 '+next.counts[f.slot]+' 珠，達 '+f.goal+' 珠'+(f.capture?'且已實際捕籌':'')+'。');
 if(next.moves>=f.budget)return lose(next,next.feedback+' 失敗：手數已用完，槽內 '+next.counts[f.slot]+'／'+f.goal+' 珠'+(f.capture&&!next.capturedTotal?'，尚未觸發捕籌':'')+'。可免費重試。');
 if(!f.allowed.some(i=>next.counts[i]>0))return lose(next,next.feedback+' 失敗：己方已無可播種的非空坑，仍未達標。可免費重試。');
 return next;
}
export function takeLegal(f,piles){
 let actions=[];piles.forEach((n,pile)=>{for(let amount=1;amount<=Math.min(n,f.max??n);amount++)actions.push({pile,amount});});return actions;
}
function applyTake(piles,pile,amount){const n=[...piles];n[pile]-=amount;return n;}
function canWinTake(f,piles,memo){
 const key=piles.join(',');if(memo.has(key))return memo.get(key);const legal=takeLegal(f,piles);
 if(!legal.length)return false;
 const value=legal.some(a=>!canWinTake(f,applyTake(piles,a.pile,a.amount),memo));memo.set(key,value);return value;
}
/** Fixed optimal winning policy; if all losing, first pile (then smaller amount) chosen. */
export function chooseTakeOpponent(f,piles){
 const legal=takeLegal(f,piles);if(!legal.length)return null;const memo=new Map();
 return legal.find(a=>!canWinTake(f,applyTake(piles,a.pile,a.amount),memo))??legal[0];
}
export function initialTake(f){return {piles:[...f.piles],selected:f.piles.findIndex(n=>n>0),moves:0,history:[],events:[],status:'active',type:'info',feedback:'輪到你。選一堆有珠的籌，再選取走數量。'};}
export function reduceTake(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='select'){
  if(!valid(a.pile,s.piles.length)||s.piles[a.pile]<=0)return say(s,'這堆沒有可拿的珠，請選有珠的堆。','error');
  return {...say(s,'已選第 '+(a.pile+1)+' 堆，還有 '+s.piles[a.pile]+' 珠。選取走的數量。'),selected:a.pile};
 }
 if(a.type!=='take'||!Number.isInteger(a.amount))return s;
 const pile=s.selected,n=s.piles[pile];
 if(!valid(pile,s.piles.length)||a.amount<1||a.amount>n||f.max&&a.amount>f.max)return say(s,'這次拿的數量不合法。'+(f.max?'每手最多 '+f.max+' 珠。':'')+'不能超過這堆的剩餘珠數。','error');
 const after=applyTake(s.piles,pile,a.amount),you={side:'you',pile,amount:a.amount,after:[...after]},next={...s,piles:after,history:[...s.history,you],events:[you],moves:s.moves+1,feedback:'你從第 '+(pile+1)+' 堆取 '+a.amount+' 珠。',type:'info'};
 if(sum(after)===0)return win(next,'成功！你取走最後 '+a.amount+' 珠，所有堆都空了。');
 const op=chooseTakeOpponent(f,after),end=applyTake(after,op.pile,op.amount),opEvent={side:'enemy',...op,after:[...end]};
 next.piles=end;next.history.push(opEvent);next.events.push(opEvent);next.feedback+=' 對手從第 '+(op.pile+1)+' 堆取 '+op.amount+' 珠。';
 if(sum(end)===0)return lose(next,next.feedback+' 失敗：對手拿走了最後的珠子。可以免費重試同一盤。');
 if(!end[next.selected])next.selected=end.findIndex(v=>v>0);
 return {...next,feedback:next.feedback+' 還有 '+sum(end)+' 珠，輪到你。'};
}
export function makePrototype(key,config){ const f=config??fixture(key),id=key.slice(0,3);return {kind:'challenge',canPause:true,initial:()=>id==='C55'?initialCards(f):id==='C56'?initialSow(f):initialTake(f),reduce:(s,a)=>id==='C55'?reduceCards(f,s,a):id==='C56'?reduceSow(f,s,a):reduceTake(f,s,a)};}
function guide(key,config){
 const f=config??fixture(key),id=key.slice(0,3);
 if(id==='C55')return{
  goal:'全 '+f.own.length+' 墩結束時，至少贏 '+f.goal+' 墩。兩方手牌全部公開，不下注。',
  controls:'選自己的牌出。對手先出時，你若有同花色牌就必須跟；沒有同色才可任選。兩方各出一張就是一墩。同色點數大者贏，異色先出牌的花色贏。'+(f.trump?'金色是王牌，勝非金牌（兩金比點數）；仍要優先跟色。':'')+'贏家先出下一墩。',
  success:'全部 '+f.own.length+' 墩都結算後，你贏的墩數至少 '+f.goal+' 墩。',
  failure:'跟色不合法會拒絕、牌不消耗。全部牌出完但贏墩不到目標則失敗；免費重試同一副牌、同難、無損失。',
  rules:[f.context,'同花色比點數，大者贏；不同花色時先手花色獲勝。'+(f.trump?'例外：金王牌勝任何非金牌；兩金同色仍比點數。有同花色仍必須先跟。':''),'對手的策略公開固定：回牌時若能跟花色，取同色中最低點數；不能跟就取手上最低點數。對手先出也取全手最低點數。同點依紅、藍、金順序。'],
  demo:'例：對方先出紅2，你有紅1、藍3，仍必須出紅1。若你沒有任何紅牌才可任選。'+(f.trump?'例如沒有紅牌但有金1，出金1可以贏紅2。':'不同花色時，任意跟出的異色牌不能贏先手。'),
  hint:f.trump?'先想哪些牌還能在跟色時保留、什麼時候會無法跟色；金牌值得留意，但手上有同色不能直接出金。':'手牌都公開，可以先比較兩方同花色牌的高低。贏下一墩會取得先手，思考怎麼安排下一輪，而不只看當前這張。'
 };
 if(id==='C56')return{
  goal:'限 '+f.budget+' 手合法播種，使收集槽至少有 '+f.goal+' 顆珠。'+(f.capture?'還必須實際發生捕籌。':''),
  controls:'點一個有珠的己方普通坑，一次拿起它的全部珠子，從下一坑開始沿公開箭頭每坑撒一顆，直到撒完。'+(f.capture?'最後一顆落下前，該己方坑正好空著、對面對應坑有珠，就把這顆及對面珠一起收進槽。':'收集槽也能撒入，但不能再從槽拿走。'),
  success:'在 '+f.budget+' 手內，槽內至少 '+f.goal+' 珠'+(f.capture?'又曾捕取籌珠':'')+'。',
  failure:'空坑、收集槽'+(f.capture?'、對面坑':'')+'不能取珠，不耗手。用完合法手數或無可取坑仍未達標就失敗，可免費重試。',
  rules:[f.context,'每次播種，不管取幾枚都是1手；珠子永遠逐顆進下一坑，到環尾會接回環首。收集槽不能拿起。'+(f.capture?'對面坑也接收播種，但只由你操作己坑，沒有對面回合。':'沒有末珠進槽的額外回合。'),'本盤總珠數固定：所有坑及槽的珠數加總，始終不變。'+(f.capture?'捕籌條件是最後一顆落下前該己坑正好空著、對面有珠；末珠與對面所有珠進己槽，兩坑清空。末珠落對面或槽、不空的己坑，不捕取。':'')],
  demo:'例：A有2珠，你點A後，A變0、B和下一坑各加1。'+(f.capture?'如果最後一珠恰落進空的己坑、對面有2珠，就會一起收3珠進槽。':'最後一珠落在哪裡，會影響下一手可取的坑。'),
  hint:f.capture?'留意自己的空坑及它對面目前有幾珠，再看從不同有珠坑撒完時最後一珠到哪。捕籌不是單看槽內已有多少。':'選坑前先把這坑有幾珠代入箭頭順序，看看會經過哪個坑或槽，以及下一手哪裡還有可拿的珠。'
 };
 return{
  goal:'拿走最後一顆珠子，讓全部珠子都被取空時由你獲勝。',
  controls:f.max?'每回合從單堆取1或2珠（不能超過剩下珠數）。你拿完，對手接著拿，會依公開規則選擇能保證自己贏的取法。':'先點一堆有珠的托盤，再選從這一堆取幾珠；可取1到該堆全部，不能同時跨堆取。對手接著拿。',
  success:'所有堆都空時，是你取走最後一顆就通關。',
  failure:'若對手取走最後一顆，你便落敗。空堆與不合法數量不算一手；免費重試同一盤。',
  rules:[f.context,'對手會選擇能保證自己獲勝的合法取法；沒有保證勝的取法時，'+(f.max?'取較少珠的合法選項':'按托盤由A至D、取量由少到多選第一個合法選項')+'。沒有賭注、隨機放水或額外步數。'],
  demo:f.max?'例：剩2珠時，可取1或2。取2就使籌珠全空。':'例：A有3、B有2；可從A取1、2或3，但一手不能從A與B各取1。',
  hint:f.max?'從只剩一、兩顆珠時往回想：有哪些珠數輪到自己很危險？不要只看這手多拿或少拿，而要考慮對手接到的剩餘。':'不只看總數。不同托盤的組合會影響對手接下來能取什麼；先想拿完一堆或留下一些珠後，另一堆的數量會不會牽制你的下一手。'
 };
}
const E=(tag,cls='',text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const B=(text,dataset={})=>{const b=E('button','',text);b.type='button';Object.assign(b.dataset,dataset);return b;};
const palette={math:['#c0d8f0','#7595bf'],sport:['#f1c984','#c39262'],plant:['#a9e0be','#69a894']};
const suitColor={R:'#df797e',B:'#71b9e4',G:'#e7c473'},sigil={R:'◆',B:'●',G:'✦'};
const letters=i=>String.fromCharCode(65+i);
const CSS=`
.b4bb{box-sizing:border-box;--accent:#c8d9d7;--tone:#769a95;max-width:100%;border:1px solid #728ca47b;border-radius:17px;background:radial-gradient(ellipse at 18% 0%,color-mix(in srgb,var(--accent) 17%,#24374b),#152333 67%);color:#eef6f9;padding:.64rem;box-shadow:0 12px 25px #0d152040}
.b4bb *{box-sizing:border-box}.b4bb h3,.b4bb h4,.b4bb p{margin:.2rem 0}.b4bb .title{font-size:1rem;color:var(--accent);font-weight:800;letter-spacing:.01em}.b4bb .summary{display:flex;align-items:center;flex-wrap:wrap;gap:.3rem;margin:.4rem 0}.b4bb .pill{padding:.27rem .56rem;border:1px solid #6d8aa2;background:#122337;border-radius:16px;font-size:.8rem;line-height:1.25}.b4bb .pill.ok{border-color:#8ee1ae;background:#244b39;color:#dbf8e4}.b4bb .pill.gold{border-color:#e6c77d;color:#ffe5a5}
.b4bb .play{display:grid;gap:.5rem;margin:auto;max-width:660px}.b4bb .stage{display:grid;gap:.35rem;background:linear-gradient(150deg,color-mix(in srgb,var(--tone) 15%,#243449),#101f31);border:1px solid #7594a883;border-radius:12px;padding:.5rem;box-shadow:inset 0 1px 5px #99b7cc20}.b4bb .stage h4{font-size:.87rem;color:#d4e5f0;margin:.16rem 0}
.b4bb button{font:inherit;cursor:pointer;min-width:0}.b4bb button:focus-visible{outline:2px solid #fff3b2;outline-offset:2px;z-index:2}.b4bb button:disabled{cursor:default}.b4bb .hand{display:flex;gap:.42rem;justify-content:center;flex-wrap:wrap}.b4bb .card{--suit:#9fcade;position:relative;border:2px solid var(--suit);border-radius:9px;width:clamp(54px,15vw,82px);aspect-ratio:0.74;background:repeating-linear-gradient(137deg,#fff1d9 0 5px,#ffefd6 5px 6px,#fff2dc 6px 11px);box-shadow:0 4px 9px #0b15229f,inset 0 0 0 3px #fff6;display:grid;place-items:center;color:#203247;padding:.15rem;overflow:hidden}.b4bb .card .suit{font-size:clamp(.63rem,2vw,.75rem);position:absolute;top:3px;left:5px;font-weight:900;color:#233446}.b4bb .card .rank{font:900 clamp(1.2rem,5vw,1.8rem) system-ui;position:absolute;bottom:2px;right:6px;line-height:1;color:#263f54}.b4bb .card .symbol{color:var(--suit);text-shadow:0 2px 0 #8a756d55;font-size:clamp(1.7rem,5.8vw,2.6rem);line-height:1;filter:drop-shadow(0 2px 1px #674d5533)}.b4bb .card.goldcard{background:linear-gradient(145deg,#fff0bc,#f3dc8d);border-color:#d7a938}.b4bb .card.goldcard:before{content:'王牌';position:absolute;top:3px;right:3px;line-height:1;font-size:.58rem;font-weight:bold;color:#7c5222}.b4bb .card.nofollow{filter:saturate(.5);border-style:dashed;box-shadow:0 2px 4px #0005;background:#b8bcc5}.b4bb .card.allowed{outline:2px solid #a2e6bb;outline-offset:1px}.b4bb .card:disabled{opacity:1}.b4bb .card.reveal{animation:b4bb-card-in .26s ease-out}@keyframes b4bb-card-in{from{transform:translateY(-8px) rotateY(45deg);opacity:.6}to{transform:translateY(0) rotateY(0);opacity:1}}
.b4bb .trick-area{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:.4rem;align-items:center;justify-items:center;min-height:84px;background:radial-gradient(ellipse,#486148,#243c39 65%);border:1px solid #829a75a8;border-radius:9px;padding:.3rem}.b4bb .trick-area .card{width:clamp(42px,12vw,62px)}.b4bb .trick-area .symbol{font-size:clamp(1.3rem,4vw,1.8rem)}.b4bb .trick-area .rank{font-size:clamp(1rem,4vw,1.3rem)}.b4bb .trick-side{text-align:center;font-size:.72rem;color:#ecf0d7;line-height:1.3}.b4bb .current-msg{text-align:center;line-height:1.4;color:#f7e7ad;font-size:.79rem}.b4bb .trick-empty{font-size:.7rem;border:1px dashed #9ab2a199;border-radius:7px;width:clamp(42px,12vw,62px);aspect-ratio:.8;display:grid;place-items:center;color:#c5d2c5}
.b4bb .pit-area{display:grid;grid-template-columns:repeat(var(--pits),minmax(0,1fr));gap:.4rem;align-items:stretch;max-width:580px;margin:auto;width:100%}.b4bb .pit-area.capture{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(78px,1fr))}.b4bb .pit{border:2px solid #7d9da6;border-radius:14px;background:radial-gradient(ellipse at 50% 28%,#5b6361,#343f48 62%,#25323d 88%);box-shadow:inset 0 4px 9px #0b1824b0,0 3px 5px #0004;min-height:94px;padding:.45rem .28rem;color:#f7f6ee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3rem;position:relative;text-align:center;line-height:1.1}.b4bb .pit.own{border-color:#c0ad7c;background:radial-gradient(ellipse at 50% 28%,#7a7861,#494a42 62%,#303a3a);cursor:pointer}.b4bb .pit.enemy{border-color:#7699b8;background:radial-gradient(ellipse at 50% 28%,#576c82,#34475d 65%,#263643)}.b4bb .pit.slot{border-color:#e4c384;background:radial-gradient(ellipse at 50% 28%,#807343,#4e482d 58%,#2e342e);grid-row:auto}.b4bb .pit-area.capture .slot{grid-column:4;grid-row:1/3}.b4bb .pit-label{font-weight:800;font-size:.86rem}.b4bb .pit-number{font-size:clamp(1.26rem,5.3vw,2rem);line-height:1;font-variant-numeric:tabular-nums;font-weight:900;text-shadow:0 2px 2px #0008}.b4bb .pit-pair,.b4bb .pit-caption{font-size:.65rem;color:#dce5e7}.b4bb .pit.last{outline:2px solid #fde8a4;outline-offset:1px;z-index:1}.b4bb .pit.path{box-shadow:inset 0 0 0 2px #98d5ba99,0 3px 5px #0005}.b4bb .pit.captured{outline:2px dashed #a2edac;outline-offset:1px}.b4bb .pit .added{position:absolute;right:3px;top:4px;color:#dcf6cc;background:#24423cbb;padding:.12rem .22rem;border-radius:5px;font-size:.66rem}
.b4bb .beads{display:flex;flex-wrap:wrap;gap:2px;justify-content:center;max-width:100%;min-height:12px;align-content:center}.b4bb .bead{display:block;width:clamp(8px,2.8vw,13px);aspect-ratio:1;border-radius:50%;box-shadow:0 2px 2px #0008;border:1px solid #fff1c698;background:radial-gradient(circle at 30% 25%,#fff3bc,#d0a066 49%,#80582b 91%)}.b4bb .pit.enemy .bead{background:radial-gradient(circle at 30% 25%,#d4e8f7,#86abcd 49%,#415975 91%)}.b4bb .pit.slot .bead{background:radial-gradient(circle at 30% 25%,#fff9d7,#e3b859 46%,#916622 90%)}.b4bb .pit.animated .bead{animation:b4bb-bounce .26s ease-out}@keyframes b4bb-bounce{from{transform:translateY(-4px);filter:brightness(1.6)}to{transform:translateY(0);filter:brightness(1)}}
.b4bb .arrowline{font-size:.79rem;color:#c9e1d5;text-align:center;padding:.35rem;background:#172f34;border:1px solid #6d9b85a0;border-radius:7px;overflow-wrap:anywhere;line-height:1.4}.b4bb .arrowline strong{color:#ffe2a0}.b4bb .take-area{display:grid;grid-template-columns:repeat(var(--piles),minmax(0,1fr));gap:.55rem;width:min(100%,580px);margin:auto}.b4bb .pile{min-height:105px;border:2px solid #7896ab;background:radial-gradient(ellipse at 50% 26%,#72694d,#403e35 59%,#28343b);border-radius:50% 50% 15px 15px;box-shadow:inset 0 3px 8px #12171c9f,0 3px 5px #0005;color:#fff6df;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4rem;padding:.5rem .35rem}.b4bb .pile.lasttake{box-shadow:inset 0 0 0 2px #bad8cd;animation:b4bb-bounce .3s ease-out}.b4bb .pile.selected{outline:2px solid #f9dda2;outline-offset:1px;border-color:#f6da95}.b4bb .pile .bead{width:clamp(12px,4vw,22px)}.b4bb .pile .beads{max-width:95px}.b4bb .take-area.single{max-width:220px}.b4bb .take-area.single .pile{min-height:130px}.b4bb .amounts{display:flex;flex-wrap:wrap;gap:.35rem;justify-content:center;margin-top:.3rem}.b4bb .amounts button,.b4bb .reset{border:1px solid #8da9bc;border-radius:8px;background:linear-gradient(#4b667e,#2b4057);color:#fff;min-width:52px;min-height:42px;padding:.5rem .65rem;font:700 .84rem system-ui;cursor:pointer}.b4bb .amounts button.notlegal{background:#36414b;color:#c1c6cd;border-style:dashed}.b4bb .reset{min-width:120px;margin:.45rem 0 0}
.b4bb .feedback,.b4bb .recent,.b4bb .smallnote{padding:.5rem .65rem;background:#102133;border:1px solid #6e8da778;border-radius:9px;margin:.4rem 0 0;font-size:.8rem;line-height:1.5}.b4bb .feedback[data-kind="error"]{border-color:#e0a97b;color:#ffe0bf}.b4bb .feedback[data-kind="ok"]{border-color:#8fe2b1;color:#d0f8df;background:#244b3d}.b4bb .recent ol{margin:.2rem 0;padding-left:1.3rem}.b4bb .recent li{border-bottom:1px solid #344b5d;padding:.15rem 0}.b4bb .recent:empty{display:none}
@media(max-width:560px){.b4bb{padding:.4rem}.b4bb .stage{padding:.35rem}.b4bb .hand{gap:.25rem}.b4bb .card{width:clamp(49px,17vw,68px)}.b4bb .pit-area,.b4bb .take-area{gap:.25rem}.b4bb .pit{min-height:88px;padding:.3rem .18rem}.b4bb .pit-area.capture{grid-template-rows:repeat(2,minmax(77px,1fr))}.b4bb .pile{padding:.4rem .18rem;min-height:92px}.b4bb .pile .bead{width:clamp(10px,3.5vw,15px)}.b4bb .amounts button{min-width:43px;min-height:42px}}
@media(orientation:landscape) and (max-height:550px){.b4bb .card{width:clamp(49px,10vh,68px);aspect-ratio:.85}.b4bb .stage{gap:.3rem}.b4bb .trick-area{min-height:61px}.b4bb .trick-area .card{width:46px}.b4bb .trick-area .trick-empty{width:46px}.b4bb .pit{min-height:72px}.b4bb .pit-area.capture{grid-template-rows:repeat(2,minmax(65px,1fr))}.b4bb .pile{min-height:84px}}
@media(prefers-reduced-motion:reduce){.b4bb .bead,.b4bb .card,.b4bb .pile{animation:none!important}}
`;
function cardNode(card,{buttonCard=false,legal=true,selected=false}={}){
 const b=buttonCard?B('',{card}):E('div');b.className='card'+(suit(card)==='G'?' goldcard':'')+(buttonCard?(legal?' allowed':' nofollow'):'');b.style.setProperty('--suit',suitColor[suit(card)]);
 b.append(E('span','suit',suits[suit(card)]),E('span','symbol',sigil[suit(card)]),E('span','rank',String(rank(card))));b.setAttribute('aria-label',cardText(card)+(buttonCard?(legal?'，可出':'，目前必須跟色'):''));
 return b;
}
function beads(n){const holder=E('span','beads');range(Math.min(n,18)).forEach(()=>holder.append(E('span','bead')));if(n>18)holder.append(E('span','','…'));holder.setAttribute('aria-hidden','true');return holder;}
const pill=(text,ok=false,extra='')=>E('span','pill'+(ok?' ok':'')+(extra?' '+extra:''),text);
function mount(key,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config}),id=key.slice(0,3),cards=id==='C55',sows=id==='C56';
 const host=E('section','b4bb');host.style.setProperty('--accent',palette[f.style][0]);host.style.setProperty('--tone',palette[f.style][1]);const css=E('style');css.textContent=CSS;
 host.append(css,E('h3','title',f.label));const summary=E('div','summary'),play=E('div','play'),feedback=E('div','feedback'),recent=E('div','recent'),note=E('div','smallnote'),resetBtn=B('免費重試',{action:'reset'});resetBtn.className='reset';
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');host.append(summary,play,feedback,note,recent,resetBtn);container.append(host);
 let announced=false,lastMoves=0;const reset=()=>{onReset();announced=false;lastMoves=0;session.reset();};
 function renderCards(s,animate){
  const legal=s.leader==='enemy'&&s.lead?legalFollow(s.own,s.lead):s.own;
  summary.append(pill('目標 '+s.youWins+'／'+f.goal+' 墩',s.youWins>=f.goal),pill('對手 '+s.enemyWins+' 墩'),pill('已結算 '+s.tricks.length+'／'+f.own.length+' 墩'),pill(s.status==='complete'?'全部已結算':s.paused?'暫停':s.leader==='you'?'本墩你先出':'本墩對手先出',true),pill(f.trump?'金色王牌':'無王牌',false,f.trump?'gold':''));
  play.replaceChildren();
  const stage=E('div','stage');stage.append(E('h4','','對手剩餘公開手牌'));const hand1=E('div','hand');s.enemy.forEach(c=>hand1.append(cardNode(c)));if(!s.enemy.length)hand1.append(E('span','','已無剩牌'));stage.append(hand1);
  const area=E('div','trick-area'),left=E('div','trick-side'),center=E('div','current-msg'),right=E('div','trick-side');
  if(s.status==='active'&&s.leader==='enemy'){
   left.append(E('p','','本墩對手已出'),cardNode(s.lead));right.append(E('p','','等待你跟牌'),E('div','trick-empty','未出'));
   center.textContent=s.own.some(c=>suit(c)===suit(s.lead))?'你仍有'+suits[suit(s.lead)]+'色，必須跟色。':'你沒有'+suits[suit(s.lead)]+'牌，可以任選。';
  }else{
   const last=s.tricks.at(-1);
   if(last){left.append(E('p','','上一墩對手'),cardNode(last.enemy));right.append(E('p','','上一墩你出'),cardNode(last.you));center.textContent=(last.winner==='you'?'你':'對手')+'贏上一墩。'+(s.status==='active'?' 你先出下一墩。':' 全部結算。');}
   else {left.append(E('div','trick-empty','對手牌'));right.append(E('div','trick-empty','你的牌'));center.textContent='你取得首墩先手，請選一張牌。';}
  }
  area.append(left,center,right);if(animate)area.querySelectorAll('.card').forEach(c=>c.classList.add('reveal'));stage.append(area,E('h4','','你的手牌'));const hand2=E('div','hand');s.own.forEach(c=>{const b=cardNode(c,{buttonCard:true,legal:legal.includes(c)});b.disabled=s.paused||s.status==='complete';hand2.append(b);});if(!s.own.length)hand2.append(E('span','','全部出完'));stage.append(hand2);play.append(stage);
  note.textContent='對手公開策略：能跟色，先取同色最低點；無同色或自己先出，取手牌最低點。同點紅→藍→金。亮綠框只表示合法出牌，不代表最佳牌。';
  if(s.tricks.length){recent.replaceChildren(E('strong','','已結算牌墩'));const list=E('ol');s.tricks.forEach((t,i)=>list.append(E('li','',(i+1)+'墩：'+(t.leader==='you'?'你':'對手')+'先出；你 '+cardText(t.you)+'、對手 '+cardText(t.enemy)+'，'+(t.winner==='you'?'你':'對手')+'贏。')));recent.append(list);}else recent.replaceChildren();
 }
 function renderSow(s,animate){
  summary.append(pill('槽 '+s.counts[f.slot]+'／'+f.goal+' 珠',s.counts[f.slot]>=f.goal),pill('剩餘播種 '+(f.budget-s.moves)+'／'+f.budget),pill('總珠 '+sum(s.counts)+'／'+s.total,true));
  if(f.capture)summary.append(pill('已捕籌 '+s.capturedTotal+' 珠',s.capturedTotal>0));
  const stage=E('div','stage');stage.append(E('h4','',f.capture?'上排對面坑／下排己方坑':'環槽播種盤'));
  const area=E('div','pit-area'+(f.capture?' capture':''));area.style.setProperty('--pits',s.counts.length);const counts={};s.path.forEach(i=>counts[i]=(counts[i]??0)+1);
  s.counts.forEach((n,i)=>{
   const slot=i===f.slot,own=f.allowed.includes(i),b=B('',{pit:String(i)});b.className='pit '+(slot?'slot':own?'own':'enemy')+(s.last===i?' last':'')+(counts[i]?' path':'')+(s.capture&&[s.capture.last,s.capture.opposite,f.slot].includes(i)?' captured':'')+(animate&&counts[i]?' animated':'');
   if(f.capture&&!slot){if(i<3){b.style.gridColumn=String(i+1);b.style.gridRow='2';}else{b.style.gridColumn=String(7-i);b.style.gridRow='1';}}
   b.append(E('span','pit-label',slot?'收集槽':f.names[i]+' 坑'),E('span','pit-number',String(n)),beads(n));
   if(f.capture&&!slot){const opposite=own?f.pairs[i]:Object.keys(f.pairs).find(k=>f.pairs[k]===i);b.append(E('span','pit-pair','對應 '+f.names[opposite]));}
   if(slot)b.append(E('span','pit-caption','只能收'));
   if(counts[i])b.append(E('span','added','+'+counts[i]));
   b.setAttribute('aria-label',f.names[i]+'：'+n+' 珠；'+(slot?'只能收不能取':own?n?'可取己方普通坑':'空坑':'對面不能取')+(i===s.last?'，末珠落點':''));
   b.disabled=s.status==='complete'||s.paused;area.append(b);
  });stage.append(area,E('div','arrowline','播種方向：'+f.names.join(' → ')+' → 回到 '+f.names[0]));play.replaceChildren(stage);
  note.textContent=f.capture?'上下相對坑為配對。末珠落下前，該己坑正好空著且對面有珠才捕取；對面不會自己動。':'整堆拿起、逐坑一珠，收集槽只收不取。每次合法播種耗1手；無額外回合。';
  recent.replaceChildren();if(s.history.length){recent.append(E('strong','','本盤實際播種紀錄'));const list=E('ol');s.history.forEach(h=>list.append(E('li','',f.names[h.from]+' 取 '+h.taken+' 珠 → '+h.path.map(i=>f.names[i]).join('、')+(h.capture?'；捕入 '+h.capture.amount+' 珠（'+f.names[h.capture.last]+' 與 '+f.names[h.capture.opposite]+'）':''))));recent.append(list);}
 }
 function renderTake(s,animate){
  summary.append(pill('全盤還有 '+sum(s.piles)+' 珠'),pill(s.status==='complete'?'已結束｜你取 '+s.moves+' 手':s.paused?'暫停':'你的第 '+(s.moves+1)+' 回合'));if(s.status==='active')summary.append(pill('目前選擇 '+letters(s.selected)+' 堆',true));
  const stage=E('div','stage');stage.append(E('h4','','選一堆，再選取走數量'));
  const area=E('div','take-area'+(s.piles.length===1?' single':''));area.style.setProperty('--piles',s.piles.length);
  s.piles.forEach((n,i)=>{const b=B('',{pile:String(i)});b.className='pile'+(s.selected===i&&s.status==='active'?' selected':'')+(animate&&s.events.some(e=>e.pile===i)?' lasttake':'');b.append(E('span','pit-label',letters(i)+' 堆'),E('span','pit-number',String(n)),beads(n));b.setAttribute('aria-label',letters(i)+' 堆，'+n+' 珠'+(s.selected===i?'，已選':'')+(n?'':'，空堆'));b.setAttribute('aria-pressed',String(s.selected===i));b.disabled=s.paused||s.status==='complete';area.append(b);});
  const amounts=E('div','amounts');const count=f.max??s.piles[s.selected]??0;
  range(count).forEach(i=>{const b=B('取 '+(i+1)+' 珠',{amount:String(i+1)});if(i+1>(s.piles[s.selected]??0))b.className='notlegal';b.disabled=s.paused||s.status==='complete';amounts.append(b);});
  stage.append(area,amounts);play.replaceChildren(stage);
  note.textContent='對手採可贏就選可贏的取法；若無保證勝的取法，'+(f.max?'取較少的合法珠數。':'依 A、B、C、D 堆序及較少取量決定。')+' 不會顯示你的最佳取法。';
  recent.replaceChildren();if(s.history.length){recent.append(E('strong','','最近取珠紀錄'));const list=E('ol');s.history.slice(-5).forEach(h=>list.append(E('li','',(h.side==='you'?'你':'對手')+'｜'+letters(h.pile)+' 堆取 '+h.amount+' 珠 → '+h.after.join('、'))));recent.append(list);}
 }
 function render(s){
  if(s.status==='idle')return;const animate=s.moves>lastMoves;lastMoves=s.moves;summary.replaceChildren();
  if(cards)renderCards(s,animate);else if(sows)renderSow(s,animate);else renderTake(s,animate);
  feedback.textContent=s.paused?'已暫停，回到遊戲仍可續玩原盤。':s.feedback;feedback.dataset.kind=s.type;
  if(s.status==='complete'&&!announced){announced=true;onResult({success:s.result.success,gameId:id,versionId,academyId,moves:s.moves});playSound(s.result.success?'success':'failure');}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:id,versionId,academyId,fixtureId:key},onChange:render});
 function action(a){const before=session.getState();if(!session.dispatch(a))return;const after=session.getState();if(after.status==='complete')return;playSound(after.type==='error'?'error':after.moves!==before.moves?'interaction':'click');}
 session.listen(host,'click',e=>{const b=e.target.closest('button');if(!b||!host.contains(b))return;
  if(b.dataset.action==='reset')return reset();if(b.dataset.card)return action({type:'card',card:b.dataset.card});
  if(b.dataset.pit!==undefined)return action({type:'pit',i:Number(b.dataset.pit)});
  if(b.dataset.pile!==undefined)return action({type:'select',pile:Number(b.dataset.pile)});
  if(b.dataset.amount!==undefined)return action({type:'take',amount:Number(b.dataset.amount)});
 });
 session.start();session.bindFocus(document,window);return {dispose(){session.leave();host.remove();},reset,getState:session.getState};
}
const entry=(id,name,versions)=>({id,name,versions:versions.map(([v,n,academies])=>({id:v,name:n,themes:academies.map(academyId=>({academyId,label:fixture(v+':'+academyId).label,playerGuide:guide(v+':'+academyId)}))})),resolveConfig,mount:options=>mount(options.versionId+':'+options.academyId,options)});
export const games=[
 entry('C55','公開牌局',[['C55-1','跟色奪墩',['01','37']],['C55-2','公開王牌',['01','37']]]),
 entry('C56','播種取籌',[['C56-1','環槽末珠',['01','12']],['C56-2','空坑捕籌',['01','12']]]),
 entry('C63','奪尾棋',[['C63-1','單堆有限取量',['01','37']],['C63-2','多堆策略',['01','37']]])
];

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>fixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>fixture(key),validate:f=>{
  assertFixtureShape(f,templates);
 if(versionId.startsWith('C55-')){if(![3,4].includes(f.own.length)||f.enemy.length!==f.own.length||new Set([...f.own,...f.enemy]).size!==f.own.length+f.enemy.length||[...f.own,...f.enemy].some(x=>typeof x!=='string'||!/^([RBG])[1-5]$/.test(x))||!Number.isInteger(f.goal)||f.goal<1||f.goal>f.own.length)throw Error('公開牌面不合法');}
 else if(versionId.startsWith('C56-')){if(f.counts.some(n=>!Number.isInteger(n)||n<0)||!Number.isInteger(f.slot)||f.slot<0||f.slot>=f.counts.length||f.allowed.some(i=>!Number.isInteger(i)||i<0||i>=f.counts.length)||!Number.isInteger(f.goal)||f.goal<1||!Number.isInteger(f.budget)||f.budget<1)throw Error('播籌盤不合法');}
 else if(!f.piles.length||f.piles.some(n=>!Number.isInteger(n)||n<1)||f.max!==null&&(!Number.isInteger(f.max)||f.max<1))throw Error('奪尾棋堆不合法');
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
