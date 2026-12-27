// Single shared 3A model; research only. Compact results; exact-input cache and worker count independent of work lines.
import {simulateBattle} from '../model.mjs';
import {defaultParams,modelFingerprint,sourceFingerprint,paramsFingerprint,inputFingerprint,normalizeBuild,stableJSON,enemy,bossAtStage} from '../catalog.mjs';
import fs from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(stableJSON(x)).digest('hex');
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
export function loadConfig(name){
 if(!name.includes('#'))return json(name);
 let [file,version]=name.split('#'),v=json(file)[version];if(!v)throw Error('unknown config version '+version);
 const roster=json(new URL('./candidate-roster.json',import.meta.url));let rows=roster.filter(r=>!v.onlyStages||v.onlyStages.includes(r.stage)).map(r=>v.rowOverrides?.[r.stage]??r);
 return {...v,rows};
}
export const merged=(p={})=>({...defaultParams,...p,speedMultiplier:{...defaultParams.speedMultiplier,...p.speedMultiplier},basicInterval:typeof p.basicInterval==='number'?p.basicInterval:{...defaultParams.basicInterval,...p.basicInterval}});
export function piece(s,anchors,vals){let i=anchors.findIndex(x=>x>=s);if(i<=0)return vals[0];let t=(s-anchors[i-1])/(anchors[i]-anchors[i-1]);return vals[i-1]*Math.pow(vals[i]/vals[i-1],t)}
export function buildEncounter(config,stage,variant={}){
 const row=config.rows.find(r=>r.stage===stage);if(!row)throw Error('missing stage '+stage);
 const f=config.formula, sm=variant.statMultiplier??{},override=config.stageOverrides?.[stage]??{};
 const hpFactor=(sm.hp??1)*(override.hp??1), atkFactor=(sm.attack??1)*(override.attack??1);
 let i=0;let waves=row.waves.map(w=>({at:w.at,early:w.early!==false,...(w.trigger?{trigger:w.trigger}:{}),actors:w.actors.map(a=>{
  let e=enemy(a.enemyId),classFactor=e.kind==='boss'?{hp:1,attack:1}:f.classFactors[e.sizeClass],k=e.kind==='boss'?'boss':'regular',ef=override.enemies?.[e.id]??{},variantFactor=sm[k]??{};
  let hp=Math.max(1,Math.round(piece(stage,f.anchors,f[k].hp)*classFactor.hp*hpFactor*(variantFactor.hp??1)*(ef.hp??1))),attack=piece(stage,f.anchors,f[k].attack)*classFactor.attack*atkFactor*(variantFactor.attack??1)*(ef.attack??1);
  return {id:'s'+stage+'-'+(++i),enemyId:a.enemyId,x:a.x,y:a.y,hp,attack:Math.round(attack*10000)/10000};
 })}));
 if(variant.rosterFactor!==undefined)throw Error('do not fake roster factor; change explicit candidate version');
 return {stage,kind:stage%5?'regular':'boss',timeout:row.timeout,waves};
}
export function makeInput(config,job,builds){
 const player=job.player??builds[job.build];if(!player)throw Error('missing player '+job.build);
 const p=merged({...config.params,...job.params,step:job.step??.025}),encounter=buildEncounter(config,job.stage,job.variant);
 const seed=job.seed??2026122701;
 normalizeBuild(player);let boss=bossAtStage(job.stage);if(boss&&encounter.waves.flatMap(w=>w.actors).filter(a=>a.enemyId===boss.id).length!==1)throw Error('bad boss');
 const modelHash=modelFingerprint(),sourceHash=sourceFingerprint,inputHash=inputFingerprint({player,encounter,params:p,seed,modelHash});
 return {player,encounter,params:p,seed,modelHash,sourceHash,inputHash,observation:job.observation??'minimal'};
}
function summarize(r,job,input,cpu,wall){const st=r.stats,p=r.playerMaxHp,trace=r.trace??[];let low=r.playerHp,received=null,healed=null,playerRoots=null,playerControls=null,hardSeconds=null;
 if(input.observation==='debug'){received=healed=playerRoots=playerControls=0;hardSeconds=0;let controlIntervals=[];low=p;for(let x of trace){if(x.type==='hit'&&x.targetId==='player'){received+=x.actual;low=Math.min(low,x.hpBefore-x.actual);}if(x.type==='heal'&&x.targetId==='player')healed+=x.actual;if(x.type==='root'&&x.ownerId==='player'&&x.family==='P')playerRoots++;if(x.type==='death'&&x.targetId==='player')low=0;if(x.type==='control'&&x.targetId==='player'&&x.accepted){playerControls++;if(['freeze','stun'].includes(x.kind))controlIntervals.push([x.t,Math.min(r.time,x.t+(x.duration??0))]);}}let end=-Infinity;for(let [a,b] of controlIntervals.sort((x,y)=>x[0]-y[0])){if(b>a){hardSeconds+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}}}
 return {stage:job.stage,build:job.build??null,seed:job.seed??2026122701,step:input.params.step,purpose:job.purpose??'',variant:job.variant??null,params:job.params??null,observation:input.observation,modelHash:input.modelHash,sourceHash:input.sourceHash,inputHash:input.inputHash,paramsHash:paramsFingerprint(input.params),authorityDigest:r.authorityDigest,outcome:r.outcome,reason:r.reason,time:r.time,hp:r.playerHp,maxHp:p,minHp:input.observation==='debug'?low:null,received,healed,playerRoots,playerControls,hardSeconds,family:st.family,counts:r.counts,stats:Object.fromEntries(Object.entries(st).filter(([k,v])=>typeof v==='number')),playerStats:st.byActor?.player??{},cpuMs:cpu,cpuScope:process.threadCpuUsage?"thread":"process",wallMs:wall};
}
export function evaluate(config,job,builds,input=makeInput(config,job,builds)){
 const cpuMeasure=process.threadCpuUsage??process.cpuUsage; const c=cpuMeasure(),t=performance.now();
 const r=simulateBattle({player:input.player,encounter:input.encounter,params:input.params,seed:input.seed,observation:input.observation});
 const wall=performance.now()-t,cu=cpuMeasure(c);
 if(r.fingerprints.input!==input.inputHash)throw Error('model/input fingerprint mismatch');
 return summarize(r,job,input,(cu.user+cu.system)/1000,wall);
}
function key(i){return i.inputHash+'|'+i.observation;}
if(!isMainThread){parentPort.on('message',({id,job,input})=>{try{parentPort.postMessage({id,row:evaluate(workerData.config,job,workerData.builds,input)});}catch(e){parentPort.postMessage({id,error:String(e.stack??e)});}});}
export function readCache(paths){
 let cache=new Map();for(let p of paths){if(!fs.existsSync(p))continue;for(let line of fs.readFileSync(p,'utf8').trim().split('\n')){if(!line)continue;let x=JSON.parse(line);if(x.inputHash&&x.authorityDigest&&x.modelHash===modelFingerprint()&&x.sourceHash===sourceFingerprint)cache.set(key(x),x);}}return cache;
}
export async function runJobs({config,jobs,builds,output,workers=1,cacheFiles=[],onRow}){
 const cache=readCache([...cacheFiles,output]),start=performance.now(),counts={calls:0,reused:0,errors:0},rows=[],pool=[];
 const emit=(row,reused)=>{rows.push({...row,reused});fs.appendFileSync(output,JSON.stringify({...row,reused})+'\n');onRow?.(row,reused);};
 let todo=[];for(let job of jobs){let input=makeInput(config,job,builds);let found=cache.get(key(input));if(found){counts.reused++;emit({...found,purpose:job.purpose??'',build:job.build??null},true);}else{todo.push({job,input});}}
 const started=new Set();
 const work=async (worker)=>{
  while(todo.length){let x=todo.shift(),k=key(x.input);if(started.has(k)){const f=cache.get(k);if(f){counts.reused++;emit({...f,purpose:x.job.purpose??'',build:x.job.build??null},true);continue;}todo.push(x);await new Promise(r=>setTimeout(r,15));continue;}started.add(k);
   try{let row;if(!worker)row=evaluate(config,x.job,builds,x.input);else row=await new Promise((res,rej)=>{worker.once('message',z=>z.error?rej(Error(z.error)):res(z.row));worker.postMessage({id:k,job:x.job,input:x.input});});
    counts.calls++;cache.set(k,row);emit(row,false);
   }catch(e){counts.errors++;console.error('ERROR',x.job.stage,x.job.build,x.job.step,String(e));fs.appendFileSync(output+'.errors',JSON.stringify({job:x.job,error:String(e)})+'\n');throw e;}
  }
 };
 if(workers===1)await work(null);else{for(let i=0;i<workers;i++)pool.push(new Worker(new URL(import.meta.url),{workerData:{config,builds}}));try{await Promise.all(pool.map(work));}finally{await Promise.all(pool.map(w=>w.terminate()));}}
 return {rows,counts,workers,wallMs:performance.now()-start};
}
if(isMainThread&&process.argv[1]?.endsWith('/runner.mjs')){
 const a=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('='))),config=loadConfig(a.config),builds=Object.assign({},...a.builds.split(',').map(json)),jobs=json(a.jobs),output=a.out;
 const r=await runJobs({config,builds,jobs,output,workers:Number(a.workers??1),cacheFiles:a.cache?.split(',')??[],onRow:(x,reused)=>console.log(x.purpose,x.stage,x.build,x.step,x.outcome,x.time.toFixed(2),Math.round(x.hp),x.counts.killed+'/'+x.counts.planned,x.wallMs.toFixed(1),reused?'reuse':'')});
 fs.writeFileSync(output+'.summary.json',JSON.stringify({counts:r.counts,workers:r.workers,wallMs:r.wallMs},null,2));console.log('DONE',r.counts,r.wallMs)
}
