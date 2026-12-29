const {chromium}=require('playwright'),fs=require('fs');const out='/tmp/quality-review/A1';
(async()=>{let browser=await chromium.launch({executablePath:'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});let p=await browser.newPage({viewport:{width:1200,height:900}});let rows=[],errors=[]; p.on('pageerror',e=>errors.push(String(e)));const snap=()=>p.evaluate(()=>{let s=window.WandaoDevelopmentCenter.getInteraction();return {game:s.game,identity:[s.gameId,s.versionId,s.academyId],text:document.querySelector('.iw-game-mount').innerText,guide:document.querySelector('.iw-player-guide').innerText}});
const click=async s=>{const b=p.locator('.iw-game-mount '+s).first();if(!await b.isVisible()||await b.isDisabled())return false; let label=await b.getAttribute('aria-label')||await b.innerText().catch(()=>'');await b.click({timeout:1500});return {selector:s,label};}
try{await p.goto('http://127.0.0.1:8761/web/development-center/#interaction');await p.locator('[data-kind=challenge]').click();let pairs=await p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction().implemented.versionPairs.filter(k=>Number(k.slice(1,3))<=24));
let old='';for(let k of pairs){let [v,a]=k.split(':'),id=v.split('-')[0];try{
if(old!==id)await p.locator('.iw-picker [data-game="'+id+'"]').click();old=id;
await p.locator('.iw-picker [data-version="'+v+'"]').click();await p.locator('.iw-picker [data-academy="'+a+'"]').click();
let before=await snap(),actions=[];await p.locator('.iw-game-frame').screenshot({path:out+'/'+k.replace(':','-')+'.jpg',type:'jpeg',quality:56,timeout:3000});
let c=async s=>{try{let x=await click(s);if(x)actions.push(x);}catch{}};
const btn=a=>'button[data-action="'+a+'"]';let g=before.game;
if(id==='C03'){let n=Math.sqrt(g.board.length);let found=false;for(let i=0;i<g.board.length&&!found;i++)for(let j of [i+1,i+n]){if(j>=g.board.length||j===i+1&&Math.floor(i/n)!==Math.floor(j/n))continue;let b=[...g.board];[b[i],b[j]]=[b[j],b[i]];let match=false;for(let x=0;x<b.length;x++)if(b[x]&&(x%n<n-2&&b[x]===b[x+1]&&b[x]===b[x+2]||x+n*2<b.length&&b[x]===b[x+n]&&b[x]===b[x+n*2]))match=true;if(match){await c('[data-cell="'+i+'"]');await c('[data-cell="'+j+'"]');found=true;break;}}}
else if(id==='C06'){await c(btn('start'));await c('[data-index="0"]');await c('[data-index="1"]');}
else if(id==='C07'){await c(btn('start'));await c(btn('rotate'));await c(btn('drop'));}
else if(id==='C08'||id==='C17'||id==='C18'||id==='C20'){await c('button[data-control="start"]');await c(btn('start'));await c(btn('launch'));await c('button[data-control="serve"]');await p.waitForTimeout(350);await c('button[data-dir="right"]');await c('button[data-lane="2"]');await p.waitForTimeout(350);}
else if(id==='C11'){await c('[data-pair]');await c('[data-index]');}
else if(id==='C12'){await c('[data-vehicle]');await c('[data-dir="right"]');}
else if(id==='C16'){await c('[data-cell]');await c('[data-dir="right"]');}
else if(id==='C19'){await c(btn('shoot'));await c(btn('fire'));}
else if(id==='C24'||id==='C01'){await c('[data-piece]');await c('[data-cell]');}
else if(id==='C22'){await c('[data-action="item"]');await c('[data-action="send"]');}
let after=await snap();
if(actions.length===0||after.text===before.text){let list=await p.locator('.iw-game-mount button:not([disabled])').evaluateAll(bs=>bs.map((b,i)=>({i,label:(b.getAttribute('aria-label')||b.innerText||'').trim(),html:b.outerHTML.slice(0,250)})));for(let b of list.slice(0,30)){if(/重試|重置|重新|暫停|恢復|復原|離開|返回|說明|教學|規則|提示|音量|reset|retry|pause|resume/i.test(b.label))continue;let loc=p.locator('.iw-game-mount button:not([disabled])').nth(b.i);try{await loc.click({timeout:1200});let s=await snap();actions.push({label:b.label,html:b.html});if(s.text!==after.text){after=s;if(actions.length>=2)break;}}catch{} }}
after=await snap();rows.push({key:k,before,actions,after,changed:before.text!==after.text||JSON.stringify(before.game)!==JSON.stringify(after.game),shot:k.replace(':','-')+'.jpg'});console.log(k,actions.length,rows.at(-1).changed,after.game.status);fs.writeFileSync(out+'/browser.json',JSON.stringify({rows,errors},null,2));}catch(e){console.log(k,String(e));rows.push({key:k,error:String(e)});fs.writeFileSync(out+'/browser.json',JSON.stringify({rows,errors},null,2));}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
