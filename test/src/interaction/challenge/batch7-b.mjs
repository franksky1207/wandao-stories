import {resolveLateVersion} from './external-config-late.mjs';
/** C41: finite optical stacks, adjacent material contact, irreversible pressure imprints.
 * Game-only materials and arithmetic. No offline solver, answer list or real-world fabrication. */
const clone=x=>structuredClone(x),letter=i=>'ABCDEFGHIJK'[i],eps=1e-9;
const hole={alpha:0,value:[0,0,0]};
const cell=(alpha,v)=>({alpha,value:Array.isArray(v)?v:[v,v,v]});
const P=(name,cells)=>({name,cells});
const optical={
 'C41-1:02':{kind:'light',mode:'gray',label:'天文學院｜這是月亮，這是地瓜',max:3,base:Array.from({length:4},()=>[8,8,8]),plates:{
  X:P('X 陰影剪片',[cell(1,1),cell(.5,2),hole,hole]),Y:P('Y 描邊缺口膜',[cell(.5,6),hole,cell(1,1),hole]),Z:P('Z 柔光片',[cell(.5,4),cell(.5,4),hole,hole]),W:P('W 深影孔膜',[hole,cell(.5,2),cell(.5,1),cell(1,1)])},
  goals:['A 表面亮階3.5～4、底紋遮住','B 亮階3.9～4.5、底紋至少25%可見','C 亮階≤1、底紋遮住','D 底光全透、亮階8']},
 'C41-1:40':{kind:'light',mode:'rgb',label:'創世學院｜鼻涕燈籠的透明層',max:3,base:Array.from({length:4},()=>[8,8,8]),plates:{
  X:P('X 暖紅薄殼',[cell(.5,[8,0,0]),cell(.5,[8,0,0]),hole,hole]),Y:P('Y 冷藍透明片',[cell(.5,[0,0,8]),hole,cell(.5,[0,0,8]),hole]),Z:P('Z 深色遮片',[hole,hole,cell(1,[0,0,0]),hole]),W:P('W 綠色孔片',[hole,cell(.5,[0,8,0]),cell(.5,[0,8,0]),hole])},
  goals:['A 表面藍色占優、底紋透25%','B 表面紅色占優、底紋透50%','C 最亮色階≤4、底紋遮住','D 底光全透、表面原白']}
};
const L=(name,material,solid,alpha,frame=false)=>({name,material,solid,alpha,frame});
const laminate={
 'C41-2:21':{kind:'laminate',label:'鍊金學院｜一鍋三景的凝殼樣板',max:3,base:L('固定底材','木胎',[1,1,1],[0,0,0]),initial:['W','M','O'],window:1,windowMin:.5,
  plates:{M:L('M 相容薄膜','凝膜',[1,0,1],[.5,0,.5]),W:L('W 方孔半透窗','透明窗',[1,0,1],[.5,0,.5],true),T:L('T 平整透明窗','透明窗',[1,1,1],[.25,.25,.25],true),O:L('O 遮實剪片','遮實',[1,1,1],[1,1,1])},
  requirements:[{lower:'base',upper:'M',zones:[0,2]}],goal:'底材A、C與M相鄰成殼，頂面為窗片，B原紋至少50%可見。'},
 'C41-2:27':{kind:'laminate',label:'工藝學院｜祖母碗的剖面樣片',max:3,base:L('固定瓷片','瓷胎',[1,1,1,1],[0,0,0,0]),initial:['N','P','M'],window:3,windowMin:.5,
  plates:{M:L('M 暖釉薄膜','底釉',[1,1,0,0],[.5,.5,0,0]),N:L('N 護層瓷紋','瓷紋',[0,1,1,0],[0,.5,.5,0]),P:L('P 不相容反光背片','隔離片',[1,1,1,1],[.5,.5,.5,1]),W:L('W 方孔窗片','透明窗',[1,1,1,0],[.25,.25,.25,0],true),T:L('T 半透留窗片','透明窗',[1,1,1,1],[.25,.25,.25,.5],true)},
  requirements:[{lower:'base',upper:'M',zones:[0,1]},{lower:'M',upper:'N',zones:[1]}],goal:'底瓷A、B與M成殼，M、N在B相鄰成第二護層；頂面為窗片，D原紋至少50%可見。'}
};
const stamp={
 'C41-3:05':{kind:'stamp',label:'大地學院｜虎背砂盤・凹紋覆寫',size:[1,4],depths:[1,2],initial:[['',0],['',0],['',0],['原',1]],target:[['X',1],['Y',2],['Y',2],['原',1]],protected:[3],
  tools:{X:{name:'X 寬扁石',pattern:'X',shape:[[0,0],[0,1],[0,2]],uses:1},Y:{name:'Y 雙條木耙',pattern:'Y',shape:[[0,0],[0,1]],uses:1},Z:{name:'Z 窄扁石・同X紋',pattern:'X',shape:[[0,0]],uses:1},R:{name:'R 刮平板',pattern:'',shape:[[0,0],[0,1]],uses:1,scrape:true}}},
 'C41-3:39':{kind:'stamp',label:'遺物學院｜替換握片的磨痕',size:[2,3],depths:[1,2,3],initial:[['',0],['',0],['原',2],['',0],['',0],['原',1]],target:[['X',2],['X',2],['原',2],['Y',3],['Y',3],['原',1]],protected:[2,5],
  tools:{X:{name:'X 方寬壓頭',pattern:'X',shape:[[0,0],[0,1],[1,0],[1,1]],uses:1},Y:{name:'Y 雙紋細頭',pattern:'Y',shape:[[0,0],[0,1]],uses:1},Z:{name:'Z 窄壓頭・同X紋',pattern:'X',shape:[[0,0],[0,1]],uses:1},R:{name:'R 刮平板',pattern:'',shape:[[0,0],[0,1]],uses:1,scrape:true}}}
};
export const fixtureKeys=Object.freeze([...Object.keys(optical),...Object.keys(laminate),...Object.keys(stamp)]);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:{...optical,...laminate,...stamp}});}
export function fixture(k,config){if(config!==undefined){const data=resolveConfig({versionId:k.split(':')[0],academyId:k.split(':')[1],config});return {...data,key:k};}const f=optical[k]??laminate[k]??stamp[k];if(!f)throw Error('未知題材 '+k);return clone({...f,key:k});}
const msg=(s,feedback,type='info')=>({...s,feedback,type});
const finish=(s,success,feedback)=>({...s,status:'complete',result:{success},feedback,type:success?'ok':'error'});
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const within=(x,a,b)=>x>=a-eps&&x<=b+eps;
export function initialLight(f){return {stack:[],flipped:Object.fromEntries(Object.keys(f.plates).map(k=>[k,false])),selected:Object.keys(f.plates)[0],status:'active',moves:0,feedback:'先選透片，加到最上層；看各區的亮紋、表面色與底光透過率。'};}
export const plateCells=(f,s,k)=>s.flipped[k]?[...f.plates[k].cells].reverse():f.plates[k].cells;
export function evaluateLight(f,s){
 const rgb=f.base.map(v=>[...v]),trans=f.base.map(()=>1);
 for(const k of s.stack)plateCells(f,s,k).forEach((c,i)=>{rgb[i]=rgb[i].map((v,j)=>v*(1-c.alpha)+c.value[j]*c.alpha);trans[i]*=1-c.alpha;});
 const isGray=f.mode==='gray';let checks;
 if(isGray)checks=[within(rgb[0][0],3.5,4)&&trans[0]===0,within(rgb[1][0],3.9,4.5)&&trans[1]>=.25-eps,rgb[2][0]<=1+eps&&trans[2]===0,trans[3]===1&&eq(rgb[3],[8,8,8])];
 else checks=[rgb[0][2]>rgb[0][0]&&rgb[0][2]>rgb[0][1]&&Math.abs(trans[0]-.25)<=eps,rgb[1][0]>rgb[1][1]&&rgb[1][0]>rgb[1][2]&&Math.abs(trans[1]-.5)<=eps,Math.max(...rgb[2])<=4+eps&&trans[2]===0,trans[3]===1&&eq(rgb[3],[8,8,8])];
 return {rgb,trans,checks,success:checks.every(Boolean)};
}
export function reduceLight(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='select'&&a.id in f.plates)return msg({...s,selected:a.id},'選取 '+f.plates[a.id].name+'。');
 const k=s.selected,index=s.stack.indexOf(k);
 if(a.type==='add'){if(index!==-1)return msg(s,'這片已在層架上，不能複製。','error');if(s.stack.length>=f.max)return msg(s,'層槽已滿，先取下一片。','error');return msg({...s,stack:[...s.stack,k],moves:s.moves+1},k+' 已放在最上層，重新計算四區的疊光。');}
 if(a.type==='remove'){if(index<0)return msg(s,'這片還在手上，不能從層架取下。','error');return msg({...s,stack:s.stack.filter(v=>v!==k),moves:s.moves+1},k+' 取下，原下層重新露出。');}
 if(a.type==='flip')return msg({...s,flipped:{...s.flipped,[k]:!s.flipped[k]},moves:s.moves+1},k+' 左右翻面，孔與實面移至對側。');
 if(a.type==='up'||a.type==='down'){const to=index+(a.type==='up'?1:-1);if(index<0||to<0||to>=s.stack.length)return msg(s,'這片不在層架或已到該方向邊緣。','error');const stack=[...s.stack];[stack[index],stack[to]]=[stack[to],stack[index]];return msg({...s,stack,moves:s.moves+1},'已改變實際前後層序。');}
 if(a.type==='check'){const e=evaluateLight(f,s);return e.success?finish(s,true,'成功！四區透光、遮光及表面紋色都達成。'):msg(s,'尚未達成：'+e.checks.map((x,i)=>x?null:letter(i)).filter(Boolean).join('、')+' 區。可調整透片、順序或翻面，再檢查。','error');}
 return s;
}
export function initialLaminate(f){return {stack:[...f.initial],selected:Object.keys(f.plates)[0],status:'active',moves:0,feedback:'原層架堆疊未合格。頂片可逐片剝離，重新疊至正確相鄰接觸。'};}
export function evaluateLaminate(f,s){
 const all=['base',...s.stack],get=k=>k==='base'?f.base:f.plates[k],pairs=[],trans=f.base.alpha.map(()=>1);
 for(let i=0;i<all.length-1;i++){const a=get(all[i]),b=get(all[i+1]),zones=a.solid.map((v,j)=>v&&b.solid[j]?j:null).filter(x=>x!==null);pairs.push({lower:all[i],upper:all[i+1],zones});}
 for(const k of s.stack)get(k).alpha.forEach((a,i)=>trans[i]*=1-a);
 const contacts=f.requirements.map(r=>{const p=pairs.find(p=>p.lower===r.lower&&p.upper===r.upper);return {lower:r.lower,upper:r.upper,actual:p?.zones??[],need:r.zones,success:r.zones.every(i=>p?.zones.includes(i))};});
 const frame=!!f.plates[s.stack.at(-1)]?.frame,window=trans[f.window]>=f.windowMin-eps;
 return {pairs,trans,contacts,frame,window,success:contacts.every(c=>c.success)&&frame&&window};
}
export function reduceLaminate(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='select'&&a.id in f.plates)return msg({...s,selected:a.id},'選取 '+f.plates[a.id].name+'。');
 if(a.type==='add'){if(s.stack.includes(s.selected))return msg(s,'這片已在堆疊，不能另造一片。','error');if(s.stack.length===f.max)return msg(s,'層架已滿，先剝離頂片。','error');return msg({...s,stack:[...s.stack,s.selected],moves:s.moves+1},'上方加入 '+s.selected+'，相鄰實材接觸及保護功能即時重算。');}
 if(a.type==='peel'){if(!s.stack.length)return msg(s,'固定底材不能剝離。','error');const top=s.stack.at(-1);if(a.id&&a.id!==top)return msg(s,'只能剝離目前最上層；下層被蓋住，不能隔片抽走。','error');return msg({...s,stack:s.stack.slice(0,-1),selected:top,moves:s.moves+1},'已剝離 '+top+' 回到手上，下層原本存在的材料與紋樣露出，相關保護接觸亦重新計算。');}
 if(a.type==='check'){const e=evaluateLaminate(f,s);if(e.success)return finish(s,true,'成功！必要相鄰接觸形成保護層，頂窗與原紋可見條件皆符合。');const why=e.contacts.filter(c=>!c.success).map(c=>c.lower+'→'+c.upper+' 缺少 '+c.need.filter(i=>!c.actual.includes(i)).map(letter).join('、')+' 接觸');if(!e.frame)why.push('頂面尚未放窗片');if(!e.window)why.push(letter(f.window)+' 原紋透過率不足');return msg(s,'未達成：'+why.join('；')+'。可以重新剝離及成層。','error');}
 return s;
}
export function initialStamp(f){return {marks:clone(f.initial),remaining:Object.fromEntries(Object.entries(f.tools).map(([k,v])=>[k,v.uses])),selected:Object.keys(f.tools)[0],depth:f.depths[0],rotated:false,anchor:null,status:'active',moves:0,history:[],feedback:'選有限壓頭、深度與落點，先檢查真接觸足跡，再壓印。'};}
export function footprint(f,s){if(s.anchor===null||!Number.isInteger(s.anchor)||s.anchor<0||s.anchor>=s.marks.length)return [];
 const [nr,nc]=f.size,r=Math.floor(s.anchor/nc),c=s.anchor%nc,shape=f.tools[s.selected].shape;
 const pts=shape.map(([dr,dc])=>s.rotated&&nr>1?[r+dc,c+dr]:[r+dr,c+dc]);if(pts.some(([y,x])=>y>=nr||x>=nc||y<0||x<0))return [];
 return pts.map(([y,x])=>y*nc+x);
}
export function reduceStamp(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='select'&&a.id in f.tools)return msg({...s,selected:a.id,anchor:null,rotated:false},'已選 '+f.tools[a.id].name+'，需再選落點。');
 if(a.type==='depth'&&f.depths.includes(Number(a.id)))return msg({...s,depth:Number(a.id)},'壓深 '+a.id+' 檔；覆印時會按所選深度改寫舊紋。');
 if(a.type==='rotate'&&f.size[0]>1){const n={...s,rotated:!s.rotated};if(n.anchor!==null&&!footprint(f,n).length)n.anchor=null;return msg(n,'壓頭已轉向；若原落點放不下，須重新放置。');}
 if(a.type==='anchor'){const n={...s,anchor:Number(a.i)};if(!footprint(f,n).length)return msg(s,'壓頭在此位置會超出板面，沒有合法接觸。','error');return msg(n,'實際足跡：'+footprint(f,n).map(letter).join('、')+'。尚未施壓。');}
 if(a.type==='apply'){
  if(!s.remaining[s.selected])return msg(s,'這支壓頭／刮平板已用完。','error');const hit=footprint(f,s);if(!hit.length)return msg(s,'請先放好合法落點。','error');
  const tool=f.tools[s.selected],marks=clone(s.marks),old=hit.map(i=>[i,...marks[i]]);for(const i of hit)marks[i]=[tool.pattern,tool.scrape?0:s.depth];
  const n={...s,marks,remaining:{...s.remaining,[s.selected]:s.remaining[s.selected]-1},moves:s.moves+1,history:[...s.history,{tool:s.selected,depth:tool.scrape?0:s.depth,hit,old,marks:clone(marks)}]};
  const protectedHit=hit.filter(i=>f.protected.includes(i));if(protectedHit.length)return finish(n,false,'失敗：'+protectedHit.map(letter).join('、')+' 保護原紋被壓頭實際覆寫／刮除，免費重試。');
  const text=tool.name+' 作用於 '+hit.map(letter).join('、')+'，'+(tool.scrape?'實際清成平面。':'改寫為深度 '+s.depth+' 的 '+tool.pattern+' 紋。');
  return msg(n,text);
 }
 if(a.type==='check'){if(eq(s.marks,f.target))return finish(s,true,'成功！全部位置紋樣及實際深度符合目標，保護原紋未受損。');const wrong=s.marks.map((v,i)=>eq(v,f.target[i])?null:letter(i)).filter(Boolean);if(Object.entries(s.remaining).every(([k,n])=>f.tools[k].scrape||n===0))return finish(s,false,'失敗：壓頭已用盡，'+wrong.join('、')+' 紋樣或深度不合；免費重試。');return msg(s,'未達成：'+wrong.join('、')+' 紋樣或深度不合，可利用剩餘有限工具調整。','error');}
 return s;
}
const guide=f=>{
 if(f.kind==='light')return {goal:'讓 A～D 四區形成不同的透光、遮光與表面紋色，讀下方各區的公開條件。',controls:'先選透片，加到最上層；可取下、上下換層或左右翻面。孔全透不改色；半透片把自己的表面色與下方表面色各占一半，底光透過率再減半；遮實片直接顯示自身色，底光為0。最多3片，不可複製。',success:'四區各自表面亮階／顏色及底光透過率達成，按檢查光紋通過。',failure:'層槽滿、重複上片等會拒絕；未達條件可繼續換片，不限制試驗次數，免費重試。',rules:f.mode==='gray'?'亮階0最暗、8最亮；半透各半混合，如下層亮階6、上層2，結果4。每加半透片底光再減半，亮階與底光分開看。':'表面紅綠藍色階0～8，各色通道分別平均；偏紅/藍代表該色比另兩色強。每加半透片底光再減半；透率與表面色分開。',demo:'例如同位置兩張半透片，一張在上、一張在下，最上層的表面顏色會更明顯；交換順序可能改色，但底光透過率不一定變化。',hint:'先找確實要透光或遮光的區域，再比較各片孔/實面位置與表面色。換層後檢查不合格的是透光還是顏色。'};
 if(f.kind==='laminate')return {goal:'讓疊層形成真實相鄰保護接觸，並保留指定窗的原紋可見。',controls:'只能點最上層剝離，已剝片仍存在手上。選手上材料再放到最上層。兩種材料須實際相鄰且該格都為實面才接觸，孔或隔片會打斷接觸。',success:f.goal+' 按檢查成層通過。',failure:'固定底材不能剝、不能隔著上層抽下層，也不能複製或放超過3片；未成層可調整，免費重試。',demo:'例如底材與膜中間隔一片，即使三件同時存在，底材與膜仍沒有相鄰接觸。先剝除頂片後，才能改變真正層序。',hint:'先看必須直接碰在一起的材料，再留出最上面窗片位置；同時檢查原紋所在格是否被遮實。'};
 return {goal:'用有限壓頭刻出指定紋樣與深度，同時原紋保護格不能被壓或刮。',controls:'選壓頭、壓深檔及落點'+(f.size[0]>1?'，可轉向':'')+'；格子先顯示實際足跡，按施壓才留下痕。新壓痕會覆寫足跡內舊紋及深度；刮板真清平。',success:'各格實際紋樣與深度完全符合公開目標且保護區不受損，按檢查印紋通過。',failure:'壓頭超出板面會拒絕且不耗次；每支工具一次，真壓到保護格立即失敗。工具不足且未成可免費重試。',demo:'例如先在同一格壓X淺紋，再以Y深紋覆印，該格實際成Y深紋，而不是保留兩張圖。',hint:'先比較較寬工具與較窄工具的實足跡，留意覆印會蓋掉先前紋樣。選深度時看每格的目標數字。'};
};
const el=(t,c='',v='')=>{const e=document.createElement(t);e.className=c;e.textContent=v;return e;};
const btn=(t,a,v)=>{const e=el('button','',t);e.type='button';e.dataset.action=a;if(v!==undefined)e.dataset.value=v;return e;};
const fmt=n=>Number(n.toFixed(3)).toString();
const color=rgb=>'rgb('+rgb.map(x=>Math.round(x/8*255)).join(',')+')';
const tintText=(c,f)=>c.alpha===0?'孔・全透':(c.alpha===1?'遮實':'半透')+' '+(f.mode==='gray'?c.value[0]:c.value.join('/'));
const css=`.b7b{display:grid;gap:8px;background:linear-gradient(140deg,#294351,#192832);border:1px solid #c2a36c;border-radius:13px;padding:10px;color:#f4ecd9}.b7b[data-kind=stamp]{background:linear-gradient(140deg,#564332,#252c2e)}.b7b[data-kind=laminate]{background:linear-gradient(140deg,#4e4a5b,#243740)}.b7b h3,.b7b p{margin:0}.b7b h3{font-size:1.1rem;color:#ffe0a3}.b7b .status{font-size:.92rem;font-weight:bold}.b7b .board{border:1px solid #b29b70;border-radius:10px;padding:8px;background:#172e39;display:grid;gap:7px}.b7b .row{display:flex;gap:5px;flex-wrap:wrap}.b7b button{background:#385363;color:#faecd1;border:1px solid #b09b73;border-radius:7px;font:inherit;min-height:40px;padding:5px;cursor:pointer;flex:1;touch-action:manipulation}.b7b button:disabled{opacity:.55;cursor:default}.b7b .board .stamp-cell:disabled{opacity:1}.b7b button.chosen{background:#dec690;color:#262d2f;font-weight:bold}.b7b .tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.b7b .tool{display:grid;gap:3px;text-align:left;min-width:0;padding:5px;font-size:.82rem}.b7b .mini{display:grid;gap:2px}.b7b .tile{min-height:27px;border:1px solid #9b927a;border-radius:3px;display:grid;place-items:center;font-size:.72rem;text-align:center;line-height:1.1;color:#fff9df;text-shadow:0 1px 3px #000}.b7b .hole{background:repeating-conic-gradient(#253c48 0 25%,#5a6870 0 50%) 50%/9px 9px;border-style:dashed}.b7b .stack{display:grid;gap:4px}.b7b .layer{display:flex;align-items:center;gap:7px;border:1px solid #b3a278;border-radius:6px;padding:4px;background:linear-gradient(90deg,#555147,#2a4851);font-size:.85rem}.b7b .layer.selected{outline:2px solid #ffe2a0}.b7b .layer .mini{flex:1}.b7b .layer button{flex:0 0 auto;font-size:.8rem;min-height:29px}.b7b .strip{display:grid;gap:4px}.b7b .output{display:grid;gap:3px;text-align:center;border:1px solid #ad9b76;border-radius:7px;padding:4px;background:#293c44;min-width:0}.b7b .output.good{border:2px solid #a1efd1}.b7b .output .swatch{min-height:36px;border-radius:4px;box-shadow:inset 0 0 0 1px #fff6c288;position:relative}.b7b .output .swatch:after{content:'✧';position:absolute;inset:0;display:grid;place-items:center;color:#fff;opacity:var(--motif);text-shadow:0 1px 3px #242b2a;font-size:20px}.b7b .output small{font-size:.72rem;line-height:1.2}.b7b .target{font-size:.8rem;color:#d6e2d9}.b7b .controls{display:grid;gap:5px}.b7b .feedback{font-size:.94rem;line-height:1.4;min-height:2.3em}.b7b .feedback[data-type=error]{color:#ffd0bd}.b7b .feedback[data-type=ok]{color:#aff0ce}.b7b .nav{display:flex;gap:6px}.b7b .sub{font-size:.8rem;color:#e2d2b1}.b7b .contact-status{border-left:3px solid #d6ae68;padding-left:6px;font-size:.84rem}.b7b .imprint{display:grid;gap:4px}.b7b .stamp-cell{display:grid;place-items:center;gap:2px;min-height:78px;position:relative;background:linear-gradient(145deg,#c6ab81,#8f7051);color:#2d211a;border:2px solid #edcf9c;font-weight:bold;min-width:0;padding:4px;text-align:center;font-size:.85rem}.b7b .stamp-cell.depth1{box-shadow:inset 0 2px 5px #32291e90}.b7b .stamp-cell.depth2{box-shadow:inset 0 4px 9px #241c15bd}.b7b .stamp-cell.depth3{box-shadow:inset 0 7px 14px #211b18f0}.b7b .stamp-cell.markX{background:repeating-linear-gradient(45deg,#c7a87e 0 8px,#997455 8px 11px)}.b7b .stamp-cell.markY{background:repeating-linear-gradient(0deg,#b09a77 0 4px,#856849 4px 8px)}.b7b .stamp-cell.mark原{background:linear-gradient(115deg,#71888b,#c1c39e);color:#263134}.b7b .stamp-cell.protected{border:3px double #e8f9e4}.b7b .stamp-cell.foot{outline:3px dashed #ffeca7;outline-offset:-5px}.b7b .stamp-cell.good .tag{color:#214e37;background:#d9ebc9;border-radius:3px;padding:1px}.b7b .tag{font-size:.72rem;display:block}.b7b .glyph{font-size:21px;line-height:1;filter:drop-shadow(0 1px 0 #fff4cd)}@media(orientation:landscape) and (max-height:550px){.b7b{grid-template-columns:1fr minmax(236px,.9fr);align-items:start}.b7b h3,.b7b .status{grid-column:1/-1}.b7b .board{grid-column:1;grid-row:3/7;padding:5px}.b7b .controls,.b7b .nav,.b7b .feedback{grid-column:2}.b7b .stamp-cell{min-height:56px}.b7b .tile{min-height:24px}.b7b .output .swatch{min-height:26px}}@media(max-width:500px){.b7b .tool.in-stack .mini{display:none}.b7b .tool.in-stack{min-height:38px}} .b7b .laminate-observation{display:grid;gap:6px} @media (max-width:640px) and (orientation:portrait){.b7b[data-version="C41-2"] .board{display:contents}.b7b[data-version="C41-2"] .laminate-observation{position:sticky;top:0;z-index:2;align-self:start;background:#203746;border:1px solid #829497;border-radius:8px;padding:6px;box-shadow:0 4px 10px #13232a88}} @media (orientation:landscape) and (max-height:550px){.b7b[data-version="C41-2"] .board{position:sticky;top:0;align-self:start;background:#203746}}`;
function mount(key,{container,config,onResult=()=>{},onReset=()=>{},playSound=()=>{}}){
 const f=fixture(key,config),initial=()=>f.kind==='light'?initialLight(f):f.kind==='laminate'?initialLaminate(f):initialStamp(f),reduce=(s,a)=>f.kind==='light'?reduceLight(f,s,a):f.kind==='laminate'?reduceLaminate(f,s,a):reduceStamp(f,s,a);
 let s=initial(),disposed=false,reported=false;
 const root=el('section','b7b'),style=el('style','',css),status=el('p','status'),board=el('div','board'),controls=el('div','controls'),nav=el('div','nav'),feedback=el('p','feedback'),reset=btn('重試','reset');
 root.dataset.version=key.split(':')[0];root.dataset.academy=key.split(':')[1];root.dataset.kind=f.kind;feedback.setAttribute('aria-live','polite');nav.append(reset);root.append(style,el('h3','',f.label),status,board,controls,nav,feedback);container.append(root);
 function mini(k,map){let arr=f.kind==='light'?plateCells(f,s,k):k==='base'?f.base.alpha:f.plates[k].alpha;const grid=el('div','mini');grid.style.gridTemplateColumns='repeat('+arr.length+',minmax(0,1fr))';
  arr.forEach((c,i)=>{let a=f.kind==='light'?c.alpha:c,solid=f.kind==='light'?a>0:(k==='base'?f.base:f.plates[k]).solid[i];const e=el('div','tile '+(!solid?'hole':''),f.kind==='light'?letter(i)+' '+tintText(c,f):letter(i)+' '+(k==='base'?'固定原紋':!solid?'孔':a===1?'實／遮':a===0?'實／透':'實／半透'));
   if(solid)e.style.background=f.kind==='light'?color(c.value):a===1?'#51464a':'#507a83';grid.append(e);});return grid;}
 function stackLayer(k,i,base=false){const d=el('div','layer'+(k===s.selected?' selected':''));d.append(el('strong','',base?'固定底材':(i+1)+' '+k+' '+(i===s.stack.length-1?'頂':'層')),mini(k));
  if(!base){const covered=f.kind==='laminate'&&i!==s.stack.length-1;const b=btn(f.kind==='light'?'選片':covered?'被覆蓋':'剝離',f.kind==='light'?'select':'peel',k);b.disabled=covered;d.append(b);}return d;}
 function toolCards(){const cards=el('div','tools');for(const [k,p] of Object.entries(f.plates)){const b=btn('','select',k);b.classList.add('tool');b.classList.toggle('chosen',k===s.selected);b.classList.toggle('in-stack',s.stack.includes(k));b.append(el('strong','',p.name+' '+(s.stack.includes(k)?'・架上':'・手上')),mini(k));cards.append(b);}controls.append(cards);}
 function outputRows(e,host=board){const strip=el('div','strip');strip.style.gridTemplateColumns='repeat('+e.trans.length+',minmax(0,1fr))';
  for(let i=0;i<e.trans.length;i++){const d=el('div','output'+(e.checks?.[i]?' good':''));const sw=el('div','swatch');sw.style.background=f.kind==='light'?color(e.rgb[i]):'linear-gradient(135deg,#b8aa8c,#5b7780)';sw.style.setProperty('--motif',String(e.trans[i]));d.append(el('strong','',letter(i)),sw,el('small','',f.kind==='light'?(f.mode==='gray'?'亮階 '+fmt(e.rgb[i][0]):'紅/綠/藍 '+e.rgb[i].map(fmt).join('/')):'原紋'),el('small','','底光 '+fmt(e.trans[i]*100)+'%'));
  const meter=el('div');meter.style.cssText='height:7px;background:#192f39;border:1px solid #99b6b1;border-radius:3px;overflow:hidden';const fill=el('div');fill.style.cssText='height:100%;background:#9edfc6;width:'+e.trans[i]*100+'%';meter.append(fill);d.append(meter);if(e.checks)d.append(el('small','',f.goals[i]),el('small','',e.checks[i]?'✓ 已符合':'尚未符合'));strip.append(d);}host.append(strip);}
 function renderLight(){const e=evaluateLight(f,s);status.textContent='層架 '+s.stack.length+'/'+f.max+'｜四區 '+e.checks.filter(Boolean).length+'/4 符合';
  board.append(el('p','sub','正面看到的表面紋色／底紋實際透過（✧）'));board.append(el('p','sub','孔＝原樣全透；半透＝上下兩色各一半、底光再減半；遮實＝上片自身色、底光0%。'));outputRows(e);const stages=el('div','stack');stages.dataset.lightStages='true';for(let i=0;i<s.stack.length;i++){const v=evaluateLight(f,{...s,stack:s.stack.slice(0,i+1)}),row=el('div','layer');row.append(el('strong','',s.stack[i]+' 疊入後'));for(let j=0;j<v.trans.length;j++){const cell=el('span','');cell.style.cssText='display:inline-flex;align-items:center;gap:3px';const c=el('i');c.style.cssText='display:inline-block;width:14px;height:14px;border:1px solid #efe3bc;background:'+color(v.rgb[j]);cell.append(c,el('small','',letter(j)+' '+fmt(v.trans[j]*100)+'%'));row.append(cell);}stages.append(row);}board.append(stages,el('p','sub','層序：由上到下（最上方是正面）'));const st=el('div','stack');[...s.stack].reverse().forEach(k=>st.append(stackLayer(k,s.stack.indexOf(k))));if(!s.stack.length)st.append(el('p','sub','目前沒有透片；底紋全露。'));board.append(st);
  toolCards();const row=el('div','row');row.append(btn('加到頂層','add'),btn('取下選片','remove'),btn('左右翻片','flip'));controls.append(row);const rr=el('div','row');rr.append(btn('向頂層移一格','up'),btn('向底層移一格','down'),btn('檢查光紋','check'));controls.append(rr);
 }
 function renderLaminate(){const e=evaluateLaminate(f,s);status.textContent='疊層 '+s.stack.length+'/'+f.max+'｜保護接觸 '+e.contacts.filter(c=>c.success).length+'/'+e.contacts.length+'｜頂窗 '+(e.frame?'合格':'未放窗片')+'｜'+letter(f.window)+' 透過 '+fmt(e.trans[f.window]*100)+'%';
  const liveBoard=el('div','laminate-observation');board.append(liveBoard);liveBoard.append(el('p','sub','正面剖面／原紋可見程度'));outputRows(e,liveBoard);const contact=el('div','stack');contact.dataset.contactPairs='true';for(const c of e.contacts){const row=el('div','layer'),pair=e.pairs.find(p=>p.lower===c.lower&&p.upper===c.upper);row.append(el('strong','',(c.lower==='base'?'底材':c.lower)+' → '+c.upper+' ・ '+(pair?'相鄰':'未相鄰')));for(let j=0;j<e.trans.length;j++){const cell=el('span','',letter(j)+(c.actual.includes(j)?' ●':' ○')+(c.need.includes(j)?' ★':''));cell.style.cssText='padding:4px;border:1px solid '+(c.need.includes(j)?(c.actual.includes(j)?'#8fdfba':'#f3ad88'):'#819c9d')+';border-radius:4px';row.append(cell);}contact.append(row);}liveBoard.append(contact,el('small','', '●實接觸／★需要接觸・'+letter(f.window)+' 底紋需 ≥'+fmt(f.windowMin*100)+'%'));
  board.append(el('p','sub','實體層序：只能先剝離最上方，固定底材永遠留在下方。'));const st=el('div','stack');[...s.stack].reverse().forEach(k=>st.append(stackLayer(k,s.stack.indexOf(k))));st.append(stackLayer('base',-1,true));board.append(st);toolCards();const row=el('div','row');row.append(btn('放選片到頂','add'),btn('剝離最上層','peel'),btn('檢查成層','check'));controls.append(row);
 }
 const markText=m=>m[0]?m[0]+' 深'+m[1]:'原平面';
 function renderStamp(){const hit=footprint(f,s),correct=s.marks.filter((v,i)=>eq(v,f.target[i])).length;status.textContent='目標 '+correct+'/'+s.marks.length+' 格符合｜壓深 '+s.depth+'｜'+Object.entries(s.remaining).map(([k,n])=>k+'剩'+n).join('　');
  board.append(el('p','sub','虛線＝實際壓頭足跡；雙線框＝保護原紋（不可施壓）'));const grid=el('div','imprint');grid.style.gridTemplateColumns='repeat('+f.size[1]+',minmax(0,1fr))';s.marks.forEach((m,i)=>{const b=btn('','anchor',i);b.classList.add('stamp-cell','depth'+m[1]);if(m[0])b.classList.add('mark'+m[0]);if(hit.includes(i))b.classList.add('foot');if(f.protected.includes(i))b.classList.add('protected');if(eq(m,f.target[i]))b.classList.add('good');b.append(el('strong','',letter(i)+' '+markText(m)),el('span','glyph',m[0]==='X'?'≋':m[0]==='Y'?'▤':m[0]==='原'?'◇':'·'),el('span','tag','目標：'+markText(f.target[i])),el('span','tag',f.protected.includes(i)?'保護原紋':hit.includes(i)?'足跡內':''));grid.append(b);});board.append(grid);
  const r=el('div','tools');for(const [k,t] of Object.entries(f.tools)){const b=btn(t.name+'・剩'+s.remaining[k],'select',k);b.classList.toggle('chosen',s.selected===k);b.classList.add('tool');r.append(b);}controls.append(r,el('p','sub','選深度（刮板只會清平）'));const depths=el('div','row');for(const d of f.depths){const b=btn('深 '+d,'depth',d);b.classList.toggle('chosen',s.depth===d);depths.append(b);}controls.append(depths);
  const rr=el('div','row');if(f.size[0]>1)rr.append(btn(s.rotated?'轉回橫向':'旋轉壓頭','rotate'));rr.append(btn('施壓／刮平','apply'),btn('檢查印紋','check'));controls.append(el('p','sub','現有足跡：'+(hit.length?hit.map(letter).join('、'):'尚未放置')),rr);
 }
 function render(){if(disposed)return;board.replaceChildren();controls.replaceChildren();if(f.kind==='light')renderLight();else if(f.kind==='laminate')renderLaminate();else renderStamp();feedback.textContent=s.feedback;feedback.dataset.type=s.type??'info';if(s.status==='complete')for(const b of [...board.querySelectorAll('button'),...controls.querySelectorAll('button')])b.disabled=true;}
 function restart(){s=initial();reported=false;onReset();render();}
 const ac=new AbortController();root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset'){restart();return;}const prev=s;s=reduce(s,{type,id:b.dataset.value,i:Number(b.dataset.value)});if(s!==prev){if(s.status==='complete'&&!reported){reported=true;playSound(s.result.success?'success':'failure');onResult({...s.result,reason:s.feedback});}else playSound(s.type==='error'?'error':'interaction');render();}},{signal:ac.signal});render();
 return {reset:restart,dispose(){if(disposed)return;disposed=true;ac.abort();root.remove();},getState(){return clone(s);}};
}
export const games=[{id:'C41',name:'疊印工藝',versions:[['C41-1','透片疊光',['02','40']],['C41-2','接觸成層',['21','27']],['C41-3','壓印覆紋',['05','39']]].map(([id,name,acs])=>({id,name,themes:acs.map(academyId=>{const f=fixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:opts=>mount(opts.versionId+':'+opts.academyId,opts)}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=fixture(key,config);return guide(f);};}
