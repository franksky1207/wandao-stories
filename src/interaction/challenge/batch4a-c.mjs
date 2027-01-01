import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
import {publicSequence} from '../shared/quality-view.mjs';
/** C22 分流守線：不可拆件、跨輪前綴、有限有向配流及自主公開需求。
 * 每版有自己的權威狀態與公開成功條件，離線見證不進入玩家端。
 */
import {createSession} from '../shared/session.mjs';
const clone=structuredClone;
const piece=(id,size,accept=[0,1])=>({id,size,accept});
const visitor=(id,needs,route,required=true)=>({id,needs,route,required});
const fixtures={
 'C22-1:37':{mode:'rounds',label:'雙入口的整聯茶杯',skin:'sport',object:'托盤',lanes:['乾入口','濕入口'],intro:'競技茶杯運送：整聯托盤不可拆，乾濕入口分別有指定相容件。每輪依公開需求分配，不改正式競賽。',rounds:[
  {cap:[3,1],items:[piece('梁',2),piece('乾小',1,[0]),piece('濕小',1,[1])]},
  {cap:[1,3],items:[piece('梁',2),piece('乾小',1,[0]),piece('濕小',1,[1])]},
  {cap:[6,6],items:[piece('乾梁',2,[0]),piece('濕梁',2,[1]),piece('四聯',4),piece('三聯',3),piece('單甲',1)]}]},
 'C22-1:06':{mode:'rounds',label:'白砂谷・港口乾濕貨箱',skin:'sea',object:'貨箱',lanes:['乾台','濕台'],intro:'港口試裝小貨箱依乾濕相容標記安排；整箱不可拆，未影響材料或真海。',rounds:[
  {cap:[2,4],items:[piece('箱甲',3),piece('箱乙',2,[0]),piece('箱丙',1,[1])]},
  {cap:[7,6],items:[piece('箱戊',2,[1]),piece('箱己',2,[0]),piece('箱丁',4),piece('箱庚',1),piece('箱辛',2),piece('箱壬',2)]}]},
 'C22-2:09':{mode:'prefix',prefix:'consume',label:'戲服櫃的兩層不能差太多',skin:'cloth',object:'衣件',lanes:['左櫃','右櫃'],capacity:[6,6],batches:[2,2,3,3,2],consume:[1,1],maxDiff:2,finalMin:[1,1],intro:'展示間每批戲服不能拆，放入後兩櫃各取出至多1件等候展示，每輪都要守住差距。'},
 'C22-2:07':{mode:'prefix',prefix:'clear',label:'乾布借出去・雙收滴盤',skin:'weather',object:'水滴',lanes:['左盤','右盤'],capacity:[2,2],rounds:[{items:[piece('普通甲',1),piece('普通乙',1)],target:[1,1]},{items:[piece('粗滴',2),piece('普通丙',1)],target:[2,2]}],intro:'乾布試架收滴盤不會在回合間自動倒空；第二輪開始前只可倒空其中一盤一次，倒出的水進回收杯。'},
 'C22-3:05':{mode:'flow',label:'紅砂淺槽・三路分流',skin:'sand',object:'砂粒',intro:'上游紅砂只有12粒。兩層可轉分流板及共享槽讓砂粒逐拍前進，滿盤時砂留在原槽，不操控真地脈。',source:Array.from({length:12},(_,i)=>({id:'砂'+(i+1),type:'紅'})),bufferCap:[2,2],sinks:[{name:'左砂盤',capacity:3,accept:['紅']},{name:'中砂盤',capacity:4,accept:['紅']},{name:'右砂盤',capacity:4,accept:['紅']}],remain:1},
 'C22-3:40':{mode:'flow',label:'胚料別被風吹給隔壁',skin:'shell',object:'胚粒',intro:'六粒預備原料沿普通小型料路通往三組相容稜口；不複製正式胚料、不新增真創世能力。',source:['芽','殼','芽','釉','殼','釉'].map((type,i)=>({id:'粒'+(i+1),type})),bufferCap:[1,1],sinks:[{name:'芽口',capacity:2,accept:['芽']},{name:'殼口',capacity:2,accept:['殼']},{name:'釉口',capacity:2,accept:['釉']}],remain:0},
 'C22-4:16':{mode:'demand',label:'水鳥到底要哪張椅子',skin:'bird',object:'座位',intro:'魚骨桶與遮陰只能各放一處。水鳥依公開路線走往第一個相容且有空位的座，沒有合適座就自由離開，不操控命運。',services:[{id:'fish',name:'魚骨桶',icon:'魚'},{id:'shade',name:'遮陰',icon:'傘'}],slots:[{name:'河岸近座',capacity:2},{name:'中島長座',capacity:2},{name:'橋邊小座',capacity:1}],priority:'route',visitors:[visitor('甲',['fish','shade'],[0,1,2],false),visitor('乙',['fish'],[1,0,2]),visitor('丙',['fish'],[2,1,0]),visitor('丁',['shade'],[0,2,1])]},
 'C22-4:40':{mode:'demand',label:'泰西的杯子誰先看上',skin:'shell',object:'展台',intro:'三種已硬化杯樣只能擺上兩個展示槽。顧客依公開偏好順序選能用的可見杯樣，滿位或無相容品可自由離去；不要求成交或喜愛。',services:[{id:'ear',name:'大耳杯',icon:'◉'},{id:'flat',name:'扁鼻杯',icon:'▰'},{id:'slim',name:'細高杯',icon:'▯'}],slots:[{name:'雙席大台',capacity:2},{name:'單席小台',capacity:1}],priority:'needs',visitors:[visitor('甲',['ear','slim'],[0,1]),visitor('乙',['flat'],[0,1]),visitor('丙',['slim'],[1,0]),visitor('丁',['ear'],[0,1],false)]}
};
export const listFixtures=()=>Object.keys(fixtures);
export function getFixture(key){if(!fixtures[key])throw Error('未實作題材 '+key);return clone(fixtures[key]);}
const fail=(s,feedback)=>({...s,status:'complete',result:{success:false},feedback,error:true});
const win=(s,feedback='成功！所有必要公開條件都達成。')=>({...s,status:'complete',result:{success:true},feedback,error:false});
const reject=(s,feedback)=>({...s,rejected:s.rejected+1,feedback,error:true});
const update=(s,feedback,extra)=>({...s,...extra,moves:s.moves+1,feedback,error:false});
const sum=x=>x.reduce((a,b)=>a+b,0);
const routeName={X:'左出口',B:'下層緩衝槽',Y:'中出口',Z:'右出口',alt:'交錯兩路',stop:'停止'};
const names=f=>f.lanes??[];
function roundStart(f){return {round:0,counts:[0,0],used:[],history:[],roundReady:false};}
/** Independent whole-item assignment; no piece splitting, no overflow, every round exact. */
export function wholeItem(f,s,a){
 const r=f.rounds[s.round];if(!r||!['select','allocate','next'].includes(a.type))return s;
 if(a.type==='next'){
  if(!s.roundReady)return reject(s,'本輪尚未達到所有需求，不能進下一輪。');
  if(s.round===f.rounds.length-1)return win(s);
  return update(s,'進入第 '+(s.round+2)+' 輪；新托盤／貨箱已到，兩入口恢復空位。',{round:s.round+1,counts:[0,0],used:[],roundReady:false,selected:null});
 }
 if(s.roundReady)return reject(s,'這輪已完成，請進下一輪。');
 const id=a.type==='select'?a.id:s.selected??a.id,it=r.items.find(x=>x.id===id);
 if(!it)return reject(s,'先選擇一件尚未送出的'+f.object+'。');
 if(s.used.some(x=>x.id===id))return reject(s,id+' 已送出，不能重複分配。');
 if(a.type==='select')return update(s,'已選 '+id+'（'+it.size+' 份），可送 '+it.accept.map(i=>f.lanes[i]).join('、')+'。',{selected:id});
 if(![0,1].includes(a.side))return s;
 if(!it.accept.includes(a.side))return reject(s,id+' 不能送到'+f.lanes[a.side]+'，公開相容條件不符。');
 if(s.counts[a.side]+it.size>r.cap[a.side])return reject(s,id+' 有 '+it.size+' 份，'+f.lanes[a.side]+'只剩 '+(r.cap[a.side]-s.counts[a.side])+' 份；整件不可拆，未投入。');
 const counts=s.counts.slice();counts[a.side]+=it.size;const used=[...s.used,{id,side:a.side,size:it.size}];
 let out=update(s,'已將 '+id+' 的 '+it.size+' 份送到'+f.lanes[a.side]+'。',{counts,used,selected:null});
 const remaining=r.items.filter(x=>!used.some(y=>y.id===x.id));
 if(!remaining.length){const exact=counts.every((v,i)=>v===r.cap[i]);if(!exact)return fail(out,'本輪全部送完，但'+f.lanes[0]+' '+counts[0]+'/'+r.cap[0]+'、'+f.lanes[1]+' '+counts[1]+'/'+r.cap[1]+'，需求未恰滿。');
  out={...out,history:[...s.history,{round:s.round,counts,used}],roundReady:true,feedback:'第 '+(s.round+1)+' 輪兩入口剛好各滿！'};return s.round===f.rounds.length-1?win(out,'成功！所有輪次都依相容與容量條件恰滿。'):out;}
 const stranded=remaining.find(x=>x.accept.every(i=>counts[i]+x.size>r.cap[i]));
 return stranded?fail(out,'未通過：尚未送出的 '+stranded.id+' 有 '+stranded.size+' 份，可用入口剩餘容量都不足；請免費重試，重新安排大件和小件的位置。'):out;
}
function prefixStart(){return {round:0,stock:[0,0],used:[],history:[],input:0,consumed:0,roundReady:false,selected:null,cleared:false};}
/** Prefix checks happen at each actual round boundary, not retrospectively at final total. */
export function consumePrefix(f,s,a){
 if(a.type!=='batch'||![0,1].includes(a.side))return s;const n=f.batches[s.round],stock=s.stock.slice();
 if(stock[a.side]+n>f.capacity[a.side])return fail(s,'第 '+(s.round+1)+' 輪'+f.lanes[a.side]+'原有 '+stock[a.side]+' 件，加 '+n+' 件會超過容量 '+f.capacity[a.side]+'；未投入。');
 stock[a.side]+=n;const prior=stock.slice(),consumed=stock.map((v,i)=>Math.min(v,f.consume[i]));for(let i=0;i<2;i++)stock[i]-=consumed[i];
 const history=[...s.history,{round:s.round,side:a.side,delivered:n,beforeConsume:prior,consumed,stock:stock.slice()}];
 const out=update(s,'第 '+(s.round+1)+' 輪：投入 '+n+' 件，左右各實際取 '+consumed.join('／')+' 件，庫存 '+stock.join('／')+'。',{round:s.round+1,stock,history,input:s.input+n,consumed:s.consumed+sum(consumed)});
 if(Math.abs(stock[0]-stock[1])>f.maxDiff)return fail(out,'第 '+(s.round+1)+' 輪消耗後'+f.lanes[0]+' '+stock[0]+'、'+f.lanes[1]+' '+stock[1]+'，相差 '+Math.abs(stock[0]-stock[1])+'，超過每輪上限 '+f.maxDiff+'；往後補平也不能挽回本輪。');
 if(out.round===f.batches.length)return stock.every((v,i)=>v>=f.finalMin[i])?win(out,'成功！每輪差距都在公開上限內，最終兩櫃都至少1件。'):fail(out,'最後一輪完成，但至少一櫃不足 '+f.finalMin[0]+' 件。');
 return out;
}
export function clearPrefix(f,s,a){
 const r=f.rounds[s.round];
 if(a.type==='next'&&s.roundReady)return update(s,'第二輪開始：庫存保留，現在可選一盤倒入回收杯一次，再放粗滴。',{round:1,used:[],roundReady:false,selected:null});
 if(s.roundReady)return reject(s,'第一輪已對準，請進第二輪。');
 if(a.type==='clear'){
  if(s.round!==1||s.cleared||s.used.length)return reject(s,'只有第二輪尚未投入任何水滴前，能選一盤倒空一次。');
  if(![0,1].includes(a.side))return s;
  const stock=s.stock.slice(),n=stock[a.side];stock[a.side]=0;return update(s,'已將'+f.lanes[a.side]+'的 '+n+' 份倒入回收杯，這次倒空機會已用。',{stock,consumed:s.consumed+n,cleared:true});
 }
 if(!['select','allocate'].includes(a.type))return s;
 const id=a.type==='select'?a.id:s.selected??a.id,it=r.items.find(x=>x.id===id);
 if(!it)return reject(s,'先選一件尚未入盤的水滴。');
 if(s.used.some(x=>x.id===id))return reject(s,id+' 已入盤。');
 if(a.type==='select')return update(s,'選擇 '+id+'，整件 '+it.size+' 份。',{selected:id});
 if(![0,1].includes(a.side))return s;
 if(s.stock[a.side]+it.size>f.capacity[a.side])return reject(s,f.lanes[a.side]+'只剩 '+(f.capacity[a.side]-s.stock[a.side])+' 份空位，這件有 '+it.size+' 份；未投入。');
 const stock=s.stock.slice();stock[a.side]+=it.size;const used=[...s.used,{id,side:a.side,size:it.size}],out=update(s,'已將 '+id+' 送入'+f.lanes[a.side]+'。',{stock,used,selected:null,input:s.input+it.size});
 if(used.length===r.items.length){
  const history=[...s.history,{round:s.round,stock,used,cleared:s.cleared}];if(!stock.every((n,i)=>n===r.target[i]))return fail({...out,history},'本輪公開前綴不符：左右需要 '+r.target.join('／')+' 份，目前 '+stock.join('／')+'，不能靠後續回合補過。');
  if(s.round===1)return win({...out,history},'成功！首輪前綴1／1成立、第二輪兩盤各2份，所有倒出量都在回收杯。');
  return {...out,history,roundReady:true,feedback:'首輪兩盤各1份，已達公開前綴。'};
 }
 const remaining=r.items.filter(x=>!used.some(y=>y.id===x.id));const noRoom=remaining.find(x=>[0,1].every(i=>stock[i]+x.size>f.capacity[i]));
 if(noRoom&&!(s.round===1&&!s.cleared&&used.length===0))return fail(out,'第 '+(s.round+1)+' 輪還有 '+noRoom.id+'（'+noRoom.size+'份），兩盤都容不下；倒空只可在第二輪第一件前，這次未能守住需求。');
 return out;
}
/** Finite material network: one unit at most per node per pulse; downstream first.
 * Transit retains identity, stops at closed/blocked routes and never spawns units.
 */
const flowStart=f=>({source:clone(f.source),a:[],b:[],sinks:[[],[],[]],gateA:'X',gateB:'Y',turnA:0,turnB:0,feed:true,ticks:0,lastMoves:[],blocks:[]});
export const flowMass=s=>[...s.source,...s.a,...s.b,...s.sinks.flat()].map(x=>x.id).sort();
const choose=(g,turn,options)=>g==='alt'?options[turn%2]:g;
export function flowPulse(f,s){
 const out={...s,source:s.source.slice(),a:s.a.slice(),b:s.b.slice(),sinks:s.sinks.map(a=>a.slice()),ticks:s.ticks+1,lastMoves:[],blocks:[]};
 function move(from,target,turn){
  const queue=out[from],it=queue[0];if(!it)return;
  if(target==='stop'){out.blocks.push((from==='a'?'上閘':'下閘')+'關閉，'+it.id+' 留在原槽。');return;}
  let to,index;
  if(target==='B'){to=out.b;if(to.length>=f.bufferCap[1]){out.blocks.push('下層緩衝槽已滿，'+it.id+' 留在上槽。');return;}}
  else{index={X:0,Y:1,Z:2}[target];if(index===undefined)return;to=out.sinks[index];const spec=f.sinks[index];
   if(!spec.accept.includes(it.type)){out.blocks.push(spec.name+'不收「'+it.type+'」，'+it.id+' 留在原槽。');return;}
   if(to.length>=spec.capacity){out.blocks.push(spec.name+'已滿，'+it.id+' 留在原槽。');return;}
  }
  queue.shift();to.push(it);out[turn]++;out.lastMoves.push({id:it.id,type:it.type,from:from.toUpperCase(),to:target});
 }
 move('b',choose(s.gateB,s.turnB,['Y','Z']),'turnB');
 move('a',choose(s.gateA,s.turnA,['X','B']),'turnA');
 if(out.feed&&out.source.length){if(out.a.length<f.bufferCap[0]){const it=out.source.shift();out.a.push(it);out.lastMoves.push({id:it.id,type:it.type,from:'S',to:'A'});}else out.blocks.push('上層緩衝槽已滿，源頭粒料未送出。');}
 out.moves=s.moves+1;out.error=out.blocks.length>0;out.feedback=out.lastMoves.length?'第 '+out.ticks+' 拍：'+out.lastMoves.map(x=>x.id+' '+nodeLabel(f,x.from)+'→'+nodeLabel(f,x.to)).join('；')+'。':'第 '+out.ticks+' 拍沒有粒料前進。';if(out.blocks.length)out.feedback+=' '+out.blocks.join(' ');
 if(flowGoal(f,out))return win(out,'成功！三個出口都剛好裝滿，源頭剩量 '+out.source.length+'，上、下層槽都空，每粒原料都能在源頭、槽或出口找到，沒有變多或變少。');
 return out;
}
export function flowGoal(f,s){return s.source.length===f.remain&&!s.a.length&&!s.b.length&&s.sinks.every((q,i)=>q.length===f.sinks[i].capacity&&q.every(x=>f.sinks[i].accept.includes(x.type)))&&JSON.stringify(flowMass(s))===JSON.stringify(f.source.map(x=>x.id).sort());}
function nodeLabel(f,node){return {S:'源頭',A:'上層槽',B:'下層槽',X:f.sinks[0].name,Y:f.sinks[1].name,Z:f.sinks[2].name}[node];}
function flowReduce(f,s,a){
 if(a.type==='gate'&&['A','B'].includes(a.gate)&&['A'===a.gate?'X':'Y','A'===a.gate?'B':'Z','alt','stop'].includes(a.value))return update(s,(a.gate==='A'?'上閘':'下閘')+'改為 '+routeName[a.value]+'。',{['gate'+a.gate]:a.value,['turn'+a.gate]:0,lastMoves:[],blocks:[]});
 if(a.type==='feed')return update(s,s.feed?'停止新料進入，但槽中的料仍可前進。':'允許源頭繼續放料。',{feed:!s.feed,lastMoves:[],blocks:[]});
 if(a.type==='pulse')return flowPulse(f,s);
 if(a.type==='return'&&['a','b'].includes(a.from)){
  if(s.feed)return reject(s,'先停止源頭放料，再手動回收入途槽的第一粒。');
  const q=s[a.from].slice(),it=q.shift();if(!it)return reject(s,'該緩衝槽已空。');
  const out=update(s,'已將 '+it.id+' 原本的粒料收回源頭，沒有新增粒料。',{[a.from]:q,source:[it,...s.source],lastMoves:[{id:it.id,type:it.type,from:a.from.toUpperCase(),to:'S'}],blocks:[]});
  return flowGoal(f,out)?win(out):out;
 }
 return s;
}
/** Each visitor chooses independently from public compatibility/preference/route,
 * never a player assignment to an NPC. Goal only counts necessary effective service.
 */
function demandStart(f){return {slots:Array(f.slots.length).fill(null),occupancy:Array(f.slots.length).fill(0),started:false,visits:[],visitorIndex:0};}
export function visitorChoice(f,s,v){
 const eligible=i=>s.slots[i]!==null&&v.needs.includes(s.slots[i])&&s.occupancy[i]<f.slots[i].capacity;
 if(f.priority==='route')return v.route.find(eligible)??null;
 for(const pref of v.needs){const ix=v.route.find(i=>eligible(i)&&s.slots[i]===pref);if(ix!==undefined)return ix;}return null;
}
function demandReduce(f,s,a){
 if(a.type==='place'){
  if(s.started)return reject(s,'接待已開始，不能搬動正在使用的展台；可免費重試再重新布置。');
  if(!Number.isInteger(a.slot)||a.slot<0||a.slot>=f.slots.length||(a.service!==null&&!f.services.some(x=>x.id===a.service)))return s;
  const slots=s.slots.slice();if(a.service!==null){const old=slots.indexOf(a.service);if(old>=0)slots[old]=null;}
  slots[a.slot]=a.service;return update(s,'已更新 '+f.slots[a.slot].name+' 的展件；同一件只可放一處。',{slots});
 }
 if(a.type==='start'&&!s.started){if(s.slots.every(x=>x===null))return reject(s,'先放置至少一件公開服務展品。');return update(s,'接待開始。每位按自己的公開路線與偏好選位，玩家不直接安排個體。',{started:true});}
 if(a.type==='visit'&&s.started){
  const v=f.visitors[s.visitorIndex];if(!v)return s;const ix=visitorChoice(f,s,v),occupancy=s.occupancy.slice();if(ix!==null)occupancy[ix]++;
  const visits=[...s.visits,{id:v.id,required:v.required,slot:ix,service:ix===null?null:s.slots[ix]}],feedback=ix===null?v.id+' 按公開需求找不到相容空位，自由離去（'+(v.required?'必要訪客尚未找到空位':'非必要，不影響成功')+'）。':v.id+' 自行選擇 '+f.slots[ix].name+' 的 '+f.services.find(x=>x.id===s.slots[ix]).name+'，剩 '+(f.slots[ix].capacity-occupancy[ix])+' 位。';
  const out=update(s,feedback,{occupancy,visits,visitorIndex:s.visitorIndex+1});
  if(out.visitorIndex===f.visitors.length){const missed=visits.filter(v=>v.required&&v.slot===null);return missed.length?fail(out,'未通過：必要訪客 '+missed.map(v=>v.id).join('、')+' 沒找到相容空位。保留各位實際選擇；重試可調整展件與容量位置，不必讓所有訪客滿意。'):win(out,'成功！標有「必要」的訪客都找到符合需求的空位；其他訪客可自由選擇或離開。');}
  return out;
 }return s;
}
export function makePrototype(key,config){ const f=config??getFixture(key);
 const initial=()=>({status:'active',moves:0,rejected:0,feedback:'',error:false,result:null,selected:null,...(f.mode==='rounds'?roundStart(f):f.mode==='prefix'?prefixStart():f.mode==='flow'?flowStart(f):demandStart(f))});
 return {kind:'challenge',canPause:true,initial,reduce(s,a){if(s.status==='complete')return s;return f.mode==='rounds'?wholeItem(f,s,a):f.mode==='prefix'?(f.prefix==='consume'?consumePrefix(f,s,a):clearPrefix(f,s,a)):f.mode==='flow'?flowReduce(f,s,a):demandReduce(f,s,a);}};
}
function guide(f){
 if(f.mode==='rounds')return {goal:'每輪把'+f.object+'整件分給兩個入口，讓兩邊的公開需求剛好各滿。',controls:'先點一件'+f.object+'，再按要送的入口。每件標著份量及可去的入口，已送不能拆或取回。',success:'所有輪次都在容量內，各入口恰好收到需求份量。',failure:'相容不符或超容量會拒絕；如果剩下某件再也沒有合法入口，便失敗，免費原盤重試。',rules:[f.intro,'每輪完成後才換新一輪入口與貨件。沒有倒數、沒有步數限制。'],demo:'若一件有2份，入口只剩1份空位，就不能拆成兩個1份分別送。',hint:'先看哪些大件或特定相容件只能去少數入口。先保留必要位置，小件較有彈性。'};
 if(f.prefix==='consume')return {goal:'5輪都守住兩櫃差距，每輪取出展品後差距不得大於2，最後兩櫃各至少1件。',controls:'每輪有一批不可拆的衣件，選左櫃或右櫃投入；兩櫃隨後各取至多1件。',success:'每一輪投入不溢出，各輪取出後差距≤2，最後兩櫃各至少1。',failure:'任何一輪超容量或差距超過2即未通過，不能等下一輪補平；免費原盤重試。',rules:[f.intro,'兩櫃容量各6；若該櫃只有0件，就取0件，不會出現負庫存。'],demo:'例如左3、右1，兩櫃各取1後是左2、右0，差2符合上限。',hint:'別只想把最後總件數分一半；先算這一批進哪邊，取出後兩櫃會各剩多少，再看後續大批是否有空位。'};
 if(f.prefix==='clear')return {goal:'首輪兩盤各1份；第二輪不自動倒空，最終兩盤各2份。',controls:'先點水滴、再送左或右；第二輪第一件之前可選一盤倒空一次。粗滴2份不可拆。',success:'第一輪1／1成立，第二輪2／2成立，全程不溢。倒出的水保留在回收杯。',failure:'超容量會拒絕；已投入不可取回，錯過倒空時機或前一輪未達便失敗，原盤免費重試。',rules:[f.intro,'只有一次倒空，且只能在第二輪尚未投入新滴時。每個普通滴占1份。'],demo:'一盤已有1份，容量2，就不能直接放進2份粗滴；先安排可用空盤。',hint:'首輪不要只顧塞滿一盤。看到下一輪有粗滴，想想倒空時機與另一盤還能容幾份。'};
 if(f.mode==='flow')return {goal:'讓三個出口都剛好裝滿（'+f.sinks.map(x=>x.name+' '+x.capacity+'份').join('、')+'），源頭須剩 '+f.remain+' 粒、上層槽、下層槽都空。',controls:'選上閘與下閘方向、是否放新料，再按「前進一拍」。先下層、再上層、最後源頭；每粒每拍只走一段。',success:'三個相容出口全達需求、源頭保留指定粒數、上、下層槽都空，原料不能多也不能少。',failure:'堵塞不消失粒料；出口收不了這種原料或已滿時，粒料會留在槽裡。可以停止新料、改閘、繼續前進，或先停料再手動收回槽中的粒；免費重試。',rules:[f.intro,'交錯兩路會在每次該閘實際成功送出一粒後換下一條，堵住不算。上、下層槽容量 '+f.bufferCap.join('／')+' 粒。'],demo:'若上閘選下層，先送粒進下層槽，下一拍才能由下閘送到出口；不能一次跳兩段。',hint:'看目前卡在各槽的第一粒與出口容量。出口快滿時先改閘或停新料；最後留意上層或下層槽是否還有粒，別只看接線。'};
 return {goal:'把有限服務展件放到可用位置，讓標有「必要」的訪客按公開偏好找到相容空位。',controls:'每個座／台點一種展件或撤下。同一件只可放一處。按「開始接待」後依次看每位實際怎麼選，不直接安排訪客。',success:'標有「必要」的訪客都找到符合需求的空位；其他訪客可以自由離去。',failure:'接待開始後不能再搬動展件；若標有「必要」的訪客未找到符合需求的空位，保留實際分派並免費原盤重試。',rules:[f.intro,f.priority==='route'?'每位按公開路線先後，遇到可用相容座就使用。':'每位先找公開首選展件，再找次選；同一偏好可到的台依公開路線先後。','訪客依公開牌序到場，一位占一席。'],demo:'若先來的訪客可用魚座或遮陰、後來兩位只能用魚座，先想怎麼保留必要魚位。',hint:'先留意只能接受一種類型的必要訪客與各座容量。能接受多種的先來者可能占掉較稀缺的座位；調整展品與路線相容性，而不是控制訪客。'};
}
const css=`
.b4c{--accent:#f1d18e;--main:#304b5c;--dark:#1b2c3a;--light:#b6e6d8;color:#f0f6f5;font:inherit;container-type:inline-size;margin:.45rem 0;min-width:0}.b4c,.b4c *{box-sizing:border-box}.b4c.sport{--main:#4d587d;--dark:#2c3049}.b4c.sea{--main:#28666a;--dark:#153d47}.b4c.cloth{--main:#67506b;--dark:#322b45}.b4c.weather{--main:#3b6079;--dark:#20384d}.b4c.sand{--main:#856345;--dark:#48352b}.b4c.shell{--main:#64685e;--dark:#303b3c}.b4c.bird{--main:#506e55;--dark:#293f36}
.b4c-intro{font-size:.88rem;line-height:1.5;margin:.3rem .1rem .5rem;color:#dcf0ed}.b4c-shell{border:1px solid #dec18d75;background:radial-gradient(ellipse at 50% 0%,var(--main),transparent 85%),var(--dark);border-radius:16px;padding:.65rem;box-shadow:inset 0 0 0 3px #0002,0 5px 14px #0003;min-width:0}
.b4c-msg{background:#10232ce8;border-left:3px solid var(--accent);border-radius:9px;padding:.5rem .6rem;margin:0 0 .6rem;line-height:1.45;color:var(--light);font-size:.9rem;font-weight:650;overflow-wrap:anywhere;min-height:2.8em}.b4c-msg.error{color:#ffd1bb}.b4c-meta{font-size:.85rem;line-height:1.45;color:#e9ead9;margin:.35rem 0;text-align:center}.b4c-meta strong{color:var(--accent)}.b4c-title{font-size:.95rem;font-weight:750;letter-spacing:.03em;color:var(--accent);text-align:center;margin:.5rem 0 .3rem}
.b4c-btn{background:linear-gradient(#657782,#283e49);border:1px solid #cbdfd282;border-radius:8px;color:#f2f6eb;padding:.4rem .55rem;min-height:42px;font:inherit;font-weight:650;cursor:pointer;touch-action:manipulation;min-width:0;overflow-wrap:anywhere}.b4c-btn.primary{background:linear-gradient(#dfbd79,#98703a);color:#242819;border-color:#ffe5a7}.b4c-btn[aria-pressed=true]{background:linear-gradient(#8eae9a,#3d6a59);border:2px solid #d8f6bf;color:white}.b4c-btn:disabled{opacity:.5;cursor:default}.b4c-btn:focus-visible{outline:3px solid #f9e5a0;outline-offset:2px}
.b4c-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:.6rem 0 .15rem}.b4c-items{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:.35rem 0}.b4c-item{flex:1 1 70px;max-width:130px;min-width:64px;min-height:80px;font-size:.88rem;line-height:1.3;padding:.3rem;display:flex;flex-direction:column;align-items:center;gap:2px;background:linear-gradient(#ffffff20,#102432a0),var(--main)}.b4c-item .gem{font-size:1.3rem;color:var(--accent)}.b4c-item.done{opacity:.67}.b4c-item small{font-size:.72rem;font-weight:500;color:#e6efeb}
.b4c-lanes{display:grid;grid-template-columns:1fr 1fr;gap:6px}.b4c-lane{background:#10232eca;border:1px solid #d6dec670;padding:.5rem;border-radius:11px;text-align:center;min-width:0}.b4c-lane b{color:var(--accent);font-size:.95rem}.b4c-lane .b4c-btn{width:100%;margin-top:.35rem}.b4c-units{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:.3rem 0;min-height:1.8rem}.b4c-unit{display:inline-flex;align-items:center;justify-content:center;min-width:25px;min-height:25px;padding:3px;background:#4b7262;color:#f6fff4;border:1px solid #a5cbab;border-radius:5px;font-size:.82rem}.b4c-unit.empty{background:#253844;border:1px dashed #a9b8b3;color:#c9d7d6}.b4c-unit.group{min-width:30px;padding:3px;letter-spacing:.06em;border-color:#f1dcaf}.b4c-hist{display:flex;gap:.3rem;flex-wrap:wrap;justify-content:center;font-size:.8rem;color:#d7e5e3}.b4c-hist span{padding:.2rem .35rem;border:1px solid #b9d5bc6b;border-radius:5px;background:#143342aa}.b4c-meter{height:.6rem;border-radius:9px;border:1px solid #e7d5b367;overflow:hidden;background:#0a1927;margin:.4rem 0}.b4c-meter span{display:block;height:100%;background:linear-gradient(90deg,#a1c9ac,#e9d28e)}
.b4c-flow{display:block;width:100%;max-width:650px;aspect-ratio:550/340;margin:.35rem auto;overflow:visible;border:1px solid #c8dbd56e;border-radius:13px;background:radial-gradient(#ffffff16,#081d2a55)}.b4c-flow text{fill:#f3f5e7;font:650 16px system-ui;text-anchor:middle}.b4c-flow .link{fill:none;stroke:#dbe6be55;stroke-width:4;stroke-linecap:round}.b4c-flow .link.predicted{stroke:#9ff4d2;stroke-width:5;stroke-dasharray:3 7}.b4c-preview{padding:.4rem;border:1px solid #95c9b668;background:#102c32;border-radius:8px;margin:.35rem 0;font-size:.84rem}.b4c-preview b{color:#b9e9d6}.b4c-flow .link.moved{stroke:#eecd85;stroke-width:6;stroke-dasharray:12 8;animation:b4cflow .5s linear}.b4c-flow .node{fill:#152a35;stroke:#eecf8f8c;stroke-width:1.5}.b4c-flow .filled{fill:#476e58}.b4c-flow .dot{stroke:#e5efcc;stroke-width:.8}.b4c-flow .gate{fill:#654b32;stroke:#f9d184;stroke-width:2}@keyframes b4cflow{from{stroke-dashoffset:20}to{stroke-dashoffset:0}}
.b4c-flow-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.b4c-gate{padding:.4rem;background:#132c3dbb;border:1px solid #bfd7ce50;border-radius:9px}.b4c-gate>div{display:grid;grid-template-columns:1fr 1fr;gap:4px}.b4c-gate .b4c-btn{font-size:.82rem;padding:.3rem;min-height:40px}.b4c-buffers{display:grid;grid-template-columns:1fr 1fr;gap:.4rem;margin:.3rem 0}.b4c-buffers .b4c-lane{padding:.35rem;font-size:.82rem}.b4c-flow-detail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;font-size:.76rem}.b4c-flow-detail span{background:#132c3dbb;border:1px solid #bfd7ce50;border-radius:6px;padding:.3rem;text-align:center;color:#e2f0e5}
.b4c-exhibits{display:grid;grid-template-columns:repeat(var(--slots),minmax(0,1fr));gap:5px}.b4c-exhibit{border:1px solid #dfe3c475;background:#132c3ddd;border-radius:10px;padding:.4rem;min-width:0;text-align:center}.b4c-exhibit h4{margin:.2rem 0;color:var(--accent);font-size:.83rem}.b4c-exhibit .figure{font-size:1.75rem;line-height:1.2;color:#f7db96}.b4c-exhibit .b4c-btn{width:100%;min-height:39px;font-size:.77rem;margin:.15rem 0;padding:.25rem .1rem}.b4c-visitors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:.5rem 0}.b4c-person{background:#1b2d3bcc;border:1px solid #c3d9c576;border-radius:8px;padding:.35rem;font-size:.81rem;line-height:1.4;min-width:0}.b4c-person b{color:#f6e5b8}.b4c-person .required{color:#ffdfa4}.b4c-person .arrived{color:#a6edc2}.b4c-person .left{color:#ffccba}.b4c-paused{color:#f7d99f;text-align:center}.b4c.success .b4c-shell{border-color:#91e5b2}
@container(max-width:520px){.b4c-shell{padding:.45rem}.b4c-intro{font-size:.82rem}.b4c-msg{font-size:.84rem}.b4c-item{max-width:90px;min-width:62px;flex:1 1 62px;font-size:.81rem}.b4c-lane{padding:.35rem}.b4c-flow-controls{gap:4px}.b4c-gate{padding:.3rem}.b4c-flow-detail{font-size:.7rem}.b4c-exhibit{padding:.25rem}.b4c-exhibit .b4c-btn{font-size:.74rem}.b4c-exhibit .figure{font-size:1.4rem}.b4c-person{font-size:.77rem;padding:.3rem}}
.b4c-flow-loop{display:grid;gap:6px}.b4c-flow-observation,.b4c-flow-command{min-width:0}.b4c-gate .b4c-meta{margin:.1rem 0}.b4c-flow-command .b4c-actions{margin:.3rem 0}.b4c-flow-command .b4c-btn{min-height:44px}
@container(min-width:700px){.b4c-flow-loop{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start}}
@container(max-width:520px){.b4c-flow-loop{gap:3px}.b4c-flow-observation>.b4c-meta{margin:.2rem 0}.b4c-flow-command .b4c-buffers{margin:.2rem 0}.b4c-flow-command .b4c-units:empty{min-height:0;margin:0}.b4c-flow-command .b4c-lane .b4c-btn{margin-top:.15rem}.b4c-flow-detail span{font-size:.75rem}.b4c-flow-command .b4c-actions .b4c-btn{flex:1 1 120px}}
@media(prefers-reduced-motion:reduce){.b4c-flow .link.moved{animation:none}}
`;
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(label,attrs='',primary=false)=>'<button type="button" class="b4c-btn '+(primary?'primary':'')+'" '+attrs+'>'+label+'</button>';
const title=s=>'<div class="b4c-title">'+esc(s)+'</div>';
function laneView(f,counts,caps,used=[],buttons=true){
 return '<div class="b4c-lanes">'+[0,1].map(i=>'<section class="b4c-lane"><b>'+esc(f.lanes[i])+'</b><div class="b4c-units">'+(used.length?used.filter(x=>x.side===i).map(x=>'<span class="b4c-unit group">'+esc(x.id)+' · '+x.size+'</span>').join(''):'')+Array.from({length:caps[i]},(_,k)=>'<span class="b4c-unit '+(k<counts[i]?'':'empty')+'">'+(k<counts[i]?'●':'○')+'</span>').join('')+'</div><div class="b4c-meter"><span style="width:'+Math.min(100,counts[i]/caps[i]*100)+'%"></span></div><p class="b4c-meta">'+counts[i]+'／'+caps[i]+' 份・剩 '+Math.max(0,caps[i]-counts[i])+' 份</p>'+(buttons?btn('送入'+esc(f.lanes[i]),'data-b4c="allocate" data-side="'+i+'"',true):'')+'</section>').join('')+'</div>';
}
function itemsView(f,items,s){return '<div class="b4c-items">'+items.map(it=>{const done=s.used.some(x=>x.id===it.id);return '<button type="button" class="b4c-btn b4c-item '+(done?'done':'')+'" data-b4c="select" data-id="'+esc(it.id)+'" aria-pressed="'+(s.selected===it.id)+'"><b>'+esc(it.id)+'</b><span class="gem" aria-hidden="true">'+('◆'.repeat(it.size))+'</span><span>'+it.size+'份（不可拆）</span><small>'+(done?'已投入':it.accept.map(q=>esc(f.lanes[q])).join('／'))+'</small></button>';}).join('')+'</div>';}
function histView(s){return '<div class="b4c-hist">'+s.history.map(h=>'<span>第'+(h.round+1)+'輪：'+(h.counts??h.stock).join('／')+'</span>').join('')+'</div>';}
function roundsView(f,s){const r=f.rounds[Math.min(s.round,f.rounds.length-1)];return '<p class="b4c-meta">第 <strong>'+(s.round+1)+'／'+f.rounds.length+'</strong> 輪 ・ 需求 '+r.cap.join('／')+' 份</p>'+title('待送'+f.object)+itemsView(f,r.items,s)+laneView(f,s.counts,r.cap,s.used,!s.roundReady)+(s.roundReady&&s.status!=='complete'?'<div class="b4c-actions">'+btn('進下一輪','data-b4c="next"',true)+'</div>':'')+histView(s);}
function futurePrefix(f,s){
 const rows=f.prefix==='consume'?f.batches.slice(s.round+1).map((n,i)=>'第'+(s.round+i+2)+'輪：整批 '+n+'件'):f.rounds.slice(s.round+1).map((r,i)=>'第'+(s.round+i+2)+'輪：'+r.items.map(p=>p.id+' '+p.size+'份').join('、')+'；目標 '+r.target.join('／'));
 return rows;
}
function prefixView(f,s){
 if(f.prefix==='consume'){const n=f.batches[s.round];return '<div data-prefix-future></div><p class="b4c-meta">第 <strong>'+Math.min(s.round+1,f.batches.length)+'／'+f.batches.length+'</strong> 輪 ・ 投入後兩櫃各取至多1件，差距 ≤ '+f.maxDiff+'；末各至少1。</p>'+title(n?'本輪來件 '+n+'（一整批）':'全輪已結束')+(n?'<div class="b4c-items"><span class="b4c-unit group">'+('◆'.repeat(n))+' '+n+'件</span></div>':'')+laneView(f,s.stock,f.capacity,[],false)+(n?'<div class="b4c-actions">'+[0,1].map(i=>btn('整批送'+f.lanes[i],'data-b4c="batch" data-side="'+i+'"',true)).join('')+'</div>':'')+'<p class="b4c-meta">現有差距 <strong>'+Math.abs(s.stock[0]-s.stock[1])+'</strong> ・ 已投入 '+s.input+'・ 展演取出 '+s.consumed+' 份</p>'+histView(s);}
 const r=f.rounds[Math.min(s.round,f.rounds.length-1)];return '<div data-prefix-future></div><p class="b4c-meta">第 <strong>'+(s.round+1)+'／2</strong> 輪 ・ 本輪目標 '+r.target.join('／')+' ・ 回收杯 '+s.consumed+' 份</p>'+itemsView(f,r.items,s)+laneView(f,s.stock,f.capacity,s.used,!s.roundReady)+(s.round===1&&!s.roundReady?'<div class="b4c-actions">'+[0,1].map(i=>btn('倒空'+f.lanes[i]+'一次','data-b4c="clear" data-side="'+i+'"')).join('')+'</div><p class="b4c-meta">倒空機會：'+(s.cleared?'已用完':s.used.length?'已開始投入，太晚':'未使用')+'</p>':'')+(s.roundReady?'<div class="b4c-actions">'+btn('進第二輪（保留水量）','data-b4c="next"',true)+'</div>':'')+histView(s);
}
const pts={S:[87,55],A:[260,55],B:[260,189],X:[480,55],Y:[480,189],Z:[480,292]},edges=[['S','A'],['A','X'],['A','B'],['B','Y'],['B','Z']];
const colors={紅:'#e8aa72',芽:'#9bd6a0',殼:'#d6c99b',釉:'#8fd8eb'};
function svgFlow(f,s){
 const loc={S:[s.source,f.source.length],A:[s.a,f.bufferCap[0]],B:[s.b,f.bufferCap[1]],X:[s.sinks[0],f.sinks[0].capacity],Y:[s.sinks[1],f.sinks[1].capacity],Z:[s.sinks[2],f.sinks[2].capacity]};
 const preview=s.status==='complete'?{lastMoves:[]}:flowPulse(f,s);
 let paths=edges.map(([a,b])=>{const [x,y]=pts[a],[xx,yy]=pts[b],moving=s.lastMoves.some(m=>m.from===a&&m.to===b),next=preview.lastMoves.some(m=>m.from===a&&m.to===b);return '<path class="link '+(moving?'moved':'')+(next?' predicted':'')+'" d="M'+x+' '+y+'Q'+((x+xx)/2)+' '+y+' '+xx+' '+yy+'" marker-end="url(#b4arr)"/>';}).join('');
 let nodes=Object.entries(loc).map(([n,[q,cap]])=>{const [x,y]=pts[n],sink=['X','Y','Z'].includes(n);return '<g><rect class="node '+(q.length===cap&&sink?'filled':'')+'" x="'+(x-53)+'" y="'+(y-29)+'" width="106" height="58" rx="9"/><text x="'+x+'" y="'+(y-11)+'">'+esc(nodeLabel(f,n))+'</text><text x="'+x+'" y="'+(y+6)+'">'+q.length+'／'+cap+'</text>'+q.slice(0,6).map((v,i)=>'<circle class="dot" cx="'+(x-30+i*12)+'" cy="'+(y+17)+'" r="4" fill="'+(colors[v.type]??'#e7cb8c')+'"/>').join('')+'</g>';}).join('');
 let gates='<path class="gate" d="M330 48l10 -10 10 10 -10 10Z"/><text x="340" y="25">上閘</text><path class="gate" d="M330 183l10 -10 10 10 -10 10Z"/><text x="340" y="160">下閘</text>';
 return '<svg class="b4c-flow" viewBox="0 0 550 340" role="img" aria-label="固定料路與實際途中數量"><defs><marker id="b4arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#d4dfc1"/></marker></defs>'+paths+gates+nodes+'</svg>';
}
function bufferView(f,s){return '<div class="b4c-buffers">'+['a','b'].map((k,i)=>'<div class="b4c-lane"><b>'+(i?'下層槽':'上層槽')+' '+s[k].length+'/'+f.bufferCap[i]+'</b><div class="b4c-units">'+s[k].map(v=>'<span class="b4c-unit" style="background:'+(colors[v.type]??'#ab9b71')+';color:#26323a">'+esc(v.id)+'・'+esc(v.type)+'</span>').join('')+'</div>'+btn('手動回收第一粒','data-b4c="return" data-from="'+k+'"')+'</div>').join('')+'</div>';}
function pulsePreview(f,s){
 if(s.status==='complete')return '';
 const n=flowPulse(f,s),moves=n.lastMoves.map(m=>esc(m.id)+'：'+esc(nodeLabel(f,m.from))+' → '+esc(nodeLabel(f,m.to)));
 return '<section class="b4c-preview"><b>本拍預覽</b> <small>下層 → 上層 → 源頭</small><div>'+(moves.length?moves.join('；'):'本拍無粒移動')+'</div>'+(n.blocks.length?'<div>阻擋：'+n.blocks.map(esc).join('；')+'</div>':'')+'<small>綠色虛線＝本拍有移動的料路。</small></section>';
}
function flowView(f,s){return '<p class="b4c-meta">第 '+s.ticks+' 拍 ・ 原始 '+f.source.length+' 粒＝源頭 '+s.source.length+'＋槽中 '+(s.a.length+s.b.length)+'＋已入出口 '+sum(s.sinks.map(x=>x.length))+'；目標源頭留 <strong>'+f.remain+'</strong> 粒。</p>'+'<div class="b4c-flow-loop"><div class="b4c-flow-observation">'+svgFlow(f,s)+pulsePreview(f,s)+'<div class="b4c-flow-detail">'+f.sinks.map((x,i)=>'<span>'+esc(x.name)+' '+s.sinks[i].length+'/'+x.capacity+'（尚需 '+(x.capacity-s.sinks[i].length)+'）・只收 '+esc(x.accept.join('／'))+'</span>').join('')+'</div><p class="b4c-meta">源頭下一粒：'+(s.source.length?esc(s.source[0].id+'・'+s.source[0].type):'已空')+'；先進槽的粒會先走。</p></div><div class="b4c-flow-command"><div class="b4c-flow-controls">'+['A','B'].map(g=>'<section class="b4c-gate"><b>'+(g==='A'?'上閘':'下閘')+'</b><p class="b4c-meta">下一粒：'+esc(choose(s['gate'+g],s['turn'+g],g==='A'?['X','B']:['Y','Z'])==='stop'?'停止':nodeLabel(f,choose(s['gate'+g],s['turn'+g],g==='A'?['X','B']:['Y','Z'])))+'</p><div>'+[g==='A'?'X':'Y',g==='A'?'B':'Z','alt','stop'].map(v=>btn(v==='alt'?'交錯 1:1':v==='stop'?'關閉':nodeLabel(f,v),'data-b4c="gate" data-gate="'+g+'" data-value="'+v+'" aria-pressed="'+(s['gate'+g]===v)+'"')).join('')+'</div></section>').join('')+'</div><div class="b4c-actions">'+btn(s.feed?'新料：放行（點停）':'新料：停止（點放）','data-b4c="feed" aria-pressed="'+s.feed+'"')+btn('前進一拍','data-b4c="pulse"',true)+'</div>'+bufferView(f,s)+'</div></div>';}
const service=(f,id)=>f.services.find(x=>x.id===id);
function serviceIcon(id){
 const art={fish:'<rect x="10" y="21" width="44" height="18" rx="5" fill="#527d83" stroke="#d2e9e5"/><path d="M14 18 Q27 5 42 18 L51 11V25L42 18Q27 31 14 18Z" fill="#d4bd7e" stroke="#fff1c7"/><circle cx="20" cy="17" r="1.6" fill="#293c44"/>',shade:'<path d="M5 22 Q32 -4 59 22 H5Z" fill="#83af89" stroke="#f3e3a4" stroke-width="1.4"/><path d="M32 3V42 H44" fill="none" stroke="#f4dfaa" stroke-width="2.5" stroke-linecap="round"/><path d="M18 22Q32 2 46 22" fill="none" stroke="#d1e2ac"/>',ear:'<path d="M15 8H42L39 37H18Z" fill="#c7aa7b" stroke="#fff0c6" stroke-width="1.5"/><path d="M42 12Q61 8 57 24Q54 32 40 28" fill="none" stroke="#d7c39d" stroke-width="4"/><ellipse cx="28" cy="8" rx="14" ry="3" fill="#564b39" stroke="#f2dcb3"/>',flat:'<path d="M8 18H56L50 35H14Z" fill="#91b8b1" stroke="#e7f3d4" stroke-width="1.5"/><ellipse cx="32" cy="18" rx="24" ry="6" fill="#3c6570" stroke="#e6e9c4"/>',slim:'<path d="M24 5H40L42 39H22Z" fill="#a6abc1" stroke="#e4ebec" stroke-width="1.5"/><ellipse cx="32" cy="5" rx="8" ry="2.5" fill="#47566f" stroke="#f5e0b1"/><path d="M27 10L26 34" stroke="#deedf1" stroke-width="2" stroke-linecap="round"/>'};
 return '<svg viewBox="0 0 64 46" width="56" height="42" aria-hidden="true">'+(art[id]??'<path d="M15 8H49V38H15Z" fill="none" stroke="#e9d29e" stroke-dasharray="3 3"/>')+'</svg>';
}
function visitorIcon(bird){return '<svg viewBox="0 0 36 27" width="29" height="23" aria-hidden="true" style="vertical-align:middle">'+(bird?'<path d="M5 18 Q0 7 17 10L22 4Q30 1 31 8L35 10 30 12Q29 25 15 23L6 25Z" fill="#b8d5bb" stroke="#f2e2aa"/><path d="M9 15Q18 7 23 17L15 21Z" fill="#6d9a91"/><circle cx="28" cy="7" r="1.3" fill="#263e47"/>':'<path d="M9 26V18Q17 14 25 18L28 26Z" fill="#8ca6b5" stroke="#dce9d8"/><circle cx="18" cy="8" r="7" fill="#c9b28b" stroke="#e6dcb0"/><path d="M11 7Q12 -2 24 3L25 8Q18 2 11 7" fill="#655344"/>')+'</svg>';}

function demandView(f,s){return '<p class="b4c-meta">到場 '+s.visitorIndex+'/'+f.visitors.length+' ・必要訪客已找到空位 <strong>'+s.visits.filter(x=>x.required&&x.slot!==null).length+'/'+f.visitors.filter(x=>x.required).length+'</strong> ・每人按自己的公開路線選位。</p>'+title('擺放有限服務展件')+'<div class="b4c-exhibits" style="--slots:'+f.slots.length+'">'+f.slots.map((slot,i)=>{const v=service(f,s.slots[i]);return '<div class="b4c-exhibit"><h4>'+esc(slot.name)+'</h4><span class="figure" aria-hidden="true">'+serviceIcon(v?.id)+'</span><div>'+esc(v?.name??'空位')+'<br>'+s.occupancy[i]+'/'+slot.capacity+' 位</div>'+(!s.started?[...f.services,{id:'none',name:'撤下'}].map(sv=>btn(esc(sv.name),'data-b4c="place" data-slot="'+i+'" data-service="'+sv.id+'" aria-pressed="'+(s.slots[i]===sv.id||(!v&&sv.id==='none'))+'"')).join(''):'')+'</div>';}).join('')+'</div>'+(s.started?'<div class="b4c-actions">'+btn('下一位到場','data-b4c="visit"',true)+'</div>':'')+title('公開到場順序與需求')+'<div class="b4c-visitors">'+f.visitors.map(v=>{const rec=s.visits.find(x=>x.id===v.id);return '<div class="b4c-person"><b>'+visitorIcon(f.skin==='bird')+esc(v.id)+' '+(f.skin==='bird'?'鳥':'客')+'</b> <span class="required">'+(v.required?'必要':'非必要')+'</span><br>接受：'+v.needs.map(id=>esc(service(f,id).name)).join(f.priority==='needs'?' → ':'／')+'<br>路線：'+v.route.map(i=>esc(f.slots[i].name)).join(' → ')+'<br>'+(rec?rec.slot===null?'<span class="left">自由離去</span>':'<span class="arrived">已自行選：'+esc(f.slots[rec.slot].name)+'</span>':'等待到場')+'</div>';}).join('')+'</div>'+(s.started?'':'<div class="b4c-actions">'+btn('開始接待（固定布置）','data-b4c="start"',true)+'</div>');}
function mount(key,{container,onResult=()=>{},onReset=()=>{},playSound=()=>{},config}){
 const f=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config}),el=document.createElement('section');el.className='b4c '+f.skin;el.innerHTML='<style>'+css+'</style>'+(f.mode==='flow'?'':'<p class="b4c-intro">'+esc(f.intro)+'</p>')+'<div class="b4c-shell"><div class="b4c-msg" role="status" aria-live="polite"></div><div class="b4c-game"></div><p class="b4c-paused" hidden>已暫停，恢復後繼續原局。</p><div class="b4c-actions"><button type="button" class="b4c-btn" data-action="pause">暫停</button><button type="button" class="b4c-btn" data-action="reset">免費重試</button></div></div>'+(f.mode==='flow'?'<p class="b4c-intro">'+esc(f.intro)+'</p>':'');container.append(el);
 let disposed=false,announced=false;const query=q=>el.querySelector(q),root=query('.b4c-game');
 function render(s){if(disposed||s.status==='idle')return;const complete=s.status==='complete',msg=query('.b4c-msg');
  msg.textContent=s.feedback||({rounds:'選一件待送物，看份量與相容條件。',prefix:f.prefix==='consume'?'看本輪來件，選左或右櫃。':'首輪先把兩個普通水滴分配到收滴盤。',flow:'先看源頭、兩層槽與出口需求，選閘門再前進一拍。',demand:'先看公開訪客需求，再用有限展件布置。'}[f.mode]);msg.classList.toggle('error',s.error);
  const active=document.activeElement&&root.contains(document.activeElement)?{...document.activeElement.dataset}:null;
  root.innerHTML=f.mode==='rounds'?roundsView(f,s):f.mode==='prefix'?prefixView(f,s):f.mode==='flow'?flowView(f,s):demandView(f,s);
  if(f.mode==='prefix')root.querySelector('[data-prefix-future]').append(publicSequence('後續固定批次',futurePrefix(f,s),{empty:'沒有下一批'}));
  if(active?.b4c&&!complete&&!s.paused){[...root.querySelectorAll('button')].find(b=>Object.keys(active).every(k=>b.dataset[k]===active[k]))?.focus({preventScroll:true});}
  for(const b of root.querySelectorAll('button'))b.disabled=complete||s.paused;
  query('.b4c-paused').hidden=!s.paused;query('[data-action=pause]').textContent=s.paused?'繼續':'暫停';query('[data-action=pause]').disabled=complete;
  el.classList.toggle('success',complete&&s.result.success);
  if(complete&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({success:s.result.success,gameId:'C22',versionId:key.split(':')[0],academyId:key.split(':')[1],moves:s.moves});}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:'C22',versionId:key.split(':')[0],academyId:key.split(':')[1],fixtureId:key},onChange:render});
 function reset(){onReset();announced=false;session.reset();}
 session.listen(el,'click',e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const d=b.dataset;if(d.action==='reset'){reset();return;}if(d.action==='pause'){session.getState().paused?session.resume():session.pause();return;}
  const a={type:d.b4c};if(d.id!==undefined)a.id=d.id;if(d.side!==undefined)a.side=Number(d.side);if(d.gate!==undefined)a.gate=d.gate;if(d.value!==undefined)a.value=d.value;if(d.from!==undefined)a.from=d.from;if(d.slot!==undefined)a.slot=Number(d.slot);if(d.service!==undefined)a.service=d.service==='none'?null:d.service;
  const before=session.getState();if(session.dispatch(a)){const after=session.getState();if(after.status!=='complete')playSound(after.error?'error':after.moves>before.moves?'interaction':'click');}
 });
 session.start();session.bindFocus(document,window);
 return {dispose(){disposed=true;session.leave();el.remove();},reset,getState:session.getState};
}
const versions=[['C22-1','容量與不可拆件'],['C22-2','累積與前綴'],['C22-3','閘網配流'],['C22-4','公開需求']];
export const games=[{id:'C22',name:'分流守線',versions:versions.map(([id,name])=>({id,name,themes:Object.keys(fixtures).filter(k=>k.startsWith(id+':')).map(k=>({academyId:k.split(':')[1],label:fixtures[k].label,playerGuide:guide(fixtures[k])}))})),resolveConfig,mount:o=>mount(o.versionId+':'+o.academyId,o)}];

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
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guide(f));};
