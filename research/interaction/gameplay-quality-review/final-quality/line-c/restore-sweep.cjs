// Rebuild per-pair UI traces lost from temporary checkout; ordinary public controls, no witness imports.
const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto((process.env.BASE||'http://127.0.0.1:8783/web/development-center/')+'#interaction');await page.locator('[data-action=start]').waitFor({timeout:60000});
const state=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction()), choose=(a,v)=>page.locator('.iw-picker [data-'+a+'='+JSON.stringify(v)+']').click({timeout:6000}); const pairs=(await state()).implemented.versionPairs.filter(k=>Number(k.slice(1,3))>=48);
await page.locator('[data-kind=challenge]').click();const rows=[];
const norm=x=>JSON.stringify(x,(k,v)=>['elapsedMs','sessionId','remainingMs','time','elapsed','stepTime','frame','clock','now','lastTick','wallClock'].includes(k)?undefined:v);
for(const key of pairs){const [vid,ac]=key.split(':'),id=vid.split('-')[0];let s=await state();if(s.gameId!==id)await choose('game',id);if((await state()).versionId!==vid)await choose('version',vid);if((await state()).academyId!==ac)await choose('academy',ac);
const mount=page.locator('.iw-game-mount'),guide=await page.locator('.iw-player-guide').innerText(),initial=await mount.innerText(),ops=[],seen=new Set();
for(let j=0;j<2;j++){const buttons=mount.locator('button:not([disabled]),[role=button]:not([aria-disabled=true])'),list=await buttons.evaluateAll(bs=>bs.map((b,i)=>({i,text:(b.getAttribute('aria-label')||b.innerText||'').trim(),id:[...b.attributes].map(a=>[a.name,a.value])})));
let opts=list.filter(b=>b.text&&!/重試|重置|重新|暫停|恢復|復原|離開|返回|說明|教學|規則|提示|音量|reset|retry|pause|resume|取消|退回|收回|撤銷|上一步|清空/.test(b.text)&&!seen.has(JSON.stringify(b.id)));
let o=opts.find(b=>!/交件|檢查|確認|送出/.test(b.text))||opts[0];if(!o)break;seen.add(JSON.stringify(o.id));try{const l=buttons.nth(o.i);if(!await l.isVisible())continue;const b=await state();await l.tap({timeout:1500});await page.waitForTimeout(30);const a=await state();ops.push({label:o.text,changed:norm(b.game)!==norm(a.game),status:a.game?.status,feedback:(await mount.innerText()).slice(-350)});}catch(e){ops.push({label:o.text,error:String(e).slice(0,150)});}}
const after=await mount.innerText(),geo=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,bodyH:document.documentElement.scrollHeight}));rows.push({key,guide,initial:initial.slice(0,3500),after:after.slice(-450),ops,...geo});fs.writeFileSync(process.env.OUT||'/tmp/fq-line-c-sweep.json',JSON.stringify({rows,errors},null,2));}
await browser.close();console.log('TOTAL',rows.length,'actual touch',rows.filter(r=>r.ops.some(x=>!x.error)).length,'state changes',rows.filter(r=>r.ops.some(x=>x.changed)).length,'errors',errors);
})().catch(e=>{console.error(e);process.exitCode=1})
