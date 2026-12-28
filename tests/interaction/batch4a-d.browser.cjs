// Real workbench. Test-only legal mirror toggles come from M11 on Node side.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const out=arg('out')||'/tmp/batch4a-d-browser',base=arg('base')||'http://127.0.0.1:8801/web/development-center/';
(async()=>{
 const {mirrorWitness}=await import('../../tools/interaction/batch4a-d-witness.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 fs.mkdirSync(out,{recursive:true});const checks=[],errors=[],bad=[],leaks=[];let page,view,touch;
 const check=(name,ok,detail=null)=>{checks.push({name,ok:!!ok,detail});assert(ok,name+' '+JSON.stringify(detail));};
 const cur=()=>page.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const st=async()=>(await cur()).game;
 const press=async sel=>{const l=page.locator(sel);if(touch)await l.tap({timeout:15000});else await l.click({timeout:15000});};
 const turn=id=>press('[data-mirror-id="'+id+'"]');
 const reset=()=>press('[data-mirror-reset]');
 async function snap(name){await page.locator('.mr-stage').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});}
 try{
  for(const [label,width,height,t]of [['desktop',1366,900,false],['portrait',390,844,true],['landscape',844,390,true]]){
   if(arg('view')&&arg('view')!==label)continue;touch=t;view=label;
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:t,isMobile:t});
   page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))bad.push([r.status(),r.url()]);if(/tools\/interaction|batch4a-d-witness|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   await page.goto(base+'#interaction');await page.locator('[data-action=start]').waitFor({timeout:45000});await press('[data-kind=challenge]');
   const keys=label==='desktop'?Object.keys(mirrorWitness):['C27-1:35','C27-2:23','C27-3:08'];
   for(const key of keys){
    if(arg('key')&&arg('key')!==key)continue;
    const [v,a]=key.split(':'),name=view+' '+key;await press('.iw-picker [data-game="C27"]');await press('.iw-picker [data-version="'+v+'"]');await press('.iw-picker [data-academy="'+a+'"]');
    let s=await st(),before=structuredClone(s.faces),z=await cur();
    check(name+' exact theme mounted',z.gameId==='C27'&&z.versionId===v&&z.academyId===a);
    check(name+' initial genuine unresolved',s.status==='active'&&!s.authority.success&&!s.result);
    if(key==='C27-2:23'){check(name+' public H1 success explicitly includes forbidden screens',(await page.locator('.iw-guide-success').innerText()).includes('所有紅色禁止屏'));check(name+' red screen lit and visibly blocks win',s.authority.forbidden.some(q=>q.hit.length)&&!s.result&&await page.locator('.mr-stat[data-danger=true]').count()>0);}
    const g=await page.locator('.mr-stage').evaluate(e=>{const b=e.getBoundingClientRect();return {w:b.width,h:b.height,docW:document.documentElement.scrollWidth,buttons:[...document.querySelectorAll('.mr-mirror')].map(q=>({w:q.getBoundingClientRect().width,h:q.getBoundingClientRect().height}))}});
    check(name+' responsive board and real touch target',g.w>=248&&g.docW<=width+1&&g.buttons.every(b=>b.w>=43&&b.h>=43),g);
    check(name+' visible light paths/current stops',await page.locator('[data-ray]').count()===s.authority.rays.length&&await page.locator('.mr-ray-info [data-source]').count()===s.authority.rays.length);
    const fixed=page.locator('[data-mirror-id][data-fixed=true]').first();
    if(await fixed.count()){
     const id=await fixed.getAttribute('data-mirror-id');
     await turn(id);s=await st();check(name+' true fixed mirror refusal',s.error&&s.moves===0&&JSON.stringify(before)===JSON.stringify(s.faces)&&s.last.includes('不能轉動'));
    }
    const seq=mirrorWitness[key];for(let i=0;i<seq.length;i++){const id=seq[i],old=(await st()).faces[id];await turn(id);s=await st();check(name+' actual mirror turn '+id,s.faces[id]!==old&&s.moves===i+1&&await page.locator('[data-mirror-id="'+id+'"]').getAttribute('data-face')===s.faces[id]);
     if(v==='C27-3'&&i===seq.length-2)check(name+' required goal reached but independent forbidden screen blocks success',s.authority.goals.every(g=>g.met)&&s.authority.forbidden.some(q=>q.hit.length)&&s.status==='active'&&await page.locator('.mr-stat[data-danger=true]').count()>0);
    }
    s=await st();check(name+' final true success normal UI',s.status==='success'&&s.result?.success&&s.authority.success&&await page.locator('.iw-frame').getAttribute('data-result')==='success');
    check(name+' visible terminal status above board',await page.locator('.mr-head span[data-success=true]').isVisible()&&(await page.locator('.mr-head span').innerText()).includes('通關成功'));
    if(key==='C27-2:23'){check(name+' distinct crossing paths',s.authority.crossings.map(x=>x.cell).sort().join('|')==='2,4|3,3'&&s.authority.rays.every(x=>x.stop.type==='target')&&await page.locator('[data-ray="A"]').count()===1&&await page.locator('[data-ray="B"] path[stroke-dasharray]').count()===1);}
    await snap(name.replace(/[: ]/g,'-')+'-success');
    await reset();s=await st();check(name+' retry same initial faces and authority',JSON.stringify(s.faces)===JSON.stringify(before)&&s.moves===0&&!s.result&&s.status==='active');
   }
   await press('.iw-picker [data-game="C14"]');check(view+' switch disposes previous mirror board',await page.locator('.mr-shell').count()===0);
   await ctx.close();
  }
  check('JS/HTTP/M11 runtime access clean',!errors.length&&!bad.length&&!leaks.length,{errors,bad,leaks});
 }finally{await browser.close();fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify({checks,errors,bad,leaks},null,2));}
 console.log(JSON.stringify({checks:checks.length,errors,bad,leaks}));
})().catch(e=>{console.error(e);process.exit(1)});
