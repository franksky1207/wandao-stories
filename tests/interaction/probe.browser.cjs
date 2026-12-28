// Real workbench entry and actual pointer/touch controls. M11 witness stays in Node test harness.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const arg=k=>process.argv.find(x=>x.startsWith("--"+k+"="))?.slice(k.length+3);
const base=arg("base")||"http://127.0.0.1:8777/web/development-center/",out=arg("out")||"/tmp/probe-browser";
(async()=>{
 const {examples}=await import("../../tools/interaction/probe-witness.mjs");
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const checks=[],errors=[],bad=[],leaks=[];let p,touch;
 const check=(name,ok,detail)=>{checks.push({name,ok:!!ok,detail});assert(ok,name+" "+JSON.stringify(detail??""));};
 const st=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const click=async sel=>{const el=p.locator(sel);if(touch)await el.tap({timeout:12000});else await el.click({timeout:12000});};
 const op=sel=>click(".ig-probe "+sel);
 const mount=async academy=>{await click(".iw-picker [data-game='C57']");await click(".iw-picker [data-version='C57-3']");await click(".iw-picker [data-academy='"+academy+"']");};
 const configure=async target=>{for(let i=0;i<3;i++){let s=(await st()).game;if(s.input[i]!==target[i])await op("[data-probe-slot='"+i+"']");}assert.deepEqual((await st()).game.input,target);};
 const snap=async n=>{await p.waitForTimeout(550);await p.screenshot({path:path.join(out,n+".png"),animations:"disabled"});};
 const geo=()=>p.evaluate(()=>{const root=document.querySelector(".ig-probe"),stage=root.querySelector(".pr-machine"),b=stage.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],scroll:document.documentElement.scrollWidth,root:root.getBoundingClientRect().width,stage:{w:b.width,h:b.height},choices:root.querySelectorAll(".pr-rule").length,minTile:Math.min(...[...root.querySelectorAll(".pr-slot")].map(x=>x.getBoundingClientRect().height))};});
 const viewDefs=[["desktop",1366,900,false],["portrait",390,844,true],["landscape",844,390,true]];
 const views=arg("view")?viewDefs.filter(v=>v[0]===arg("view")):viewDefs;
 try{
 for(const [view,width,height,hasTouch] of views){
   touch=hasTouch;const context=await browser.newContext({viewport:{width,height},hasTouch,isMobile:hasTouch});
   p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))bad.push([r.status(),r.url()]);if(/tools\/interaction|probe-witness|tests\/interaction/.test(r.url()))leaks.push(r.url());});
   await p.goto(base+"#interaction");await p.locator("[data-action=start]").waitFor({timeout:45000});await click("[data-kind=challenge]");
   if(view==="portrait"){await p.locator(".iw-mute input").check();check(view+" muted setting",(await st()).preferences.muted);}
   for(const academy of (arg("academy")?[arg("academy")]:["25","29"])){
     const e=examples[academy],name=view+" "+academy;await mount(academy);let s=(await st()).game;const g=await geo();
     check(name+" correct formal entry",(await st()).gameId==="C57"&&(await st()).versionId==="C57-3"&&(await st()).academyId===academy);
     check(name+" responsive, six cards",g.scroll<=width+1&&g.stage.w>100&&g.choices===6&&g.minTile>=44,g);
     check(name+" no answer or survivors exposed",!Object.keys(s).some(k=>/hidden|truth|candidate|solution|answer|compatible/.test(k))&&s.records.length===1&&s.result===null);
     await op("[data-probe-rule='"+e.hiddenId+"']");await op("[data-probe-submit]");s=(await st()).game;
     check(name+" correct guess without evidence not success",s.status==="active"&&s.result===null&&await p.locator(".iw-frame").getAttribute("data-result")===null);
     await configure(e.queries[0]);await op("[data-probe-send]");s=(await st()).game;
     check(name+" first actual returned glyphs",JSON.stringify(s.records.at(-1).output)===JSON.stringify(e.outputs[0])&&JSON.stringify(await p.locator(".pr-output-rack .pr-emblem").evaluateAll(es=>es.map(x=>Number(x.dataset.face))))===JSON.stringify(e.outputs[0]));
     await op("[data-probe-submit]");check(name+" one observation still not unique",(await st()).game.status==="active");if(arg("academy"))await snap(view+"-"+academy+"-active");
     await op("[data-probe-send]");await op("[data-probe-submit]");s=(await st()).game;
     check(name+" repeated test true terminal failure",s.status==="failure"&&s.result.success===false&&s.probes===2&&await p.locator(".iw-frame").getAttribute("data-result")==="failure");
     await op("[data-probe-reset]");s=(await st()).game;check(name+" true reset same sample",s.status==="active"&&s.probes===0&&s.records.length===1&&await p.locator(".iw-frame").getAttribute("data-result")===null);
     if(view==="portrait")check(name+" mute persists through reset",(await st()).preferences.muted);
     for(let i=0;i<2;i++){await configure(e.queries[i]);await op("[data-probe-send]");s=(await st()).game;check(name+" probe "+(i+1)+" matches physical rule",JSON.stringify(s.records.at(-1).output)===JSON.stringify(e.outputs[i]));}
     await op("[data-probe-rule='"+e.hiddenId+"']");await op("[data-probe-submit]");s=(await st()).game;
     check(name+" two decisive probes then true success",s.status==="success"&&s.result.success&&s.records.length===3&&await p.locator(".iw-frame").getAttribute("data-result")==="success");
     check(name+" terminal disables action",await p.locator("[data-probe-send]").isDisabled()&&await p.locator("[data-probe-submit]").isDisabled());
     if(view==="desktop"){await snap(view+"-"+academy+"-success");}
     else{await p.locator(".pr-machine").scrollIntoViewIfNeeded();await snap(view+"-"+academy+"-lab");await p.locator(".pr-rulebook").scrollIntoViewIfNeeded();await snap(view+"-"+academy+"-rules");}
     await op("[data-probe-reset]");
     if(view==="desktop"){
       for(const q of e.alternative){await configure(q);await op("[data-probe-send]");}
       await op("[data-probe-rule='"+e.hiddenId+"']");await op("[data-probe-submit]");check(name+" alternative successful strategy",(await st()).game.result?.success);if(academy==="29"){await op("[data-probe-reset]");await configure([0,0,1]);await op("[data-probe-send]");await op("[data-probe-rule='"+e.hiddenId+"']");await op("[data-probe-submit]");check(name+" early success if one real observation proves unique",(await st()).game.result?.success&&(await st()).game.probes===1);}
     }
   }
   await click(".iw-picker [data-game='C14']");check(view+" dispose on game switch",await p.locator(".ig-probe").count()===0);
   await click("[data-nav=home]");check(view+" home clears session",await p.locator(".ig-probe").count()===0);
   await context.close();
 }
 check("No JS errors",errors.length===0,errors);check("No unexpected HTTP errors",bad.length===0,bad);check("No offline checker or witness fetched",leaks.length===0,leaks);
 const result={ok:true,browser:await browser.version(),base,checks};fs.writeFileSync(path.join(out,"browser-results.json"),JSON.stringify(result,null,2));console.log(JSON.stringify({ok:true,checks:checks.length,browser:result.browser,out}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
