import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/**
 * C57-3 規則實驗 — 1R-B representative academy themes.
 * Pure named result predicates and finite observable transformations. Public rulebook
 * lists all candidate functions. No offline strategy, answer path, or automatic elimination
 * is loaded into the player runtime. The hidden fixture is stable across same-round retry.
 */
const clone=x=>structuredClone(x);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const orderRules=[
 {id:"order-123",name:"原序承接",order:[0,1,2]},
 {id:"order-132",name:"後兩件換位",order:[0,2,1]},
 {id:"order-213",name:"前兩件換位",order:[1,0,2]},
 {id:"order-231",name:"首件排到末端",order:[1,2,0]},
 {id:"order-312",name:"末件排到前端",order:[2,0,1]},
 {id:"order-321",name:"倒序承接",order:[2,1,0]}
];
const foldRules=[];
for(let sensor=0;sensor<3;sensor++)for(let target=0;target<3;target++)if(sensor!==target)foldRules.push({id:"fold-"+(sensor+1)+(target+1),name:"第"+(sensor+1)+"牌背面 → 翻第"+(target+1)+"牌",sensor,target});
export const probeThemes={
 "25":{academyId:"25",label:"百萬屜・回件錯序",kind:"order",background:"assets/backgrounds/25/25-02.webp",site:"相容接面試件",rules:orderRules,limit:2,playerGuide:{
   goal:"找出機器把三個圖案換到什麼位置，再選出正確的重排規則。",
   controls:"點三格換圓形或菱形，再按「送出測試」，觀察右側收到的圖案。最多測試兩次。用收到的結果自己比對六種可能的排列。",
   success:"所有測試結果必須只能用其中一種規則解釋，而且你選中它，才可成功。",
   failure:"兩次測試都用完仍無法分辨規則，或已有足夠證據但選錯，便失敗；可免費重試同一部機器。",hint:"全部送相同圖案時，即使機器換位置，結果也可能看起來完全一樣。試想怎樣的輸入最能區分不同的排列。"
 }},
 "29":{academyId:"29",label:"百舌曬場・翻牌模具",kind:"fold",background:"assets/backgrounds/29/29-01.webp",site:"實體雙面話膜",rules:foldRules,limit:2,playerGuide:{
   goal:"找出翻牌機的秘密：哪一張牌朝背面時，會讓哪一張別的牌翻面。",
   controls:"點三張牌改變正面或背面，再按「送出測試」看機器翻了哪張。牌的位置不會變。最多兩次測試。",
   success:"測試結果必須只能用其中一種翻牌規則解釋，而且你要選對它。",
   failure:"兩次測試用完仍分不清是哪種規則，或已有足夠證據卻選錯，便失敗；可免費重試同一台翻牌機。",hint:"注意哪些牌是你自己翻過的，哪些牌是機器另外翻的；觸發機器的牌和被翻的牌不是同一張。"
 }}
};
// Actual fixture configurations are apparatus state, not a solution id or strategy.
const apparatus={"25":{order:[2,0,1]},"29":{sensor:2,target:1}};
const validInput=input=>Array.isArray(input)&&input.length===3&&input.every(x=>x===0||x===1);
function transform(theme,configuration,input){
 if(!theme||!configuration||!validInput(input))return null;
 if(theme.kind==="order")return configuration.order.map(x=>input[x]);
 if(theme.kind==="fold"){const out=[...input];if(input[configuration.sensor]===1)out[configuration.target]=1-input[configuration.target];return out;}
 return null;
}
export function applyProbeRule(theme,ruleId,input){return transform(theme,theme?.rules.find(r=>r.id===ruleId),input);}
const observed=(theme,hiddenId,input)=>hiddenId===null?transform(theme,(theme.apparatus??apparatus[theme.academyId]),input):applyProbeRule(theme,hiddenId,input);
const resultFor=(success,reason)=>({success,reason,status:success?"success":"failure",outcome:success?"success":"failure"});
export function createProbeState(theme,hiddenId=null){
 const input=[0,0,0],output=observed(theme,hiddenId,input);
 if(!output)throw new Error("未登記的試件規則");
 return {status:"active",input:[...input],records:[{kind:"sample",input:[...input],output}],probes:0,selected:null,result:null};
}
export function toggleProbeInput(theme,state,index){
 if(state.status!=="active"||state.probes>=theme.limit||!Number.isInteger(index)||index<0||index>2)return state;
 return {...state,input:state.input.map((x,i)=>i===index?1-x:x)};
}
export function resetProbeDraft(theme,state){
 if(state.status!=="active"||state.probes>=theme.limit)return state;
 return {...state,input:[0,0,0]};
}
export function selectProbeRule(theme,state,ruleId){
 if(state.status!=="active"||!theme.rules.some(r=>r.id===ruleId))return state;
 return {...state,selected:ruleId};
}
export function sendProbe(theme,state,hiddenId=null){
 if(state.status!=="active"||state.probes>=theme.limit||!validInput(state.input))return {state,accepted:false,reason:"沒有可用的試送次數。"};
 const out=observed(theme,hiddenId,state.input);if(!out)return {state,accepted:false,reason:"試件規則未載入。"};
 return {state:{...state,probes:state.probes+1,records:[...state.records,{kind:"probe",input:[...state.input],output:out}]},accepted:true,reason:"已收到測試結果；請自己對照送入圖案、收到圖案及可能的規則。"};
}
// Only public evidence sufficiency is exposed. Never reveal the matching rule, remaining
// identities/count, or suggest a specific experiment/answer. Same predicate decides success.
const evidenceMatches=(theme,records)=>theme.rules.filter(r=>records.every(row=>same(applyProbeRule(theme,r.id,row.input),row.output)));
export function probeProgress(theme,state){return {tested:state.probes,limit:theme.limit,enough:evidenceMatches(theme,state.records).length===1,repeated:state.records.some(r=>same(r.input,state.input)),chosen:!!state.selected};}
export function submitProbe(theme,state,hiddenId=null){
 if(state.status!=="active")return {state,accepted:false,reason:"本局已結束。"};
 if(!theme.rules.some(r=>r.id===state.selected))return {state,accepted:false,reason:"先選一種你認為正確的規則，再驗收。"};
 // Validate all evidence shapes and active state's budget, reject inconsistent records.
 if(!Number.isInteger(state.probes)||state.probes<0||state.probes>theme.limit||state.records.length!==state.probes+1||state.records.some((r,i)=>r.kind!==(i===0?"sample":"probe")||!validInput(r.input)||!validInput(r.output)))return {state,accepted:false,reason:"這份試送紀錄不完整，請重試。"};
 if(!state.records.every(row=>same(observed(theme,hiddenId,row.input),row.output)))return {state,accepted:false,reason:"試送回件與實際接面紀錄不符，請重試。"};
 const existing=evidenceMatches(theme,state.records),matches=existing.length,uniqueId=existing[0]?.id;
 if(matches!==1){
   if(state.probes<theme.limit)return {state,accepted:false,reason:"目前的測試結果還有不只一種解釋，不能只靠猜。可使用剩下的測試次數，試想什麼不同的送入圖案能區分它們。"};
   const result=resultFor(false,"兩次測試用完，但紀錄仍能由不同規則解釋。下次試著用不同的送入圖案區分規則；可免費重試同一部機器。");
   return {state:{...state,status:"failure",result},accepted:true,reason:result.reason};
 }
 const success=state.selected===uniqueId;
 const conflicting=state.records.findIndex(row=>!same(applyProbeRule(theme,state.selected,row.input),row.output));
 const result=resultFor(success,success?"測試結果只有一種解釋，你也選對了！":("你選的規則與"+(conflicting===0?"起始試樣":"第 "+conflicting+" 次測試")+"收到的圖案不符。看左邊送入、右邊收到的圖案，想想這個規則是否真的會產生右邊的結果。可免費重試。"));
 if(!success&&conflicting>=0)result.recordIndex=conflicting;
 return {state:{...state,status:success?"success":"failure",result},accepted:true,reason:result.reason};
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mk=(tag,attrs={},html="")=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(html)e.innerHTML=html;return e;};
const add=(parent,tag,attrs={},html="")=>{const e=mk(tag,attrs,html);parent.append(e);return e;};
const button=(parent,label,click,attrs={})=>{const b=add(parent,"button",{type:"button",...attrs},esc(label));b.addEventListener("click",click);return b;};
const glyphNames=[["日","月"],["花","葉"],["魚","鳥"]];
const palettes=[["#f9d58f","#a6ceef"],["#f4b3bf","#9ad5ae"],["#94d9df","#e5d1f3"]];
function iconFor(theme,i,v){
 if(theme.kind==="order"){
  return v===0?`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="23" fill="#1b6f74" stroke="#a1eadc" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="#6cdbcf" opacity=".68"/><path d="M13 33q19-16 38 0M18 38q14 9 28 0" fill="none" stroke="#e2fff5" stroke-width="2.6" opacity=".86"/><circle cx="24" cy="21" r="4" fill="#edfff9"/></svg>`:`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 57 32 32 58 7 32Z" fill="#ad663d" stroke="#ffdfa0" stroke-width="3" stroke-linejoin="round"/><path d="m32 14 17 18-17 18-17-18Z" fill="#f2b66f"/><path d="M32 14v36M15 32h34" stroke="#fff6cb" stroke-width="2" opacity=".8"/><path d="M32 14 15 32 32 29Z" fill="#fff0b9"/></svg>`;
 }
 const f=palettes[i][v];
 let design="";
 if(i===0&&v===0)design=`<circle cx="32" cy="32" r="14" fill="${f}"/>${[0,45,90,135,180,225,270,315].map(r=>`<path d="M32 7V14" stroke="${f}" stroke-width="4" stroke-linecap="round" transform="rotate(${r} 32 32)"/>`).join("")}`;
 if(i===0&&v===1)design=`<path d="M42 8A25 25 0 1 0 54 47 24 24 0 0 1 42 8Z" fill="${f}"/><path d="M48 11l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="#ffedb8"/>`;
 if(i===1&&v===0)design=`<g fill="${f}">${[0,72,144,216,288].map(r=>`<ellipse cx="32" cy="18" rx="9" ry="13" transform="rotate(${r} 32 32)"/>`).join("")}</g><circle cx="32" cy="32" r="8" fill="#f6d176"/>`;
 if(i===1&&v===1)design=`<path d="M11 51Q9 12 48 10Q56 48 11 51Z" fill="${f}"/><path d="M13 50 43 18M27 35l-2-12m9 5 12 3" stroke="#367e6d" stroke-width="3" stroke-linecap="round" fill="none"/>`;
 if(i===2&&v===0)design=`<path d="M5 31 20 16v12Q33 3 58 30Q36 54 20 35v12Z" fill="${f}"/><circle cx="46" cy="27" r="3.5" fill="#23404d"/><path d="M20 31q14 14 27 0" stroke="#4e9ca3" stroke-width="2.5" fill="none"/>`;
 if(i===2&&v===1)design=`<path d="M5 42Q9 17 30 26Q35 11 48 16L59 22 48 28Q44 47 21 46L8 55 14 43Z" fill="${f}"/><path d="M14 32Q27 48 39 27" fill="#a18eb6" opacity=".72"/><circle cx="46" cy="21" r="2.8" fill="#293446"/>`;
 return `<svg viewBox="0 0 64 64" aria-hidden="true">${design}</svg>`;
}
const tileName=(theme,i,v)=>theme.kind==="order"?(v?"菱紋":"圓紋"):glyphNames[i][v]+"・"+(v?"背":"正");
function tileHTML(theme,i,v,{label=true}={}){return `<span class="pr-emblem" data-face="${v}">${iconFor(theme,i,v)}</span>${label?`<span class="pr-tile-name">${esc(tileName(theme,i,v))}</span>`:""}`;}
function rowHTML(theme,values,{label=false}={}){return values.map((v,i)=>`<span class="pr-mini-tile" title="${esc(tileName(theme,i,v))}">${tileHTML(theme,i,v,{label})}</span>`).join("");}
function ruleHTML(theme,r){
 if(theme.kind==="order"){
   return `<b>${esc(r.name)}</b><span class="pr-map"><small>送</small><i>1</i><i>2</i><i>3</i><small>回</small>${r.order.map(i=>`<i>${i+1}</i>`).join("")}</span>`;
 }
 return `<span class="pr-dependency"><span>${r.sensor+1}牌<small>背面</small></span><i>➜</i><span>${r.target+1}牌<small>翻面</small></span></span><b>${esc(r.name)}</b>`;
}
function mountProbe({container,versionId,academyId,assetURL,playSound,onReset=()=>{},onResult=()=>{},config}){
 const theme=resolveConfig({versionId,academyId,config});let state=createProbeState(theme),disposed=false;
 const root=mk("section",{class:"ig-probe","data-probe-theme":theme.kind});
 const header=add(root,"header",{class:"pr-head"});add(header,"div",{},`<p class="pr-eyebrow">${esc(theme.site)}・挑戰型</p><h3>${esc(theme.label)}</h3>`);const budget=add(header,"span",{class:"pr-budget","aria-live":"polite"});
 const layout=add(root,"div",{class:"pr-layout"});
 const lab=add(layout,"section",{class:"pr-lab"});
 const machine=add(lab,"div",{class:"pr-machine"});
 machine.style.backgroundImage="linear-gradient(120deg,#162f3a99,#102836aa),url("+JSON.stringify(assetURL?assetURL(theme.background):new URL("../../../"+theme.background,import.meta.url).href)+")";
 add(machine,"div",{class:"pr-machine-title"},theme.kind==="order"?"◆　匣岩接面測試臺　◆":"✦　話膜翻板工坊　✦");
 const tray=add(machine,"div",{class:"pr-tray"});add(tray,"p",{class:"pr-tray-caption"},theme.kind==="order"?"要送出的三格圖案・點一下換形狀":"要送出的三張牌・點一下翻正背面");
 const tiles=add(tray,"div",{class:"pr-input-rack"});
 const slotButtons=[];
 const tell=(message,error=false,target="test")=>{if(target==="rule")rules.insertBefore(status,foot);else lab.insertBefore(status,history);status.textContent=message;status.dataset.kind=error?"error":"info";};
 const snd=cue=>{if(!disposed)try{playSound?.(cue);}catch{}};
 for(let i=0;i<3;i++){
   const b=button(tiles,"",()=>{if(disposed)return;const next=toggleProbeInput(theme,state,i);if(next===state)return;state=next;snd("interaction");render();},{class:"pr-slot","data-probe-slot":i});
   slotButtons.push(b);
 }
 const controls=add(tray,"div",{class:"pr-send-controls"});
 const clear=button(controls,"恢復起始面",()=>{if(disposed)return;state=resetProbeDraft(theme,state);snd("interaction");render();},{class:"pr-clear","data-probe-reset-draft":"1"});
 const send=button(controls,"送出測試",()=>{
   if(disposed)return;const r=sendProbe(theme,state);state=r.state;if(r.accepted){tell(r.reason);snd("interaction");render(true);}else tell(r.reason,true);
 },{class:"pr-primary","data-probe-send":"1"});
 const received=add(machine,"div",{class:"pr-received"});
 const receivedLabel=add(received,"p",{class:"pr-tray-caption"});const receivedRack=add(received,"div",{class:"pr-output-rack","aria-live":"polite"});
 const status=add(lab,"p",{class:"pr-status",role:"status","aria-live":"polite"});
 const history=add(lab,"section",{class:"pr-history"});add(history,"h4",{},"測試紀錄");add(history,"p",{class:"pr-note"},"每列左邊是送入、右邊是機器實際給的結果；起始試樣免費，可隨時回看。");
 const recordList=add(history,"div",{class:"pr-records"});
 const publicProgress=add(history,"p",{class:"pr-note",role:"status","aria-live":"polite","data-probe-progress":"1"});
 const rules=add(layout,"section",{class:"pr-rulebook"});
 add(rules,"h4",{},"可能的六種規則");
 add(rules,"p",{class:"pr-note"},theme.kind==="order"?"上排 1、2、3 是送入時的位置，下排數字表示機器從哪一格拿圖案。例如 1、3、2 代表第一格不變，後兩格對調。":"第一個數字是要朝背面的牌，箭頭指向被機器翻面的另一張牌。觸發牌本身不會被翻。");
 const ruleList=add(rules,"div",{class:"pr-rules"});
 const ruleButtons=new Map();
 for(const r of theme.rules){
   const b=button(ruleList,r.name,()=>{
     if(disposed)return;const next=selectProbeRule(theme,state,r.id);if(next===state)return;state=next;snd("interaction");tell("已選「"+r.name+"」。可先取得更多證據，再確認規則。",false,"rule");render();
   },{class:"pr-rule","data-probe-rule":r.id,"aria-pressed":"false",title:r.name});
   b.innerHTML=ruleHTML(theme,r);ruleButtons.set(r.id,b);
 }
 const foot=add(rules,"div",{class:"pr-foot"});
 const submit=button(foot,"確認所選規則",()=>{
   if(disposed)return;const r=submitProbe(theme,state);const prev=state.status;state=r.state;
   tell(r.reason,state.status==="failure"||!r.accepted,"rule");
   if(prev==="active"&&state.status!=="active"){snd(state.result.success?"success":"failure");onResult({...state.result});}
   else if(!r.accepted)snd("error");render();
 },{class:"pr-primary","data-probe-submit":"1"});
 const reset=button(foot,"重新挑戰",()=>resetRound(),{class:"pr-clear","data-probe-reset":"1"});
 function resetRound(){if(disposed)return;onReset();state=createProbeState(theme);tell("先點三格改變圖案，再送出測試。每次收到的結果都來自同一部機器。");render();}
 function render(flash=false){
   const terminal=state.status!=="active",exhausted=state.probes>=theme.limit;
   const progress=probeProgress(theme,state);budget.textContent="測試 "+state.probes+"／"+theme.limit+"（剩 "+(theme.limit-state.probes)+" 次）";
   publicProgress.textContent=(progress.enough?"✓ 已有足夠證據區分規則":"○ 目前還無法唯一分辨規則")+(progress.chosen?" ・已選規則":" ・尚未選規則")+(!terminal&&!exhausted&&progress.repeated?"。目前準備送出的圖案與舊紀錄相同，重送不會增加新資訊。":"");
   root.dataset.probeStatus=state.status;
   for(let i=0;i<3;i++){
      const v=state.input[i],b=slotButtons[i];b.innerHTML=`<span class="pr-slot-index">第 ${i+1} 格</span>${tileHTML(theme,i,v)}<span class="pr-flip-note">${theme.kind==="order"?"點此換紋":"點此翻面"}</span>`;
      b.setAttribute("aria-label","第"+(i+1)+"格 "+tileName(theme,i,v)+"，點此切換");b.disabled=terminal||exhausted;
   }
   clear.disabled=send.disabled=terminal||exhausted;
   const latest=state.records.at(-1);
   receivedLabel.textContent=latest.kind==="sample"?"起始試樣回件":"第 "+state.probes+" 次試送回件";
   receivedRack.innerHTML=rowHTML(theme,latest.output,{label:true});
   if(flash){receivedRack.classList.remove("pr-flash");void receivedRack.offsetWidth;receivedRack.classList.add("pr-flash");}else receivedRack.classList.remove("pr-flash");
   recordList.replaceChildren();
   state.records.forEach((record,i)=>{
     const wrong=state.status==="failure"&&state.result?.recordIndex===i,duplicate=i>0&&state.records.slice(0,i).some(prev=>same(prev.input,record.input));
     const row=add(recordList,"div",{class:"pr-record"+(wrong?" pr-record-conflict":""),"data-probe-record":i});
     add(row,"strong",{},(record.kind==="sample"?"試樣":"第"+i+"次")+(wrong?" ・不符":duplicate?" ・重複":""));
     add(row,"span",{class:"pr-record-rack","aria-label":"送出 "+record.input.map((x,j)=>tileName(theme,j,x)).join("、")},rowHTML(theme,record.input));
     add(row,"span",{class:"pr-arrow","aria-hidden":"true"},"→");
     add(row,"span",{class:"pr-record-rack","aria-label":"回件 "+record.output.map((x,j)=>tileName(theme,j,x)).join("、")},rowHTML(theme,record.output));
   });
   for(const [id,b] of ruleButtons){b.disabled=terminal;b.setAttribute("aria-pressed",String(state.selected===id));}
   submit.disabled=terminal||!state.selected;
   status.dataset.result=state.status;if(state.result?.success)status.dataset.kind="success";
 }
 container.append(root);tell("先點三格改變圖案，再送出測試。每次收到的結果都來自同一部機器。");render();
 return {getState:()=>({...clone(state),disposed,finished:state.status!=="active"}),reset:resetRound,dispose:()=>{if(disposed)return;disposed=true;root.remove();}};
}
export const games=[{id:"C57",name:"主動探碼",versions:[{id:"C57-3",name:"規則實驗",themes:Object.values(probeThemes).map(t=>({academyId:t.academyId,label:t.label,playerGuide:t.playerGuide}))}],resolveConfig,mount:mountProbe}];

export function resolveConfig({versionId,academyId,config}){
 if(versionId!=='C57-3')throw Error('未知規則實驗版本');
 return resolveExternalConfig({config,fallback:()=>clone(probeThemes[academyId]),validate:f=>{
  const {apparatus:privateState,...pub}=f;assertFixtureShape(pub,Object.values(probeThemes));
  if(f.academyId!==academyId||!privateState||!['order','fold'].includes(f.kind)||f.limit!==2||f.rules.length!==6||new Set(f.rules.map(r=>r.id)).size!==6)throw Error('試件資料不符');
  let valid=f.kind==='order'?r=>Array.isArray(r.order)&&r.order.length===3&&new Set(r.order).size===3&&r.order.every(v=>[0,1,2].includes(v)):r=>[0,1,2].includes(r.sensor)&&[0,1,2].includes(r.target)&&r.sensor!==r.target;
  if(!valid(privateState)||!f.rules.every(valid)||!f.rules.some(r=>f.kind==='order'?same(r.order,privateState.order):r.sensor===privateState.sensor&&r.target===privateState.target))throw Error('試件未對應公開候選');
  const inputs=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1]),obs=(r,a)=>JSON.stringify(transform(f,r,a));
  const tree=(c,k)=>c.length===1||k>0&&inputs.some(a=>{let groups=new Map;for(const r of c){const z=obs(r,a);groups.set(z,[...groups.get(z)??[],r]);}return groups.size>1&&[...groups.values()].every(q=>tree(q,k-1));});
  if(!tree(f.rules,f.limit))throw Error('規則實驗不可唯一辨識');
 }});
}
