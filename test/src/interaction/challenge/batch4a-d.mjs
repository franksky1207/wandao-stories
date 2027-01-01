import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** C27鏡面反射：獨立有向射線，每個(源、格、入射方向)去重；屏吸收與真反射。 */
const clone=x=>structuredClone(x);
const dirs={U:[-1,0],R:[0,1],D:[1,0],L:[0,-1]},arrows={U:'↑',R:'→',D:'↓',L:'←'},dirName={U:'上',R:'右',D:'下',L:'左'};
const refl={'/':{U:'R',R:'U',D:'L',L:'D'},'\\':{U:'L',L:'U',D:'R',R:'D'}};
const source=(id,r,c,d)=>({id,r,c,d}),mirror=(id,r,c,face,fixed=false)=>({id,r,c,face,fixed}),screen=(id,r,c,source,forbid=false)=>({id,r,c,source,forbid}),wall=(r,c)=>({r,c});
const k=(r,c)=>r+','+c,display={A:'甲',B:'乙'},where=(r,c)=>'第'+r+'列、第'+c+'格';
const fxs={
 'C27-1:08':{academyId:'08',label:'掛影騎樓・菜單照亮',style:'prism',rows:6,cols:6,sources:[source('A',5,1,'R')],mirrors:[mirror('m1',5,2,'\\'),mirror('m2',2,2,'\\'),mirror('m3',2,5,'/'),mirror('m4',4,5,'/'),mirror('m5',5,4,'/'),mirror('m6',1,2,'/')],screens:[screen('gA',4,6,'A')],walls:[wall(6,2),wall(2,1),wall(1,5),wall(4,4),wall(5,6)]},
 'C27-1:35':{academyId:'35',label:'下場城後台・三折聚光',style:'stage',rows:6,cols:6,sources:[source('A',1,2,'D')],mirrors:[mirror('m1',3,2,'/'),mirror('m2',3,5,'\\'),mirror('m3',2,5,'/'),mirror('f1',5,4,'/',true)],screens:[screen('gA',2,3,'A')],walls:[wall(3,1),wall(4,2),wall(3,6),wall(1,5)]},
 'C27-2:08':{academyId:'08',label:'日光之翼・雙光借路',style:'prism',rows:6,cols:6,sources:[source('A',4,1,'R'),source('B',6,3,'U')],mirrors:[mirror('m1',4,3,'\\'),mirror('m2',2,3,'\\'),mirror('m3',2,5,'\\'),mirror('m4',4,5,'/'),mirror('m5',5,5,'\\'),mirror('f1',6,3,'/',true),mirror('f2',6,5,'/',true)],screens:[screen('gA',1,5,'A'),screen('gB',5,6,'B')],walls:[]},
 'C27-2:23':{academyId:'23',label:'百院借簷・兩店各一盞',style:'copper',rows:5,cols:6,sources:[source('A',4,1,'R'),source('B',1,6,'L')],mirrors:[mirror('m1',4,3,'\\'),mirror('m2',2,3,'/'),mirror('m3',1,4,'/'),mirror('m4',3,4,'\\')],screens:[screen('gA',2,6,'A'),screen('gB',3,1,'B'),screen('x1',5,3,null,true),screen('x2',1,1,null,true)],walls:[]},
 'C27-3:08':{academyId:'08',label:'古海洞・照石螺避旁盞',style:'prism',rows:5,cols:5,sources:[source('A',4,1,'R'),source('B',5,1,'U')],mirrors:[mirror('m1',4,2,'\\'),mirror('m2',2,2,'\\'),mirror('m3',2,5,'/'),mirror('m4',5,1,'/')],screens:[screen('gA',1,5,'A'),screen('x1',5,2,null,true)],walls:[wall(4,4),wall(1,2)]},
 'C27-3:23':{academyId:'23',label:'蓮池在屋頂・夜燈與休息窗',style:'copper',rows:6,cols:6,sources:[source('A',4,1,'R'),source('B',6,6,'L')],mirrors:[mirror('m1',4,3,'\\'),mirror('m2',2,3,'\\'),mirror('m3',6,4,'\\')],screens:[screen('gA',2,6,'A'),screen('x1',4,4,null,true)],walls:[wall(4,5),wall(5,3)]}
};
export const listMirrorFixtures=()=>Object.keys(fxs);
export function getMirrorFixture(key){if(!fxs[key])throw Error('未登記鏡面題材');return clone(fxs[key]);}
const inside=(f,r,c)=>Number.isInteger(r)&&Number.isInteger(c)&&r>=1&&r<=f.rows&&c>=1&&c<=f.cols;
const unique=a=>new Set(a).size===a.length;
export const reflect=(face,d)=>refl[face]?.[d]??null;
export function validateMirrorFixture(f){
 const ss=f.sources.map(x=>x.id);
 return inside(f,1,1)&&unique(ss)&&unique(f.mirrors.map(x=>x.id))&&unique(f.screens.map(x=>x.id))&&unique([...f.mirrors,...f.screens,...f.walls].map(x=>k(x.r,x.c)))&&[...f.sources,...f.mirrors,...f.screens,...f.walls].every(x=>inside(f,x.r,x.c))&&f.sources.every(x=>dirs[x.d]&&!f.walls.some(v=>k(v.r,v.c)===k(x.r,x.c))&&!f.screens.some(v=>k(v.r,v.c)===k(x.r,x.c)))&&f.mirrors.every(x=>refl[x.face]&&typeof x.fixed==='boolean')&&f.screens.some(x=>!x.forbid)&&f.screens.every(x=>x.forbid||ss.includes(x.source));
}
export function traceMirror(f,faces,src){
 const mm=new Map(f.mirrors.map(x=>[k(x.r,x.c),x])),sc=new Map(f.screens.map(x=>[k(x.r,x.c),x])),walls=new Set(f.walls.map(x=>k(x.r,x.c)));
 let {r,c,d}=src;const seen=new Set(),steps=[],turned=[];
 while(inside(f,r,c)){
  const state=k(r,c)+','+d;if(seen.has(state))return {source:src.id,steps,turned,stop:{type:'loop',r,c,dir:d}};seen.add(state);
  const key=k(r,c),m=mm.get(key),s=sc.get(key);
  if(walls.has(key)){steps.push({r,c,in:d,out:null,kind:'wall'});return {source:src.id,steps,turned,stop:{type:'wall',r,c,dir:d}};}
  if(s){steps.push({r,c,in:d,out:null,kind:'screen',screen:s.id});return {source:src.id,steps,turned,stop:{type:s.forbid?'forbidden':s.source===src.id?'target':'wrong-screen',screen:s.id,r,c,dir:d}};}
  const face=m?(m.fixed?m.face:faces[m.id]):null,out=m?reflect(face,d):d;
  if(!out)return {source:src.id,steps,turned,stop:{type:'invalid',r,c,dir:d}};
  if(m)turned.push({id:m.id,r,c,face,in:d,out});
  steps.push({r,c,in:d,out,kind:m?'mirror':'space',...(m?{mirror:m.id}:{})});r+=dirs[out][0];c+=dirs[out][1];d=out;
 }
 return {source:src.id,steps,turned,stop:{type:'exit',r,c,dir:d}};
}
export function traceAll(f,faces){
 const rays=f.sources.map(a=>traceMirror(f,faces,a)),goals=f.screens.filter(x=>!x.forbid).map(x=>({id:x.id,r:x.r,c:x.c,source:x.source,met:rays.some(r=>r.source===x.source&&r.stop.type==='target'&&r.stop.screen===x.id),wrong:rays.filter(r=>r.stop.screen===x.id&&r.source!==x.source).map(r=>r.source)}));
 const forbidden=f.screens.filter(x=>x.forbid).map(x=>({id:x.id,r:x.r,c:x.c,hit:rays.filter(r=>r.stop.screen===x.id).map(r=>r.source)}));
 const seen=new Map();for(const ray of rays)for(const st of ray.steps){const key=k(st.r,st.c);if(!seen.has(key))seen.set(key,new Set());seen.get(key).add(ray.source);}
 const crossings=[...seen].filter(([,v])=>v.size>1).map(([cell,v])=>({cell,sources:[...v]}));
 return {rays,goals,forbidden,crossings,success:goals.every(x=>x.met)&&forbidden.every(x=>!x.hit.length)&&rays.every(r=>r.stop.type!=='invalid')};
}
export function createMirrorState(f){if(!validateMirrorFixture(f))throw Error('鏡面盤面不合法');return {status:'active',faces:Object.fromEntries(f.mirrors.map(x=>[x.id,x.face])),moves:0,last:'點可旋轉的鏡片，光路會立刻更新。',error:false,result:null};}
export function reduceMirror(f,s,a){
 if(s.status!=='active'||a?.type!=='turn')return s;
 const m=f.mirrors.find(x=>x.id===a.id);
 if(!m)return {...s,last:'這裡沒有可旋轉鏡片。',error:true};
 if(m.fixed)return {...s,last:where(m.r,m.c)+'的鏡片帶鎖，不能轉動。',error:true};
 const face=s.faces[m.id]==='/'?'\\':'/',faces={...s.faces,[m.id]:face},z=traceAll(f,faces);
 const result=z.success?{success:true,reason:'全部指定屏已由正確光源照亮'+(z.forbidden.length?'，而且沒有光照到禁止屏':'')+'。'}:null;
 return {...s,faces,moves:s.moves+1,last:where(m.r,m.c)+'已轉成 '+(face==='/'?'／':'＼')+'，光路已重新追跡。',error:false,result,status:result?'success':'active'};
}
const stopName=(f,a)=>{
 const r=a.stop,p=where(r.r,r.c),n=display[a.source]+'光',s=f.screens.find(x=>x.id===r.screen);
 if(r.type==='target')return n+'照到自己的'+display[s.source]+'屏，屏把光吸收。';
 if(r.type==='wrong-screen')return n+'打到'+display[s.source]+'屏（'+p+'），這不是它的屏，光在此停止。';
 if(r.type==='forbidden')return n+'照到禁止屏（'+p+'），必須避開。';
 if(r.type==='wall')return n+'被'+p+'的黑牆擋住。';
 if(r.type==='loop')return n+'回到'+p+'且方向相同，形成循環；追光在此停止。';
 if(r.type==='exit')return n+'往'+dirName[r.dir]+'方離開盤面，沒有抵達其他屏。';
 return n+'在'+p+'遇到無效鏡面。';
};
const guide=(f,v)=>({
 goal:v==='C27-1'?'把甲光引到甲屏。黑牆會擋光，請用鏡片改方向。':v==='C27-2'?'讓甲光到甲屏、乙光到乙屏，兩個都要同時亮起。'+(f.screens.some(x=>x.forbid)?'不要照到紅色禁止屏。':''):'甲光要照亮甲屏，任一光都不能照到紅色禁止屏。乙光可以安全離開。',
 controls:'點斜線鏡片，切換／與＼兩個方向，光路即時改變。帶鎖的鏡不能轉，不必轉動所有鏡。',
 success:v==='C27-1'?'甲光真正抵達甲屏並被吸收。':v==='C27-2'?'兩個指定屏各自收到同名光束；交叉的光不能互相替代。'+(f.screens.some(x=>x.forbid)?'所有紅色禁止屏也不能被任何光照亮。':''):'甲屏真正收到甲光，而且沒有任何光碰到禁止屏。',
 failure:'遇牆、錯屏、出界或形成循環會顯示真正停止原因，仍可繼續調整。沒有倒數、步數限制，免費重新挑戰相同盤面。',
 rules:['／鏡：從左來的光轉向上、從下來的光轉向右。＼鏡：從左來的光轉向下、從下來的光轉向左。','屏吸收碰到的光，即使源不對也不能穿過；黑牆擋光。','兩束光可在同一格交叉，各自維持方向，不會混光。同一束同格同向再回來才是循環。'],
 demo:['一束從左往右的光遇／鏡向上走；切成＼鏡後向下走。沿著實際畫出的線看光怎麼轉。'],
 hint:v==='C27-1'?'從光源沿著實線看，先找出第一處轉向不符或被牆擋住的地方，再決定鏡片方向。沒有經過的鏡不一定要轉。':v==='C27-2'?'先看金實線甲光與藍虛線乙光；交叉不會混。逐束追到停止處，確認到的是自己的屏。':'除了甲屏是否亮，也沿著其他光線查看紅色禁屏，避開是不相同的另一個目標。'
});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mk=(t,c='',h='')=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e},add=(p,t,c='',h='')=>{const e=mk(t,c,h);p.append(e);return e};
const css=`
.mr-shell{display:grid;gap:9px;min-width:0;color:#f7ecda}.mr-shell h3,.mr-shell h4,.mr-shell p{margin:0}.mr-head{display:flex;justify-content:space-between;gap:7px;align-items:center;flex-wrap:wrap}.mr-head h3{font-size:1.03rem;color:#ffe0a1}.mr-head span{font-size:.84rem;color:#e7ca91}.mr-head span[data-success=true]{background:#315b44;border:1px solid #81cda0;padding:4px 7px;border-radius:7px;color:#e5ffe1;font-weight:700}.mr-board{border:1px solid #9b8050;border-radius:13px;background:radial-gradient(ellipse at 35% 0,#344f5d,#101f2a 70%);padding:8px}.mr-shell[data-style=stage] .mr-board{background:radial-gradient(ellipse at 35% 0,#4d3b59,#172437 75%)}.mr-shell[data-style=copper] .mr-board{background:radial-gradient(ellipse at 35% 0,#544939,#122733 75%)}.mr-stage{position:relative;margin:auto;max-width:448px;width:100%;border-radius:9px;overflow:hidden;box-shadow:0 0 20px #0b1927}.mr-stage svg{display:block;width:100%;height:100%}.mr-overlay{position:absolute;inset:0;display:grid;pointer-events:none}.mr-mirror{pointer-events:auto;border:1px solid transparent;background:transparent;color:#fff8e7;position:relative;padding:0;min-width:0;cursor:pointer;touch-action:manipulation;outline-offset:-3px}.mr-mirror:hover,.mr-mirror:focus-visible{outline:2px solid #fff0a5;background:#fff2ba14}.mr-mirror[data-fixed=true]{cursor:not-allowed}.mr-mirror small{position:absolute;right:3px;top:2px;font-size:.64rem;color:#fff4cb;background:#192837e0;padding:1px 4px;border-radius:4px}.mr-mirror[data-fixed=true] small{color:#ffdf85}.mr-legend{display:flex;gap:5px 12px;flex-wrap:wrap;align-items:center;padding:3px 0;font-size:.82rem;line-height:1.3}.mr-line{display:inline-block;width:25px;height:5px;border-top:3px solid #ffe296;vertical-align:middle;margin-right:4px}.mr-line.b{border-top-color:#7be8fa;border-top-style:dashed}.mr-mark{display:inline-block;border-radius:3px;margin-right:3px;padding:1px 3px;border:1px solid #a8c4d2;color:#d5fcff}.mr-mark.danger{border-color:#ed947b;color:#ffd0bf}.mr-card{padding:8px;border:1px solid #716c55;border-radius:10px;background:#182c36;display:grid;gap:6px}.mr-card h4{font-size:.91rem;color:#ead49d}.mr-stat{border-radius:6px;background:#14232d;padding:5px 8px;color:#f5e9ca;font-size:.86rem}.mr-stat[data-ok=true]{background:#2b5040;border-left:3px solid #83d5a3}.mr-stat[data-ok=false]{border-left:3px solid #dc9566}.mr-stat[data-danger=true]{background:#59363a;border-left:3px solid #fc9e85}.mr-ray-info{display:grid;gap:5px;font-size:.86rem}.mr-status{background:#305064;border-radius:8px;padding:8px;line-height:1.3;min-height:34px}.mr-status[data-error=true]{background:#67423a;color:#ffe1cc}.mr-status[data-success=true]{background:#2e654b;color:#e7ffdc}.mr-controls button{font:inherit;color:#f5e5bb;border:1px solid #ab8c61;border-radius:7px;padding:7px 12px;min-height:42px;background:#273b46}.mr-note{font-size:.86rem;color:#dacfb3;line-height:1.35}@media(max-width:500px){.mr-shell{gap:7px}.mr-board,.mr-card{padding:5px}.mr-stage{max-width:100%}.mr-mirror small{font-size:.58rem;top:1px;right:1px;padding:1px 2px}.mr-controls button{min-height:44px}}@media(max-height:480px) and (orientation:landscape){.mr-stage{max-width:315px}}`;
const pt=(r,c)=>[c-.5,r-.5],path=ps=>ps.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' '),colors={A:'#ffe39a',B:'#76e6f5'};
function drawRay(f,ray){
 const src=f.sources.find(s=>s.id===ray.source),v=dirs[src.d],p=pt(src.r,src.c),ps=[[p[0]-.43*v[1],p[1]-.43*v[0]],...ray.steps.map(s=>pt(s.r,s.c))];
 if(ray.stop.type==='exit'){const a=ps.at(-1),d=dirs[ray.stop.dir];ps.push([a[0]+.48*d[1],a[1]+.48*d[0]]);}
 else if(ray.stop.type==='loop')ps.push(pt(ray.stop.r,ray.stop.c));
 const line=path(ps),c=colors[ray.source],dash=ray.source==='B'?' stroke-dasharray=".15 .083"':'';
 const arrowsSvg=ray.steps.filter(s=>s.kind==='space'&&s.out).map(s=>{const [x,y]=pt(s.r,s.c),d=dirs[s.out],cx=x+.15*d[1],cy=y+.15*d[0],p1=[cx+.09*d[1],cy+.09*d[0]],p2=[cx-.07*d[1]-.055*d[0],cy-.07*d[0]+.055*d[1]],p3=[cx-.07*d[1]+.055*d[0],cy-.07*d[0]-.055*d[1]];return '<polygon points="'+[p1,p2,p3].map(x=>x.join(',')).join(' ')+'" fill="'+c+'" stroke="#182632" stroke-width=".012"/>';}).join('');
 return '<g pointer-events="none" data-ray="'+ray.source+'"><path d="'+line+'" fill="none" stroke="'+c+'" stroke-width=".16" opacity=".16" stroke-linejoin="round"/><path d="'+line+'" fill="none" stroke="#122431" stroke-width=".075" stroke-linejoin="round"/><path d="'+line+'" fill="none" stroke="'+c+'" stroke-width=".045" stroke-linejoin="round" stroke-linecap="round"'+dash+'/>'+arrowsSvg+'</g>';
}
function mount({container,versionId,academyId,playSound,onReset=()=>{},onResult=()=>{},config}){
 const f=resolveConfig({versionId,academyId,config});let s=createMirrorState(f),disposed=false;
 const root=mk('section','mr-shell');root.dataset.mirror='1';root.dataset.style=f.style;add(root,'style','',css);
 const top=add(root,'div','mr-head');add(top,'h3','',esc(f.label));const stat=add(top,'span');
 const board=add(root,'div','mr-board'),stage=add(board,'div','mr-stage');stage.style.aspectRatio=f.cols+'/'+f.rows;stage.innerHTML='<svg role="img" aria-label="鏡面反射光路板" viewBox="0 0 '+f.cols+' '+f.rows+'"></svg>';const svg=stage.firstChild,overlay=add(stage,'div','mr-overlay');overlay.style.gridTemplateColumns='repeat('+f.cols+',1fr)';overlay.style.gridTemplateRows='repeat('+f.rows+',1fr)';
 const btns=new Map();
 f.mirrors.forEach((m,i)=>{const b=add(overlay,'button','mr-mirror');b.type='button';b.style.gridRow=m.r;b.style.gridColumn=m.c;b.dataset.mirrorId=m.id;b.dataset.fixed=String(m.fixed);b.innerHTML='<small>'+(m.fixed?'鎖':i+1)+'</small>';b.onclick=()=>turn(m.id);btns.set(m.id,b);});
 const legend=add(root,'div','mr-legend');legend.innerHTML='<span><i class="mr-line"></i>甲光（實線）</span>'+(f.sources.length>1?'<span><i class="mr-line b"></i>乙光（虛線）</span>':'')+'<span><i class="mr-mark">屏</i>接收屏</span>'+(f.screens.some(x=>x.forbid)?'<span><i class="mr-mark danger">禁</i>禁止屏</span>':'')+'<span><i class="mr-mark">鎖</i>固定鏡</span><span>黑格：牆</span>';
 const card=add(root,'div','mr-card');add(card,'h4','','目前達成條件');const gBox=add(card,'div','mr-ray-info');add(card,'h4','','每束光現在停在哪裡');const rBox=add(card,'div','mr-ray-info');
 const status=add(root,'p','mr-status');status.setAttribute('aria-live','polite');root.insertBefore(status,card);const ctls=add(root,'div','mr-controls'),reset=add(ctls,'button','','重新挑戰');reset.type='button';reset.dataset.mirrorReset='1';reset.onclick=resetRound;
 function turn(id){if(disposed||s.status!=='active')return;const prev=s;s=reduceMirror(f,s,{type:'turn',id});playSound?.(s.error?'error':s.result?'success':'interaction');render();if(s.result&&!prev.result)onResult(s.result);}
 function resetRound(){if(disposed)return;onReset();s=createMirrorState(f);render();}
 function render(){
  const z=traceAll(f,s.faces);root.dataset.state=s.status;stat.textContent=(s.result?.success?'✓ 通關成功・':'已轉 '+s.moves+' 次・')+'指定屏 '+z.goals.filter(x=>x.met).length+'／'+z.goals.length;stat.dataset.success=String(!!s.result?.success);
  let tiles='';for(let r=1;r<=f.rows;r++)for(let c=1;c<=f.cols;c++)tiles+='<rect x="'+(c-.975)+'" y="'+(r-.975)+'" width=".95" height=".95" rx=".075" fill="'+((r+c)%2?'#203642':'#1a303e')+'" stroke="#61757b" stroke-opacity=".6" stroke-width=".025"/><circle cx="'+(c-.91)+'" cy="'+(r-.91)+'" r=".029" fill="#d4c797" opacity=".5"/>';
  const walls=f.walls.map(v=>'<rect x="'+(v.c-.91)+'" y="'+(v.r-.91)+'" width=".82" height=".82" rx=".08" fill="url(#mr-wall)" stroke="#59606a" stroke-width=".045"/><text x="'+(v.c-.5)+'" y="'+(v.r-.42)+'" font-size=".21" text-anchor="middle" fill="#ebd1ad" font-weight="800">牆</text>').join('');
  const screens=f.screens.map(a=>{const [x,y]=pt(a.r,a.c),g=z.goals.find(g=>g.id===a.id),bad=z.forbidden.find(q=>q.id===a.id),hit=bad?.hit.length||g?.wrong.length,active=g?.met,c=a.forbid?(hit?'#f07361':'#d7927e'):active?colors[a.source]:'#8ac3cc';
   return '<g data-screen="'+a.id+'" data-hit="'+String(!!hit||!!active)+'"><rect x="'+(x-.37)+'" y="'+(y-.34)+'" width=".74" height=".68" rx=".11" fill="'+(active?c:a.forbid?'#56323a':'#163941')+'" fill-opacity="'+(active?'.48':'.95')+'" stroke="'+c+'" stroke-width=".055"/><rect x="'+(x-.29)+'" y="'+(y-.24)+'" width=".58" height=".48" rx=".07" fill="none" stroke="'+c+'" stroke-opacity=".67" stroke-width=".028"/><text x="'+x+'" y="'+(y+.07)+'" text-anchor="middle" font-size=".21" font-weight="800" fill="'+(active?'#fff5d2':a.forbid?'#ffd0c0':'#b7e6e9')+'">'+(a.forbid?'禁':display[a.source]+'屏')+'</text></g>';}).join('');
  const bases=f.mirrors.map(m=>{const [x,y]=pt(m.r,m.c);return '<rect x="'+(x-.36)+'" y="'+(y-.36)+'" width=".72" height=".72" rx=".10" fill="'+(m.fixed?'#4d4739':'#2c4656')+'" stroke="'+(m.fixed?'#cbb074':'#9ebbd0')+'" stroke-width=".039"/>';}).join('');
  const surfaces=f.mirrors.map(m=>{const [x,y]=pt(m.r,m.c),v=s.faces[m.id]==='/'?[[x-.28,y+.28],[x+.28,y-.28]]:[[x-.28,y-.28],[x+.28,y+.28]],d=path(v);
   return '<g pointer-events="none"><path d="'+d+'" stroke="#0d1f2c" stroke-width=".135" stroke-linecap="round"/><path d="'+d+'" stroke="url(#mr-glass)" stroke-width=".086" stroke-linecap="round"/><path d="'+d+'" stroke="#ebfaff" stroke-width=".024" stroke-linecap="round"/></g>';}).join('');
  const sources=f.sources.map(a=>{const [x,y]=pt(a.r,a.c),v=dirs[a.d],cx=x-.35*v[1],cy=y-.35*v[0],d=colors[a.id];
   return '<g pointer-events="none"><circle cx="'+cx+'" cy="'+cy+'" r=".14" fill="'+d+'" stroke="#102836" stroke-width=".034"/><text x="'+cx+'" y="'+(cy+.05)+'" text-anchor="middle" font-size=".14" fill="#142631" font-weight="900">'+display[a.id]+'</text><text x="'+(cx+.19*v[1])+'" y="'+(cy+.19*v[0]+.05)+'" text-anchor="middle" font-size=".18" fill="'+d+'">'+arrows[a.d]+'</text></g>';}).join('');
  svg.innerHTML='<defs><pattern id="mr-wall" width=".20" height=".20" patternUnits="userSpaceOnUse"><rect width=".20" height=".20" fill="#20272f"/><path d="M0 .1H.2M.1 0V.1" stroke="#424c55" stroke-width=".025"/></pattern><linearGradient id="mr-glass"><stop stop-color="#8ea4b8"/><stop offset=".5" stop-color="#eaf5ff"/><stop offset="1" stop-color="#7294b4"/></linearGradient></defs>'+tiles+walls+screens+bases+z.rays.map(r=>drawRay(f,r)).join('')+surfaces+sources;
  for(const [id,b] of btns){const m=f.mirrors.find(x=>x.id===id);b.dataset.face=s.faces[id];b.setAttribute('aria-label',where(m.r,m.c)+'鏡片 '+(s.faces[id]==='/'?'正斜／':'反斜＼')+(m.fixed?'，固定不可轉':'，點一下改方向'));b.disabled=s.status!=='active';}
  gBox.replaceChildren();for(const g of z.goals){const r=add(gBox,'p','mr-stat',(g.met?'✓ ':'○ ')+display[g.source]+'屏（'+where(g.r,g.c)+'）'+(g.met?'已由正確光源照亮':g.wrong.length?'被'+g.wrong.map(x=>display[x]).join('、')+'光誤照':'尚未照亮'));r.dataset.ok=String(g.met);}
  for(const a of z.forbidden){const r=add(gBox,'p','mr-stat',(a.hit.length?'✕ ':'✓ ')+'禁止屏（'+where(a.r,a.c)+'）'+(a.hit.length?'被'+a.hit.map(x=>display[x]).join('、')+'光照到':'目前沒有光照射'));r.dataset.ok=String(!a.hit.length);r.dataset.danger=String(!!a.hit.length);}
  rBox.replaceChildren();for(const a of z.rays){const r=add(rBox,'p','mr-note',esc(stopName(f,a)));r.dataset.source=a.source;r.dataset.stop=a.stop.type;}if(z.crossings.length)add(rBox,'p','mr-note','兩束共經 '+z.crossings.length+' 格，方向各自不變。');
  status.textContent=s.result?.reason??s.last;status.dataset.error=String(s.error);status.dataset.success=String(!!s.result?.success);
 }
 container.append(root);render();return {getState:()=>({...clone(s),authority:clone(traceAll(f,s.faces)),disposed,finished:s.status!=='active'}),reset:resetRound,dispose:()=>{if(!disposed){disposed=true;root.remove();}}};
}
export const games=[{id:'C27',name:'鏡面反射',versions:[{id:'C27-1',name:'單束定向路'},{id:'C27-2',name:'雙束分流指定屏'},{id:'C27-3',name:'必照與禁照'}].map(v=>({...v,themes:Object.entries(fxs).filter(([k])=>k.startsWith(v.id+':')).map(([k,f])=>({academyId:f.academyId,label:f.label,playerGuide:guide(f,v.id)}))})),resolveConfig,mount}];

export function resolveConfig({versionId,academyId,config}){
 const fixtures=Object.entries(fxs).filter(([k])=>k.startsWith(versionId+':')).map(([,f])=>f);
 if(!fixtures.length)throw Error('未知正式版本');
 return resolveExternalConfig({config,fallback:()=>getMirrorFixture(versionId+':'+academyId),validate:f=>{
  assertFixtureShape(f,fixtures);if(f.academyId!==academyId||!validateMirrorFixture(f))throw Error('外置資料不符');
  if(!Number.isInteger(f.rows)||!Number.isInteger(f.cols)||f.rows<1||f.rows>12||f.cols<1||f.cols>12||f.mirrors.length>18)throw Error('鏡盤尺寸超限');
 const mutable=f.mirrors.filter(m=>!m.fixed),initial=createMirrorState(f);if(traceAll(f,initial.faces).success)throw Error('初態已完成');
 if(versionId==='C27-1'&&f.sources.length!==1||versionId==='C27-2'&&f.sources.length!==2||versionId==='C27-3'&&!f.screens.some(x=>x.forbid))throw Error('鏡面版本不符');
 let ok=false;function visit(i,faces){if(i===mutable.length){if(traceAll(f,faces).success)ok=true;return;}for(const face of ['/',String.fromCharCode(92)]){if(ok)return;visit(i+1,{...faces,[mutable[i].id]:face});}}visit(0,initial.faces);if(!ok)throw Error('鏡盤不可解');
 }});
}

// Formal challenge guide uses the exact externally resolved fixture.
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+":"+academyId,f=resolveConfig({versionId,academyId,config});return f.playerGuide??(guide(f,versionId));};
