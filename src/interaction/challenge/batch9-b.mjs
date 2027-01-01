/** C36 finite transport and true moving encounter; C47 tabletop inertial delivery.
 * Fixed 120Hz active clock and explicit game-unit physics, no real dangerous operation. */
import {STEP,createFixedClock} from './batch1-realtime.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const E=1e-8,clone=x=>structuredClone(x),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const routes={
 'C36-1:32':{kind:'route',label:'音樂學院｜會唱歌的樓梯・接音送達',theme:'music',speed:2.2,turn:90,budget:6.4,nodes:{S:[0,2],J:[1,2],B:[2,3],C:[3,3],K:[3,2],A:[4,2],D:[2,1],E:[5,2]},edges:{S:['J'],J:['S','B','D','K'],B:['C','K'],C:['A'],K:['A'],D:['K','A'],A:['E'],E:[]},first:'B',second:'A',names:{S:'入口',J:'岔口',B:'低音印',C:'側階',K:'中階',A:'高音印',D:'前階',E:'出口'}},
 'C36-1:39':{kind:'route',label:'遺物學院｜扇帶小重器演練',theme:'relic',speed:2,turn:60,budget:5.8,nodes:{S:[0,0],J:[1,0],P:[2,0],B:[2,1],C:[3,1],A:[4,1],E:[5,1]},edges:{S:['J'],J:['S','P','B'],P:['J','A','C'],B:['A','C'],C:['A'],A:['E'],E:[]},first:'P',second:'A',names:{S:'入口',J:'分岔',P:'拓印口',B:'側台',C:'接紋台',A:'合紋口',E:'出口'}}
};
const catches={
 'C36-2:02':{kind:'catch',label:'天文學院｜盤裡那顆不肯下班的石頭',theme:'star',max:4,start:1,limit:6,objects:[{id:'D',name:'灰石',x:1,dx:0,fall:1,dest:0,required:false},{id:'A',name:'方礫 A',x:0,dx:.5,fall:2,dest:1,required:true},{id:'B',name:'長礫 B',x:5,dx:-1,fall:3,dest:4,required:true}]},
 'C36-2:37':{kind:'duo',label:'競技學院｜兩輛玩具小車的接力',theme:'sport',end:6,meet:[2.8,3.2],window:[2,3],limit:8}
};
const trays={
 'C47-1:20':{kind:'tray',label:'機械學院｜百幕機城搬運臺',theme:'machine',acc:1,seconds:2,choices:[-1,-.8,-.4,0,.4,.8,1],goods:[{id:'A',name:'木箱',half:1.5,static:0,kinetic:0}]},
 'C47-1:06':{kind:'tray',label:'海洋學院｜白砂港渡船托送模型',theme:'sea',acc:.9,seconds:2,choices:[-.9,-.7,-.4,0,.4,.7,.9],goods:[{id:'A',name:'石籽箱',half:1.3,static:0,kinetic:0}]},
 'C47-2:36':{kind:'tray',label:'美食學院｜長桌送餐雙料盤',theme:'food',acc:1,seconds:2,choices:[-.8,-.78,-.4,0,.4,.78,.8],goods:[{id:'A',name:'滑盤',half:1,static:0,kinetic:0},{id:'B',name:'止滑杯',half:.8,static:.5,kinetic:.5}]},
 'C47-2:27':{kind:'tray',label:'工藝學院｜陶藝托盤異材試送',theme:'craft',acc:.8,seconds:2.5,choices:[-.7,-.65,-.35,0,.35,.65,.7],goods:[{id:'A',name:'光滑胚片',half:1,static:0,kinetic:0},{id:'B',name:'粗面陶件',half:.7,static:.35,kinetic:.3}]}
};
export const fixtureKeys=Object.freeze([...Object.keys(routes),...Object.keys(catches),...Object.keys(trays)]);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:{...routes,...catches,...trays}});}
export function fixture(k,config){if(config!==undefined){const data=resolveConfig({versionId:k.split(':')[0],academyId:k.split(':')[1],config});return {...data,key:k};}const f=routes[k]??catches[k]??trays[k];if(!f)throw Error('未知題材 '+k);return clone({...f,key:k});}
const conclude=(s,ok,feedback)=>{s.phase='complete';s.outcome=ok?'success':'failure';s.feedback=feedback;};
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const turnDegrees=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*180/Math.PI;
export function initialRoute(f){return {phase:'ready',outcome:null,plan:['S'],tick:0,x:f.nodes.S[0],y:f.nodes.S[1],heading:0,index:0,along:0,travel:0,marks:[],events:[],feedback:'先預排實路下一站，出發後模型依固定速度前進，只有真正經過接點才取印。'};}
function routeLegal(f,plan,id){const tail=plan.at(-1),allowed=f.edges[tail]??[];if(!allowed.includes(id))return '從 '+tail+' 沒有通往 '+id+' 的實路。';const old=plan.length>1?angle(f.nodes[plan.at(-2)],f.nodes[tail]):0,next=angle(f.nodes[tail],f.nodes[id]);if(turnDegrees(old,next)>f.turn+E)return '這個分岔需要轉 '+turnDegrees(old,next).toFixed(0)+'°，超過 '+f.turn+'° 上限。';return '';}
export function routeCommand(f,s,type,v){if(s.phase!=='ready'){s.feedback='已出發，不能任意停車、改路或重排；可免費重試。';return false;}
 if(type==='node'){const why=routeLegal(f,s.plan,v);if(why){s.feedback=why;return false;}s.plan.push(v);s.feedback='已預排 '+f.names[v]+'；尚未實際經過或取得印記。';return true;}
 if(type==='undo'){if(s.plan.length===1){s.feedback='目前只有入口。';return false;}s.plan.pop();s.feedback='已撤銷最後一段，模型尚未出發。';return true;}
 if(type==='clear'){s.plan=['S'];s.feedback='清空預排路線。';return true;}
 if(type==='go'){if(s.plan.length<2){s.feedback='先安排至少一段實路。';return false;}s.phase='running';s.feedback='固定速度出發；真接點才取印。';return true;}return false;
}
function arrival(f,s,k){let result='通過 '+f.names[k];
 if(k===f.first&&!s.marks.includes(k)){s.marks.push(k);result+='・取得第一印';}
 if(k===f.second&&!s.marks.includes(k)){if(s.marks.includes(f.first)){s.marks.push(k);result+='・取得第二印';}else result+='・缺少第一印，未取得第二印';}
 s.events.push({type:'arrival',node:k,tick:s.tick,marks:[...s.marks],distance:s.travel});s.feedback=result+'。';
 if(k==='E')conclude(s,s.marks.includes(f.first)&&s.marks.includes(f.second),s.marks.includes(f.first)&&s.marks.includes(f.second)?'成功！實際依序取得兩印並抵出口。':'失敗：已抵出口但缺少必要印記，免費重試。');
}
export function routeStep(f,s){if(s.phase!=='running')return;s.tick++;let remain=f.speed*STEP;
 while(remain>E&&!s.outcome){const from=s.plan[s.index],to=s.plan[s.index+1];if(!to){conclude(s,false,'失敗：預排路線已用完，模型未抵出口。免費重試。');return;}const a=f.nodes[from],b=f.nodes[to],length=dist(a,b),step=Math.min(remain,length-s.along,f.budget-s.travel);if(step<=E){conclude(s,false,'失敗：行程能量已耗盡，未到必要出口。');return;}
  s.along+=step;s.travel+=step;remain-=step;s.x=a[0]+(b[0]-a[0])*s.along/length;s.y=a[1]+(b[1]-a[1])*s.along/length;s.heading=angle(a,b);
  if(s.along>=length-E){s.x=b[0];s.y=b[1];s.index++;s.along=0;arrival(f,s,to);}
  if(s.travel>=f.budget-E&&!s.outcome)conclude(s,false,'失敗：行程能量耗盡，免費重試。');
 }
 if(!s.outcome&&s.index===s.plan.length-1)conclude(s,false,'失敗：預排路線已走完但沒有到出口。免費重試。');
}
export function initialCatch(f){return {phase:'ready',outcome:null,tick:0,x:f.start,from:f.start,to:f.start,dir:0,endSegment:0,carried:null,objects:Object.fromEntries(f.objects.map(o=>[o.id,'falling'])),delivered:[],events:[],feedback:'木盤每拍最多移一格或原地。預先看石頭真正落點，容量一件；接到後須送至正確口。'};}
export function catchCommand(f,s,type,v){if(s.phase==='running'){s.feedback='本拍正在執行，下一拍才能變更方向或卸貨。';return false;}if(s.outcome)return false;
 if(type==='dir'&&[-1,0,1].includes(v)){s.dir=v;s.feedback='下一拍 '+(v<0?'左移一格':v>0?'右移一格':'留原位')+'。';return true;}
 if(type==='unload'){if(!s.carried){s.feedback='木盤沒有載物。';return false;}const o=f.objects.find(o=>o.id===s.carried);if(Math.abs(s.x-o.dest)>E){s.feedback='目前位於 '+s.x+'，'+o.name+' 必須送到 '+o.dest+' 號口才可卸下。';return false;}s.objects[o.id]='delivered';s.delivered.push(o.id);s.carried=null;s.events.push({type:'deliver',id:o.id,tick:s.tick,x:s.x});s.feedback=o.name+' 已在正確口卸下。';if(f.objects.filter(x=>x.required).every(x=>s.delivered.includes(x.id)))conclude(s,true,'成功！兩件必要礫石均實際接住並運到指定口。');return true;}
 if(type==='go'){if(s.tick>=f.limit*120){s.feedback='已到最後一拍，只可在目前正確口卸貨，不可再前進。';return false;}if(s.x+s.dir<0||s.x+s.dir>f.max){s.feedback='這一拍會出木盤軌道，請先改方向。';return false;}s.from=s.x;s.to=s.x+s.dir;s.endSegment=s.tick+120;s.phase='running';s.feedback='本拍實際移動、石頭持續落下。';return true;}return false;
}
export function catchStep(f,s){if(s.phase!=='running')return;s.tick++;const frac=(s.tick-(s.endSegment-120))/120;s.x=s.from+(s.to-s.from)*frac;
 for(const o of f.objects)if(s.objects[o.id]==='falling'&&s.tick===o.fall*120){const x=o.x+o.dx*o.fall;const contact=Math.abs(s.x-x)<=.12&&!s.carried;
  s.events.push({type:contact?'catch':'miss',id:o.id,tick:s.tick,x,carrier:s.x,occupied:s.carried});
  if(contact){s.carried=o.id;s.objects[o.id]='held';s.feedback='木盤在 '+x+' 號實際接到 '+o.name+'。';}
  else{s.objects[o.id]='missed';if(o.required){conclude(s,false,'失敗：'+o.name+' 在第 '+o.fall+' 拍落到 '+x+'，'+(s.carried?'木盤已載 '+s.carried:'木盤位置為 '+s.x.toFixed(2))+'，未接住必要物。免費重試。');return;}}
 }
 if(s.tick===s.endSegment){s.x=s.to;s.phase='ready';if(s.tick>=f.limit*120&&!s.carried){conclude(s,false,'失敗：有限送達時間已過，必要物未齊。免費重試。');}
 else if(s.tick>=f.limit*120&&s.carried&&Math.abs(s.x-f.objects.find(o=>o.id===s.carried).dest)>E)conclude(s,false,'失敗：送達時間已過且載物未抵正確口。免費重試。');}
}
export function initialDuo(f){return {phase:'ready',outcome:null,tick:0,x:[0,f.end],speed:[1,1],endSegment:0,met:false,cargo:'A',sent:false,events:[],contact:null,feedback:'兩車每拍各走1或2格，先向會合區而行；合法時空相遇才交貨，之後分向回站。'};}
export function duoCommand(f,s,type,v){if(s.phase==='running'){s.feedback='本拍兩車正在同步移動，下一拍才可選速度。';return false;}if(s.outcome)return false;
 if(type==='speedA'||type==='speedB'){if(![1,2].includes(v))return false;s.speed[type==='speedA'?0:1]=v;s.feedback='已設定下一拍兩車速度 '+s.speed.join('、')+'。';return true;}
 if(type==='go'){s.phase='running';s.endSegment=s.tick+120;s.feedback='兩車同步實際移動。';return true;}return false;
}
function advanceReturn(f,s,dt){s.x[0]=Math.max(0,s.x[0]-s.speed[0]*dt);s.x[1]=Math.min(f.end,s.x[1]+s.speed[1]*dt);
 if(s.x[1]>=f.end-E&&!s.sent){s.sent=true;s.cargo='終點';s.events.push({type:'deliver',tick:s.tick,x:f.end});}
 if(s.x[0]<=E&&s.sent)conclude(s,true,'成功！合法時空會合、貨物只轉交一次，兩車分向抵站，B已送貨。');
}
export function duoStep(f,s){if(s.phase!=='running')return;s.tick++;if(s.met)advanceReturn(f,s,STEP);else{const gap=s.x[1]-s.x[0],sum=s.speed[0]+s.speed[1],dt=gap/sum;
 if(dt<=STEP+E){const t=Math.max(0,dt),x=s.x[0]+s.speed[0]*t,when=(s.tick-1)*STEP+t;s.x=[x,x];s.contact={time:when,x,tick:s.tick};
  if(when<f.window[0]-E||when>f.window[1]+E||x<f.meet[0]-E||x>f.meet[1]+E){conclude(s,false,'失敗：兩車真相遇於 '+when.toFixed(2)+' 拍、位置 '+x.toFixed(2)+'，時間窗或會合區不符。免費重試。');return;}
  s.met=true;s.cargo='B';s.events.push({type:'transfer',...s.contact,id:'印件'});s.feedback='合法會合、印件從A實際交到B；兩車轉向各自回站。';advanceReturn(f,s,Math.max(0,STEP-t));
 }else{s.x[0]+=s.speed[0]*STEP;s.x[1]-=s.speed[1]*STEP;}}
 if(!s.outcome&&s.tick>=f.limit*120){conclude(s,false,'失敗：有限運送拍數已過，尚未完成回站送達。免費重試。');return;}
 if(!s.outcome&&s.tick===s.endSegment)s.phase='ready';
}
export function initialTray(f){return {phase:'ready',outcome:null,tick:0,segment:0,segTick:0,x:0,v:0,q:0,goods:f.goods.map(g=>({id:g.id,x:0,u:0,slip:0})),events:[],feedback:'輸送固定加速和制動。先選盤角刻度，再執行整段；不能任意慢行。'};}
export function trayCommand(f,s,type,v){if(s.phase==='running'){s.feedback='這段輸送正在進行；段間才可改盤角，可暫停整體。';return false;}if(s.outcome)return false;
 if(type==='q'&&f.choices.includes(v)){s.q=v;s.feedback='已選遊戲盤角刻度 '+v+'，開始整段才產生作用。';return true;}
 if(type==='go'){s.phase='running';s.segTick=0;s.feedback='第 '+(s.segment+1)+' 段固定輸送正在行進，貨件會依相對加速度滑移。';s.events.push({type:'segment',segment:s.segment+1,tick:s.tick,q:s.q,A:s.segment===0?f.acc:-f.acc});return true;}return false;
}
/** Integrate relative motion with static and kinetic friction and exact velocity-zero split. */
export function slideStep(x,u,net,gs,dt){
 const ext=[x];let left=dt,used=0;
 for(let i=0;i<3&&left>E;i++){
  if(Math.abs(u)<E){u=0;if(Math.abs(net)<=gs.static+E){left=0;break;}}
  const dir=Math.sign(Math.abs(u)>E?u:net),a=net-dir*gs.kinetic;
  let t=left;if(u*a<0&&Math.abs(u/a)<left)t=Math.abs(u/a);
  x+=u*t+.5*a*t*t;u+=a*t;ext.push(x);left-=t;used+=t;if(Math.abs(u)<E)u=0;
 }
 return {x,u,ext,slip:Math.abs(x)};
}
export function trayStep(f,s){if(s.phase!=='running')return;s.tick++;s.segTick++;const A=s.segment===0?f.acc:-f.acc,net=s.q-A;s.x+=s.v*STEP+.5*A*STEP*STEP;s.v+=A*STEP;if(Math.abs(s.v)<E)s.v=0;
 for(let i=0;i<f.goods.length;i++){const g=f.goods[i],p=s.goods[i],o=slideStep(p.x,p.u,net,g,STEP);p.x=o.x;p.u=o.u;p.slip=Math.max(p.slip,...o.ext.map(Math.abs));
  if(o.ext.some(x=>Math.abs(x)>g.half+E)){conclude(s,false,'失敗：'+g.id+' '+g.name+' 相對位置 '+p.x.toFixed(3)+' 超過槽緣 ±'+g.half+'，已實際滑出。免費重試。');return;}}
 if(s.segTick===Math.round(f.seconds/STEP)){s.events.push({type:'segmentEnd',segment:s.segment+1,tick:s.tick,x:s.x,v:s.v,goods:clone(s.goods)});
  if(s.segment===0){s.segment=1;s.phase='ready';s.feedback='第一段結束，平台與貨物位置／速度保留並停表。選第二段盤角後繼續。';}
  else{const ok=Math.abs(s.v)<E&&Math.abs(s.x-f.acc*f.seconds*f.seconds)<E&&s.goods.every(g=>Math.abs(g.u)<E);conclude(s,ok,ok?'成功！固定輸送段全部完成、平台與貨物停穩，所有貨件未滑出。':'失敗：抵終臺時仍有貨件相對滑移速度，尚未停穩。免費重試。');}}
}
function guide(f){if(f.kind==='route')return {goal:'讓模型依真實軌路先經 '+f.names[f.first]+' 再經 '+f.names[f.second]+'，最後抵出口。',controls:'先點盤面路站或下方下一站按鈕安排路線，可撤銷／清空；出發後模型以固定速度走完預排實路，不能任意停或換路。轉角上限 '+f.turn+'°，行程上限 '+f.budget+'。',success:'真正抵達兩個印記接點並依序取得，且在上限內抵達出口。',failure:'轉角超限／無實路會拒絕。先到第二印缺第一印不會取；走完沒出口、缺印或耗能即失敗，免費重試。',demo:'例如你安排下一站，只會加入預定路線；必須按出發且模型真的抵該站，才取得印記。',hint:'先看印記先後、岔口方向及剩餘行程。若下一轉角太大，換另一段實路，不要只看最近距離。'};
 if(f.kind==='catch')return {goal:'接住必要方礫 A、長礫 B，再運到各自指定口。灰石不必接。',controls:'每拍選左移、留原位或右移一格，再執行一拍。石頭同時沿公布軌跡落下；到盤面時間位置相符且空盤才接住。盤最多一件，抵相符口按卸貨。',success:'A送至1號口、B送至4號口，於6拍內實際送達；必要件不能漏接。',failure:'錯過必要石、木盤滿載無法接取或送達超時都失敗。灰石若接到會占位置，可在0號回收口卸。免費重試。',demo:'例如下一拍左移一格後，石頭真正落到你的空盤所在位置才接住，不能隔空收件。',hint:'先看下一顆落石的時間/位置與已載物目的地，提早移盤並在正確口卸貨騰位。'};
 if(f.kind==='duo')return {goal:'讓兩台玩具車在合法時間與位置真正相遇、A把印件交給B，兩車分向回站完成運送。',controls:'每拍選兩車各走1或2格，再執行一拍；會合前A往右、B往左，同步固定速度實移。合法會合後自動轉向原站，途中可調下一拍速度。',success:'第2～3拍之內在2.8～3.2會合區真相遇，唯一印件交給B，B抵6號站、A回0號站；總8拍內完成。',failure:'相遇太早、太晚或位置不合、未在8拍內送達均失敗，免費重試；相遇一次不會複製貨物。',demo:'例如A、B在同一拍分別走不同距離，可能在拍中間就實際相遇，不是只有同一格結算才算。',hint:'兩車須同時進會合區；不要只讓其中一台更快到站，先比較兩邊的距離與速度。'};
 return {goal:'讓固定加速和制動的輸送平台將'+(f.goods.length>1?'不同材質貨件':'貨件')+'安全送到終臺並停穩。',controls:'第一段固定加速、第二段固定制動，每段 '+f.seconds+' 秒。先選遊戲盤角刻度，再執行整段；段間停表保留真位置及速度，可再調角。不能降慢輸送逃避。',success:'走完兩段固定輸送、平台停穩、貨件每件全程留在各自槽內且終點相對速度為0。',failure:'貨件相對位置超出自身槽緣即滑出失敗，即使仍到終點也不算；終點貨件仍在滑移也失敗。免費重試。',rules:'盤角正刻度向右作用、負刻度向左；平台起步加速會使貨件相對往後滑。'+(f.goods.length>1?'粗面可抵抗有限滑力，光滑件較易滑；一個盤角同時作用所有槽。':''),demo:'例如平台加速而盤角不調整，貨件可能向後滑；固定輸送下一段停止時，留意當前位移與滑移速度。',hint:'同時看平台即將加速或制動的方向、各貨件相對位置與滑移速度，再安排角度。不能靠等候使貨物自動停穩。'};
}
const W=640,H=270;
const palette={music:['#314857','#132833','#91c8cc'],relic:['#544b3d','#2a3031','#d9bc84'],star:['#303e5c','#172b42','#b4d6f5'],sport:['#3b5447','#1a3036','#c6dfaa'],machine:['#2a4d56','#192e37','#9cd7db'],sea:['#235568','#193b48','#a0d5d7'],food:['#644b35','#293f3b','#f4d09b'],craft:['#5c4b4f','#2a363e','#d4b9ba']};
function line(ctx,x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function text(ctx,t,x,y,c='#f9eacf',size=13){ctx.fillStyle=c;ctx.font='600 '+(size*(ctx.wandaoScale??1))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);}
function box(ctx,x,y,w,h,r,c,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.6;ctx.stroke();}}
function circle(ctx,x,y,r,c,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function bg(ctx,f){const p=palette[f.theme],g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<26;i++){const x=(i*79+7)%W,y=(i*39+19)%H;line(ctx,x-10,y,x+12,y+4,p[2]+'24',1.4);}box(ctx,4,4,W-8,H-8,10,'#00000000',p[2]+'88');}
function cart(ctx,x,y,ang,c='#caab75'){ctx.save();ctx.translate(x,y);ctx.rotate(ang);box(ctx,-16,-10,32,20,5,'#223039','#f3deb0');for(const j of [-1,1])for(const i of [-10,8])box(ctx,i,j*10-3,7,6,2,'#16222b');box(ctx,-12,-7,24,14,4,c,'#f3dbaa');box(ctx,-5,-5,10,10,3,'#4a7981','#c9e4e4');line(ctx,13,0,21,0,'#ffe9a7',2.7);ctx.restore();}
function routeProjection(f){const ys=Object.values(f.nodes).map(n=>n[1]),min=Math.min(...ys),max=Math.max(...ys),unit=Math.min((W-120)/5,(H-90)/Math.max(1,max-min));return {X:x=>(W-5*unit)/2+x*unit,Y:y=>H/2+(y-(min+max)/2)*unit};}
function drawRoute(ctx,f,s){const {X,Y}=routeProjection(f);
 for(const [a,edges] of Object.entries(f.edges))for(const b of edges){const p=f.nodes[a],q=f.nodes[b],x=X(p[0]),y=Y(p[1]),xx=X(q[0]),yy=Y(q[1]);line(ctx,x,y,xx,yy,'#7c8c8f',10);line(ctx,x,y,xx,yy,'#29434e',7);const t=.64,dx=xx-x,dy=yy-y,L=Math.hypot(dx,dy),mx=x+dx*t,my=y+dy*t;line(ctx,mx,my,mx-dx/L*7+dy/L*4,my-dy/L*7-dx/L*4,'#d5c58d',2);line(ctx,mx,my,mx-dx/L*7-dy/L*4,my-dy/L*7+dx/L*4,'#d5c58d',2);}
 for(let i=1;i<s.plan.length;i++){const p=f.nodes[s.plan[i-1]],q=f.nodes[s.plan[i]];line(ctx,X(p[0]),Y(p[1]),X(q[0]),Y(q[1]),i<=s.index?'#a2f0cf':'#f6cf78',3);}
 for(const [k,p] of Object.entries(f.nodes)){const x=X(p[0]),y=Y(p[1]),special=k===f.first||k===f.second;circle(ctx,x,y,13,s.marks.includes(k)?'#3f8b74':special?'#8d7042':'#435c61',special?'#fae2a2':'#c9d1ad');text(ctx,k,x,y,'#fff1ca',11);text(ctx,f.names[k],x,y-24,'#fff3c8',11);}
 cart(ctx,X(s.x),Y(s.y),s.heading);text(ctx,'實走 '+s.travel.toFixed(2)+'／'+f.budget+'　｜方向上限 '+f.turn+'°',W/2,H-16,'#f0dfb1',12);}
function drawCatch(ctx,f,s){const X=x=>65+x*125,Y=y=>190-y*48,t=s.tick*STEP;for(let i=0;i<=f.max;i++){line(ctx,X(i),42,X(i),200,'#c1d4d063');text(ctx,''+i,X(i),218,'#fbe7bc',14);}
 line(ctx,45,190,W-45,190,'#e6d09b',2);for(const o of f.objects){const x=X(o.x+o.dx*o.fall);box(ctx,X(o.dest)-22,226,44,25,5,o.required?'#456a5e':'#5d6470','#d9cb9f');text(ctx,o.id+'口',X(o.dest),238,'#f9e3b7',11);
  if(s.objects[o.id]==='falling'){const xx=X(o.x+o.dx*t),y=Y(Math.max(0,o.fall-t));line(ctx,xx,y,x,190,'#b9d6e15b',1.3);circle(ctx,xx,y,12,o.id==='A'?'#e2ba83':o.id==='B'?'#94cfcc':'#a0abb4','#f7e8c7');text(ctx,o.id,xx,y,'#18313b',12);}
  else if(s.objects[o.id]==='delivered')text(ctx,'✓',X(o.dest),218,'#b8f1b9',15);}
 const x=X(s.x);box(ctx,x-29,184,58,13,5,'#a48653','#f2dba5');if(s.carried){circle(ctx,x,170,11,'#cfdbb1','#eacda0');text(ctx,s.carried,x,170,'#223847',12);}text(ctx,'木盤',x,205,'#f2dfb1',11);}
function drawDuo(ctx,f,s){const X=x=>54+x/(f.end)*(W-108),a=93,b=176;
 for(const y of [a,b]){box(ctx,45,y-20,W-90,40,8,'#405a61','#bdb78d');line(ctx,54,y,W-54,y,'#c1d0bc77',2);}const [lo,hi]=f.meet;box(ctx,X(lo),45,X(hi)-X(lo),170,5,'#f1cf6850','#eddb9c');
 text(ctx,'合法會合區',X((lo+hi)/2),32,'#ffe4a3',12);text(ctx,'A 0號站',X(0),58);text(ctx,'B 6號站',X(f.end),211);cart(ctx,X(s.x[0]),a,s.met?Math.PI:0,'#b4cf98');cart(ctx,X(s.x[1]),b,s.met?0:Math.PI,'#deb982');if(s.cargo==='A'||s.cargo==='B'){const i=s.cargo==='A'?0:1;circle(ctx,X(s.x[i]),(i?b:a)-24,8,'#ffe39a','#fff4cb');text(ctx,'印',X(s.x[i]),(i?b:a)-24,'#4b2b1e',9);}if(s.met)line(ctx,X(s.x[0]),a,X(s.x[1]),b,'#96dabb55',1.5);text(ctx,'同一位置、同一有效時間才交貨（平行軌樣車）',W/2,H-16,'#f4e3b8',13);}
export function trayMotionHint(f,s,i){const p=s.goods[i],g=f.goods[i],net=s.q-(s.segment===0?f.acc:-f.acc);return slideStep(p.x,p.u,net,g,Math.min(.25,Math.max(0,f.seconds-(s.phase==='running'?s.segTick*STEP:0))));}
function drawTray(ctx,f,s){const length=f.acc*f.seconds*f.seconds,X=x=>90+x/length*(W-180),cx=X(s.x);line(ctx,70,55,W-70,55,'#aeccbc',2);text(ctx,'入口',90,32);text(ctx,'終臺',W-90,32);circle(ctx,cx,55,9,'#ffdc94','#f7e6b0');
 const baseY=f.goods.length===1?152:116;for(let i=0;i<f.goods.length;i++){const g=f.goods[i],p=s.goods[i],y=baseY+i*78,scale=120/g.half;ctx.save();ctx.translate(W/2,y);ctx.rotate(s.q*.09);box(ctx,-128,-19,256,34,8,'#7f7555','#e7c995');line(ctx,-120,-27,-120,19,'#ff9d88',3);line(ctx,120,-27,120,19,'#ff9d88',3);line(ctx,0,-17,0,14,'#f4e7bd66');const px=clamp(p.x*scale,-150,150);if(i===0)box(ctx,px-13,-24,26,23,4,'#a3c4c2','#eef1cf');else{box(ctx,px-10,-27,20,27,5,'#b89a76','#efd0a0');line(ctx,px-7,-18,px+7,-15,'#e7cba7',2);}if(!s.outcome){const end=trayMotionHint(f,s,i),d=clamp(p.u*28,-42,42);if(Math.abs(d)>1){line(ctx,px,-37,px+d,-37,'#ffe3a0',3);text(ctx,d>0?'→':'←',px+d,-37,'#ffe3a0',16);}const endX=clamp(end.x*scale,-142,142);if(Math.abs(endX-px)>1){ctx.setLineDash([3,4]);line(ctx,px,-50,endX,-50,'#b1f4eb',2);ctx.setLineDash([]);circle(ctx,endX,-50,3,'#b1f4eb');}}ctx.restore();text(ctx,g.id+' '+g.name+'｜同盤相對位 '+p.x.toFixed(2)+'・速 '+p.u.toFixed(2)+'｜槽±'+g.half, W/2,y+30,'#f3dfb3',12);}
 text(ctx,'固定輸送平台 '+s.x.toFixed(2)+'／'+length.toFixed(2)+'　速度 '+s.v.toFixed(2),W/2,H-16,'#f4dfb3',12);}
const el=(t,c='',v='')=>{const e=document.createElement(t);e.className=c;e.textContent=v;return e;};
const btn=(t,a,v)=>{const e=el('button','',t);e.type='button';e.dataset.action=a;if(v!==undefined)e.dataset.value=v;return e;};
const css=`.b9b{display:grid;gap:8px;padding:10px;background:linear-gradient(145deg,#274653,#172b36);border:1px solid #bda376;border-radius:12px;color:#f4ecd7}.b9b h3,.b9b p{margin:0}.b9b h3{font-size:1.11rem;color:#ffe1a0}.b9b .hud{font-weight:bold;font-size:.93rem;line-height:1.5}.b9b .board{width:100%;display:block;aspect-ratio:640/270;border:1px solid #b7a27c;border-radius:10px;box-sizing:border-box}.b9b .field{position:relative}.b9b .overlay{position:absolute;inset:0;background:#1023368c;display:grid;place-items:center;border-radius:10px;color:#fff0c7;font-weight:bold;font-size:1.18rem;pointer-events:none}.b9b [hidden]{display:none!important}.b9b .controls{display:grid;gap:5px}.b9b .row{display:flex;flex-wrap:wrap;gap:5px}.b9b button{flex:1;background:#35515f;border:1px solid #b9a67d;border-radius:8px;color:#f3ead7;font:inherit;font-weight:bold;min-height:42px;padding:5px;touch-action:manipulation;cursor:pointer}.b9b button.chosen{background:#e3c58d;color:#263237}.b9b button:disabled{opacity:.55;cursor:default}.b9b .nav{display:flex;gap:5px}.b9b .legend{font-size:.83rem;line-height:1.35;color:#e3d1ae}.b9b .feedback{font-size:.95rem;line-height:1.4;min-height:2.5em}.b9b .path{border:1px solid #a99f7e;background:#1c3542;border-radius:7px;padding:5px;font-size:.85rem;overflow-wrap:anywhere}.b9b .feedback.failure{color:#ffcbb1}.b9b .feedback.success{color:#c0f0d3}@media(orientation:landscape) and (max-height:550px){.b9b{grid-template-columns:1fr minmax(220px,.85fr);align-items:start}.b9b h3,.b9b .hud{grid-column:1/-1}.b9b .field{grid-column:1;grid-row:3/7}.b9b .controls,.b9b .nav,.b9b .feedback{grid-column:2}.b9b .legend{grid-column:1}.b9b .feedback{min-height:0}}`;
function mount(key,{container,config,onResult=()=>{},onReset=()=>{},playSound=()=>{}}){const f=fixture(key,config),type=f.kind,initial=()=>type==='route'?initialRoute(f):type==='catch'?initialCatch(f):type==='duo'?initialDuo(f):initialTray(f),step=s=>type==='route'?routeStep(f,s):type==='catch'?catchStep(f,s):type==='duo'?duoStep(f,s):trayStep(f,s),command=(s,a,v)=>type==='route'?routeCommand(f,s,a,v):type==='catch'?catchCommand(f,s,a,v):type==='duo'?duoCommand(f,s,a,v):trayCommand(f,s,a,v);
 let s=initial(),paused=false,disposed=false,raf=0,retired=false,lastEvents=0;const ac=new AbortController(),root=el('section','b9b'),style=el('style','',css),hud=el('p','hud'),field=el('div','field'),canvas=el('canvas','board'),overlay=el('div','overlay','已暫停・有效時間凍結'),controls=el('div','controls'),legend=el('p','legend'),feedback=el('p','feedback'),nav=el('div','nav'),go=btn('開始','go'),pause=btn('暫停','pause'),reset=btn('重試','reset');root.dataset.version=key.split(':')[0];root.dataset.academy=key.split(':')[1];field.append(canvas,overlay);nav.append(go,pause,reset);root.append(style,el('h3','',f.label),hud,field,controls,nav,legend,feedback);container.append(root);feedback.setAttribute('aria-live','polite');let scale=1;const ctx=canvas.getContext('2d');
 const active=()=>s.phase==='running';
 const clock=createFixedClock(()=>{step(s);if(s.events.length!==lastEvents){lastEvents=s.events.length;if(!s.outcome)playSound('interaction');}if(!active()){clock.pause();if(s.outcome&&!retired){retired=true;playSound(s.outcome==='success'?'success':'failure');onResult({success:s.outcome==='success',outcome:s.outcome,tick:s.tick,reason:s.feedback});}}},render);
 function resize(){const width=canvas.clientWidth||W;scale=width/W*Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);render();}
 function draw(){ctx.wandaoScale=Math.max(1,Math.min(1.5,W/(canvas.clientWidth||W)/1.3));ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);bg(ctx,f);if(type==='route')drawRoute(ctx,f,s);else if(type==='catch')drawCatch(ctx,f,s);else if(type==='duo')drawDuo(ctx,f,s);else drawTray(ctx,f,s);}
 // Only rebuild controls on phase/plan/control changes; never displace a pressed
 // button on every animation frame. HUD and canvas remain live.
 let signature='';
 function row(label,opts,a,chosen){controls.append(el('p','legend',label));const d=el('div','row');for(const [v,t] of opts){const b=btn(t,a,v);b.classList.toggle('chosen',String(v)===String(chosen));b.setAttribute('aria-pressed',String(String(v)===String(chosen)));d.append(b);}controls.append(d);}
 function rebuild(){
  const sig=JSON.stringify([s.phase,s.outcome,paused,s.plan,s.dir,s.speed,s.q,s.segment,s.carried]);if(signature===sig)return;signature=sig;controls.replaceChildren();
  if(type==='route'){controls.append(el('p','path','預排：'+s.plan.map(k=>k+' '+f.names[k]).join(' → ')+'｜預排長度 '+s.plan.slice(1).reduce((t,k,i)=>t+dist(f.nodes[s.plan[i]],f.nodes[k]),0).toFixed(2)+'／'+f.budget));row('從最後一站預選實路', (f.edges[s.plan.at(-1)]??[]).map(k=>[k,k+' '+f.names[k]]),'node');const r=el('div','row');r.append(btn('撤銷最後一段','undo'),btn('清空路線','clear'));controls.append(r);}
  if(type==='catch'){row('下一拍木盤方向',[[-1,'← 左移'],[0,'留原位'],[1,'右移 →']],'dir',s.dir);controls.append(btn('於目前位置卸貨','unload'));}
  if(type==='duo'){row('A車下一拍速度',[ [1,'慢1'],[2,'快2'] ],'speedA',s.speed[0]);row('B車下一拍速度',[[1,'慢1'],[2,'快2']],'speedB',s.speed[1]);}
  if(type==='tray')row('盤角刻度（正向右、負向左）',f.choices.map(v=>[v,String(v)]),'q',s.q);
  for(const b of controls.querySelectorAll('button'))b.disabled=!!s.outcome||paused||active();
 }
 function render(){if(disposed)return;draw();rebuild();feedback.textContent=s.feedback;feedback.className='feedback '+(s.outcome??'');
  if(type==='route'){hud.textContent='實走 '+s.travel.toFixed(2)+'／'+f.budget+'｜已取得 '+(s.marks.join('、')||'無')+'｜目前 '+s.plan[s.index];legend.textContent='固定速度 '+f.speed+'；轉角最多 '+f.turn+'°。金線只表示預排，實際走過才變綠。';}
  if(type==='catch'){hud.textContent='有效 '+(s.tick*STEP).toFixed(1)+'／'+f.limit+'拍｜木盤 '+s.x.toFixed(2)+'｜載 '+(s.carried??'空')+'｜已送 '+(s.delivered.join('、')||'無');legend.textContent='落點：灰石第1拍1號、A第2拍1號、B第3拍2號。A送1號，B送4號；灰石回收0號。';}
  if(type==='duo'){hud.textContent='有效 '+(s.tick*STEP).toFixed(1)+'／'+f.limit+'拍｜A '+s.x[0].toFixed(2)+'｜B '+s.x[1].toFixed(2)+'｜貨 '+s.cargo+(s.met?'｜已交接':'');legend.textContent='會合時間2～3拍、位置2.8～3.2；會合前向中間，交貨後自動轉向各自原站。';}
  if(type==='tray'){hud.textContent='第 '+(s.segment+1)+' 段｜有效 '+(s.tick*STEP).toFixed(2)+'秒｜平台速 '+s.v.toFixed(2)+'｜'+s.goods.map((g,i)=>{const d=trayMotionHint(f,s,i).x-g.x;return g.id+'相對 '+g.x.toFixed(2)+'／速 '+g.u.toFixed(2)+(s.outcome?'':'（短時'+(Math.abs(d)<1e-6?'留原位':d<0?'向左':'向右')+'）');}).join('　');legend.textContent='第一段加速 ＋'+f.acc+'、第二段制動 −'+f.acc+'，各 '+f.seconds+'秒。'+f.goods.map(g=>g.id+' 槽±'+g.half+'、靜摩擦 '+g.static+'／動摩擦 '+g.kinetic).join('；')+'。金箭＝貨物目前滑向；青虛線＝本盤角約0.25秒動向（不是整段結果）。平台速度另列。';}
  overlay.hidden=!paused;pause.textContent=paused?'繼續':'暫停';pause.disabled=(!active()&&!paused)||!!s.outcome;go.disabled=paused||active()||!!s.outcome;go.textContent=type==='route'?'出發':type==='tray'?'執行第 '+(s.segment+1)+' 段':'執行下一拍';
 }
 function sync(){if(active()&&!paused)clock.advance(performance.now());}function loop(t){raf=0;if(!disposed&&active()&&!paused){clock.advance(t);if(active()&&!paused)raf=requestAnimationFrame(loop);}}function run(){if(!raf&&active()&&!paused)raf=requestAnimationFrame(loop);}
 function act(a,v){if(paused||disposed)return;sync();const was=active();const ok=command(s,a,v);if(ok){if(s.outcome&&!retired){retired=true;playSound(s.outcome==='success'?'success':'failure');onResult({success:s.outcome==='success',outcome:s.outcome,tick:s.tick,reason:s.feedback});}else{playSound('interaction');if(!was&&active()){clock.start(performance.now());run();}}}else playSound('error');render();}
 function setPause(v){if(v===paused||s.outcome||(!active()&&!paused))return;if(v){sync();if(!active())return;paused=true;clock.pause();if(raf)cancelAnimationFrame(raf);raf=0;}else if(!document.hidden){paused=false;clock.start(performance.now());run();}render();}
 function restart(){if(raf)cancelAnimationFrame(raf);raf=0;clock.reset();s=initial();paused=retired=false;lastEvents=0;signature='';onReset();render();}
 if(type==='route'){canvas.addEventListener('pointerdown',e=>{if(s.phase!=='ready'||e.isPrimary===false||e.button>0)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,{X,Y}=routeProjection(f);let best=null,d=28;for(const [k,p] of Object.entries(f.nodes)){const q=Math.hypot(X(p[0])-x,Y(p[1])-y);if(q<d){d=q;best=k;}}if(best)act('node',best);},{signal:ac.signal});}root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.action;if(a==='reset')restart();else if(a==='pause')setPause(!paused);else act(a,a==='node'?b.dataset.value:Number(b.dataset.value));},{signal:ac.signal});document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true);},{signal:ac.signal});window.addEventListener('blur',()=>setPause(true),{signal:ac.signal});const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 return {reset:restart,dispose(){if(disposed)return;disposed=true;clock.reset();if(raf)cancelAnimationFrame(raf);ro.disconnect();ac.abort();root.remove();},getState(){return clone({...s,paused});}};
}
const game=(id,name,versions)=>({id,name,versions:versions.map(([vid,n,acs])=>({id:vid,name:n,themes:acs.map(academyId=>{const f=fixture(vid+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:opts=>mount(opts.versionId+':'+opts.academyId,opts)});
export const games=[game('C36','截接運送',[['C36-1','受限轉向',['32','39']],['C36-2','時空截接',['02','37']]]),game('C47','托盤穩運',[['C47-1','慣性單貨',['20','06']],['C47-2','同盤異材',['36','27']]])];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=fixture(key,config);return guide(f);};}
