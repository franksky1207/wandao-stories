import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C01 七巧板、C57-1/2 主動探碼。真實幾何與有限觀測權威；M11僅離線。 */
const clone=x=>structuredClone(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const eps=1e-7;
const shapes={
 L1:[[0,0],[2,0],[0,2]],L2:[[0,0],[2,0],[0,2]],
 M:[[0,0],[2,0],[1,1]],S1:[[0,0],[1,0],[0,1]],S2:[[0,0],[1,0],[0,1]],
 Q:[[0,0],[1,0],[1,1],[0,1]],P:[[0,0],[1,0],[2,1],[1,1]]
};
const names={L1:'大三角甲',L2:'大三角乙',M:'中三角',S1:'小三角甲',S2:'小三角乙',Q:'正方片',P:'斜四邊片'};
const shortNames={L1:'大甲',L2:'大乙',M:'中',S1:'小甲',S2:'小乙',Q:'方',P:'斜'};
const colors={L1:'#39a99c',L2:'#e6b15c',M:'#a089dc',S1:'#dd8b78',S2:'#87b5e8',Q:'#70b97f',P:'#ce83b7'};
const ids=Object.keys(shapes);
const mask=s=>s.split(',').map(k=>[...k].map(Number));
const pose=(id,x,y,rot=0,flip=false)=>({id,x,y,rot,flip});
const locked=(right=false)=>[pose('L1',1,1,4,true),pose('L2',1,1,0,true),right?pose('M',3,1,6,false):pose('M',1,0,4,false)];
// Silhouette cells describe ONLY visible outer boundary/coverage. No solved internal partition in runtime.
const tg={
 'C01-1:04':{academyId:'04',label:'展城・巨帽紙樣',site:'空間學院',width:4,height:4,material:'織紋展布',style:'space',mask:mask('021,022,101,102,110,111,112,113,120,121,122,123,130,131,132,133,202,203,210,211,212,213,220,221,222,223,231,232,322,323,330,333'),anchors:[]},
 'C01-1:36':{academyId:'36',label:'開席谷・歪腳茶托',site:'美食學院',width:5,height:3,material:'琉璃糖片',style:'food',mask:mask('010,011,012,013,020,021,022,023,101,102,110,111,112,113,120,121,202,203,210,211,212,213,220,223,310,311,312,313,320,321,422,423'),anchors:[]},
 'C01-2:01':{academyId:'01',label:'萬形原野・巨鳥斜翼',site:'數學學院',width:4,height:4,material:'晶石拼片',style:'math',mask:mask('010,011,020,021,022,023,102,103,110,111,112,113,120,121,122,123,131,132,210,211,212,213,220,221,222,223,230,233,312,313,320,323'),anchors:locked(true)},
 'C01-2:36':{academyId:'36',label:'開席谷・古書蛋糕模',site:'美食學院',width:4,height:4,material:'糖霜印片',style:'food',mask:mask('011,012,020,021,022,023,101,102,110,111,112,113,120,121,122,123,131,132,202,203,210,211,212,213,220,221,222,223,230,233,312,313'),anchors:locked(false)}
};
const tGuide=f=>({
 goal:'把七片'+f.material+'拼進金框剪影，整個'+f.label.split('・')[1]+'都要填滿。'+(f.anchors.length?'已鎖住的三片不可移，另外四片要自己拼。':''),
 controls:'先點下方一片，再點剪影上的格點。格點會對準拼片左上白色圓點（不是片中心）。已放片也可拖移；可旋轉、翻面或收回。',
 success:'七片同時完整在金框內，彼此不能重疊、不能留下空白。'+(f.anchors.length?'鎖住的片必須留在原位。':''),
 failure:'放到金框外或壓到其他片不會移動，會指出原因。可任意改拼、免費重試相同剪影。',
 rules:['每次旋轉45度；翻面是左右鏡射，不是旋轉。定位會貼近半格格點；白色定位圓可能位在斜片輪廓外。','已放片可拖到別處；若轉不動，先收回再旋轉。沒有限時或步數限制。',f.anchors.length?'帶鎖的金邊拼片固定，翻形方向可能和斜孔不同。':'每片只能用一次，不能縮放或切開。'],
 demo:['例如一片放在輪廓外，即使只露出一角也不能算覆蓋；移動或旋轉後再試。'],
 hint:'先比較輪廓最寬、最尖及凹進去的地方，想想哪種片形適合。'+(f.anchors.length?'斜四邊形翻面前後的斜邊方向不同；先觀察兩端斜度再放。':'不要把兩片都能補的位置先封死，留出其他片的空間。')
});
export function getTangramFixture(key){return clone(tg[key]);}
export const listTangramFixtures=()=>Object.keys(tg);
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const signed=p=>p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-a[1]*b[0]},0)/2;
const area=p=>Math.abs(signed(p));
const ccw=p=>signed(p)<0?[...p].reverse():p;
export function piecePolygon(q){
 const a=q.rot*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
 const ps=shapes[q.id].map(([x,y])=>{x=q.flip?-x:x;return [x*c-y*s,x*s+y*c]});
 const mx=Math.min(...ps.map(p=>p[0])),my=Math.min(...ps.map(p=>p[1]));
 return ccw(ps.map(([x,y])=>[x-mx+q.x,y-my+q.y]));
}
const tri=([x,y,d])=>{const v=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];return [v[d],v[(d+1)%4],[x+.5,y+.5]]};
function overlapArea(a,b){
 let out=ccw(a);
 for(let i=0;i<b.length&&out.length;i++){
   const p=b[i],q=b[(i+1)%b.length],next=[];
   for(let j=0;j<out.length;j++){const x=out[j],y=out[(j+1)%out.length],u=cross(p,q,x),v=cross(p,q,y);
    if(u>=-eps)next.push(x);
    if((u>=-eps)!==(v>=-eps)){const t=u/(u-v);next.push([x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t]);}
   }
   out=next;
 }
 return out.length>2?area(out):0;
}
const cover=(f,poly)=>f.mask.reduce((n,t)=>n+overlapArea(poly,tri(t)),0);
const fixed=(f,id)=>f.anchors.some(p=>p.id===id);
const snap=n=>Math.round(n*2)/2;
const goodPose=q=>q&&ids.includes(q.id)&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Math.abs(q.x)<20&&Math.abs(q.y)<20&&Number.isInteger(q.rot)&&q.rot>=0&&q.rot<8&&typeof q.flip==='boolean';
export function inspectTangram(f,s){
 let covered=0;const poses=Object.values(s.placed),conflicts=[],outside=[];
 for(let i=0;i<poses.length;i++){const p=poses[i];if(!goodPose(p)){outside.push(p.id);continue;}const poly=piecePolygon(p),inside=cover(f,poly);
  covered+=inside;if(area(poly)-inside>eps)outside.push(p.id);
  for(let j=0;j<i;j++)if(overlapArea(poly,piecePolygon(poses[j]))>eps)conflicts.push([p.id,poses[j].id]);
 }
 const anchorsOK=f.anchors.every(p=>eq(s.placed[p.id],p)),all=ids.every(id=>s.placed[id]&&s.placed[id].id===id);
 return {count:poses.length,covered,remaining:Math.max(0,8-covered),conflicts,outside,anchorsOK,success:all&&poses.length===7&&anchorsOK&&!conflicts.length&&!outside.length&&Math.abs(covered-8)<eps};
}
export function createTangramState(f){
 const placed=Object.fromEntries(f.anchors.map(p=>[p.id,clone(p)])),draft=Object.fromEntries(ids.map(id=>[id,{rot:0,flip:false}]));
 for(const p of f.anchors)draft[p.id]={rot:p.rot,flip:p.flip};
 return {status:'active',placed,draft,selected:null,last:'先選一片，再點金框內的格點。',error:false,result:null};
}
const reject=(s,reason)=>({...s,last:reason,error:true});
function finishTangram(f,s){const z=inspectTangram(f,s);return z.success?{...s,status:'success',result:{success:true,reason:'七片已完整填滿，沒有重疊或露出金框。'}}:s;}
function attempt(f,s,q){
 if(!goodPose(q))return reject(s,'無效的拼片位置。');
 if(fixed(f,q.id))return reject(s,names[q.id]+'帶鎖，不能移動。');
 const poly=piecePolygon(q);
 if(area(poly)-cover(f,poly)>eps)return reject(s,names[q.id]+'有一部分超出金框或落在空缺，請改位置或方向。');
 for(const old of Object.values(s.placed))if(old.id!==q.id&&overlapArea(poly,piecePolygon(old))>eps)return reject(s,names[q.id]+'與'+names[old.id]+'重疊，兩片不能壓在一起。');
 return finishTangram(f,{...s,selected:q.id,placed:{...s.placed,[q.id]:q},draft:{...s.draft,[q.id]:{rot:q.rot,flip:q.flip}},last:names[q.id]+'放好了。還有未覆蓋的剪影就繼續拼。',error:false});
}
export function tangramReduce(f,s,a){
 if(s.status!=='active'||!a)return s;
 if(a.type==='select'){if(!ids.includes(a.id))return s;return {...s,selected:a.id,last:fixed(f,a.id)?names[a.id]+'是固定錨片，不能移動。':'已選'+names[a.id]+'，可旋轉、翻面或放進剪影。',error:fixed(f,a.id)};}
 const id=s.selected;if(!id)return reject(s,'先點選一個拼片。');
 if(fixed(f,id))return reject(s,names[id]+'帶鎖，不能移動、翻面或收回。');
 if(a.type==='place'){if(!Number.isFinite(a.x)||!Number.isFinite(a.y))return reject(s,'請點選板上的位置。');return attempt(f,s,pose(id,snap(a.x),snap(a.y),s.draft[id].rot,s.draft[id].flip));}
 if(a.type==='remove'){if(!s.placed[id])return reject(s,names[id]+'本來就在托盤。');const placed={...s.placed};delete placed[id];return {...s,placed,last:'已收回'+names[id]+'，可重新調整。',error:false};}
 if(a.type==='rotate'||a.type==='flip'){
  const d=s.draft[id],next={rot:a.type==='rotate'?(d.rot+1)%8:d.rot,flip:a.type==='flip'?!d.flip:d.flip};
  if(s.placed[id])return attempt(f,s,{...s.placed[id],...next});
  return {...s,draft:{...s.draft,[id]:next},last:names[id]+(a.type==='rotate'?'已旋轉45度。':'已左右翻面。'),error:false};
 }
 return s;
}
const keyEdge=(a,b)=>[a.join(':'),b.join(':')].sort().join('_');
function outline(f){
 const m=new Map();
 for(const v of f.mask){const ps=tri(v);for(let i=0;i<3;i++){const a=ps[i],b=ps[(i+1)%3],k=keyEdge(a,b);if(m.has(k))m.delete(k);else m.set(k,[a,b]);}}
 return [...m.values()].map(([a,b])=>'M'+a.join(' ')+'L'+b.join(' ')).join(' ');
}
const polygonPoints=p=>p.map(v=>v.join(',')).join(' ');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(t,cls='',html='')=>{let q=document.createElement(t);if(cls)q.className=cls;if(html)q.innerHTML=html;return q;};
const append=(p,t,c='',h='')=>{let q=el(t,c,h);p.append(q);return q;};
function button(p,label,attr,fn){const b=append(p,'button','d3-button');b.type='button';b.textContent=label;for(const [k,v] of Object.entries(attr))b.setAttribute(k,v);b.onclick=fn;return b;}
const themeCSS=`
.d3-shell{display:grid;gap:10px;min-width:0;color:#f4eee2;--gold:#e3bd75}.d3-shell h3,.d3-shell h4,.d3-shell p{margin:0}.d3-shell h3{font-size:1.04rem;color:#ffdc9b}.d3-shell .d3-board,.d3-shell .d3-card{border:1px solid #8d7350;border-radius:12px;padding:10px;background:radial-gradient(ellipse at 35% 0,#233f48,#122631 68%)}.d3-titlebar{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}.d3-titlebar span{font-size:.85rem;color:#edc47e}.d3-tangram-stage{width:100%;max-height:360px;display:block;aspect-ratio:5/4;touch-action:none;border-radius:10px;background:#101d28;box-shadow:inset 0 0 36px #050d1b}.d3-tangram-stage polygon[data-tangram-piece]{cursor:grab}.d3-shell[data-theme=food] .d3-board{background:radial-gradient(ellipse at 25% 0,#784f3a,#292434 75%)}.d3-shell[data-theme=space] .d3-board{background:radial-gradient(ellipse at 25% 0,#335d7c,#132636 75%)}.d3-shell .d3-tray,.d3-shell .d3-controls,.d3-shell .d3-options{display:flex;flex-wrap:wrap;gap:6px}.d3-shell .d3-button{border:1px solid #ac9970;border-radius:7px;background:#263841;color:#fff3d6;min-height:42px;padding:7px 10px;cursor:pointer;font:inherit}.d3-shell .d3-button[aria-pressed=true]{outline:2px solid #ffdf81;background:#635131;color:#fff}.d3-shell .d3-button:disabled{opacity:.55;cursor:default}.d3-shell .d3-piece{flex:1 0 64px;min-width:0;display:grid;justify-items:center;gap:2px;padding:4px;font-size:.76rem;line-height:1.1;min-height:65px}.d3-shell .d3-piece svg{width:40px;height:31px}.d3-shell .d3-piece[data-onboard=true]{opacity:.74}.d3-shell .d3-status{padding:9px;border-radius:7px;background:#254253;min-height:38px;line-height:1.4;overflow-wrap:anywhere}.d3-shell .d3-status[data-error=true]{background:#57343b;color:#ffdbcc;border-left:4px solid #f49b75}.d3-shell .d3-status[data-terminal=true]{background:#315b44}.d3-shell .d3-probe-controls{display:grid;gap:7px}.d3-list{display:flex;gap:5px;flex-wrap:wrap}.d3-shell .d3-code{min-height:49px;min-width:54px;font-size:1.15rem;font-weight:650}.d3-shell .d3-codeword{display:inline-flex;gap:4px;align-items:center;white-space:nowrap}.d3-token{display:inline-grid;place-items:center;min-width:29px;padding:5px;border-radius:7px;border:1px solid #f1d694;background:linear-gradient(135deg,#775c33,#3c3931);color:#fff4d8;font-size:1rem;font-weight:800}.d3-shell .d3-probe-board{display:grid;gap:8px}.d3-shell .d3-record{padding:7px;background:#162936;border:1px solid #627384;border-radius:7px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.d3-shell .d3-record[data-conflict=true]{border-color:#ed967d;background:#603839}.d3-shell .d3-panels{display:grid;grid-template-columns:1fr 1fr;gap:8px}.d3-shell .d3-pan{min-height:73px;border-radius:14px 14px 50px 50px;border-bottom:3px solid #d6ae61;padding:8px;text-align:center;background:#192d38}.d3-shell .d3-pan span{font-size:.86rem;color:#f2d89e}.d3-shell .d3-beam{display:block;width:100%;height:60px;max-height:60px;overflow:visible}.d3-shell .d3-bead{flex:1 0 60px;display:grid;gap:2px;justify-items:center;font-weight:700}.d3-shell .d3-bead[data-pan="L"]{background:#214f60;border-color:#89deed}.d3-shell .d3-bead[data-pan="R"]{background:#5a4231;border-color:#e6be83}.d3-shell .d3-bead small{font-size:.72rem;color:#fff3d6}.d3-shell .d3-hinttext{color:#f0cb8f;font-size:.9rem;line-height:1.4}.d3-shell .d3-bead b{font-size:1.05rem}.d3-shell .d3-board .d3-controls{margin-top:4px}.d3-selected-preview{display:flex;align-items:center;gap:8px;padding:5px 7px;margin-top:5px;border:1px dashed #c9b16d;border-radius:8px;color:#ffefc2;font-size:.85rem;line-height:1.3}.d3-selected-preview svg{width:52px;height:44px;flex:none}.d3-selected-preview strong{color:#ffe58d}.d3-selected-preview[data-empty=true]{display:none}.d3-shell .d3-board h4{font-size:.95rem;color:#f9d29a}.d3-shell[data-theme=light] .d3-card{background:radial-gradient(ellipse at 25% 0,#574761,#192c38 70%)}@media(max-width:500px){.d3-shell{gap:7px}.d3-shell .d3-board,.d3-shell .d3-card{padding:7px}.d3-tangram-stage{max-height:280px}.d3-shell .d3-button{padding:6px 8px;min-height:44px}.d3-shell .d3-piece{flex-basis:55px;min-height:66px}.d3-shell .d3-token{min-width:27px;padding:4px}.d3-shell .d3-record{font-size:.86rem}.d3-shell .d3-bead{flex-basis:53px}.d3-shell .d3-panels{gap:5px}}@media(max-height:480px) and (orientation:landscape){.d3-tangram-stage{max-height:260px}}`;
function mountTangram({container,versionId,academyId,playSound,onReset=()=>{},onResult=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config});
 let s=createTangramState(f),disposed=false,drag=null;
 const root=el('section','d3-shell');root.dataset.theme=f.style;root.dataset.tangram='1';append(root,'style','',themeCSS);
 const header=append(root,'div','d3-titlebar');append(header,'h3','',esc(f.label));const count=append(header,'span');
 const board=append(root,'div','d3-board'),stage=append(board,'div');stage.innerHTML='<svg class="d3-tangram-stage" role="img" aria-label="金框拼圖片板" viewBox="-0.35 -0.35 '+(f.width+.7)+' '+(f.height+.7)+'"></svg>';
 const svg=stage.firstElementChild;
 const tray=append(root,'div','d3-tray'),cards={};
 for(const id of ids){let b=button(tray,'',{'data-tangram-pick':id},()=>doAction({type:'select',id}));b.classList.add('d3-piece');cards[id]=b;}
 const preview=append(board,'div','d3-selected-preview');preview.dataset.empty='true';
 const controls=append(board,'div','d3-controls');
 const rotate=button(controls,'↻ 旋轉 45°',{'data-tangram-rotate':'1'},()=>doAction({type:'rotate'}));
 const flip=button(controls,'↔ 翻面',{'data-tangram-flip':'1'},()=>doAction({type:'flip'}));
 const remove=button(controls,'收回拼片',{'data-tangram-remove':'1'},()=>doAction({type:'remove'}));
 const reset=button(controls,'重新挑戰',{'data-tangram-reset':'1'},resetRound);
 const note=append(root,'p','d3-status');note.setAttribute('aria-live','polite');
 function doAction(a){if(disposed||s.status!=='active')return;const old=s;s=tangramReduce(f,s,a);if(s!==old){playSound?.(s.error?'error':s.result?'success':'interaction');render();if(s.result&&!old.result)onResult(s.result);}}
 function point(e){let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;let q=p.matrixTransform(svg.getScreenCTM().inverse());return [q.x,q.y];}
 svg.addEventListener('pointerdown',e=>{if(disposed||s.status!=='active'||drag)return;e.preventDefault();const pt=point(e),clicked=e.target.closest?.('[data-tangram-piece]')?.dataset.tangramPiece,id=s.selected&&!s.placed[s.selected]?null:clicked;
  if(id){doAction({type:'select',id});const p=s.placed[id];drag={id,pt,px:p?.x,py:p?.y,moved:false,pointerId:e.pointerId};}else drag={id:null,pt,moved:false,pointerId:e.pointerId};
  try{svg.setPointerCapture(e.pointerId);}catch{}
  if(!id)showGhost(pt[0],pt[1]);
 });
 function clearGhost(){svg.querySelector('[data-d3-ghost]')?.remove();preview.querySelector('[data-d3-placement]')?.remove();}
 function showGhost(x,y){clearGhost();const id=s.selected;if(!id||fixed(f,id)||s.status!=='active')return;const d=s.draft[id],q=pose(id,snap(x),snap(y),d.rot,d.flip),ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');g.setAttribute('data-d3-ghost','1');g.setAttribute('pointer-events','none');const sh=document.createElementNS(ns,'polygon');sh.setAttribute('points',polygonPoints(piecePolygon(q)));const poly=piecePolygon(q),outside=area(poly)-cover(f,poly)>eps,collides=Object.values(s.placed).some(old=>old.id!==id&&overlapArea(poly,piecePolygon(old))>eps),ok=!outside&&!collides;
 g.setAttribute('data-placement-ok',String(ok));sh.setAttribute('fill',colors[id]);sh.setAttribute('fill-opacity','.42');sh.setAttribute('stroke',ok?'#b9f3ad':'#ffab9f');sh.setAttribute('stroke-width','.055');sh.setAttribute('stroke-dasharray','.09 .06');g.append(sh);const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',q.x);dot.setAttribute('cy',q.y);dot.setAttribute('r','.064');dot.setAttribute('fill','#fff');dot.setAttribute('stroke','#21313b');dot.setAttribute('stroke-width','.035');g.append(dot);svg.append(g);const label=document.createElement('small');label.dataset.d3Placement='1';label.textContent=outside?'此位置會超出金框':collides?'此位置會和已放拼片重疊':'此位置拼片可放（未檢查整題解答）';label.style.color=ok?'#d5f8ba':'#ffc2b5';preview.append(label);}
 svg.addEventListener('pointermove',e=>{const p=point(e);if(!drag){if(s.selected&&!s.placed[s.selected])showGhost(...p);return;}if(drag.pointerId!==e.pointerId)return;if(Math.hypot(p[0]-drag.pt[0],p[1]-drag.pt[1])>.12)drag.moved=true;if(drag.id&&drag.moved)showGhost(drag.px+p[0]-drag.pt[0],drag.py+p[1]-drag.pt[1]);else if(!drag.id)showGhost(...p);});
 svg.addEventListener('pointerleave',()=>{if(!drag)clearGhost();});
 svg.addEventListener('pointerup',e=>{if(!drag||drag.pointerId!==e.pointerId)return;const d=drag;cancelDrag();const p=point(e);
  if(d.id&&d.moved)doAction({type:'place',x:d.px+p[0]-d.pt[0],y:d.py+p[1]-d.pt[1]});
  else if(!d.id)doAction({type:'place',x:p[0],y:p[1]});
 });
 function cancelDrag(){const id=drag?.pointerId;drag=null;clearGhost();try{if(id!==undefined&&svg.hasPointerCapture(id))svg.releasePointerCapture(id);}catch{}}
 svg.addEventListener('pointercancel',e=>{if(drag?.pointerId===e.pointerId)cancelDrag();});
 svg.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId){drag=null;clearGhost();}});
 const onVisibility=()=>{if(document.hidden)cancelDrag();};document.addEventListener('visibilitychange',onVisibility);
 function resetRound(){if(disposed)return;cancelDrag();onReset();s=createTangramState(f);render();}
 function render(){
  const stat=inspectTangram(f,s);root.dataset.state=s.status;count.textContent='已放 '+stat.count+'／7片・剩餘 '+Math.round(stat.remaining/8*100)+'%';
  const dots=[];for(let y=0;y<=f.height;y+=.5)for(let x=0;x<=f.width;x+=.5)dots.push('<circle cx="'+x+'" cy="'+y+'" r=".025" fill="#bed9d7" opacity=".42"/>');
  const face=f.mask.map(v=>'<polygon points="'+polygonPoints(tri(v))+'" fill="#344c54" stroke="#344c54" stroke-width=".017"/>').join('');
  const gradients='<defs>'+ids.map(id=>'<linearGradient id="d3-material-'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4d2" stop-opacity=".92"/><stop offset=".20" stop-color="'+colors[id]+'"/><stop offset=".82" stop-color="'+colors[id]+'"/><stop offset="1" stop-color="#384750"/></linearGradient>').join('')+'</defs>';
  const pieces=Object.values(s.placed).map(p=>{
    const center=piecePolygon(p).reduce((a,b)=>[a[0]+b[0]/shapes[p.id].length,a[1]+b[1]/shapes[p.id].length],[0,0]);
    return '<polygon data-tangram-piece="'+p.id+'" points="'+polygonPoints(piecePolygon(p))+'" fill="url(#d3-material-'+p.id+')" stroke="'+(p.id===s.selected?'#fff3a4':fixed(f,p.id)?'#fddd89':'#1a2a36')+'" stroke-width="'+(p.id===s.selected?'.075':'.045')+'" stroke-linejoin="round"/><text x="'+center[0]+'" y="'+(center[1]+.05)+'" text-anchor="middle" font-size=".15" fill="#101d28" pointer-events="none" font-weight="900">'+(fixed(f,p.id)?'鎖':shortNames[p.id])+'</text>';
  }).join('');
  svg.innerHTML=gradients+face+'<g>'+dots.join('')+'</g><path d="'+outline(f)+'" stroke="#f8d68b" stroke-width=".047" stroke-linejoin="round" fill="none"/>'+pieces;
  for(const id of ids){const b=cards[id],d=s.draft[id],p=piecePolygon(pose(id,0,0,d.rot,d.flip));const w=Math.max(...p.map(x=>x[0])),h=Math.max(...p.map(x=>x[1]));
   b.innerHTML='<svg viewBox="-.1 -.1 '+(w+.2)+' '+(h+.2)+'"><polygon points="'+polygonPoints(p)+'" fill="'+colors[id]+'" stroke="#fff0bf" stroke-width=".07"/><circle cx="0" cy="0" r=".11" fill="#fff" stroke="#243542" stroke-width=".05"/></svg><span>'+names[id]+(fixed(f,id)?'・鎖':s.placed[id]?'・已放':'')+'</span>';
   b.setAttribute('aria-pressed',String(id===s.selected));b.dataset.onboard=String(!!s.placed[id]);b.disabled=s.status!=='active';
  }
  preview.dataset.empty=String(!s.selected||s.status!=='active');
  if(s.selected&&s.status==='active'){const id=s.selected,d=s.draft[id],p=piecePolygon(pose(id,0,0,d.rot,d.flip)),w=Math.max(...p.map(p=>p[0])),h=Math.max(...p.map(p=>p[1]));preview.innerHTML='<svg viewBox="-.18 -.18 '+(w+.36)+' '+(h+.36)+'"><polygon points="'+polygonPoints(p)+'" fill="'+colors[id]+'" stroke="#fff0bf" stroke-width=".07"/><circle cx="0" cy="0" r=".12" fill="#fff" stroke="#20323b" stroke-width=".055"/></svg><span><strong>'+names[id]+'</strong> · 白色圓點是放置基準。點盤面格點會對齊白點，不是拼片中心。旋轉、翻面後白點仍是左上角。'+(fixed(f,id)?' 這片已鎖定。':'')+'</span>';}
  rotate.disabled=flip.disabled=remove.disabled=s.status!=='active'||!s.selected;
  note.textContent=s.result?.reason??s.last;note.dataset.error=String(s.error);note.dataset.terminal=String(s.status!=='active');
 }
 container.append(root);render();
 return {getState:()=>({...clone(s),finished:s.status!=='active',dragging:!!drag,disposed}),reset:resetRound,dispose:()=>{if(!disposed){disposed=true;cancelDrag();document.removeEventListener('visibilitychange',onVisibility);root.remove();}}};
}

// Probe challenge apparatus holds actual hidden physical state. Public records and sufficiency only.
const codeThemes={
 'C57-1:20':{academyId:'20',label:'百幕機城・幕板接面序碼',site:'機械學院',style:'code',kind:'code',symbols:['齒','環','晶'],codes:[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],secret:[1,0,2],sample:[0,0,0],limit:2},
 'C57-1:25':{academyId:'25',label:'百萬屜・重複落件封碼',site:'資訊學院',style:'code',kind:'code',symbols:['石','羽'],codes:[[0,0,1],[0,1,0],[1,0,0],[0,1,1]],secret:[0,1,0],sample:[0,1,1],limit:1}
};
const scaleThemes={
 'C57-2:21':{academyId:'21',label:'蛻質樣本・偏重九珠',site:'鍊金學院',style:'heavy',kind:'scale',matter:'珠',heavier:true,secret:7,limit:2},
 'C57-2:39':{academyId:'39',label:'席砂環・偏輕仿件',site:'遺物學院',style:'light',kind:'scale',matter:'環',heavier:false,secret:4,limit:2}
};
const pb={...codeThemes,...scaleThemes};
const labels='ABCDEFGHI'.split('');
const result=(success,reason,recordIndex=null)=>({success,reason,recordIndex});
const codeValid=(f,a)=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isInteger(n)&&n>=0&&n<f.symbols.length);
export function codeEvidence(a,b){
 const exact=a.filter((v,i)=>v===b[i]).length;
 let shared=0;for(const k of new Set(a)){shared+=Math.min(a.filter(v=>v===k).length,b.filter(v=>v===k).length)}
 return {exact,wrong:shared-exact};
}
const scaleValid=a=>Array.isArray(a)&&a.length===9&&a.every(v=>['-','L','R'].includes(v))&&a.includes('L')&&a.includes('R');
export function scaleEvidence(a,secret,heavy){
 const total=k=>a.reduce((n,p,i)=>n+(p===k?1+(i===secret?(heavy?1:-.5):0):0),0);
 const d=total('L')-total('R');return d>0?'L':d<0?'R':'=';
}
const observed=(f,a,truth=f.secret)=>f.kind==='code'?codeEvidence(a,truth):scaleEvidence(a,truth,f.heavier);
const candidates=f=>f.kind==='code'?f.codes:Array.from({length:9},(_,i)=>i);
function matching(f,records){return candidates(f).filter(t=>records.every(r=>eq(observed(f,r.input,t),r.output)));}
export function getProbeFixture(key){const f=pb[key];if(!f)return null;const {secret,...pub}=f;return clone(pub);}
export const listProbeFixtures=()=>Object.keys(pb);
export function createProbeStateD(key,truth=null,config){
 const f=config??pb[key];if(!f)throw Error('無探碼題材');const initial=f.kind==='code'?f.sample:Array(9).fill('-');
 return {status:'active',draft:[...initial],records:f.kind==='code'?[{kind:'sample',input:[...initial],output:observed(f,initial,truth??f.secret)}]:[],selected:null,used:0,last:f.kind==='code'?'先看免費的起始紀錄，再選你想送出的三格符號。':'點物件依序選左盤、右盤或不放，再送秤。',error:false,result:null};
}
export function probeProgressD(key,s,config){const f=config??pb[key];return {enough:matching(f,s.records).length===1,used:s.used,limit:f.limit,repeated:s.records.some(r=>eq(r.input,s.draft)),chosen:s.selected!==null};}
export function probeReduceD(key,s,a,truth=null,config){
 const f=config??pb[key],real=truth??f.secret,valid=v=>f.kind==='code'?codeValid(f,v):scaleValid(v);
 if(s.status!=='active'||!a)return s;
 if(a.type==='edit'){
  if(s.used>=f.limit)return reject(s,'探測次數已用完，可依已有紀錄選答案。');
  const i=a.index,n=f.kind==='code'?3:9;if(!Number.isInteger(i)||i<0||i>=n)return reject(s,'這裡不能操作。');
  return {...s,draft:s.draft.map((v,j)=>j!==i?v:f.kind==='code'?(v+1)%f.symbols.length:({'-':'L','L':'R','R':'-'})[v]),last:'已更改準備送出的資料，還沒消耗探測次數。',error:false};
 }
 if(a.type==='clear'){if(s.used>=f.limit)return reject(s,'探測次數已用完。');return {...s,draft:f.kind==='code'?[...f.sample]:Array(9).fill('-'),last:'已清空／恢復準備區。',error:false};}
 if(a.type==='probe'){
  if(s.used>=f.limit)return reject(s,'探測次數已用完。請根據已取得紀錄選答案。');
  if(!valid(s.draft))return reject(s,'左右盤至少各放一件才能比較。');
  const output=observed(f,s.draft,real);
  return {...s,used:s.used+1,records:[...s.records,{kind:'probe',input:[...s.draft],output}],last:'已取得實際結果。可往下比對紀錄。',error:false};
 }
 if(a.type==='select'){if(!candidates(f).some(c=>eq(c,a.value)))return reject(s,'請選公開的答案項目。');return {...s,selected:clone(a.value),last:'已選擇答案。可以先蒐集更多證據，再按確認。',error:false};}
 if(a.type==='submit'){
  if(s.selected===null)return reject(s,'請先選擇你推得的答案。');
  if(!Number.isInteger(s.used)||s.used<0||s.used>f.limit||s.records.length!==s.used+(f.kind==='code'?1:0)||s.records.some((r,i)=>!valid(r.input)||r.kind!==(f.kind==='code'&&i===0?'sample':'probe')||!eq(observed(f,r.input,real),r.output)))return reject(s,'觀測記錄不完整，請重新開始。');
  const list=matching(f,s.records);
  if(list.length!==1){
   if(s.used<f.limit)return reject(s,'目前的紀錄還能用不只一種答案解釋，不能只靠猜；可使用剩下的探測次數。');
   const r=result(false,'探測次數已用完，但仍有不同答案符合紀錄。下次換一種有不同資訊的測試；可免費重試。');
   return {...s,status:'failure',result:r,last:r.reason,error:true};
  }
  const ok=eq(s.selected,list[0]),idx=s.records.findIndex(r=>!eq(observed(f,r.input,s.selected),r.output));
  const r=result(ok,ok?'證據只剩一種可能，而且你成功選對了。':'你選的答案與'+(f.kind==='code'&&idx===0?'免費起始紀錄':'第 '+(f.kind==='code'?idx:idx+1)+' 次探測')+'結果不符。請比對實際紀錄與你的推測，下次再試。',ok?null:idx);
  return {...s,status:ok?'success':'failure',result:r,last:r.reason,error:!ok};
 }
 return s;
}
function pGuide(f){return f.kind==='code'?{
 goal:'找出被封住的三格排列。只知道幾個符號還不夠，要判斷它們在哪一格。',
 controls:'先看起始紀錄，再點三格換符號，按「送出探碼」。每次會告訴你有幾格符號和位置都對，以及有幾個符號對但位置不對。',
 success:'只有一個公開候選能解釋所有紀錄，而且你選對它，才可過關。',
 failure:'你有 '+f.limit+' 次額外探測機會；用完仍有多種可能，或已有唯一答案卻選錯，會保留紀錄並免費重試。',
 rules:['重複符號只能依實際出現次數計算，不能一個符號算好幾次。','可先選答案再測，但不夠證據不能靠猜通關。'],demo:['假設真碼是日月星、你送日星月，會回報正位1、錯位2。'],hint:'重送相同的排列不會增加辨識力。比較哪些候選可能同時產生起始結果，想想用什麼不同排列能把它們區分。'
 }:{
 goal:'九個'+f.matter+'中剛好一個偏'+(f.heavier?'重':'輕')+'，用天秤找出它。',
 controls:'點每件依序放進左盤、右盤、不放。兩盤至少各一件，按「秤重」看左重、右重或平衡；最多兩次。',
 success:'兩次以內的秤重紀錄只可能來自一個異常'+f.matter+'，且你選對它。',
 failure:'秤重用完仍有多種可能，或證據已足夠卻選錯，便保留紀錄並免費重試。兩盤不能空著。',
 rules:['其他八個重量相同，異物必定偏'+(f.heavier?'重':'輕')+'。每件同時只可在一盤。','不同件數也可秤，天秤依實際總重量傾斜；請考慮怎樣的分組最有辨識力。'],
 demo:['若兩盤比較後平衡，這個結果就可用來排除一部分猜測；根據兩盤的放法推理。'],
 hint:'秤重只有左重、右重、平衡三種結果。想想如何讓一次結果排除較多不同可能，別忘了沒上秤的物件。'
 };}
const codeText=(f,a)=>a.map(i=>f.symbols[i]).join('、');
const codeHtml=(f,a)=>'<span class="d3-codeword">'+a.map(i=>'<span class="d3-token">'+esc(f.symbols[i])+'</span>').join('')+'</span>';
const outText=r=>r==='='?'平衡':r==='L'?'左盤重':'右盤重';
const oneSide=(a,side)=>a.map((v,i)=>v===side?labels[i]:null).filter(Boolean).join('、')||'空盤';
function mountProbeD({container,versionId,academyId,playSound,onResult=()=>{},onReset=()=>{},config}){
 const key=versionId+':'+academyId,f=resolveConfig({versionId,academyId,config});
 let s=createProbeStateD(key,null,f),disposed=false;
 const root=el('section','d3-shell');root.dataset.theme=f.style;root.dataset.probed='1';append(root,'style','',themeCSS);
 const head=append(root,'div','d3-titlebar');append(head,'h3','',esc(f.label));const budget=append(head,'span');
 const lab=append(root,'div','d3-card d3-probe-board');append(lab,'h4','',f.kind==='code'?'準備送出三格符號':'點物件，選左盤／右盤／不放');
 const draft=append(lab,'div','d3-list'),edits=[];
 for(let i=0;i<(f.kind==='code'?3:9);i++){const b=button(draft,'',{'data-d3-edit':i},()=>doA({type:'edit',index:i}));b.classList.add(f.kind==='code'?'d3-code':'d3-bead');edits.push(b);}
 let pans=null,left=null,right=null,beam=null;
 if(f.kind==='scale'){
  pans=append(lab,'div','d3-panels');left=append(pans,'div','d3-pan');right=append(pans,'div','d3-pan');
  const b=append(lab,'div');b.innerHTML='<svg class="d3-beam" viewBox="0 0 280 60" aria-label="天秤最近一次秤重結果"></svg>';beam=b.firstChild;
 }
 const controls=append(lab,'div','d3-controls');
 const clear=button(controls,'恢復準備區',{'data-d3-clear':'1'},()=>doA({type:'clear'}));
 const send=button(controls,f.kind==='code'?'送出探碼':'送秤重',{'data-d3-probe':'1'},()=>doA({type:'probe'}));
 const note=append(lab,'p','d3-status');note.setAttribute('aria-live','polite');
 const history=append(root,'section','d3-card d3-probe-controls');append(history,'h4','','實際探測紀錄');const rows=append(history,'div','d3-probe-controls'),prog=append(history,'p','d3-hinttext');prog.setAttribute('aria-live','polite');
 const answers=append(root,'section','d3-card d3-probe-controls');append(answers,'h4','','選出唯一合理的答案');const list=append(answers,'div','d3-options'),btns=[];
 for(const v of candidates(f)){const b=button(list,f.kind==='code'?codeText(f,v):labels[v]+f.matter+'偏'+(f.heavier?'重':'輕'),{'data-d3-choice':f.kind==='code'?v.join(''):String(v)},()=>doA({type:'select',value:v}));if(f.kind==='code')b.innerHTML=codeHtml(f,v);btns.push([v,b]);}
 const footer=append(answers,'div','d3-controls');const submit=button(footer,'確認答案',{'data-d3-submit':'1'},()=>doA({type:'submit'}));
 const reset=button(footer,'重新挑戰',{'data-d3-reset':'1'},resetRound);
 function doA(a){if(disposed)return;const old=s;s=probeReduceD(key,s,a,null,f);if(s!==old){playSound?.(s.result?s.result.success?'success':'failure':s.error?'error':'interaction');render();if(s.result&&!old.result)onResult(s.result);}}
 function resetRound(){if(disposed)return;onReset();s=createProbeStateD(key,null,f);render();}
 function render(){
  const pr=probeProgressD(key,s,f),done=s.status!=='active';root.dataset.state=s.status;budget.textContent='探測剩 '+(f.limit-s.used)+'／'+f.limit+' 次';
  for(let i=0;i<edits.length;i++){const b=edits[i],v=s.draft[i];
   if(f.kind==='code'){b.innerHTML='<small>第 '+(i+1)+' 格</small><br>'+esc(f.symbols[v]);b.setAttribute('aria-label','第 '+(i+1)+' 格 '+f.symbols[v]+'，點此換符號');}
   else{b.dataset.pan=v;b.innerHTML='<b>'+labels[i]+' '+f.matter+'</b><small>'+({'-':'未放','L':'左盤','R':'右盤'})[v]+'・點切換</small>';b.setAttribute('aria-label',labels[i]+f.matter+' '+({'-':'未放','L':'左盤','R':'右盤'})[v]+'，點切換');}
   b.disabled=done||s.used>=f.limit;
  }
  if(pans){
   left.innerHTML='<b>左盤</b><br><span>'+oneSide(s.draft,'L')+'</span>';right.innerHTML='<b>右盤</b><br><span>'+oneSide(s.draft,'R')+'</span>';
   const latest=s.records.at(-1)?.output,t=latest==='L'?-8:latest==='R'?8:0;
   beam.dataset.tilt=String(t);beam.innerHTML='<g transform="translate(140 22)"><path d="M-12 26 0 0 12 26Z" fill="#a38853" stroke="#ecd8a8"/><g transform="rotate('+t+')"><path d="M-95 0H95" stroke="#ecd29b" stroke-width="5" stroke-linecap="round"/><path d="M-90 0v14m180-14v14" stroke="#ecd29b" stroke-width="2"/><circle cy="0" r="6" fill="#faf0be"/></g></g><text x="140" y="59" text-anchor="middle" font-size="11" fill="#fff3c9">'+(latest?outText(latest):'尚未秤重')+'</text>';
  }
  clear.disabled=send.disabled=done||s.used>=f.limit;
  rows.replaceChildren();
  if(!s.records.length)append(rows,'p','d3-hinttext','尚未取得紀錄。');
  for(let i=0;i<s.records.length;i++){const r=s.records[i],q=append(rows,'div','d3-record');q.dataset.d3Record=i;q.dataset.conflict=String(s.result?.recordIndex===i&&!s.result?.success);
   append(q,'b','',r.kind==='sample'?'免費起始':('第 '+(f.kind==='code'?i:i+1)+' 次'));
   if(f.kind==='code'){append(q,'span','',codeHtml(f,r.input));append(q,'span','','正位 '+r.output.exact+'／錯位 '+r.output.wrong);}
   else{append(q,'span','','左：'+oneSide(r.input,'L')+'｜右：'+oneSide(r.input,'R'));append(q,'strong','',outText(r.output));}
  }
  prog.textContent=(pr.enough?'✓ 證據已足以唯一分辨':'○ 還有不同答案可能符合紀錄')+(pr.chosen?'・已選答案':'・尚未選')+(!done&&!pr.enough&&s.used>=f.limit?'。探測已用完且紀錄仍有不同答案符合；本局不能成功，請重新挑戰。':!done&&pr.repeated?'。目前準備方式與舊紀錄相同，重送不會增加資訊。':'');
  for(const [v,b] of btns){b.setAttribute('aria-pressed',String(eq(v,s.selected)));b.disabled=done;}
  submit.disabled=done||s.selected===null;note.textContent=s.last;note.dataset.error=String(s.error);note.dataset.terminal=String(done);
 }
 container.append(root);render();
 return {getState:()=>({...clone(s),finished:s.status!=='active',disposed}),reset:resetRound,dispose:()=>{if(!disposed){disposed=true;root.remove();}}};
}
const descriptor=(id,name,versionDefs,fixtures,guide,mount)=>({id,name,versions:versionDefs.map(([v,n])=>({id:v,name:n,themes:Object.entries(fixtures).filter(([k])=>k.startsWith(v+':')).map(([k,f])=>({academyId:f.academyId,label:f.label,playerGuide:guide(f)}))})),resolveConfig,mount});
export const games=[
 descriptor('C01','七巧板',[['C01-1','完整凹凸剪影'],['C01-2','錨片與鏡向剩塊']],tg,tGuide,mountTangram),
 descriptor('C57','主動探碼',[['C57-1','位置與符號探碼'],['C57-2','天秤辨異']],pb,pGuide,mountProbeD)
];

export function resolveConfig({versionId,academyId,config}){
 const table=versionId.startsWith('C01-')?tg:pb,templates=Object.entries(table).filter(([k])=>k.startsWith(versionId+':')).map(([,f])=>f);
 if(!templates.length)throw Error('未知具名版本');
 return resolveExternalConfig({config,fallback:()=>clone(table[versionId+':'+academyId]),validate:f=>{
  assertFixtureShape(f,templates);if(f.academyId!==academyId)throw Error('資料院別不符');
  if(versionId.startsWith('C01-')){
   if(![f.width,f.height].every(n=>Number.isInteger(n)&&n>=3&&n<=10)||f.mask.length!==32||new Set(f.mask.map(x=>x.join(','))).size!==32||f.mask.some(p=>p.length!==3||p.some(x=>!Number.isInteger(x)||x<0)||p[0]>=f.width||p[1]>=f.height||p[2]>3)||f.anchors.length!==(versionId==='C01-1'?0:3)||new Set(f.anchors.map(x=>x.id)).size!==f.anchors.length||f.anchors.some(x=>!ids.includes(x.id)||!Number.isInteger(x.rot)||x.rot<0||x.rot>7))throw Error('拼片與版本不合法');
   createTangramState(f);
  }else if(versionId==='C57-1'){
   if(f.kind!=='code'||!Number.isInteger(f.limit)||f.limit<1||f.limit>3||f.symbols.length<2||f.symbols.length>4||!f.codes.every(a=>codeValid(f,a))||!codeValid(f,f.sample)||!f.codes.some(a=>eq(a,f.secret))||new Set(f.codes.map(JSON.stringify)).size!==f.codes.length)throw Error('探碼配置不合法');
   const inputs=[];for(let x=0;x<f.symbols.length;x++)for(let y=0;y<f.symbols.length;y++)for(let z=0;z<f.symbols.length;z++)inputs.push([x,y,z]);
   const tree=(c,k)=>c.length===1||k>0&&inputs.some(a=>{let groups=new Map;for(const r of c){const o=JSON.stringify(codeEvidence(a,r));groups.set(o,[...groups.get(o)??[],r]);}return groups.size>1&&[...groups.values()].every(q=>tree(q,k-1));});
   if(!f.codes.every(c=>tree(f.codes.filter(r=>eq(codeEvidence(f.sample,r),codeEvidence(f.sample,c))),f.limit)))throw Error('探碼超過公開額度才可解');
  }else if(f.kind!=='scale'||f.limit!==2||!Number.isInteger(f.secret)||f.secret<0||f.secret>8||typeof f.heavier!=='boolean')throw Error('天秤配置不合法');
 }});
}

// Formal challenge guide uses the exact externally resolved fixture.
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(versionId.startsWith('C01-')?tGuide(f):pGuide(f));};
