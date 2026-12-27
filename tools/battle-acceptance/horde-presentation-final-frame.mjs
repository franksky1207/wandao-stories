// Targeted before/after actual authored WebP snapshot, using the same committed
// candidate authority trace. All referenced final frames explicitly decoded.
// Native NAPI Canvas2D, NOT a browser real-time or authority benchmark.
import fs from 'node:fs';import zlib from 'node:zlib';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL,fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas'),root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const before=process.argv[2]??'/tmp/horde-pre',trace=process.argv[3]??'/tmp/horde-av-trace-198-slice.json.gz',out=process.argv[4]??'/tmp/horde-presentation-last-frame';
fs.mkdirSync(out,{recursive:true});
const data=JSON.parse(zlib.gunzipSync(fs.readFileSync(trace))),manifest=JSON.parse(fs.readFileSync(root+'/assets/battle/effects/index.json')),battleIndex=new Map(JSON.parse(fs.readFileSync(root+'/assets/battle/battle-index.json')).assets.map(a=>[a.id,a]));
const bg=battleIndex.get('battle-background-'+String(Math.ceil(data.stage/10)).padStart(2,'0'));
const meta=a=>{const e=battleIndex.get(a.id==='player'?'battle-player-00-male':a.enemyId);if(!e)return {};let out={image:e.path,name:e.name,shadow:e.shadow,locomotion:e.locomotion,floatingOffset:e.floating_offset,mirrorAllowed:e.mirror_allowed};if(e.anchor&&e.width&&e.height)out.anchor={x:e.anchor.x/e.width,y:e.anchor.y/e.height};if(e.visible_bbox&&e.width&&e.height){const[x1,y1,x2,y2]=e.visible_bbox;out.visibleBounds={x:x1/e.width,y:y1/e.height,width:(x2-x1)/e.width,height:(y2-y1)/e.height};}return out;};
const summary=[];
for(const variant of ['before','after']){
 const rdir=variant==='before'?before:root;const imp=p=>import(pathToFileURL(rdir+p).href);const [{BattlePresentation},{createPresentationBridge},{profiles}]=await Promise.all([imp('/src/battle/presentation/renderer.mjs'),imp('/src/battle/runtime/presentation-bridge.mjs'),imp('/src/battle/presentation/fixtures.mjs')]);
 const canvas=createCanvas(640,640),renderer=new BattlePresentation(canvas,{autoStart:false,spriteBackend:'canvas2d',assetResolver:p=>loadImage(path.join(root,p)),shake:false,quality:'standard',damageMode:'merged'});renderer.setProfiles(profiles);
 renderer._requestFrame=()=>{};renderer.setVisualManifest(manifest);await renderer.preloadSceneAssets([bg.path,battleIndex.get('battle-player-00-male').path,...data.enemyIds.map(x=>battleIndex.get(x)?.path)].filter(Boolean));
 const realRender=renderer.render.bind(renderer);renderer.render=()=>{};const errs=[];let soundEvents=0;const bridge=createPresentationBridge({renderer,audio:{handleEvent(){soundEvents++;}},actorVisualResolver:meta,onError:e=>errs.push(String(e)),now:()=>0});bridge.beginBattle(data.stage%5?'general':'boss',{background:bg.path,snapshot:data.batches[0].snapshot});
 let prev=0;for(const q of data.batches){bridge.consume(q.events,q.snapshot,{realDeltaSeconds:Math.max(0,q.snapshot.time-prev)});prev=q.snapshot.time;}
 await Promise.resolve();
 const needed=new Map();for(const e of renderer.effects){if(e.ended)continue;for(const id of renderer._spriteIds(e)){const f=renderer._spriteFrame(e,id);if(f)needed.set(f.path,f);}}
 for(const asset of manifest.assets)if(asset.id.startsWith('fx-global-'))for(const f of asset.frames)needed.set(f.path,f);
 for(const f of needed.values()){const im=await loadImage(path.join(root,f.path));if(im.width!==f.width||im.height!==f.height)throw Error('source dimensions '+f.path);renderer.spriteFrames.set(f.path,im);}
 // Resolve actual persistent summon images from source, never draw placeholder.
 for(const a of renderer.actors.values())if(a.image&&!a._image)a._image=await loadImage(path.join(root,a.image));
 renderer.scene.backgroundImage=renderer.decodedSceneAssets.get(bg.path);const t=performance.now();realRender();const drawMs=performance.now()-t,stats=renderer.getStats(),status=bridge.getStatus();const file=path.join(out,variant+'.png');fs.writeFileSync(file,canvas.toBuffer('image/png'));
 summary.push({variant,scope:'same final committed point; exact current authored frames predecoded. Not real-time benchmark',consumed:status.stats.consumed,visualEvents:status.stats.visualEvents,soundEvents,activeEffects:stats.activeEffects,errors:errs,legacy:stats.legacyRendered,realSprites:stats.spriteRendered,pending:stats.spritePending,drawMs,frames:needed.size,decodedBytes:[...needed.values()].reduce((s,f)=>s+f.width*f.height*4,0),statusMarkers:renderer.effects.filter(x=>x.statusMarker).length,slowVisualEffects:renderer.effects.filter(x=>x.type==='control'&&x.effectId==='03D').length,statusVisualRefreshes:stats.statusVisualRefreshes,denseVisualMerges:stats.denseVisualMerges,pngSHA:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')});
 bridge.dispose();
}
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({traceSHA:crypto.createHash('sha256').update(fs.readFileSync(trace)).digest('hex'),configSHA:data.configSHA,encounterSHA:data.encounterSHA,playerSHA:data.playerSHA,summary},null,2));console.log(summary);
if(summary.some(x=>x.errors.length||x.legacy)||summary[0].consumed!==summary[1].consumed||summary[0].visualEvents!==summary[1].visualEvents||summary[0].soundEvents!==summary[1].soundEvents)process.exitCode=1;
