// Real UI only. Node harness reads M11 witness but player page never imports it.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const out=arg('out')||'/tmp/batch4b-d-browser',base=arg('base')||'http://127.0.0.1:8811/web/development-center/';
(async()=>{
 const {draftWitness}=await import('../../tools/interaction/batch4b-d-witness.mjs'),{getDraftFixture}=await import('../../src/interaction/challenge/batch4b-d.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const checks=[],errors=[],bad=[],leaks=[];fs.mkdirSync(out,{recursive:true});let page,touch,view;
 const check=(name,ok,detail=null)=>{checks.push({name,ok:!!ok,detail});assert(ok,name+' '+JSON.stringify(detail));};
 const cur=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction()),st=async()=>(await cur()).game;
 const press=async sel=>{const l=page.locator(sel);if(touch)await l.tap({timeout:15000});else await l.click({timeout:15000});};
 const pick=id=>press('.d54-card[data-card="'+id+'"]'),reset=()=>press('[data-d54-reset]');
 async function snap(name){await page.locator('.d54-pool').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});}
 async function play(f,seq,who,{refusal=false}={}){
  for(let i=0;i<seq.length;i++){
   const id=seq[i],old=await st(),rank=old.phase==='ban'?f.banOrder:f.draftOrder,opp=rank.find(x=>x!==id&&old.pool.includes(x));await pick(id);const s=await st();
   check(who+' actual two sequential actions '+i,s.records.length===old.records.length+2&&s.records.at(-2).role==='player'&&s.records.at(-2).id===id&&s.records.at(-1).role==='opponent'&&s.records.at(-1).id===opp&&!s.pool.includes(id)&&!s.pool.includes(opp));
   const own=old.phase==='ban'?'ban-player':'player',theirs=old.phase==='ban'?'ban-opponent':'opponent';
   check(who+' rendered card ownership '+i,await page.locator('.d54-card[data-card="'+id+'"]').getAttribute('data-owner')===own&&await page.locator('.d54-card[data-card="'+opp+'"]').getAttribute('data-owner')===theirs);
   if(old.phase==='ban')check(who+' barred cards are not team member',s.picks.player.length===0&&s.picks.opponent.length===0&&s.bans.player[0]===id&&s.bans.opponent[0]===opp&&s.phase==='draft');
   if(i===0&&refusal&&s.status==='active'){await pick(opp);const q=await st();check(who+' picked/banned card already removed actual refusal',q.error&&JSON.stringify(q.pool)===JSON.stringify(s.pool)&&JSON.stringify(q.records)===JSON.stringify(s.records)&&q.last.includes('不能再選'));}
  }
 }
 try{
  for(const [label,width,height,t]of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   if(arg('view')&&label!==arg('view'))continue;view=label;touch=t;
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:t,isMobile:t});page=await ctx.newPage();
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))bad.push([r.status(),r.url()]);if(/tools\/interaction|batch4b-d-witness|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   await page.goto(base+'#interaction');await page.locator('[data-action=start]').waitFor({timeout:45000});await press('[data-kind=challenge]');
   const keys=view==='desktop'?Object.keys(draftWitness):['C54-1:10','C54-2:26'];
   for(const key of keys){if(arg('key')&&arg('key')!==key)continue;const [v,a]=key.split(':'),f=getDraftFixture(key),w=draftWitness[key],who=view+' '+key;
    await press('.iw-picker [data-game="C54"]');await press('.iw-picker [data-version="'+v+'"]');await press('.iw-picker [data-academy="'+a+'"]');
    const z=await cur();let s=await st(),initial=structuredClone(s.pool);
    check(who+' exact formal descriptor',z.gameId==='C54'&&z.versionId===v&&z.academyId===a);
    const g=await page.locator('.d54-pool').evaluate(q=>{const b=q.getBoundingClientRect();return {w:b.width,docW:document.documentElement.scrollWidth,buttons:[...q.querySelectorAll('button')].map(e=>{const e2=e.getBoundingClientRect();return [e2.width,e2.height]})}});
    check(who+' responsive card play area',g.w>=270&&g.docW<=width+1&&g.buttons.every(([w,h])=>w>=44&&h>=44),g);
    check(who+' all actual public card info visible',await page.locator('.d54-card').count()===f.cards.length&&await page.locator('.d54-rank span').count()===f.cards.length*(f.ban?2:1)&&s.records.length===0&&s.publicSummary.goals.length===f.goals.length);
    if(view==='desktop'){
     await play(f,w.lose,who+' failed attempt',{refusal:true});s=await st();
     check(who+' genuine terminal failure and missing function details',s.status==='failure'&&!s.result.success&&s.result.reason.includes('還缺')&&await page.locator('.iw-frame').getAttribute('data-result')==='failure');
     if(key==='C54-1:10'||key==='C54-2:26')await snap(who.replace(/[: ]/g,'-')+'-failure');
     await reset();s=await st();check(who+' same difficulty reset',JSON.stringify(s.pool)===JSON.stringify(initial)&&!s.result&&s.records.length===0&&s.phase===(f.ban?'ban':'draft'));
    }
    await play(f,w.win,who+' valid attempt',{refusal:view!=='desktop'});s=await st();
    check(who+' legal true success with all required functions and 3 seats',s.status==='success'&&s.result.success&&s.picks.player.length===3&&s.picks.opponent.length===3&&s.publicSummary.goals.every(g=>g.met)&&await page.locator('.iw-frame').getAttribute('data-result')==='success'&&await page.locator('.d54-goal[data-met=true]').count()===f.goals.length);
    check(who+' clear terminal banner',(await page.locator('.d54-phase').innerText()).includes('組隊成功'));
    await snap(who.replace(/[: ]/g,'-')+'-success');
    await reset();s=await st();check(who+' replay no previous terminal',!s.result&&s.records.length===0&&JSON.stringify(s.pool)===JSON.stringify(initial));
   }
   await press('.iw-picker [data-game="C14"]');check(view+' leave clears old module',await page.locator('.d54-shell').count()===0);await ctx.close();
  }
  check('JS/HTTP/M11 access clean',!errors.length&&!bad.length&&!leaks.length,{errors,bad,leaks});
 }finally{await browser.close();fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks,errors,bad,leaks},null,2));}
 console.log(JSON.stringify({checks:checks.length,errors,bad,leaks}));
})().catch(e=>{console.error(e);process.exit(1)});
