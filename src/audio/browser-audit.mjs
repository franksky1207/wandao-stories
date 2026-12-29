// One on-demand diagnostic, invoked only from the workshop's explicit test button.
import {createAudioEngine} from './audio-engine.mjs';
import {sharedAudioManager} from './shared-audio-manager.mjs';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const requireResult=(condition,label)=>{if(!condition)throw new Error(label)};
export async function runAudioBrowserAudit({musicIndex,soundIndex,assetBase='',assetURL,signal}){
 const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
 const Offline=globalThis.OfflineAudioContext??globalThis.webkitOfflineAudioContext;
 if(!Audio||!Offline)throw new Error('此瀏覽器缺少 Web Audio／OfflineAudioContext');
 const manager=sharedAudioManager(),lease=manager.acquire({ownerId:'audio-audit-decode'});
 const ctx=lease.getContext(),engine=createAudioEngine({musicIndex,soundIndex,assetBase,assetURL,manager,ownerId:'audio-browser-audit',random:()=>0,voiceLimit:16});
 const cancel=()=>{void engine.dispose();void lease.release()};
 const check=()=>requireResult(!signal?.aborted,'驗收已取消');
 signal?.addEventListener?.('abort',cancel,{once:true});
 const url=p=>assetURL?assetURL(p):assetBase?new URL(p,assetBase.endsWith('/')?assetBase:assetBase+'/').href:p;
 const result={browser:navigator.userAgent,scope:'真瀏覽器自動驗收；未做主觀聽感或Safari實體裝置驗收',decodeCount:0,passes:[]};
 try {
  check();requireResult(await engine.unlock(),'手勢內啟動失敗');check();result.passes.push('手勢解鎖');
  requireResult(await engine.playTrack('bgm-battle-general-03'),'N03原始前奏／循環解碼');await wait(140);
  engine.pause();let p=engine.getStatus().position;await wait(140);requireResult(Math.abs(engine.getStatus().position-p)<.01,'暫停漂移');await engine.resume();
  engine.seek(1.55);await wait(300);result.n03Crossed=engine.getStatus().position;requireResult(result.n03Crossed>1.63,'前奏時間未跨至循環');engine.setSpeed(4);const pos=engine.getStatus().position;await wait(220);result.rateDelta=engine.getStatus().position-pos;requireResult(result.rateDelta>.08&&result.rateDelta<.5,'音樂隨倍速改變');result.passes.push('N03前奏→循環、暫停／恢復、4×音樂正常速度');
  engine.stop();requireResult(await engine.beginBattle('boss'),'Boss選池載入');requireResult(engine.getStatus().trackId==='bgm-battle-boss-01','Boss池不符');await engine.handleEvent({type:'bossEnter',rootId:'audit-boss',t:0});requireResult(engine.getStatus().trackId==='bgm-battle-boss-01','真登場事件不應轉曲');result.passes.push('Boss入場池、登場不轉曲');
  const buffs=[];
  for(let i=0;i<soundIndex.sounds.length;i+=8){
   check();const chunk=soundIndex.sounds.slice(i,i+8);const b=await Promise.all(chunk.map(s=>lease.decode(url(s.path),{signal,kind:'sfx'})));buffs.push(...b)
  }
  result.decodeCount=buffs.length;requireResult(buffs.length===123,'123正式音效未全解碼');result.passes.push('123音效真AudioContext解碼');
  check();const off=new Offline(1,44100,44100),comp=off.createDynamicsCompressor();comp.threshold.value=-7;comp.knee.value=3;comp.ratio.value=12;comp.attack.value=.003;comp.release.value=.12;comp.connect(off.destination);const gain=off.createGain();gain.gain.value=.4;gain.connect(comp);
  for(let i=0;i<16;i++){const v=off.createGain(),s=off.createBufferSource();s.buffer=buffs[i];v.gain.value=.43;s.connect(v);v.connect(gain);s.start(0)}
  const mix=await off.startRendering();check();result.offlineMixedPeak=mix.getChannelData(0).reduce((m,x)=>Math.max(m,Math.abs(x)),0);requireResult(result.offlineMixedPeak<1,'混合聲波削波');
  await Promise.all(Array.from({length:180},(_,i)=>engine.playEffect(soundIndex.sounds[i%soundIndex.sounds.length].id,{priority:2,mergeKey:'stress'+(i%12)})));
  await engine.playEffect('G03',{priority:0});let stress=engine.getStatus();requireResult(stress.activeVoices<=16,'限流超標');requireResult(stress.metrics.ducking,'重要提示未壓低BGM');result.stress=stress.metrics;result.activeVoices=stress.activeVoices;result.passes.push('高密度合併／限流、重要提示 duck、離線混音不削波');
  const beforeTerminal=engine.getStatus().metrics.played;
  requireResult(await engine.finishBattle('win'),'勝利提示未播放');let terminal=engine.getStatus();
  requireResult(terminal.activeVoices===1&&terminal.trackId===null&&terminal.metrics.played===beforeTerminal+1,'勝利結算未清音或被遮蔽');
  const afterTerminal=terminal.metrics.played;await engine.handleEvent({type:'death',targetTeam:'enemy',targetKind:'enemy',eventId:'late-death'});requireResult(engine.getStatus().metrics.played===afterTerminal,'結算後晚到戰鬥事件不應播音');
  result.terminalWin=terminal.metrics;requireResult(await engine.beginBattle('general'),'結算後重試未開始新曲');engine.setSpeed(3);
  requireResult(await engine.finishBattle('loss'),'失敗提示未播放');requireResult(engine.getStatus().activeVoices===1&&engine.getStatus().trackId===null,'失敗提示不是唯一有效音槽');
  result.terminalLoss=engine.getStatus().metrics;
  await wait(250);engine.stop();requireResult(engine.getStatus().activeVoices===0,'退出音效尾音未清理');result.passes.push('3×／4×隔離結算、最高優先結算、遲到事件拒播、重試／退出清理');result.ok=true;
 }catch(e){result.ok=false;result.error=String(e.message??e)}
 finally{signal?.removeEventListener?.('abort',cancel);await engine.dispose();await lease.release();result.contextClosed=ctx.state==='closed';result.sharedRuntime=manager.getStatus();result.auditOwnersReleased=!result.sharedRuntime.owners.some(id=>id==='audio-audit-decode'||id==='audio-browser-audit')}
 return result;
}
