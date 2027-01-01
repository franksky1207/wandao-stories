import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C54 選牌立隊：公開共享牌池、確定對手優先策略、真禁牌與功能隊伍。 */
const clone=x=>structuredClone(x);
const card=(id,name,icon,tags)=>({id,name,icon,tags});
const classicOrder=['A','D','F','B','C','E'];
const fxs={
 'C54-1:35':{academyId:'35',label:'下場城後台・雙組排演',style:'stage',background:'assets/backgrounds/35/35-02.webp',ban:false,
  cards:[card('A','場面總管','mask',['指揮']),card('B','華麗帷幕','curtain',['布景']),card('C','掌燈師','lamp',['照明']),card('D','大道具箱','crate',['道具']),card('E','緊急道具袋','bag',['道具']),card('F','開場旗','flag',['布景'])],goals:['指揮','照明','道具'],draftOrder:classicOrder},
 'C54-1:10':{academyId:'10',label:'磨背街坊・伴獸豆腐接力',style:'beast',background:'assets/backgrounds/10/10-02.webp',ban:false,
  cards:[card('A','折幅背筐','basket',['運送','窄門']),card('B','大背袋','bag',['運送']),card('C','短哨搭檔','whistle',['協調']),card('D','防晃豆腐盒','crate',['安穩']),card('E','柔墊筐','basket',['安穩']),card('F','窄門拉環','loop',['窄門'])],goals:['運送','窄門','協調','安穩'],draftOrder:classicOrder},
 'C54-2:20':{academyId:'20',label:'百幕機城・機構配件立隊',style:'machine',background:'assets/backgrounds/20/20-03.webp',ban:true,
  cards:[card('A','精密動力軸','gear',['動力']),card('B','備用齒輪組','gear',['動力']),card('C','校準工匠','wrench',['校準']),card('D','長承力架','pillar',['支撐']),card('E','短承力架','pillar',['支撐']),card('F','試驗信號旗','flag',['標示']),card('G','工具底座','base',['標示']),card('H','空殼展示牌','shield',['標示'])],goals:['動力','校準','支撐'],banOrder:['B','A','H','G','F','E','D','C'],draftOrder:['D','F','C','A','E','G','H','B']},
 'C54-2:26':{academyId:'26',label:'換柄鋪・誰都能用器具展',style:'education',background:'assets/backgrounds/26/26-02.webp',ban:true,
  cards:[card('A','口手雙接口','loop',['手用','嘴用']),card('B','輕短握柄','handle',['手用']),card('C','鼻頂小鐵片','shield',['嘴用']),card('D','大拉把','handle',['手用']),card('E','軟咬拉環','loop',['嘴用']),card('F','腳踏板','pedal',['腳用']),card('G','穩座腳踏','base',['腳用','安穩']),card('H','固定底座','base',['安穩'])],goals:['手用','嘴用','腳用','安穩'],banOrder:['A','G','C','D','E','B','F','H'],draftOrder:['C','D','E','B','F','H','G','A']}
};
export const listDraftFixtures=()=>Object.keys(fxs);
export function getDraftFixture(key){if(!fxs[key])throw Error('未登記選牌題材');return clone(fxs[key]);}
const ids=f=>f.cards.map(c=>c.id),unique=a=>new Set(a).size===a.length;
const rankOk=(list,all)=>Array.isArray(list)&&list.length===all.length&&unique(list)&&list.every(x=>all.includes(x));
export function validateDraftFixture(f){const a=ids(f);return a.length===(f.ban?8:6)&&unique(a)&&rankOk(f.draftOrder,a)&&(!f.ban||rankOk(f.banOrder,a))&&unique(f.goals)&&f.goals.every(g=>f.cards.some(c=>c.tags.includes(g)))&&f.cards.every(c=>c.name&&c.icon&&c.tags.length>0&&unique(c.tags));}
const find=(f,id)=>f.cards.find(c=>c.id===id);
const owner=(s,id)=>s.picks.player.includes(id)?'player':s.picks.opponent.includes(id)?'opponent':s.bans.player.includes(id)?'ban-player':s.bans.opponent.includes(id)?'ban-opponent':'pool';
const ownerLabel={player:'我方已抽',opponent:'對手已抽','ban-player':'我方禁牌','ban-opponent':'對手禁牌',pool:'牌池'};
export function summarizeDraft(f,s){
 const covered=new Set(s.picks.player.flatMap(id=>find(f,id)?.tags??[])),goals=f.goals.map(g=>({tag:g,met:covered.has(g),owned:s.picks.player.filter(id=>find(f,id)?.tags.includes(g)),pool:s.pool.filter(id=>find(f,id)?.tags.includes(g))}));
 const unavailable=goals.filter(g=>!g.met&&!g.pool.length).map(g=>({tag:g.tag,away:f.cards.filter(c=>c.tags.includes(g.tag)&&owner(s,c.id)!=='pool').map(c=>({id:c.id,name:c.name,owner:owner(s,c.id)}))}));
 return {goals,unavailable,covered:goals.filter(g=>g.met).length,success:goals.every(g=>g.met)&&s.picks.player.length===3&&s.picks.opponent.length===3&&(!f.ban||s.bans.player.length===1&&s.bans.opponent.length===1)};
}
export function createDraftState(f){if(!validateDraftFixture(f))throw Error('牌池規格不合法');return {status:'active',phase:f.ban?'ban':'draft',pool:ids(f),picks:{player:[],opponent:[]},bans:{player:[],opponent:[]},records:[],last:f.ban?'先禁一張牌，雙方這局都不能再抽它。':'我方先選一張，對手接著依公開抽牌順位拿一張。',error:false,result:null};}
const fail=(s,last)=>({...s,last,error:true});
const remove=(a,id)=>a.filter(v=>v!==id);
const oppPick=(rank,pool)=>rank.find(id=>pool.includes(id));
export function reduceDraft(f,s,a){
 if(s.status!=='active'||a?.type!=='choose')return s;
 const c=find(f,a.id);if(!c)return fail(s,'這張牌不在本局牌池。');
 if(!s.pool.includes(c.id))return fail(s,c.name+'（'+ownerLabel[owner(s,c.id)]+'）已離開牌池，現在不能再選。');
 const ban=s.phase==='ban';if(!['ban','draft'].includes(s.phase))return s;
 const after=remove(s.pool,c.id),rank=ban?f.banOrder:f.draftOrder,op=oppPick(rank,after);if(!op)return fail(s,'牌池不足以完成對手的公開輪次。');
 const pool=remove(after,op),field=ban?'bans':'picks',round=s[field].player.length+1;
 let next={...s,pool,[field]:{player:[...s[field].player,c.id],opponent:[...s[field].opponent,op]},records:[...s.records,{action:ban?'ban':'draft',role:'player',id:c.id,round},{action:ban?'ban':'draft',role:'opponent',id:op,round}],last:ban?'你禁了「'+c.name+'」，對手依禁牌順位禁了「'+find(f,op).name+'」。兩張都不歸任何人；現在開始輪流抽牌。':'你抽到「'+c.name+'」，對手依抽牌順位拿走「'+find(f,op).name+'」。',
 phase:ban?'draft':s.phase,error:false};
 if(!ban&&next.picks.player.length===3){
  const z=summarizeDraft(f,next),ok=z.success,names=z.goals.filter(q=>!q.met).map(q=>q.tag).join('、');
  const detail=z.unavailable.map(q=>q.tag+'需要的牌：'+q.away.map(c=>c.name+'（'+ownerLabel[c.owner]+'）').join('、')).join('；');
  const result={success:ok,reason:ok?'三張隊伍已具備全部必要功能，組隊成功！':'三輪都已結束，隊伍還缺「'+names+'」。'+(detail?' '+detail+'。':'')+'可免費重試相同牌池及對手。'};
  next={...next,status:ok?'success':'failure',phase:'complete',result,last:result.reason,error:!ok};
 }
 return next;
}
const guide=f=>({
 goal:'組出三張我方牌，必須同時具備：'+f.goals.join('、')+'。每張牌的功能都寫在卡上；對手也會從同一堆牌拿走資源。',
 controls:f.ban?'先點一張要禁的牌，對手依公開禁牌順位禁一張；禁牌不歸任何人，整局不能抽。再輪流抽：我方一張，對手按抽牌順位（1最優先）一張，直到各三張。':'我方先點一張要抽的牌；對手接著按公開抽牌順位（1最優先）抽一張尚在牌池的牌。完成三輪，每人各三張。',
 success:'三輪結束，我方三張牌合計須具有 '+f.goals.join('、')+' 全部功能；同類功能可由不同牌取得，雙功能牌算兩項。'+(f.ban?'禁牌不能算在隊伍裡。':''),
 failure:'被對手拿走、我方已拿或禁掉的牌不能再取或交換；三輪後缺少必要功能便失敗，會列出缺項及這些牌去了哪裡。可免費以相同牌池及公開對手重試。',
 rules:['牌上「對手抽順位」數字越小越先被取；對手每次按該順位取當時仍在牌池的第一張。',...(f.ban?['禁牌的順位和抽牌的順位是兩份不同清單；先禁後抽，禁牌不占三個隊員席。']:[]),'本玩法沒有倒數、隱藏抽牌亂數或中途交換。'],
 demo:['假如對手順位是甲→乙→丙，而甲已被你拿走，下一輪對手會取仍存在的乙。'],
 hint:f.ban?'先比較禁牌與輪抽兩份順位。若某項功能的所有牌都被禁或取走，後續無法補回；也要留意多功能牌能省席位。':'想想哪些必要功能只有少數牌能提供，以及對手接下來會優先取哪些；若牌上有兩項功能，可能能省一個隊員位置。'
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const make=(t,c='',h='')=>{let e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e;},add=(p,t,c='',h='')=>{let e=make(t,c,h);p.append(e);return e;};
const icons={
 mask:'<path d="M13 18Q32 6 51 18L48 38Q32 57 16 38Z" fill="#d8ab7a" stroke="#ffe5ba" stroke-width="3"/><path d="M19 27Q25 20 29 29M35 29Q41 20 46 27M24 39Q32 46 40 39" fill="none" stroke="#4b2844" stroke-width="3" stroke-linecap="round"/>',
 curtain:'<path d="M8 7H56V53L44 48Q36 35 32 24Q28 35 20 48L8 53Z" fill="#a25379" stroke="#efc398" stroke-width="3"/><path d="M15 9v38M25 9l-4 28M49 9v38M39 9l4 28" stroke="#e79c9c" opacity=".8" stroke-width="3"/>',
 lamp:'<path d="M19 13H45L54 34L37 43H27L10 34Z" fill="#d0ba6c" stroke="#fff1bf" stroke-width="3"/><circle cx="32" cy="29" r="12" fill="#fff4c7"/><path d="M18 51l-3 5M32 49v8M46 51l3 5" stroke="#ffdc86" stroke-width="3"/>',
 crate:'<rect x="10" y="12" width="44" height="42" rx="5" fill="#9d623d" stroke="#e8c792" stroke-width="3"/><path d="M14 17L50 49M50 17L14 49M14 33H50" stroke="#e7b97a" stroke-width="3"/><circle cx="32" cy="33" r="5" fill="#294d55"/>',
 bag:'<path d="M23 9Q32 4 41 9L40 20Q53 30 52 48Q32 60 12 48Q11 34 24 20Z" fill="#689c96" stroke="#d4eadc" stroke-width="3"/><path d="M20 19H44M16 36q16 12 32 0" fill="none" stroke="#e8c996" stroke-width="3"/>',
 flag:'<path d="M15 7V57" stroke="#eac491" stroke-width="5" stroke-linecap="round"/><path d="M17 11Q32 4 54 14L46 31L17 34Z" fill="#d8a16c" stroke="#ffe2b0" stroke-width="2"/><path d="M24 18l12 8 9-9" fill="none" stroke="#7b4661" stroke-width="3"/>',
 basket:'<path d="M9 27H55L48 53H16Z" fill="#be8956" stroke="#f2d1a2" stroke-width="3"/><path d="M18 27Q20 5 32 5T46 27M14 37h36M17 45h30M24 28l3 23m12-23-3 23" fill="none" stroke="#f9d5a0" stroke-width="3"/>',
 whistle:'<path d="M17 13L47 21L53 37L41 51L12 28Z" fill="#ba9b5e" stroke="#fae3a5" stroke-width="3"/><circle cx="42" cy="32" r="7" fill="#203845"/><path d="M7 10l7 4M3 25H10M17 3l3 8" stroke="#a7e3e2" stroke-width="3"/>',
 loop:'<path d="M14 26Q14 8 32 8T50 26V44Q50 57 32 57T14 44Z M24 27V43Q24 48 32 48T40 43V27Q40 17 32 17T24 27Z" fill="#8fb5a7" fill-rule="evenodd" stroke="#e2efd8" stroke-width="3"/>',
 gear:'<path d="M32 6l5 7 9-2 2 9 8 5-5 8 4 9-8 4-3 9-9-3-8 5-6-7-9-1v-9l-6-7 6-7 1-9 9-1Z" fill="#ac8a5a" stroke="#f6d7a1" stroke-width="3"/><circle cx="32" cy="32" r="12" fill="#335563" stroke="#dec38b" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="#aedfdb"/>',
 wrench:'<path d="M17 7L30 14L27 26L45 45Q50 53 44 57Q38 62 32 54L14 34Q7 30 8 19Z" fill="#8eb7c2" stroke="#e3f2e8" stroke-width="3"/><path d="M18 14L21 24L13 22" fill="none" stroke="#274853" stroke-width="3"/>',
 pillar:'<path d="M13 9H51V16H40V47H51V55H13V47H24V16H13Z" fill="#b99465" stroke="#f5dcac" stroke-width="3"/><path d="M30 19v25M35 19v25" stroke="#efe0bb" stroke-width="2"/>',
 base:'<path d="M9 42L18 30H46L55 42V53H9Z" fill="#8ca9a1" stroke="#e4eacd" stroke-width="3"/><path d="M20 30V12H44V30M17 46h30" fill="#c68f62" stroke="#f7d7ae" stroke-width="3"/>',
 shield:'<path d="M32 6L53 14V32Q49 49 32 57Q15 49 11 32V14Z" fill="#7f9ba8" stroke="#e9d5a4" stroke-width="3"/><path d="M23 32L30 39L43 24" fill="none" stroke="#f7dfa1" stroke-width="4"/>',
 handle:'<path d="M13 29Q13 10 32 10T51 29v12H40V29Q40 21 32 21T24 29V41H13Z" fill="#c88d72" stroke="#f4dab2" stroke-width="3"/><path d="M12 43h41v11H12Z" fill="#769caa" stroke="#daeee5" stroke-width="3"/>',
 pedal:'<path d="M10 40L22 14L48 8L55 29L44 50Z" fill="#7da7ad" stroke="#d4eae4" stroke-width="3"/><path d="M20 35l24-15M24 43l24-15" stroke="#e6c79b" stroke-width="3"/>'
};
const icon=c=>'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#152c38" stroke="#d2b57c" stroke-width="1.5"/>'+icons[c.icon]+'</svg>';
const css=`
.d54-shell{display:grid;gap:8px;min-width:0;color:#f7ead3}.d54-shell h3,.d54-shell h4,.d54-shell p{margin:0}.d54-head{display:flex;justify-content:space-between;gap:7px;align-items:center;flex-wrap:wrap}.d54-head h3{font-size:1.04rem;color:#ffdf9c}.d54-phase{font-size:.87rem;border:1px solid #c5a369;border-radius:8px;background:#453b33;padding:4px 7px;color:#ffe5ab}.d54-phase[data-result=success]{background:#2e6345;color:#e6ffe1}.d54-phase[data-result=failure]{background:#603633;color:#ffdfca}.d54-board{display:grid;gap:7px;padding:8px;border-radius:12px;border:1px solid #9d845c;background-color:#172c37;background-position:center;background-size:cover}.d54-status{background:#254755;border-radius:7px;padding:8px;line-height:1.4;min-height:34px}.d54-status[data-error=true]{background:#623c39;color:#ffe6d4}.d54-status[data-win=true]{background:#2c6346;color:#e4ffe5}.d54-legend{padding:7px 8px;border-radius:8px;background:#192a37e8;border:1px solid #9d8a62;display:grid;gap:3px;font-size:.84rem;line-height:1.35}.d54-rank{display:flex;gap:5px;flex-wrap:wrap;align-items:center}.d54-rank b{color:#ffe5a7}.d54-rank span{display:inline-block;border:1px solid #74888b;border-radius:5px;background:#253c48;padding:2px 5px}.d54-rank span[data-out=true]{opacity:.52;text-decoration:line-through}.d54-pool{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.d54-card{border:1px solid #e6c17d;border-radius:10px;background:linear-gradient(135deg,#475c6a,#182c39 48%,#28414e);padding:6px 4px;color:#fff3db;display:grid;justify-items:center;gap:4px;min-width:0;cursor:pointer;text-align:center;font:inherit;box-shadow:0 2px 6px #0e1d29;position:relative;touch-action:manipulation}.d54-card:hover,.d54-card:focus-visible{outline:2px solid #fff1b1;outline-offset:-2px}.d54-card header{display:flex;justify-content:space-between;width:100%;gap:2px;align-items:center;font-size:.72rem;color:#ffdb97}.d54-card header b{font-size:.88rem}.d54-card header small{font-size:.66rem;color:#d5eef0}.d54-card svg{width:39px;height:39px}.d54-card strong{font-size:.85rem;line-height:1.15;min-height:1.05em;overflow-wrap:anywhere;color:#fff4cf}.d54-card small{font-size:.7rem;line-height:1.15;color:#bfd0ce}.d54-card .d54-tag{border:1px solid #94c4bc;background:#304c50;padding:1px 4px;border-radius:4px;display:inline-flex;align-items:center;gap:2px;font-size:.72rem;color:#e5f5d0;line-height:1.2}.d54-tags{display:flex;gap:3px;justify-content:center;flex-wrap:wrap}.d54-card[data-owner=player]{background:linear-gradient(135deg,#436f60,#203b32);border-color:#91d9a2}.d54-card[data-owner=opponent]{background:linear-gradient(135deg,#774741,#3f272b);border-color:#d99f93}.d54-card[data-owner^=ban]{background:linear-gradient(135deg,#56545a,#302d39);border-color:#ae9eb4;opacity:.70}.d54-card[data-owner^=ban] svg{filter:grayscale(.85)}.d54-card[data-owner=pool]:active{transform:scale(.98)}.d54-card:disabled{opacity:1;cursor:default;color:#fff3db}.d54-card[data-owner^=ban]:disabled{opacity:.82}.d54-owner{width:100%;padding:3px 2px;border-radius:4px;background:#142735;color:#ffdd9b;text-align:center;font-size:.72rem;line-height:1.15}.d54-card[data-owner=player] .d54-owner{background:#366e4d;color:#e7ffdd}.d54-card[data-owner=opponent] .d54-owner{background:#8d4d49;color:#fff0df}.d54-card[data-owner^=ban] .d54-owner{background:#4f485c;color:#f2d9ed}.d54-panel{background:#182b35;border:1px solid #887750;border-radius:9px;padding:7px;display:grid;gap:5px}.d54-panel h4{font-size:.92rem;color:#efdbab}.d54-goals{display:flex;flex-wrap:wrap;gap:4px}.d54-goal{background:#4c3f34;color:#facdab;border-radius:6px;padding:4px 7px;line-height:1.2;font-size:.82rem}.d54-goal[data-met=true]{background:#305947;color:#d9ffde}.d54-teams{display:grid;grid-template-columns:1fr 1fr;gap:6px}.d54-team{background:#233846;border:1px solid #667d71;border-radius:7px;padding:6px;display:grid;gap:3px;min-width:0}.d54-team[data-role=opponent]{background:#483139;border-color:#a87972}.d54-team p{font-size:.84rem;color:#f4dec0;line-height:1.35;overflow-wrap:anywhere}.d54-team b{font-size:.86rem;color:#f6e1b4}.d54-record{display:flex;flex-wrap:wrap;gap:5px;font-size:.82rem;line-height:1.3;color:#e0d2ae}.d54-record span{border-radius:5px;background:#243b46;padding:4px 6px}.d54-record span[data-role=opponent]{background:#56373a}.d54-missing{color:#ffd2a3;background:#503936;padding:5px 7px;border-radius:6px;font-size:.85rem;line-height:1.4}.d54-controls button{font:inherit;min-height:43px;padding:7px 11px;border:1px solid #b69e67;border-radius:8px;background:#273c48;color:#f6deb4;cursor:pointer}@media(max-width:520px){.d54-pool{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.d54-board,.d54-panel{padding:5px}.d54-shell{gap:6px}.d54-card{display:grid;grid-template-columns:40px 1fr;align-items:center;text-align:left;padding:4px 5px;min-height:78px;column-gap:5px}.d54-card header{grid-column:1/3}.d54-card svg{grid-column:1;grid-row:2/4;width:37px;height:37px}.d54-card strong{grid-column:2;justify-self:start;font-size:.83rem}.d54-tags{grid-column:2;justify-content:flex-start;justify-self:start}.d54-owner{grid-column:1/3}.d54-card header small{font-size:.64rem}.d54-card .d54-tag{font-size:.68rem}}@media(max-height:480px) and (orientation:landscape){.d54-card svg{width:28px;height:28px}.d54-card{gap:2px;padding:4px 3px}.d54-card strong{font-size:.8rem}}`;
function mount({container,versionId,academyId,assetURL,playSound,onReset=()=>{},onResult=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config});let s=createDraftState(f),disposed=false;
 const root=make('section','d54-shell');root.dataset.draft='1';add(root,'style','',css);
 const top=add(root,'div','d54-head');add(top,'h3','',esc(f.label));const phase=add(top,'p','d54-phase');phase.setAttribute('aria-live','polite');
 const board=add(root,'div','d54-board');board.dataset.style=f.style;
 if(assetURL)board.style.backgroundImage='linear-gradient(120deg,#102738dc,#231f34df),url('+JSON.stringify(assetURL(f.background))+')';
 const goalsPanel=add(board,'div','d54-panel');const goalHead=add(goalsPanel,'h4','','我方需要的功能');const goals=add(goalsPanel,'div','d54-goals'),missing=add(goalsPanel,'p','d54-missing');missing.setAttribute('aria-live','polite');
 const status=add(board,'p','d54-status');status.setAttribute('aria-live','polite');
 const rankPanel=add(board,'div','d54-legend');add(rankPanel,'b','','對手固定順位：從左往右，先取仍在牌池的那張。牌上有完整名稱與順位。');const rankRows={};
 if(f.ban){const row=add(rankPanel,'div','d54-rank');add(row,'b','','禁牌：');rankRows.ban=f.banOrder.map((id,i)=>{const a=add(row,'span','',String(i+1)+' '+id);a.setAttribute('aria-label','禁牌第'+(i+1)+'順位 '+id+' '+find(f,id).name);return [id,a];});}
 const r=add(rankPanel,'div','d54-rank');add(r,'b','','抽牌：');rankRows.draft=f.draftOrder.map((id,i)=>{const a=add(r,'span','',String(i+1)+' '+id);a.setAttribute('aria-label','抽牌第'+(i+1)+'順位 '+id+' '+find(f,id).name);return [id,a];});
 board.insertBefore(rankPanel,goalsPanel);
 const pool=add(board,'div','d54-pool'),buttons=new Map();
 for(const c of f.cards){
  const b=add(pool,'button','d54-card');b.type='button';b.dataset.card=c.id;b.onclick=()=>choose(c.id);buttons.set(c.id,b);
  const bans=f.ban?'・禁 '+(f.banOrder.indexOf(c.id)+1):'';
  b.innerHTML='<header><b>'+c.id+'</b><small>對手抽 '+(f.draftOrder.indexOf(c.id)+1)+bans+'</small></header>'+icon(c)+'<strong>'+esc(c.name)+'</strong><span class="d54-tags">'+c.tags.map(t=>'<span class="d54-tag">'+esc(t)+'</span>').join('')+'</span><span class="d54-owner">牌池</span>';
 }
 const teams=add(board,'div','d54-teams'),mine=add(teams,'div','d54-team'),other=add(teams,'div','d54-team');other.dataset.role='opponent';add(mine,'b','','我方隊伍 0／3');add(mine,'p','','尚未抽牌');add(other,'b','','對手隊伍 0／3');add(other,'p','','尚未抽牌');
 const logs=add(root,'div','d54-panel');add(logs,'h4','','本局禁牌及抽牌紀錄');const records=add(logs,'div','d54-record');
 const controls=add(root,'div','d54-controls'),reset=add(controls,'button','','重新挑戰');reset.type='button';reset.dataset.d54Reset='1';reset.onclick=resetRound;
 function choose(id){if(disposed||s.status!=='active')return;const prev=s;s=reduceDraft(f,s,{type:'choose',id});if(s!==prev){playSound?.(s.error?(s.result?'failure':'error'):s.result?'success':'interaction');render();if(s.result&&!prev.result)onResult(s.result);}}
 function resetRound(){if(disposed)return;onReset();s=createDraftState(f);render();}
 function render(){
  const z=summarizeDraft(f,s),done=s.status!=='active';root.dataset.state=s.status;root.dataset.phase=s.phase;
  phase.dataset.result=s.status;phase.textContent=done?(s.result?.success?'✓ 組隊成功':'✕ 組隊未成'):(s.phase==='ban'?'先禁牌・點一張雙方都不能拿':'輪抽第 '+(s.picks.player.length+1)+'／3 輪・點一張給我方');
  status.textContent=s.last;status.dataset.error=String(s.error);status.dataset.win=String(!!s.result?.success);
  goalHead.textContent=(done?(s.result?.success?'✓ 組隊成功':'✕ 組隊未成'):s.phase==='ban'?'先禁一張':'輪抽第 '+(s.picks.player.length+1)+'／3 輪')+'・我方需要的功能';goals.replaceChildren();for(const g of z.goals){const q=add(goals,'span','d54-goal',(g.met?'✓ ':'○ ')+esc(g.tag));q.dataset.met=String(g.met);}
  missing.hidden=!z.unavailable.length;missing.textContent=z.unavailable.length?'還缺 '+z.unavailable.map(g=>g.tag).join('、')+'；這些功能的牌都已被取走或禁掉。'+(done?'請重新挑戰。':'可完成本局看結果，或者重新挑戰。'):'';
  for(const list of Object.values(rankRows))for(const [id,r]of list)r.dataset.out=String(!s.pool.includes(id));
  for(const c of f.cards){const b=buttons.get(c.id),own=owner(s,c.id);b.dataset.owner=own;b.querySelector('.d54-owner').textContent=own==='pool'?(s.phase==='ban'?'點此禁牌':s.phase==='draft'?'點此抽牌':'牌池'):ownerLabel[own];
   b.setAttribute('aria-label',c.id+' '+c.name+'，功能 '+c.tags.join('、')+'，'+(own==='pool'?(s.phase==='ban'?'可禁':'可抽'):ownerLabel[own]));b.disabled=done;}
  const slots=(box,side)=>{box.firstChild.textContent=(side==='player'?'我方':'對手')+'隊伍 '+s.picks[side].length+'／3';box.lastChild.textContent=s.picks[side].length?s.picks[side].map(id=>id+' '+find(f,id).name).join('、'):'尚未抽牌';};slots(mine,'player');slots(other,'opponent');
  records.replaceChildren();if(!s.records.length)add(records,'p','','尚未開始。');for(const r of s.records){const q=add(records,'span','',(r.role==='player'?'我方':'對手')+(r.action==='ban'?'禁':'抽')+' '+r.id+' '+esc(find(f,r.id).name));q.dataset.role=r.role;}
 }
 container.append(root);render();return {getState:()=>({...clone(s),publicSummary:clone(summarizeDraft(f,s)),disposed,finished:s.status!=='active'}),reset:resetRound,dispose:()=>{if(!disposed){disposed=true;root.remove();}}};
}
export const games=[{id:'C54',name:'選牌立隊',versions:[{id:'C54-1',name:'交替輪抽'},{id:'C54-2',name:'先禁後選'}].map(v=>({...v,themes:Object.entries(fxs).filter(([k])=>k.startsWith(v.id+':')).map(([k,f])=>({academyId:f.academyId,label:f.label,playerGuide:guide(f)}))})),resolveConfig,mount}];

export function resolveConfig({versionId,academyId,config}){
 const fixtures=Object.entries(fxs).filter(([k])=>k.startsWith(versionId+':')).map(([,f])=>f);
 if(!fixtures.length)throw Error('未知正式版本');
 return resolveExternalConfig({config,fallback:()=>getDraftFixture(versionId+':'+academyId),validate:f=>{
  assertFixtureShape(f,fixtures);if(f.academyId!==academyId||!validateDraftFixture(f))throw Error('外置資料不符');
  if(Boolean(f.ban)!==(versionId==='C54-2'))throw Error('輪抽版本不符');let ok=false;
 function search(s){if(s.result){ok||=s.result.success;return;}for(const id of s.pool){if(ok)return;search(reduceDraft(f,s,{type:'choose',id}));}}search(createDraftState(f));if(!ok)throw Error('輪抽盤不可解');
 }});
}

// Formal challenge guide uses the exact externally resolved fixture.
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guide(f));};
