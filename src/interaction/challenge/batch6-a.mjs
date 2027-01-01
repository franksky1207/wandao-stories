/** C28 性質調配：守恆借還槽、不可逆配方、有限具名加工因果。 */
import {createSession} from '../shared/session.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const clone=structuredClone;
const token=(id,name,ability,look)=>({id,name,ability,look});
const slot=(id,name,initial,need,accept)=>({id,name,initial,need,accept});
const borrow=(label,tokens,slots,edges)=>({label,tokens,slots,edges});
const material=(id,name,stock,values,look)=>({id,name,stock,values,look});
const mix=(label,axes,materials,ratio,minThird,reserve,conflict,target=4)=>({label,axes,materials,ratio,minThird,reserve,conflict,target});
const op=(id,name,resource,requires,changes,explain)=>({id,name,resource,requires,changes,explain});
const process=(label,kind,resources,initial,ops,goal,mid)=>({label,kind,resources,initial,ops,goal,mid});
const fixtures={
'C28-1:21':borrow('破壺城・三質借環',[
token('h','硬相','承托小物','hard'),token('t','透相','可看見內紋','clear'),token('s','柔相','可彎曲小片','soft')],[
slot('A','檢視臺','h','t',['h','t']),slot('B','彎曲試臺','t','s',['t','s']),slot('C','承托臺','s','h',['s','h']),slot('T','暫存環',null,null,['h','t','s'])],[['A','T'],['A','B'],['B','C'],['C','T']]),
'C28-1:33':borrow('留白丘・四面辨質',[
token('l','淺色皮','亮色背景','light'),token('d','深色皮','深色輪廓','dark'),token('m','粗霧面','柔和不反光','matte'),token('g','平釉面','光澤表面','gloss')],[
slot('A','輪廓樣板','l','d',['l','d']),slot('B','背景樣板','d','l',['l','d']),slot('C','光澤樣板','m','g',['m','g']),slot('D','霧面樣板','g','m',['m','g']),slot('T','暫存框',null,null,['l','d','m','g'])],[['A','B'],['C','D'],['A','T'],['B','T'],['C','T'],['D','T']]),
'C28-2:21':mix('破壺城・雙相小試','硬透韌',[
material('h','硬胎',3,[2,0,0],'hard'),material('t','透明膜',3,[0,2,0],'clear'),material('s','柔質膠',2,[0,1,2],'soft'),material('a','琥珀胎',2,[1,1,1],'amber'),material('p','孔粉',2,[1,0,1],'matte')],[1,1],3,{h:1,a:1},[['t','p']]),
'C28-2:36':mix('開席谷・小碗試味','鮮香濃',[
material('c','清湯',3,[1,0,0],'clear'),material('m','菌露',2,[2,1,1],'dark'),material('h','香草',3,[0,2,0],'soft'),material('a','蜜汁',2,[0,1,2],'amber'),material('s','酸汁',2,[1,0,1],'light')],[1,1],2,{c:1},[['m','s']]),
'C28-3:20':process('百幕機城・透孔封膜機件','machine',{heat:1,punch:1,cool:1,polish:1,seal:1},{hot:false,hole:false,smooth:false,sealed:false},[
op('heat','加熱軟化','heat',{hot:false},{hot:true,sealed:false},'冷態才可加熱；熱會破壞封膜。'),
op('punch','熱態打孔','punch',{hot:true,hole:false},{hole:true,smooth:false},'須熱軟且未打孔，打孔後邊緣粗糙。'),
op('cool','冷卻定型','cool',{hot:true},{hot:false},'熱態才能冷卻；保持已打的孔。'),
op('polish','磨平孔緣','polish',{hot:false,hole:true},{smooth:true,sealed:false},'須冷態有孔；磨平同時去除既有封膜。'),
op('seal','塗封膜','seal',{hot:false,hole:true},{sealed:true},'須冷態有孔；封膜不會自動磨平孔緣。')],{hot:false,hole:true,smooth:true,sealed:true},{hot:true,hole:true}),
'C28-3:36':process('開席谷・熟乾入味小菜','food',{prep:1,heat:2,drain:1,sauce:1},{prep:null,cooked:false,wet:false,flavor:false},[
op('slice','切成薄片','prep',{prep:null,cooked:false},{prep:'薄片'},'生料切片，適合汆燙；薄片較薄，不適合久燜。'),
op('tender','拍鬆小塊','prep',{prep:null,cooked:false},{prep:'鬆塊'},'生料拍鬆成小塊，吸汁較深，可用蒸燜。'),
op('boil','汆燙熟化','heat',{prep:'薄片',cooked:false},{cooked:true,wet:true,flavor:false},'薄片快速汆燙，熟後含水，原先醬味會被沖淡。'),
op('steam','蒸燜熟化','heat',{prep:'鬆塊',cooked:false},{cooked:true,wet:true},'小塊蒸熟且保留原醬味，熟後含水。'),
op('drain','瀝去水分','drain',{wet:true},{wet:false,flavor:false},'瀝水耗濾網，會帶走已入料的醬味。'),
op('sauce','拌入醬料','sauce',{cooked:true},{flavor:true},'熟料可拌醬；若仍含水，瀝水會再失醬味。'),
op('marinade','醃入醬汁','sauce',{prep:'鬆塊',cooked:false},{flavor:true},'生小塊可先吸醬汁；占用唯一一份醬料。'),
op('reduce','燜乾收汁','heat',{prep:'鬆塊',cooked:true,wet:true,flavor:true},{wet:false},'熟小塊含醬且仍濕時，可再耗一次熱源，收汁而不失醬味。')],{prep:['薄片','鬆塊'],cooked:true,wet:false,flavor:true},{cooked:true,wet:true})
};
export const listFixtures=()=>Object.keys(fixtures);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export function getFixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key,mode:Number(key.split('-')[1][0])};}if(!fixtures[key])throw Error('未知題材');return clone({...fixtures[key],key,mode:Number(key.split('-')[1][0])});}
const event=(s,accepted,text)=>({...s,last:{accepted,text}});
const finish=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
const matches=(state,needs)=>Object.entries(needs).every(([k,v])=>Array.isArray(v)?v.includes(state[k]):state[k]===v);
const item=(f,k)=>f.materials.find(x=>x.id===k);
const prop=(f,k)=>f.tokens.find(x=>x.id===k);
const node=(f,k)=>f.slots.find(x=>x.id===k);
const link=(f,a,b)=>f.edges.some(e=>e.includes(a)&&e.includes(b));
export function initialState(f){
 if(f.mode===1)return {status:'active',held:Object.fromEntries(f.slots.map(s=>[s.id,s.initial])),selected:null,moves:0,last:null,result:null};
 if(f.mode===2)return {status:'active',stock:Object.fromEntries(f.materials.map(m=>[m.id,m.stock])),added:Object.fromEntries(f.materials.map(m=>[m.id,0])),values:[0,0,0],count:0,history:[],last:null,result:null};
 return {status:'active',state:{...f.initial},resources:{...f.resources},history:[],midSeen:false,last:null,result:null};
}
export function slotStatus(f,s,id){const k=s.held[id],p=prop(f,k),n=node(f,id);return {property:k,ability:p?.ability??'失去性質，功能暫停',met:n.need?k===n.need:k===null};}
function borrowReduce(f,s,a){
 if(a.type!=='slot')return s;
 const n=node(f,a.id);if(!n)return event(s,false,'沒有這個位置。');
 if(!s.selected){if(!s.held[n.id])return event(s,false,'這個位置空著，沒有性質可借出。');return event({...s,selected:n.id},true,'選了 '+n.name+' 的 '+prop(f,s.held[n.id]).name+'，再點相容的空位置。');}
 const source=node(f,s.selected);
 if(n.id===source.id)return event({...s,selected:null},true,'已取消選取，性質未移動。');
 const k=s.held[source.id];
 if(!k)return event({...s,selected:null},false,'來源已無可移出的性質。');
 if(!link(f,source.id,n.id))return event(s,false,'這兩個位置沒有直通借相線，請使用有連線的位置。');
 if(s.held[n.id])return event(s,false,n.name+' 已有性質，不能直接覆蓋；先將其移到相容空槽。');
 if(!n.accept.includes(k))return event(s,false,n.name+' 不相容 '+prop(f,k).name+'，本次不移動。');
 const next=event({...s,held:{...s.held,[source.id]:null,[n.id]:k},selected:null,moves:s.moves+1},true,'將 '+prop(f,k).name+' 從 '+source.name+' 移到 '+n.name+'；原位置立即失去該性質。');
 if(f.slots.every(n=>slotStatus(f,next,n.id).met))return finish(next,true,'全部必要功能成立，暫存位置已空，性質總數守恆。');
 return next;
}
export function mixRequirements(f,s){return {count:s.count===f.target,ratio:s.values[0]>0&&s.values[1]>0&&s.values[0]*f.ratio[1]===s.values[1]*f.ratio[0],third:s.values[2]>=f.minThird,reserve:Object.entries(f.reserve).every(([k,v])=>s.stock[k]>=v)};}
function mixReduce(f,s,a){
 if(a.type!=='add')return s;
 const m=item(f,a.id);if(!m)return event(s,false,'沒有這種原料。');
 if(s.count>=f.target)return s;
 if(s.stock[m.id]<1)return event(s,false,m.name+' 已用完，沒有扣料。');
 const conflict=f.conflict.find(pair=>pair.includes(m.id)&&pair.some(k=>k!==m.id&&s.added[k]>0));
 if(conflict)return event(s,false,m.name+' 與已投入的 '+item(f,conflict.find(k=>k!==m.id)).name+' 不相容；本次沒有扣料。');
 const n=event({...s,stock:{...s.stock,[m.id]:s.stock[m.id]-1},added:{...s.added,[m.id]:s.added[m.id]+1},values:s.values.map((v,i)=>v+m.values[i]),count:s.count+1,history:[...s.history,m.id]},true,'投入 '+m.name+' 一份，性質與餘量已更新，不能取回。');
 if(n.count!==f.target)return n;
 const r=mixRequirements(f,n),miss=[!r.ratio?'兩種性質比例不符':null,!r.third?f.axes[2]+'不足':null,!r.reserve?'必要原料餘量不足':null].filter(Boolean);
 return finish(n,miss.length===0,miss.length?'四份已混合完成，但'+miss.join('、')+'。可免費重試。':'配方份數、比例、第三性質與必要餘料皆符合。');
}
const labels={machine:{hot:['冷態','熱軟'],hole:['未打孔','已有孔'],smooth:['孔緣粗糙','已磨平'],sealed:['無封膜','已封膜']},food:{prep:['未處理','已處理'],cooked:['生料','已熟'],wet:['乾爽','濕潤'],flavor:['無醬味','有醬味']}};
const stateName=(f,k,v)=>k==='prep'?(v??'未處理'):labels[f.kind][k][v?1:0];
const requirementText=(f,req)=>Object.entries(req).map(([k,v])=>Array.isArray(v)?v.map(x=>stateName(f,k,x)).join('或'):stateName(f,k,v)).join('、');
const resourceName={heat:'熱源／熱水',punch:'打孔工具',cool:'冷卻材料',polish:'磨片',seal:'封膜料',prep:'處理機會',drain:'濾網',sauce:'醬料'};
function processReduce(f,s,a){
 if(a.type==='submit'){
  const miss=Object.entries(f.goal).filter(([k,v])=>!matches(s.state,{[k]:v})).map(([k,v])=>requirementText(f,{[k]:v}));
  if(!s.midSeen)miss.push('必要中介狀態：'+requirementText(f,f.mid));
  return finish(s,miss.length===0,miss.length?'送驗未通過，還缺 '+miss.join('、')+'。保留加工狀態，可免費重試。':'符合指定最終功能與必要中介狀態，送驗通過。');
 }
 if(a.type!=='process')return s;
 const o=f.ops.find(x=>x.id===a.id);if(!o)return event(s,false,'沒有此加工站。');
 if(!s.resources[o.resource])return event(s,false,resourceName[o.resource]+' 已耗盡，本次不加工。');
 if(!matches(s.state,o.requires))return event(s,false,o.name+' 的前提尚未成立：需要 '+requirementText(f,o.requires)+'。沒有扣料。');
 const state={...s.state,...o.changes},resources={...s.resources,[o.resource]:s.resources[o.resource]-1};
 const changes=Object.keys(o.changes).filter(k=>state[k]!==s.state[k]).map(k=>stateName(f,k,s.state[k])+' → '+stateName(f,k,state[k]));
 return event({...s,state,resources,midSeen:s.midSeen||matches(state,f.mid),history:[...s.history,{id:o.id,state}]},true,o.name+'：'+(changes.join('；')||'維持現況')+'。已使用 '+resourceName[o.resource]+' 一份。');
}
export function reduce(f,s,a){if(s.status!=='active')return s;return f.mode===1?borrowReduce(f,s,a):f.mode===2?mixReduce(f,s,a):processReduce(f,s,a);}
const escape=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const btn=(act,label,id='',extra='')=>'<button type="button" data-action="'+act+'" '+(id?'data-id="'+id+'" ':'')+extra+'>'+label+'</button>';
const color={hard:'#9aafba',clear:'#84d8e3',soft:'#a4d49a',light:'#efddaa',dark:'#6a86b6',matte:'#bda175',gloss:'#c4a9e7',amber:'#dfa767'};
function gem(look,form='rock'){
 const c=color[look]??'#bebbb0';
 const path=form==='food'?'M9 15H51L45 38Q30 49 15 38Z':'M11 18L23 7 44 12 51 30 35 45 14 39 7 29Z';
 const pattern=look==='matte'?'<path d="M13 22L43 15M13 28L46 21M15 34L43 28" stroke="#583e35" stroke-width="2" stroke-dasharray="2 3"/>':look==='gloss'||look==='clear'?'<path d="M16 29L25 14 43 17" stroke="#fff9dc" stroke-width="4" opacity=".85" fill="none"/>':'<path d="M12 26L28 13 44 19M28 13L34 38" stroke="#fff9dc" fill="none" stroke-width="2" opacity=".48"/>';
 return '<svg viewBox="0 0 60 52" aria-hidden="true"><ellipse cx="30" cy="45" rx="23" ry="4" fill="#14252e" opacity=".5"/><path d="'+path+'" fill="'+c+'" stroke="#e5d6ae" stroke-width="2" fill-opacity="'+(look==='clear'?'.54':'1')+'"/>'+pattern+'</svg>';
}
function borrowHtml(f,s){
 return '<div class="b6a-nodes">'+f.slots.map(n=>{
  const st=slotStatus(f,s,n.id),p=prop(f,st.property),target=prop(f,n.need);
  return btn('slot','<b>'+n.id+'・'+n.name+'</b>'+ (p?gem(p.look):'<span class="empty-ring">空</span>')+'<span>'+ (p?p.name+'｜'+p.ability:'空槽・功能暫停')+'</span><span class="goal '+(st.met?'met':'')+'">需要：'+(target?target.name+'（'+target.ability+'）':'保持空')+'</span><small>相容 '+n.accept.map(k=>prop(f,k).name).join('／')+'</small>',n.id,'class="node '+(s.selected===n.id?'selected':'')+'" aria-pressed="'+(s.selected===n.id)+'"');
 }).join('')+'</div><p class="b6a-detail">借相直通線：'+f.edges.map(e=>e.join(' ↔ ')).join('　｜　')+'<br>正在選：'+(s.selected?node(f,s.selected).name:'尚未選')+'｜已轉移 '+s.moves+' 次。空框不是備用複製品。</p>';
}
function mixHtml(f,s){
 const r=mixRequirements(f,s);
 return '<div class="b6a-vessel"><svg viewBox="0 0 100 110" aria-hidden="true"><path d="M27 7H73L68 29 88 85Q90 100 75 103H25Q10 100 12 85L32 29Z" fill="#3d6265" stroke="#d3dbd1" stroke-width="3"/>'+s.history.map((id,i)=>'<rect x="21" y="'+(83-i*12)+'" width="58" height="11" rx="5" fill="'+color[item(f,id).look]+'"/>').join('')+'<path d="M19 85L39 27" stroke="#c6e4d7" opacity=".45" stroke-width="3"/></svg><div><h3>已混合 '+s.count+'/'+f.target+' 份</h3><div class="b6a-values">'+s.values.map((v,i)=>'<b>'+f.axes[i]+' '+v+'</b>').join('')+'</div><p class="goal '+(r.ratio?'met':'')+'">比例 '+f.axes[0]+':'+f.axes[1]+' = '+f.ratio.join(':')+'；現有 '+s.values[0]+':'+s.values[1]+'</p><p class="goal '+(r.third?'met':'')+'">'+f.axes[2]+' 至少 '+f.minThird+'；現有 '+s.values[2]+'</p><p class="goal '+(r.reserve?'met':'')+'">必要餘料：'+Object.entries(f.reserve).map(([k,v])=>item(f,k).name+' '+s.stock[k]+'/'+v).join('、')+'</p></div></div><p class="b6a-detail">互斥：'+f.conflict.map(pair=>pair.map(k=>item(f,k).name).join(' 與 ')).join('、')+'不能同時投入。每份性質可相加；無法取回。</p><div class="b6a-materials">'+f.materials.map(m=>'<article><h3>'+m.name+'</h3>'+gem(m.look,f.key.endsWith(':36')?'food':'rock')+'<div class="b6a-values">'+m.values.map((v,i)=>'<span>'+f.axes[i]+' +'+v+'</span>').join('')+'</div><p>剩 '+s.stock[m.id]+'｜已投 '+s.added[m.id]+'</p>'+btn('add','投入一份',m.id)+'</article>').join('')+'</div>';
}
function processSvg(f,s,suffix='current'){
 const st=s.state;
 if(f.kind==='machine')return '<svg viewBox="0 0 170 120" aria-hidden="true"><defs><linearGradient id="b6a-metal-'+suffix+'"><stop stop-color="'+(st.hot?'#d88142':'#8ea9ab')+'"/><stop offset=".5" stop-color="'+(st.hot?'#ffbd76':'#d7e6de')+'"/><stop offset="1" stop-color="#526f79"/></linearGradient></defs><ellipse cx="85" cy="105" rx="70" ry="10" fill="#182731"/><path d="M21 25L133 17 150 39 142 88 33 95 18 74Z" fill="url(#b6a-metal-'+suffix+')" stroke="#bdbfa8" stroke-width="3"/>'+(st.hole?'<ellipse cx="84" cy="55" rx="20" ry="17" fill="#182e38" stroke="'+(st.smooth?'#e7e6cc':'#99714a')+'" stroke-width="'+(st.smooth?3:7)+'" '+(st.smooth?'':'stroke-dasharray="5 3"')+'/>':'')+(st.sealed?'<path d="M23 28L134 20 145 40 138 84 35 90" fill="none" stroke="#d6f9e2" stroke-width="5" opacity=".75"/>':'')+'</svg>';
 return '<svg viewBox="0 0 170 120" aria-hidden="true"><ellipse cx="85" cy="101" rx="69" ry="9" fill="#182731"/><ellipse cx="85" cy="64" rx="68" ry="38" fill="#eee0b8" stroke="#a18b62" stroke-width="4"/><ellipse cx="85" cy="64" rx="58" ry="30" fill="'+(st.wet?'#7cbdb5':'#d6c18f')+'"/>'+Array.from({length:5},(_,i)=>'<path d="M'+(36+i*20)+' '+(55+(i%2)*10)+'q15 -19 25 2l-12 19z" fill="'+(st.flavor?'#b57543':st.cooked?'#b7d498':'#8ca45f')+'" stroke="#658052" stroke-width="2"/>').join('')+(st.wet?'<path d="M28 72Q85 86 141 66" stroke="#efffff" stroke-width="4" fill="none" opacity=".7"/>':'')+'</svg>';
}
function processHtml(f,s){
 const last=s.history.at(-1),before=s.history.at(-2)?.state??f.initial;
 const comparison=last?'<div data-process-last class="b6a-work" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><h3>加工前</h3>'+processSvg(f,{state:before},'before')+'<p>'+requirementText(f,before)+'</p></div><div><h3>加工後・'+f.ops.find(o=>o.id===last.id).name+'</h3>'+processSvg(f,s,'after')+'<p>'+requirementText(f,s.state)+'</p><p>變化：'+(Object.keys(s.state).filter(k=>before[k]!==s.state[k]).map(k=>stateName(f,k,before[k])+' → '+stateName(f,k,s.state[k])).join('；')||'維持現況')+'</p></div></div>':'';
 return '<div class="b6a-work"><div>'+processSvg(f,s)+'</div><div><h3>目前物件狀態</h3><div class="b6a-states">'+Object.entries(s.state).map(([k,v])=>'<span class="goal '+(matches(s.state,{[k]:f.goal[k]})?'met':'')+'">'+stateName(f,k,v)+'</span>').join('')+'</div><p>目標：'+requirementText(f,f.goal)+'</p><p class="goal '+(s.midSeen?'met':'')+'">曾經達到：'+requirementText(f,f.mid)+' '+(s.midSeen?'✓':'尚未')+'</p><p>剩餘材料：'+Object.entries(s.resources).map(([k,v])=>resourceName[k]+' '+v).join('、')+'</p></div></div><div class="b6a-materials">'+f.ops.map(o=>'<article><h3>'+o.name+'</h3><p>'+o.explain+'</p><small>剩餘 '+resourceName[o.resource]+'：'+s.resources[o.resource]+'</small>'+btn('process','加工',o.id)+'</article>').join('')+'</div>'+btn('submit','送驗','','class="primary submit"')+(comparison?'<details><summary>上次加工前後詳細對照</summary>'+comparison+'</details>':'')+'<details><summary>加工紀錄（'+s.history.length+'）</summary><ol>'+s.history.map(h=>'<li>'+f.ops.find(o=>o.id===h.id).name+'：'+requirementText(f,h.state)+'</li>').join('')+'</ol></details>';
}
const css=`.b6a{color:#fff0d1;background:radial-gradient(ellipse at top,#4a5b51,#263b40 70%);border:1px solid #ab9467;border-radius:12px;padding:9px;font:14px system-ui;box-sizing:border-box}.b6a *{box-sizing:border-box}.b6a [hidden]{display:none!important}.b6a header{display:flex;gap:8px;justify-content:space-between;align-items:center;border-bottom:1px solid #a38b5a;color:#f2d59a;padding:4px 0 8px}.b6a header strong{font-size:18px}.b6a h3{margin:4px 0;color:#f6d99e}.b6a p{margin:5px 0;line-height:1.42}.b6a button{min-height:40px;padding:7px;background:linear-gradient(#4d6258,#233e44);color:#fff2d4;border:1px solid #a89060;border-radius:7px;cursor:pointer;font:700 14px system-ui;touch-action:manipulation}.b6a button:disabled{opacity:.65}.b6a button:focus-visible{outline:2px solid #ffe6ae}.b6a .primary,.b6a button[data-action=add],.b6a button[data-action=process]{background:linear-gradient(#bd955c,#79582f);border-color:#edcb90}.b6a-status{min-height:45px;background:#172d35;border-left:4px solid #86bc97;border-radius:6px;padding:7px;margin:8px 0!important}.b6a-status.bad{color:#ffd3bc;border-color:#ec9585}.b6a-status.good{color:#f2ffcc;border-color:#c5e589}.b6a-nodes,.b6a-materials{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px}.b6a-nodes .node{display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:space-between;text-align:center;background:linear-gradient(#41564d,#233e42)}.b6a .node.selected{outline:3px solid #e6cb82;background:#596947}.b6a .node svg{width:68px;height:58px}.b6a .empty-ring{display:grid;place-items:center;width:49px;height:48px;border:2px dashed #b8c2a0;border-radius:50%;margin:5px;color:#eee0cd}.b6a .goal{display:inline-block;background:#59433a;border:1px solid #ac8769;color:#ffe3c2;border-radius:5px;padding:3px 5px;margin:2px 0;line-height:1.4;font-size:13px}.b6a .goal.met{background:#2e5044;border-color:#8eb78a;color:#edffd0}.b6a-detail{background:#213b40;border:1px solid #9d8a5a88;padding:7px;border-radius:6px}.b6a-materials article{display:flex;flex-direction:column;background:linear-gradient(#415047,#243c41);border:1px solid #bca47388;border-top:4px double #c4a66c;border-radius:8px;padding:7px;min-width:0}.b6a-materials article svg{height:56px;width:auto;margin:auto}.b6a-materials article button{width:100%;margin-top:auto}.b6a-materials article small{display:block;margin:4px 0;color:#dbd4b7}.b6a-values,.b6a-states{display:flex;gap:4px;flex-wrap:wrap}.b6a-values>*{display:inline-block;border-radius:4px;background:#1f3b40;padding:3px 5px;color:#f4d79f}.b6a-vessel,.b6a-work{display:grid;grid-template-columns:minmax(70px,130px) 1fr;align-items:center;gap:8px;background:#233a3e;border:1px solid #a9946188;padding:7px;border-radius:8px;margin:7px 0}.b6a-work{grid-template-columns:minmax(90px,175px) 1fr}.b6a-vessel svg,.b6a-work svg{width:100%;max-height:125px}.b6a .submit{width:100%;margin:8px 0}.b6a-controls{display:flex;gap:5px;margin-top:8px}.b6a-controls button{flex:1}.b6a details{padding:6px}.b6a .node small{font-size:11px;color:#e3dcbf}@media(max-width:590px){.b6a{padding:6px}.b6a-nodes,.b6a-materials{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.b6a-materials article{padding:5px}.b6a-nodes .node svg{width:55px;height:47px}.b6a-vessel{grid-template-columns:72px 1fr}.b6a-work{grid-template-columns:90px 1fr}.b6a-vessel svg,.b6a-work svg{max-height:96px}} .b6a-live{display:none}
@media(max-width:590px) and (orientation:portrait){
.b6a[data-mode="2"]>.b6a-status,.b6a[data-mode="3"]>.b6a-status{position:absolute;width:1px;height:1px;min-height:0;margin:0!important;padding:0;overflow:hidden;clip-path:inset(50%)}
.b6a-body>.b6a-vessel,.b6a-body>.b6a-work{position:sticky;top:0;z-index:2;background:#233a3e;box-shadow:0 5px 9px #13252b77;grid-template-columns:64px minmax(0,1fr)}
.b6a-live{display:block;grid-column:1/-1;border-top:1px solid #9d8a5a88;padding:5px 0 0;margin:0!important}
.b6a-materials article svg{height:36px}.b6a-materials article h3{font-size:15px}.b6a-materials article p{margin:3px 0}
}
@media(orientation:landscape) and (max-height:550px) and (min-width:650px){
.b6a[data-mode="2"]>.b6a-status,.b6a[data-mode="3"]>.b6a-status{position:absolute;width:1px;height:1px;min-height:0;margin:0!important;padding:0;overflow:hidden;clip-path:inset(50%)}
.b6a[data-mode="2"] .b6a-body,.b6a[data-mode="3"] .b6a-body{display:grid;grid-template-columns:minmax(245px,.85fr) minmax(0,1.15fr);gap:7px;align-items:start}
.b6a-body>.b6a-vessel,.b6a-body>.b6a-work{grid-column:1;grid-row:1 / span 4;position:sticky;top:0;align-self:start;grid-template-columns:68px minmax(0,1fr);background:#233a3e}
.b6a-body>.b6a-materials,.b6a-body>.submit,.b6a-body>details{grid-column:2;margin-top:0}
.b6a-live{display:block;grid-column:1/-1;margin:0!important}
.b6a-materials article svg{height:36px}
}`;
function mountGame({container,config,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=getFixture(versionId+':'+academyId,config),el=document.createElement('section');el.className='b6a';el.dataset.mode=f.mode;el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span data-stat="progress"></span></header><p class="b6a-status" role="status" aria-live="polite"></p><div class="b6a-body"></div><div class="b6a-controls">'+btn('reset','免費重試')+btn('pause','暫停')+btn('resume','繼續','','hidden')+'</div>';container.append(el);
 const body=el.querySelector('.b6a-body'),status=el.querySelector('.b6a-status');let announced=false;
 function render(s){if(s.status==='idle')return;const done=s.status==='complete',blocked=done||s.paused;
  const focus=document.activeElement,prior=focus?.closest('.b6a')===el?{action:focus.dataset.action,id:focus.dataset.id}:null;
  body.innerHTML=f.mode===1?borrowHtml(f,s):f.mode===2?mixHtml(f,s):processHtml(f,s);body.querySelectorAll('button').forEach(b=>b.disabled=blocked);
  if(prior?.action&&!blocked)body.querySelector('[data-action="'+prior.action+'"]'+(prior.id?'[data-id="'+prior.id+'"]':''))?.focus({preventScroll:true});
  el.querySelector('[data-action=pause]').hidden=blocked;el.querySelector('[data-action=resume]').hidden=!s.paused;
  status.className='b6a-status '+(done?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');status.textContent=s.paused?'已暫停。':done?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??(f.mode===1?'先點有性質的來源，再點直通相容空槽。':f.mode===2?'比較原料性質、相容關係與保留量，再投入。':'先閱讀各加工站的前提與效果，再依狀態加工。');
  const mobileLive=body.querySelector(':scope > .b6a-vessel,:scope > .b6a-work');if(mobileLive){const live=document.createElement('p');live.className='b6a-live';live.textContent=status.textContent;mobileLive.append(live);}
  el.querySelector('[data-stat=progress]').textContent=f.mode===1?'符合 '+f.slots.filter(n=>slotStatus(f,s,n.id).met).length+'/'+f.slots.length:f.mode===2?'已混合 '+s.count+'/'+f.target:'已加工 '+s.history.length+' 次';
  if(done&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId:'C28',versionId,academyId});}
 }
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{gameplayId:'C28',versionId,academyId},onChange:render});
 function reset(){announced=false;onReset();session.reset();}
 session.listen(el,'click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset')return reset();if(type==='pause')return session.pause();if(type==='resume')return session.resume();const accepted=session.dispatch({type,id:b.dataset.id}),s=session.getState();if(accepted&&s.status!=='complete'&&s.last)playSound(s.last.accepted?'interaction':'error');});
 session.start();session.bindFocus(document,window);
 return {getState:()=>session.getState(),reset,dispose(){session.leave();el.remove();}};
}
function guide(f){
 if(f.mode===1)return {goal:'利用有限的單一暫存槽，把每個工作臺補上它真正需要的性質，最後暫存槽空著。',controls:'先點有性質的來源，再點有直通借相線且相容的空位置。點同一來源可取消。每次移動時來源立刻失去該性質。',success:'各工作臺所需功能全部成立，且暫存槽空著；任何合法借還順序皆可。',failure:'沒有直通線、目的已占用或不相容時拒絕，盤面不變；可免費重試。',rules:['每位置最多持有一個性質，沒有複製或消滅；暫存只有一槽。','只可沿公開借相連線移至相容空槽。原位置失去性質與功能，直到接到另一相。','可以將性質借回，不限步數與時間。'],demo:['例（非本關）：甲持柔相、乙持透相，先甲→空槽，甲失去柔性；乙→甲，乙失去透明；空槽→乙即可換相（前提是各線與相容性允許）。'],hint:'若目的已被占用，先思考怎麼讓一個相容位置變空。暫存槽只有一個，安排借還次序比直接交換更重要。'};
 if(f.mode===2)return {goal:'混合 '+f.target+' 份原料，使 '+f.axes[0]+':'+f.axes[1]+'='+f.ratio.join(':')+'，'+f.axes[2]+'至少 '+f.minThird+'，並保留指定原料。',controls:'讀原料牌的三種性質加成及剩餘份量，點「投入一份」；已投入不能取回，配方滿份自動驗收。',success:'份數、兩性質比例、第三性質、必要餘量都成立且原料相容。',failure:'庫存不足或互斥原料會拒絕且不扣料；混滿未達任一條件即未通過，免費重試。',rules:['每份原料列明三性質增加量，投入後逐項加總，不會任意變成其他性質。','公開互斥原料不可同碗混合；每份扣一庫存、不得取回。','比例須兩數皆為正，按實際加成驗收；餘量亦必須符合。'],demo:['例（非本關）：一份甲提供2鮮、1香，再加一份乙提供0鮮、1香，合計2:2即1:1；若目標還要求保留甲一份，就不能只看合計比例。'],hint:'先看每份原料增加哪些性質，算合計比例；留意第三性質、互斥及保留份量，別只湊份數。'};
 return {goal:'用有限加工材料達成指定物件功能，且曾經歷必要中介狀態，再送驗。',controls:'讀每個加工站的前提、效果和剩料，點「加工」改變同一物件的實際狀態；完成後按送驗。',success:'所有最終狀態及指定中介狀態都成立才通過。',failure:'缺料／條件不符拒絕且不扣料；若加工後不符要求，可重新規劃或免費重試，送驗會說明未達項目。',rules:['各站操作只消耗列出的有限材料；未符合公開前提不扣料。','合法加工確實改變物件狀態，後續操作可能去除先前成果；不能只看加工次數。','必要中介狀態要曾經由合法加工成立；沒有時間限制。'],demo:['例（非本關）：若「清洗」會去掉表層顏色，把顏料塗在物件上再清洗，顏色就不再存在；先清洗後上色結果不同。'],hint:'把最終要求與操作前提對照，特別留意後一道工序會不會破壞前一道成果；有限材料用完就不能重做。'};
}
export const games=[{id:'C28',name:'性質調配',versions:[['C28-1','借相調度',['21','33']],['C28-2','有限配方',['21','36']],['C28-3','順序製程',['20','36']]].map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:mountGame}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getFixture(key,config);return guide(f);};}
