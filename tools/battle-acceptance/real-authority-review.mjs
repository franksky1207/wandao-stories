import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {catalog,modelFingerprint,sourceFingerprint} from '../../src/battle/engine/catalog.mjs';
import {prepareDebugBattle} from '../../src/battle/engine/battle-gate.mjs';
import {createBattleSession} from '../../src/battle/engine/model.mjs';
import {createPresentationBridge,authorityGeometry} from '../../src/battle/runtime/presentation-bridge.mjs';
import {BattlePresentation} from '../../src/battle/presentation/renderer.mjs';
import {profiles} from '../../src/battle/presentation/compiler.mjs';
import {FORMAL_AUDIO_MAP} from '../../src/audio/formal-audio-map.generated.mjs';
import {mapBattleAudioEvent} from '../../src/audio/audio-engine.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
const repo=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'),output=path.resolve(process.argv[2]??path.join(repo,'research/art/battle-8-followup/render-temp'));fs.mkdirSync(output,{recursive:true});const assets=JSON.parse(fs.readFileSync(new URL('../../assets/battle/battle-index.json',import.meta.url))).assets,byId=new Map(assets.map(a=>[a.id,a])),sg=JSON.parse(fs.readFileSync(new URL('../../assets/sound-effects/sound-index.json',import.meta.url))).sounds;
const expected=[...catalog.skills.map(s=>s.id+'-'+['I','II','III','IV'][s.tier-1]),...catalog.items.map(i=>i.id)];
assert.equal(expected.length,296);assert.equal(new Set(expected).size,296);assert.equal(Object.keys(FORMAL_AUDIO_MAP).length,296);
for(const id of expected){assert.ok(profiles.find(p=>p.id===id),id);assert.ok(FORMAL_AUDIO_MAP[id],id);for(const b of [...FORMAL_AUDIO_MAP[id].cast,...FORMAL_AUDIO_MAP[id].segments.flatMap(s=>s[3]),...FORMAL_AUDIO_MAP[id].sequence.flatMap(s=>s[1])])for(const f of b[2])assert.ok(sg.find(s=>s.id===f),id+' '+f)}
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),fileCheck=new Map();
const assetResolver=async input=>{if(fileCheck.has(input))return fileCheck.get(input);const record=assets.find(a=>a.path===input);assert.ok(record,input);const b=fs.readFileSync(path.join(repo,input));assert.equal(sha(b),record.sha256);const image=await loadImage(b);fileCheck.set(input,image);return image;};
const rows=[];
const tests=[{stage:198,profileId:'starter'},{stage:35,profileId:'balanced'},{stage:1,profileId:'starter'},{stage:5,profileId:'balanced'},{stage:5,profileId:'summon'},{stage:5,profileId:'dot'},{stage:5,profileId:'direct'},{stage:1,profileId:'direct',enemyConfig:{enabled:true,enemyId:'battle-enemy-40',overrides:[{enemyId:'battle-enemy-40',skills:['07A-IV','18B-III'],items:[]}]}}];
const count=(a,k)=>a.reduce((o,x)=>(o[x[k]??'none']=(o[x[k]??'none']??0)+1,o),{});
for(let n=0;n<tests.length;n++){
 const args={...tests[n],seed:42};const s=createBattleSession(prepareDebugBattle(args));const c=createCanvas(360,360),r=new BattlePresentation(c,{autoStart:false,shake:false,assetResolver});r.setProfiles(profiles);
 let errs=[],aEvents=[],audio=[],terminal=[],vEvents=[],rawEvents=[],t=0;const push=r.push.bind(r);r.push=e=>{vEvents.push(e);return push(e)};
 const b=createPresentationBridge({renderer:r,actorVisualResolver:a=>{const q=byId.get(a.kind==='player'?'battle-player-00-male':a.enemyId);if(!q)return {};const o={image:q.path,name:q.name,shadow:q.shadow,locomotion:q.locomotion,mirrorAllowed:q.mirror_allowed};if(q.anchor&&q.width&&q.height)o.anchor={x:q.anchor.x/q.width,y:q.anchor.y/q.height};if(q.visible_bbox&&q.width&&q.height){const [x1,y1,x2,y2]=q.visible_bbox;o.visibleBounds={x:x1/q.width,y:y1/q.height,width:(x2-x1)/q.width,height:(y2-y1)/q.height};}return o;},audio:{beginBattle(){},handleEvent(e){aEvents.push(e);const m=mapBattleAudioEvent(e);if(m)audio.push({...m,type:e.type,targetKind:e.targetKind,targetTeam:e.targetTeam,effectId:e.effectId});},finishBattle(o){terminal.push(o)},stop(){}},onError:e=>errs.push(e.stack??String(e)),now:()=>0});
 const background=assets.find(a=>a.type==='background')?.path;b.beginBattle(args.stage%5===0?'boss':'general',{background,snapshot:s.snapshot()});
 await Promise.all(r.images.values()); await new Promise(resolve=>setImmediate(resolve));let start=performance.now(),samples=[];
 while(!s.done&&t<22){t+=.20;s.advanceTo(t);const e=s.drainEvents();rawEvents.push(...e);b.consume(e,s.snapshot(),{realDeltaSeconds:.20});await Promise.all(r.images.values());await new Promise(resolve=>setImmediate(resolve));if(Math.round(t*5)%20===0){await Promise.all(r.images.values());r.render();let fn='scene-'+n+'-'+Math.round(t)+'.png';fs.writeFileSync(path.join(output,fn),c.toBuffer('image/png'));samples.push({time:s.snapshot().time,fn,sha:sha(c.toBuffer('image/png'))});}}
 await Promise.all(r.images.values());await new Promise(resolve=>setImmediate(resolve));r.render();const finalName='scene-'+n+'-final.png';fs.writeFileSync(path.join(output,finalName),c.toBuffer('image/png'));samples.push({time:s.snapshot().time,fn:finalName,sha:sha(c.toBuffer('image/png'))});const stats=b.getStatus();const damage=rawEvents.filter(e=>e.type==='hit'&&e.actual>0&&e.accepted!==false);const heals=rawEvents.filter(e=>e.type==='heal'&&e.actual>0&&e.accepted!==false);
 let row={args,time:s.snapshot().time,wallMs:performance.now()-start,outcome:s.snapshot().outcome,raw:count(rawEvents,'type'),visual:count(vEvents,'type'),audio:count(audio,'family'),audioTypes:count(audio,'type'),rawDamage:damage.length,visualDamage:vEvents.filter(e=>e.type==='hit').length,rawHeals:heals.length,visualHeals:vEvents.filter(e=>e.type==='heal').length,casts:[...new Set(vEvents.filter(e=>e.type==='cast').map(e=>e.effectId))],terminal,playerDeathAudio:audio.filter(x=>x.type==='death'&&x.targetTeam==='player'),allDeathAudio:audio.filter(x=>x.type==='death'),controls:count(vEvents.filter(e=>e.type==='control'),'accepted'),samples,stats,errs,missingGeometry:rawEvents.filter(e=>e.type==='segment'&&!authorityGeometry(e.geometry).length),itemEffects:[...new Set(vEvents.map(e=>e.itemId).filter(Boolean))]};
 assert.equal(row.rawDamage,row.visualDamage);assert.equal(row.rawHeals,row.visualHeals);assert.equal(errs.length,0);
 rows.push(row);b.dispose();s.dispose();
}
fs.writeFileSync(path.join(output,'real-authority-review.json'),JSON.stringify({scope:'actual new-authority best-effort 22s cap per legal stage case; Canvas and audio event mapping not human listening/browser',sourceFingerprint,modelFingerprint:modelFingerprint(),all296:expected.length,profileCount:profiles.length,verifiedImageCount:fileCheck.size,rows},null,2));console.log(rows.map(r=>({args:r.args,time:r.time,raw:r.raw,visual:r.visual,audio:r.audio,terminal:r.terminal,playerDeathAudio:r.playerDeathAudio,controls:r.controls,errors:r.errs.length,geom:r.stats.stats.geometryUnavailable})));
