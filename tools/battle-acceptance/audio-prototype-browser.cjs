const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
const base=process.argv[2]||'http://127.0.0.1:8773/';
const out=process.argv[3]||'/tmp/audio-prototype-browser.json';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.goto(base);
 const result=await page.evaluate(async base=>{
  const req=async u=>{const r=await fetch(base+u); if(!r.ok) throw Error(u+' '+r.status);return r.json()};
  const orig=await req('assets/sound-effects/sound-index.json');
  const proto=await req('assets/sound-effects/prototype/prototype-index.json');
  const music=await req('assets/music/music-index.json');
  const {createAudioEngine}=await import(base+'src/audio/audio-engine.mjs');
  const soundIndex={sounds:[...orig.sounds,...proto.sounds]};
  const ctx=new AudioContext();await ctx.resume();
  const clips=[];
  for(const s of soundIndex.sounds){
   const r=await fetch(base+s.path);if(!r.ok)throw Error(s.path+' '+r.status);
   const b=await ctx.decodeAudioData(await r.arrayBuffer());if(!b.length||!Number.isFinite(b.duration))throw Error('decode '+s.id);
   clips.push({id:s.id,seconds:b.duration,channels:b.numberOfChannels,sampleRate:b.sampleRate});
  }
  const samples={}; for(const id of ['G04','G05','P-G04','P-G05','P-S01-a','P-S02-a','P-S08-a','P-S10-a','P-S17-a']){
   const r=await fetch(base+soundIndex.sounds.find(s=>s.id===id).path);samples[id]=await ctx.decodeAudioData(await r.arrayBuffer());
  }
  const require=(v,m)=>{if(!v)throw Error(m)};
  const e=createAudioEngine({musicIndex:music,soundIndex,prototypeProfile:proto.profile,assetBase:base,contextFactory:()=>ctx,random:()=>0,voiceLimit:12});
  const wait=m=>new Promise(r=>setTimeout(r,m));
  require(await e.unlock(),'unlock');
  // Direct candidate/old audition across every pair; clear voices between explicit comparisons.
  let comparisons=0;for(const p of proto.pairs){for(const c of [p.old,p.candidate]){e.stop();require(await e.playEffect(c.id,{audition:true,auditionGain:c.auditionGain}),'audition '+c.id);require(e.getStatus().activeVoices===1,'one voice '+c.id);comparisons++}}
  e.stop();
  const terminal=[];
  for(const [speed,result] of [[1,'win'],[2,'loss'],[3,'win'],[4,'loss']]){
   require(await e.beginBattle(speed%2?'general':'boss'),'BGM begin');
   e.setSpeed(speed);const before=e.getStatus().position; await wait(120);const delta=e.getStatus().position-before;
   const events=Array.from({length:80},(_,i)=>({type:'hit',amount:7,accepted:true,targetKind:'enemy',targetTeam:'enemy',effectId:i%2?'01A-IV':'07A-IV',team:'player',point:{x:(i%5)/5,y:(i%7)/7},eventId:'hit-'+speed+'-'+i}));
   await Promise.all(events.map(x=>e.handleEvent(x))); const prior=e.getStatus();
   require(await e.finishBattle(result),'finish '+result); const after=e.getStatus();
   require(after.activeVoices===1&&after.trackId===null,'terminal one voice, track cleared');
   require(e.handleEvent({type:'death',targetTeam:'enemy',targetKind:'enemy',eventId:'late-'+speed})===false,'late blocked');
   const positionDelta=delta;require(positionDelta>.02&&positionDelta<.5,'BGM unaffected');
   terminal.push({speed,result,positionDelta,voicesBefore:prior.activeVoices,voicesAfter:after.activeVoices,metrics:after.metrics});
   e.stop();require(e.getStatus().activeVoices===0,'stop clears');
  }
  await e.beginBattle('general');e.setMuted(true);require(!(await e.finishBattle('win')),'mute suppresses terminal');
  e.setMuted(false);e.setSfxVolume(0);require(!(await e.finishBattle('loss')),'zero slider');
  // Offline mix both terminal and ordinary high density: output numeric, never judged subjective quality.
  const offs=[];
  for(const id of ['G04','G05','P-G04','P-G05']){
   const oc=new OfflineAudioContext(1,44100*3,44100);const gain=oc.createGain();gain.gain.value=.92;
   gain.connect(oc.destination);const src=oc.createBufferSource();src.buffer=samples[id];src.connect(gain);src.start();
   const b=await oc.startRendering();const x=b.getChannelData(0);let peak=0,clipped=0;for(let i=0;i<x.length;i++){peak=Math.max(peak,Math.abs(x[i]));if(Math.abs(x[i])>=1)clipped++}
   require(clipped===0,'terminal clip '+id);offs.push({id,peak,clipped});
  }
  const mixes=[];
  // Reproduce the existing bus gains and terminal transition on authorized local BGM buffers.
  for(const track of [music.tracks.find(x=>x.category==='general'),music.tracks.find(x=>x.category==='boss')]){
   const part=track.playback.loop;const resp=await fetch(base+part.path);
   const bgm=await ctx.decodeAudioData(await resp.arrayBuffer());
   for(const id of ['G04','G05','P-G04','P-G05']){
    const oc=new OfflineAudioContext(1,44100*3,44100);
    const limiter=oc.createDynamicsCompressor();limiter.threshold.value=-7;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.12;limiter.connect(oc.destination);
    const mg=oc.createGain();mg.gain.setValueAtTime(.7,0);mg.gain.setTargetAtTime(0,.55,.022);mg.connect(limiter);
    const ms=oc.createBufferSource();ms.buffer=bgm;ms.connect(mg);ms.start(0,Math.min(part.startSeconds??0,bgm.duration-3));ms.stop(.67);
    const sg=oc.createGain();sg.gain.value=.75*.40*.43;sg.connect(limiter);
    for(let j=0;j<10;j++){const x=oc.createBufferSource();x.buffer=samples[['P-S02-a','P-S08-a','P-S10-a'][j%3]];x.connect(sg);x.start(j*.04);x.stop(.55)}
    const tg=oc.createGain();tg.gain.value=.75*.92;tg.connect(limiter);const t=oc.createBufferSource();t.buffer=samples[id];t.connect(tg);t.start(.55);
    const mix=(await oc.startRendering()).getChannelData(0);let peak=0,clipped=0,after=0,count=0;for(let i=0;i<mix.length;i++){peak=Math.max(peak,Math.abs(mix[i]));if(Math.abs(mix[i])>=1)clipped++;if(i>=.7*44100&&i<Math.min(mix.length,(.55+samples[id].duration)*44100)){after+=mix[i]*mix[i];count++}}
    require(clipped===0,'mix clipped '+id);mixes.push({track:track.id,cue:id,peak,clipped,terminalAfterFadeRms:Math.sqrt(after/Math.max(1,count))});
   }
  }
  await e.dispose();
  return {browser:navigator.userAgent,viewport:{width:390,height:844},scope:'實際Chromium WebAudio解碼與播放狀態／離線PCM；不是人耳試聽或手機真機',decodeCount:clips.length,decode:clips,comparisons,terminal,offlineTerminal:offs,offlineBattleMix:mixes,contextClosed:ctx.state==='closed',ok:true};
 },base);
 assert.equal(result.decodeCount,84);assert.equal(result.comparisons,84);assert.ok(result.contextClosed);
 fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({ok:result.ok,decode:result.decodeCount,comparisons:result.comparisons,terminal:result.terminal,offline:result.offlineTerminal},null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
