// Isolated local UI test: legal normal rules, no save writes. Read-only status.
const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill';
const out=process.env.U2_D_OUT||path.resolve(__dirname,'../evidence');fs.mkdirSync(out,{recursive:true});
const {chromium}=require('playwright');
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.wav':'audio/wav','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const n=fs.statSync(f).size;res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');const ra=req.headers.range?.match(/bytes=(\d+)-(\d*)/);if(ra){const a=+ra[1],b=ra[2]?Math.min(+ra[2],n-1):n-1;res.writeHead(206,{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(res);}else{res.setHeader('Content-Length',n);fs.createReadStream(f).pipe(res);}}catch{res.writeHead(404).end()}});
const report={scope:'正式測試中心真瀏覽器，合法隔離召喚技能IV、正式固定直擊配置，非正式存檔、不死觀察未啟用。',browser:null,errors:[],http:[],runs:[]};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/web/development-center/index.html#battle';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=browser.version();
try{
const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon.ico|release-info\.json/.test(r.url()))report.http.push([r.status(),r.url().replace(/http:\/\/127.0.0.1:\d+/,'')])});
try {
await p.goto(base); await p.locator('#battle-begin').waitFor({state:'visible',timeout:60000});
const get=()=>p.evaluate(()=>window.WandaoBattleWorkshop.getStatus());
const {getLegalProfiles}=await import('file://'+root+'/src/battle/engine/battle-gate.mjs');
const player=getLegalProfiles().find(x=>x.id==='summon').player;player.spec='直擊'; // normal legal isolated profile; no player data
await p.locator('#battle-stage-quick-25').click();
await p.locator('#battle-test-mode').selectOption('authority');
await p.locator('#battle-advanced').evaluate(x=>x.open=true);
await p.locator('#battle-profile').selectOption('summon');
await p.locator('#battle-custom').evaluate(x=>x.open=true);await p.locator('#battle-use-custom').check();
await p.locator('#battle-spec').selectOption('直擊');
await p.locator('#battle-player-outfit').selectOption('battle-player-00-male');const validation=await p.evaluate(()=>window.WandaoBattleWorkshop.getBuildValidation());
assert(validation.ok&&validation.eligible);
const run={stage:25,seed:'實際抽選',legal:validation.ok&&validation.eligible,player,samples:[],shots:[],layouts:[]};report.runs.push(run);
await p.screenshot({path:path.join(out,'current-legal-summon-setup.png')});
await p.locator('#battle-begin').click();await p.waitForFunction(()=>window.WandaoBattleWorkshop?.getStatus()?.running||window.WandaoBattleWorkshop?.getStatus()?.done||window.WandaoBattleWorkshop?.getStatus()?.error,{},{timeout:60000});
const start=Date.now();let lastShot=0,peak=0,viewportIndex=0,firstPeakTime=0,viewports=[[390,844],[320,720],[844,390],[1024,360],[1280,900],[1440,900]];
while(Date.now()-start<65000){
 const s=await get(); if(s.error)throw Error(s.error); const snap=s.snapshot,t=snap?.time??0;
 const actors=snap?.actors??[],summons=actors.filter(a=>a.team==='player'&&['summon','decoy'].includes(a.kind));const counts=Object.fromEntries([...new Set(summons.map(a=>a.skillId))].map(k=>[k,summons.filter(a=>a.skillId===k).length]));
 run.samples.push({t,wall:(Date.now()-start)/1000,counts,actualActors:summons.map(a=>({id:a.id,x:a.x,y:a.y,skillId:a.skillId,kind:a.kind,tier:a.tier})),hp:snap?.playerHp,enemyCount:actors.filter(a=>a.team==='enemy').length,boss:actors.some(a=>a.kind==='boss'),audio:s.audio&&{track:s.audio.trackId,state:s.audio.state,position:s.audio.position,metrics:s.audio.metrics},stats:s.stats&&{activeEffects:s.stats.activeEffects,proceduralCpuMs:s.stats.proceduralCpuMs}});
 if(summons.length>peak&&t>=2){peak=summons.length;firstPeakTime=t;await p.screenshot({path:path.join(out,'current-summon-peak.png')});run.peak={count:peak,t};}
 if(t>=2+viewportIndex*3&&viewportIndex<viewports.length){
 const [width,height]=viewports[viewportIndex++];await p.setViewportSize({width,height});await p.waitForTimeout(250);const q=await get();const file='current-battle-'+width+'x'+height+'.png';await p.screenshot({path:path.join(out,file)});
 const layout=await p.evaluate(()=>{const canvas=document.querySelector('#battle-authority-canvas');const r=canvas.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],canvas:{x:r.x,y:r.y,w:r.width,h:r.height},overflow:document.documentElement.scrollWidth>innerWidth,body:document.body.scrollHeight}});run.shots.push({file,t:q.snapshot?.time});run.layouts.push(layout);
 }
 if(s.done||t>=23&&viewportIndex===viewports.length)break;
 await p.waitForTimeout(400)
}
const finish=await get();run.last={t:finish.snapshot?.time,seed:finish.seed,observation:finish.activeObservation,done:finish.done,counts:finish.snapshot?.counts,hp:finish.snapshot?.playerHp,reason:finish.result?.reason,audio:finish.audio};await p.locator('#battle-live-exit').click().catch(()=>{});run.exitRunning=(await get()).running;run.storage=await p.evaluate(async()=>({dbs:(await indexedDB.databases()).map(x=>x.name),local:Object.keys(localStorage)}));
} finally {await c.close();}
} finally {await browser.close();server.close();fs.writeFileSync(path.join(out,'battle-browser.json'),JSON.stringify(report,null,2));}
})().catch(e=>{report.exception=e.stack;fs.writeFileSync(path.join(out,'battle-browser.json'),JSON.stringify(report,null,2));console.error(e);server.close();process.exitCode=1});
