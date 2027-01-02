// Real Chromium: public-authority scenario and existing battle workbench.
// Only read/view abilities, change isolated test rank configuration, and inspect
// affix information. No injected progression or fake activity completion.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.CD_FINAL_UI_EVIDENCE||'/tmp/cd-final-ability-ui';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!f.startsWith(root+'/'))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});
const sizes=[[1280,900],[1440,900],[390,844],[844,390],[320,720],[1024,360]];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/web/development-center/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,hasTouch:true}),p=await context.newPage(),errors=[],httpErrors=[],results=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)httpErrors.push([r.status(),r.url()]);});
const report={results,errors,httpErrors},save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));
const shot=async(w,h,label)=>{await p.screenshot({path:path.join(out,w+'x'+h+'-'+label+'.jpg'),type:'jpeg',quality:87});};
const ownScroll=()=>p.locator('.imm-dialog-body').evaluate(e=>e.scrollTop);
async function checkLayout(w,h,locator){const metrics=await locator.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth,viewport:[innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],bad:[...e.querySelectorAll('.ability-view,.ability-view-metrics,.ability-view-title,.ability-view-ranks,.imm-role-card,.explore-task-row')].filter(n=>n.getClientRects().length&&n.clientWidth>0&&n.scrollWidth>n.clientWidth+2).map(n=>[n.className,n.clientWidth,n.scrollWidth])}));assert.deepEqual(metrics.viewport,[w,h]);assert.equal(metrics.bad.length,0,JSON.stringify(metrics));assert(metrics.scroll<=metrics.width+2,JSON.stringify(metrics));assert(metrics.doc[0]<=w+1,JSON.stringify(metrics));return metrics;}
async function open(details){if(!(await details.evaluate(e=>e.open)))await details.locator(':scope>summary').click();}
try{
 await p.goto(base+'#role?scenario=role',{waitUntil:'domcontentloaded'});const role=p.locator('[data-immersive-role]');await role.waitFor({timeout:60000});
 if(process.env.CD_FINAL_MIXED_ONLY==='1'){
  await p.setViewportSize({width:390,height:844});
  await role.locator('[data-role-tab=skills]').click();
  await role.getByLabel('技能學院').selectOption('10');
  const mixed=role.locator('details[data-ability-id="10A"]');await open(mixed);
  await mixed.locator('[data-ability-rank="4"]').click();
  const preview=mixed.locator('[data-ability-presentation="10A"]');assert.equal(await preview.locator('.ability-view-type[data-type=直擊]').count(),1);assert.equal(await preview.locator('.ability-view-type[data-type=召喚]').count(),1);
  await open(preview.locator('[data-ability-detail]'));await preview.locator('.ability-view-mixed-note').waitFor();assert.equal(await preview.locator('.ability-view-mixed-note').innerText(),'直擊傷害詞綴只加成直擊段。');
  await preview.locator('.ability-view-mixed-note').scrollIntoViewIfNeeded();await shot(390,844,'mixed');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'mixed-result.json'),JSON.stringify({id:'10A',tier:4,note:'直擊傷害詞綴只加成直擊段。',errors},null,2));return;
 }

 for(const [w,h] of sizes){
  await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);
  const r={viewport:[w,h],checks:[]};results.push(r);
  if(!await role.isVisible())await p.locator('[data-imm-switch=role]').click();
  await role.locator('[data-role-tab=skills]').click();
  assert.equal(await role.locator('[data-role-panel=skills] details[data-ability-id]').count(),80);
  const skill=role.locator('details[data-ability-id="01A"]');await open(skill);
  const held=Number(await skill.locator(':scope>summary img').getAttribute('width'));assert(held>0);
  const icon=skill.locator(':scope>summary img');await icon.scrollIntoViewIfNeeded();await p.waitForFunction(()=>{const i=document.querySelector('details[data-ability-id="01A"]>summary img');return i?.naturalWidth>0;},null,{timeout:10000});const heldSrc=await icon.getAttribute('src');
  await skill.locator('[data-ability-rank="1"]').click();assert.equal(await skill.locator('[data-ability-presentation="01A"]').getAttribute('data-ability-tier'),'1');assert.match(await skill.locator('[data-ability-presentation="01A"]').innerText(),/110%/);assert.match(await skill.locator('[data-ability-rank="1"]').innerText(),/目前習得/);
  await skill.locator('[data-ability-rank="4"]').click();assert.match(await skill.locator('[data-ability-rank="4"]').innerText(),/預覽/);assert.equal(await icon.getAttribute('src'),heldSrc);assert.equal(await skill.locator('[data-target-id="01A-4"]').isVisible(),true);assert.equal(await skill.locator('[data-target-id="01A-1"]').isVisible(),false);
  const frame=skill.locator('[data-ability-presentation="01A"]'),extra=frame.locator('[data-ability-detail]');assert.match(await frame.innerText(),/275%/);if(await extra.evaluate(e=>e.open))await extra.locator(':scope>summary').click();await frame.scrollIntoViewIfNeeded();await shot(w,h,'role-basic');
  await open(extra);await extra.locator('.ability-view-extra-body').waitFor();assert.match(await extra.innerText(),/247\.5%/);assert.match(await extra.innerText(),/直擊傷害/);
  r.role=await checkLayout(w,h,p.locator('.imm-dialog-body'));
  await shot(w,h,'role-detail');const rank=skill.locator('[data-ability-rank="2"]');await rank.click();const y=await ownScroll();await rank.click();assert.equal(await ownScroll(),y);
  assert.equal(await skill.locator('[data-ability-presentation="01A"]').getAttribute('data-ability-tier'),'2');r.checks.push('80 skills, owned icon stable during IV preview; inline tier, details & task requirements');
  await role.locator('[data-role-tab=items]').click();assert.equal(await role.locator('[data-role-panel=items] details[data-ability-id]').count(),40);
  const item=role.locator('details[data-ability-id="01D"]');await open(item);await item.locator('[data-ability-presentation="01D"]').waitFor();assert.match(await item.innerText(),/集齊四片/);assert.match(await item.locator('[data-ability-presentation="01D"]').innerText(),/36%/);assert.equal(await item.locator('[data-target-id]').count(),4);assert.equal(await item.locator('[data-ability-presentation]').count(),1);
  await shot(w,h,'item');r.checks.push('40 items, one description for four fragments, not individual abilities');
  await role.locator('[data-role-tab=gear]').click();const guide=role.locator('[data-affix-guide]');await open(guide);await guide.locator('[data-ability-presentation]').waitFor();
  const affix=guide.locator('[data-eq-key=affix-guide-id]');assert.equal(await affix.locator('option').count(),19);await affix.selectOption('typ');await guide.locator('[data-eq-key=affix-guide-tier]').selectOption('4');assert.match(await guide.locator('[data-ability-presentation=typ]').innerText(),/不加成召喚、持續或道具附加傷害/);assert.match(await guide.locator('[data-ability-presentation=typ]').innerText(),/階級基準/);
  r.gear=await checkLayout(w,h,p.locator('.imm-dialog-body'));await guide.locator('[data-ability-presentation=typ]').scrollIntoViewIfNeeded();await shot(w,h,'gear-guide');
  await p.locator('[data-imm-switch=tasks]').click();await p.getByLabel('任務總覽學院').selectOption('01');
  const route=p.locator('[data-route-id="01A"]');await open(route);const pv=route.locator('[data-task-ability-preview]');await open(pv);await route.locator('[data-ability-rank="4"]').click();assert.equal(await route.locator('[data-ability-presentation="01A"]').getAttribute('data-ability-tier'),'4');assert.match(await route.locator('[data-ability-presentation="01A"]').innerText(),/275%/);assert.equal(await route.locator('[data-target-id]').count(),4);assert.doesNotMatch(await route.locator('[data-target-id="01A-4"]').innerText(),/發布人物/);
  r.tasks=await checkLayout(w,h,p.locator('.imm-dialog-body'));await shot(w,h,'task');
  // The selected row remains a genuine acquisition target. Task contents stay masked.
  assert.equal(await route.locator('[data-target-id="01A-4"]').getAttribute('data-task-status'),'locked');
  r.checks.push('shared task preview matches role; all four legal targets retained; locked task content hidden; 19 affix descriptions');save();console.log(w,h,'role/item/gear/task PASS');
 }
 await p.goto(base+'#battle',{waitUntil:'domcontentloaded'});await p.locator('#battle-begin').waitFor({timeout:60000});
 await p.locator('#battle-test-mode').selectOption('authority');const advanced=p.locator('#battle-advanced');await open(advanced);await open(p.locator('#battle-custom'));await p.locator('#battle-use-custom').check();
 const skillGroup=p.locator('#battle-custom-skills').locator('xpath=..');await open(skillGroup);
 await p.locator('#battle-inspect-01A').click();const box=p.locator('#battle-preview-01A');assert.match(await box.innerText(),/基礎數值|僅預覽/);
 const rank=p.locator('#battle-rank-01A');await rank.selectOption('4');assert.equal(await box.locator('[data-ability-presentation="01A"]').getAttribute('data-ability-tier'),'4');assert.match(await box.innerText(),/275%/);
 const extra=box.locator('[data-ability-detail]');await open(extra);
 for(const [w,h] of sizes){await p.setViewportSize({width:w,height:h});await box.scrollIntoViewIfNeeded();const r=results.find(x=>x.viewport[0]===w&&x.viewport[1]===h);r.battle=await checkLayout(w,h,p.locator('.battle-rank-grid').first());await shot(w,h,'battle');r.checks.push('battle preview updates from selected rank');save();}
 const ig=p.locator('#battle-custom-items').locator('xpath=..');await open(ig);await p.locator('#battle-inspect-01D').click();assert.match(await p.locator('#battle-preview-01D').innerText(),/36%/);
 const ng=p.locator('#battle-custom-noncombat').locator('xpath=..');await open(ng);await p.locator('#battle-inspect-05N').click();await p.locator('#battle-rank-05N').selectOption('3');assert.equal(await p.locator('#battle-preview-05N [data-ability-presentation]').getAttribute('data-ability-tier'),'3');
 const gg=p.locator('#battle-custom-gear').locator('xpath=..');await open(gg);await p.locator('#battle-gear-tier-W').selectOption('1');const gear=p.locator('#battle-custom-gear .battle-gear-slot').first();await open(gear.locator('.battle-affix-info').first());assert.match(await gear.locator('.battle-affix-info').first().innerText(),/本次配置加值/);await shot(1024,360,'battle-affix');
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors.filter(([,url])=>!url.endsWith('release-info.json')),[]);report.battleDetails='combat, production, special item, and affix selected-configuration projections';report.ok=true;save();
}catch(e){report.error=String(e);save();await p.screenshot({path:path.join(out,'failed.jpg'),type:'jpeg',quality:75}).catch(()=>{});throw e;}finally{await context.close();await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
