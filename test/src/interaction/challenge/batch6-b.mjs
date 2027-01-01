import {resolveLateVersion} from './external-config-late.mjs';
/** C32-3 load-bearing tabletop models / C34 conditional function and contact-mask puzzles.
 * Explicit finite state and public constraints; no solver or answer data in runtime. */
const clone=x=>structuredClone(x),sum=a=>a.reduce((t,n)=>t+n,0);
const support={
 'C32-3:39':{label:'遺物學院｜半屋修補的接頭故事',kind:'relic',columns:{A:3,B:2},beam:null,loads:[{id:'X',name:'X 高壁板',weight:2,ports:['A1','B1']},{id:'Y',name:'Y 高壁板',weight:2,ports:['A1','B1']},{id:'Z',name:'Z 低壁板',weight:1,ports:['A2','B2']}],ports:[{id:'A1',root:'A',height:'高'},{id:'A2',root:'A',height:'低'},{id:'B1',root:'B',height:'高'},{id:'B2',root:'B',height:'低'}]},
 'C32-3:05':{label:'大地學院｜石椅共享支梁',kind:'earth',columns:{A:4,B:3},beam:{id:'Q',capacity:3,roots:['A','B']},loads:[{id:'X',name:'X 上層石椅',weight:2,ports:['Q1','Q2','A1','B1']},{id:'Y',name:'Y 梁下石椅',weight:1,ports:['Q1','Q2']},{id:'Z',name:'Z 低椅',weight:2,ports:['A2','B2']}],ports:[{id:'Q1',root:'Q',height:'梁'},{id:'Q2',root:'Q',height:'梁'},{id:'A1',root:'A',height:'高'},{id:'A2',root:'A',height:'低'},{id:'B1',root:'B',height:'高'},{id:'B2',root:'B',height:'低'},{id:'C',root:null,height:'通道'}]}
};
const mechanisms={
 'C34-1:01':{label:'數學學院｜公開拆台日・兩座成立架',kind:'condition',pieces:[{id:'A',name:'A 霜紋拱架',need:'冷',tool:'X'},{id:'B',name:'B 暖紋拱架',need:'暖',tool:'Y'}],tools:{X:1,Y:1},toolNames:{X:'X 冷紋片',Y:'Y 暖紋片'}},
 'C34-1:32':{label:'音樂學院｜破杯的雙機能修復',kind:'repair',pieces:[{id:'A',name:'A 音紋片'},{id:'B',name:'B 回響槽'},{id:'C',name:'C 彩釉護面'}],tools:{X:1,Y:1},toolNames:{X:'X 細刷',Y:'Y 共鳴針'}}
};
const masks={
 'C34-2:21':{label:'鍊金學院｜不要把全部樣面變掉',kind:'alchemy',size:[1,4],maskSize:1,contacts:{X:[0,1],Y:[1,2]},target:[1,2,0,0],names:{X:'X 粗化接觸',Y:'Y 表面印記'},marks:['原狀','粗化','印記','粗化＋印記']},
 'C34-2:40':{label:'創世學院｜已成殼樣帶的局部工藝',kind:'shell',size:[2,3],maskSize:2,contacts:{X:[0,1,2],Y:[1,2,4,5]},target:[1,2,0,0,2,0],names:{X:'X 養護膜',Y:'Y 表面印記'},marks:['原狀','養護','印記','養護＋印記']}
};
export const fixtureKeys=Object.freeze([...Object.keys(support),...Object.keys(mechanisms),...Object.keys(masks)]);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:{...support,...mechanisms,...masks}});}
export function fixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key};}const f=support[key]??mechanisms[key]??masks[key];if(!f)throw Error('未知題材 '+key);return clone({...f,key});}
const info=(s,t,type='info')=>({...s,feedback:t,type});
const finish=(s,ok,t)=>({...s,status:'complete',result:{success:ok},type:ok?'ok':'error',feedback:t});
export function initialSupport(f){return {assign:Object.fromEntries(f.loads.map(p=>[p.id,null])),beamRoot:null,selected:f.loads[0].id,status:'active',moves:0,feedback:'先選一件載品，再選可相容的接面。支柱容量會隨分配立即重算。'};}
export function evaluateSupport(f,s){
 const totals=Object.fromEntries(Object.keys(f.columns).map(x=>[x,0])),missing=[],invalid=[],used=new Set();let beamLoad=0;
 for(const p of f.loads){const id=s.assign[p.id],port=f.ports.find(t=>t.id===id);
  if(!port){missing.push(p.id);continue;}
  if(!p.ports.includes(id)||!port.root||used.has(id)){invalid.push(p.id);continue;}used.add(id);
  if(f.beam&&port.root===f.beam.id)beamLoad+=p.weight;else totals[port.root]+=p.weight;
 }
 const beamDetached=!!f.beam&&beamLoad>0&&!f.beam.roots.includes(s.beamRoot);
 if(f.beam&&!beamDetached&&beamLoad)totals[s.beamRoot]+=beamLoad;
 const overload=Object.entries(totals).filter(([k,w])=>w>f.columns[k]).map(([k,w])=>({k,w,cap:f.columns[k]}));
 if(f.beam&&beamLoad>f.beam.capacity)overload.push({k:f.beam.id,w:beamLoad,cap:f.beam.capacity});
 return {totals,beamLoad,beamDetached,missing,invalid,overload,success:!missing.length&&!invalid.length&&!overload.length&&!beamDetached};
}
export function reduceSupport(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='select'){if(!f.loads.some(p=>p.id===a.id))return s;return info({...s,selected:a.id},'已選 '+a.id+'，再點相容接面。');}
 if(a.type==='root'){
  if(!f.beam||!f.beam.roots.includes(a.id))return info(s,'這不是可承托支梁的固定基腳。','error');
  return info({...s,beamRoot:a.id,moves:s.moves+1},'共用梁 Q 接到柱 '+a.id+'；梁上的重量全數計入該柱，不會憑空分攤。');
 }
 if(a.type==='remove'){const id=a.id??s.selected;if(!s.assign[id])return info(s,'該載品尚未掛接。','error');return info({...s,assign:{...s.assign,[id]:null},moves:s.moves+1},id+' 已卸回桌面，支柱負荷重新計算。');}
 if(a.type==='port'){
  const p=f.loads.find(p=>p.id===s.selected),port=f.ports.find(t=>t.id===a.id);
  if(!p||!port||!p.ports.includes(a.id)||!port.root)return info(s,a.id==='C'?'中央通道必須保持無阻，不能放載品。':p.id+' 與該接面高度／用途不相容。','error');
  if(Object.entries(s.assign).some(([id,v])=>id!==p.id&&v===a.id))return info(s,'該接面已有另一載品；先卸下或移走原件。','error');
  const n={...s,assign:{...s.assign,[p.id]:a.id},moves:s.moves+1};const e=evaluateSupport(f,n);
  return info(n,p.id+' 已掛到 '+a.id+'。'+(e.beamDetached?'共用梁還未接固定柱。':'')+(e.overload.length?e.overload.map(x=>x.k+' 超載 '+(x.w-x.cap)).join('；')+'，請重新分配。':'目前已接載品容量合規。'),e.overload.length?'error':'info');
 }
 if(a.type==='check'){const e=evaluateSupport(f,s);if(e.missing.length)return info(s,'尚未掛接 '+e.missing.join('、')+'，不進行承重試驗。','error');
  if(e.beamDetached)return finish(s,false,'失敗：共用支梁未接到固定柱，梁上載品沒有合法承托。免費重試。');
  if(e.overload.length||e.invalid.length)return finish(s,false,'失敗：'+e.overload.map(x=>x.k+' 承重 '+x.w+' 超過容量 '+x.cap).join('；')+'。保留這次未通過的支承配置供查看，免費重試。');
  return finish(s,e.success,'成功！每件載品都掛在合法接面，各支柱與共用梁容量未超限，通道保持無阻。');}
 return s;
}
export function initialMechanism(f){return f.kind==='condition'?{mode:'冷',shield:null,active:{A:false,B:false},tools:{...f.tools},selected:'X',status:'active',moves:0,history:[],feedback:'選擇局部條件及工具，讓兩座拱架同時成立。'}:{face:'前',latch:false,active:{A:false,B:false},damaged:false,tools:{...f.tools},selected:'X',status:'active',moves:0,history:[],feedback:'先看杯件目前可接觸的部位，再用有限工具修復兩個機能。'};}
function conditionLoss(f,n){const lost=[];for(const p of f.pieces)if(n.active[p.id]&&n.mode!==p.need&&n.shield!==p.id){n.active[p.id]=false;lost.push(p.id);}return lost;}
const conditionDone=s=>s.active.A&&s.active.B;
const repairDone=s=>s.active.A&&s.active.B&&!s.latch&&!s.damaged;
export function reduceMechanism(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='tool'){if(!(a.id in s.tools))return s;return info({...s,selected:a.id},'已選 '+f.toolNames[a.id]+'，剩 '+s.tools[a.id]+' 次。');}
 let n=clone(s),msg='';
 if(f.kind==='condition'){
  if(a.type==='mode'&&['冷','暖'].includes(a.id)){if(s.mode===a.id)return info(s,'目前已在'+a.id+'域。');n.mode=a.id;const lost=conditionLoss(f,n);msg='切換至'+a.id+'域。'+(lost.length?'未遮護且條件不符的 '+lost.join('、')+' 已停止。':'既有成立機能保持。');}
  else if(a.type==='shield'&&['A','B','none'].includes(a.id)){n.shield=a.id==='none'?null:a.id;const lost=conditionLoss(f,n);msg=n.shield?'共用隔護移到 '+n.shield+'。':'取下共用隔護。';if(lost.length)msg+=' '+lost.join('、')+' 失去符合條件，已停止。';}
  else if(a.type==='touch'){
   const p=f.pieces.find(x=>x.id===a.id);if(!p)return s;
   if(!s.tools[s.selected])return info(s,'此工具已用完。','error');
   if(p.need!==s.mode||p.tool!==s.selected)return info(s,p.id+' 需要 '+p.need+'域與 '+f.toolNames[p.tool]+'，目前不相容，不消耗工具。','error');
   if(s.shield===p.id)return info(s,'隔護遮住這件拱架，工具無法接觸。先移開隔護，不消耗。','error');
   if(s.active[p.id])return info(s,'這件已經成立，無須重複施作。');
   n.tools[s.selected]--;n.active[p.id]=true;msg=p.id+' 在'+s.mode+'域成立，工具消耗1次。';
  }else if(a.type==='check'){if(conditionDone(s))return finish(s,true,'成功！兩座機能同時成立。');if(Object.values(s.tools).every(x=>x===0))return finish(s,false,'失敗：工具都已用完，但 '+Object.keys(s.active).filter(k=>!s.active[k]).join('、')+' 尚未成立；免費重試。');return info(s,'尚有機能未成立，可繼續調整或重試。','error');}
  else return s;
 }else{
  if(a.type==='face'&&['前','後'].includes(a.id)){n.face=a.id;msg='轉到'+a.id+'面。接觸部位跟著改變。';}
  else if(a.type==='latch'){if(s.face!=='前')return info(s,'卡榫在前面，後面不能操作。','error');n.latch=!s.latch;msg=n.latch?'卡榫打開，後面的回響槽可接觸；音紋片暫不可接觸。':'卡榫閉合，音紋片可接觸，杯件可試響。';}
  else if(a.type==='touch'){
   if(!['A','B','C'].includes(a.id))return s;if(!s.tools[s.selected])return info(s,'此工具已用完。','error');
   const accessible=a.id==='A'?s.face==='前'&&!s.latch:a.id==='B'?s.face==='後'&&s.latch:true;
   if(!accessible)return info(s,a.id==='B'?'回響槽還沒有露出：須打開前面的卡榫，再轉後面。':'音紋片須前面且卡榫閉合才可接觸。','error');
   if(a.id==='C'){n.tools[s.selected]--;n.damaged=true;return finish({...n,moves:s.moves+1},false,'失敗：工具接觸彩釉護面，留下不可逆刮痕。免費重試。');}
   if(s.active[a.id])return info(s,'該部位已修復，無須耗材。');
   if(a.id==='B'&&s.selected!=='X')return info(s,'回響槽只相容細刷；共鳴針不能清槽，不消耗。','error');
   n.tools[s.selected]--;n.active[a.id]=true;msg=a.id+' 已實際修復，消耗 '+f.toolNames[s.selected]+' 一次。';
  }else if(a.type==='check'){if(repairDone(s))return finish(s,true,'成功！音紋及回響兩機能正常、卡榫閉合、護面完好。');if(!s.active.B&&s.tools.X===0)return finish(s,false,'失敗：回響槽只相容細刷，但細刷已用完。免費重試。');return info(s,'尚未完成：'+(!s.active.A?'音紋片待修；':'')+(!s.active.B?'回響槽待修；':'')+(s.latch?'卡榫仍打開。':'請核對機能。'),'error');}
  else return s;
 }
 n.moves++;n.history.push({action:a,...(f.kind==='condition'?{mode:n.mode,shield:n.shield}:{face:n.face,latch:n.latch}),active:{...n.active},tools:{...n.tools}});
 return info(n,msg);
}
export function initialMask(f){return {marks:f.target.map(()=>0),tools:{X:1,Y:1},selected:'X',orientation:'H',anchor:null,status:'active',moves:0,history:[],feedback:'先放隔片保護需要原樣保留的部位，再選接觸工具。痕跡不會自行消失。'};}
export function covered(f,s){if(s.anchor===null||!Number.isInteger(s.anchor)||s.anchor<0||s.anchor>=s.marks.length)return [];if(f.maskSize===1)return [s.anchor];const [rows,cols]=f.size,r=Math.floor(s.anchor/cols),c=s.anchor%cols;if(s.orientation==='H')return c+1<cols?[s.anchor,s.anchor+1]:[];return r+1<rows?[s.anchor,s.anchor+cols]:[];}
const letter=i=>'ABCDEFGHIJK'[i];
export function reduceMask(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='tool'&&a.id in s.tools)return info({...s,selected:a.id},'已選 '+f.names[a.id]+'，剩 '+s.tools[a.id]+' 次；接觸面已標示。');
 if(a.type==='orientation'&&f.maskSize===2&&['H','V'].includes(a.id)){const n={...s,orientation:a.id};if(n.anchor!==null&&!covered(f,n).length)return info({...n,anchor:null},'轉向後原位置放不下，隔板已拿起；請選新錨點。');return info(n,'隔板轉為'+(a.id==='H'?'橫放':'直放')+'。');}
 if(a.type==='place'){const n={...s,anchor:a.i};if(!covered(f,n).length)return info(s,'隔片超出樣板邊界，不能放在這裡。','error');return info(n,'隔片實際保護 '+covered(f,n).map(letter).join('、')+'。');}
 if(a.type==='remove')return info({...s,anchor:null},'隔片已取下；既有痕跡仍保留。');
 if(a.type==='apply'){
  if(!s.tools[s.selected])return info(s,'該工具已用完，不可再次接觸。','error');
  const shield=covered(f,s),contact=f.contacts[s.selected],hit=contact.filter(i=>!shield.includes(i)),bit=s.selected==='X'?1:2,marks=[...s.marks];
  for(const i of hit)marks[i]|=bit;
  const n={...s,marks,tools:{...s.tools,[s.selected]:0},moves:s.moves+1,history:[...s.history,{tool:s.selected,protected:shield,contact:[...contact],affected:hit,marks}]};
  const bad=marks.map((v,i)=>(v&~f.target[i])!==0?i:null).filter(i=>i!==null);
  const msg=f.names[s.selected]+' 接觸 '+contact.map(letter).join('、')+'；隔片遮住 '+(contact.filter(i=>shield.includes(i)).map(letter).join('、')||'無')+'，真正改變 '+(hit.map(letter).join('、')||'無')+'。';
  if(bad.length)return finish(n,false,msg+' 失敗：'+bad.map(letter).join('、')+' 留下目標不允許的不可逆痕跡，免費重試。');
  if(marks.every((v,i)=>v===f.target[i]))return finish(n,true,msg+' 成功！每格目標材質一致，禁區保持原狀。');
  if(Object.values(n.tools).every(x=>!x))return finish(n,false,msg+' 失敗：工具都用完，'+marks.map((v,i)=>v!==f.target[i]?letter(i):null).filter(Boolean).join('、')+' 仍缺目標性質。免費重試。');
  return info(n,msg);
 }
 return s;
}
const el=(t,c='',v='')=>{const e=document.createElement(t);e.className=c;e.textContent=v;return e;};
const btn=(t,kind,v)=>{const e=el('button','',t);e.type='button';e.dataset.action=kind;if(v!==undefined)e.dataset.value=v;return e;};
const guide=f=>{
 if(f.loads)return {goal:'把全部載品掛上相容接面，每根固定柱及共用支梁都不得超載。'+(f.beam?'中央通道必須保持空著。':''),controls:'先點一件載品，再點可相容的空接面；改掛會移除舊接點，也可卸下。看每根柱的目前重量／容量。'+(f.beam?'共用梁 Q 必須選接 A 或 B 柱，梁上全部重量會加到該柱。':''),success:'所有載品有合法承托、容量皆合格（包括共用梁及其下方柱），按承重試驗通過。',failure:'不相容或占用接面會拒絕，不改動載品；未裝完可繼續。全部裝好卻超載或無支柱，承重試驗會真的失敗，免費重試。',demo:'例如一件重量2掛到容量3的柱上，該柱目前承重變成2，剩容量1。',hint:'先找只有少數可相容接面或必須共用的部位，再檢查柱的剩餘容量；同一接面只放一件。'};
 if(f.kind==='condition')return {goal:'利用有限工具讓 A、B 兩件拱架同時成立。',controls:'選冷或暖域；A需冷域及X工具，B需暖域及Y工具。未遮護的拱架若離開所需條件就失活；隔護只有一片，可移動。選工具再點拱架接觸。',success:'兩件同時成立，按檢查機能通過。',failure:'不相容或被隔護的接觸會拒絕，不浪費工具。每工具一次；如果耗完仍不成立，檢查機能時失敗，免費重試。',demo:'例如已成立的模型被隔護時，切換外域不會令它失活；移走隔護後便依目前外域重新判定。',hint:'兩件需要不同條件；想想怎樣利用同一片隔護保留已成立的機能，再讓另一件成立。'};
 if(f.kind==='repair')return {goal:'修復音紋 A 與回響 B，保持彩釉護面 C 完好，最後卡榫閉合。',controls:'前面閉榫可碰 A；前面開榫後轉到後面才可碰 B。A可用細刷X或共鳴針Y，B只可用細刷X，各一次。選工具再點可接觸部位。',success:'A、B修好、C無刮痕、卡榫閉合，按檢查機能通過。',failure:'不可及或不相容的接觸會拒絕；錯用有限工具可能造成機能無法完成，碰護面會不可逆受損，免費重試。',demo:'例如轉面後，先前能碰到的部位如果被遮住，就不能隔著外殼使用工具。',hint:'先看哪些部位只有一種工具相容、哪個卡榫會露出接觸槽，保留必要工具。'};
 return {goal:'用有限接觸工具完成每格的公開目標材質，同時保住必須原狀的格子。',controls:'選 X 或 Y 接觸工具，格子會標出其真正接觸範圍；'+(f.maskSize===2?'選橫／直方向，再點隔板左上錨點，隔板遮住相鄰兩格。':'點樣格放單格隔片，可隨時移動。')+'按施作才會改變未遮護的接觸格。',success:'每格實際材質與目標完全相符；收到不允許的痕跡不能補救。',failure:'每工具只有一次，落在禁區或多出目標之外的不可逆痕跡立即失敗；工具耗完仍缺性質也失敗，免費重試。',demo:'例如工具接觸兩格而隔片覆蓋其中一格，只有另一格真正留下痕跡。',hint:'先比較每個工具的接觸範圍與目標；隔片只有有限大小，施作前確認不該變化的部位已被保護。'};
};
const css=`.b6b{display:grid;gap:9px;background:linear-gradient(140deg,#203946,#142832);border:1px solid #aa986e;border-radius:13px;padding:10px;color:#f5edd9}.b6b[data-kind=earth],.b6b[data-kind=alchemy]{background:linear-gradient(140deg,#4b3d2d,#26292e)}.b6b[data-kind=shell]{background:linear-gradient(145deg,#4b4663,#222e3b)}.b6b h3,.b6b p{margin:0}.b6b h3{color:#ffe0a0;font-size:1.1rem}.b6b .board{background:#132a36;border:1px solid #b29b72;border-radius:12px;padding:10px;display:grid;gap:9px;min-width:0}.b6b .status{font-weight:bold;font-size:.92rem}.b6b .row{display:flex;flex-wrap:wrap;align-items:center;gap:5px}.b6b button{font:inherit;color:#f6edd8;background:#365263;border:1px solid #a79874;min-height:43px;border-radius:8px;padding:6px;cursor:pointer;flex:1;touch-action:manipulation}.b6b button.chosen{background:#e4c995;color:#202930;font-weight:bold}.b6b .controls,.b6b .toolbar{display:grid;gap:6px}.b6b [hidden]{display:none!important}.b6b button:disabled{opacity:.5;cursor:default}.b6b .sub{font-size:.82rem;color:#cddbe0;line-height:1.4}.b6b .feedback{line-height:1.4;min-height:2.5em;font-size:.93rem}.b6b .feedback[data-type=error]{color:#ffd0be}.b6b .feedback[data-type=ok]{color:#bdf1d4}.b6b .pillar-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.b6b .pillar{border:1px solid #d9bd8a;background:linear-gradient(100deg,#6b5943,#2a4755,#6b5943);border-radius:8px;padding:8px;display:grid;gap:6px}.b6b .pillar.over{border:2px solid #f2a99a}.b6b .ports{display:grid;gap:6px}.b6b .port{min-height:49px;background:linear-gradient(145deg,#314e5a,#202e34);position:relative;border-style:dashed}.b6b .port.occupied{background:linear-gradient(125deg,#896d47,#4e5a53);border-style:solid;color:#fff3cd;padding-left:18px}.b6b[data-kind=relic] .port.occupied:before{content:'';position:absolute;left:5px;top:50%;transform:translateY(-50%);width:13px;height:22px;border:1px solid #f8d2a0;background:repeating-linear-gradient(0deg,#ab7e52 0 5px,#634b3e 5px 6px);box-shadow:1px 2px 3px #0009;border-radius:2px}.b6b[data-kind=earth] .port.occupied:before{content:'';position:absolute;left:5px;top:50%;width:12px;height:14px;transform:translateY(-50%);background:linear-gradient(#dac096 0 55%,transparent 56%);border-left:3px solid #bc986c;border-right:3px solid #bc986c;box-shadow:0 -5px 0 -1px #a4b1a0;border-radius:3px}.b6b .bar{height:7px;background:#15232a;border-radius:4px;overflow:hidden}.b6b .bar i{display:block;height:100%;background:#84cfb5;border-radius:4px}.b6b .over .bar i{background:#f3a28d}.b6b .beam{background:linear-gradient(#826d55,#384f56);border:1px solid #dfc698;padding:9px;border-radius:8px;display:grid;gap:6px}.b6b .beam .ports{grid-template-columns:repeat(2,minmax(0,1fr))}.b6b .duct{border:1px dashed #aab6ad;background:#20323b;font-size:.85rem;text-align:center}.b6b .pieces{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:6px}.b6b .piece{min-height:108px;display:grid;place-items:center;text-align:center;background:radial-gradient(ellipse at center,#3e5765,#1c3646);border-color:#acb3a4}.b6b .piece.on{background:radial-gradient(ellipse at center,#477c6f,#1e4549);border-color:#a6dfc7}.b6b .piece.cover{box-shadow:inset 0 0 0 4px #c9b89a}.b6b .piece.unreachable{border-style:dashed}.b6b .piece-icon{font-size:32px;color:#f5dca4;display:block;text-shadow:0 2px 5px #000}.b6b .piece small{display:block;color:#e3ded1}.b6b .mask-grid{display:grid;gap:5px}.b6b .cell{padding:6px 2px;min-height:84px;position:relative;display:grid;place-items:center;line-height:1.2;min-width:0;background:linear-gradient(145deg,#c7b8a1,#676d6d);color:#1b292d;border:2px solid #dac8a0}.b6b .cell.mark1{background:repeating-linear-gradient(40deg,#bd946d 0 7px,#927b5c 8px 10px);color:#fff6d7}.b6b .cell.mark2{background:radial-gradient(ellipse,#71ac9d,#3e6d76);color:#fff6d7}.b6b .cell.mark3{background:repeating-linear-gradient(45deg,#a56d6c 0 10px,#514c6d 10px 20px);color:#fff6d7}.b6b .cell.contact{outline:2px dashed #ffe4a0;outline-offset:-4px}.b6b .cell.shield{box-shadow:inset 0 0 0 5px #e4f0e5}.b6b .cell .tag{font-size:.73rem;font-weight:bold;display:block}.b6b .target{font-size:.8rem;color:#eadfc7}.b6b .nav{display:flex;gap:6px}.b6b .stage-label{font-size:.85rem;color:#eed9ab;font-weight:bold}@media(orientation:landscape) and (max-height:550px){.b6b{grid-template-columns:1fr minmax(210px,.9fr);align-items:start}.b6b h3,.b6b .status{grid-column:1/-1}.b6b .board{grid-column:1;grid-row:3/8;padding:6px}.b6b .toolbar{grid-column:2;grid-row:3}.b6b .controls,.b6b .feedback,.b6b .nav{grid-column:2}.b6b .piece{min-height:80px}.b6b .port{min-height:44px}.b6b .cell{min-height:58px}}`;
function mount(key,{container,config,onResult=()=>{},onReset=()=>{},playSound=()=>{}}){
 const f=fixture(key,config),kind=f.loads?'support':f.pieces?'mechanism':'mask',initial=()=>kind==='support'?initialSupport(f):kind==='mechanism'?initialMechanism(f):initialMask(f),reduce=(s,a)=>kind==='support'?reduceSupport(f,s,a):kind==='mechanism'?reduceMechanism(f,s,a):reduceMask(f,s,a);
 let s=initial(),disposed=false,reported=false;const root=el('section','b6b'),style=el('style','',css),status=el('p','status'),board=el('div','board'),controls=el('div','controls'),toolbar=el('div','toolbar'),feedback=el('p','feedback'),nav=el('div','nav'),reset=btn('重試','reset');
 root.dataset.version=key.split(':')[0];root.dataset.academy=key.split(':')[1];root.dataset.kind=f.kind;feedback.setAttribute('aria-live','polite');nav.append(reset);
 toolbar.hidden=kind!=='support';root.append(style,el('h3','',f.label),status,toolbar,board,controls,nav,feedback);container.append(root);
 if(kind==='support'){
  root.classList.add('support-compact');
  // Keep all selectable loads, ports and common support actions adjacent.
  style.textContent+=`
  .b6b.support-compact{gap:5px;padding:6px}.b6b.support-compact .board{padding:5px;gap:4px}
  .b6b.support-compact .pillar,.b6b.support-compact .beam{padding:5px;gap:3px}
  .b6b.support-compact .ports,.b6b.support-compact .pillar-grid,.b6b.support-compact .controls,.b6b.support-compact .toolbar{gap:4px}
  .b6b.support-compact .port{min-height:44px;padding:4px;font-size:.82rem;line-height:1.2}
  .b6b.support-compact button{min-height:44px;padding:4px}.b6b.support-compact .status,.b6b.support-compact .sub{font-size:.82rem;line-height:1.3}
  .b6b.support-compact .duct{min-height:44px}.b6b.support-compact .feedback{min-height:0}
  `;
 }

 function row(parent,label,options,a,chosen){const r=el('div','row');if(label)parent.append(el('p','sub',label));for(const [v,t] of options){const b=btn(t,a,v);if(String(v)===String(chosen)){b.classList.add('chosen');b.setAttribute('aria-pressed','true');}else b.setAttribute('aria-pressed','false');r.append(b);}parent.append(r);}
 function renderSupport(){const e=evaluateSupport(f,s);status.textContent='已掛 '+(f.loads.length-e.missing.length)+'／'+f.loads.length+'｜'+Object.entries(e.totals).map(([k,w])=>k+'柱 '+w+'/'+f.columns[k]).join('　')+(f.beam?'｜共用梁 '+e.beamLoad+'/'+f.beam.capacity:'');
  board.append(el('p','stage-label','承托試桌｜接面高度、已掛重量與容量'));
  function ports(parent,rootId){const holder=el('div','ports');for(const p of f.ports.filter(p=>p.root===rootId)){let occupant=f.loads.find(x=>s.assign[x.id]===p.id);const b=btn(p.id+' '+p.height+'接面\n'+(occupant?occupant.id+'・重量 '+occupant.weight:'空接面'),'port',p.id);b.classList.add('port');if(occupant)b.classList.add('occupied');b.style.whiteSpace='pre-line';holder.append(b);}parent.append(holder);}
  if(f.beam){const b=el('section','beam');b.append(el('strong','','Q 共用支梁　'+e.beamLoad+'/'+f.beam.capacity+'　'+(s.beamRoot?'↓ 接 '+s.beamRoot+' 柱':'未接柱')));ports(b,'Q');board.append(b);}
  const cols=el('div','pillar-grid');for(const [k,cap] of Object.entries(f.columns)){const c=el('section','pillar '+(e.totals[k]>cap?'over':''));c.append(el('strong','',k+'固定柱　'+e.totals[k]+'/'+cap));const bar=el('div','bar'),i=el('i');i.style.width=Math.min(100,e.totals[k]/cap*100)+'%';bar.append(i);c.append(bar);ports(c,k);cols.append(c);}board.append(cols);
  if(f.beam){const b=btn('中央通道：不可放載品','port','C');b.classList.add('duct');board.append(b);}
  row(toolbar,'先選載品（再點盤面接面）',f.loads.map(p=>[p.id,p.name+'・重'+p.weight+'｜'+(s.assign[p.id]??'未掛')]),'select',s.selected);
  toolbar.append(el('p','sub','目前 '+s.selected+' 可接：'+f.loads.find(p=>p.id===s.selected).ports.join('、')));
  if(f.beam)row(controls,'共用梁 Q 接哪一固定柱？',f.beam.roots.map(k=>[k,'接 '+k+' 柱']),'root',s.beamRoot);
  const actions=el('div','row');actions.append(btn('卸下選取載品','remove'),btn('承重試驗','check'));controls.append(actions);
 }
 function renderMechanism(){status.textContent='A '+(s.active.A?'成立':'待完成')+'｜B '+(s.active.B?'成立':'待完成')+'｜'+Object.entries(s.tools).map(([k,n])=>k+' 剩'+n).join('　')+(f.kind==='repair'?'｜卡榫 '+(s.latch?'開':'閉'):'｜'+s.mode+'域');
  if(f.kind==='condition'){board.append(el('p','stage-label','局部條件：'+s.mode+'域　｜共用隔護：'+(s.shield??'未放')));}
  else board.append(el('p','stage-label',s.face+'面｜卡榫'+(s.latch?'打開':'閉合')+'；彩釉 '+(s.damaged?'損傷':'完好')));
  const pieces=el('div','pieces');for(const p of f.pieces){const access=f.kind==='condition'?s.shield!==p.id:p.id==='A'?s.face==='前'&&!s.latch:p.id==='B'?s.face==='後'&&s.latch:true;
   const b=btn('','touch',p.id);b.classList.add('piece');b.classList.toggle('on',!!s.active[p.id]);b.classList.toggle('cover',f.kind==='condition'&&s.shield===p.id);b.classList.toggle('unreachable',!access);
   b.append(el('span','piece-icon',p.id==='A'?'◈':p.id==='B'?'⌑':'◉'),el('strong','',p.name),el('small','',p.id==='C'?(s.damaged?'已刮傷':'護面不可接觸'):s.active[p.id]?'已成立':access?'可接觸':'被遮住'),el('small','',f.kind==='condition'?p.need+'域／'+p.tool:p.id==='A'?'前面閉榫・X或Y':p.id==='B'?'後面開榫・只X':'保護面'));pieces.append(b);}board.append(pieces);
  if(f.kind==='condition'){row(controls,'切換局部條件',[['冷','冷域'],['暖','暖域']],'mode',s.mode);row(controls,'放置唯一隔護片',[['A','隔護 A'],['B','隔護 B'],['none','移除隔護']],'shield',s.shield??'none');}
  else{row(controls,'模型轉面',[['前','轉前面'],['後','轉後面']],'face',s.face);controls.append(btn(s.latch?'閉合卡榫':'打開卡榫','latch'));}
  row(controls,'有限工具：選擇後點杯件／拱架',Object.entries(f.toolNames).map(([k,n])=>[k,n+'・剩'+s.tools[k]]),'tool',s.selected);controls.append(btn('檢查機能','check'));
 }
 function renderMask(){const cover=covered(f,s),contact=f.contacts[s.selected];status.textContent='X 剩'+s.tools.X+'｜Y 剩'+s.tools.Y+'｜隔片 '+(cover.length?cover.map(letter).join('、'):'未放');
  board.append(el('p','stage-label','虛線＝目前工具接觸範圍　白框＝隔片遮護'));
  const grid=el('div','mask-grid');grid.style.gridTemplateColumns='repeat('+f.size[1]+',minmax(0,1fr))';for(let i=0;i<s.marks.length;i++){const b=btn('','place',i);b.classList.add('cell','mark'+s.marks[i]);b.classList.toggle('contact',contact.includes(i));b.classList.toggle('shield',cover.includes(i));b.append(el('strong','',letter(i)+' '+f.marks[s.marks[i]]),el('span','tag','目標：'+f.marks[f.target[i]]),el('span','tag',(contact.includes(i)?'接觸':'')+(cover.includes(i)?'｜隔護':'')));grid.append(b);}board.append(grid);
  row(controls,'選接觸工具',Object.entries(f.names).map(([k,n])=>[k,n+'・'+s.tools[k]+'次']),'tool',s.selected);controls.append(el('p','sub',f.names[s.selected]+' 接觸：'+contact.map(letter).join('、')+'；隔護格不會被改變。'));
  if(f.maskSize===2)row(controls,'雙格隔板方向（點格放置）',[['H','橫放 →'],['V','直放 ↓']],'orientation',s.orientation);
  const rr=el('div','row');rr.append(btn('取下隔片','remove'),btn('施作接觸','apply'));controls.append(rr);
 }
 function render(){if(disposed)return;board.replaceChildren();controls.replaceChildren();toolbar.replaceChildren();if(kind==='support')renderSupport();else if(kind==='mechanism')renderMechanism();else renderMask();feedback.textContent=s.feedback;feedback.dataset.type=s.type??'info';if(s.status==='complete')for(const b of [...board.querySelectorAll('button'),...controls.querySelectorAll('button'),...toolbar.querySelectorAll('button')])b.disabled=true;}
 function restart(){s=initial();reported=false;onReset();render();}
 const ac=new AbortController();root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset'){restart();return;}const old=s;const a={type,id:b.dataset.value,i:Number(b.dataset.value)};s=reduce(s,a);if(s!==old){if(s.status==='complete'&&!reported){reported=true;playSound(s.result.success?'success':'failure');onResult({...s.result,reason:s.feedback});}else playSound(s.type==='error'?'error':'interaction');render();}},{signal:ac.signal});render();
 return {reset:restart,dispose(){if(disposed)return;disposed=true;ac.abort();root.remove();},getState(){return clone(s);}};
}
const game=(id,name,versions)=>({id,name,versions:versions.map(([vid,n,academies])=>({id:vid,name:n,themes:academies.map(academyId=>{const f=fixture(vid+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:opts=>mount(opts.versionId+':'+opts.academyId,opts)});
export const games=[game('C32','裝置解謎',[['C32-3','負載支承',['39','05']]]),game('C34','條件機關',[['C34-1','局部機能',['01','32']],['C34-2','遮護接觸',['21','40']]])];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=fixture(key,config);return guide(f);};}
