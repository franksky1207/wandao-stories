const {chromium}=require('playwright'); const fs=require('fs');const http=require('http');const path=require('path');const assert=require('assert/strict');
// Usage: node independent-audio-browser.cjs <baseline checkout> <current checkout> <output JSON>; CHROME_BIN optional.
const before=path.resolve(process.argv[2]),after=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]);
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://localhost').pathname;if(p==='/'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated audio audit</title>')}
 let root=p.startsWith('/before/')?before:after;
 if(p.startsWith('/asset/'))p=p.slice(7);
 else {p=p.replace(/^\/(before|after)\//,'');}
 let f=path.join(root,p);try{if(f.endsWith('.mjs'))res.setHeader('content-type','application/javascript');else if(f.endsWith('.json'))res.setHeader('content-type','application/json');else res.setHeader('content-type','application/octet-stream');fs.createReadStream(f).on('error',()=>{res.statusCode=404;res.end()}).pipe(res)}catch{res.statusCode=404;res.end()}
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
let b=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const results={};
try{for(const variant of ['before','after']){
 const page=await b.newPage();await page.goto('http://127.0.0.1:'+port+'/');let errs=[];page.on('pageerror',e=>errs.push(String(e)));
 results[variant]=await page.evaluate(async variant=>{
  const idx=async p=>(await fetch('/asset/'+p)).json(),musicIndex=await idx('assets/music/music-index.json'),soundIndex=await idx('assets/sound-effects/sound-index.json');
  const {createAudioEngine,mapBattleAudioEvent}=await import('/'+variant+'/src/audio/audio-engine.mjs');
  const wait=ms=>new Promise(r=>setTimeout(r,ms));const ctx=new AudioContext();
  const e=createAudioEngine({musicIndex,soundIndex,assetBase:location.origin+'/asset/',contextFactory:()=>ctx,random:()=>0,voiceLimit:24,settings:{musicVolume:.7,sfxVolume:.35}});
  await e.unlock();await e.beginBattle('general');
  const routeChecks={regen:mapBattleAudioEvent({type:'heal',source:'regen',amount:10}),active:mapBattleAudioEvent({type:'heal',effectId:'09A-IV',segmentIndex:1,amount:10}),boss:mapBattleAudioEvent({type:'bossEnter',eventId:'boss'})};
  let seq=0,samples=[],start=performance.now();for(let i=0;i<80;i++){
   const rows=[...Array.from({length:10},(_,j)=>({type:'heal',source:'regen',amount:1,targetId:'player'})),...Array.from({length:8},(_,j)=>({type:'control',effectId:'03D',kind:'slow',accepted:true,targetId:'e'+j,rootId:'slow'})),...Array.from({length:12},(_,j)=>({type:'hit',effectId:['01A-IV','07B-IV','10A-IV','20A-IV'][j%4],segmentIndex:0,amount:8,maxHp:1000,targetKind:'enemy',targetId:'t'+j,family:j%2?'P':'T'})),...(i%10===0?[{type:'heal',effectId:'09A-IV',segmentIndex:1,amount:15,targetId:'player'}]:[]),...(i%17===0?[{type:'death',targetKind:'enemy',targetId:'d'+i}]:[]),...(i===10?[{type:'bossEnter',targetKind:'boss'}]:[])].map(x=>({...x,eventId:'s'+seq++,team:'player',t:i*.1}));
   await Promise.all(rows.map(x=>e.handleEvent(x)));
   const s=e.getStatus();samples.push({voices:s.activeVoices,ducking:s.metrics.ducking});
   await wait(Math.max(0,start+(i+1)*100-performance.now()));
  }
  const result={routeChecks,requests:e.getStatus().metrics,duckSamples:samples.filter(x=>x.ducking).length,totalSamples:samples.length,elapsedMs:performance.now()-start};
  e.setSfxVolume(0);result.zeroVoices=e.getStatus().activeVoices;result.zeroCue=await e.playEffect('G03',{priority:0});
  e.setSfxVolume(.35);e.setMuted(true);result.mutedCue=await e.playEffect('G03',{priority:0});result.mutedVolumes=[e.getStatus().musicVolume,e.getStatus().sfxVolume];
  e.setMuted(false);result.unmutedCue=await e.playEffect('G03',{priority:0});
  result.finish=await e.finishBattle('win');e.stop();result.stopVoices=e.getStatus().activeVoices;await e.dispose();result.contextState=ctx.state;return result
 },variant);
 results[variant].pageErrors=errs;await page.close();
}
fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
