// Read-only design previews; no old calendar-based story handoff.
// Never grants formal rights, alters player resources, or writes a game save.
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,fn)=>{const b=el('button','city-btn',text);b.type='button';b.addEventListener('click',fn);return b};
const materials=[['武器','岩芯鋼','大地'],['武器','韌藤絲','植物'],['武器','隕晶砂','天文'],['防具','幻獸鱗','幻獸'],['防具','護苔絮','生態'],['防具','耐蝕鹽','海洋'],['飾品','偏光片','光影'],['飾品','定彩粉','美術'],['飾品','承紋坯','遺物'],['洗煉','定相砂','時間'],['洗煉','映靈露','靈魂']];
function table(headers,rows){const t=el('table','city-data-table'),h=el('thead'),tr=el('tr');headers.forEach(x=>tr.append(el('th','',x)));h.append(tr);t.append(h);const body=el('tbody');rows.forEach(row=>{const tr=el('tr');row.forEach(x=>tr.append(el('td','',String(x))));body.append(tr)});t.append(body);return t}
function select(label,rows,fn){const wrap=el('label','city-fixture-select'),s=el('select');s.setAttribute('aria-label',label);for(const [v,t] of rows){const o=el('option','',t);o.value=v;s.append(o)}s.addEventListener('change',()=>fn(s.value));wrap.append(el('span','',label),s);return {wrap,s}}
const note=t=>el('p','city-note',t);
function link(title,href){const a=el('a','city-btn',title);a.href=href;return a}
export async function renderCityFixture({host,kind,assetURL,contest,displayScene,isCurrent}){
 const get=async p=>{const r=await fetch(assetURL(p));if(!r.ok)throw Error('索引 '+r.status);return r.json()};
 const content=el('div','city-fixture-content');host.append(content);
 const heading=t=>content.append(el('h3','',t));
 const official=async()=>{const [a,b]=await Promise.all([get('world/academies/academy-index.json'),get('assets/backgrounds/scene-index.json')]);return {academies:a.academies,scenes:b.scenes}};
 try{
 switch(kind){
 case 'week':{

 content.append(link('學院研習','#study'),link('任務追蹤與取得','#role?scenario=progression'),link('問答、挑戰與劇情','#interaction'),link('校內競賽','#contest'),link('校外戰鬥','#off-campus'));break}
 case 'craft':{
 const result=el('div','city-fixture-block');
 const sync=type=>result.replaceChildren(table(['材料','產出學院'],materials.filter(x=>x[0]===type).map(x=>[x[1],x[2]])));
 const a=select('裝備類別',['武器','防具','飾品'].map(x=>[x,x]),sync);content.append(a.wrap,result);sync('武器');content.append(note('目前可查看材料，尚未開放製作。'),link('查看角色資源','#role'));break}
 case 'wash':
 content.append(table(['材料','產出學院'],materials.filter(x=>x[0]==='洗煉').map(x=>[x[1],x[2]])),note('目前尚未開放洗煉。'),link('查看角色資源','#role'));break;
 case 'gear':
 content.append(link('查看持有與穿戴','#role'),link('戰鬥配置試玩','#battle'));break;
 case 'materials':
 content.append(table(['用途','名稱','學院'],materials),link('查看角色資源','#role'));break;
 case 'battle':
 content.append(note('每天最多成功突破10關，失敗可免費重試。'),link('前往校外戰鬥','#off-campus'),link('戰鬥配置試玩','#battle'));break;
 case 'contest':
 content.append(note('13項競賽每天各可參加一次。'),link('前往校內競賽','#contest'),link('觀看競賽演出','#art?view=contest-visual'));break;
 case 'trophy':{
 const g=el('div','city-fixture-cards');for(const [i,n] of ['八強','四強','亞軍','冠軍'].entries()){const c=el('article','city-fixture-block'),im=el('img','city-fixture-trophy');im.alt=n;im.src=assetURL('assets/ui/icons/trophies/'+['top8','top4','runnerup','champion'][i]+'.webp');c.append(im,el('strong','',n));g.append(c)}content.append(g);break}
 case 'study':
 content.append(note('研習提高各項能力；達到任務條件後可取得技能。'),link('學院研習','#study'),link('查看角色能力','#role'));break;
 case 'abilities':{
 heading('技能與特殊道具圖鑑');const result=el('div','city-fixture-block');content.append(result);
 const data=await get('assets/ui/icons/icon-index.json');if(!isCurrent())return;
 const rows=data.items.filter(x=>x.academy&&x.abilityName);const schools=[...new Set(rows.map(x=>x.academy))].sort();
 const sync=id=>{result.replaceChildren();for(const r of rows.filter(x=>x.academy===id)){const c=el('article','city-fixture-ability'),im=el('img');im.alt='';im.loading='lazy';im.src=assetURL(r.path);c.append(im,el('div','',r.abilityName+' · '+(r.tier?'階 '+r.tier:'道具')+(r.formalEffect?'｜'+r.formalEffect:'')));result.append(c)}};
 const a=select('學院',schools.map(x=>[x,rows.find(r=>r.academy===x)?.academyName??x]),sync);content.prepend(a.wrap);sync(schools[0]);break}
 case 'academies':case 'scenes':{
 heading(kind==='scenes'?'學院場景圖鑑':'學院一覽');
 const result=el('div','city-fixture-block');content.append(result);
 const {academies,scenes}=await official();if(!isCurrent())return;
 const sync=id=>{result.replaceChildren();const a=academies.find(x=>x.number===id),rows=scenes.filter(x=>x.academyNumber===id);result.append(el('h3','',a.name),note('場景預覽'));for(const r of rows){if(kind==='scenes')result.append(button(r.name,()=>displayScene(r)));else{const card=el('article','city-fixture-ability'),im=el('img');im.alt=r.name;im.loading='lazy';im.src=assetURL(r.path);card.append(im,el('span','',r.name));result.append(card)}}if(kind==='scenes'&&rows[0])displayScene(rows[0])};
 const a=select('選擇學院',academies.map(x=>[x.number,x.name]),sync);content.prepend(a.wrap);sync(academies[0].number);break}
 case 'stories':content.append(link('查看任務與取得條件','#role?scenario=progression'));break;
 case 'replay':content.append(link('閱讀紀事錄','#chronicle'));break;
 case 'arcade':content.append(link('問答、挑戰與劇情試玩','#interaction'));break;
 }
 }catch(e){if(isCurrent())content.replaceChildren(note('目前無法載入預覽，請返回後再試。'))}
}
