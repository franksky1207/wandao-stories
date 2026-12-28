// Actual workbench entry: representative 1R-A device and stage challenges. No synthetic result dispatch.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const arg=k=>process.argv.find(x=>x.startsWith("--"+k+"="))?.slice(k.length+3);
const base=arg("base")||"http://127.0.0.1:8768/web/development-center/",out=arg("out")||"/tmp/assembly-browser";
(async()=>{
 const {routes,machines,stages}=await import("../../tools/interaction/assembly-witness.mjs");
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const checks=[],errors=[],http=[];let p,context,useTouch=false;const record=(name,ok,detail)=>{checks.push({name,ok:!!ok,detail});assert(ok,name+" "+JSON.stringify(detail??""));};
 const st=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());
 const tap=async sel=>{const el=p.locator(sel);if(useTouch)await el.tap({timeout:10000});else await el.click({timeout:10000});};
 const action=sel=>tap(".ig-assembly "+sel);
 const mount=async key=>{
   const [v,a]=key.split(":");await tap(".iw-picker [data-game="+v.slice(0,3)+"]");
   await tap(".iw-picker [data-version="+v+"]");await tap(".iw-picker [data-academy='"+a+"']");
   const s=await st();record(key+" official mounted",s.versionId===v&&s.academyId===a&&!!s.game);record(key+" no initial success",!(s.game.finished||s.game.result?.success));
 };
 const snap=async n=>{await p.waitForTimeout(570);await p.screenshot({path:path.join(out,n+".png"),animations:"disabled"});};
 const geometry=async name=>{const g=await p.evaluate(()=>{const root=document.querySelector(".ig-assembly"),stage=root.querySelector(".ia-stage"),b=stage.getBoundingClientRect();return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,root:root.getBoundingClientRect().width,stage:{w:b.width,h:b.height},buttonMin:Math.min(...[...root.querySelectorAll("button:not(:disabled)")].map(x=>x.getBoundingClientRect().height))};});record(name+" geometry",g.scroll<=g.viewport+1&&g.stage.w>100&&g.stage.w<=g.root+1&&g.buttonMin>25,g);};
 const selectPart=(slot,id)=>action("[data-slot='"+slot+"'][data-part='"+id+"']");
 const runRoute=async(key,label)=>{
   await mount(key);await geometry(key+" "+label);await action("[data-route='S-A']");record(key+" empty route rejects",(await st()).game.location==="S");if(arg("only")==="routes"){
   if(key==="C32-1:01"){await selectPart("drive","wing");await action("[data-route='S-B']");await selectPart("drive","skid");await action("[data-route='B-G']");}
   else{await selectPart("drive","rock");await selectPart("stem","low");await action("[data-route='S-B-short']");await selectPart("drive","wheel");await selectPart("stem","high");await action("[data-route='B-G']");}
   const f=(await st()).game;record(key+" actual missing cargo defeats",f.status==="failure"&&f.result?.success===false&&f.cargo.length===1,f);
   await action("[data-reset]");
   }
   for(const row of routes[key][0]){for(const [slot,id] of Object.entries(row))if(slot!=="edge")await selectPart(slot,id);await action("[data-route='"+row.edge+"']");}
   let g=(await st()).game;record(key+" true UI victory",g.status==="success"&&g.cargo.length===2&&g.result.success,g);
   if(label==="desktop")await snap(label+"-"+key.replace(":","-")+"-success");
   await action("[data-reset]");record(key+" actual reset",(await st()).game.location==="S"&&(await st()).game.cargo.length===0);
 };
 const runMachine=async(key,label)=>{
   await mount(key);await geometry(key+" "+label);await action("[data-complete]");record(key+" blank false",(await st()).game.result?.success===false);
   for(const [i,m] of machines[key][0].entries()){await action("[data-machine='"+i+"']");for(const [slot,id] of Object.entries(m.parts))await selectPart(slot,id);const r=p.locator(".ig-assembly [data-control]");await r.fill(String(m.control));}
   await action("[data-complete]");const s=(await st()).game;record(key+" true UI victory",s.result?.success&&s.result.goals.every(Boolean),s.result);
   if(label==="desktop")await snap(label+"-"+key.replace(":","-")+"-success");
   await action("[data-reset]");record(key+" reset",(await st()).game.machines.every(m=>!Object.keys(m.parts).length));
 };
 const runStage=async(key,label)=>{
   await mount(key);await geometry(key+" "+label);await action("[data-complete]");record(key+" blank false",(await st()).game.result?.success===false);
   for(const [b,row] of stages[key][0].entries())for(const [t,id] of row.entries())if(id){await action("[data-beat='"+b+"'][data-track='"+t+"']");await action("[data-action='"+id+"']");}
   await action("[data-play]");await p.waitForTimeout(30);await action("[data-play]");const prep=(await st()).game;record(key+" preview pause",!prep.playing&&prep.state.beat>=1);
   await action("[data-rewind]");record(key+" rewind keeps plan",(await st()).game.state.beat===0&&(await st()).game.plan[0][0]===stages[key][0][0][0]);
   if(label==="desktop")await snap(label+"-"+key.replace(":","-")+"-plan");
   await action("[data-complete]");const s=(await st()).game;record(key+" true UI victory",s.result?.success&&s.state.beat===6&&s.state.errors.length===0,s.result);
   if(label==="desktop")await snap(label+"-"+key.replace(":","-")+"-success");
   await action("[data-reset]");record(key+" reset",(await st()).game.state.beat===0&&(await st()).game.plan.flat().every(x=>x===null));
 };
 try{
 const allViews=[["desktop",1366,900,false],["portrait",390,844,true],["landscape",844,390,true]],views=arg("view")==="desktop"?allViews.slice(0,1):arg("view")==="mobile"?allViews.slice(1):allViews;
 for(const [label,width,height,touch] of views){
  useTouch=touch;context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
  p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400&&!/favicon.ico|release-info.json/.test(r.url()))http.push([r.status(),r.url()]);});
  await p.goto(base+"#interaction");await p.locator("[data-action=start]").waitFor({timeout:45000});
  await tap("[data-kind=challenge]");
  const choose=arg("only")==="routes"?Object.keys(routes):label==="desktop"?[...Object.keys(routes),...Object.keys(machines),...Object.keys(stages)]:label==="portrait"?["C32-1:01","C31-1:01"]:["C32-2:32","C31-2:40"];
  for(const key of choose){
     if(routes[key])await runRoute(key,label);else if(machines[key])await runMachine(key,label);else await runStage(key,label);
  }
  if(label!=="desktop"){await mount(choose.at(-1));await snap(label+"-layout");}
  // A running preview disposed by route switch cannot leak into the next game.
  await mount("C31-2:03");await action("[data-play]");await tap(".iw-picker [data-game=C32]");await p.waitForTimeout(680);record(label+" switching clears stage",(await st()).gameId==="C32"&&await p.locator(".ia-timeline").count()===0);
  await tap("[data-nav=home]");record(label+" leave removes challenge",await p.locator(".ig-assembly").count()===0);
  await context.close();
 }
 record("No JS errors",errors.length===0,errors);record("No HTTP errors",http.length===0,http);
 const result={ok:true,browser:await browser.version(),checks};fs.writeFileSync(path.join(out,"browser-results.json"),JSON.stringify(result,null,2));console.log(JSON.stringify({ok:true,checks:checks.length,browser:result.browser,out}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
