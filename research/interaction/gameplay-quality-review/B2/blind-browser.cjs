const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto');
const dir='/tmp/quality-review/B2',inv=JSON.parse(fs.readFileSync(dir+'/inventory.json'));
const plans={
'C25':['@.can-slide','@.can-slide:not(.ok)'],
'C26':['^[A-D]・','有效空格','轉90°','有效空格'],
'C27':['^1$','^2$'],
'C28-1':['^A・','^T・'],'C28-2':['投入一份','投入一份','投入一份'],'C28-3':['加工','加工','送驗'],
'C29-1':['^根$','空格','空格'],'C29-2':['^根$','保護','執行本波'],'C29-3':['促進下一階','促進下一階','送驗'],
'C30-1':['＋','試通過'],'C30-2':['扶點','放上試件','送驗'],'C30-3':['壓 2','壓 4','卸力回彈'],
'C31-1':['第1拍 留空','接冠','第2拍 留空','鞠躬','下一拍','下一拍'],'C31-2':['取茶','第2拍 留空','佔位','下一拍'],'C31-3':['^2$','預演下一拍','試演全部'],'C31-4':['^3拍$','開始試演','下一拍','連續試演'],
'C32-1':['彈簧尾|零件','路段|展臺|→'],'C32-2':['^甲・','圓罩','投光試作'],'C32-3':['^X |^A |載品','^A1|接面'],
'C33-1':['收成單列','右 →','右 →'],'C33-2':['上路','推進一步','推進一步'],
'C34-1':['X 冷紋','A 霜','隔護 A'],'C34-2':['X 粗化','原狀','施作接觸'],
'C35':['甲轉接','送出甲訊','下一跳'],
'C36-1':['岔口|站|→','出發'],'C36-2':['右移','執行下一拍','留原位','執行下一拍'],
'C37-1':['甲','順時針','放出一拍'],'C37-2':['甲','插口|列.*欄','放出一拍'],'C37-3':['^右$','放出一拍'],
'C38-1':['拉長','拉長','固定中央'],'C38-2':['左端伸出','左端收回'],
'C39-1':['＋','送驗'],'C39-2':['−','＋','送驗'],'C39-3':['＋','＋','送驗'],
'C40':['向右一站','拍下照片甲','向左一站'],
'C41-1':['^X ','加到頂層','左右翻片'],'C41-2':['剝離','剝離','放選片到頂'],'C41-3':['^X ','^深 1','^A ','施壓'],
'C42':['↻ 90°','試放此展架|放入深櫃'],
'C43':['^1\\.50$','起跳'],'C44-1':['石柱|材料','放上去','偏重|梁','放上去'],'C44-2':['中央','開始載荷試驗'],
'C45':['^2\\.6$|^2\\.4$','放手推石'],'C46-1':['^1\\.5$','送出玻璃珠'],'C46-2':['開始擺動','@wait500','放手'],
'C47':['^0\\.8$|^0\\.7$|^1$','執行第 1 段']
};
(async()=>{const b=await chromium.launch({executablePath:'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1366,height:900}});p.setDefaultTimeout(5000);let out=fs.existsSync(dir+'/blind.json')?JSON.parse(fs.readFileSync(dir+'/blind.json')):[];const done=new Set(out.map(x=>x.key));let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto('http://127.0.0.1:8842/web/development-center/#interaction',{waitUntil:'domcontentloaded',timeout:30000});await p.locator('[data-kind=challenge]').click();let lg='',lv='';for(const row of inv){if(done.has(row.key))continue;const [v,a]=row.key.split(':'),g=v.split('-')[0];if(g!==lg){await p.locator('.iw-picker [data-game="'+g+'"]').click();lg=g;lv=''}if(v!==lv){await p.locator('.iw-picker [data-version="'+v+'"]').click();lv=v;}await p.locator('.iw-picker [data-academy="'+a+'"]').click();
const stage=p.locator('.iw-stage'), snap=async()=>({text:await stage.innerText(), visibleHash:crypto.createHash('sha256').update(await stage.innerHTML()).digest('hex')});let before=await snap(), trace=[];
for(const query of plans[v]||plans[g]||[]){try{if(query==='@wait500'){await p.waitForTimeout(500);continue;}let loc;if(query.startsWith('@'))loc=stage.locator(query.slice(1)).first();else{const bs=stage.locator('button:not([disabled])');const list=await bs.evaluateAll(bs=>bs.map((b,i)=>({i,t:(b.innerText||'').trim()+' '+(b.getAttribute('aria-label')||''),vis:b.getBoundingClientRect().width>0})));const r=new RegExp(query);const pick=list.find(x=>x.vis&&r.test(x.t.trim()));if(!pick){trace.push({query,skip:true});continue;}loc=bs.nth(pick.i);}let label=await loc.innerText();await loc.click({timeout:1200});await p.waitForTimeout(75);let s=await snap();trace.push({query,label,...s});}catch(e){trace.push({query,error:String(e).slice(0,220)});}}
if(/^C4[3-7]/.test(v)) await p.waitForTimeout(900);
let after=await snap();
if(!trace.some(x=>x.visibleHash&&x.visibleHash!==before.visibleHash)){let bs=stage.locator('button:not([disabled])');for(let i=0;i<await bs.count();i++){let el=bs.nth(i),s=(await el.innerText()).trim();if(!s||/重試|重挑|重置|暫停|回玩法|重新開始|清除|清空|檢查|送驗|恢復/.test(s))continue;try{await el.click({timeout:500});let q=await snap();trace.push({fallback:true,label:s,...q});if(q.visibleHash!==before.visibleHash)break;}catch{}}after=await snap();}
let shot=row.key.replace(':','-')+'.webp';const image=await stage.screenshot({type:'png',timeout:3000}).catch(()=>null);if(image){shot=shot.replace('.webp','.png');fs.writeFileSync(dir+'/'+shot,image);}
out.push({key:row.key,before,trace,after,shot,errors:[...errors]});errors=[];fs.writeFileSync(dir+'/blind.json',JSON.stringify(out,null,2));console.log(out.length,row.key,trace.filter(x=>x.visibleHash).length,before.visibleHash!==after.visibleHash);
} await b.close();})();
