// Legal quick research ownership (no persistence), observe committed actual boss entry and cue density.
// No audio playback, no modification of model, no result/reward write.
import {mkdirSync,writeFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=process.env.U2_D_OUT||fileURLToPath(new URL('../evidence/',import.meta.url));mkdirSync(out,{recursive:true});
const mod=p=>import(pathToFileURL(path.join(root,p)).href);
const {HORDE_QUICK_PROFILES}=await mod('web/development-center/horde-profiles.mjs');
const {prepareDebugBattle,validateDebugBuild}=await mod('src/battle/engine/battle-gate.mjs');
const {createBattleSession}=await mod('src/battle/engine/model.mjs');
const {createPresentationBridge}=await mod('src/battle/runtime/presentation-bridge.mjs');
const {mapFormalAudioEvent}=await mod('src/audio/formal-event-audio.mjs');
const profile=HORDE_QUICK_PROFILES.profiles['5'],validation=validateDebugBuild(profile.player);
if(!validation.ok||!validation.eligible)throw Error('quick profile rejected');
const s=createBattleSession({...prepareDebugBattle({player:profile.player,stage:5,seed:profile.seed,step:profile.step}),emitEvents:true});
const hash=createHash('sha256'),cueKinds={},perSecond={},important=[],sampled=[],rawAudio=[];
let cues=0,eventsNum=0,peak=0,firstBoss=null;
const renderer={actors:new Map(),setScene(){},clear(){this.actors.clear()},stop(){},setSpeed(){},update(){},pushCommitted(){},render(){}};
const audio={beginBattle(){},stop(){},handleCommittedEvent(e){
 const mapped=mapFormalAudioEvent(e);for(const c of mapped){cues++;const k=c.id+'|'+c.priority;cueKinds[k]=(cueKinds[k]??0)+1;let sec=Math.floor(e.t);perSecond[sec]=(perSecond[sec]??0)+1;peak=Math.max(peak,perSecond[sec]);if(c.priority===0&&important.length<40)important.push({t:e.t,cue:c.id,type:e.type,target:e.targetId})}
 rawAudio.push({t:e.t,type:e.type,source:e.sourceId,kind:e.kind,effectId:e.effectId,priority:mapped.map(x=>x.priority),cues:mapped.map(x=>x.id)});
}};
const bridge=createPresentationBridge({renderer,audio,actorVisualResolver:()=>({})});bridge.beginBattle('boss',{snapshot:s.snapshot()});
for(let j=0;j<=34/.1&&!s.done;j++){s.advanceTo(j*.1);let snap=s.snapshot(),events=s.drainEvents(),serial=JSON.stringify({snap,events});hash.update(serial);eventsNum+=events.length;bridge.consume(events,snap,{realDeltaSeconds:.1});
 const b=snap.actors.find(a=>a.kind==='boss'&&a.hp>0);if(b&&firstBoss===null){firstBoss=snap.time;sampled.push({name:'boss-entry',snapshot:snap,events:events.filter(e=>e.type==='spawn'||e.type==='root').slice(0,20)});}if(b&&firstBoss!==null&&snap.time>=firstBoss+2&&sampled.length===1)sampled.push({name:'boss-live',snapshot:snap,events:events.filter(e=>e.type==='hit'||e.type==='segment').slice(0,30)});
 if(serial!==JSON.stringify({snap,events}))throw Error('authority changed');
}
const outData={scope:'same formal 5 roster and verified quick legal profile, Node 0.1s readbacks not browser play; mapper observed via actual bridge, no playback/delivery guarantee. Existing headless browser ran to 6.54s before crash.',stage:5,seed:profile.seed,t:s.time,partial:!s.done,firstBoss,eventsNum,cues,cueKinds,perSecond,peakPerSecond:peak,important,readbackDigest:hash.digest('hex'),bridge:bridge.getStatus(),shots:sampled};
writeFileSync(path.join(out,'boss-cues.json'),JSON.stringify(outData,null,2));console.log(JSON.stringify({...outData,shots:sampled.map(x=>({name:x.name,t:x.snapshot.time,boss:x.snapshot.actors.find(a=>a.kind==='boss')}))}));bridge.dispose({destroyRenderer:false});s.dispose();
