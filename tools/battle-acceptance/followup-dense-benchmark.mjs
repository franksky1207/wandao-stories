import fs from 'node:fs';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const here=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const [checkout=here,speedArg='3',drawArg='sampled',output='dense-fresh.json']=process.argv.slice(2),root=path.resolve(checkout),speed=Number(speedArg),draw=drawArg!=='false',sampled=drawArg==='sampled';
const source=JSON.parse(fs.readFileSync(path.join(here,'research/art/battle-8-evidence/dense-results.json')));
const imp=rel=>import(pathToFileURL(path.join(root,rel)).href);
const {createPresentationBridge}=await imp('src/battle/runtime/presentation-bridge.mjs'),{profiles}=await imp('src/battle/presentation/fixtures.mjs'),{BattlePresentation}=await imp('src/battle/presentation/renderer.mjs'),model=await imp('src/battle/engine/model.mjs');
const session=model.createBattleSession({player:source.player,encounter:source.encounter,params:source.params,seed:source.seed,mode:'profile'});
const canvas=createCanvas(360,360);const renderer=new BattlePresentation(canvas,{autoStart:false,shake:false,quality:'standard',damageMode:'merged'});renderer.setProfiles(profiles);
let drawMs=0,drawCalls=0,audioEvents=0,drawNow=true;
const orig=renderer.render.bind(renderer);renderer.render=()=>{if(draw&&drawNow){let t=performance.now();orig();drawMs+=performance.now()-t;drawCalls++;}};
const bridge=createPresentationBridge({renderer,audio:{handleEvent(){audioEvents++},finishBattle(){}},now:()=>0});
bridge.beginBattle('general',{snapshot:session.snapshot()});
let engineMs=0,snapshotMs=0,bridgeMs=0,batches=0,presentationEvents=0,frameSamples=[],logical=0,pixelSamples=[];
const c=process.cpuUsage(),t=performance.now(),memBefore=process.memoryUsage();
while(!session.done){
 const begin=performance.now();logical+=speed/60;let p=performance.now();session.advanceTo(logical);engineMs+=performance.now()-p;
 p=performance.now();const events=session.drainEvents(),snap=session.snapshot();snapshotMs+=performance.now()-p;presentationEvents+=events.length;
 drawNow=!sampled||batches===0||(batches+1)%37===0||session.done;p=performance.now();bridge.consume(events,snap,{realDeltaSeconds:1/60});bridgeMs+=performance.now()-p;
 frameSamples.push(performance.now()-begin);batches++;if(draw&&(batches===1||batches%37===0||session.done))pixelSamples.push({frame:batches,sha:createHash('sha256').update(canvas.toBuffer('image/png')).digest('hex')});
}
const wall=performance.now()-t,cpu=process.cpuUsage(c),r=session.result(),memAfter=process.memoryUsage(),status=bridge.getStatus();frameSamples.sort((a,b)=>a-b);
const evidence={scope:'actual full stage198 authority + bridge + 360x360 Canvas (no bitmap art; audio dispatch counted, not WebAudio decoding; fixed 60Hz partition, not measured device FPS). sampled=true renders only sample frames for exact parity, not performance benchmark.',revision:root,speed,draw,sampled,pixelSamples,stage:198,seed:source.seed,outcome:r.outcome,time:r.time,digest:r.authorityDigest,playerHp:r.playerHp,counts:r.counts,authorityEvents:r.stats.events,peakAlive:r.stats.peakAlive,queuePeak:r.stats.queuePeak,profile:r.profile,batches,presentationEvents,audioEvents,engineMs,snapshotMs,bridgeMs,drawMs,drawCalls,bridgeExcludingDrawMs:bridgeMs-drawMs,wallMs:wall,cpuMs:(cpu.user+cpu.system)/1000,frameMedianMs:frameSamples[Math.floor(frameSamples.length/2)],frameP95Ms:frameSamples[Math.floor(frameSamples.length*.95)],frameOver16:frameSamples.filter(x=>x>16.667).length,peakRssKiB:process.resourceUsage().maxRSS,memBefore,memAfter,status};
session.dispose();bridge.dispose();fs.writeFileSync(output,JSON.stringify(evidence,null,2));console.log(evidence);
