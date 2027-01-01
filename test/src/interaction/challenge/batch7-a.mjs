/** C30/C39: bounded shared-anchor geometry, spring sag, stateful trough and partition geometry. */
import {createSession} from '../shared/session.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const clone=structuredClone,EPS=1e-8,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const rect=(x,y,w,h)=>({x,y,w,h});
const hole=(label,look,top,bottom,left,right)=>({label,look,top,bottom,left,right,w:10,h:6,min:3,max:7,maxDiff:3});
const support=(label,look,feet,entry,maxEntry,minFoot,sag)=>({label,look,feet,entry,maxEntry,minFoot,sag,unloadedSag:.28,pins:[2,4,6,8],limit:2});
const groove=(label,look,rest,start,target)=>({label,look,rest,start,target,depth:1.2,neighbor:.3});
const part=(name,r,min,max,meaning)=>({name,r,min,max,meaning});
const divide=(label,look,side,top,bottom,parts)=>({label,look,side,top,bottom,parts,w:10,h:6,min:3,max:7,maxDiff:3});
const object=(id,name,x,r,side,range)=>({id,name,x,r,side,range});
const domain=(label,look,objects,bound=5)=>({label,look,objects,bound,min:1.5,max:8.5,final:[4.5,5.5],w:10});
const frame=(label,look,dir,size,initial,active,protectedCells,center,quota)=>({label,look,dir,size,initial,active,protectedCells,center,quota,w:7,h:6});
const fixtures={
'C30-1:04':hole('摺面門廊・雙孔展架','stone',5,5,rect(1,.5,4.4,1.5),rect(4.8,4,4.3,1.5)),
'C30-1:27':hole('石織海・雙袋織框','craft',5,5,rect(1,3.25,4.05,2.35),rect(5.25,.4,3.75,3.1)),
'C30-2:23':support('曬房・承托柔棚','wood',[4,6],[1.5,3],2.85,3,.85),
'C30-2:10':support('百哨城・獸舍模型柔墊','leaf',[2,4],[6.5,8.5],2.7,3.1,1),
'C30-3:27':groove('石織海・壓槽送珠','craft',[2,2,2,2,2,1.6,2],1,5),
'C30-3:21':groove('破壺城・蛻質回彈槽','amber',[2,1.5,2,2.3,2.4,2,2],5,1),
'C39-1:08':divide('掛影工坊・光域分面','light','left',4,4,[part('亮面樣板',rect(1,1,3.5,1),.9,1,'充分照亮'),part('保護片',rect(6.1,4,2.8,1),0,.1,'維持暗面'),part('過渡片',rect(4,4,2,1),.25,.6,'局部受光')]),
'C39-1:21':divide('破壺城・局部喚質','amber','right',5,5,[part('轉質樣片',rect(5.5,1,2.5,1),.9,1,'相容區充分反應'),part('保留胎片',rect(1,4,3.8,1),0,.1,'基材不變'),part('過渡樣片',rect(4.8,4,2,1),.35,.65,'局部反應')]),
'C39-2:06':domain('白砂港・浮標移圍','harbor',[object('A','青浮標',4,.5,'left',[.5,2.5]),object('B','黃浮標',6,.5,'right',[7.5,9.5])]),
'C39-2:12':domain('藤蔓懸圃・相容種籽模型','leaf',[object('A','小種籽',2,.5,'left',[.5,1]),object('B','大種籽',4,.5,'left',[1.5,2]),object('C','耐乾珠',6.5,.75,'right',[8,9.25])]),
'C39-3:33':frame('留白丘・雙界空框','art','lt',[4,4],{a:6,b:5,fx:0,fy:0},[[2,1],[1,3]],[[4,2],[1,4]],[2,2],5),
'C39-3:08':frame('掛影工坊・雙遮門空框','light','ge',[4,3],{a:1,b:1,fx:1,fy:0},[[5,2],[3,3]],[[2,2],[5,1]],[4,2],null)
};
export const listFixtures=()=>Object.keys(fixtures);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export function getFixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key,gameId:key.split('-')[0],mode:Number(key.split('-')[1][0])};}if(!fixtures[key])throw Error('未知題材');return clone({...fixtures[key],key,gameId:key.split('-')[0],mode:Number(key.split('-')[1][0])});}
const event=(s,accepted,text)=>({...s,last:{accepted,text}});
const finish=(s,success,reason)=>({...s,status:'complete',result:{success,reason}});
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const pointX=(s,y,h=6)=>s.top+(s.bottom-s.top)*y/h;
const corners=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
export function aperture(f,s){const left=corners(f.left).every(([x,y])=>x<=pointX(s,y,f.h)+EPS),right=corners(f.right).every(([x,y])=>x>=pointX(s,y,f.h)-EPS);return {left,right};}
export function membrane(f,s,x){
 const nodes=[[0,2],...s.pins.map(x=>[x,3.5]),[10,2]].sort((a,b)=>a[0]-b[0]);const i=nodes.findIndex((p,i)=>i>0&&x<=p[0]+EPS),a=nodes[Math.max(0,i-1)],b=nodes[Math.max(1,i)],t=clamp((x-a[0])/(b[0]-a[0]),0,1),sag=s.loaded?f.sag:f.unloadedSag;
 return a[1]+(b[1]-a[1])*t-4*sag*t*(1-t);
}
export function supportState(f,s){const heights=f.feet.map(x=>membrane(f,s,x)),samples=[...f.entry,...s.pins.filter(x=>x>=f.entry[0]&&x<=f.entry[1])],entry=Math.max(...samples.map(x=>membrane(f,s,x)));return {heights,entry,stable:Math.abs(heights[0]-heights[1])<=.12+EPS&&Math.min(...heights)>=f.minFoot-EPS,clear:entry<=f.maxEntry+EPS};}
export function grooveHeights(f,s){return f.rest.map((y,i)=>y-(s.pressed===i?f.depth:Math.abs(s.pressed-i)===1&&s.pressed!==null?f.neighbor:0));}
function settle(f,s){const h=grooveHeights(f,s);let at=s.at,path=[at];
 while(at>0&&at<h.length-1){
  const candidates=[at-1,at+1].filter(i=>h[i]<h[at]-.1);if(!candidates.length)break;
  candidates.sort((a,b)=>h[a]-h[b]);if(candidates.length>1&&Math.abs(h[candidates[0]]-h[candidates[1]])<EPS)break;
  at=candidates[0];path.push(at);
 }
 const next={...s,at,path,history:[...s.history,{pressed:s.pressed,path}]};
 if(at===0||at===h.length-1)return finish(event(next,false,'珠子滑到無承托的外端。'),false,'物件滑落外端，失去承托。可免費重試。');
 if(s.pressed===null&&at===f.target)return finish(event(next,true,'已卸力回彈，物件停在保留凹袋。'),true,'卸力後物件仍由凹袋承托，位置達標。');
 return event(next,true,(s.pressed===null?'已卸力回彈。':'已改變局部槽形。')+(path.length>1?'珠子沿下坡從 '+path[0]+' 移到 '+path.at(-1)+'。':'珠子停在 '+at+'，附近沒有足夠下坡。'));
}
function clipPoly(poly,inside,intersect){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=inside(a),ib=inside(b);if(ia)out.push(a);if(ia!==ib)out.push(intersect(a,b));}return out;}
function polygonArea(poly){return Math.abs(poly.reduce((n,a,i)=>{const b=poly[(i+1)%poly.length];return n+a[0]*b[1]-b[0]*a[1];},0))/2;}
function coveredPolygon(f,s,r){const val=([x,y])=>(x-pointX(s,y,f.h))*(f.side==='left'?1:-1);return clipPoly(corners(r),a=>val(a)<=EPS,(a,b)=>{const va=val(a),vb=val(b),t=va/(va-vb);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];});}
export function coverage(f,s,r){const p=coveredPolygon(f,s,r);return clamp(p.length?polygonArea(p)/(r.w*r.h):0,0,1);}
export function areaState(f,s){return f.parts.map(p=>{const fraction=coverage(f,s,p.r);return {name:p.name,fraction,met:fraction>=p.min-EPS&&fraction<=p.max+EPS,meaning:p.meaning,min:p.min,max:p.max};});}
export function pushedObjects(f,s,bound){
 const arr=s.objects.map(o=>({...o})),left=arr.filter(o=>o.side==='left').sort((a,b)=>b.x-a.x),right=arr.filter(o=>o.side==='right').sort((a,b)=>a.x-b.x);
 let wall=bound;for(const o of left){o.x=Math.min(o.x,wall-o.r);wall=o.x-o.r;if(wall<-EPS)return null;}
 wall=bound;for(const o of right){o.x=Math.max(o.x,wall+o.r);wall=o.x+o.r;if(wall>f.w+EPS)return null;}
 return arr;
}
export function domainState(f,s){return {bound:s.bound>=f.final[0]-EPS&&s.bound<=f.final[1]+EPS,items:s.objects.map(o=>({id:o.id,met:o.x>=o.range[0]-EPS&&o.x<=o.range[1]+EPS&&(o.side==='left'?o.x+o.r<=s.bound+EPS:o.x-o.r>=s.bound-EPS)}))};}
export function frameCell(f,s,x,y){
 const inside=x>=s.fx&&x<s.fx+f.size[0]&&y>=s.fy&&y<s.fy+f.size[1],ring=inside&&(x===s.fx||x===s.fx+f.size[0]-1||y===s.fy||y===s.fy+f.size[1]-1),A=f.dir==='lt'?x<s.a:x>=s.a,B=f.dir==='lt'?y<s.b:y>=s.b;
 return {inside,ring,A,B,active:ring&&A&&B};
}
export function frameState(f,s){let active=0;for(let x=0;x<f.w;x++)for(let y=0;y<f.h;y++)if(frameCell(f,s,x,y).active)active++;const center=frameCell(f,s,...f.center);return {count:active,targets:f.active.every(p=>frameCell(f,s,...p).active),protected:f.protectedCells.every(p=>{const q=frameCell(f,s,...p);return q.ring&&!q.active;}),center:center.inside&&!center.ring&&center.A&&center.B&&!center.active};}
export function initialState(f){
 if(f.gameId==='C30'&&f.mode===2)return {status:'active',pins:[],loaded:false,last:null,result:null};
 if(f.gameId==='C30'&&f.mode===3)return {status:'active',pressed:null,at:f.start,path:[f.start],history:[],last:null,result:null};
 if(f.gameId==='C39'&&f.mode===2)return {status:'active',bound:f.bound,objects:clone(f.objects),shifts:[],last:null,result:null};
 if(f.gameId==='C39'&&f.mode===3)return {status:'active',...f.initial,last:null,result:null};
 return {status:'active',top:f.top,bottom:f.bottom,last:null,result:null};
}
function reduceAnchors(f,s,a){
 if(a.type==='adjust'){
  if(!['top','bottom'].includes(a.id)||![.5,-.5].includes(a.delta))return s;
  const v=s[a.id]+a.delta,n={...s,[a.id]:v};
  if(v<f.min||v>f.max||Math.abs(n.top-n.bottom)>f.maxDiff+EPS)return event(s,false,'錨點到達移動限位，或共同柔邊伸差超限；原位置保持。');
  return event(n,true,'已調整'+(a.id==='top'?'上端':'下端')+'錨點，左右邊界一起變形。');
 }
 if(a.type!=='submit')return s;
 if(f.gameId==='C30'){const r=aperture(f,s),miss=[!r.left?'展件尚不能完全通過左孔':null,!r.right?'右側保留孔被擠壓':null].filter(Boolean);return finish(s,miss.length===0,miss.length?miss.join('；')+'。可免費重試。':'完整展件四角皆在左孔，右側保留孔也完整無阻。');}
 const rs=areaState(f,s),miss=rs.filter(x=>!x.met).map(x=>x.name+'作用比例 '+Math.round(x.fraction*100)+'% 不在要求範圍');return finish(s,miss.length===0,miss.length?miss.join('；')+'。可免費重試。':'所有部位的實際區域作用比例及功能都符合。');
}
export function reduce(f,s,a){
 if(s.status!=='active')return s;
 if((f.gameId==='C30'&&f.mode===1)||(f.gameId==='C39'&&f.mode===1))return reduceAnchors(f,s,a);
 if(f.gameId==='C30'&&f.mode===2){
  if(a.type==='pin'){const x=Number(a.id);if(!f.pins.includes(x))return s;const on=s.pins.includes(x);if(!on&&s.pins.length>=f.limit)return event(s,false,'扶點已達兩個上限，先移除一個。');return event({...s,pins:on?s.pins.filter(p=>p!==x):[...s.pins,x]},true,on?'已移除扶點，柔面回彈重算。':'已加入扶點，共同柔面改變形狀。');}
  if(a.type==='load')return event({...s,loaded:!s.loaded},true,s.loaded?'已取回負載，柔面回彈至空載形狀。':'已放上試件，負載使各跨度實際下垂。');
  if(a.type==='submit'){const r=supportState(f,s),miss=[!s.loaded?'尚未放上試件':null,!r.stable?'雙腳接觸高度差或最低高度不符':null,!r.clear?'柔面擋住必要入口':null].filter(Boolean);return finish(s,!miss.length,miss.length?miss.join('；')+'。可免費重試。':'負載雙腳接觸穩定、最低高度與入口限位均符合。');}
  return s;
 }
 if(f.gameId==='C30'&&f.mode===3){
  if(a.type==='press'){const x=Number(a.id);if(!Number.isInteger(x)||x<0||x>=f.rest.length)return s;return settle(f,{...s,pressed:x});}
  if(a.type==='release')return settle(f,{...s,pressed:null});
  return s;
 }
 if(f.gameId==='C39'&&f.mode===2){
  if(a.type==='adjust'){if(![.5,-.5].includes(a.delta))return s;const b=s.bound+a.delta;if(b<f.min||b>f.max)return event(s,false,'界線已達移動限位。');const objects=pushedObjects(f,s,b);if(!objects)return event(s,false,'界線再推會把相容物件擠出外壁，整步拒絕。');return event({...s,bound:b,objects,shifts:[...s.shifts,{bound:b,objects:objects.map(o=>({id:o.id,x:o.x}))}]},true,'界線已移動；縮小的相容域推退物件，擴大原物不移動。');}
  if(a.type==='submit'){const r=domainState(f,s),miss=[!r.bound?'界線未回到中間要求範圍':null,...r.items.filter(x=>!x.met).map(x=>f.objects.find(o=>o.id===x.id).name+'尚未停在目標帶')].filter(Boolean);return finish(s,!miss.length,miss.length?miss.join('；')+'。可免費重試。':'所有物件均停在相容域及指定目標帶，界線位置符合。');}
  return s;
 }
 if(f.gameId==='C39'&&f.mode===3){
  if(a.type==='adjust'){const lim={a:[1,f.w-1],b:[1,f.h-1],fx:[0,f.w-f.size[0]],fy:[0,f.h-f.size[1]]}[a.id];if(!lim||![1,-1].includes(a.delta))return s;const v=s[a.id]+a.delta;if(v<lim[0]||v>lim[1])return event(s,false,'這條界線／框已到邊界限位。');return event({...s,[a.id]:v},true,'已調整獨立界線或空框，實際交集及框沿重新計算。');}
  if(a.type==='submit'){const r=frameState(f,s),miss=[f.quota!==null&&r.count!==f.quota?'作用格數不符':null,!r.targets?'必要作用點未生效':null,!r.protected?'保護點不在未作用框沿':null,!r.center?'中央安全格未在雙域交集的空孔內':null].filter(Boolean);return finish(s,!miss.length,miss.length?miss.join('；')+'。可免費重試。':'必要作用格、空孔安全、保護框沿'+(f.quota!==null?'及指定格數':'')+'皆符合。');}
 }
 return s;
}
const css=`.b7a{box-sizing:border-box;background:radial-gradient(ellipse at top,#4b5f55,#263d42 72%);color:#fff0d1;border:1px solid #b19b6c;border-radius:12px;padding:8px;font:14px system-ui}.b7a *{box-sizing:border-box}.b7a [hidden]{display:none!important}.b7a header{display:flex;justify-content:space-between;gap:6px;color:#f5d9a0;align-items:center;padding:4px 0 8px;border-bottom:1px solid #a48a5b}.b7a header strong{font-size:17px}.b7a-layout{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:8px;margin-top:8px;align-items:start}.b7a-board{width:100%;height:auto;display:block;border:3px double #c1a977;border-radius:8px;background:#233b45;max-width:620px;margin:auto}.b7a-panel{display:grid;gap:6px}.b7a-status,.b7a-state,.b7a-note{padding:7px;border-radius:6px;background:#192e36;line-height:1.4;margin:0}.b7a-status{border-left:4px solid #9cc499;min-height:45px}.b7a-status.bad{color:#ffdac5;border-color:#ef9287}.b7a-status.good{color:#efffc8;border-color:#c5e087}.b7a-state p{margin:4px 0}.b7a-goal{display:inline-block;background:#5a433a;border:1px solid #b58b6a;color:#ffe3c4;border-radius:5px;margin:2px;padding:3px 5px;font-size:13px}.b7a-goal.met{background:#315445;border-color:#a3bc88;color:#efffd3}.b7a button{min-height:40px;padding:6px;background:linear-gradient(#52665a,#253f45);border:1px solid #a78e62;border-radius:7px;color:#fff1d4;font:700 14px system-ui;cursor:pointer;touch-action:manipulation}.b7a button:disabled{opacity:.6}.b7a button:focus-visible{outline:2px solid #ffeab8}.b7a .primary{background:linear-gradient(#bd955a,#78582c);border-color:#f0d395}.b7a .selected{background:#587b5d;border-color:#d2e9a5}.b7a-adjust{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;align-items:center}.b7a-adjust b{text-align:center;line-height:1.35;font-size:13px}.b7a-choice{display:grid;grid-template-columns:repeat(auto-fit,minmax(62px,1fr));gap:5px}.b7a-controls{display:flex;gap:5px;flex-wrap:wrap}.b7a-controls button{flex:1}.b7a-note{font-size:12px;color:#ddd8ba}.b7a-board text{paint-order:stroke;stroke:#22313b;stroke-width:1.6px;stroke-linejoin:round}.b7a-board .lighttext{stroke:none}.b7a-frame .b7a-board{max-width:390px}@media(max-width:590px) and (orientation:portrait){.b7a-layout{grid-template-columns:1fr;gap:5px}.b7a-board{max-width:390px}.b7a-frame .b7a-board{max-width:335px}.b7a button{min-height:40px}.b7a-panel{gap:5px}}@media(max-height:580px) and (orientation:landscape){.b7a-layout{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:5px}.b7a-board{max-height:260px}.b7a button{min-height:34px;padding:4px}.b7a-panel{gap:4px}} @media (max-width:640px) and (orientation:portrait){.b7a-frame .b7a-board{position:sticky;top:0;z-index:2;align-self:start;background:#20363e;max-height:45svh;width:100%}} @media (orientation:landscape) and (max-height:550px){.b7a-frame .b7a-board{position:sticky;top:0;align-self:start;max-height:75svh;width:100%;background:#20363e}}`;
const btn=(action,label,id='',extra='')=>'<button type="button" data-action="'+action+'" '+(id?'data-id="'+id+'" ':'')+extra+'>'+label+'</button>';
const good=(text,yes)=>'<span class="b7a-goal '+(yes?'met':'')+'">'+(yes?'✓ ':'○ ')+text+'</span>';
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const GX=x=>30+x*45,GY=y=>30+y*40,UY=y=>240-y*48,UY2=y=>250-y*60;
const theme={stone:['#405965','#adc7c9'],craft:['#5a4e55','#d9c29b'],wood:['#51483d','#d5bf88'],leaf:['#38584c','#bcdfa3'],amber:['#5b493f','#e7b76d'],light:['#344e5c','#b8e5f0'],harbor:['#305766','#9ed1d4'],art:['#4c4861','#d2b6e6']};
function background(f,w=510,h=300){
 const [shade,hi]=theme[f.look];return '<defs><linearGradient id="bg7a" x2="0" y2="1"><stop stop-color="'+shade+'"/><stop offset="1" stop-color="#1b303b"/></linearGradient><pattern id="grain7a" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 18L18 0M-6 6L6 -6M12 24L24 12" stroke="'+hi+'" stroke-opacity=".12" stroke-width="1.3"/></pattern></defs><rect width="'+w+'" height="'+h+'" fill="url(#bg7a)"/><rect width="'+w+'" height="'+h+'" fill="url(#grain7a)"/>';
}
function anchorSvg(f,s){
 let out=background(f),L='30,30 '+GX(s.top)+',30 '+GX(s.bottom)+',270 30,270',R=GX(s.top)+',30 480,30 480,270 '+GX(s.bottom)+',270';
 out+='<polygon points="'+L+'" fill="'+(f.side==='right'?'#c6a471':'#72ac92')+'" fill-opacity=".31"/><polygon points="'+R+'" fill="'+(f.side==='right'?'#72ac92':'#c6a471')+'" fill-opacity=".28"/><rect x="30" y="30" width="450" height="240" fill="none" stroke="#dac18c" stroke-width="3"/>';
 for(let x=1;x<10;x++)out+='<path d="M'+GX(x)+' 30V270" stroke="#d7e9d9" stroke-opacity=".14"/>';
 for(let y=1;y<6;y++)out+='<path d="M30 '+GY(y)+'H480" stroke="#d7e9d9" stroke-opacity=".14"/>';
 out+='<path d="M'+GX(s.top)+' 30L'+GX(s.bottom)+' 270" stroke="#25343e" stroke-width="12"/><path d="M'+GX(s.top)+' 30L'+GX(s.bottom)+' 270" stroke="#d8b979" stroke-width="5"/><circle cx="'+GX(s.top)+'" cy="30" r="8" fill="#ffe2a0" stroke="#594e39"/><circle cx="'+GX(s.bottom)+'" cy="270" r="8" fill="#ffe2a0" stroke="#594e39"/>';
 const marks=f.gameId==='C30'?[{r:f.left,name:'展件',met:aperture(f,s).left},{r:f.right,name:'保留孔',met:aperture(f,s).right}]:f.parts.map((p,i)=>({...p,met:areaState(f,s)[i].met}));
 for(const p of marks){const {r}=p;out+='<rect x="'+GX(r.x)+'" y="'+GY(r.y)+'" width="'+r.w*45+'" height="'+r.h*40+'" rx="4" fill="#1d3540" fill-opacity=".65" stroke="'+(p.met?'#b8e7a6':'#f0b297')+'" stroke-width="3" stroke-dasharray="'+(p.met?'':'7 4')+'"/>'+(f.gameId==='C39'?'<polygon points="'+coveredPolygon(f,s,r).map(([x,y])=>GX(x)+','+GY(y)).join(' ')+'" fill="'+(f.look==='light'?'#e9edb0':'#e5b471')+'" fill-opacity=".60"/>':'')+'<text x="'+GX(r.x+r.w/2)+'" y="'+(GY(r.y+r.h/2)+5)+'" text-anchor="middle" fill="#fff4d4" font-size="15" font-weight="800">'+p.name+'</text>';}
 if(f.gameId==='C30'){for(const [side,r] of [['left',f.left],['right',f.right]])for(const [x,y] of corners(r)){const valid=side==='left'?x<=pointX(s,y,f.h)+EPS:x>=pointX(s,y,f.h)-EPS;out+='<circle data-aperture-corner="'+side+'" data-fits="'+valid+'" cx="'+GX(x)+'" cy="'+GY(y)+'" r="5.5" fill="'+(valid?'#bdf4a9':'#ff9c8c')+'" stroke="#172b38" stroke-width="1.5"/>'+(valid?'':'<path d="M'+(GX(x)-3)+' '+(GY(y)-3)+'l6 6m0 -6l-6 6" stroke="#4c2428" stroke-width="2"/>');}}
 return out+'<text x="30" y="16" font-size="13" fill="#f8deb0">上錨 '+s.top+'</text><text x="30" y="289" font-size="13" fill="#f8deb0">下錨 '+s.bottom+'</text>';
}
function supportSvg(f,s){
 let out=background(f),line='';for(let i=0;i<=100;i++){const x=i/10;line+=(i?'L':'M')+GX(x)+' '+UY(membrane(f,s,x))+' ';}
 const r=supportState(f,s),x1=GX(f.feet[0]),x2=GX(f.feet[1]),y1=UY(r.heights[0]),y2=UY(r.heights[1]);
 out+='<rect x="'+GX(f.entry[0])+'" y="32" width="'+(f.entry[1]-f.entry[0])*45+'" height="'+(UY(f.maxEntry)-32)+'" fill="#a67b65" fill-opacity=".25" stroke="#e4b08f" stroke-width="2" stroke-dasharray="6 4"/><text x="'+GX((f.entry[0]+f.entry[1])/2)+'" y="50" text-anchor="middle" font-size="14" fill="#ffe3a4">入口不可擋</text>';
 for(const x of [0,10,...s.pins]){const y=[0,10].includes(x)?2:3.5;out+='<path d="M'+GX(x)+' '+UY(y)+'V261" stroke="#dfbc86" stroke-width="7"/><circle cx="'+GX(x)+'" cy="'+UY(y)+'" r="6" fill="#ffe1a4"/>';}
 out+='<path d="'+line+' L480 282H30Z" fill="#80b2a2" fill-opacity=".20"/><path d="'+line+'" stroke="#304c4d" stroke-width="13" fill="none"/><path d="'+line+'" stroke="#d6b77d" stroke-width="5" fill="none"/>';
 if(s.loaded){out+='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="#fff1b0" stroke-width="7"/><path d="M'+x1+' '+(y1-42)+'L'+x2+' '+(y2-42)+'L'+(x2+6)+' '+y2+'L'+(x1-6)+' '+y1+'Z" fill="#789bb1" stroke="#e8dcad" stroke-width="2"/><circle cx="'+x1+'" cy="'+y1+'" r="5" fill="'+(r.stable?'#bcf1a2':'#f49e81')+'"/><circle cx="'+x2+'" cy="'+y2+'" r="5" fill="'+(r.stable?'#bcf1a2':'#f49e81')+'"/>';}else out+='<text x="255" y="80" text-anchor="middle" fill="#ffe3aa" font-size="15">空載柔面</text>'+f.feet.map((x,i)=>'<path d="M'+GX(x)+' 90V'+UY(r.heights[i])+'" stroke="#a9dbe2" stroke-width="2" stroke-dasharray="5 4"/><circle cx="'+GX(x)+'" cy="'+UY(r.heights[i])+'" r="5" fill="#b5e5e9"/><text x="'+GX(x)+'" y="90" text-anchor="middle" fill="#d9f0ed" font-size="13">腳'+(i+1)+'</text>').join('');
 const minY=UY(f.minFoot),clearY=UY(f.maxEntry),stable=Math.abs(r.heights[0]-r.heights[1])<=.12+EPS;
 out+='<path data-foot-line="1" d="M'+(x1-18)+' '+minY+'H'+(x2+18)+'" stroke="#a8e4ad" stroke-dasharray="4 3" stroke-width="2"/><text x="'+((x1+x2)/2)+'" y="'+(minY+13)+'" text-anchor="middle" fill="#d8f9bc" font-size="12">最低接觸線</text><path data-entry-line="1" d="M'+GX(f.entry[0])+' '+clearY+'H'+GX(f.entry[1])+'" stroke="'+(r.clear?'#a7edac':'#ffab98')+'" stroke-width="3"/><path data-foot-tilt="'+stable+'" d="M'+x1+' '+y1+'H'+x2+'V'+y2+'" fill="none" stroke="'+(stable?'#a7edac':'#ffad97')+'" stroke-width="2.5" stroke-dasharray="5 4"/>';
 for(const x of f.pins)out+='<text x="'+GX(x)+'" y="281" text-anchor="middle" fill="#f0e0c0" font-size="14">'+x+'</text>';
 return out;
}
function grooveSvg(f,s){
 let out=background(f),h=grooveHeights(f,s),x=i=>45+i*70,line=h.map((v,i)=>(i?'L':'M')+x(i)+' '+UY2(v)).join(' ');
 out+='<path d="'+line+'L465 284H45Z" fill="#80b1a0" fill-opacity=".25"/><path d="'+line+'" stroke="#273b43" stroke-width="19" stroke-linejoin="round" fill="none"/><path d="'+line+'" stroke="#d8bb7e" stroke-width="5" stroke-linejoin="round" fill="none"/>';
 for(let i=0;i<h.length;i++){out+='<circle cx="'+x(i)+'" cy="'+UY2(h[i])+'" r="4" fill="#e0c28c"/><text x="'+x(i)+'" y="282" text-anchor="middle" font-size="14" fill="#fff1c8">'+i+'</text>';if(i===f.target)out+='<ellipse cx="'+x(i)+'" cy="'+(UY2(h[i])+5)+'" rx="23" ry="12" fill="none" stroke="#bff0a6" stroke-width="3"/><text x="'+x(i)+'" y="260" text-anchor="middle" font-size="13" fill="#c0f0aa">凹袋</text>';}
 if(s.path.length>1)out+='<path d="'+s.path.map((i,j)=>(j?'L':'M')+x(i)+' '+(UY2(h[i])-14)).join(' ')+'" stroke="#bdecef" stroke-width="3" stroke-dasharray="5 4" fill="none"/>';
 out+='<circle cx="'+x(s.at)+'" cy="'+(UY2(h[s.at])-13)+'" r="12" fill="#b8dfe6" stroke="#f4f4d5" stroke-width="3"/><circle cx="'+(x(s.at)-4)+'" cy="'+(UY2(h[s.at])-18)+'" r="3" fill="#fff"/>';
 if(s.pressed!==null)out+='<path d="M'+x(s.pressed)+' 40V'+(UY2(h[s.pressed])-25)+'" stroke="#f5c28b" stroke-width="4"/><path d="M'+(x(s.pressed)-7)+' '+(UY2(h[s.pressed])-33)+'L'+x(s.pressed)+' '+(UY2(h[s.pressed])-25)+'L'+(x(s.pressed)+7)+' '+(UY2(h[s.pressed])-33)+'" stroke="#f5c28b" stroke-width="3" fill="none"/>';
 return out+'<text x="45" y="302" font-size="12" fill="#f5b9a2">外端無承托</text><text x="465" y="302" text-anchor="end" font-size="12" fill="#f5b9a2">外端無承托</text>';
}
function domainSvg(f,s){
 let out=background(f,510,300),x=GX(s.bound);
 out+='<rect x="30" y="78" width="'+(x-30)+'" height="137" rx="6" fill="#69ac93" fill-opacity=".32"/><rect x="'+x+'" y="78" width="'+(480-x)+'" height="137" rx="6" fill="#d0a56c" fill-opacity=".28"/><rect x="30" y="78" width="450" height="137" rx="6" fill="none" stroke="#d4be8c" stroke-width="3"/><path d="M'+x+' 62V231" stroke="#f0ce8f" stroke-width="6"/>';
 for(let i=0;i<=10;i++)out+='<path d="M'+GX(i)+' 220v6" stroke="#f3d59e"/><text x="'+GX(i)+'" y="244" text-anchor="middle" font-size="13" fill="#f2e3be">'+i+'</text>';
 for(const o of s.objects){const c=o.side==='left'?'#92d4b5':'#f1c68b';out+='<path d="M'+GX(o.range[0])+' 194H'+GX(o.range[1])+'" stroke="'+c+'" stroke-width="8" stroke-linecap="round"/><circle cx="'+GX(o.x)+'" cy="142" r="'+o.r*45+'" fill="'+c+'" stroke="#f2edd4" stroke-width="3"/><text x="'+GX(o.x)+'" y="147" text-anchor="middle" font-size="15" fill="#213340" class="lighttext" font-weight="bold">'+o.id+'</text>';}
 return out+'<text x="40" y="54" font-size="15" fill="#bdecd2">左相容域</text><text x="470" y="54" text-anchor="end" font-size="15" fill="#ffe1a8">右相容域</text><text x="'+x+'" y="260" text-anchor="middle" font-size="14" fill="#ffe4a8">界 '+s.bound+'</text>';
}
function frameSvg(f,s){
 const C=48,O=20,w=f.w*C+O*2,h=f.h*C+O*2;let out=background(f,w,h),px=x=>O+x*C,py=y=>O+y*C;
 for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const q=frameCell(f,s,x,y),target=f.active.some(p=>same(p,[x,y])),protect=f.protectedCells.some(p=>same(p,[x,y])),center=same(f.center,[x,y]),met=(!target||q.active)&&(!protect||q.ring&&!q.active)&&(!center||q.inside&&!q.ring&&q.A&&q.B&&!q.active);out+='<rect x="'+px(x)+'" y="'+py(y)+'" width="'+C+'" height="'+C+'" fill="'+(q.active?'#bda15e':q.A&&q.B?'#6e9e79':q.A?'#738eab':q.B?'#a27b9b':'#25434c')+'" fill-opacity="'+(q.active?.9:.39)+'" stroke="#91b7ae" stroke-opacity=".45"/>'+(q.ring?'<rect x="'+(px(x)+3)+'" y="'+(py(y)+3)+'" width="'+(C-6)+'" height="'+(C-6)+'" fill="none" stroke="#f3d18a" stroke-width="3"/>':'')+((target||protect||center)?'<text x="'+(px(x)+C/2)+'" y="'+(py(y)+C/2+5)+'" text-anchor="middle" fill="'+(target?'#fff0ab':protect?'#f7b2ac':'#cffbd3')+'" font-size="16" font-weight="900">'+(target?'★作用':protect?'盾保':'孔安')+'</text><circle cx="'+(px(x)+C-8)+'" cy="'+(py(y)+8)+'" r="6" fill="'+(met?'#9be0b2':'#f2a28d')+'" stroke="#20313b"/><text x="'+(px(x)+C-8)+'" y="'+(py(y)+11)+'" text-anchor="middle" font-size="9" fill="#20313b">'+(met?'✓':'!')+'</text>':'');}
 out+='<path d="M'+px(s.a)+' '+O+'V'+(h-O)+'" stroke="#9ae0ff" stroke-width="4" stroke-dasharray="9 5"/><path d="M'+O+' '+py(s.b)+'H'+(w-O)+'" stroke="#ffc1ee" stroke-width="4" stroke-dasharray="9 5"/>';return out;
}
function frameLayers(f,s){const C=16,maps=[['A∩B',q=>q.A&&q.B,'#77bfa9'],['框沿',q=>q.ring,'#efd290'],['實際作用',q=>q.active,'#f3b26f']];return '<div data-frame-layers style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px">'+maps.map(([name,fn,color])=>'<div><small>'+name+'</small><svg viewBox="0 0 '+f.w*C+' '+f.h*C+'" style="width:100%;height:auto">'+Array.from({length:f.w*f.h},(_,i)=>{const x=i%f.w,y=Math.floor(i/f.w),q=frameCell(f,s,x,y);return '<rect x="'+x*C+'" y="'+y*C+'" width="'+C+'" height="'+C+'" fill="'+(fn(q)?color:'#263c45')+'" stroke="#77918f" stroke-width=".5"/>';}).join('')+'</svg></div>').join('')+'</div>'; }
function stateHtml(f,s){
 if(f.gameId==='C30'&&f.mode===1){const r=aperture(f,s);return good('左孔完整容納展件',r.left)+good('右孔完整保留',r.right)+'<p>共同上錨 '+s.top+'｜下錨 '+s.bottom+'｜伸差 '+Math.abs(s.top-s.bottom)+'/3</p>';}
 if(f.gameId==='C30'&&f.mode===2){const r=supportState(f,s);return '<p>扶點 '+s.pins.length+'/'+f.limit+'｜'+(s.loaded?'已負載':'空載')+'</p>'+good('雙腳接近平衡',Math.abs(r.heights[0]-r.heights[1])<=.12+EPS)+good('雙腳達最低接觸線',Math.min(...r.heights)>=f.minFoot-EPS)+good('入口不受阻',r.clear)+'<details><summary>精確公差（選讀）</summary>接點 '+r.heights.map(x=>x.toFixed(2)).join('／')+'；最低 '+f.minFoot+'、差 ≤0.12；入口最高 '+r.entry.toFixed(2)+' ≤ '+f.maxEntry+'</details>' +good(s.loaded?'試件已放上':'試件尚未放上',s.loaded);}
 if(f.gameId==='C30'&&f.mode===3){const h=grooveHeights(f,s);return '<p>珠子在 '+s.at+'｜目標凹袋 '+f.target+'｜'+(s.pressed===null?'未施力':'壓在 '+s.pressed)+'</p>'+good('卸力後目標承托',s.pressed===null&&s.at===f.target)+'<p>目前各高度：'+h.map((v,i)=>i+':'+v.toFixed(1)).join('　')+'</p><p>最近滑行：'+s.path.join(' → ')+'</p>';}
 if(f.gameId==='C39'&&f.mode===1)return areaState(f,s).map(p=>good(p.name+' '+Math.round(p.fraction*100)+'%（要 '+Math.round(p.min*100)+'～'+Math.round(p.max*100)+'%）'+(p.met?'・'+p.meaning:''),p.met)).join('')+'<p>作用域在界線'+(f.side==='left'?'左':'右')+'側；上錨 '+s.top+'、下錨 '+s.bottom+'</p>';
 if(f.gameId==='C39'&&f.mode===2){const r=domainState(f,s);return good('界線 '+s.bound+'（最後回 4.5～5.5）',r.bound)+s.objects.map((o,i)=>good(o.id+' '+o.name+'：'+o.x.toFixed(2)+'（目標 '+o.range.join('～')+'）',r.items[i].met)).join('');}
 const r=frameState(f,s);return (f.quota===null?'':good('作用格 '+r.count+'/'+f.quota,r.count===f.quota))+good('★作用點達成',r.targets)+good('盾保護點在未作用框沿',r.protected)+good('孔中央位於交集仍安全',r.center)+frameLayers(f,s);
}
const adjustable=(id,label,value,step=.5)=>'<div class="b7a-adjust">'+btn('adjust',(['b','fy'].includes(id)?'− ↑':'− ←'),id,'data-delta="'+(-step)+'" aria-label="'+label+'減少"')+'<b>'+label+'<br>'+value+'</b>'+btn('adjust',(['b','fy'].includes(id)?'＋ ↓':'＋ →'),id,'data-delta="'+step+'" aria-label="'+label+'增加"')+'</div>';
function controls(f,s){
 if(f.gameId==='C30'&&f.mode===2)return '<div class="b7a-choice">'+f.pins.map(x=>btn('pin',(s.pins.includes(x)?'✓':'＋')+' 扶點 '+x,String(x),'class="'+(s.pins.includes(x)?'selected':'')+'"')).join('')+'</div>'+btn('load',s.loaded?'取回試件（卸載）':'放上試件')+btn('submit','送驗','','class="primary"');
 if(f.gameId==='C30'&&f.mode===3)return '<div class="b7a-choice">'+f.rest.map((_,i)=>btn('press',(s.pressed===i?'✓':'↓')+' 壓 '+i,String(i),'class="'+(s.pressed===i?'selected':'')+'"')).join('')+'</div>'+btn('release','卸力回彈','','class="primary"');
 if(f.gameId==='C39'&&f.mode===2)return adjustable('bound','相容界線',s.bound)+btn('submit','送驗','','class="primary"');
 if(f.gameId==='C39'&&f.mode===3)return adjustable('a','直界',s.a,1)+adjustable('b','橫界',s.b,1)+adjustable('fx','框左右',s.fx,1)+adjustable('fy','框上下',s.fy,1)+btn('submit','送驗','','class="primary"');
 return adjustable('top','上錨',s.top)+adjustable('bottom','下錨',s.bottom)+btn('submit',f.gameId==='C30'?'試通過':'送驗','','class="primary"');
}
function mountGame(gameId,{container,config,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=getFixture(versionId+':'+academyId,config),el=document.createElement('section'),isFrame=f.gameId==='C39'&&f.mode===3;
 el.className='b7a'+(isFrame?' b7a-frame':'');const dims=isFrame?[f.w*48+40,f.h*48+40]:[510,f.gameId==='C30'&&f.mode===3?315:300];
 el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span>真實幾何</span></header><div class="b7a-layout"><svg class="b7a-board" viewBox="0 0 '+dims.join(' ')+'" role="img" aria-label="實際幾何狀態"></svg><div class="b7a-panel"><div class="b7a-state"></div><p class="b7a-status" role="status" aria-live="polite"></p><div class="b7a-panel b7a-dynamic"></div><div class="b7a-controls">'+btn('reset','免費重試')+btn('pause','暫停')+btn('resume','繼續','','hidden')+'</div></div></div>';
 container.append(el);const board=el.querySelector('.b7a-board'),state=el.querySelector('.b7a-state'),status=el.querySelector('.b7a-status'),dynamic=el.querySelector('.b7a-dynamic');let announced=false;
 function render(s){if(s.status==='idle')return;const done=s.status==='complete',blocked=done||s.paused;
  const focus=document.activeElement,prior=focus?.closest('.b7a')===el?{action:focus.dataset.action,id:focus.dataset.id,delta:focus.dataset.delta}:null;
  board.innerHTML=f.gameId==='C30'?(f.mode===1?anchorSvg(f,s):f.mode===2?supportSvg(f,s):grooveSvg(f,s)):(f.mode===1?anchorSvg(f,s):f.mode===2?domainSvg(f,s):frameSvg(f,s));
  state.innerHTML=stateHtml(f,s);dynamic.innerHTML=controls(f,s);dynamic.querySelectorAll('button').forEach(b=>b.disabled=blocked);
  if(prior?.action&&!blocked)dynamic.querySelector('[data-action="'+prior.action+'"]'+(prior.id?'[data-id="'+prior.id+'"]':'')+(prior.delta?'[data-delta="'+prior.delta+'"]':''))?.focus({preventScroll:true});
  el.querySelector('[data-action=pause]').hidden=blocked;el.querySelector('[data-action=resume]').hidden=!s.paused;
  status.className='b7a-status '+(done?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');status.textContent=s.paused?'已暫停。':done?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??'看盤面及公開條件，調整機關後實際驗收。';
  if(done&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId,versionId,academyId});}
 }
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{gameplayId:gameId,versionId,academyId},onChange:render});
 function reset(){announced=false;onReset();session.reset();}
 session.listen(el,'click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset')return reset();if(type==='pause')return session.pause();if(type==='resume')return session.resume();
 const accepted=session.dispatch({type,id:b.dataset.id,delta:Number(b.dataset.delta)}),s=session.getState();if(accepted&&s.status!=='complete'&&s.last)playSound(s.last.accepted?'interaction':'error');});
 session.start();session.bindFocus(document,window);return {getState:()=>session.getState(),reset,dispose(){session.leave();el.remove();}};
}
function guide(f){
 if(f.gameId==='C30'&&f.mode===1)return {goal:'調整左右孔共用的柔邊，讓左孔完整通過展件，同時保住右側保留孔。',controls:'上錨與下錨各有＋／−；每次移動0.5，左右孔會一起改變。看兩個樣件的邊框，再按試通過。',success:'兩個樣件完整處在各自孔形內；四角都不得跨過共用柔邊。',failure:'錨點超限或兩端伸差超限會拒絕；試通過時任一孔擠壓展件就未過，免費重試。',rules:['左右孔共享同一條實際柔邊，無法獨立擴大。','上下錨都限3～7，兩端差最多3。展件不隨錨點移動。','虛線紅框為尚未完整容納，綠框為符合。'],demo:['例（非本關）：共用邊向左移，左孔變窄、右孔變寬；若只移上端，上方改變較大，下方較小。'],hint:'先看哪個展件在上半、哪個在下半；兩端錨點分別影響附近的孔形。'};
 if(f.gameId==='C30'&&f.mode===2)return {goal:'最多放兩個扶點，讓試件雙腳穩定接觸柔面並高於最低高度，同時保留入口。',controls:'點扶點數字放置或移除，再按放上試件；同一按鈕可取回試件。看負載後的雙腳接觸及入口，再送驗。',success:'已放試件、雙腳接觸高度差≤0.12且高度均達最低要求，入口柔面最高值不超限。',failure:'超過兩扶點會拒絕；未負載、接觸不穩或擋入口送驗不通過，可免費重試。',rules:['兩端固定高度2，扶點高度3.5；相鄰扶點間柔面會下垂。加負載下垂加深，取回後回彈。','入口紅框是限制空間；雙腳位置固定，接觸高度由柔面實際形狀求得。','扶點最多兩個，不限時間／調整次數。'],demo:['例（非本關）：兩腳下各一扶點，接觸可能等高；但若扶點落在入口內，拱起的布面仍可能擋入口。'],hint:'比較雙腳附近的扶點與入口位置。空載看起來平整，不代表放上試件後仍穩定。'};
 if(f.gameId==='C30'&&f.mode===3)return {goal:'用可回彈的軟槽讓珠子滑進 '+f.target+' 號凹袋；最後卸力仍留在凹袋內。',controls:'點「壓 N」改變一處凹槽；上一處同時卸力，珠子會依實際斜度自行滑行。按卸力回彈讓表面回復。',success:'所有壓力已卸掉，珠子實際停在指定凹袋並受承托。',failure:'珠子滑到0或'+(f.rest.length-1)+'的無承托外端就落下，免費重試。',rules:['同時最多一處壓凹，中心下降1.2、相鄰位置下降0.3；其餘是原本高度。','珠子從當前位置逐格朝較低且高度差超過0.1的一側滑；兩側同低時不動。','水平移動不能直接拖珠子，只有改變槽形才能改變珠子位置；卸力後也依實際斜度重新滑行。'],demo:['例（非本關）：珠子在2高度，鄰位置變1.5，它會滑向低處；把遠處壓低、但中間沒有下坡，珠子不會跳過去。'],hint:'觀察珠子附近的高度變化，不要只壓目標很遠的槽。移動凹槽時，上一處會立即回彈。'};
 if(f.gameId==='C39'&&f.mode===1)return {goal:'移動斜界讓每個固定樣片的實際作用比例符合公開範圍。',controls:'調整上下端＋／−（每次0.5），作用域在界線'+(f.side==='left'?'左':'右')+'側。看每片實際覆蓋百分比與功能，再送驗。',success:'所有樣片的實際相交面積比例都在要求範圍，必要功能均成立。',failure:'錨點超限、柔邊伸差超限會拒絕；比例未達任一要求送驗失敗，免費重試。',rules:['固定樣片不移動，斜界裁切樣片的真正相交面積／原面積就是作用比例。','上下端限3～7，差最多3。作用域內的樣片局部才有對應作用。','框色顯示目前是否符合各自比例，而非只換整片顏色。'],demo:['例（非本關）：矩形一半落在作用區，實際作用50%；一部分跨線不等於整片作用。'],hint:'先讓必須作用的部位進入作用區，再觀察保護部位是否被界線侵入；斜率可以分別照顧高低位置。'};
 if(f.gameId==='C39'&&f.mode===2)return {goal:'只移相容界線，使每個物件停在指定目標帶，最後界線回到4.5～5.5。',controls:'按界線−／＋每次移0.5。縮小一側時，碰界物件被實際推退；放寬時原物不動。看各物件中心及目標範圍後送驗。',success:'所有物件在自己的相容域與目標帶內，不重疊，界線回到指定範圍。',failure:'若推退會把物件擠出外壁，整步拒絕；送驗未達位置或相容要求即可免費重試。',rules:['綠色左域與金色右域只能留各自相容物件；物件有實際半徑，界線不能穿過。','縮小領域只推到剛好合法的位置；相鄰物件碰到會連續推退。放寬領域不自動把物件拉回。','目標帶按物件中心位置判斷；不准直接拖動物件。'],demo:['例（非本關）：左珠中心4、半徑0.5，界移到3時珠中心被推到2.5；界回5時珠仍停2.5。'],hint:'縮域可以推物件，擴域不會拉它回來；最後還要把界線放回中間。'};
 return {goal:'調整獨立直界、橫界與空框，讓交集中的必要框沿作用'+(f.quota!==null?'，恰有 '+f.quota+' 格作用':'')+'；必須保護指定框沿與中央空孔。',controls:'用四組＋／−移動兩條線與空框左右上下；★作用、盾保護、孔安皆有明確格位，看狀態再送驗。',success:'★在雙域交集的框沿且作用，盾仍在框沿但不作用，孔安在兩域交集的空心中央仍安全'+(f.quota!==null?'；作用總格一致':'')+'。',failure:'移動超盤會拒絕；送驗任一條件不符就未通過，免費重試。',rules:['直界作用側為'+(f.dir==='lt'?'左':'右')+'，橫界作用側為'+(f.dir==='lt'?'上':'下')+'；兩者皆成立才是交集。','金色框沿厚一格，空框中央不是框沿，即使位於交集也不作用。','作用 = 直界內 AND 橫界內 AND 框沿。框本身不能改尺寸。'],demo:['例（非本關）：某格在直界內、橫界內而且是框中央，仍不作用；三項條件皆真才是作用框沿。'],hint:'分開想「框移到哪裡才讓孔安全」與「兩條界線如何裁掉多餘框沿」。只顧其中一條界線不夠。'};
}
const defs=[['C30','柔形機關',[['C30-1','孔形過門',['04','27']],['C30-2','柔面承托',['23','10']],['C30-3','壓槽回彈',['27','21']]]],['C39','分界移控',[['C39-1','局部區界',['08','21']],['C39-2','相容接域',['06','12']],['C39-3','多界空框',['33','08']]]]];
export const games=defs.map(([id,name,vs])=>({id,name,versions:vs.map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:o=>mountGame(id,o)}));

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getFixture(key,config);return guide(f);};}
