import fs from 'node:fs';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import crypto from 'node:crypto';import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]??fileURLToPath(new URL('../../',import.meta.url))),out=process.argv[3]??path.join(root,'research/art/battle-8-evidence/presentation-optimization-results.json');const imp=p=>import(pathToFileURL(p).href),sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const old=process.argv[4];if(!old)throw Error('provide baseline dir with presentation/{renderer,motifs}.mjs and runtime/presentation-bridge.mjs');
const paths={before:{r:path.resolve(old,'presentation/renderer.mjs'),b:path.resolve(old,'runtime/presentation-bridge.mjs')},after:{r:path.join(root,'src/battle/presentation/renderer.mjs'),b:path.join(root,'src/battle/runtime/presentation-bridge.mjs')}};
const modules={};for(const [k,v] of Object.entries(paths))modules[k]={R:(await imp(v.r)).BattlePresentation,B:(await imp(v.b)).createPresentationBridge,rendererSha:sha(fs.readFileSync(v.r)),bridgeSha:sha(fs.readFileSync(v.b))};
const player={id:'player',kind:'player',team:'player',x:.5,y:.85,hp:1000,maxHp:1000,alive:true,skills:[{id:'01A',tier:1}]};
const targets=Array.from({length:12},(_,i)=>({id:'e'+i,kind:'enemy',team:'enemy',x:.13+(i%4)*.21,y:.24+Math.floor(i/4)*.16,hp:800,maxHp:800,alive:true,sizeClass:i%3===0?'large':'medium'}));const state=[player,...targets];
const snapshot=(t,extra=[])=>({time:t,actors:[...state,...extra].map(x=>({...x}))});
function makeSameTime(count=360,t=.1,tag='bulk'){
 let events=[];for(let i=0;i<count;i++){const target=targets[i%12],rootId=tag+(Math.floor(i/6));if(i%6===0)events.push({type:'root',t,eventId:tag+'-r'+i,rootId,actorId:'player',team:'player',skillId:'01A',tier:1});
 if(i%3===0)events.push({type:'segment',t,eventId:tag+'-s'+i,rootId,actorId:'player',skillId:'01A',tier:1,segment:0,geometry:{kind:'line',start:player,end:target,width:.005},duration:.28});
 events.push({type:'hit',t,eventId:tag+'-h'+i,rootId,actorId:'player',targetId:target.id,skillId:'01A',tier:1,segment:0,actual:1+(i%5),hpAfter:800-(i%100),maxHp:800,critical:i%11===0,point:target});
 }
 return events;
}
function terminalFixture(){
 const a={id:'decoy',kind:'decoy',team:'player',x:.45,y:.71,hp:60,maxHp:60,alive:true},b={...a,hp:0,alive:false};
 let q=makeSameTime(96,.10,'edge');
 q.splice(15,0,{type:'spawn',t:.1,eventId:'d-spawn',actorId:'decoy',actor:a},{type:'hit',t:.1,eventId:'kill-hit',actorId:'e0',targetId:'decoy',skillId:'01A',tier:1,actual:60,hpAfter:0,point:a},{type:'death',t:.1,eventId:'d-death',actorId:'e0',targetId:'decoy',point:a},{type:'summon-end',t:.1,eventId:'d-end',actorId:'decoy',normalEnd:false});
 q.push({...q.at(-1)}); // repeated eventId must remain deduped
 return [{events:q,snapshot:snapshot(.1,[b]),realDeltaSeconds:.10},
 {events:makeSameTime(37,.1,'same-batch-time'),snapshot:snapshot(.1,[b]),realDeltaSeconds:.03},
 {events:makeSameTime(29,.249,'merge-inside'),snapshot:snapshot(.249,[b]),realDeltaSeconds:.17},
 {events:makeSameTime(29,.401,'merge-outside'),snapshot:snapshot(.401,[b]),realDeltaSeconds:.17},
 {events:[],snapshot:snapshot(.401,[b]),realDeltaSeconds:.91}, // same logical timestamp but nonzero real time (float TTL)
 {events:[{t:.7,type:'terminal',eventId:'terminal',outcome:'win',win:true}],snapshot:snapshot(.7,[b]),realDeltaSeconds:.2}];
}
function mk(which,mode='merged',draw=true){
 const {R,B}=modules[which],canvas=createCanvas(360,360);let r=new R(canvas,{autoStart:false,shake:false,quality:'standard',damageMode:mode});r.setProfiles([{id:'01A-I',tier:1,motifKind:'ruler',palette:['#eee081','#fffbd4','#8cb9ee']},{id:'35A-I',tier:1,motifKind:'puppet'}]);
 let audio=[],terminal=[],updates=0,rawUpdate=r.update.bind(r);r.update=dt=>{updates++;return rawUpdate(dt)};if(!draw)r.render=()=>{};
 let b=B({renderer:r,audio:{handleEvent:e=>audio.push(e),finishBattle:x=>terminal.push(x)},now:()=>0});b.beginBattle('general',{snapshot:snapshot(0)});
 return {r,b,canvas,audio,terminal,updates:()=>updates};
}
function copyState(x,draw){const {r,b,audio,terminal,canvas}=x;const status=b.getStatus();const {fps,frameMs,...stats}=status.renderer??{};const {peakEffects,peakDecorations,...rest}=stats;return {strict:{stats:rest,status:status.stats,actors:[...r.actors].map(([k,a])=>[k,Object.fromEntries(Object.entries(a).filter(([k])=>k!=='_image'))]),effects:r.effects,numbers:r.numbers,audio,terminal,pixel:draw?sha(canvas.toBuffer('image/png')):null},peaks:{peakEffects,peakDecorations},updates:x.updates()};}
const evidence={scope:'isolated real Canvas renderer/bridge, synthetic committed event batches; no authority or native-device proof',sources:Object.fromEntries(Object.entries(modules).map(([k,v])=>[k,{rendererSha:v.rendererSha,bridgeSha:v.bridgeSha}])),equality:[],perf:[]};
const modes=['full','merged','minimal','off'];let a,b;
for(const mode of modes){a=mk('before',mode,true);b=mk('after',mode,true);for(const row of terminalFixture()){a.b.consume(row.events,row.snapshot,{realDeltaSeconds:row.realDeltaSeconds});b.b.consume(row.events,row.snapshot,{realDeltaSeconds:row.realDeltaSeconds});const x=copyState(a,true),y=copyState(b,true);let mismatchedKeys=Object.keys(x.strict).filter(k=>JSON.stringify(x.strict[k])!==JSON.stringify(y.strict[k]));evidence.equality.push({mode,time:row.snapshot.time,events:row.events.length,equal:mismatchedKeys.length===0,mismatchedKeys,peakBefore:x.peaks,peakAfter:y.peaks,updatesBefore:x.updates,updatesAfter:y.updates,beforeHash:sha(JSON.stringify(x.strict)),afterHash:sha(JSON.stringify(y.strict))});}a.b.dispose();b.b.dispose();}
function perf(which,{draw=false,count=900}={}){const x=mk(which,'merged',draw),rows=[{events:makeSameTime(count,.1,'p1'),snapshot:snapshot(.1),realDeltaSeconds:.10},{events:makeSameTime(Math.floor(count/3),.12,'p2'),snapshot:snapshot(.12),realDeltaSeconds:.01},{events:[],snapshot:snapshot(.7),realDeltaSeconds:.8}];const t=performance.now(),c=process.cpuUsage();for(const row of rows)x.b.consume(row.events,row.snapshot,{realDeltaSeconds:row.realDeltaSeconds});let wall=performance.now()-t,used=process.cpuUsage(c),stats=x.b.getStatus(),updates=x.updates();x.b.dispose();return {draw,count,events:rows.reduce((n,r)=>n+r.events.length,0),wallMs:wall,cpuMs:(used.user+used.system)/1000,updates,stats:stats.stats};}
for(let draw of [false,true]){let count=draw?160:900;perf('before',{draw,count});perf('after',{draw,count});for(let i=0;i<3;i++){for(let which of i%2?['after','before']:['before','after'])evidence.perf.push({which,trial:i,...perf(which,{draw,count})});}}
fs.writeFileSync(out,JSON.stringify(evidence,null,2));console.log('strict equal',evidence.equality.filter(x=>x.equal).length,'/',evidence.equality.length,'mismatch',evidence.equality.filter(x=>!x.equal),'peak differences',evidence.equality.filter(x=>JSON.stringify(x.peakBefore)!==JSON.stringify(x.peakAfter)).length);for(let draw of [false,true])for(let which of ['before','after']){let rows=evidence.perf.filter(x=>x.draw===draw&&x.which===which);console.log({draw,which,medianWallMs:rows.map(x=>x.wallMs).sort((a,b)=>a-b)[1],medianCpuMs:rows.map(x=>x.cpuMs).sort((a,b)=>a-b)[1],updates:rows[0].updates,events:rows[0].events});}if(evidence.equality.some(x=>!x.equal))process.exitCode=1;
