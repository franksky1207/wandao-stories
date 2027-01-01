import {clonePlainConfig} from '../shared/external-config.mjs';
// 1R-A: finite local models. No solution paths or M11 witness in player runtime.
const W=7,H=5,DIRS=Object.freeze([{x:1,y:0,name:'右',arrow:'→'},{x:0,y:1,name:'下',arrow:'↓'},{x:-1,y:0,name:'左',arrow:'←'},{x:0,y:-1,name:'上',arrow:'↑'}]);
const point=(x,y)=>({x,y}), key=p=>p.x+','+p.y, copy=x=>JSON.parse(JSON.stringify(x)), same=(a,b)=>a.x===b.x&&a.y===b.y, inside=p=>p.x>=0&&p.x<W&&p.y>=0&&p.y<H;
const distance=(p,a)=>Math.hypot(p.x-a.x,p.y-a.y);
const cfg=(x,y,dir)=>({x,y,dir}), equalCfg=(a,b)=>same(a,b)&&a.dir===b.dir;
const guide=(goal,controls,success,failure,hint)=>({goal,controls,success,failure,hint});
const flowThemes={
 '21':{version:'C37-1',label:'鍊金學院｜雙滴結殼',mode:'deposit',headline:'鑄出不漏的雙珠殼',colors:['#ffce9a','#9be1be'],badge:'鍊金・雙滴結殼',playerGuide:guide('把兩股液滴引到金框裡，做出兩個各2層的厚殼和一小段橋。','點甲或乙滴管，再用箭頭將它移一格，或轉向90°。兩支都調好後，按「放出一拍」各滴一次；兩滴同時到達同一格才會增加一層。','兩個厚殼框各2層；兩個小框任選一個只築1層。只有這三格可成殼，不可兩個小框都做。','每支只有6滴。殼若長錯格、超過所需層數、或兩個小框都築起，就失敗；用完仍未完成也失敗。','每滴走一格的速度相同。查看本拍預覽：會不會同時到交點？交點有需要增加一層嗎？尚未放出前可自由改回。')},
 '22':{version:'C37-2',label:'魔法學院｜淺盤帶航',mode:'water',headline:'雙水口引小舟返港',colors:['#7be2fd','#f7d398'],badge:'魔法・淺盤帶航',playerGuide:guide('用兩股水把小舟推過金色水門，再送到港灣；不要撞紅色淺石。','選甲或乙水口，在提供的位置和流向中點選，或直接點盤上標有箭頭的插口。按「放出一拍」才會用水；只有兩股水都碰到舟，舟才會移動。','小舟先到水門，再到港灣；不可撞到紅色淺石。','每邊只有6份水；兩水口合計可更換位置或方向5次。撞淺石、或耗盡水還沒返港就失敗。','看本拍箭頭與小舟所在格：如果只有一股水碰到舟，或推力互相抵銷，小舟就不會動。尚未放水可改回，不扣水或更換次數。')},
 '07':{version:'C37-2',label:'氣象學院｜空心糕碎屑',mode:'wind',headline:'分送糕屑，保住脆片',colors:['#9ae9d9','#f1d397'],badge:'氣象・風圈分送',playerGuide:guide('把1、2號糕屑吹進左盤，3、4號吹進右盤，5號脆片吹進上方盒子，且至少有一次由兩股同方向的風一起推。','選甲或乙風圈、插口和箭頭方向。放出一拍會消耗一份風；在圈內的糕屑會被風吹動。兩股相反的風相遇時，中間互相抵銷，靠哪邊較近就往那股風的方向走。','五枚糕屑到各自的盒中；5號脆片曾受兩股同方向的風一起推，才可安全入上盒。','每圈只有4拍風、合計4次換位或改向。送進錯盤、脆片未受雙風合推就入盒、或耗盡還沒送完，都要重試。','先查看五枚糕屑的位置和各自的目的地，再比較每拍會被推往哪裡；要保住脆片，需要讓它至少一次位於兩圈的共同風向。')}
};
const linkThemes={
 '35':{version:'C38-1',label:'表演學院｜長耳怪偶',mode:'ears',headline:'幫長耳怪掛好兩個吊環',badge:'表演・長耳布偶',playerGuide:guide('讓布偶的左右耳尖各掛住吊環，最後把布偶中央的橫桿固定。','點左、右耳繩的「拉長」或「收回」，一次一格。兩耳共用3格繩；一邊拉得太長，另一邊會被迫縮短。耳尖碰到吊環會掛上，縮到0格就會掉下。','左右兩環同時掛好；左右繩長相等、各至少1格，還要剩至少1格未用，才能固定橫桿。','拉錯可以再調。沒掛好、沒平衡或沒留繩時，固定鍵不會成功；不扣次數、不限時間。','查看左右耳尖、吊環與剩餘繩量。調整一邊時記得另一邊可能跟著縮；掛好以後仍可調整，但別讓已掛的耳繩縮成零。')},
 '23':{version:'C38-2',label:'建築學院｜桌棚連桿',mode:'awning',headline:'替兩杯茶遮雨、讓出走道',badge:'建築・桌棚機關',playerGuide:guide('讓第1、3片棚翼完全蓋住茶杯，第2、4片棚翼完全縮回，露出走道。','三條連桿分別連著相鄰的兩片棚翼。按「左端收回」或「左端伸出」每次移一格：第1、3桿兩端同向；第2桿一伸一收。任一端碰到極限，兩端都不動。','第1、3翼伸到2格，第2、4翼收至0格，四個條件同時達成。','若連桿碰到上下限，不會移動或失敗；可以調另一條連桿，不限時間與步數。','比較每翼現在的位置和目標，看看哪條連桿會同時牽動哪兩翼。兩端其中一翼卡住時，先思考能否用其他桿挪出空間。')},
 '09':{version:'C38-2',label:'醫學學院｜紙手指',mode:'finger',headline:'紙手壓印，空出兩條縫',badge:'醫學・紙手工位',playerGuide:guide('讓第2、4節紙手同時壓住兩個印模，第1、3節收回，露出兩道紙頁。','點三條相鄰拉索的「左端收回」或「左端伸出」，每次移一格。中間那條會令兩端反向；兩側拉索令兩端同向。第1、3節最多伸1格，第2、4節最多2格。','第2、4節各伸到2格，第1、3節收至0格，四個目標同時達成。','任一節碰到極限，整對都不移動；可反覆調整，不扣分、不限步數。','看每節目前距離印模或留白有多遠。拉索是成對移動，不是直接控制單節；一端卡住時，考慮其他拉索能不能先挪開。')}
};
flowThemes['21'].playerGuide.demo='例如先點乙，再點旋轉鈕。圖上箭頭立即改向；只要未按放出，還能改回原位，不會扣一滴。';
flowThemes['22'].playerGuide.demo='例如選一個新插口，盤面會立即顯示該股水所經的格子；此時小舟不會自行移動，只有按放出才實際消耗材料。';
flowThemes['07'].playerGuide.demo='例如先轉動一圈，圈內小箭頭會一起改向。沒有覆蓋到的糕屑不會被那圈風吹動；可查看本拍預覽再決定。';
linkThemes['35'].playerGuide.demo='例如拉長左耳繩一格，立即看到左側長度、耳尖位置與剩餘繩量的變化；仍可收回，不會扣操作次數。';
linkThemes['23'].playerGuide.demo='例如點任一桿的左端伸出，旁邊的棚翼也可能跟著伸或縮；箭頭方向和文字指出兩片棚翼的實際連動。';
linkThemes['09'].playerGuide.demo='例如任一端已伸到自己的上限，再要求它伸出就會被擋住；同一條拉索的另一端也完全不動。';
export const themeCatalog=Object.freeze({flow:flowThemes,link:linkThemes});
const start={
 '21':[cfg(0,2,0),cfg(2,0,1)],
 '22':[cfg(2,0,1),cfg(0,2,0)],
 '07':[cfg(1,2,2),cfg(5,2,0)]
};
const sockets={
 '22':[[cfg(2,0,1),cfg(3,0,1),cfg(3,4,0),cfg(2,3,0),cfg(4,0,1)],[cfg(0,2,0),cfg(0,3,0),cfg(0,4,0)]],
 '07':[[point(1,2),point(2,2),point(2,1)],[point(5,2),point(4,2),point(4,1)]].map(p=>p.flatMap(q=>DIRS.map((_,d)=>cfg(q.x,q.y,d))))
};
// Board configuration externalises player-controlled initial positions and
// legal sockets/particles. Geometry and mode success rules remain unchanged.
function exactKeys(o,keys){return o&&Object.keys(o).every(k=>keys.includes(k))&&keys.every(k=>Object.hasOwn(o,k))}
function validPoint(p){return exactKeys(p,['x','y'])&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&inside(p)}
function validSource(p){return exactKeys(p,['x','y','dir'])&&validPoint({x:p.x,y:p.y})&&Number.isInteger(p.dir)&&p.dir>=0&&p.dir<4}
function configTemplate(versionId,academyId,config,dict){
 const from=config?.templateAcademyId??academyId,t=dict[from];
 if(!t||t.version!==versionId)throw Error('非法外部題型模板');
 return from;
}
export function flowExternalConfig({versionId,academyId,config}){
 const v=clonePlainConfig(config),template=configTemplate(versionId,academyId,v,flowThemes),mode=flowThemes[template].mode;
 const allowedKeys=mode==='deposit'?['templateAcademyId','sources']:['templateAcademyId','sources','sockets','particles'];
 if(!Object.keys(v).every(k=>allowedKeys.includes(k))||!Array.isArray(v.sources)||v.sources.length!==2||!v.sources.every(validSource))throw Error('流場起點不合法');
 if(mode!=='deposit'){
  if(!Array.isArray(v.sockets)||v.sockets.length!==2||!v.sockets.every((list,i)=>Array.isArray(list)&&list.length>0&&list.length<=28&&list.every(validSource)&&new Set(list.map(q=>q.x+','+q.y+','+q.dir)).size===list.length&&list.some(q=>equalCfg(q,v.sources[i]))))throw Error('流場插口不合法');
  if(mode==='wind'&&v.sockets.some(list=>list.some(p=>DIRS.some((_,d)=>!list.some(q=>same(p,q)&&q.dir===d)))))throw Error('風圈每個插口須有四個方向');
  if(!Array.isArray(v.particles)||v.particles.length!==(mode==='wind'?5:1)||!v.particles.every(validPoint)||new Set(v.particles.map(key)).size!==v.particles.length||v.particles.some(p=>mode==='wind'?tray(p)!==null:['3,3','4,2','5,4'].includes(key(p))))throw Error('流場載體起點不合法');
 }
 return {...v,templateAcademyId:template};
}
export function newFlow(academyId,config){
 const template=config?.templateAcademyId??academyId,t=flowThemes[template];if(!t)throw Error('未實作流場題材');
 const v=config===undefined?null:flowExternalConfig({versionId:t.version,academyId,config});
 const particles=v?.particles?v.particles.map((p,id)=>({id,...p,held:false,combined:false,trace:[]})):t.mode==='wind'?[[1,1],[2,2],[4,2],[5,1],[3,2]].map(([x,y],id)=>({id,x,y,held:false,combined:false,trace:[]})):t.mode==='water'?[{id:0,x:2,y:2,held:false,trace:[]}]:[];
 const c=v?.sources??start[template];
 return {id:'C37',versionId:t.version,academyId,templateAcademyId:template,boardSockets:copy(v?.sockets??sockets[template]??[]),mode:t.mode,status:'active',result:null,tick:0,maxTicks:t.mode==='wind'?4:6,selected:0,dirs:c.map(x=>x.dir),anchors:c.map(x=>point(x.x,x.y)),previous:copy(c),remaining:Array(2).fill(t.mode==='wind'?4:6),budget:t.mode==='wind'?4:t.mode==='water'?5:null,particles,deposits:{},heldCount:0,visitedGate:false,feedback:'先選甲或乙，就能調整位置與方向。看目前目標和本拍預覽，再按放出一拍。',junction:null};
}
function current(s,i){return cfg(s.anchors[i].x,s.anchors[i].y,s.dirs[i])}
export function ray(anchor,dir,range=6){
 const d=DIRS[dir],out=[];
 for(let i=0;i<=range;i++){const p=point(anchor.x+i*d.x,anchor.y+i*d.y);if(!inside(p))break;out.push({...p,arrival:i});}
 return out;
}
export function coverage(s,index,p){return s.remaining[index]>0&&(s.mode==='wind'?distance(p,s.anchors[index])<=2.01:ray(s.anchors[index],s.dirs[index]).some(q=>same(q,p)));}
export function forces(s,p){
 const active=[0,1].filter(i=>coverage(s,i,p));let x=active.reduce((n,i)=>n+DIRS[s.dirs[i]].x,0),y=active.reduce((n,i)=>n+DIRS[s.dirs[i]].y,0),split=false;
 if(s.mode==='wind'&&active.length===2&&!x&&!y){const a=distance(p,s.anchors[0]),b=distance(p,s.anchors[1]);if(Math.abs(a-b)>1e-7){const d=DIRS[s.dirs[a<b?0:1]];x=d.x;y=d.y;split=true;}}
 return {x,y,active,split};
}
export function simultaneousJunction(s){
 if(s.remaining.some(n=>n<=0)||s.dirs[0]%2===s.dirs[1]%2)return [];
 const a=ray(s.anchors[0],s.dirs[0]),b=ray(s.anchors[1],s.dirs[1]);
 return a.filter(p=>b.some(q=>same(p,q)&&p.arrival===q.arrival)).slice(0,1);
}
function allowed(s,i,c){
 if(!inside(c)||!Number.isInteger(c.x)||!Number.isInteger(c.y)||!Number.isInteger(c.dir)||!DIRS[c.dir])return false;
 if(s.mode==='deposit'){
  const p=s.previous[i],m=Math.abs(p.x-c.x)+Math.abs(p.y-c.y),d=Math.min(Math.abs(p.dir-c.dir),4-Math.abs(p.dir-c.dir));
  return m+d<=1;
 }
 return s.boardSockets[i].some(q=>equalCfg(q,c));
}
const outcome=(s,success,message)=>({...s,status:'complete',result:{success,reason:message},feedback:message});
const targetThickness={'2,2':2,'3,3':2,'3,2':1,'2,3':1};
function finishedDeposit(s){return s.deposits['2,2']===2&&s.deposits['3,3']===2&&((s.deposits['3,2']===1)!==(s.deposits['2,3']===1));}
function tray(p){return p.x===0?'left':p.x===6?'right':p.x===3&&p.y===0?'top':null}
function wanted(p){return p.id<=1?'left':p.id<=3?'right':'top'}
const where=p=>"第"+(p.y+1)+"列、第"+(p.x+1)+"欄";
const trayName=k=>({left:"左盤",right:"右盤",top:"上方盒"})[k]??"尚未入盤";
function activeMotion(s,p){
 const f=forces(s,p),next=point(p.x+Math.sign(f.x),p.y+Math.sign(f.y));
 return {f,next,moves:inside(next)&&!same(p,next)&&(s.mode==='wind'?f.active.length>0:f.active.length===2)};
}
export function flowChecks(s){
 if(s.mode==='deposit'){
   const thick=['2,2','3,3'].map((k,i)=>({ok:s.deposits[k]===2,text:(i===0?"左上":"右下")+"厚殼 "+(s.deposits[k]??0)+"／2層"}));
   const bridge=(s.deposits['3,2']===1)!==(s.deposits['2,3']===1);
   return [...thick,{ok:bridge,text:"小橋僅一格一層（右上 "+(s.deposits['3,2']??0)+"、左下 "+(s.deposits['2,3']??0)+"）"},{ok:Object.entries(s.deposits).every(([k,v])=>targetThickness[k]&&v<=targetThickness[k]),text:"沒有在錯格結殼或超厚"}];
 }
 if(s.mode==='water')return [{ok:s.visitedGate,text:"已經過金色水門"},{ok:key(s.particles[0])==='5,4',text:"已抵達港灣"},{ok:key(s.particles[0])!=='4,2',text:"沒有碰撞紅色淺石"}];
 return s.particles.map(p=>({ok:p.held&&tray(p)===wanted(p)&&(p.id!==4||p.combined),text:(p.id===4?"5號脆片":(p.id+1)+"號糕屑")+" → "+trayName(wanted(p))+"："+(p.held?trayName(tray(p)):where(p))+(p.id===4?"（"+(p.combined?"曾受雙風合推":"尚缺雙風合推")+"）":"")}));
}
function forecast(s){
 if(s.status!=='active')return [];
 if(s.mode==='deposit'){const hit=simultaneousJunction(s)[0];return [hit?"兩滴會同時到達 "+where(hit)+"，若放出會在那格加一層。":"兩滴到達交點時間不同或沒有交點；這拍不會結殼。"];}
 return s.particles.filter(p=>!p.held).map(p=>{
 const {f,next,moves}=activeMotion(s,p),name=s.mode==='water'?"小舟":(p.id+1)+"號";
 return name+"："+f.active.length+" 股"+(s.mode==='water'?"水":"風")+"碰到，"+(moves?"若放出會往"+where(next):(f.active.length===2&&!f.x&&!f.y?"兩股方向相反、停在原處":"留在原處"))+"。";
 });
}
export function flowReduce(state,action){
 if(state.status!=='active')return state;
 const s=copy(state);
 if(action.type==='select'){if([0,1].includes(action.source))s.selected=action.source;return s;}
 if(action.type==='configure'||action.type==='turn'||action.type==='anchor'){
  const i=action.source??s.selected;if(![0,1].includes(i))return state;
  const old=current(s,i),c=action.type==='configure'?action.config:action.type==='turn'?cfg(old.x,old.y,action.dir):cfg(action.x,action.y,old.dir);
  if(!c||!allowed(s,i,c)){s.feedback=(i?'乙':'甲')+(s.mode==='deposit'?"滴管本拍只可原地、移一格或轉90度；不能同時移動和轉向。":"目前選的位置或方向不是可用插口；請點舞臺上有箭頭的插口或右側按鈕。")+" 尚未消耗任何材料。";return s;}
  const pending=[0,1].filter(j=>!equalCfg(j===i?c:current(s,j),s.previous[j])).length;
  if(s.budget!==null&&pending>s.budget){s.feedback='本拍需要換位或改向 '+pending+' 次，但只剩 '+s.budget+' 次。可先把尚未放出的設定還原，不會耗料。';return s;}
  s.anchors[i]=point(c.x,c.y);s.dirs[i]=c.dir;s.feedback=(i?'乙':'甲')+'已調到 '+where(c)+'，方向'+DIRS[c.dir].name+'。尚未放出，可以改回，不會先耗材料。';return s;
 }
 if(action.type!=='step')return state;
 const cost=[0,1].filter(i=>!equalCfg(current(s,i),s.previous[i])).length;
 if(s.budget!==null)s.budget-=cost;
 s.previous=[0,1].map(i=>current(s,i));s.tick++;
 if(s.mode==='deposit'){
  const js=simultaneousJunction(s);s.junction=js;
  for(const p of js){const k=key(p);s.deposits[k]=(s.deposits[k]??0)+1;}
  s.feedback=js.length?'兩滴同時到達 '+where(js[0])+'，殼厚增加到 '+s.deposits[key(js[0])]+' 層。':'這一拍兩滴沒有同時到達同一格，材料已各消耗一滴。';
 }else{
  let both=0,cancel=0,split=0,moved=0,singles=0;
  for(const p of s.particles){
   if(p.held)continue;
   const {f,next,moves}=activeMotion(s,p),prev=point(p.x,p.y);
   if(f.active.length===2)both++;if(f.active.length===1)singles++;if(f.active.length===2&&!f.x&&!f.y)cancel++;if(f.split)split++;
   if(moves){
    p.trace=[...p.trace.slice(-5),prev];p.x=next.x;p.y=next.y;moved++;
    if(f.active.length===2&&f.x===DIRS[s.dirs[0]].x*2&&f.y===DIRS[s.dirs[0]].y*2)p.combined=true;
   }
   if(s.mode==='water'&&key(p)==='3,3')s.visitedGate=true;
   if(s.mode==='wind'&&tray(p)){p.held=true;s.heldCount++;}
  }
  s.junction={both,cancel,split,moved,singles};
  s.feedback=s.mode==='wind'?('這拍移動 '+moved+' 枚，已入盤 '+s.heldCount+'／5。'):moved?'合力推動小舟。':cancel?'相反的水流抵消，小舟留在原處。':'水流未同時推到小舟；這一拍已用水。';
 }
 s.remaining=s.remaining.map(x=>x-1);
 if(s.mode==='deposit'){
  const wrong=Object.entries(s.deposits).find(([k,v])=>!targetThickness[k]||v>targetThickness[k]);
  if(wrong){const [x,y]=wrong[0].split(',').map(Number);return outcome(s,false,'第 '+s.tick+' 拍：'+where({x,y})+(!targetThickness[wrong[0]]?'不是任何目的地，卻結出殼。':'已有 '+wrong[1]+' 層，超過所需 '+targetThickness[wrong[0]]+' 層。')+' 殼不能拆回液滴；下次先看本拍交點。免費重試。');}
  if(s.deposits['3,2']&&s.deposits['2,3'])return outcome(s,false,'第 '+s.tick+' 拍：兩個小橋都結殼了，但只能選其中一個。下次注意已築起的橋，免費重試。');
  if(finishedDeposit(s))return outcome(s,true,'兩座厚殼與一段連橋已成形！');
 }else if(s.mode==='water'){
  const p=s.particles[0];if(key(p)==='4,2')return outcome(s,false,'第 '+s.tick+' 拍：小舟撞上 '+where(p)+' 的紅色淺石，擱淺了。下次可先看兩股水的共同方向，再放出。免費重試。');
  if(key(p)==='5,4'&&s.visitedGate)return outcome(s,true,'小舟經過水門，安全返港！');
 }else{
  const wrong=s.particles.find(p=>p.held&&tray(p)!==wanted(p));if(wrong)return outcome(s,false,'第 '+s.tick+' 拍：'+(wrong.id+1)+'號糕屑進了'+trayName(tray(wrong))+'，應該到'+trayName(wanted(wrong))+'。入盤後無法拿回；下次先看它這拍會往哪裡移動。免費重試。');
  if(s.particles[4].held&&!s.particles[4].combined)return outcome(s,false,'第 '+s.tick+' 拍：5號脆片已進上方盒，但未曾被兩股同方向的風合推，所以不算安全。下次先讓它真正受到雙風合推。免費重試。');
  if(s.particles.every(p=>p.held)&&s.particles[4].combined)return outcome(s,true,'五枚糕屑都分送正確，脆片完整！');
 }
 if(s.tick>=s.maxTicks)return outcome(s,false,'第 '+s.tick+' 拍後材料已用完。還缺：'+flowChecks(s).filter(c=>!c.ok).map(c=>c.text).join('；')+'。下次先觀察每拍作用，再消耗材料。免費重試。');
 return s;
}
export function linkExternalConfig({versionId,academyId,config}){
 const v=clonePlainConfig(config),template=configTemplate(versionId,academyId,v,linkThemes),mode=linkThemes[template].mode;
 const allowedKeys=mode==='ears'?['templateAcademyId','lengths']:['templateAcademyId','values'];
 if(!Object.keys(v).every(k=>allowedKeys.includes(k)))throw Error('牽引外部配置未知欄位');
 if(mode==='ears'){if(!Array.isArray(v.lengths)||v.lengths.length!==2||!v.lengths.every(x=>Number.isInteger(x)&&x>=0&&x<=3)||v.lengths[0]+v.lengths[1]>3)throw Error('外部耳繩長度不合法');}
 else {const lim=mode==='finger'?[1,2,1,2]:[2,2,2,2];if(!Array.isArray(v.values)||v.values.length!==4||!v.values.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=lim[i])||v.values.every((x,i)=>x===(mode==='finger'?(i%2?2:0):(i%2?0:2))))throw Error('外部連桿初態不合法');}
 return {...v,templateAcademyId:template};
}
export function newLink(academyId,config){
 const template=config?.templateAcademyId??academyId,t=linkThemes[template];if(!t)throw Error('未實作牽引題材');
 const v=config===undefined?null:linkExternalConfig({versionId:t.version,academyId,config});
 return {id:'C38',versionId:t.version,academyId,templateAcademyId:template,mode:t.mode,status:'active',result:null,left:v?.lengths?.[0]??0,right:v?.lengths?.[1]??0,lock:false,hooks:[false,false],values:copy(v?.values??[1,1,1,1]),limits:t.mode==='finger'?[1,2,1,2]:[2,2,2,2],moves:0,feedback:'看目前目標，再按下方的收回或伸出按鈕，觀察哪兩處會一起移動。'};
}
export function linkPose(s){return {pivot:s.lock?0:(s.right-s.left)*9,leftAngle:-46+s.left*22,rightAngle:46-s.right*22,remaining:3-s.left-s.right};}
function earTip(s,i){const p=linkPose(s),side=i?1:-1,a=(i?p.rightAngle:p.leftAngle)*Math.PI/180;return point(350+p.pivot+side*41+Math.sin(a)*94,164-Math.cos(a)*94);}
const ring=[earTip({left:2,right:1,lock:false},0),earTip({left:1,right:2,lock:false},1)];
const edges=[[0,1,1],[1,2,-1],[2,3,1]];
export function mechanismGeometry(s){
 return s.values.map((v,i)=>({extent:v*38,contact:v===2,clear:v===0,limit:s.limits[i]}));
}
export function linkChecks(s){
 if(s.mode==='ears'){
  return [{ok:s.hooks[0],text:"左耳掛好吊環（目前 "+(s.hooks[0]?"已掛":"未掛")+"）"},{ok:s.hooks[1],text:"右耳掛好吊環（目前 "+(s.hooks[1]?"已掛":"未掛")+"）"},{ok:s.left===s.right&&s.left>=1,text:"左右繩長相同且至少一格（目前 "+s.left+"、"+s.right+"）"},{ok:linkPose(s).remaining>=1,text:"至少剩一格繩（目前 "+linkPose(s).remaining+"）"}];
 }
 const g=mechanismGeometry(s),finger=s.mode==='finger';
 return g.map((v,i)=>{const need=finger?i%2===1:i%2===0;return {ok:need?v.contact:v.clear,text:"第"+(i+1)+(finger?"節紙手":"片棚翼")+"："+(need?(finger?"壓住印模":"遮好茶杯"):(finger?"收回露紙頁":"收回露走道"))+"（目前 "+s.values[i]+"／目標 "+(need?2:0)+"）"};});
}
export function linkReduce(state,action){
 if(state.status!=='active')return state;
 const s=copy(state);
 if(s.mode==='ears'){
  if(action.type==='lock'){
   const unmet=linkChecks(s).filter(c=>!c.ok);if(!unmet.length){s.lock=true;return outcome(s,true,'兩環都掛上，中央橫桿已安全固定！');}
   s.feedback='還不能固定：'+unmet.map(c=>c.text).join('；')+'。可繼續調整左右繩長。';return s;
  }
  if(action.type!=='pull'||!['left','right'].includes(action.side)||![-1,1].includes(action.delta))return state;
  const a=action.side,b=a==='left'?'right':'left',q=s[a]+action.delta;
  if(q<0||q>3){s.feedback=(a==='left'?'左':'右')+'耳繩已'+(q<0?'全部收回':'用到3格上限')+'，無法再往這個方向移動。';return s;}
  s[a]=q;s[b]=Math.min(s[b],3-q);s.moves++;
  for(let i=0;i<2;i++){if(s[i?'right':'left']===0)s.hooks[i]=false;else if(distance(earTip(s,i),ring[i])<.001)s.hooks[i]=true;}
  const dropped=state.hooks.map((h,i)=>h&&!s.hooks[i]?(i?'右':'左')+'耳吊環掉下':null).filter(Boolean),newly=s.hooks.map((h,i)=>h&&!state.hooks[i]?(i?'右':'左')+'耳剛掛上吊環':null).filter(Boolean);const changes=[...dropped,...newly,...(s[b]!==state[b]?[(b==='left'?'左':'右')+'耳繩因總長度限制跟著縮短']:[])];s.feedback='左耳繩 '+s.left+'、右耳繩 '+s.right+'；剩下 '+linkPose(s).remaining+' 格。'+(changes.length?changes.join('；')+'。':'');return s;
 }
 if(action.type!=='edge'||!Number.isInteger(action.index)||!edges[action.index]||![-1,1].includes(action.delta))return state;
 const [a,b,m]=edges[action.index],next=[s.values[a]+action.delta,s.values[b]+m*action.delta];
 if(next.some((v,i)=>v<0||v>s.limits[i?b:a])){const blocked=next.map((v,i)=>{const j=i?b:a;return v<0||v>s.limits[j]?'第'+(j+1)+'端已到'+(v<0?'收回的下限0':'伸出的上限'+s.limits[j]):null;}).filter(Boolean);s.feedback='連桿 '+(action.index+1)+'：'+blocked.join('；')+'，所以第'+(a+1)+'與第'+(b+1)+'端都沒有動。可試著調整其他連桿。';return s;}
 s.values[a]=next[0];s.values[b]=next[1];s.moves++;
 const goals=linkChecks(s);
 s.feedback='第'+(a+1)+'端移至 '+s.values[a]+'，第'+(b+1)+'端移至 '+s.values[b]+'。目前完成 '+goals.filter(x=>x.ok).length+'／4 個目標。';
 return goals.every(x=>x.ok)?outcome(s,true,s.mode==='awning'?'兩杯有棚遮雨，兩條走道都保持暢通！':'兩枚印模壓好，兩條留白都保持露出！'):s;
}
const X=x=>94+x*84,Y=y=>64+y*69;
let sceneSequence=0;
function svgDefs(suffix,palette){
 const [a,b]=palette;
 return `<defs>
 <linearGradient id="fboard-${suffix}" x2=".9" y2="1"><stop stop-color="#172d40"/><stop offset=".44" stop-color="#233c49"/><stop offset="1" stop-color="#071724"/></linearGradient>
 <radialGradient id="fglow-${suffix}"><stop stop-color="#faf1c9" stop-opacity=".8"/><stop offset="1" stop-color="#dce3a8" stop-opacity="0"/></radialGradient>
 <linearGradient id="fbrass-${suffix}" x2=".8" y2="1"><stop stop-color="#f7e6aa"/><stop offset=".35" stop-color="#ab8052"/><stop offset=".55" stop-color="#e5c47d"/><stop offset="1" stop-color="#604934"/></linearGradient>
 <linearGradient id="fcloth-${suffix}" x2=".4" y2="1"><stop stop-color="#dc9f92"/><stop offset=".25" stop-color="#934c68"/><stop offset=".8" stop-color="#482b51"/><stop offset="1" stop-color="#251e35"/></linearGradient>
 <linearGradient id="fpaper-${suffix}" x2=".5" y2="1"><stop stop-color="#ffefd8"/><stop offset=".55" stop-color="#e9c8a6"/><stop offset="1" stop-color="#95705d"/></linearGradient>
 <linearGradient id="fsrc0-${suffix}" x2="1" y2="1"><stop stop-color="${a}" stop-opacity=".96"/><stop offset="1" stop-color="#163e51" stop-opacity=".86"/></linearGradient>
 <linearGradient id="fsrc1-${suffix}" x2="1" y2="1"><stop stop-color="${b}" stop-opacity=".96"/><stop offset="1" stop-color="#68452b" stop-opacity=".9"/></linearGradient>
 <pattern id="fpattern-${suffix}" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 11H22M11 0V22" stroke="#e9dab9" opacity=".045"/><circle cx="11" cy="11" r="1.3" fill="#fff" opacity=".06"/></pattern>
 <filter id="fshadow-${suffix}" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#02091a" flood-opacity=".6"/></filter>
 <filter id="fhalo-${suffix}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
}
function skinFrame(n){
 return `<rect x="4" y="4" width="692" height="390" rx="25" fill="url(#fboard-${n})" stroke="#93784a" stroke-width="2"/>
 <rect x="11" y="11" width="678" height="376" rx="20" fill="url(#fpattern-${n})" stroke="#d8b377" stroke-opacity=".34"/>
 <path d="M23 80V28H87M613 28H677V80M23 316V370H87M613 370H677V316" fill="none" stroke="url(#fbrass-${n})" stroke-width="3"/>
 <g fill="#d4b886"><path d="M24 24l5 6-5 6-5-6zm652 0 5 6-5 6-5-6zM24 364l5 6-5 6-5-6zm652 0 5 6-5 6-5-6z"/></g>`;
}
function arrow(x,y,dir,color,width=3,length=28,tip=9){
 const ang=dir*90;
 return `<g transform="translate(${x} ${y}) rotate(${ang})" stroke="${color}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}"><path d="M${-length/2} 0H${length/2}m${-tip} ${-tip*.7}L${length/2} 0 ${length/2-tip} ${tip*.7}"/></g>`;
}
function carrier(s,p,n){
 const x=X(p.x),y=Y(p.y);
 if(p.held){return `<g transform="translate(${x+(p.id%2?8:-8)} ${y})"><circle r="16" fill="#21383d" stroke="#b7dca1" stroke-width="2"/><text fill="#f7e8c8" y="5" text-anchor="middle" font-size="14">${p.id+1}✓</text></g>`;}
 if(s.mode==='water'){
  return `<g transform="translate(${x} ${y})" filter="url(#fshadow-${n})"><ellipse cy="9" rx="22" ry="8" fill="#041e2b" opacity=".52"/><path d="M-20-7 Q0-15 20-7L15 7Q0 14-15 7Z" fill="#a7744b" stroke="#f3d8a1" stroke-width="1.5"/><path d="M-16-7 Q0-13 15-7M-12-1 Q-4-5 11-2M-14 4H13" stroke="#f1d192" stroke-width="2" fill="none"/><path d="M-24 10q8 4 17 0m15 0q9 4 17 0" stroke="#7ed5e8" stroke-width="2" fill="none"/><circle r="4" fill="#fee8ad" stroke="#513f33"/></g>`;
 }
 return `<g transform="translate(${x+(p.id%3-1)*7} ${y+(Math.floor(p.id/3)%3-1)*7}) rotate(${p.id*43})" filter="url(#fshadow-${n})"><path d="M-6-4Q-3-8 1-6L7-2 5 5-2 7-7 2Z" fill="#f3ce8a" stroke="#9a583a" stroke-width="1.4"/><path d="M-3-2L2-3 3 1" stroke="#fff3c7" stroke-width="1.3" opacity=".8"/><text transform="rotate(${-p.id*43})" x="0" y="-13" text-anchor="middle" fill="#fff1c4" stroke="#142633" paint-order="stroke" stroke-width="3" font-size="18">${p.id+1}</text></g>`;
}
function flowSvg(s,n){
 const theme=flowThemes[s.templateAcademyId??s.academyId],[a,b]=theme.colors;
 let h=svgDefs(n,theme.colors)+skinFrame(n);
 // Exact discrete tile layout, subtle enamel marks.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)h+=`<rect x="${X(x)-36}" y="${Y(y)-29}" width="72" height="58" rx="11" fill="#071827" fill-opacity=".32" stroke="#afc5c7" stroke-opacity=".14"/><path d="M${X(x)-27} ${Y(y)}H${X(x)+27}" stroke="#adc0ad" opacity=".055"/>`;
 const targets=[];
 const box=(x,y,label,kind='good')=>{if(label)targets.push({x,y,label,kind});return `<g transform="translate(${X(x)} ${Y(y)})"><rect x="-34" y="-27" width="68" height="54" rx="11" fill="${kind==='danger'?'#6b242c':'#1b514b'}" fill-opacity=".46" stroke="${kind==='danger'?'#ff958d':'#ecd293'}" stroke-width="2.8" stroke-dasharray="${kind==='danger'?'5 3':'0'}"/></g>`;};
 if(s.mode==='deposit'){
 for(const [k,v] of Object.entries(targetThickness)){const [x,y]=k.split(',').map(Number);h+=box(x,y,v===2?'厚殼 ×2':'橋 ×1');}
 }else if(s.mode==='water'){h+=box(3,3,s.visitedGate?'水門✓':'先經水門')+box(5,4,'港灣')+box(4,2,'淺石','danger');}
 else{for(let y=0;y<H;y++){h+=box(0,y,y===2?'左1・2':'');h+=box(6,y,y===2?'右3・4':'');}h+=box(3,0,'脆片5');}
 // Independent source ray/circle and actual field cells. Dash and double rings
 // distinguish both sources without colour reliance.
 s.anchors.forEach((p,i)=>{
 const c=theme.colors[i],d=s.dirs[i],v=DIRS[d],available=s.remaining[i]>0;
 if(s.mode==='wind'){
  h+=`<g opacity="${available?1:.25}"><ellipse cx="${X(p.x)}" cy="${Y(p.y)}" rx="169" ry="139" fill="${c}" fill-opacity=".075" stroke="${c}" stroke-width="2" stroke-dasharray="${i?'4 7':'12 6'}"/>
  <ellipse cx="${X(p.x)}" cy="${Y(p.y)}" rx="161" ry="131" fill="none" stroke="${c}" stroke-opacity=".25" stroke-width="1.5"/></g>`;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(coverage(s,i,point(x,y)))h+=arrow(X(x),Y(y)+(i?9:-9),d,c,2,23,6);
 }else{
  const path=ray(p,d),last=path.at(-1);
  if(last){h+=`<path d="M${X(p.x)} ${Y(p.y)}L${X(last.x)} ${Y(last.y)}" stroke="${c}" stroke-width="21" opacity="${available?.13:.04}" stroke-linecap="round"/>
  <path d="M${X(p.x)} ${Y(p.y)}L${X(last.x)} ${Y(last.y)}" stroke="${c}" stroke-width="3" opacity="${available?.8:.2}" stroke-dasharray="${i?'4 9':'14 8'}" stroke-linecap="round"/>`;
  if(available)path.slice(1).forEach(q=>{h+=arrow(X(q.x)+v.y*(i?-9:9),Y(q.y)-v.x*(i?-9:9),d,c,2.2,28,8);});}
 }
 });
 // Actual joint zone and instantaneous intended vector, independent of particles.
 if(s.mode!=='deposit'){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const f=forces(s,point(x,y));if(f.active.length!==2)continue;
 h+=`<rect x="${X(x)-32}" y="${Y(y)-25}" width="64" height="50" rx="9" fill="#e9fbe0" fill-opacity=".075" stroke="#f5e4b7" stroke-opacity=".5" stroke-dasharray="2 4"/>`;
 if(!f.x&&!f.y)h+=`<path d="M${X(x)-5} ${Y(y)-5}l10 10m0-10-10 10" stroke="#f7eed5" stroke-width="2"/>`;
 else {const rad=Math.atan2(f.y,f.x)*180/Math.PI;h+=`<g transform="translate(${X(x)} ${Y(y)}) rotate(${rad})"><path d="M-15 0H15m-7-6L15 0 8 6" stroke="#fff2bf" stroke-width="2.5" fill="none"/></g>`;}
 }
 }
 targets.forEach(({x,y,label,kind})=>{h+=`<g transform="translate(${X(x)} ${Y(y)-21})" pointer-events="none"><rect x="-37" y="-9" width="74" height="20" rx="7" fill="${kind==='danger'?'#712e36':'#153136'}" stroke="${kind==='danger'?'#efb4a0':'#e2c680'}" stroke-width="1.2"/><text x="0" y="6" fill="#fff2d1" font-size="16" text-anchor="middle" font-weight="700">${label}</text></g>`;});
 if(s.mode==='deposit'){
  simultaneousJunction(s).forEach(p=>h+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="23" fill="none" stroke="#f9d7ae" stroke-width="3" stroke-dasharray="4 4"/>`);
  Object.entries(s.deposits).forEach(([k,v])=>{const [x,y]=k.split(',').map(Number);
  h+=`<g transform="translate(${X(x)} ${Y(y)})" filter="url(#fshadow-${n})"><ellipse cy="13" rx="27" ry="9" fill="#06141a" opacity=".7"/>
  <path d="M-24 9L-17-2-9-20 0-12 10-23 23-5 26 10Z" fill="#6a9073" stroke="#ddedc0" stroke-width="1.5"/>
  <path d="M-22 8L-13-4 0 6 13-7 24 8" fill="none" stroke="#fce8b2" stroke-width="2"/><text y="24" fill="#ffedbe" font-size="13" text-anchor="middle">殼厚 ${v}</text></g>`;});
 }
 s.particles.forEach(p=>{if(p.trace.length){const pts=[...p.trace,point(p.x,p.y)].map(q=>X(q.x)+','+Y(q.y)).join(' ');
 h+=`<polyline points="${pts}" fill="none" stroke="#def4d5" stroke-width="2.2" opacity=".43" stroke-dasharray="4 6" stroke-linecap="round"/>`; }h+=carrier(s,p,n);});
 if(s.mode!=='deposit'){
 const available=s.boardSockets[s.selected];
 const visible=s.mode==='wind'?available.filter(q=>q.dir===s.dirs[s.selected]):available;
 visible.forEach(q=>{const idx=available.indexOf(q),x=X(q.x),y=Y(q.y);
 h+=`<g data-socket="${idx}" role="button" aria-label="選擇插座 ${q.x+1},${q.y+1}" class="ig-flow-socket"><circle cx="${x+24}" cy="${y-20}" r="13" fill="#1d393c" stroke="#e0bd76" stroke-width="2"/><text x="${x+24}" y="${y-15}" text-anchor="middle" fill="#fff1c4" font-size="13">${DIRS[q.dir].arrow}</text></g>`;});
 }
 for(let x=0;x<W;x++)h+=`<text x="${X(x)}" y="31" text-anchor="middle" font-size="12" fill="#d9d1b5">${x+1}</text>`;
 for(let y=0;y<H;y++)h+=`<text x="39" y="${Y(y)+4}" text-anchor="middle" font-size="12" fill="#d9d1b5">${y+1}</text>`;
 // On top: brass flow control compass with handle and label. Drag or button.
 s.anchors.forEach((p,i)=>{const x=X(p.x),y=Y(p.y),c=theme.colors[i],selected=s.selected===i;
 h+=`<g transform="translate(${x} ${y})" data-source="${i}" role="button" aria-label="${i?'乙':'甲'}源錨點" class="ig-source" tabindex="0">
 <circle r="${selected?29:25}" fill="none" stroke="${selected?'#fff2bc':c}" stroke-width="${selected?2.5:1}" opacity=".89"/>
 <circle r="20" fill="url(#fsrc${i}-${n})" stroke="url(#fbrass-${n})" stroke-width="3" filter="url(#fshadow-${n})"/>
 <circle r="12" fill="#0d2335" opacity=".6"/>${arrow(0,0,s.dirs[i],'#fff7cf',3,24,7)}
 <rect x="-22" y="-34" width="44" height="15" rx="7" fill="#111b29" stroke="${c}" stroke-width="1"/><text y="-23" font-size="10" fill="#fff0c5" font-weight="700" text-anchor="middle">${i?'乙':'甲'}源</text>
 </g>`;});
 return h;
}
function cable(x1,y1,x2,y2,n,{slack=false,accent='#d9b97a'}={}){
 const path=slack?`M${x1} ${y1}Q${(x1+x2)/2+23} ${(y1+y2)/2+15} ${x2} ${y2}`:`M${x1} ${y1}L${x2} ${y2}`;
 return `<path d="${path}" stroke="#100d16" stroke-width="7" fill="none"/><path d="${path}" stroke="${accent}" stroke-width="3.4" ${slack?'stroke-dasharray="7 5"':''} fill="none" stroke-linecap="round"/>`;
}
function joint(x,y,n,label='',locked=false){return `<g transform="translate(${x} ${y})" filter="url(#fshadow-${n})"><circle r="12" fill="#1c2b37" stroke="#b28d58" stroke-width="2"/><circle r="7" fill="url(#fbrass-${n})"/><circle r="2.6" fill="#302620"/>${locked?'<rect x="-8" y="-8" width="16" height="16" rx="2" fill="none" stroke="#fff0b8" stroke-width="2"/>':''}${label?`<text y="-18" text-anchor="middle" fill="#f6ddae" font-size="13">${label}</text>`:''}</g>`;}
function handle(x,y,n,label,side,locked=false){return `<g class="ig-link-decoration">${joint(x,y,n,label,locked)}<circle cx="${x}" cy="${y}" r="22" fill="transparent"/></g>`;}
function stitch(path){return `<path d="${path}" fill="none" stroke="#dbc8a5" opacity=".75" stroke-dasharray="3 4" stroke-width="1.3"/>`;}
function earModel(s,n){
 const p=linkPose(s),headX=350+p.pivot;
 // Build a theatrical puppet from separate, visibly hinged vector fabric panels.
 function ear(side,angle,tension){
   const x=headX+side*41,y=164,dir=side===-1?'左':'右';
   const a=angle*Math.PI/180,tip=point(x+Math.sin(a)*94,y-Math.cos(a)*94);
   return cable(side===-1?188:512,55,tip.x,tip.y,n,{slack:tension===0})+
   `<g transform="translate(${x} ${y}) rotate(${angle})" filter="url(#fshadow-${n})"><path d="M-17 0C-29-31-24-78-8-102Q5-115 15-98C29-77 22-29 17 0Z" fill="url(#fcloth-${n})" stroke="#dabb8e" stroke-width="2"/><path d="M-9-3Q-16-39-10-76Q-1-96 8-77Q17-43 9-2Z" fill="#d2919d" opacity=".65"/>${stitch('M-13-4Q-24-40-13-84M14-3Q22-39 16-83')}${joint(0,-94,n)}${joint(0,0,n)}</g>`;
 }
 return `<g><rect x="40" y="24" width="620" height="340" rx="12" fill="#332337" fill-opacity=".55" stroke="#a8885e"/>
 <path d="M44 28Q117 143 76 321L44 344ZM656 28Q583 143 624 321L656 344Z" fill="url(#fcloth-${n})" stroke="#a57d72"/>
 <path d="M53 28Q110 110 75 278M63 28Q129 140 93 311M647 28Q590 110 625 278M637 28Q571 140 607 311" fill="none" stroke="#ca8e91" stroke-opacity=".35" stroke-width="3"/>
 <ellipse cx="350" cy="343" rx="158" ry="22" fill="#0f1722" opacity=".55"/>
 <path d="M120 48H580" stroke="#4f332a" stroke-width="18" stroke-linecap="round"/><path d="M120 44H580" stroke="url(#fbrass-${n})" stroke-width="10" stroke-linecap="round"/>
 ${cable(350,48,headX,189,n,{slack:!s.lock&&p.pivot!==0})}
 ${ear(-1,p.leftAngle,s.left)}${ear(1,p.rightAngle,s.right)}
 ${ring.map((r,i)=>`<g><path d="M${r.x} 48V${r.y-12}" stroke="#e1c58c" stroke-width="2"/><circle cx="${r.x}" cy="${r.y}" r="13" fill="#1e303a" fill-opacity=".48" stroke="${s.hooks[i]?'#abedbc':'#f9c67b'}" stroke-width="4"/><text x="${r.x+(i?52:-52)}" y="${r.y+5}" text-anchor="middle" fill="#f6dfaa" font-size="14">${i?'右':'左'}環${s.hooks[i]?'✓':''}</text>${s.hooks[i]?cable(r.x,r.y,earTip(s,i).x,earTip(s,i).y,n,{accent:'#acdfae'}):''}</g>`).join('')}
 <g transform="translate(${headX} 220)" filter="url(#fshadow-${n})"><path d="M-54 46Q-78 50-73 80L-40 76-29 111H29L40 76 73 80Q78 50 54 46Z" fill="url(#fcloth-${n})" stroke="#bbab83" stroke-width="2"/><path d="M-36 49L0 100 36 49" fill="#e0b97f" opacity=".82"/><ellipse cy="-3" rx="63" ry="61" fill="url(#fpaper-${n})" stroke="#e4cda5" stroke-width="2.4"/>
 <path d="M-56-14Q-44-48 0-53Q44-48 56-14" fill="none" stroke="#ad855c" stroke-width="2"/>${stitch('M-53 10Q-40 45 0 54Q40 45 53 10')}${stitch('M-52 49L-38 74M52 49L38 74')}
 <ellipse cx="-20" cy="-6" rx="8" ry="11" fill="#33212c" stroke="#bf975f" stroke-width="2"/><ellipse cx="20" cy="-6" rx="8" ry="11" fill="#33212c" stroke="#bf975f" stroke-width="2"/><circle cx="-22" cy="-9" r="2.6" fill="#fff6d5"/><circle cx="18" cy="-9" r="2.6" fill="#fff6d5"/><path d="M-8 16Q0 23 8 16" stroke="#76565f" stroke-width="2.5" fill="none"/><path d="M-6 8Q0 16 6 8Z" fill="#a76771"/>
 <path d="M-18 53l18 12 18-12-4 17-14-5-14 5Z" fill="#7f6a95" stroke="#cfbb9c"/><circle cy="66" r="4" fill="url(#fbrass-${n})"/></g>
 ${joint(headX,189,n,'',s.lock)}
 ${handle(188,55,n,'左索','left')}${handle(512,55,n,'右索','right')}
 <g transform="translate(350 357)"><rect x="-83" y="-12" width="166" height="24" rx="12" fill="#182b34" stroke="#ae9664"/><text fill="#fff1c1" text-anchor="middle" y="4" font-size="14">繩長 ${s.left}＋${s.right}／3・剩 ${p.remaining}</text></g></g>`;
}
// Four-wing/hand stage. Same mechanical pose used for the objective and indicator.
function linkedModel(s,n){
 const g=mechanismGeometry(s),finger=s.mode==='finger',xs=[105,267,429,591];
 let h=svgDefs(n,['#a6d8a2','#dbbd8f'])+skinFrame(n);
 h+=`<path d="M45 315H655L630 350H70Z" fill="#8d654b" stroke="#d5ad7b" stroke-width="3"/><path d="M70 350H630V370H70Z" fill="#573d34" stroke="#94734d"/>`;
 for(let i=0;i<4;i++){
  const x=xs[i],d=g[i],need=finger?i%2===1:i%2===0,ok=need?d.contact:d.clear,amount=s.values[i],terminal=219+d.extent;
  h+=`<g transform="translate(${x} 0)" filter="url(#fshadow-${n})">
 <rect x="-70" y="72" width="140" height="243" rx="14" fill="${ok?'#26483c':'#273547'}" stroke="${ok?'#b7dea0':'#aa9061'}" stroke-width="2"/>
 <path d="M-52 222H52V302H-52Z" fill="${need?'#7f4e3b':'#0b5b55'}" opacity=".78"/>
 <text x="0" y="94" text-anchor="middle" fill="#f7dfb0" font-size="16">第${i+1}節・${ok?'✓':'○'}</text>`;
  if(need&&!finger)h+=`<g transform="translate(0 274)"><ellipse cy="20" rx="23" ry="6" fill="#17221d"/><path d="M-17 0l4 22h26l4-22Z" fill="url(#fpaper-${n})" stroke="#f4d396" stroke-width="2"/><ellipse rx="17" ry="6" fill="#765439" stroke="#e9bc82"/><path d="M17 5q18 -2 14 9q-3 7-14 5" fill="none" stroke="#e8c89d" stroke-width="4"/></g>`;
  else if(need)h+=`<rect x="-30" y="266" width="60" height="29" rx="6" fill="#bc8761" stroke="#ffe4a9"/><path d="M-12 279l12 -9 12 9-12 10Z" stroke="#482b36" fill="${ok?'#d2f4b5':'none'}" stroke-width="2"/>`;
  else h+=`<path d="M-43 263H43M-43 287H43" stroke="#dbd2a9" stroke-width="3" stroke-dasharray="9 5"/><text x="0" y="298" font-size="14" text-anchor="middle" fill="#e9f6c4">${finger?'留白':'走道'}</text>`;
  // In this discrete physical exhibit, extents 0,38,76 are visible and true
  // contact is a 76 unit extension; clear area occurs only when retracted.
  if(finger)h+=`<path d="M-26 111H26L18 ${terminal-6}Q0 ${terminal+9}-18 ${terminal-6}Z" fill="url(#fpaper-${n})" stroke="#d1b994" stroke-width="3"/><circle cx="0" cy="115" r="12" fill="#ae8b68" stroke="#f5d8ac"/><circle cx="0" cy="115" r="4" fill="#785746"/><path d="M-15 ${terminal-34}H15M-16 ${terminal-70}H16" stroke="#997c6b" stroke-width="3"/><rect x="-21" y="${terminal-10}" width="42" height="10" rx="4" fill="#a35856" stroke="#f7c7ad"/>`;
  else h+=`<path d="M-52 112H52V${terminal}H-52Z" fill="#71566b" stroke="#b59a75" stroke-width="2" opacity=".70"/><path d="M-43 119V${terminal-6}M-15 119V${terminal-6}M15 119V${terminal-6}M43 119V${terminal-6}" stroke="#ccac9d" stroke-width="1.6"/><path d="M-52 ${terminal}H52" stroke="url(#fbrass-${n})" stroke-width="6"/>`;
  h+=`<path d="M53 137v76" stroke="#9d8c76" stroke-width="2"/>${Array.from({length:3},(_,j)=>`<circle cx="53" cy="${137+j*38}" r="${j===d.limit?5:3}" fill="${j===d.limit?'#f0cc83':'#6a7970'}"/>`).join('')}<text y="126" text-anchor="middle" font-size="13" fill="#fff3cf">${amount}／${d.limit}</text><text x="0" y="327" text-anchor="middle" font-size="15" fill="#fff0c8">${need?(finger?'壓住印模':'遮好茶杯'):(finger?'露出紙頁':'露出走道')}</text></g>`;
 }
 for(let i=0;i<3;i++){const x=(xs[i]+xs[i+1])/2,a=xs[i],b=xs[i+1];h+=cable(a,49,b,49,n,{accent:i===1?'#e4a18e':'#daca93'})+`<circle cx="${a}" cy="49" r="8" fill="#bdad81" stroke="#f9e6b3"/><circle cx="${b}" cy="49" r="8" fill="#bdad81" stroke="#f9e6b3"/><rect x="${x-28}" y="35" width="56" height="27" rx="9" fill="#243941" stroke="#d9b77d"/><text x="${x}" y="54" font-size="16" text-anchor="middle" fill="#f4e2bb">${i===1?'⇄':'⇊'} ${i+1}</text>`;}
 return h;
}
function linkSvg(s,n){return s.mode==='ears'?svgDefs(n,['#a6d8a2','#dbbd8f'])+skinFrame(n)+earModel(s,n):linkedModel(s,n);}
function mountGame({container,versionId,academyId,config,onResult,playSound,onReset=()=>{}},id){
 const links=id==='C38',dict=links?linkThemes:flowThemes,resolved=config===undefined?undefined:(links?linkExternalConfig:flowExternalConfig)({versionId,academyId,config}),t=dict[resolved?.templateAcademyId??academyId];
 if(!t||t.version!==versionId)throw Error('尚未施工的正式版本／院別選項');
 const create=()=>links?newLink(academyId,resolved):newFlow(academyId,resolved),reduce=links?linkReduce:flowReduce;
 let state=create(),disposed=false,resultSent=false;
 const n='flow'+(++sceneSequence),root=document.createElement('section'),g=t.playerGuide;
 root.className='ig-flow '+(links?'ig-flow-link':'ig-flow-field');
 root.innerHTML=`<header class="ig-flow-head"><div><span class="ig-flow-kicker">${t.badge}</span><h3>${t.headline}</h3><p>${g.goal}</p></div><button type="button" class="ig-flow-secondary" data-act="reset">重新挑戰</button></header>
 <div class="ig-flow-layout"><figure class="ig-flow-stage"><svg viewBox="0 0 700 398" aria-label="${links?'可動牽引模型':'獨立流源與有限載體'}" class="ig-flow-board" role="img"></svg><figcaption><span class="ig-flow-legend">${links?'連桿與支點｜金框是目標':'金框是目的地｜點線格受兩股流共同作用'}</span><span data-summary></span></figcaption><div class="irc-flow-goals" aria-label="目前目標" data-goals></div></figure><aside class="ig-flow-controls" aria-label="玩法操作"></aside></div>
 <div class="ig-flow-feedback" role="status" aria-live="polite"><strong data-status>局內狀態</strong><span data-feedback></span></div>
 <details class="ig-flow-rules"><summary>玩法說明</summary><p>${g.controls}</p><p>成功：${g.success}</p><p>未完成：${g.failure}</p><p><b>卡住時想想：</b>${g.hint}</p></details>`;
 container.replaceChildren(root);
 const controls=root.querySelector('.ig-flow-controls'),svg=root.querySelector('svg'),feedback=root.querySelector('[data-feedback]'),summary=root.querySelector('[data-summary]'),status=root.querySelector('[data-status]');
 const sound=type=>{if(disposed)return;try{playSound?.(type);}catch{}};
 const btn=(act,label,extras='',disabled=false)=>`<button type="button" data-act="${act}" ${extras} ${disabled?'disabled':''}>${label}</button>`;
 const cfgName=c=>`${c.y+1}列 ${c.x+1}欄 ${DIRS[c.dir].arrow}`;
 function redraw(){
  if(disposed)return;
  const active=state.status==='active';
  svg.innerHTML=links?linkSvg(state,n):flowSvg(state,n);
  feedback.textContent=state.feedback;status.textContent=active?'操作回饋':state.result.success?'成功！':'未成功';
  root.querySelector('[data-goals]').innerHTML='<strong>目前目標</strong><ul>'+ (links?linkChecks(state):flowChecks(state)).map(c=>'<li data-met="'+c.ok+'"><b aria-hidden="true">'+(c.ok?'✓':'○')+'</b> '+c.text+'</li>').join('')+'</ul>';
  root.dataset.result=active?'active':state.result.success?'success':'failure';
  if(links){
   if(state.mode==='ears')controls.innerHTML=`<h4>調整耳繩</h4>${['left','right'].map((side,i)=>`<label>${i?'右':'左'}耳繩 ${state[side]}／3（${state.hooks[i]?'已掛✓':'未掛'}）</label><div class="ig-flow-dual">${btn('pull','收回 −',`data-side="${side}" data-delta="-1"`,!active||state[side]<=0)}${btn('pull','拉長 ＋',`data-side="${side}" data-delta="1"`,!active||state[side]>=3)}</div>`).join('')}${btn('lock','固定中央橫桿', '',!active)}<p>兩邊共用三格；已掛耳繩縮到0格時會掉下吊環。</p>`;
   else controls.innerHTML=`<h4>操作三條連桿</h4>${edges.map(([a,b,m],i)=>`<label>連桿 ${i+1}（${a+1}、${b+1}節｜${m===1?'兩端同進同退':'一伸一收'}）</label><div class="ig-flow-dual">${btn('edge','左端收回 −',`data-edge="${i}" data-delta="-1"`,!active)}${btn('edge','左端伸出 ＋',`data-edge="${i}" data-delta="1"`,!active)}</div>`).join('')}<p>任一端碰限位，整對停止。操作別條連桿可以騰位。</p>`;
   summary.textContent=state.mode==='ears'?`剩餘牽繩 ${linkPose(state).remaining}／3 · 吊環 ${state.hooks.filter(Boolean).length}／2`:`目前檔位 ${state.values.join('・')}`;
  }else{
   const i=state.selected,c=current(state,i),pending=[0,1].filter(j=>!equalCfg(current(state,j),state.previous[j])).length;
   let choices='';
   if(state.mode==='deposit'){
    choices=`<label>移動已選滴管</label><div class="ig-flow-quad">${DIRS.map((d,j)=>btn('move',d.arrow,`data-dir="${j}" aria-label="移槽向${d.name}"`,!active||!allowed(state,i,cfg(c.x+d.x,c.y+d.y,c.dir)))).join('')}</div><div class="ig-flow-dual">${btn('turn','逆時針 ↺','data-delta="-1"',!active)}${btn('turn','順時針 ↻','data-delta="1"',!active)}</div>`;
   }else if(state.mode==='water'){
    choices=`<label>選位置和水流方向</label><div class="ig-flow-sockets">${state.boardSockets[i].map((q,j)=>btn('config',cfgName(q),`data-index="${j}" aria-pressed="${equalCfg(c,q)}"`,!active)).join('')}</div>`;
   }else{
    const places=state.boardSockets[i].filter(q=>q.dir===c.dir);
    choices=`<label>選風圈位置</label><div class="ig-flow-sockets">${places.map(q=>btn('config',`${q.y+1}列 ${q.x+1}欄`,`data-index="${state.boardSockets[i].indexOf(q)}" aria-pressed="${same(q,c)}"`,!active)).join('')}</div><label>風的方向</label><div class="ig-flow-quad">${DIRS.map((d,j)=>btn('turn',d.arrow,`data-dir="${j}" aria-label="改風向${d.name}" aria-pressed="${c.dir===j}"`,!active)).join('')}</div>`;
   }
   controls.innerHTML=`<h4>先選要調整哪一個</h4><div class="ig-flow-dual">${[0,1].map(j=>btn('select',j?'乙 ◇':'甲 ◈',`data-source="${j}" aria-pressed="${i===j}"`,!active)).join('')}</div><label>已選${i?'乙':'甲'}：${cfgName(c)}</label>${choices}${btn('undo','還原這個設定', '',!active||equalCfg(c,state.previous[i]))}${btn('step','放出一拍 ▶','class="ig-flow-finish"',!active)}<p>${state.mode==='deposit'?'每拍每支只能不動、移一格或轉90°，三選一。':`剩餘換位 ${state.budget} 次，本拍計畫使用 ${pending} 次。`}</p>`;
   if(active){const items=forecast(state);controls.insertAdjacentHTML('beforeend',`<div class="irc-flow-forecast"><strong>本拍預覽（還沒耗料）</strong><ul>${items.map(t=>'<li>'+t+'</li>').join('')}</ul></div>`);}
   summary.textContent=`第 ${state.tick}／${state.maxTicks} 拍 · 剩餘甲 ${state.remaining[0]}／乙 ${state.remaining[1]}`;
  }
 }
 function dispatch(action){
  if(disposed||state.status!=='active')return;
  state=reduce(state,action);
  redraw();
  if(state.status==='complete'&&!resultSent){resultSent=true;sound(state.result.success?'success':'failure');onResult?.({success:state.result.success,status:'complete',kind:'challenge',id,versionId,academyId,reason:state.result.reason});}
  else sound('interaction');
 }
 function reset(){if(disposed)return;onReset();state=create();resultSent=false;redraw();}
 const click=e=>{
  if(disposed)return;
  const b=e.target.closest('button'),a=b?.dataset;
  if(!a){const socket=e.target.closest('[data-socket]');if(socket&&!links){dispatch({type:'configure',config:state.boardSockets[state.selected][Number(socket.dataset.socket)]});return;}const source=e.target.closest('[data-source]');if(source&&!links)dispatch({type:'select',source:Number(source.dataset.source)});return;}
  if(a.act==='reset'){reset();return;}
  if(state.status!=='active')return;
  const c=links?null:current(state,state.selected);
  if(a.act==='pull')dispatch({type:'pull',side:a.side,delta:Number(a.delta)});
  if(a.act==='lock')dispatch({type:'lock'});
  if(a.act==='edge')dispatch({type:'edge',index:Number(a.edge),delta:Number(a.delta)});
  if(a.act==='select')dispatch({type:'select',source:Number(a.source)});
  if(a.act==='undo')dispatch({type:'configure',config:state.previous[state.selected]});
  if(a.act==='move'){const d=DIRS[Number(a.dir)];dispatch({type:'anchor',x:c.x+d.x,y:c.y+d.y});}
  if(a.act==='turn')dispatch({type:'turn',dir:a.dir!==undefined?Number(a.dir):(c.dir+Number(a.delta)+4)%4});
  if(a.act==='config')dispatch({type:'configure',config:state.boardSockets[state.selected][Number(a.index)]});
  if(a.act==='step')dispatch({type:'step'});
 };
 root.addEventListener('click',click);
 redraw();
 return {reset,getState:()=>copy(state),dispose(){if(disposed)return;disposed=true;root.removeEventListener('click',click);root.remove();}};
}
const version=(id,name,dict)=>({id,name,themes:Object.entries(dict).filter(([,t])=>t.version===id).map(([academyId,t])=>({academyId,label:t.label,playerGuide:t.playerGuide}))});
export const games=[
 {id:'C37',name:'雙流機關',versions:[version('C37-1','交界成形',flowThemes),version('C37-2','合流帶航',flowThemes)],resolveConfig:flowExternalConfig,mount:opts=>mountGame(opts,'C37')},
 {id:'C38',name:'牽引機關',versions:[version('C38-1','繩量競用',linkThemes),version('C38-2','連桿耦合',linkThemes)],resolveConfig:linkExternalConfig,mount:opts=>mountGame(opts,'C38')}
];
