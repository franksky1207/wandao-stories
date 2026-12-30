// Read-only design previews, plus the isolated in-memory Batch 10 story handoff.
// Never grants formal rights, alters player resources, or writes a game save.
import {cityStoryStatus,queueStoryLaunch} from '../story/city-bridge.mjs';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,fn)=>{const b=el('button','city-btn',text);b.type='button';b.addEventListener('click',fn);return b};
const axes=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
const values=[42,84,12,30,16,55,22,19,66,4];
const materials=[['武器','岩芯鋼','大地'],['武器','韌藤絲','植物'],['武器','隕晶砂','天文'],['防具','幻獸鱗','幻獸'],['防具','護苔絮','生態'],['防具','耐蝕鹽','海洋'],['飾品','偏光片','光影'],['飾品','定彩粉','美術'],['飾品','承紋坯','遺物'],['洗煉','定相砂','時間'],['洗煉','映靈露','靈魂']];
function table(headers,rows){const t=el('table','city-data-table'),h=el('thead'),tr=el('tr');headers.forEach(x=>tr.append(el('th','',x)));h.append(tr);t.append(h);const body=el('tbody');rows.forEach(row=>{const tr=el('tr');row.forEach(x=>tr.append(el('td','',String(x))));body.append(tr)});t.append(body);return t}
function select(label,rows,fn){const wrap=el('label','city-fixture-select'),s=el('select');s.setAttribute('aria-label',label);for(const [v,t] of rows){const o=el('option','',t);o.value=v;s.append(o)}s.addEventListener('change',()=>fn(s.value));wrap.append(el('span','',label),s);return {wrap,s}}
const disabled=t=>{const b=button(t,()=>{});b.disabled=true;return b};
const note=t=>el('p','city-note',t);
function link(title,href){const a=el('a','city-btn',title);a.href=href;return a}
const archiveSamples=[['數學學院','數學故事（介面測試）','已完成40關'],['天文學院','天文故事（介面測試）','進行中 12／40'],['時間學院','時間故事（介面測試）','未開始']];
export async function renderCityFixture({host,kind,phase,assetURL,contest,displayScene,isCurrent}){
 host.append(el('p','city-fixture-label','隔離測試資料｜不讀寫正式存檔'));
 const get=async p=>{const r=await fetch(assetURL(p));if(!r.ok)throw Error('索引 '+r.status);return r.json()};
 const content=el('div','city-fixture-content');host.append(content);
 const heading=t=>content.append(el('h3','',t));
 const official=async()=>{const [a,b]=await Promise.all([get('world/academies/academy-index.json'),get('assets/backgrounds/scene-index.json')]);return {academies:a.academies,scenes:b.scenes}};
 try{
 switch(kind){
 case 'week':{
 const bridge=cityStoryStatus(),ss=bridge.snapshot;
 const launch=mode=>{if(queueStoryLaunch(mode))location.hash='#story'};
 heading(phase==='paused'?`繼續故事｜第${ss?.week??1}週・週${'一二三四五六'[(ss?.day??3)-1]??'三'}`:'開始下一週｜週日自由活動');
 if(phase==='paused'){
  if(bridge.active){
   content.append(table(['狀態','本日成功','本週剩餘'],[['故事週暫停',`${ss.daySuccesses}／5`,`${30-ss.weekSuccesses}／30`]]),note('承接目前故事週，不開啟新週，不變更故事進度。'),button('繼續原故事（隔離試玩）',()=>launch('story')));
  }else content.append(table(['當前故事','本日額度','本週剩餘'],[['數學故事（示意）','3／5','18／30']]),disabled('繼續原故事（僅狀態示意，尚未建立第10批試玩進度）'));
  break;
 }
 const result=el('div','city-fixture-block'),choices=el('div','city-fixture-actions');
 const available=!bridge.active||ss.remainingTotal>0;
 for(const t of [...(available?['故事週']:[]),'研習週'])choices.append(button(t,()=>{
  if(t==='故事週')result.replaceChildren(el('h3','',t),note('繼續既有／開啟新故事，週一至週六每天5關。只計正式成功，失敗及放棄不消耗額度。'),button('確認開始故事週（隔離試玩）',()=>launch('story')));
  else result.replaceChildren(el('h3','',t),note('選擇學院及研習方案，六日批次結算。'),disabled('確認開始研習週（待正式接線）'));
 }));
 if(!available)content.append(note('隔離測試的所有故事關卡已完成，故事週不再提供。'));
 content.append(choices,result,note('選擇先預覽，不自動開週。故事試玩進度不寫入正式存檔。'));choices.firstChild?.click();break}
 case 'craft':{
 heading('製作裝備｜配方預覽');let type='武器',tier=1;const result=el('div','city-fixture-block');
 const sync=()=>{const rows=materials.filter(x=>x[0]===type).map(x=>[x[1],200,tier*40]);result.replaceChildren(table(['材料','示意持有','示意配方消耗'],rows),note('整件結果及交易在正式接線後確認。'),disabled('製作（第5階段）'))};
 const a=select('裝備類別',['武器','防具','飾品'].map(x=>[x,x]),v=>{type=v;sync()}),b=select('階級',[1,2,3,4].map(x=>[x,'第'+x+'階']),v=>{tier=Number(v);sync()});content.append(a.wrap,b.wrap,result);sync();break}
 case 'wash':{
 heading('洗煉｜詞綴鎖定與成本');const result=el('div','city-fixture-block'),checks=[];for(const name of ['主詞綴','副詞綴一','副詞綴二','副詞綴三']){const label=el('label','city-fixture-check'),input=el('input');input.type='checkbox';label.append(input,el('span','',name+'（鎖定）'));content.append(label);checks.push(input)}
 const sync=()=>{const n=checks.filter(i=>i.checked).length,cost=20*(1+n*(n+1)/4);result.replaceChildren(table(['材料','示意每次消耗'],[['定相砂',cost],['映靈露',cost]]),note('全部鎖定不可洗煉；合法新舊整組結果擇一，不在此頁生成或扣料。'),disabled('洗煉（第5階段）'))};checks.forEach(i=>i.addEventListener('change',sync));content.append(result);sync();break}
 case 'gear':{
 heading('裝備管理｜穿戴及收藏');const items=[['第1階武器（測試）','穿戴中'],['第2階防具（測試）','收藏鎖定'],['第1階飾品（測試）','未穿戴']];const result=el('div','city-fixture-block');for(const row of items)content.append(button(row.join(' · '),()=>result.replaceChildren(el('h3','',row[0]),table(['狀態','詞綴'],[[row[1],'測試數值 +12']]),disabled('穿戴／分解（待正式接線）'))));content.append(result);content.querySelector('button').click();break}
 case 'materials':heading('材料清冊｜11種材料');content.append(table(['用途','名稱','學院','持有（示意）','示意基礎／時'],materials.map((x,i)=>[...x,100+i*12,2.5])));break;
 case 'battle':heading('校外挑戰｜第1／200關');content.append(table(['條件','目前'],[['週日自由活動',phase==='paused'?'未滿足':'符合'],['具傷害主動技','未習得'],['通關進度','0／200']]),note('失敗可免費重試，不另設戰前確認。'),disabled('開始戰鬥（正式接線待啟動）'),link('隔離戰鬥實測','#battle'));break;
 case 'contest':heading(contest.name+'｜第1週');content.append(table(['參賽數值','示意目前'],contest.axes.map((a,i)=>[a,values[i]])),note('每屆一次；正式海選門檻及勝負由既有競賽模組處理。'),disabled('參加本週競賽'),link('查看隔離競賽試玩','#contest'));break;
 case 'trophy':{
 heading('榮譽獎盃｜四級獎盃與紀錄');const g=el('div','city-fixture-cards');for(const [i,n] of ['八強','四強','亞軍','冠軍'].entries()){const c=el('article','city-fixture-block'),im=el('img','city-fixture-trophy');im.alt=n;im.src=assetURL('assets/ui/icons/trophies/'+['top8','top4','runnerup','champion'][i]+'.webp');c.append(im,el('strong','',n),el('p','','示意累計：'+[3,2,1,0][i]));g.append(c)}content.append(g,note('只示範合法獎盃投影，不新增正式紀錄。'));break}
 case 'study':heading('十項研習數值');content.append(table(['研習','示意累積'],axes.map((a,i)=>[a,values[i]])),note('能力四階門檻 40／120／360／1,080；實際取得另依故事權限。'));break;
 case 'abilities':{
 heading('個人能力｜正式圖示及資料預覽');const result=el('div','city-fixture-block');content.append(result);
 const data=await get('assets/ui/icons/icon-index.json');if(!isCurrent())return;
 const rows=data.items.filter(x=>x.academy&&x.abilityName);const schools=[...new Set(rows.map(x=>x.academy))].sort();
 const sync=id=>{result.replaceChildren();for(const r of rows.filter(x=>x.academy===id)){const c=el('article','city-fixture-ability'),im=el('img');im.alt='';im.loading='lazy';im.src=assetURL(r.path);c.append(im,el('div','',r.abilityName+' · '+(r.tier?'階 '+r.tier:'道具')+'｜'+(r.formalEffect??'正式取得狀態尚未接線')));result.append(c)}};
 const a=select('學院',schools.map(x=>[x,rows.find(r=>r.academy===x)?.academyName??x]),sync);content.prepend(a.wrap);sync(schools[0]);break}
 case 'academies':case 'scenes':{
 heading(kind==='scenes'?'學院場景圖鑑｜首次正式造訪才解鎖':'學院一覽｜正式固定院序');
 const result=el('div','city-fixture-block');content.append(result);
 const {academies,scenes}=await official();if(!isCurrent())return;
 const sync=id=>{result.replaceChildren();const a=academies.find(x=>x.number===id),rows=scenes.filter(x=>x.academyNumber===id);result.append(el('h3','',a.name),note('隔離全景試看；不表示玩家已解鎖。'));for(const r of rows){if(kind==='scenes')result.append(button(r.name,()=>displayScene(r)));else{const card=el('article','city-fixture-ability'),im=el('img');im.alt=r.name;im.loading='lazy';im.src=assetURL(r.path);card.append(im,el('span','',r.name));result.append(card)}}if(kind==='scenes'&&rows[0])displayScene(rows[0])};
 const a=select('選擇學院',academies.map(x=>[x.number,x.name]),sync);content.prepend(a.wrap);sync(academies[0].number);break}
 case 'stories':{
 heading('故事一覽｜120條故事');
 content.append(table(['學院','測試名稱（非正式正文）','狀態'],archiveSamples));break}
 case 'replay':{
 heading('故事回顧｜僅週日、已通過40關的故事');
 const unavailable=phase==='paused'||cityStoryStatus().isStoryWeek;
 const start=button('選擇已完成故事（隔離試玩）',()=>{if(queueStoryLaunch('review'))location.hash='#story'});start.disabled=unavailable;
 content.append(note('從第1關開始，可正常遊玩或跳過每一關。回顧不保存進度、成績或收益。'),start,unavailable?note('故事週暫停不可回顧。'):note('開啟第10批隔離回顧介面；不讀寫正式故事或收藏存檔。'));break}
 case 'arcade':{
 heading('挑戰遊戲｜免費重玩');const rows=[['數學','推理解謎（測試）','已正式通關','解謎',1],['空間','立體操作（測試）','尚未正式通關','操作',3],['機械','節奏控制（測試）','尚未正式通關','反應',2]];const result=el('div','city-fixture-block');let status='全部',school='全部',play='全部',sort='最近遊玩';
 const sync=()=>{const filtered=rows.filter(x=>(status==='全部'||x[2]===status)&&(school==='全部'||x[0]===school)&&(play==='全部'||x[3]===play));filtered.sort((a,b)=>sort==='最近遊玩'?b[4]-a[4]:sort==='未通關優先'?Number(a[2]==='已正式通關')-Number(b[2]==='已正式通關'):rows.indexOf(a)-rows.indexOf(b));result.replaceChildren(table(['學院','測試題材','正式狀態'],filtered.map(x=>x.slice(0,3))))};
 const a=select('通關狀態',['全部','尚未正式通關','已正式通關'].map(x=>[x,x]),v=>{status=v;sync()}),b=select('學院',['全部',...rows.map(x=>x[0])].map(x=>[x,x]),v=>{school=v;sync()}),c=select('玩法',['全部',...rows.map(x=>x[3])].map(x=>[x,x]),v=>{play=v;sync()}),d=select('排序',['最近遊玩','固定學院順序','未通關優先'].map(x=>[x,x]),v=>{sort=v;sync()});content.append(a.wrap,b.wrap,c.wrap,d.wrap,result,link('前往隔離玩法試玩','#interaction'));sync();break}
 }
 }catch(e){if(isCurrent())content.replaceChildren(note('暫無法載入示意資料：'+e.message))}
}
