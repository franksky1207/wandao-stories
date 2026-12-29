const {chromium}=require('playwright'); const fs=require('fs'); const dir='/tmp/quality-review/B3';const initial=JSON.parse(fs.readFileSync(dir+'/initial-visible.json'));
const bin='/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell';
(async()=>{let b=await chromium.launch({executablePath:bin,args:['--no-sandbox','--disable-dev-shm-usage']});let p=await b.newPage({viewport:{width:1060,height:850},hasTouch:false});let errors=[];p.on('pageerror',e=>errors.push(String(e))); await p.goto('http://127.0.0.1:8873/web/development-center/#interaction');await p.locator('[data-kind=challenge]').click({timeout:20000});
let results=[],lastG=null,lastV=null;fs.mkdirSync('/tmp/B3-shots',{recursive:true});
for(const r of initial){let {g,v,a,key}=r; if(g.id!==lastG){await p.locator('.iw-picker [data-game='+g.id+']').click();lastG=g.id;lastV=null;}if(v.id!==lastV){await p.locator('.iw-picker [data-version='+v.id+']').click();lastV=v.id;}await p.locator('.iw-picker [data-academy="'+a.id+'"]').click();let m=p.locator('.iw-game-mount'); const history=[];
let details=p.locator('.iw-player-guide details');for(let i=0;i<await details.count();i++)await details.nth(i).locator('summary').click().catch(()=>{});
let guide=await p.locator('.iw-player-guide').innerText(),before=await m.innerText();for(let i=0;i<await details.count();i++)await details.nth(i).locator('summary').click().catch(()=>{});
async function click(s,t=70){let q=m.locator(s).filter({visible:true});if(!await q.count())return false;let item=q.first();if(!await item.isEnabled())return false;let label=(await item.getAttribute('aria-label'))||await item.innerText();try{await item.click({timeout:1300});await p.waitForTimeout(t);history.push({label,selector:s,after:(await m.innerText()).slice(0,2600)});return true}catch(e){history.push({label,selector:s,error:String(e).slice(0,180)});return false}}
async function txt(s,t=70){let q=m.getByRole('button',{name:s});if(!await q.count())return false;let item=q.first();try{let label=await item.innerText();await item.click({timeout:1300});await p.waitForTimeout(t);history.push({label,after:(await m.innerText()).slice(0,2600)});return true}catch(e){history.push({label:String(s),error:String(e).slice(0,180)});return false}}
let id=Number(g.id.slice(1));try{
switch(id){
case 48: if(v.id.endsWith('-1')){await txt('2');await txt('開始',1000);await txt(/上彎|向上/);await txt(/進彎/,400)}else{await txt('向上');await txt('0.5 秒');await txt('執行校正段',650)}break;
case 49: await txt('開始',250);await txt(/右|東/,300);break;
case 50: await txt(/右傾/);await txt('運行1秒',1100);await txt(/左傾/);await txt('運行0.25秒',350);break;
case 51: await click('[data-c=slot]');await txt('旋轉45°');await txt('推第一片');await txt(/下一拍|快速倒完/,300);break;
case 52: if(v.id.endsWith('-2'))await txt('開始計時',150);await txt(/送左|送←/,200);if(v.id.endsWith('-1'))await txt(/使用改判卡/);break;
case 53: await txt('成交');await txt('成交');break;
case 54: await click('button[aria-label*="可"]')||await click('button:not([disabled]):not([data-action])');await click('button[aria-label*="可"]');break;
case 55: await txt(/可出/);await txt(/可出/);break;
case 56: await txt(/可取己方普通坑/);await txt(/可取己方普通坑/);break;
case 57: if(v.id.endsWith('-1')){await txt(/第 1 格/);await txt('送出探碼')}else if(v.id.endsWith('-2')){await txt(/A珠 未放/);await txt(/B珠 未放/);await txt(/B珠 左盤/);await txt('送秤重')}else{await txt(/第1格/);await txt(/第2格/);await txt(/第2格/);await txt('送出測試')}break;
case 58: if(v.id.endsWith('-1')){await txt('查看側記錄');await txt('朝向');await txt('位置')}else{await txt('後一格');await txt('後一格');await txt('甲')}break;
case 59: await txt('右 →');await txt('↑ 上');break;
case 60: if(v.id.endsWith('-1'))await txt(/使用重複框/);else await txt(/若前方有關門/);await txt(/前進一格/);await txt('開始測試',350);break;
case 61: if(v.id.endsWith('-1')){await txt(/未建護障/);await txt('開始本輪');await txt(/下一拍|快速跑完/)}else{await txt(/略過準備/);await txt('開始本輪');await txt(/下一拍|快速跑完/)}break;
case 62: await click('[data-action=toggle]');await click('[data-action=toggle]:nth-of-type(2)');await txt('送出表決');break;
case 63: if(v.id.endsWith('-2'))await txt(/C 堆/);await txt('取 1 珠');await txt('取 1 珠');break;
case 64: if(v.id.endsWith('-1')){await txt(/A 繩尾/);await txt(/暫存鉤/);await txt(/B 繩尾/);await txt(/上鉤/)}else{await txt('甲');await txt('乙');await txt('丙')}break;
case 65: if(v.id.endsWith('-1')){await txt(/切開 0,1/);await txt(/切開 1,0/)}else await txt(/直切第1欄後/);break;
case 66: if(v.id.endsWith('-1')){await txt('等一拍');await txt('右一步')}else{await txt('開始',200);await txt(/右|向右/,500);await txt(/停止/)}break;
case 67: await txt(/第1層 X1 Y1 空格/);await txt(/第1層 X2 Y1 空格/);await txt('右轉');break;
case 68: await txt(/在此測距|在此扇掃/);let q=m.locator('[data-action=move]').filter({visible:true});if(v.id.endsWith('-1')) await txt(/第1列第2格/);else await txt(/第2列第3格/);await txt(/在此測距|在此扇掃/);break;
case 69: await txt(/安全起點 1，0/);await txt('右 →',700);break;
case 70: await click('[data-b3c=assign]');await click('[data-b3c=assign][data-role="1"]');await txt('確認所有圖牌');break;
}
if(!history.some(h=>!h.error)){let q=m.locator('button,[role=button]').filter({visible:true});for(let j=0;j<await q.count();j++){let e=q.nth(j);let l=await e.getAttribute('aria-label')||await e.innerText();if(/重試|重新挑戰|暫停|恢復|說明|繼續|返回/.test(l)||!await e.isEnabled())continue;try{await e.click({timeout:1000});history.push({label:l,after:await m.innerText(),fallback:true});break}catch{}}}
let after=await m.innerText();let shot='/tmp/B3-shots/'+key.replace(':','-')+'.jpg';await p.screenshot({path:shot,type:'jpeg',quality:55});results.push({key,guide,before,history,after,changed:before!==after,shot:key.replace(':','-')+'.jpg',errors:[...errors]});fs.writeFileSync(dir+'/blind.json',JSON.stringify(results,null,2));if(results.length%20===0)console.log('done',results.length,'changed',results.filter(x=>x.changed).length);
}catch(e){results.push({key,guide,before,history,error:String(e)});fs.writeFileSync(dir+'/blind.json',JSON.stringify(results,null,2));}
}console.log('done',results.length);await b.close();})().catch(e=>{console.error(e);process.exit(1)})
