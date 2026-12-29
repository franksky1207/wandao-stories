const {chromium}=require('playwright'),fs=require('fs');const out='/tmp/quality-review/A1';
(async()=>{let browser=await chromium.launch({executablePath:'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});let p=await browser.newPage({viewport:{width:1200,height:900}});let rows=[],errors=[]; p.on('pageerror',e=>errors.push(String(e)));const snap=()=>p.evaluate(()=>{let s=window.WandaoDevelopmentCenter.getInteraction();return {game:s.game,identity:[s.gameId,s.versionId,s.academyId],text:document.querySelector('.iw-game-mount').innerText,guide:document.querySelector('.iw-player-guide').innerText}});
const click=async s=>{const b=p.locator('.iw-game-mount '+s).first();if(!await b.isVisible()||await b.isDisabled())return false; let label=await b.getAttribute('aria-label')||await b.innerText().catch(()=>'');await b.click({timeout:1500});return {selector:s,label};}
try{await p.goto('http://127.0.0.1:8761/web/development-center/#interaction');await p.locator('[data-kind=challenge]').click();let pairs=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction().implemented.versionPairs.filter(k=>Number(k.slice(1,3))<=24));
pairs=pairs.filter(k=>k.startsWith("C18")||k==="C22-1:06");let old='';for(let k of pairs){let [v,a]=k.split(':'),id=v.split('-')[0];try{
if(old!==id)await p.locator('.iw-picker [data-game="'+id+'"]').click();old=id;
await p.locator('.iw-picker [data-version="'+v+'"]').click();await p.locator('.iw-picker [data-academy="'+a+'"]').click();
let before=await snap(),actions=[];await p.locator('.iw-game-frame').screenshot({path:out+'/timed-'+k.replace(':','-')+'.jpg',type:'jpeg',quality:56,timeout:3000});
let c=async s=>{try{let x=await click(s);if(x)actions.push(x);}catch{}};
const btn=a=>'button[data-action="'+a+'"]';let g=before.game;

const label=async rg=>{let b=p.locator('.iw-game-mount button:not([disabled])').filter({hasText:rg}).first();if(await b.isVisible()){let l=await b.innerText();await b.click({timeout:1800});actions.push({label:l});}}
if(id==='C01'){await c('[data-tangram-pick="P"]');await c('[data-tangram-rotate]');}
else if(id==='C02'){for(let dir of ['right','down','left','up']){await c('[data-dir="'+dir+'"]');if((await snap()).game.moves>0)break;}}
else if(id==='C08'){await c('button[data-control="start"]');await label(/右線|中線|左線|^右$|^中$|^左$/);await p.keyboard.press('ArrowRight');actions.push({keyboard:'ArrowRight'});await p.waitForTimeout(350);}
else if(id==='C09'){await c('button[aria-label*="可落子"]');}
else if(id==='C10'){await c('[data-mode^="flag"]');let i=0;while(g.revealed.includes(i))i++;await c('[data-index="'+i+'"]');}
else if(id==='C11'){await c('[data-pair="A"]');for(let i=0;i<8;i++){await c('[data-index="'+i+'"]');if((await snap()).game.paths.A.length>=2)break;}}
else if(id==='C12'){for(let veh of g.vehicles){await c('[data-vehicle="'+veh.id+'"]');for(let dir of ['left','right','up','down']){await c('[data-dir="'+dir+'"]');if((await snap()).game.moves>0)break;}if((await snap()).game.moves>0)break;}}
else if(id==='C13'){let i=0;while(g.marks&&g.marks[i]!==null)i++;await c('[data-mode="1"]');await c('[data-index="'+i+'"]');}
else if(id==='C16'){for(let dir of ['up','down','right','left']){await c('[data-dir="'+dir+'"]');if((await snap()).game.moves>0)break;}}
else if(id==='C18'){await c('button[data-control="start"]');await p.waitForFunction(t=>window.WandaoDevelopmentCenter.getInteraction().game.tick>=t,k==='C18-1:37'?150:220,{timeout:10000});let key=k==='C18-1:37'?'a':k==='C18-1:28'?'m':'l';await p.keyboard.press(key);actions.push({keyboard:key});}
else if(id==='C19'){await c('[data-b19="plus"]');await c('[data-b19="shoot"]');await p.waitForTimeout(700);}
else if(id==='C20'){await c(btn('start'));await label(/開始/);await p.keyboard.press('ArrowRight');actions.push({keyboard:'ArrowRight'});await p.waitForTimeout(600);}
else if(id==='C22'){if(v==='C22-1'||k==='C22-2:07'){await c('[data-b4c="select"]');await c('[data-b4c="allocate"][data-side="1"]');}else if(v==='C22-2')await c('[data-b4c="batch"]');else if(v==='C22-3'){await c('[data-b4c="feed"]');await c('[data-b4c="pulse"]');}else{await c('[data-b4c="place"]');await c('[data-b4c="start"]');await c('[data-b4c="visit"]');}}
else if(id==='C24'){for(let i=0;i<g.board.length;i++){await c('[data-cell="'+i+'"]');if((await snap()).game.moves>0)break;}}
let after=await snap();
if(actions.length===0||after.text===before.text){let list=await p.locator('.iw-game-mount button:not([disabled])').evaluateAll(bs=>bs.map((b,i)=>({i,label:(b.getAttribute('aria-label')||b.innerText||'').trim(),html:b.outerHTML.slice(0,250)})));for(let b of list.slice(0,30)){if(/重試|重置|重新|暫停|恢復|復原|離開|返回|說明|教學|規則|提示|音量|reset|retry|pause|resume/i.test(b.label))continue;let loc=p.locator('.iw-game-mount button:not([disabled])').nth(b.i);try{await loc.click({timeout:1200});let s=await snap();actions.push({label:b.label,html:b.html});if(s.text!==after.text){after=s;if(actions.length>=2)break;}}catch{} }}
after=await snap();rows.push({key:k,before,actions,after,changed:before.text!==after.text||JSON.stringify(before.game)!==JSON.stringify(after.game),shot:k.replace(':','-')+'.jpg'});console.log(k,actions.length,rows.at(-1).changed,after.game.status);fs.writeFileSync(out+'/browser-timed.json',JSON.stringify({rows,errors},null,2));}catch(e){console.log(k,String(e));rows.push({key:k,error:String(e)});fs.writeFileSync(out+'/browser-timed.json',JSON.stringify({rows,errors},null,2));}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
