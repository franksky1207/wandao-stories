const {chromium}=require('playwright');const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{
 const base=process.argv[2]||'http://127.0.0.1:8768/',out=process.argv[3]||'/tmp/audio-formal-browser.json';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/wan-chromium/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(base);
  const data=await page.evaluate(async base=>{
   const read=async p=>{const r=await fetch(base+p);if(!r.ok)throw Error(p+' '+r.status);return r.json()};
   const musicIndex=await read('assets/music/music-index.json'),soundIndex=await read('assets/sound-effects/sound-index.json');
   const {createAudioEngine}=await import(base+'src/audio/audio-engine.mjs');
   const require=(x,m)=>{if(!x)throw Error(m)},wait=ms=>new Promise(r=>setTimeout(r,ms));
   const ctx=new AudioContext();await ctx.resume();
   const sounds=new Map(),decode=[];for(const s of soundIndex.sounds){const r=await fetch(base+s.path);require(r.ok,s.path);const b=await ctx.decodeAudioData(await r.arrayBuffer());sounds.set(s.id,b);decode.push({id:s.id,duration:b.duration,length:b.length,channels:b.numberOfChannels,sampleRate:b.sampleRate})}
   require(sounds.size===123,'123 decode');
   const engine=createAudioEngine({musicIndex,soundIndex,assetBase:base,contextFactory:()=>ctx,random:()=>0,voiceLimit:16});
   require(await engine.unlock(),'unlock');let audition=0;
   for(const s of soundIndex.sounds){engine.stop();require(await engine.playEffect(s.id,{audition:true}),'play '+s.id);require(engine.getStatus().activeVoices===1,'one voice '+s.id);audition++}
   const terminal=[];const events=(speed)=>[...Array.from({length:180},(_,i)=>({type:'hit',effectId:['01A-IV','07B-IV','10A-IV','20A-IV'][i%4],segmentIndex:0,amount:10,eventId:'hit-'+speed+'-'+i,team:i%3?'player':'enemy',targetKind:'enemy',targetTeam:'enemy'})),{type:'control',effectId:'12A-IV',accepted:true,segmentIndex:0,eventId:'ctrl-'+speed},{type:'heal',effectId:'09A-IV',segmentIndex:1,amount:20,eventId:'heal-'+speed}];
   for(const [speed,result] of [[1,'win'],[2,'loss'],[3,'win'],[4,'loss']]){
    engine.stop();require(await engine.beginBattle(speed%2?'general':'boss'),'BGM begin');engine.setSpeed(speed);
    const p=engine.getStatus().position;await wait(160);const positionDelta=engine.getStatus().position-p;
    await Promise.all(events(speed).map(e=>engine.handleEvent(e)));const prior=engine.getStatus();
    require(prior.activeVoices<=16,'voice cap');require(await engine.finishBattle(result),'terminal '+result);const after=engine.getStatus();
    require(after.activeVoices===1&&after.trackId===null,'terminal bus only');require(await engine.finishBattle(result)===false,'duplicate terminal');require(engine.handleEvent({type:'hit',amount:8,eventId:'late-'+speed})===false,'late event blocked');
    require(positionDelta>.02&&positionDelta<.6,'BGM not sped');
    terminal.push({speed,result,positionDelta,voicesBefore:prior.activeVoices,voicesAfter:after.activeVoices,metrics:after.metrics});engine.stop();require(engine.getStatus().activeVoices===0,'stop');
   }
   await engine.beginBattle('general');engine.pause();require(engine.handleEvent({type:'bossEnter',eventId:'paused'})===false,'paused blocked');await engine.resume();require(await engine.handleEvent({type:'bossEnter',eventId:'resume'}),'resume event');
   engine.setMuted(true);require(!await engine.finishBattle('win'),'muted victory suppressed');engine.setMuted(false);engine.stop();await engine.beginBattle('general');engine.setSfxVolume(0);require(!await engine.finishBattle('loss'),'zero volume');
   // Actual approved local BGM with 16 simultaneously scheduled material cues, terminal fade and clearance.
   const mixes=[];
   for(const category of ['battle-general','battle-boss']){
    const t=musicIndex.tracks.find(x=>musicIndex.pools[category].includes(x.id)),part=t.playback.loop,r=await fetch(base+part.path);require(r.ok,'bgm local');const bgm=await ctx.decodeAudioData(await r.arrayBuffer());
    for(const id of ['G04','G05'])for(const speed of [1,4]){
     const oc=new OfflineAudioContext(1,44100*3,44100),limiter=oc.createDynamicsCompressor();limiter.threshold.value=-7;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.12;limiter.connect(oc.destination);
     const mg=oc.createGain();mg.gain.setValueAtTime(.7,0);mg.gain.setTargetAtTime(0,.55,.022);mg.connect(limiter);
     const ms=oc.createBufferSource();ms.buffer=bgm;ms.connect(mg);ms.start(0,Math.min(part.startSeconds??0,bgm.duration-3));ms.stop(.67);
     const sg=oc.createGain();sg.gain.value=.75*.40*.43;sg.connect(limiter);
     const dense=['P-S01-b','P-S02-b','AV-ICE-IMPACT','AV-WATER-IMPACT','AV-COPPER-HEAVY','AV-BEAST-BITE','AV-COPPER-HIT','AV-CLOTH-WHIP'];
     for(let j=0;j<16;j++){const x=oc.createBufferSource();x.buffer=sounds.get(dense[j%dense.length]);x.connect(sg);x.start(j*.025/speed);x.stop(.55)}
     const tg=oc.createGain();tg.gain.value=.75*.92;tg.connect(limiter);const cue=oc.createBufferSource();cue.buffer=sounds.get(id);cue.connect(tg);cue.start(.55);
     const b=await oc.startRendering(),x=b.getChannelData(0);let peak=0,clipped=0;for(const v of x){peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>=1)clipped++}
     require(clipped===0,'no clipping');mixes.push({track:t.id,terminal:id,speed,peak,clipped});
    }
   }
   await engine.dispose();return {ok:true,browser:navigator.userAgent,scope:'實際Chromium Web Audio播放、PCM合成輸出；主觀音色/疲勞或手機真機仍未驗。',decode,audition,terminal,mixes,contextClosed:ctx.state==='closed'}
  },base);
  assert.equal(errors.length,0);fs.writeFileSync(out,JSON.stringify({...data,pageErrors:errors},null,2)+'\n');console.log(JSON.stringify({decode:data.decode.length,audition:data.audition,mixes:data.mixes,terminal:data.terminal.map(t=>[t.speed,t.voicesBefore,t.voicesAfter,t.metrics.failed]),closed:data.contextClosed}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
