// Real development-center UI, stage100 1x, historical legal quick profile and paired seed.
// No modifications to game/authority, and no repeat until a win. Screenshots are evidence only.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const history=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root,'research/art/battle-8-followup/representative-200.json.gz')))).rows.find(r=>r.stage===100);
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/battle/effects/index.json')));
const out=process.argv[2]??'/tmp/stage2-midboss-evidence.json',images=process.argv[3]??'/tmp',minimal=process.argv.includes('--minimal');
const mime={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.ogg':'audio/ogg','.wav':'audio/wav','.png':'image/png'};
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');let filename=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(filename===root||!filename.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(filename)&&fs.statSync(filename).isDirectory())filename=path.join(filename,'index.html');
 if(!fs.existsSync(filename)){res.writeHead(404).end();return;}
 const n=fs.statSync(filename).size;res.setHeader('Content-Type',mime[path.extname(filename)]??'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
 if(req.headers.range){const m=req.headers.range.match(/bytes=(\d+)-(\d*)/);if(m){const start=+m[1],end=m[2]?Math.min(n-1,+m[2]):n-1;if(start>=n){res.writeHead(416).end();return;}res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${n}`,'Content-Length':end-start+1});fs.createReadStream(filename,{start,end}).pipe(res);return;}}
 res.setHeader('Content-Length',n);fs.createReadStream(filename).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN??(fs.existsSync(chromium.executablePath())?chromium.executablePath():'/usr/bin/chromium'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required']});
try{
 const p=await browser.newPage({viewport:{width:1366,height:900},deviceScaleFactor:1});const errors=[],failed=[],httpErrors=[];p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>failed.push({url:r.url().replace(base,''),reason:r.failure()?.errorText}));p.on('response',r=>{if(r.status()>=400)httpErrors.push({url:r.url().replace(base,''),status:r.status()});});
 await p.goto(base+'/web/development-center/#battle');
 await p.locator('#battle-begin').waitFor({state:'visible',timeout:30000});
 const settings=await p.evaluate(async minimal=>{
  const {BattlePresentation}=await import('/src/battle/presentation/renderer.mjs');
  const mark={active:false,timestamps:[],durations:[],initialHeap:performance.memory?.usedJSHeapSize??null,peakHeap:0,longTasks:[],screenshots:[],bossSeen:false,bossFirstTime:null};
  const old=BattlePresentation.prototype.render;
  if(!minimal)BattlePresentation.prototype.render=function(...args){const enabled=mark.active,begin=performance.now();try{return old.apply(this,args)}finally{if(enabled){mark.timestamps.push(begin);mark.durations.push(performance.now()-begin);mark.peakHeap=Math.max(mark.peakHeap,performance.memory?.usedJSHeapSize??0);}}};
  if(!minimal){const observer=new PerformanceObserver(l=>{if(mark.active)mark.longTasks.push(...l.getEntries().map(e=>({start:e.startTime,duration:e.duration})));});try{observer.observe({entryTypes:['longtask']});}catch{}}
  window.__midbossMark=mark;
  const sel=(id,v)=>{const x=document.getElementById(id);if(!x)throw Error(id+' missing');x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}));};
  return {ua:navigator.userAgent,mode:document.querySelector('#battle-visual-mode')?.value,coverage:document.querySelector('.battle-prototype-mode')?.innerText,profiles:window.WandaoBattleWorkshop.getProfiles().filter(x=>x.id==='career-mid')};
 },minimal);
 await p.locator('#battle-stage-quick-100').click();await p.locator('#battle-profile').selectOption('career-mid');await p.locator('#battle-player-outfit').selectOption('battle-player-00-male');
 await p.locator('#battle-stage-quick-100').waitFor({state:'visible'});await p.locator('#battle-advanced > summary').click();await p.locator('#battle-fixed-seed').check();await p.locator('#battle-seed').fill(String(history.seed));await p.locator('#battle-precision').selectOption('.0125');
 const pre=await p.evaluate(()=>window.WandaoBattleWorkshop.getBuildValidation());assert(pre?.ok&&pre?.eligible,JSON.stringify(pre));
 await p.locator('#battle-advanced > summary').click();
 await p.evaluate(()=>{window.__midbossMark.active=true;window.__midbossMark.begin=performance.now();});
 const wallStart=Date.now();await p.locator('#battle-begin').click();
 await p.waitForFunction(()=>window.WandaoBattleWorkshop?.getStatus().running,{timeout:30000});
 // Capture one actual boss + multi-enemy scene when one appears; at most one
 // battle screenshot to minimize potential measurement disturbance.
 let battleScreenshot=null;
 if(!minimal)try{
  await p.waitForFunction(()=>{const st=window.WandaoBattleWorkshop?.getStatus();return st?.done||(st?.snapshot?.actors?.some(a=>a.kind==='boss'&&a.hp>0)&&st.snapshot.actors.filter(a=>a.team==='enemy'&&a.hp>0).length>=2);},{},{timeout:60000,polling:250});
  const snapshot=await p.evaluate(()=>window.WandaoBattleWorkshop.getStatus().snapshot);
  if(snapshot.actors.some(a=>a.kind==='boss'&&a.hp>0)){battleScreenshot={logicTime:snapshot.time,aliveEnemies:snapshot.actors.filter(a=>a.team==='enemy'&&a.hp>0).length,boss:snapshot.actors.find(a=>a.kind==='boss')?.id,path:path.join(images,'stage2-midboss-active.png')};await p.screenshot({path:battleScreenshot.path});}
 }catch{}
 await p.waitForFunction(()=>window.WandaoBattleWorkshop?.getStatus().done||window.WandaoBattleWorkshop?.getStatus().error,{},{timeout:180000,polling:minimal?1000:150});
 const wallSeconds=(Date.now()-wallStart)/1000;
 const status=await p.evaluate(()=>{window.__midbossMark.active=false;const s=window.WandaoBattleWorkshop.getStatus();return {status:s,mark:window.__midbossMark,heapAfter:performance.memory?.usedJSHeapSize??null};});
 await p.locator('#battle-debug > summary').click().catch(()=>{});
 const rows=await p.locator('#battle-debug-stats > div').evaluateAll(x=>Object.fromEntries(x.map(e=>[e.dataset.metric,e.lastElementChild?.textContent])));
 const settlementScreenshot=minimal?null:path.join(images,'stage2-midboss-settlement.png');if(!minimal)await p.screenshot({path:settlementScreenshot,fullPage:true});
 const st=status.status,rr=st.result,m=status.mark;assert(rr&&st.done&&!st.error,JSON.stringify(st).slice(0,800));
 const intervals=m.timestamps.slice(1).map((t,i)=>t-m.timestamps[i]).filter(t=>t>0),stats=a=>{if(!a.length)return null;let b=[...a].sort((x,y)=>x-y);return {count:b.length,meanMs:b.reduce((x,y)=>x+y,0)/b.length,p50:b[Math.floor(.5*b.length)],p95:b[Math.floor(.95*b.length)],p99:b[Math.floor(.99*b.length)],max:b.at(-1)};};
 const parity={digest:rr.authorityDigest===history.current.authorityDigest,time:rr.time===history.current.time,outcome:rr.outcome===history.current.outcome,hp:Math.abs(rr.playerHp-history.current.hp)<1e-8,counts:JSON.stringify(rr.counts)===JSON.stringify(history.current.counts),authorityEvents:rr.stats.events===history.current.stats.events};
 const result={scope:'Real local development-center UI, stage100 1x, Headless Chromium SwiftShader at desktop CSS1366x900 DPR1. Actual worker authority and 2D+GL visual renderer. Default diagnostics collapsed until settlement; measurement may be affected by environment. Not physical device/browser Safari.',minimal,settings,stage:100,seed:history.seed,step:history.step,profile:'career-mid',outfit:'battle-player-00-male',manifest:{assets:manifest.assets.length,mappings:manifest.mappings.length,coverage:manifest.coverage.length},historical:history.current,actual:{outcome:rr.outcome,time:rr.time,hp:rr.playerHp,maxHp:rr.playerMaxHp,counts:rr.counts,digest:rr.authorityDigest,events:rr.stats.events,peakAlive:rr.stats.peakAlive,backend:st.backend,visualMode:st.visualMode,stats:st.stats,audio:st.audio},parity,wallSeconds,frameIntervals:stats(intervals),renderDuration:stats(m.durations),meanFPS:intervals.length?intervals.length/(intervals.reduce((a,b)=>a+b,0)/1000):null,frameCosts:st.frameCosts,diagnosticRows:rows,longTasks:minimal?null:{count:m.longTasks.length,sumMs:m.longTasks.reduce((a,b)=>a+b.duration,0),maxMs:Math.max(0,...m.longTasks.map(t=>t.duration))},heap:{initial:m.initialHeap,peak:minimal?null:m.peakHeap,after:status.heapAfter,note:'JS heap only, not GPU/worker total.'},screenshots:{battle:battleScreenshot,settlement:settlementScreenshot},errors,failed,httpErrors};
 fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify({output:out,actual:result.actual,parity,wallSeconds,frameIntervals:result.frameIntervals,meanFPS:result.meanFPS,diagnosticRows:rows,heap:result.heap,errors,httpErrors,screenshots:result.screenshots},null,2));
}finally{await browser.close();server.close();}
