const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1366,height:900}});
let errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:8783/web/development-center/#interaction');await page.locator('[data-action=start]').waitFor({timeout:60000});
const state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());const choose=(a,v)=>page.locator('.iw-picker [data-'+a+'='+JSON.stringify(v)+']').click({timeout:5000}); const pairs=(await state()).implemented.versionPairs.filter(k=>parseInt(k.slice(1,3))>=48);
await page.locator('[data-kind=challenge]').click();const rows=[];let last='';
for(const key of pairs){const [vid,ac]=key.split(':'),id=vid.split('-')[0];let s=await state();if(s.gameId!==id)await choose('game',id);if((await state()).versionId!==vid)await choose('version',vid);if((await state()).academyId!==ac)await choose('academy',ac);
const mount=page.locator('.iw-game-mount'),before=await state(),guide=await page.locator('.iw-player-guide').innerText();const initial=await mount.innerText();
const buttoninfo=()=>mount.locator('button:not([disabled]),[role=button]:not([aria-disabled=true])').evaluateAll(bs=>bs.map(b=>({text:(b.getAttribute('aria-label')||b.innerText||'').trim(),attributes:[...b.attributes].map(a=>[a.name,a.value])})));
let info=await buttoninfo(),ops=[];let seen=new Set();
const norm=x=>JSON.stringify(x,(k,v)=>['elapsedMs','sessionId','remainingMs','time','elapsed','stepTime','frame','clock','now','lastTick','wallClock'].includes(k)?undefined:v);
for(let j=0;j<5;j++){const buttons=mount.locator('button:not([disabled]),[role=button]:not([aria-disabled=true])'),list=await buttoninfo();let opts=list.map((b,i)=>({...b,i})).filter(b=>b.text&&!/重試|重置|重新|暫停|恢復|復原|離開|返回|說明|教學|規則|提示|音量|reset|retry|pause|resume|取消|退回|收回|撤銷|上一步|清空/.test(b.text)&&!seen.has(JSON.stringify(b.attributes)));
let preferred=opts.filter(b=>/開始|進彎|執行|運行|下一拍|測距|掃描|成交|送出|推第一片|交件|檢查|確認/.test(b.text));
let o=(j===0?opts.find(b=>!/交件|檢查|確認|送出/.test(b.text)):preferred[0])||opts[0];if(!o)break;seen.add(JSON.stringify(o.attributes));
try{const l=buttons.nth(o.i);if(!await l.isVisible())continue;const b=await state(); await l.click({timeout:1200});await page.waitForTimeout(/開始|進彎|執行|運行/.test(o.text)?250:30);const a=await state();ops.push({label:o.text,attrs:o.attributes,changed:norm(b.game)!==norm(a.game),before:b.game,after:a.game,text:(await mount.innerText()).slice(0,3000)});if(a.game?.status==='success'||a.game?.status==='failure')break;}catch(e){ops.push({label:o.text,error:String(e).slice(0,220)});}
}
if(id!==last){await page.screenshot({path:'/tmp/quality-review/A3/'+id+'.jpg',type:'jpeg',quality:65});last=id;}
const row={key,guide,initial,controls:info,ops,after:await mount.innerText(),state:await state()};rows.push(row);fs.writeFileSync('/tmp/quality-review/A3/actual.json',JSON.stringify({rows,errors},null,2));console.log(key,ops.map(o=>o.label+':'+(o.changed?'Y':'n')).join(' | '));}
await browser.close();console.log('TOTAL',rows.length,errors);
})().catch(e=>{console.error(e);process.exitCode=1})
