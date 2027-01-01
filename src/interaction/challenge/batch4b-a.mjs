import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** 第4B批 A：雙邊存量／本金原子交易及公開條款布林表決。無離線解法。 */
import {createSession} from '../shared/session.mjs';
const clone=structuredClone;
const market=(label,items,cash,bag,goal,minCash,offers)=>({label,items,cash,bag,goal,minCash,offers});
const offer=(id,name,give,take={},prices=[])=>({id,name,give,take,prices});
const rule=(weight,name,text,all=[],any=[],not=[],veto=[])=>({weight,name,text,all,any,not,veto});
const card=(id,name,cost=1)=>({id,name,cost});
const markets={
'C53-1:31':market('千流城・集貨契約',{w:'木材',c:'銅件',t:'布卷'},8,{}, {w:1,c:1,t:1},0,[
offer('A','河岸木攤',{w:2},{},[2,5]),offer('B','西街木攤',{w:1},{},[3]),offer('C','銅匠',{c:1},{w:1}),offer('D','布商',{t:1},{},[2])]),
'C53-1:36':market('開席谷・宴席採買',{s:'香辛料',b:'湯底',v:'蔬菜'},13,{}, {s:1,b:1,v:1},1,[
offer('A','晨市香料',{s:3},{},[1,4,6]),offer('B','廊下香料',{s:2},{},[3,6]),offer('C','湯鍋師傅',{b:1},{s:2}),offer('D','菜攤',{v:1},{},[4])]),
'C53-2:27':market('有縫城・榫件交換',{r:'紅榫',b:'藍線',g:'金扣',s:'星飾'},0,{r:2,b:1},{s:1,r:1,g:1},0,[
offer('A','金工桌',{g:2},{r:1}),offer('B','星飾工坊',{s:1},{g:1,b:1}),offer('C','舊物匠',{s:1},{r:2})]),
'C53-2:06':market('白砂港・補足船貨',{p:'木板',r:'麻繩',s:'帆布',a:'船錨'},0,{p:2,r:3},{a:1,s:1,p:1,r:1},0,[
offer('A','織帆匠',{s:2},{r:1}),offer('B','船錨工坊',{a:1},{s:1,p:1}),offer('C','繩具店',{a:1},{r:2}),offer('D','修帆店',{s:1},{p:1})])
};
const vote=(label,cards,budget,maxExtra,rounds,conflicts=[])=>({label,cards,budget,maxExtra,rounds,conflicts});
const round=(required,threshold,people)=>({required,threshold,people});
const proposals={
'C62-1:30':vote('萬線城・公共用地會議',[card('L','安全界線'),card('B','通行橋'),card('D','市集攤位'),card('G','隔音綠帶'),card('W','夜間照明')],3,2,[round('L',5,[
rule(2,'通行代表','安全界線＋通行橋',['L','B']),rule(3,'市集代表','安全界線＋市集攤位＋夜間照明；不要通行橋',['L','D','W'],[],['B']),rule(2,'安寧代表','安全界線＋隔音綠帶；不要市集攤位',['L','G'],[],['D']),rule(1,'街坊代表','安全界線＋通行橋或夜間照明',['L'],['B','W']),rule(2,'守夜代表','安全界線＋隔音綠帶；夜間照明若無綠帶則不支持',['L','G'])])],[['B','D']]),
'C62-1:11':vote('半席嘉年華・場地協議',[card('H','靜區'),card('S','遮棚'),card('W','棧道'),card('L','亮燈')],3,2,[round('H',4,[
rule(2,'休憩代表','靜區＋遮棚',['H','S']),rule(2,'通行代表','靜區＋棧道或亮燈',['H'],['W','L']),rule(1,'觀察代表','靜區；不要亮燈',['H'],[],['L']),rule(1,'守護員','靜區＋棧道；亮燈時行使否決權',['H','W'],[],[],['L'])])]),
'C62-2:35':vote('下場城・劇團兩輪會議',[card('L','修舞台'),card('P','排演出場'),card('O','亮燈'),card('B','隔音帷幕')],4,2,[
round('L',3,[rule(2,'舞台代表','修舞台＋亮燈或隔音帷幕',['L'],['O','B']),rule(1,'場務代表','修舞台',['L']),rule(1,'排演代表','排演出場；不要亮燈',['P'],[],['O'])]),
round('P',3,[rule(2,'舞台代表','排演出場＋隔音帷幕',['P','B']),rule(1,'場務代表','排演出場＋已修舞台',['P','L']),rule(1,'排演代表','排演出場；不要亮燈',['P'],[],['O'])])],[['O','B']]),
'C62-2:36':vote('開席谷・同桌宴協議',[card('L','保冷棚'),card('P','共同上菜'),card('T','餐桌'),card('H','加熱爐'),card('V','素食區')],4,2,[
round('L',3,[rule(2,'器具代表','保冷棚＋餐桌或加熱爐',['L'],['T','H']),rule(1,'席位代表','保冷棚；不要素食區',['L'],[],['V']),rule(1,'素食代表','保冷棚＋素食區',['L','V'])]),
round('P',4,[rule(2,'器具代表','共同上菜＋餐桌',['P','T']),rule(1,'席位代表','共同上菜＋素食區',['P','V']),rule(1,'素食代表','共同上菜＋素食區；不要加熱爐',['P','V'],[],['H'])])],[['T','H']])
};
export const listFixtures=()=>[...Object.keys(markets),...Object.keys(proposals)];
export function getFixture(key){const f=markets[key]??proposals[key];if(!f)throw Error('未知題材');return clone({...f,key,gameId:key.split('-')[0]});}
const rejected=(s,text)=>({...s,last:{accepted:false,text}});
const accepted=(s,text)=>({...s,last:{accepted:true,text}});
const total=(obj)=>Object.values(obj).reduce((a,b)=>a+b,0);
const bundle=(f,obj)=>Object.entries(obj).filter(([,n])=>n>0).map(([k,n])=>f.items[k]+'×'+n).join('、')||'無';
const has=(bag,need)=>Object.entries(need).every(([k,n])=>(bag[k]||0)>=n);
const add=(bag,goods,sign=1)=>{for(const [k,n]of Object.entries(goods))bag[k]=(bag[k]||0)+sign*n;};
function finish(s,success,reason){return {...s,status:'complete',result:{success,reason}};}
export function initialState(f){
 if(f.gameId==='C53')return {status:'active',bag:{...f.bag},cash:f.cash,traders:Object.fromEntries(f.offers.map(o=>[o.id,{stock:{...o.give},cash:0,used:0}])),last:null,log:[],result:null};
 return {status:'active',round:0,selected:[],committed:[],history:[],last:null,result:null};
}
export function terms(f,s,o){const t=s.traders[o.id],buy=o.prices.length>0;return {give:buy?{[Object.keys(o.give)[0]]:1}:o.give,take:o.take,price:buy?o.prices[t.used]??null:0,available:buy?t.used<o.prices.length:t.used===0};}
export function marketGoal(f,s){return has(s.bag,f.goal)&&s.cash>=f.minCash;}
/** Only checks immediately available public exchanges; never searches future decisions. */
export function marketHasLegalTrade(f,s){return f.offers.some(o=>{const q=terms(f,s,o),t=s.traders[o.id];return q.available&&has(t.stock,q.give)&&s.cash>=q.price&&has(s.bag,q.take);});}
function marketMissing(f,s){return Object.entries(f.goal).filter(([k,n])=>(s.bag[k]||0)<n).map(([k,n])=>f.items[k]+' 還缺 '+(n-(s.bag[k]||0))+' 件').concat(s.cash<f.minCash?['保留籌碼還缺 '+(f.minCash-s.cash)]:[]).join('、');}
function reduceMarket(f,s,a){
 if(a.type!=='trade')return s;
 const o=f.offers.find(x=>x.id===a.id);if(!o)return rejected(s,'沒有這筆交易。');
 const t=s.traders[o.id],q=terms(f,s,o);
 if(!q.available||!has(t.stock,q.give))return rejected(s,o.name+'的可交易庫存已售完。');
 if(s.cash<q.price)return rejected(s,'籌碼不足：需要 '+q.price+'，目前 '+s.cash+'。這筆交易沒有發生。');
 if(!has(s.bag,q.take))return rejected(s,'物件不足：需要 '+bundle(f,q.take)+'。這筆交易沒有發生。');
 const n=clone(s),nt=n.traders[o.id];add(n.bag,q.take,-1);add(nt.stock,q.take);add(n.bag,q.give);add(nt.stock,q.give,-1);n.cash-=q.price;nt.cash+=q.price;nt.used++;
 const msg=o.name+'：取得 '+bundle(f,q.give)+(q.price?'，付 '+q.price+' 籌碼':total(q.take)?'，交出 '+bundle(f,q.take):'');
 n.log.push(msg);const x=accepted(n,msg);
 if(marketGoal(f,x))return finish(x,true,'所有指定物件與保留籌碼都已達成。');
 if(!marketHasLegalTrade(f,x))return finish(x,false,'已無任何可成交的交易，目標未達：'+marketMissing(f,x)+'。可免費重試。');
 return x;
}
const requiredIds=f=>f.rounds.map(r=>r.required);
const union=(s)=>[...new Set([...s.committed,...s.selected])];
export function legalProposal(f,s,ids){
 const now=f.rounds[s.round],known=new Set(f.cards.map(c=>c.id)),req=requiredIds(f);
 if(ids.some(id=>!known.has(id)))return '有不存在的條款。';
 if(!s.committed.every(id=>ids.includes(id)))return '已通過的承諾不能撤回。';
 if(ids.some(id=>req.indexOf(id)>s.round))return '下一輪的主條款尚未開放。';
 const cost=f.cards.filter(c=>ids.includes(c.id)).reduce((n,c)=>n+c.cost,0);
 if(cost>f.budget)return '條款總額超過 '+f.budget+' 點額度。';
 const extras=ids.filter(id=>!req.includes(id));if(extras.length>f.maxExtra)return '附加條款最多 '+f.maxExtra+' 項。';
 if(f.rounds.length>1&&extras.filter(id=>!s.committed.includes(id)).length>1)return '每輪最多新增一項附加條款。';
 const conflict=f.conflicts.find(pair=>pair.every(id=>ids.includes(id)));if(conflict)return conflict.map(id=>f.cards.find(c=>c.id===id).name).join('與')+'互斥，不能同時承諾。';
 if(!ids.includes(now.required))return '缺少本輪主條款：'+f.cards.find(c=>c.id===now.required).name+'。';
 return null;
}
export function tally(f,s,ids=union(s)){
 const r=f.rounds[s.round];
 const votes=r.people.map(p=>({name:p.name,weight:p.weight,support:p.all.every(id=>ids.includes(id))&&(!p.any.length||p.any.some(id=>ids.includes(id)))&&!p.not.some(id=>ids.includes(id)),veto:p.veto.some(id=>ids.includes(id))}));
 return {votes,score:votes.filter(v=>v.support).reduce((n,v)=>n+v.weight,0),veto:votes.filter(v=>v.veto).map(v=>v.name),threshold:r.threshold};
}
function reduceVote(f,s,a){
 if(a.type==='toggle'){
  const c=f.cards.find(x=>x.id===a.id);if(!c)return rejected(s,'沒有此條款。');
  if(s.committed.includes(c.id))return rejected(s,c.name+'已通過，不能撤回。');
  if(requiredIds(f).indexOf(c.id)>s.round)return rejected(s,'這是下一輪主條款，尚未開放。');
  const selected=s.selected.includes(c.id)?s.selected.filter(x=>x!==c.id):[...s.selected,c.id];
  const n={...s,selected},issue=legalProposal(f,n,union(n));
  if(issue&&!issue.startsWith('缺少本輪'))return rejected(s,issue);
  return accepted(n,c.name+(selected.includes(c.id)?'已加入':'已移除')+'，尚未表決。');
 }
 if(a.type!=='submit')return s;
 const ids=union(s),issue=legalProposal(f,s,ids);if(issue)return rejected(s,issue);
 const result=tally(f,s,ids),n={...s,history:[...s.history,{round:s.round,ids,...result}]};
 if(result.veto.length)return finish(accepted(n,'表決受到否決。'),false,'支持 '+result.score+'/'+result.threshold+' 票，但 '+result.veto.join('、')+' 行使否決權。');
 if(result.score<result.threshold)return finish(accepted(n,'表決未通過。'),false,'支持 '+result.score+' 票，低於 '+result.threshold+' 票門檻。');
 if(s.round===f.rounds.length-1)return finish(accepted(n,'表決通過。'),true,'所有輪次均通過，條款及額度合法。');
 return accepted({...n,round:s.round+1,committed:ids,selected:[]},'本輪 '+result.score+' 票通過。已核可條款鎖定，進入下一輪。');
}
export function reduce(f,s,a){if(s.status!=='active')return s;return f.gameId==='C53'?reduceMarket(f,s,a):reduceVote(f,s,a);}
const escape=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const btn=(act,label,id='',extra='')=>'<button type="button" data-action="'+act+'" '+(id?'data-id="'+id+'" ':'')+extra+'>'+label+'</button>';
const icons=['M8 19l12-8 12 8v15l-12 8-12-8zM8 19l12 8 12-8M20 27v15','M9 37l7-23 9 4 8 19zM14 28h14M16 22h10','M9 12h22v28H9zM14 16v20M20 16v20M26 16v20','M20 8l4 12 12 1-9 7 3 12-10-7-10 7 3-12-9-7 12-1z'];
function icon(f,k){let i=Object.keys(f.items).indexOf(k);return '<svg viewBox="0 0 40 46" aria-hidden="true"><path d="'+icons[i%4]+'" fill="#d6b36f" fill-opacity=".25" stroke="#f6d99c" stroke-width="2.4" stroke-linejoin="round"/></svg>';}
function inventory(f,bag){return Object.keys(f.items).map(k=>'<span class="guild-item">'+icon(f,k)+'<span>'+f.items[k]+' <b>'+(bag[k]||0)+'</b></span></span>').join('');}
function marketHtml(f,s){
 return '<div class="guild-bag"><h3>你的行囊 '+(f.cash?'｜籌碼 <strong>'+s.cash+'</strong>':'')+'</h3><div class="guild-items">'+inventory(f,s.bag)+'</div><p>目標：'+Object.entries(f.goal).map(([k,n])=>'<span class="goal '+((s.bag[k]||0)>=n?'met':'')+'">'+f.items[k]+' '+(s.bag[k]||0)+'/'+n+'</span>').join(' ')+(f.minCash?' <span class="goal '+(s.cash>=f.minCash?'met':'')+'">保留籌碼 '+s.cash+'/'+f.minCash+'</span>':'')+'</p>'+(!f.cash?'<small>以物易物：各商家整組交換、只可成交一次。</small>':'')+'</div><div class="guild-offers">'+f.offers.map(o=>{
 const q=terms(f,s,o),t=s.traders[o.id];
 return '<article class="guild-card"><h3><span class="stall">'+o.id+'</span> '+o.name+'</h3><div class="guild-items">'+Object.keys(q.give).map(k=>'<span class="guild-item">'+icon(f,k)+'<span>'+f.items[k]+'×'+q.give[k]+'</span></span>').join('')+'</div><p>交出：<b>'+(o.prices.length?(q.price===null?'已售完':q.price+' 籌碼'):bundle(f,q.take))+'</b></p><p>商家持有：'+bundle(f,t.stock)+(f.cash?'｜已收籌碼 '+t.cash:'')+'</p>'+(o.prices.length?'<small>價格階梯：'+o.prices.map((v,i)=>'<span class="'+(i<t.used?'used':'next')+'">'+v+'</span>').join(' → ')+'</small>':'')+btn('trade',q.available?'成交':'已售完',o.id)+'</article>';
 }).join('')+'</div><details><summary>交易紀錄（'+s.log.length+'）</summary><ol>'+s.log.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ol></details>';
}
function voteHtml(f,s){
 const now=f.rounds[s.round],ids=union(s),req=requiredIds(f),cost=f.cards.filter(c=>ids.includes(c.id)).reduce((n,c)=>n+c.cost,0),extras=ids.filter(id=>!req.includes(id)).length;
 return '<div class="guild-bag"><h3>第 '+(s.round+1)+' / '+f.rounds.length+' 輪議會</h3><p>本輪主條款：<b>'+f.cards.find(c=>c.id===now.required).name+'</b>｜通過門檻 '+now.threshold+' 票，且無否決</p><p>額度 '+cost+'/'+f.budget+'｜附加 '+extras+'/'+f.maxExtra+(f.rounds.length>1?'｜本輪新增 '+ids.filter(id=>!req.includes(id)&&!s.committed.includes(id)).length+'/1':'')+'</p>'+(f.conflicts.length?'<p>互斥：'+f.conflicts.map(pair=>pair.map(id=>f.cards.find(c=>c.id===id).name).join(' ↔ ')).join('；')+'</p>':'')+'</div><div class="guild-clauses"><h3>提案條款</h3>'+f.cards.map(c=>{
 const locked=s.committed.includes(c.id),future=req.indexOf(c.id)>s.round,checked=ids.includes(c.id);
 return btn('toggle',(checked?'✓ ':future?'◷ ':'＋ ')+c.name+' <small>'+c.cost+'點'+(locked?'・已承諾':future?'・下一輪':'')+'</small>',c.id,'class="clause '+(checked?'chosen':'')+'" aria-pressed="'+checked+'"');
 }).join('')+btn('submit','送出表決','', 'class="primary submit"')+'</div><div class="guild-people"><h3>代表公開偏好（全部符合才投支持票）</h3>'+f.rounds.map((r,i)=>'<section class="'+(i===s.round?'current-round':'other-round')+'"><h4>第 '+(i+1)+' 輪｜門檻 '+r.threshold+' 票</h4>'+r.people.map(p=>'<div class="guild-person"><span class="seal">'+p.weight+'票</span><span><b>'+p.name+'</b><br>'+p.text+'</span></div>').join('')+'</section>').join('')+'</div>'+s.history.map(h=>'<div class="guild-bag"><h3>第 '+(h.round+1)+' 輪實際表決：'+h.score+'/'+h.threshold+'票</h3>'+h.votes.map(v=>'<span class="goal '+(v.support?'met':'')+'">'+v.name+' '+(v.veto?'否決':v.support?'支持 '+v.weight:'不支持')+'</span>').join(' ')+'</div>').join('');
}
const css=`.b4b{--gold:#f5d79d;color:#fbf0d7;background:radial-gradient(ellipse at top,#45514a 0%,#263c3c 52%,#182c31 100%);border:1px solid #af9364;border-radius:13px;padding:10px;box-sizing:border-box;font-size:14px}.b4b *{box-sizing:border-box}.b4b h3,.b4b h4{margin:4px 0 7px;color:var(--gold)}.b4b p{margin:5px 0;line-height:1.42}.b4b header{display:flex;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid #a78b5e;padding:5px 0 10px}.b4b header strong{font-size:18px}.b4b [hidden]{display:none!important}.b4b button{cursor:pointer;background:linear-gradient(#445e57,#243e40);color:#fff4d8;border:1px solid #a89368;border-radius:7px;padding:8px;min-height:39px;font:inherit;font-weight:700;touch-action:manipulation}.b4b button:hover,.b4b button:focus-visible{outline:2px solid #f5d79d}.b4b button:disabled{opacity:.65;cursor:default}.b4b .primary,.b4b button[data-action=trade]{background:linear-gradient(#c19555,#76542b);color:#fff7e5;border-color:#edcb91}.guild-status{min-height:46px;padding:8px;background:#172c32;border-left:4px solid #7cae97;border-radius:6px;margin:8px 0!important}.guild-status.bad{border-color:#f19386;color:#ffd2b9}.guild-status.good{border-color:#bbdc92;color:#efffce}.guild-bag,.guild-card,.guild-clauses,.guild-people{background:#20373a;border:1px solid #9f895d88;border-radius:9px;padding:9px;margin:8px 0}.guild-items{display:flex;gap:6px;flex-wrap:wrap}.guild-item{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;background:#304844;border-radius:6px}.guild-item svg{width:28px;height:32px}.goal{display:inline-block;padding:3px 6px;margin:2px;background:#594238;color:#ffe3c3;border:1px solid #b98567;border-radius:5px}.goal.met{background:#264d43;border-color:#9abf8d;color:#e9ffd6}.guild-offers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.guild-card{margin:0;display:flex;flex-direction:column;background:linear-gradient(#3c4b42,#223a3c);border-top:4px double #d1b07a}.guild-card button{margin-top:auto;width:100%}.guild-card small{display:block;line-height:1.7;margin:3px 0 8px}.stall,.seal{display:inline-grid;place-items:center;width:27px;height:27px;border-radius:50%;color:#422912;background:#dabb78;border:2px solid #f6dfae;font-weight:900}.guild-card .used{text-decoration:line-through;color:#baa89a}.guild-card .next{font-weight:900;color:#ffe5ad}.guild-clauses button.clause{margin:4px 3px;display:inline-flex;flex-direction:column;align-items:start;min-width:105px}.guild-clauses .chosen{background:#527b5d;border-color:#d3eca7}.guild-clauses .submit{width:100%;margin-top:8px}.guild-people{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.guild-people h3{grid-column:1/-1}.guild-person{display:flex;gap:6px;align-items:center;padding:5px 0;border-bottom:1px dotted #867b57}.guild-person .seal{flex-shrink:0;font-size:10px}.guild-person span:last-child{line-height:1.4}.guild-people section:only-of-type{grid-column:1/-1}.guild-controls{display:flex;gap:6px;flex-wrap:wrap}.guild-controls button{flex:1}.guild-body.vote{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:8px}.guild-body.vote .guild-bag{grid-column:1/-1}.guild-body.vote .guild-clauses,.guild-body.vote .guild-people{margin:0}.guild-body.vote .guild-status{min-height:0;margin:6px 0 0!important;padding:6px}.guild-body details{padding:8px}.guild-person b{color:#eed6a3}@media(max-width:580px){.b4b{padding:6px}.guild-body.vote{display:block}.guild-people{margin-top:8px!important}.guild-card{padding:6px}.guild-item{padding:2px 4px}.guild-people{gap:5px}.guild-card h3{font-size:14px}.guild-card p{font-size:13px}.guild-status{font-size:13px}.guild-body:not(.vote) .guild-bag{position:sticky;top:0;z-index:2;background:#20373a;box-shadow:0 3px 8px #0007;padding:7px}.guild-card .guild-items{display:block}.guild-card .guild-item{display:flex}.guild-card .guild-item svg{flex:none}.guild-card p{margin:3px 0}.guild-card small{line-height:1.4;margin:2px 0 5px}.guild-card button{min-height:44px}.guild-body.vote .guild-people{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}.guild-body.vote .guild-person{gap:3px;padding:3px 0}.guild-body.vote .guild-person span:last-child{line-height:1.25}.guild-body.vote .guild-people section:only-of-type{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}.guild-body.vote .guild-people section:only-of-type h4{grid-column:1/-1}.guild-body.vote{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:5px}.guild-body.vote .guild-clauses,.guild-body.vote .guild-people{padding:5px;margin:0!important}.guild-body.vote .guild-clauses button.clause{width:100%;min-width:0;margin:3px 0;padding:5px;min-height:44px}.guild-body.vote .guild-people{display:block}.guild-body.vote .guild-people section:only-of-type{display:block}.guild-body.vote .guild-person .seal{width:23px;height:23px}.guild-body.vote .guild-person span:last-child{overflow-wrap:anywhere}}@media (orientation:landscape) and (max-height:500px){.guild-body:not(.vote){display:grid;grid-template-columns:minmax(155px,.75fr) minmax(0,1.65fr);align-items:start;gap:8px}.guild-body:not(.vote) .guild-bag{position:sticky;top:0;z-index:2;margin-top:0}.guild-body:not(.vote) details{grid-column:1/-1}}`;
function mountGame(gameId,{container,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config}),el=document.createElement('section');if(gameId!==f.gameId)throw Error('題材不符');el.className='b4b';el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span data-stat="progress"></span></header><p class="guild-status" role="status" aria-live="polite"></p><div class="guild-body '+(gameId==='C62'?'vote':'')+'"></div><div class="guild-controls">'+btn('reset','免費重試')+btn('pause','暫停')+btn('resume','繼續','','hidden')+'</div>';container.append(el);
 const body=el.querySelector('.guild-body'),status=el.querySelector('.guild-status');let announced=false;
 const render=s=>{if(s.status==='idle')return;const done=s.status==='complete',blocked=done||s.paused;
  const focus=document.activeElement,prev=focus?.closest('.b4b')===el?{act:focus.dataset.action,id:focus.dataset.id}:null;
  body.innerHTML=gameId==='C53'?marketHtml(f,s):voteHtml(f,s);
  body.querySelectorAll('button').forEach(b=>b.disabled=blocked);
  if(prev?.act&&!blocked)body.querySelector('[data-action="'+prev.act+'"]'+(prev.id?'[data-id="'+prev.id+'"]':''))?.focus({preventScroll:true});
  status.className='guild-status '+(done?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');
  status.textContent=s.paused?'已暫停':done?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??(gameId==='C53'?'先比較各家行情與交換條件，再點成交。':'勾選條款，查看公開偏好及所有輪次規則後送出。');
  body.querySelector(gameId==='C53'?'.guild-bag':'.guild-clauses').append(status);
  el.querySelector('[data-stat=progress]').textContent=gameId==='C53'?'已成交 '+s.log.length+' 筆':'第 '+(s.round+1)+' 輪';
  el.querySelector('[data-action=pause]').hidden=blocked;el.querySelector('[data-action=resume]').hidden=!s.paused;
  if(done&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId,versionId,academyId});}
 };
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{},onChange:render});
 session.listen(el,'click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const type=b.dataset.action;
 if(type==='reset'){announced=false;onReset();session.reset();return;}if(type==='pause'){session.pause();return;}if(type==='resume'){session.resume();return;}
 const before=session.getState();session.dispatch({type,id:b.dataset.id});const after=session.getState();if(before!==after&&after.status!=='complete'&&after.last)playSound(after.last.accepted?'interaction':'error');
 });session.start();session.bindFocus(document,window);
 return {getState:()=>session.getState(),reset(){announced=false;onReset();session.reset();},dispose(){session.leave();el.remove();}};
}
function playerGuide(f){
 if(f.gameId==='C53'){
 const money=f.cash>0;
 return {goal:'透過有限交易，湊齊 '+bundle(f,f.goal)+(f.minCash?'，並保留至少 '+f.minCash+' 籌碼。':'。'),controls:'看每家交出／取得的物件與現價，點「成交」立即交換；行囊和商家存量即時更新。',success:'你的行囊所有指定物件均達所需數量'+(f.minCash?'，且籌碼足夠保留':'')+'即通關。',failure:'不足、售完會拒絕而不扣任何物件或籌碼；若已無任何可成交的交易且目標未達，這局未通過，可免費重試。',rules:[money?'每次購買一件，該攤後續價格依已成交件數升階；其他攤不連動。':'不使用貨幣；各商家交換整組物件，僅限一次。','取得物件必須由商家實際庫存扣除；交出的物件進入商家庫存。','成交不可撤銷，沒有時間限制；目標也要求保留指定物件。'],demo:[money?'例（不是本關行情）：某攤首件3、次件5籌碼，買第一件後次價成為5；另一攤價格不受影響。':'例（不是本關物件）：交出一個貝殼換兩根羽毛；扣一個貝殼並增加兩根羽毛，店家反向更新。'],hint:'把必要保留的物件與交易成本一起計算；比較不同攤位的總成本，而不是只看第一筆便宜不便宜。'};
 }
 return {goal:'安排合法條款，使'+(f.rounds.length>1?'兩輪議會都':'本輪議會')+'獲得公開門檻票數，且沒有否決。',controls:'點條款加入或移除，查看代表公開偏好、額度及互斥規則，再點「送出表決」。',success:'每輪皆達票數門檻且無否決；'+(f.rounds.length>1?'已通過條款保留至下一輪。':'合法提案表決通過。'),failure:'超額或互斥條款會拒絕；未達票數門檻或受到否決即未通過，免費重試。',rules:['每位代表僅在其全部公開偏好成立時，將所列票權全數投給提案；「或」代表任一條件成立即可。','明列否決權的代表可獨立否決，即使票數已達門檻。','必選本輪主條款；附加條款與額度均有限。'+(f.rounds.length>1?'每輪只可新增至多一項附加條款；前輪承諾不可刪除，額度累計，下一輪主條款不能提早選。':'')],demo:['例（非本關）：甲2票，要求紅牌且不要黑牌；乙1票，只要求藍牌。紅＋藍得3票；紅＋黑即使有紅，甲仍不支持。'],hint:'先把代表的必要條件與互斥條款看成一組取捨；若有兩輪，第一輪支持最多的條款不一定能讓下一輪通過。'};
}
const defs=[['C53','限量交易',[['C53-1','階梯市價',['31','36']],['C53-2','庫存易物',['27','06']]]],['C62','提案交鋒',[['C62-1','權重聯盟',['30','11']],['C62-2','跨輪承諾',['35','36']]]]];
export const games=defs.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:playerGuide(f)};})})),resolveConfig,mount:o=>mountGame(id,o)}));

export function resolveConfig({versionId,academyId,config}){
 const version=games.flatMap(g=>g.versions).find(v=>v.id===versionId);
 if(!version)throw Error('未實作版本');
 const key=versionId+':'+academyId;
 const templates=version.themes.map(t=>getFixture(versionId+':'+t.academyId));
 const resolved=resolveExternalConfig({config,fallback:()=>getFixture(key),validate:f=>{
  assertFixtureShape(f,templates);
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
