import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** 第3批 C52/C58/C70：公開規則分類、真記錄辨變及全局圖證。
 * M11 位於 tools，玩家端不載入見證、解題器或隱藏解答提示。
 */
import {createSession} from '../shared/session.mjs';
const clone=structuredClone;
const item=(id,a,b,star=false,extra={})=>({id,a,b,star,...extra});
const record=(id,name,pos,facing,material)=>({id,name,pos,facing,material});
const truth=(role,object,equal=true)=>({role,object,equal});
const fixtures={
 'C52-1:27':{mode:'sort',label:'百面袖套・有限改判',skin:'craft',object:'扣件',a:['尖孔','圓孔'],b:['條紋','點紋'],items:[item('A',0,1),item('B',1,0),item('C',0,1,true),item('D',0,0)],caps:[2,2],switchLimit:1,intro:'扣件只按試具上目前公開的孔形／紋理規則入匣，不會改變實材接性。'},
 'C52-1:25':{mode:'sort',label:'百萬屜・改線落件',skin:'data',object:'落件',a:['小容量','大容量'],b:['順路','逆路'],items:[item('A',0,1),item('B',1,0),item('C',0,1,true),item('D',1,1),item('E',0,0),item('F',1,0)],caps:[3,3],switchLimit:1,intro:'已交付落件只用外觀容量、方向標籤分流，不能讀取未交付訊息。'},
 'C52-2:06':{mode:'timed',label:'港乾濕・雙隊小貨件',skin:'sea',object:'貨件',a:['輕貨','重貨'],b:['乾船','濕船'],items:[item('A1',0,1,false,{queue:0,arrival:0,due:14000}),item('B1',0,1,false,{queue:1,arrival:0,due:8000}),item('A2',1,0,false,{queue:0,arrival:3000,due:21000})],slotMs:5000,switchLimit:1,queueNames:['重量隊','船型隊'],intro:'港口模型共用一個驗貨台，兩隊依各自的外標規則選擇左右通道。'},
 'C52-2:21':{mode:'timed',label:'蛻質試樣・共享檢驗槽',skin:'alchem',object:'試樣',a:['硬殼','柔殼'],b:['雙環','單環'],items:[item('A1',1,0,false,{queue:0,arrival:0,due:14000}),item('B1',1,0,false,{queue:1,arrival:0,due:8000}),item('B2',0,1,false,{queue:1,arrival:6000,due:27000}),item('A2',0,1,false,{queue:0,arrival:10000,due:22000})],slotMs:5000,switchLimit:2,queueNames:['材質隊','接面隊'],intro:'兩隊試樣各看不同外標：材質或接面標記。共用一個檢驗槽。'},
 'C58-1:08':{mode:'diff',label:'古海床晶岩・先後光跡',skin:'light',cols:3,rows:2,intro:'只比對已可見的光影試架前後記錄；移開記錄視角的遮板即可看到實物，不把短時留紋當永久真相。',
  before:[record('A','晶柱',0,'U','晶'),record('B','光窗',1,'R','銅'),record('C','反照石',2,'D','晶'),record('D','留紋板',3,'L','木'),record('E','試片',5,'U','銅')],
  after:[record('A','晶柱',0,'R','晶'),record('B','光窗',1,'R','銅'),record('C','反照石',4,'D','晶'),record('D','留紋板',3,'L','木'),record('E','試片',5,'U','銅')],occluded:['B']},
 'C58-1:20':{mode:'diff',label:'百幕機城・工作臺回件記錄',skin:'metal',cols:4,rows:2,intro:'比對機城縮尺零件架的前後兩張記錄；遮板後也可能有變動。',
  before:[record('A','銜接管',0,'U','銅'),record('B','凸輪',1,'R','鐵'),record('C','腕軸',2,'D','鐵'),record('D','套筒',3,'L','銅'),record('E','試扣',4,'U','木'),record('F','展簧',6,'R','鐵')],
  after:[record('A','銜接管',0,'U','銅'),record('B','凸輪',1,'D','鐵'),record('C','腕軸',7,'D','鐵'),record('D','套筒',3,'L','銅'),record('E','試扣',4,'U','木'),record('F','展簧',6,'R','銅')],occluded:['F']},
 'C58-2:19':{mode:'track',label:'空窗崖・相擦怪椅',skin:'ghost',object:'怪椅',duration:4700,intro:'只追蹤已曝光的兩張怪椅在展場有限錯位移動，沒有把傳聞當歷史真相。',tracks:[
  {id:'甲',layer:1,end:1,path:[[45,65],[122,96],[198,129],[270,166],[355,198]]},
  {id:'乙',layer:0,end:0,path:[[45,198],[122,164],[198,129],[270,93],[355,65]]}]},
 'C58-2:02':{mode:'track',label:'白環之下・近星礫短軌',skin:'stars',object:'星礫',duration:6300,intro:'觀察已經出現的天然近星礫短軌，不操控天體，也不預見未發生的天象。',tracks:[
  {id:'甲',layer:0,end:2,path:[[45,48],[120,95],[198,128],[270,176],[355,232]]},
  {id:'乙',layer:1,end:0,path:[[45,180],[120,158],[198,128],[270,80],[355,48]]},
  {id:'丙',layer:1,end:1,path:[[45,232],[115,243],[195,230],[275,185],[355,145]]}]},
 'C70-1:28':{mode:'proof',label:'百代岸・席案足樣互證',skin:'stone',intro:'只比對已曝光的足樣與案上印牌，不宣稱還原完整過往史實。',people:['甲','乙','丙'],objects:['浪印','土印','帆印'],marks:['≋','◈','✤'],proofs:[truth(0,0,false),truth(1,1),truth(2,2,false)]},
 'C70-1:30':{mode:'proof',label:'畫界・四個封箱印記',skin:'law',intro:'公開畫界試箱的外部印與束帶可比對，不讀取封箱人的真心。',people:['甲','乙','丙','丁'],objects:['日封','水封','風封','葉封'],marks:['☀','≋','➰','❧'],proofs:[truth(1,1),truth(0,0,false),truth(0,3,false),truth(3,0,false)]},
 'C70-2:15':{mode:'testimony',label:'六十窗塔・三句留認',skin:'memory',intro:'對照劇場內三位留認者的具體圖牌；不將認知記錄當成真實完整歷史。',people:['甲','乙','丙'],objects:['鐘印','葉印','星印'],marks:['♧','❧','✦'],proofs:[],statements:[truth(0,2),truth(1,2,false),truth(2,0)],trueCount:2},
 'C70-2:19':{mode:'testimony',label:'怪椅展廳・四張門籤',skin:'ghost',intro:'門籤試展的目擊內容有真有假，依兩張現場實物記錄與四句圖符證詞對照。',people:['甲','乙','丙','丁'],objects:['星籤','鐘籤','葉籤','齒籤'],marks:['✦','♧','❧','✣'],proofs:[truth(1,2,false),truth(3,3,false)],statements:[truth(0,0),truth(1,0),truth(2,2),truth(3,1)],trueCount:2}
};
export const listFixtures=()=>Object.keys(fixtures);
export function getFixture(key){if(!fixtures[key])throw Error('未實作題材 '+key);return clone(fixtures[key]);}
const sortSide=(it,rule)=>rule===0?it.a:it.b;
const attrName={pos:'位置',facing:'朝向',material:'材質'};
const dirName={U:'上',R:'右',D:'下',L:'左'};
const arrow={U:'↑',R:'→',D:'↓',L:'←'};
const sideName=i=>i===0?'左通道':'右通道';
const seconds=ms=>Math.max(0,ms/1000).toFixed(1)+' 秒';
const latestSend=(f,it)=>'每件驗貨 '+seconds(f.slotMs)+'；'+it.id+' 截止 '+seconds(it.due)+'，最晚須於 '+seconds(it.due-f.slotMs)+' 送入。';
export function diffSet(f){return f.before.flatMap(a=>['pos','facing','material'].filter(k=>a[k]!==f.after.find(b=>b.id===a.id)[k]).map(k=>a.id+':'+k));}
const exactSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x))&&b.every(x=>a.includes(x));
const evaluate=(map,t)=>map[t.role]===null?null:(map[t.role]===t.object)===t.equal;
export function puzzleChecks(f,map){const proofs=f.proofs.map(t=>evaluate(map,t)),statements=(f.statements??[]).map(t=>evaluate(map,t));const complete=map.every(x=>x!==null)&&new Set(map).size===map.length;
 return {proofs,statements,complete,trueCount:statements.filter(x=>x===true).length,success:complete&&proofs.every(Boolean)&&(f.mode!=='testimony'||statements.filter(x=>x===true).length===f.trueCount)};
}
export function trackPosition(track,t){t=Math.max(0,Math.min(1,t));const k=t*(track.path.length-1),i=Math.min(track.path.length-2,Math.floor(k)),q=k-i;return [track.path[i][0]*(1-q)+track.path[i+1][0]*q,track.path[i][1]*(1-q)+track.path[i+1][1]*q];}
function fail(s,reason){return {...s,status:'complete',result:{success:false,reason},feedback:reason,error:true,playing:false};}
function win(s,feedback='成功！所有公開條件均達成。'){return {...s,status:'complete',result:{success:true},feedback,error:false,playing:false};}
function reject(s,feedback){return {...s,rejected:s.rejected+1,feedback,error:true};}
const change=(s,feedback,extra={})=>({...s,...extra,moves:s.moves+1,feedback,error:false});
export function available(f,s,q){return f.items.filter(x=>x.queue===q&&!s.records.some(r=>r.id===x.id)&&s.pending?.id!==x.id).sort((a,b)=>a.arrival-b.arrival||a.id.localeCompare(b.id))[0]??null;}
/** Scheduling authority: timestamps are logical queue time, independent of thinking and rendering refresh.
 * Advance settles a shared slot exactly once at finish, before checking deadline expiry.
 * Arrivals, expiry and direction use public fixture data; no frame-dependent shortcut. */
export function advanceTimed(f,s,now){
 if(!s.started||s.status==='complete')return s;
 const elapsed=Math.max(s.now,Math.min(Number.isFinite(now)?now:s.now,1e9));let out={...s,now:elapsed};
 if(out.pending&&out.pending.finish<=elapsed){
   const p=out.pending,it=f.items.find(x=>x.id===p.id);const record={id:p.id,side:p.side,correct:p.correct&&p.finish<=it.due,finished:p.finish,queue:p.queue};
   out={...out,pending:null,records:[...out.records,record],feedback:p.correct?'已完成 '+it.id+' 的驗貨。':'已收到 '+it.id+'，但方向不符合 '+f.queueNames[it.queue]+' 的規則。',error:!p.correct};
   if(p.finish>it.due)return fail(out,it.id+' 超過公開截止 '+seconds(it.due)+'，實際完成 '+seconds(p.finish)+'；'+latestSend(f,it)+'驗貨台一次只能處理一件，空閒後可立即送接近截止的必需件。');
 }
 const late=f.items.find(it=>it.due<elapsed&&!out.records.some(r=>r.id===it.id)&&!(out.pending?.id===it.id&&out.pending.finish<=it.due));
 if(late)return fail(out,late.id+' 已超過截止 '+seconds(late.due)+(out.pending?.id===late.id?'，當時仍在驗貨':'，尚未完成驗貨')+'。'+latestSend(f,late)+'驗貨台空閒後，可立即送接近截止的必需件。');
 if(out.records.length===f.items.length){const wrong=out.records.filter(x=>!x.correct);return wrong.length?fail(out,'未通過：'+wrong.map(x=>x.id+' 送錯方向').join('、')+'。下次請依各隊自己的公開規則。'):win(out);}
 return out;
}
// Public next-arrival option is calculated from actual current queue heads, not a winning route.
export function nextQueueArrival(f,s){
 const future=[0,1].map(q=>available(f,s,q)).filter(it=>it&&it.arrival>s.now);
 return future.length?Math.min(...future.map(it=>it.arrival)):null;
}
function scheduleAdvance(f,s,target){
 // Exact deadline is inclusive; stop at the first exceeded deadline, even during another item's slot.
 const earliestMiss=Math.min(...f.items.filter(it=>!s.records.some(r=>r.id===it.id)).map(it=>it.due+1));
 return advanceTimed(f,s,Math.min(target,earliestMiss));
}
export function makePrototype(key,config){ const f=config??getFixture(key),mode=f.mode;
 const initial=()=>({moves:0,rejected:0,feedback:'',error:false,result:null,...(mode==='sort'?{index:0,rule:0,switches:0,counts:[0,0],records:[]}:mode==='timed'?{started:false,now:0,switches:0,activeQueue:null,pending:null,records:[]}:mode==='diff'?{selected:[],side:false,frame:'both'}:mode==='track'?{playhead:0,playing:false,anchor:0,anchorHead:0,assign:Array(f.tracks.length).fill(null)}:{assign:Array(f.people.length).fill(null)})});
 function reduce(s,a){
  if(s.status==='complete')return s;
  if(mode==='sort'){
   if(a.type==='switch'){if(s.index===0)return reject(s,'先依原規則送出第一件，再決定要不要在兩件之間改判。');if(s.switches>=f.switchLimit)return reject(s,'改判卡已用完，不能再切回。');return change(s,'規則已切換：現在看'+f.b.join('／')+'，不再看'+f.a.join('／')+'。',{rule:1,switches:s.switches+1});}
   if(a.type!=='sort'||![0,1].includes(a.side))return s;
   const it=f.items[s.index],expected=sortSide(it,s.rule);if(!it)return s;
   if(a.side!==expected)return reject(s,it.id+' 在目前規則下屬於 '+(s.rule?f.b[it.b]:f.a[it.a])+'，只能送'+sideName(expected)+'；未投入。');
   if(s.counts[a.side]>=f.caps[a.side]){
    const alternative=!s.switches&&sortSide(it,1)!==a.side&&s.counts[sortSide(it,1)]<f.caps[sortSide(it,1)];
    const reason=sideName(a.side)+'已滿 '+f.caps[a.side]+' 件，'+it.id+' 無法投入。';
    return alternative?reject(s,reason+'尚有改判卡，可重新考慮時機。'):fail(s,reason+'目前已無合法去處；可免費重試並重新安排切換。');
   }
   const counts=s.counts.slice();counts[a.side]++;
   const out=change(s,'已送 '+it.id+' 到'+sideName(a.side)+'。',{index:s.index+1,counts,records:[...s.records,{id:it.id,side:a.side,rule:s.rule}]});
   if(it.star&&a.side!==1)return fail(out,'★ 件 '+it.id+' 送到左通道，但目標明定必須到右通道；投入後不可移回。請重新考慮何時用改判卡。');
   if(out.index===f.items.length)return counts.every((v,i)=>v===f.caps[i])?win(out):fail(out,'全部送完，但左右件數尚未符合公開目標。');
   return out;
  }
  if(mode==='timed'){
   if(a.type==='start'&&!s.started)return change(s,'開始排程。思考不計時；每次送件占用檯面 '+seconds(f.slotMs)+'，時間立即推進。',{started:true,now:0});
   if(!s.started)return s;
   if(a.type==='wait'){const target=nextQueueArrival(f,s);return target===null?reject(s,'沒有尚未到達的隊首。請選現在可送的貨件。'):scheduleAdvance(f,change(s,'已等至下一件到達：'+seconds(target)+'。'),target);}
   if(a.type!=='dispatch')return s;
   const out=s;
   if(![0,1].includes(a.queue)||![0,1].includes(a.side))return out;
   if(out.pending)return reject(out,'驗貨台正處理 '+out.pending.id+'，完成前不能送第二件。');
   const it=available(f,out,a.queue);if(!it||it.arrival>out.now)return reject(out,'該隊目前沒有可送的貨件，請看等候時間。');
   const switched=out.activeQueue!==null&&out.activeQueue!==a.queue;
   if(switched&&out.switches>=f.switchLimit)return reject(out,'換隊卡已用完，再換隊不能使用驗貨台。');
   const correct=a.side===sortSide(it,it.queue);
   const finish=out.now+f.slotMs,submitted=change(out,'送入 '+it.id+'。',{activeQueue:a.queue,switches:out.switches+(switched?1:0),pending:{id:it.id,queue:a.queue,side:a.side,correct,finish}});
   return scheduleAdvance(f,submitted,finish);
  }
  if(mode==='diff'){
   if(a.type==='side')return change(s,a.value?'已顯示側記錄，可看到遮板後方原有物件。':'切回一般後記錄。',{side:!!a.value});
   if(a.type==='frame'&&['both','before','after'].includes(a.frame))return {...s,frame:a.frame};
   if(a.type==='mark'&&f.before.some(x=>x.id===a.id)&&Object.hasOwn(attrName,a.attr)){
    const k=a.id+':'+a.attr,existing=s.selected.includes(k),selected=existing?s.selected.filter(x=>x!==k):[...s.selected,k];
    return change(s,(existing?'取消':'標記')+' '+a.id+' 的'+attrName[a.attr]+'。',{selected});
   }
   if(a.type==='submit'){
    const t=diffSet(f);if(s.selected.length!==t.length)return reject(s,'公開記錄共有 '+t.length+' 項變動，你目前標記 '+s.selected.length+' 項；請先調整數量。');
    const hit=s.selected.filter(k=>t.includes(k)).length;
    return hit===t.length?win(s):fail(s,'未通過：你標記的 '+s.selected.length+' 項中，有 '+(s.selected.length-hit)+' 項不符合真實前後欄位變動。保留已選位置，重試可再比較朝向、位置與材質；遮住並不等於改變。');
   }return s;
  }
  if(mode==='track'){
   if(a.type==='seek'&&Number.isFinite(a.head))return change(s,a.head===0?'回到起點，名字現在可見。':'已切到記錄 '+Math.round(a.head*100)+'%。',{playhead:Math.max(0,Math.min(1,a.head)),playing:false});
   if(a.type==='play')return {...s,playhead:s.playhead===1?0:s.playhead,playing:true,anchor:a.now??0,anchorHead:s.playhead===1?0:s.playhead,feedback:'播放原始連續記錄；可隨時暫停與回看。',error:false};
   if(a.type==='stop')return {...s,playing:false,feedback:'記錄已暫停，可逐格或重新播放。',error:false};
   if(a.type==='tick'&&s.playing){const playhead=Math.min(1,s.anchorHead+Math.max(0,a.now-s.anchor)/f.duration);return {...s,playhead,playing:playhead<1};}
  }
  if(['track','proof','testimony'].includes(mode)&&a.type==='assign'){
   const n=mode==='track'?f.tracks.length:f.people.length;if(!Number.isInteger(a.role)||a.role<0||a.role>=n||!Number.isInteger(a.object)||a.object<0||a.object>=n)return s;
   const assign=s.assign.slice(),old=assign[a.role];
   if(old===a.object){assign[a.role]=null;return change(s,'已取消此配對。',{assign});}
   const duplicate=assign.indexOf(a.object);if(duplicate>=0)return reject(s,'此圖牌已分配給第 '+(duplicate+1)+' 個位置；請先點原選項取消，不可一物重複。');
   assign[a.role]=a.object;return change(s,'已更新第 '+(a.role+1)+' 個位置的標籤。',{assign});
  }
  if(['track','proof','testimony'].includes(mode)&&a.type==='submit'){
   if(s.assign.some(x=>x===null))return reject(s,'仍有 '+s.assign.filter(x=>x===null).length+' 個位置未配上標籤；填完再確認。');
   if(mode==='track'){
    if(s.playhead<1)return reject(s,'記錄尚未到終點；可播放完或拖到末端，先觀察終點位置再確認。');
    const wrong=f.tracks.filter((t,i)=>s.assign[t.end]!==i).length;return !wrong?win(s):fail(s,'未通過：有 '+wrong+' 個終點標籤與原始連續身份不一致。保留你的配對；重試可回到交會前後，逐一追蹤上下層每件物件。');
   }
   const ev=puzzleChecks(f,s.assign);if(ev.success)return win(s);
   const bad=ev.proofs.flatMap((ok,i)=>ok?[]:[i+1]),reason=bad.length?'與公開實物證據第 '+bad.join('、')+' 條矛盾。':'';
   return fail(s,'未通過：'+reason+(mode==='testimony'?'你的配對使 '+ev.trueCount+' 句為真，要求恰好 '+f.trueCount+' 句。':'所有直接圖證必須同時成立。')+' 保留目前配對，可免費重試。');
  }
  return s;
 }
 return {kind:'challenge',canPause:true,initial,reduce};
}
function ruleLabel(f,q){const vs=q===0?f.a:f.b;return vs[0]+' → 左；'+vs[1]+' → 右';}
function guide(f){
 if(f.mode==='sort')return {goal:'將全部'+f.object+'投入左右通道，各恰 '+f.caps[0]+' 件，★件一定要到右通道。',controls:'先看目前規則，把隊首物件送左／右；先依初始規則送第一件；之後只有一張改判卡，可在兩件之間決定改用第二種規則。',success:'每件都符合投入時規則，左右通道剛好各滿，且★件在右。',failure:'不限時間。已投入不能移回；錯規則會拒絕，★送錯或無合法空位會失敗，免費原盤重試。',rules:[f.intro,'初規則：'+ruleLabel(f,0)+'。改判後：'+ruleLabel(f,1)+'。改判永久生效，不可切回。'],demo:'假設第一規則看物件形狀，第二規則看表面，同一件物件切規前後可能要送相反方向。',hint:'先看全部物件與★件，想想這幾件依兩種規則各要去哪、左右剩多少位置；規則切換時機比按得快重要。'};
 if(f.mode==='timed')return {goal:'讓兩隊全部'+f.object+'依各自規則，在各件公開截止前完成驗貨。',controls:'按「開始排程」。選隊首送左／右，驗貨台一次處理一件，送件即推進虛擬時間 '+seconds(f.slotMs)+'。也可等到下一個尚未到達的隊首；思考時不走表。',success:'所有貨件方向正確、完成時間未過截止；換隊不超過 '+f.switchLimit+' 次。',failure:'逾期、送錯方向或切隊資源不合法都不能通關。虛擬時間只隨送件或主動等待推進；原盤免費重試。',rules:[f.intro,f.queueNames[0]+'：'+ruleLabel(f,0)+'。'+f.queueNames[1]+'：'+ruleLabel(f,1)+'。','起初選任何一隊不耗卡，後續換隊用一張。單槽處理時段不能重疊；截止看完成時間，不是送入時間。'],demo:'例如一件貨剩 8 秒、每件需 5 秒時，若先送別件再回頭，可能會超時。',hint:'比較各隊截止時間、單件處理時間與剩餘換隊卡，先規劃再送件。'};
 if(f.mode==='diff')return {goal:'找出前後記錄中真正改變的 '+diffSet(f).length+' 項物件屬性，並標記是哪個物件的哪個屬性。',controls:'比對兩幅固定記錄；點下方物件的「位置／朝向／材質」選項，可再點取消。遮板擋住時按側記錄。',success:'只標記全部真實變動，不多不少，再按確認。',failure:'沒有倒數，可反覆看；錯誤標記仍保留在結算，免費原盤重試。',rules:[f.intro,'格位、箭頭及材質文字都可讀，單純視覺遮擋不是物件自身改變。'],demo:'例如一張未移動的圖牌箭頭從 ↑ 改成 →，只標記「朝向」，不標記位置。',hint:'用物件字母核對同一件，不要只找不同顏色；先對照格位，再比箭頭及材質。看不到的物件先切側記錄。'};
 if(f.mode==='track')return {goal:'追蹤從起點出發的每件'+f.object+'，將原本的姓名配回正確終點。',controls:'按播放原始記錄，可暫停、拖時間條、逐格前後、重看。姓名在起點可見，移動中只看連續去向與上下層。',success:'記錄到末端，每個終點的身份標籤都正確且互不重複。',failure:'無反應倒數、不限回看。錯配保留，免費原盤重試。',rules:[f.intro,'交會時實線／上標是上層、虛線／下標是下層；不是碰到就互換身份。'],demo:'兩件物體擦身時若甲在上層連續往右，就追著該物體的路走，不是按最靠近起點的終點。',hint:'一次只追一件，交會前後停下比它的層級及來向；把已確認的身份配給終點後再追下一件。'};
 const testimony=f.mode==='testimony';return {goal:testimony?'配回每位的不同圖牌，'+(f.proofs.length?'讓實物證據全部成立，':'')+'讓證詞恰有 '+f.trueCount+' 句真。':'把每位的不同圖牌配對，使所有公開實物證據都成立。',controls:'每人那一列點一個圖牌，已選可再點取消；同一圖牌只能給一人。看上方短圖證與目前推測的真假。',success:testimony?'一對一配滿，'+(f.proofs.length?'全部實物證據成立，':'')+'證詞恰好 '+f.trueCount+' 句真，再確認。':'一對一配滿、每條實物證據同時成立，再確認。',failure:'不限時；重複圖牌會拒絕，未配滿不能結算，矛盾會說明是哪條證據或真數不符。同難免費重試。',rules:[f.intro,testimony?(f.proofs.length?'實物證據必真；':'')+'證詞可能真或假，不是某個人天生說謊，真偽由目前圖牌配對算出。':'每條圖證直接明示「有」或「沒有」某個圖牌，不必猜人物心意。'],demo:'若圖證指出甲沒有星印，甲不能配星印；若只有一枚星印，分配給乙後其他人不可再拿。',hint:testimony?'想像一種完整配對，再問每句證詞是真是假；不要把所有證詞都當真，也要留意同一物不能給兩人。':'先把最明確的配對定下來，再用互斥與排除找剩下的牌。'};
}
const css=`
.b3c{--tone:#314f63;--dark:#172a36;--gold:#f0d18c;--lit:#b4e4d6;color:#edf7f7;container-type:inline-size;font:inherit;margin:.6rem 0;min-width:0}.b3c,.b3c *{box-sizing:border-box}
.b3c.craft{--tone:#715339;--dark:#332923}.b3c.data{--tone:#3a567a;--dark:#1f2c50}.b3c.sea{--tone:#2b6872;--dark:#183847}.b3c.alchem{--tone:#49634d;--dark:#253c35}.b3c.light{--tone:#716744;--dark:#383829}.b3c.metal{--tone:#485c70;--dark:#25323f}.b3c.ghost{--tone:#5b4974;--dark:#2a243b}.b3c.stars{--tone:#344775;--dark:#192942}.b3c.stone{--tone:#69675b;--dark:#333b3b}.b3c.law{--tone:#4b586b;--dark:#292d3c}.b3c.memory{--tone:#705779;--dark:#382b47}
.b3c-intro{font-size:.88rem;color:#dce7e6;line-height:1.5;margin:.3rem .15rem .55rem}.b3c-shell{background:radial-gradient(ellipse at 55% 0%,var(--tone),transparent 70%),var(--dark);border:1px solid #f2d99460;border-radius:16px;padding:.65rem;box-shadow:inset 0 0 0 3px #0002,0 6px 18px #0002;min-width:0}
.b3c-msg{background:#09191cdc;border-left:3px solid var(--gold);border-radius:8px;padding:.4rem .55rem;margin:0 0 .6rem;line-height:1.45;font-size:.92rem;font-weight:bold;color:var(--lit);min-height:2.7em;overflow-wrap:anywhere}.b3c-msg.error{color:#ffccb7}.b3c-meta{font-size:.87rem;color:#f0e8d2;line-height:1.4;margin:.3em 0}.b3c-meta strong{color:var(--gold)}
.b3c-button{font:inherit;background:linear-gradient(#647482,#243644);color:#f3f4ea;border:1px solid #b7ccc580;border-radius:8px;padding:.45rem .55rem;min-height:42px;font-weight:650;cursor:pointer;touch-action:manipulation;white-space:normal;overflow-wrap:anywhere}.b3c-button.primary{background:linear-gradient(#d8ae69,#785a32);color:#1d241f;border-color:#ffdf9a}.b3c-button:disabled{opacity:.5;cursor:default}.b3c-button[aria-pressed=true]{background:linear-gradient(#8eab99,#416b60);color:#fff;border:2px solid #e6f9c0}.b3c-button:focus-visible{outline:3px solid #fff2a2;outline-offset:2px}.b3c-control{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;margin-top:.6rem;align-items:center}
.b3c-board-title{text-align:center;color:var(--gold);font-size:.89rem;font-weight:bold;margin:.3rem 0}.b3c-rules{display:flex;gap:6px;flex-wrap:wrap;margin:.3rem 0}.b3c-rule{flex:1 1 175px;border:1px solid #d3dfce55;border-radius:9px;background:#0b1d2c55;padding:.35rem;text-align:center;font-size:.85rem;line-height:1.45}.b3c-rule.on{border:2px solid var(--gold);background:#66542d88}
.b3c-queue{display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:center;min-width:0}.b3c-sortcard{min-width:56px;flex:1 0 56px;max-width:100px;padding:4px 3px;display:flex;align-items:center;flex-direction:column;gap:1px;border:1px solid #bad6d780;border-radius:10px;background:linear-gradient(145deg,#ffffff28,#132a39b0),var(--tone);font-size:.72rem;text-align:center;line-height:1.2;position:relative}.b3c-sortcard.current{border:2px solid var(--gold);box-shadow:0 0 8px #ffd78766}.b3c-sortcard.done{opacity:.62}.b3c-sortcard b{font-size:.9rem;color:#fff}.b3c-sortcard .sym{font-size:1.35rem;color:var(--gold);font-weight:bold}.b3c-sortcard .pattern{font-size:1rem;color:#c3f5e6;font-weight:bold}.b3c-sortcard .star{position:absolute;color:#ffe294;top:3px;right:3px;font-size:1rem}
.b3c-lanes{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.b3c-lane{border:1px solid #d5deda70;border-radius:11px;background:#0a192b99;text-align:center;padding:.5rem;min-width:0}.b3c-lane b{color:var(--gold)}.b3c-lane .empty{min-height:2.1em;color:#c5d5d8;font-size:.85rem}.b3c-lane button{width:100%}.b3c-blocks{display:flex;justify-content:center;gap:3px;flex-wrap:wrap;margin:.35rem 0}.b3c-block{border-radius:4px;min-width:27px;padding:4px;background:#446657;border:1px solid #a6e3b9;color:#fff}.b3c-block.blank{border:1px dashed #ddd7a5;background:#233641;color:#d9daca}.b3c-queues{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:6px}.b3c-q{border:1px solid #d5e2d477;border-radius:10px;background:#102737b0;min-width:0;padding:.4rem}.b3c-q h4{margin:.2rem 0;color:var(--gold);font-size:.96rem}.b3c-q .b3c-button{flex:1;min-width:0}.b3c-q-buttons{display:flex;gap:5px}.b3c-clock{border-radius:8px;background:#091721;padding:.55rem;text-align:center;color:#fff4bd}.b3c-clock meter{display:block;width:100%;height:.8rem;accent-color:#e4b867}.b3c-qline{font-size:.8rem;line-height:1.38;margin:.3rem 0;color:#cfdfeb;overflow-wrap:anywhere}
.b3c-records{display:flex;gap:.5rem;align-items:flex-start;flex-wrap:wrap;justify-content:center}.b3c-record-frame{flex:1 1 220px;min-width:0;max-width:420px}.b3c-grid{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:3px;padding:4px;border:1px solid #ddd9b277;border-radius:9px;background:#0b1d2b88}.b3c-obj{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:67px;border-radius:6px;background:linear-gradient(160deg,#ffffff25,#131e30a0),var(--tone);border:1px solid #c8e3dc66;position:relative;padding:2px 1px;min-width:0;line-height:1.18}.b3c-obj.blank{background:#12263066;border:1px dashed #a3c7c555;color:#a4bcc3}.b3c-obj .sign{font-size:1.15rem;color:var(--gold);line-height:1}.b3c-obj .coord{font-size:.62rem;align-self:flex-end;color:#cadce1}.b3c-obj small{font-size:.73rem;overflow-wrap:anywhere;text-align:center}.b3c-obj b{font-size:.85rem}.b3c-obj.shadow{background:repeating-linear-gradient(145deg,#303840,#303840 4px,#4e5c64 5px,#4e5c64 8px);color:#f7e5ac}
.b3c-marktable,.b3c-assign{display:grid;gap:4px;width:100%;margin:.4rem 0;min-width:0}.b3c-row{display:grid;gap:4px;align-items:stretch;grid-template-columns:minmax(70px,.8fr) repeat(var(--n),minmax(0,1fr));min-width:0}.b3c-row-label{padding:.35rem .1rem;color:#f0edcc;font-size:.83rem;align-self:center;line-height:1.3}.b3c-row .b3c-button{font-size:.82rem;min-height:40px;padding:.3rem .14rem}.b3c-marktable .b3c-row{--n:3}
.b3c-track{max-width:560px;margin:auto;width:100%;aspect-ratio:400/280;border-radius:12px;border:1px solid #b6d8df75;background:radial-gradient(ellipse at center,#516b6c,#152c42 74%);display:block}.b3c-track .layer-upper{stroke:#ffe6b5;stroke-width:2.4}.b3c-track .layer-lower{stroke:#add8e1;stroke-width:2;stroke-dasharray:4 3}.b3c-track .token{filter:drop-shadow(0 3px 2px #0007)}.b3c-track text{font-family:system-ui,sans-serif;fill:#f5f6ed;font-weight:650;font-size:11px}.b3c-track-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}.b3c-track-controls input{min-width:100px;flex:1;accent-color:#e2c584}.b3c-track-controls .b3c-button{padding:.35rem;min-height:40px}.b3c-legend{display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center;color:#e9e4d6;font-size:.8rem;margin:.25rem}.b3c-proofcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:5px;margin:.3rem 0}.b3c-proof{padding:.45rem;border-radius:9px;background:#0d1f31bb;border:1px solid #c6d7c670;font-size:.88rem;line-height:1.35}.b3c-proof b{color:var(--gold)}.b3c-proof.ok{border-color:#91e7b0}.b3c-proof.bad{border-color:#f6b6a2}.b3c-mark{font-size:1.18rem;color:var(--gold)}.b3c-proof small{display:block;font-size:.73rem;color:#cfddd8;margin-top:.2rem}
.b3c-success .b3c-shell{border-color:#90dfa5}.b3c-paused{text-align:center;color:#ffdb9b;margin:.5rem}
@container (max-width:520px){.b3c-shell{padding:.4rem}.b3c-sortcard{max-width:74px;min-width:52px;flex:1 0 52px}.b3c-queues{gap:4px}.b3c-q{padding:.28rem}.b3c-q .b3c-button{font-size:.78rem;padding:.3rem .12rem}.b3c-records{gap:4px;flex-wrap:wrap}.b3c-record-frame{flex:1 1 220px;max-width:100%}.b3c-grid{gap:2px;padding:3px}.b3c-obj{min-height:57px}.b3c-obj small{font-size:.65rem}.b3c-obj .sign{font-size:1rem}.b3c-row{grid-template-columns:minmax(52px,.7fr) repeat(var(--n),minmax(0,1fr))}.b3c-proofcards{grid-template-columns:repeat(2,minmax(0,1fr))}.b3c-proof{font-size:.77rem;padding:.3rem}.b3c-intro{font-size:.81rem}.b3c-msg{font-size:.84rem}}
`;
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function btn(label,attrs='',primary=false){return '<button type="button" class="b3c-button '+(primary?'primary':'')+'" '+attrs+'>'+label+'</button>';}
const heading=s=>'<div class="b3c-board-title">'+esc(s)+'</div>';
function itemCard(f,it,cls='',extra=''){return '<div class="b3c-sortcard '+cls+'">'+(it.star?'<span class="star">★</span>':'')+'<b>'+it.id+'</b><span class="sym">'+(it.a?'●':'◆')+'</span><span>'+esc(f.a[it.a])+'</span><span class="pattern">'+(it.b?'···':'≋')+'</span><span>'+esc(f.b[it.b])+'</span>'+extra+'</div>';}
function rulesView(f,on=null){return '<div class="b3c-rules">'+[0,1].map(q=>'<div class="b3c-rule '+(q===on?'on':'')+'"><b>'+esc(f.mode==='timed'?f.queueNames[q]:'規則 '+(q+1))+(on===q?'（目前）':'')+'</b><br>'+esc(ruleLabel(f,q))+'</div>').join('')+'</div>';}
function sortView(f,s){return rulesView(f,s.rule)+'<p class="b3c-meta">改判卡 <strong>'+(f.switchLimit-s.switches)+'／'+f.switchLimit+'</strong> ・ 已投 '+s.index+'／'+f.items.length+' 件</p><div class="b3c-queue">'+f.items.map((x,i)=>itemCard(f,x,i===s.index?'current':i<s.index?'done':'',i===s.index?'<small>目前</small>':i<s.index?'<small>已送</small>':'')).join('')+'</div><div class="b3c-control">'+btn('使用改判卡（永久切規）','data-b3c="switch" '+(s.switches>=f.switchLimit?'disabled':''))+'</div>'+heading('左右通道')+'<div class="b3c-lanes">'+[0,1].map(q=>'<div class="b3c-lane"><b>'+sideName(q)+'</b><div class="b3c-blocks">'+Array.from({length:f.caps[q]},(_,i)=>{const r=s.records.filter(r=>r.side===q)[i];return '<span class="b3c-block '+(r?'':'blank')+'">'+(r?r.id:'空')+'</span>';}).join('')+'</div><div class="empty">'+s.counts[q]+'／'+f.caps[q]+' 件'+(q===1?'・必收★':'')+'</div>'+btn('送'+(q?'右 →':'← 左'),'data-b3c="sort" data-side="'+q+'"',true)+'</div>').join('')+'</div>';}
export function timedWindows(f,s){return f.items.map(x=>({id:x.id,queue:x.queue,arrival:x.arrival,latest:x.due-f.slotMs,due:x.due,active:x.queue===s.activeQueue,busy:s.pending?.id===x.id,done:s.records.some(r=>r.id===x.id)}));}
function timeline(f,s){const rows=timedWindows(f,s),max=Math.max(...rows.map(x=>x.due)),X=t=>54+Math.max(0,Math.min(max,t))/max*516,ht=rows.length*24+28;
 return '<svg viewBox="0 0 590 '+ht+'" role="img" aria-label="已公開到貨、最晚送入、截止時窗與目前時間" style="width:100%;display:block"><rect width="590" height="'+ht+'" rx="8" fill="#203846"/>'+rows.map((x,i)=>{const y=20+i*24;return '<g opacity="'+(x.done?.4:1)+'"><text x="8" y="'+(y+4)+'" fill="#fff0ca" font-size="13">'+(x.active?'▶':'　')+esc(x.id)+'</text><path d="M54 '+y+'H570" stroke="#718891" stroke-width="1"/><path d="M'+X(x.arrival)+' '+y+'H'+X(x.latest)+'" stroke="#a9e1c4" stroke-width="8"/><path d="M'+X(x.latest)+' '+y+'H'+X(x.due)+'" stroke="#e1b385" stroke-width="8" stroke-dasharray="3 2"/>'+(x.busy?'<path d="M'+X(s.pending.finish-f.slotMs)+' '+(y+6)+'H'+X(s.now)+'" stroke="#ffd0bc" stroke-width="3"/>':x.done?'<path d="M'+X(s.records.find(r=>r.id===x.id).finished-f.slotMs)+' '+(y+6)+'H'+X(s.records.find(r=>r.id===x.id).finished)+'" stroke="#fff4cd" stroke-width="3"/>':'')+'<path d="M'+X(x.due)+' '+(y-6)+'v12" stroke="#ffc9b0" stroke-width="2"/></g>';}).join('')+'<path d="M'+X(s.now)+' 4V'+(ht-18)+'" stroke="#fff0c7" stroke-width="2"/><text x="54" y="'+(ht-4)+'" fill="#ddd" font-size="12">0秒</text><text x="570" y="'+(ht-4)+'" text-anchor="end" fill="#ddd" font-size="12">'+seconds(max)+'</text></svg>';}
function timedStructure(f,s){return rulesView(f,s.activeQueue)+'<div class="b3c-clock"><strong data-b3c-clock>'+(!s.started?'尚未開始':seconds(s.now))+'</strong><div data-b3c-slot>'+(!s.started?'思考不計時，開始後每次送件才推進。':s.pending?'截止已過，未完成：'+s.pending.id:'驗貨台可使用')+'</div></div><div data-b3c-timeline>'+timeline(f,s)+'</div><p class="b3c-meta">▶目前隊｜綠＝可送入｜橙虛線＝最晚送入至截止｜白直線＝現在｜細線＝實際處理時段</p><p class="b3c-meta">換隊卡 <strong>'+(f.switchLimit-s.switches)+'／'+f.switchLimit+'</strong> ・ 已完成 '+s.records.length+'／'+f.items.length+' 件</p>'+(!s.started?'<div class="b3c-control">'+btn('開始排程','data-b3c="start"',true)+'</div>':'')+(s.started&&nextQueueArrival(f,s)!==null?'<div class="b3c-control">'+btn('等到下一隊首 '+seconds(nextQueueArrival(f,s)),'data-b3c="wait"')+'</div>':'')+'<div class="b3c-queues">'+[0,1].map(q=>{const it=available(f,s,q),queued=f.items.filter(x=>x.queue===q);return '<section class="b3c-q"><h4>'+esc(f.queueNames[q])+'</h4><div class="b3c-queue">'+queued.map(x=>{const r=s.records.find(r=>r.id===x.id);return itemCard(f,x,r?'done':it?.id===x.id?'current':'','<small>到 '+seconds(x.arrival)+'<br>截止 '+seconds(x.due)+'<br>最晚送入 '+seconds(x.due-f.slotMs)+'</small>'+(r?'<small>'+(r.correct?'✓ 正確':'× 送錯')+'・完成 '+seconds(r.finished)+'</small>':''));}).join('')+'</div><p class="b3c-qline" data-b3c-queue-status="'+q+'"></p><div class="b3c-q-buttons">'+[0,1].map(side=>btn(side?'送右 →':'← 送左','data-b3c="dispatch" data-queue="'+q+'" data-side="'+side+'"',true)).join('')+'</div></section>';}).join('')+'</div>';}
function drawRecord(f,which,s){const data=f[which];return '<div class="b3c-record-frame">'+heading(which==='before'?'先前記錄':s.side?'後記錄・側視':'後記錄')+'<div class="b3c-grid" style="--cols:'+f.cols+'">'+Array.from({length:f.rows*f.cols},(_,i)=>{const a=data.find(x=>x.pos===i),coord=(Math.floor(i/f.cols)+1)+'-'+(i%f.cols+1);if(!a)return '<div class="b3c-obj blank"><span class="coord">'+coord+'</span><small>空</small></div>';if(which==='after'&&!s.side&&f.occluded.includes(a.id))return '<div class="b3c-obj shadow"><span class="coord">'+coord+'</span><b>遮板</b><small>可看側記錄</small></div>';return '<div class="b3c-obj"><span class="coord">'+coord+'</span><b>'+esc(a.id)+' '+esc(a.name)+'</b><span class="sign">'+arrow[a.facing]+'</span><small>朝'+dirName[a.facing]+'／'+esc(({晶:'◇',銅:'◎',木:'▤',鐵:'▧'}[a.material]??'')+' '+a.material)+'</small></div>';}).join('')+'</div></div>';}
function diffView(f,s){return '<div class="b3c-control">'+['both','before','after'].map((v,i)=>btn(['並排比較','只看先前','只看後來'][i],'data-b3c="frame" data-frame="'+v+'" aria-pressed="'+(s.frame===v)+'"')).join('')+btn(s.side?'切回一般記錄':'查看側記錄','data-b3c="side" aria-pressed="'+s.side+'"')+'</div><div class="b3c-records">'+(s.frame!=='after'?drawRecord(f,'before',s):'')+(s.frame!=='before'?drawRecord(f,'after',s):'')+'</div><p class="b3c-meta">標記 <strong>'+s.selected.length+'／'+diffSet(f).length+'</strong> 項；相同物件用字母辨識。點選後可取消。</p><div class="b3c-marktable">'+f.before.map(x=>'<div class="b3c-row"><span class="b3c-row-label">'+esc(x.id+' '+x.name)+'</span>'+Object.keys(attrName).map(a=>btn(attrName[a],'data-b3c="mark" data-id="'+x.id+'" data-attr="'+a+'" aria-pressed="'+s.selected.includes(x.id+':'+a)+'"')).join('')+'</div>').join('')+'</div><div class="b3c-control">'+btn('確認變動','data-b3c="submit"',true)+'</div>';}
function assignmentView(roles,objects,marks,s){
 return '<div class="b3c-assign">'+roles.map((r,i)=>'<div class="b3c-row" style="--n:'+objects.length+'"><span class="b3c-row-label">'+esc(r)+(s.assign[i]===null?'（待配）':'')+'</span>'+objects.map((obj,j)=>btn((marks?.[j]?'<span class="b3c-mark">'+esc(marks[j])+'</span> ':'')+esc(obj),'data-b3c="assign" data-role="'+i+'" data-object="'+j+'" aria-pressed="'+(s.assign[i]===j)+'"')).join('')+'</div>').join('')+'</div>';
}
const tokenKey=(f,t)=>['m7','q2','r8','n4'][f.tracks.indexOf(t)];
function trackSVG(f,s){const station=Array.from({length:f.tracks.length},(_,i)=>f.tracks.find(t=>t.end===i).path.at(-1));return '<svg class="b3c-track" viewBox="0 0 400 280" aria-label="原始連續移動記錄"><defs><pattern id="trail-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#dae6d91e" stroke-width="1"/></pattern></defs><rect width="400" height="280" rx="12" fill="url(#trail-grid)"/><text x="20" y="16">起點</text><text x="340" y="16">終點</text>'+station.map(([x,y],i)=>'<rect x="'+(x-20)+'" y="'+(y-20)+'" width="40" height="40" rx="8" fill="#e4c98133" stroke="#e9ce85"/><text x="'+x+'" y="'+(y+35)+'" text-anchor="middle">終點'+(i+1)+'</text>').join('')+f.tracks.slice().sort((a,b)=>a.layer-b.layer).map(t=>{const [x,y]=trackPosition(t,s.playhead),opaque=tokenKey(f,t),shape=f.skin==='ghost'?'<path d="M-7 -7H-1V-2H7V4H-7Z M-5 4V8 M5 4V8 M-7 -7V4" fill="#e9d7ac" stroke="#fff2c7" stroke-width="1.2" stroke-linecap="round"/>':'<path d="M-9 -2 -4 -10 5 -8 10 1 3 9 -5 7Z" fill="#f4d79f" stroke="#fff1cd" stroke-width="1"/><path d="M-4 -10 1 0 10 1 M1 0 -5 7 M1 0 3 9" fill="none" stroke="#9b7540" stroke-width=".8"/>';return '<g class="token" data-token="'+opaque+'" transform="translate('+x+' '+y+')"><circle r="15" fill="'+(t.layer?'#a16c43':'#476a82')+'" class="'+(t.layer?'layer-upper':'layer-lower')+'"/>'+shape+'<text text-anchor="middle" y="-20" data-track-label="'+opaque+'">'+(s.playhead<=.08?t.id:'')+'</text><text text-anchor="middle" y="24" fill="#fff" style="paint-order:stroke;stroke:#26343e;stroke-width:2;font-size:10px">'+(t.layer?'上':'下')+'</text></g>';}).join('')+'</svg>';}
function trackView(f,s){return trackSVG(f,s)+'<div class="b3c-legend">上＝上層實線框　下＝下層虛線框　姓名僅起點可見</div><div class="b3c-track-controls">'+btn(s.playing?'暫停記錄':'播放記錄','data-b3c="'+(s.playing?'stop':'play')+'"',true)+btn('回起點','data-b3c="seek" data-head="0"')+btn('前一格','data-b3c="step" data-d="-0.08"')+btn('後一格','data-b3c="step" data-d="0.08"')+'<input type="range" min="0" max="100" step="1" value="'+Math.round(s.playhead*100)+'" data-b3c-range aria-label="記錄進度"><span data-b3c-track-time>'+Math.round(s.playhead*100)+'%</span></div>'+heading('將姓名配回終點')+assignmentView(Array.from({length:f.tracks.length},(_,i)=>'終點 '+(i+1)),f.tracks.map(x=>x.id),null,s)+'<div class="b3c-control">'+btn('確認身份','data-b3c="submit"',true)+'</div>';}
function proofCards(f,rows,checks,label){return rows.length?heading(label)+'<div class="b3c-proofcards">'+rows.map((q,i)=>{const check=checks[i];return '<div class="b3c-proof '+(check===true?'ok':check===false?'bad':'')+'"><b>'+esc(f.people[q.role])+' '+(q.equal?'＝':'≠')+' <span class="b3c-mark">'+esc(f.marks[q.object])+'</span> '+esc(f.objects[q.object])+'</b><small>第 '+(i+1)+' 條 '+(check===null?'（尚未配對）':check?(label.startsWith('證詞')?'✓ 目前推測為真':'✓ 目前符合'):(label.startsWith('證詞')?'× 目前推測為假':'× 目前不符'))+'</small></div>';}).join('')+'</div>':'';}
function proofView(f,s){const e=puzzleChecks(f,s.assign);return proofCards(f,f.proofs,e.proofs,'公開實物證據・全部必真')+proofCards(f,f.statements??[],e.statements,'證詞・恰有 '+f.trueCount+' 句真')+(f.mode==='testimony'?'<p class="b3c-meta">目前推測為真 <strong>'+e.trueCount+'／'+f.trueCount+'</strong> 句，未定 '+e.statements.filter(v=>v===null).length+' 句；必須配滿才能確認。</p>':'')+heading('人物與圖牌的一對一配對')+assignmentView(f.people,f.objects,f.marks,s)+'<div class="b3c-control">'+btn('確認所有圖牌','data-b3c="submit"',true)+'</div>';}
function mount(key,{container,onResult=()=>{},onReset=()=>{},playSound=()=>{},config}){
 const f=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config}),el=document.createElement('section');el.className='b3c '+f.skin;el.innerHTML='<style>'+css+'</style><p class="b3c-intro">'+esc(f.intro)+'</p><div class="b3c-shell"><div class="b3c-msg" role="status" aria-live="polite"></div><div class="b3c-game"></div><p class="b3c-paused" hidden>已暫停，恢復後繼續原局。</p><div class="b3c-control"><button type="button" class="b3c-button" data-action="pause">暫停</button><button type="button" class="b3c-button" data-action="reset">免費重試</button></div></div>';container.append(el);
 const query=q=>el.querySelector(q),root=query('.b3c-game');let disposed=false,announced=false,startAt=null,raf=0,lastTick=-1,lastSignature='',lastFeedback='';
 function signature(s){if(f.mode==='timed')return JSON.stringify([s.started,s.now,s.pending?.id,s.records,s.activeQueue,s.switches,s.status,s.paused]);if(f.mode==='track')return JSON.stringify([s.assign,s.playing,s.status,s.paused]);return JSON.stringify([s.moves,s.rejected,s.status,s.paused,s.frame,s.side,s.selected,s.assign,s.rule,s.index,s.records,s.switches,s.error]);}
 function render(s){
  if(disposed||s.status==='idle')return;const complete=s.status==='complete',mode=f.mode;
  const msg=query('.b3c-msg'),feedback=s.feedback||({sort:'先看目前規則、隊列、通道容量與★件。',timed:'先看兩隊規則及公開時窗，再按開始排程；思考不走表。',diff:'對照同一字母物件，選擇真正變更的屬性。',track:'先在起點認出物件姓名，再按播放追蹤。',proof:'依公開圖證選擇圖牌；每個人須配不同一張。',testimony:'依實物及恰定真數，嘗試人物圖牌配對。'}[mode]);
  if(feedback!==lastFeedback){msg.textContent=feedback;lastFeedback=feedback;}msg.classList.toggle('error',s.error);
  const sig=signature(s);if(sig!==lastSignature){
   lastSignature=sig;const focused=document.activeElement&&root.contains(document.activeElement)?document.activeElement.dataset:null;
   root.innerHTML=mode==='sort'?sortView(f,s):mode==='timed'?timedStructure(f,s):mode==='diff'?diffView(f,s):mode==='track'?trackView(f,s):proofView(f,s);
   if(focused?.b3c){const found=[...root.querySelectorAll('button')].find(b=>Object.keys(focused).every(k=>b.dataset[k]===focused[k]));if(found&&!complete&&!s.paused)found.focus({preventScroll:true});}
  }
  if(mode==='timed'&&s.started){
   query('[data-b3c-timeline]').innerHTML=timeline(f,s);
   query('[data-b3c-clock]').textContent='排程時間 '+seconds(s.now);
   query('[data-b3c-slot]').textContent=s.pending?'截止已過・未完成 '+s.pending.id:s.records.length?'上一件 '+s.records.at(-1).id+' 已於 '+seconds(s.records.at(-1).finished)+' 完成・驗貨台空閒。':'驗貨台空閒。';
   for(const q of [0,1]){const it=available(f,s,q),v=query('[data-b3c-queue-status="'+q+'"]');v.textContent=it?it.arrival>s.now?it.id+' 尚未到達・剩 '+seconds(it.arrival-s.now):it.id+' 截止尚餘 '+seconds(it.due-s.now)+'；最晚 '+seconds(it.due-f.slotMs)+' 送入'+(s.now>it.due-f.slotMs?'（已過最晚送入時間）':''):'本隊目前無待送貨件';}
  }
  if(mode==='track'){const input=query('[data-b3c-range]');if(input&&document.activeElement!==input)input.value=Math.round(s.playhead*100);query('[data-b3c-track-time]').textContent=Math.round(s.playhead*100)+'%';for(const t of f.tracks){const xy=trackPosition(t,s.playhead);query('[data-token="'+tokenKey(f,t)+'"]').setAttribute('transform','translate('+xy.join(' ')+')');query('[data-track-label="'+tokenKey(f,t)+'"]').textContent=s.playhead<=.08?t.id:'';}}
  // Busy and not-yet-arrived buttons remain operable to explain rejection. Terminals pause input only.
  for(const b of root.querySelectorAll('button,input'))if(complete||s.paused)b.disabled=true;else if(!(mode==='sort'&&b.dataset.b3c==='switch'&&s.switches>=f.switchLimit))b.disabled=false;
  query('.b3c-paused').hidden=!s.paused;query('[data-action=pause]').textContent=s.paused?'繼續':'暫停';query('[data-action=pause]').disabled=complete;
  el.classList.toggle('b3c-success',complete&&s.result.success);
  if(complete&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({success:s.result.success,gameId:key.split('-')[0],versionId:key.split(':')[0],academyId:key.split(':')[1],moves:s.moves});}
 }
 const session=createSession({prototype:makePrototype(key,f),context:{gameplayId:key.split('-')[0],versionId:key.split(':')[0],academyId:key.split(':')[1],fixtureId:key},onChange:render});
 function dispatch(a){const before=session.getState();if(!session.dispatch(a))return;const after=session.getState();if(after.status!=='complete'&&a.type!=='tick')playSound(after.error?'error':'interaction');}
 function reset(){onReset();announced=false;startAt=null;lastFeedback='';lastSignature='';lastTick=-1;session.reset();ensureTick();}
 function elapsed(){const t=session.getState().elapsedMs;return f.mode==='timed'?Math.max(0,t-(startAt??t)):t;}
 session.listen(el,'click',event=>{const b=event.target.closest('button');if(!b||!el.contains(b))return;const d=b.dataset;
  if(d.action==='reset'){reset();return;}if(d.action==='pause'){session.getState().paused?session.resume():session.pause();return;}
  const type=d.b3c;if(!type)return;
  if(type==='start'){startAt=session.getState().elapsedMs;dispatch({type});}
  else if(type==='dispatch')dispatch({type,queue:Number(d.queue),side:Number(d.side)});
  else if(type==='wait')dispatch({type});
  else if(type==='sort')dispatch({type,side:Number(d.side)});
  else if(type==='switch'||type==='submit'||type==='stop')dispatch({type});
  else if(type==='side')dispatch({type,value:!session.getState().side});
  else if(type==='frame')dispatch({type,frame:d.frame});
  else if(type==='mark')dispatch({type,id:d.id,attr:d.attr});
  else if(type==='assign')dispatch({type,role:Number(d.role),object:Number(d.object)});
  else if(type==='play')dispatch({type,now:elapsed()});
  else if(type==='seek')dispatch({type,head:Number(d.head)});
  else if(type==='step')dispatch({type:'seek',head:Math.max(0,Math.min(1,session.getState().playhead+Number(d.d)))});
 });
 session.listen(el,'input',e=>{if(e.target.matches('[data-b3c-range]'))dispatch({type:'seek',head:Number(e.target.value)/100});});
 function ensureTick(){if(!disposed&&!raf&&f.mode==='track'&&session.getState().status==='active')raf=requestAnimationFrame(tick);}
 function tick(){raf=0;if(disposed)return;const s=session.getState(),t=elapsed();if(s.status==='active'&&!s.paused){if(f.mode==='track'&&s.playing)dispatch({type:'tick',now:t});}ensureTick();}
 session.start();session.bindFocus(document,window);ensureTick();
 return {dispose(){disposed=true;cancelAnimationFrame(raf);session.leave();el.remove();},reset,getState:session.getState};
}
function descriptor(id,name,vers){return {id,name,versions:vers.map(([v,n])=>({id:v,name:n,themes:Object.keys(fixtures).filter(k=>k.startsWith(v+':')).map(k=>({academyId:k.split(':')[1],label:fixtures[k].label,playerGuide:guide(fixtures[k])}))})),resolveConfig,mount:o=>mount(o.versionId+':'+o.academyId,o)};}
export const games=[
 descriptor('C52','轉規分類',[['C52-1','可自定步調的有限切規'],['C52-2','逐件情境雙隊列']]),
 descriptor('C58','微跡辨變',[['C58-1','前後狀態差異'],['C58-2','交會身份追蹤']]),
 descriptor('C70','印記一致',[['C70-1','圖證對照'],['C70-2','有限真假證詞']])
];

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
