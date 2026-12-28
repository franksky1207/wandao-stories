// Actual workbench acceptance: no save or formal story. Other modules checked at entry only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const base=arg('base')||'http://127.0.0.1:8765/web/development-center/';
const out=arg('out')||'/tmp/batch1-browser'; const publicMode=arg('public')==='true',quick=arg('quick')==='true';const expected=arg('sha');
const selectedIds=arg('ids')?.split(',').filter(Boolean),allThemes=arg('all-themes')==='true',skipQuiz=arg('skip-quiz')==='true';
(async()=>{
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_SINGLE==='1'?['--no-zygote','--single-process']:[]),...(publicMode?['--ignore-certificate-errors']:[])],...(process.env.CHROME_PROXY?{proxy:{server:process.env.CHROME_PROXY,bypass:'127.0.0.1,localhost'}}:{})});
 const p=await browser.newPage(),checks=[],errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico')&&!r.url().endsWith('release-info.json'))bad.push([r.status(),r.url()])});
 const ck=(name,ok,detail)=>{checks.push({name,ok:!!ok,detail});assert.ok(ok,name+' '+JSON.stringify(detail??''));};
 const st=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const click=sel=>p.locator(sel).click();
 const snap=async n=>{await p.locator('#interaction-workshop img').evaluateAll(es=>Promise.allSettled(es.map(e=>e.decode())));await p.waitForTimeout(100);await p.screenshot({path:path.join(out,n+'.png'),animations:'disabled'});};
 // One genuine player action for every published 1R-A/B theme; no solver, no state mutation.
 const newSelectors={
  C31:'.ia-action:not([aria-pressed=true]):enabled',
  C32:'[data-part]:not([aria-pressed=true]):not([data-incompatible=true]):enabled',
  C37:'[data-act=move]:enabled,[data-act=turn]:enabled,[data-act=config]:not([aria-pressed=true]):enabled,[data-act=step]:enabled',
  C38:'[data-act=pull]:enabled,[data-act=edge]:enabled',
  C40:'[data-action=move]:enabled',
  C42:'[data-action=fold]:not([data-value="0"]):enabled',
  C44:'[data-stack-act=move]:enabled,[data-stack-act=select]:not([aria-pressed=true]):enabled',
  C57:'[data-probe-slot]:enabled',
  C66:'[data-act=wait]:enabled'
 };
 const actualState=(id,g)=>{
  if(id==='C31')return g.plan;
  if(id==='C32')return g.parts??g.machines;
  if(id==='C40')return [g.station,g.spent];
  if(id==='C42')return g.racks?.map(r=>r.angles);
  if(id==='C44')return [g.previewX,g.selected,g.stack];
  // Keep complete rule state; omit text-only and display/terminal metadata.
  return JSON.parse(JSON.stringify(g,(k,v)=>/^(feedback|notes|message|last|status|result|kind|disposed|finished)$/i.test(k)?undefined:v));
 };
 async function realOperation(id,label,v,aid){
  const sel=newSelectors[id];if(!sel)return;
  let changed=false,attempted=0;
  for(let i=0;i<Math.min(15,await p.locator('.iw-game-mount').locator(sel).count());i++){
   const control=p.locator('.iw-game-mount').locator(sel).nth(i);
   if(!await control.isVisible()||!await control.isEnabled())continue;
   const before=JSON.stringify(actualState(id,(await st()).game));await control.click();attempted++;
   await p.waitForTimeout(id==='C42'?150:40);
   const after=JSON.stringify(actualState(id,(await st()).game));
   if(before!==after&&after!==undefined){changed=true;break;}
  }
  ck(label+' '+id+' '+v+' '+aid+' actual UI state transition',changed,{attempted});
 }
 try{
  for(const [label,width,height] of (publicMode||quick?[['portrait',390,844]]:[['desktop',1366,900],['portrait',390,844],['landscape',844,390]])){
   await p.setViewportSize({width,height});await p.goto(base+'#interaction');await p.reload();
   await p.locator('[data-action=start]').waitFor({timeout:45000});ck(label+' roster 71/158',(await st()).rosterCount===71&&(await st()).versionCount===158);
   if(expected)ck(label+' source SHA',(await p.evaluate(()=>window.WandaoDevelopmentCenter.getRelease())).sourceCommit===expected);
   // Operate both legal academies and ensure four options at actual layout.
   for(const aid of (skipQuiz?[]:['01','02'])){
    await click('.iw-picker [data-academy="'+aid+'"]');await click('[data-action=start]');
    let q=(await st()).session;ck(label+' Q '+aid+' ten unique',q.questions.length===10&&new Set(q.questions.map(x=>x.id)).size===10&&q.context.academyId===aid);
    // Advance to a diagram when it exists; answer real questions.
    while(!q.question.diagram&&q.index<9){await click('[data-action=answer-'+q.question.correctIndex+']');await click('[data-action=next]');q=(await st()).session;}
    const dimensions=await p.evaluate(()=>({view:innerWidth,scroll:document.documentElement.scrollWidth,options:[...document.querySelectorAll('.iw-option')].map(x=>{const b=x.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom};}),diagram:!!document.querySelector('.iq-diagram')}));
    ck(label+' Q '+aid+' four options/no horizontal overflow',dimensions.scroll<=width&&dimensions.options.length===4,dimensions);
    ck(label+' Q '+aid+' arrangement',label==='portrait'?dimensions.options.every(b=>b.x===dimensions.options[0].x):dimensions.options[0].y===dimensions.options[1].y,dimensions.options);
    await snap(label+'-Q-'+aid);
    await click('[data-action=answer-'+q.question.correctIndex+']');ck(label+' Q '+aid+' actual review',(await st()).session.review?.correct);
   }
   // Every registered method mounted using its official selections. Core witness
   // replay tests and specialist browser checks validate complete game-specific paths.
   ck(label+' three types',await p.locator('.iw-tab').count()===3&&await p.locator('[data-kind=participation]').count()===0);
   const kind='challenge';await click('[data-kind='+kind+']');
   const available=await p.locator('.iw-picker [data-game]').evaluateAll(es=>es.map(e=>e.dataset.game));
   const ids=selectedIds??available;
   ck(label+' requested cores registered',ids.every(id=>available.includes(id)),{ids,available});
   for(const unused of [0]){
    await click('[data-kind='+kind+']');
    for(const id of ids){
     await click('.iw-picker [data-game='+id+']');let s=await st();ck(label+' '+id+' mounted',s.gameId===id&&s.game!==null&&!!s.versionId&&!!s.academyId);
     const variants=await p.locator('.iw-picker [data-version]').evaluateAll(es=>es.map(e=>e.dataset.version));
     for(const v of variants){
       await click('.iw-picker [data-version='+v+']');const academies=await p.locator('.iw-picker [data-academy]').evaluateAll(es=>es.map(e=>e.dataset.academy));
       // Every descriptor version, at least one theme; desktop all themes.
       for(const aid of ((publicMode||allThemes||label==='desktop')?academies:academies.slice(0,1))){
        await click('.iw-picker [data-academy="'+aid+'"]');s=await st();ck(label+' '+id+' '+v+' '+aid+' live selection',s.gameId===id&&s.versionId===v&&s.academyId===aid&&s.game!==null);
        ck(label+' '+id+' each theme guide present',await p.locator('.iw-guide-goal').isVisible()&&await p.locator('.iw-guide-controls').isVisible()&&await p.locator('.iw-guide-success').isVisible()&&await p.locator('.iw-guide-more summary').count()===1);
        const hint=p.locator('.iw-guide-hint summary');if(await hint.count()){await hint.click();ck(label+' '+id+' '+v+' '+aid+' non-answer help visible',await p.locator('.iw-guide-hint p').first().isVisible());await hint.click();}
        const dim=await p.evaluate(()=>({view:innerWidth,scroll:document.documentElement.scrollWidth,board:document.querySelector('.iw-game-mount').getBoundingClientRect().width}));ck(label+' '+id+' layout',dim.scroll<=width&&dim.board>100,dim);
        if((publicMode||selectedIds)&&newSelectors[id])await realOperation(id,label,v,aid);
        if((aid===academies[0]&&v===variants[0])||(publicMode&&['C14','C05','C08','C17'].includes(id))){
          if(aid===academies[0]&&v===variants[0])await snap(label+'-'+id+'-'+v);
          const scope=p.locator('.iw-game-mount');
          if(id==='C14'||id==='C05'){
           const before=s.game.moves;await scope.locator('.ig-cell[aria-disabled=false]').first().click();
           ck(label+' '+id+' actual move',(await st()).game.moves===before+1);
          }else if(id==='C08'||id==='C17'){
           await scope.locator('[data-control=start]').click();await p.waitForTimeout(160);
           if(id==='C08'){const lane=scope.locator('[data-control^=lane]:enabled').first();if(await lane.count())await lane.click();}
           else{const box=await scope.locator('canvas').boundingBox();await p.mouse.click(box.x+box.width*.65,box.y+box.height*.85);}
           ck(label+' '+id+' running real board',(await st()).game!==null);
           await scope.locator('[data-control=pause]').click();await scope.locator('[data-control=reset]').click();
          }else {
           ck(label+' '+id+' initially not completed',await p.locator('.iw-frame').getAttribute('data-result')===null);
           // Playthroughs specific to this core are covered by its specialist witness tests;
           // no use of a synthetic completion result here.

          }
         }
       }
     }
    }
   }
   await click('[data-kind=narrative]');ck(label+' narrative preserved',(await st()).session.kind==='narrative');
   await click('[data-action=next]');ck(label+' one NPC',await p.locator('.iw-npc').count()===1);
   await click('[data-nav=home]');await p.waitForFunction(()=>window.WandaoDevelopmentCenter.getView()==='home');ck(label+' dispose',(await st())===null&&await p.locator('.iw-game-mount').count()===0);
  }
  if(publicMode){for(const [route,sel] of [['effects','#effect-workshop button'],['audio','#bgm-library button'],['battle','#live-battle-workshop button'],['art','#school-gallery .gallery-card'],['contest','#contest-workshop canvas']]){await click('[data-nav='+route+']');await p.locator(sel).first().waitFor({timeout:60000});ck('existing route '+route,true);}}
  ck('no JS errors',errors.length===0,errors);ck('no HTTP errors',bad.length===0,bad);
  console.log(JSON.stringify({ok:true,browser:await browser.version(),base,checks},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
