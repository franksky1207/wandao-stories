// 第八批候選地圖與可重現研究矩陣；不讀取或修改正式遊戲存檔。
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { gzipSync } from 'node:zlib';
import { simulateBattle, makeGear, battleSkills } from './battle-integrated-model.mjs';

export const STUDY_BASIS='981ae82f43e8009b2af19a8cbc5e98c512d4145c';
const raw=JSON.parse(readFileSync(new URL('./combat-candidates.json',import.meta.url),'utf8'));
const md=readFileSync(new URL('../../研習數值系統研究.md',import.meta.url),'utf8');
const rows=md.split('\n').filter(s=>s.startsWith('|')).map(x=>x.split('|').slice(1,-1).map(x=>x.trim()));
const needs=rows.filter(r=>/^\d{2}[ABN]$/.test(r[0]));
const colleges=rows.filter(r=>/^\d{2}$/.test(r[0])&&r.length===4);
const all=battleSkills?.length===64?battleSkills:raw.skills;
assert.equal(all.length,64);assert.equal(needs.length,80);assert.equal(colleges.length,40);
const active=all.filter(x=>!['09A','36A'].includes(x.id));
assert.equal(active.length,62);
for (const s of all) assert.ok(needs.some(n=>n[0]===s.id&&n[1]===s.school&&n[2]===s.name),s.id);
const skillMap=Object.fromEntries(all.map(s=>[s.id,s]));
const slots=['武器製作','防具製作','飾品製作','通用洗煉'].map(n=>needs.find(r=>r[2]===n)?.[0]);
assert.ok(slots.every(Boolean));
const styleMods={aoe:'coverage',single:'boss',dot:'tempo',summon:'tempo',control:'coverage',survival:'hybrid',tempo:'tempo',hybrid:'crit',complete:'tempo'};
const front={
 aoe:['25A','21A','33A','37B','22B','29A'],
 single:['01B','09B','38B','40B','31A','30B'],
 dot:['11A','07B','36B','40A','14A','26B'],
 summon:['10A','20A','14B','18A','35A','26A'],
 control:['06A','12A','04B','17A','07B','38A'],
 survival:['10A','09A','36A','36B','18A','25A'],
 tempo:['22A','01A','13A','29B','25A','25B'],
 hybrid:['25A','01B','20A','36A','07B','24B'],
 complete:['25A','01B','20A','36A','07B','24B']
};
const skillSpec={dot:'持續',summon:'召喚'};
const styleOrder=['aoe','single','dot','summon','control','survival','tempo','hybrid'];
const num=(x,d)=>Number(x.toFixed(d??6));
const forSeed=(seed)=>{let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};};
const seedgen=forSeed(98182200);
const candidateSource=new URL('./battle-integrated-candidates.json',import.meta.url);
let catalog;
try {catalog=JSON.parse(readFileSync(candidateSource,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}

export const seeds=Object.freeze(Array.from({length:128},()=>Math.floor(seedgen()*4294967296)));
const bases=[
  {type:'mob',health:1,power:1,speed:2.0,cd:2.8,reach:1},
  {type:'pack',health:.62,power:.68,speed:2.45,cd:2.8,reach:.95},
  {type:'tank',health:1.9,power:1.25,speed:1.35,cd:3.15,reach:1.18},
  {type:'striker',health:.74,power:1.45,speed:2.6,cd:3.35,reach:1.08},
  {type:'caster',health:1.15,power:1.06,speed:1.7,cd:3,reach:3.2}
];
// 40 enemy identities are numeric suggestions, not completed sprite, name, AI, or lore.
export const mobs=Object.freeze(Array.from({length:40},(_,j)=>{
  const b=bases[j%5],family=Math.floor(j/5),q=(family-3.5)*.022;
  return Object.freeze({id:'M'+String(j+1).padStart(2,'0'),unlock:j===0?1:2+4*j+Math.floor(j/4),
    ...b,health:num(b.health*(1+q),3),power:num(b.power*(1-q/2),3),speed:num(b.speed*(1+q*.5),3),
    cd:num(b.cd*(1-q*.4),3),reach:num(b.reach*(1+q*.18),3)});
}));
const bossProfiles=[
  ['標準',1,1,1.5,2.8,1.7],
  ['厚血',1.17,.82,1.30,3.05,1.9],
  ['前壓',.88,1.16,1.65,2.75,1.55],
  ['遠攻',.95,.94,1.42,2.95,3.6],
  ['快拍',.91,.75,1.62,2.15,1.45]
];
export const bosses=Object.freeze(Array.from({length:40},(_,j)=>{
  const [profile,h,p,s,c,r]=bossProfiles[j%5],q=(Math.floor(j/5)-3.5)*.018;
  return Object.freeze({id:'B'+String(j+1).padStart(2,'0'),profile,type:'boss',health:num(h*(1+q),3),power:num(p*(1-q*.3),3),speed:num(s*(1+q*.5),3),cd:num(c*(1+q*.2),3),reach:num(r*(1+q*.15),3)});
}));
export const curves={
  mix:{formula:'分段混合（ha 由緩升、分段加速；後段追加三次項與72%起尾端提壓；固定局部起伏）',mob:[74,8200],atk:[8,112],boss:[355,310000],bash:[18,570],n:[10,146],shape:'mixed'},
  attrition:{formula:'壓力對照；相同生成與落點，後段生命提升更快，不折減攻擊',mob:[74,8200],atk:[8,112],boss:[355,310000],bash:[18,570],n:[10,146],shape:'mixed'},
  exp:{formula:'無接點的平滑指數與較輕的後段；固定局部起伏',mob:[74,8200],atk:[8,112],boss:[355,310000],bash:[18,570],n:[10,146],shape:'exponential'},
  crowd:{formula:'混合成長、相近總血量改為更多低血敵，降低單次攻擊值',mob:[74,6700],atk:[8,89],boss:[355,310000],bash:[18,535],n:[10,187],shape:'mixed'}
};
const scale=(u,shape)=>{
  if(shape==='exponential')return (Math.exp(4.1*u)-1)/(Math.exp(4.1)-1);
  // A monotone forward ramp with a slope change near 29% and a faster late tail.
  return (.13*u+.48*u*u+.43*Math.max(0,u-.29)**2+.48*u*u*u)/(1.09+.43*.71**2);
};
const lift=(b,s)=>b[0]+(b[1]-b[0])*s;
const stageCache=new Map();
const bossID=(i)=>((i%40)*13+Math.floor(i/40)*7)%40;
export function makeStage(stage,curve='mix') {
  assert.ok(Number.isInteger(stage)&&stage>=1&&stage<=200);
  const c=curves[curve];assert.ok(c,curve);
  const cacheKey=curve+':'+stage; if(stageCache.has(cacheKey))return stageCache.get(cacheKey);
  const i=stage-1,u=i/199,s=scale(u,c.shape), pulse=1+.035*Math.sin(i*1.23)*Math.sin(Math.PI*u);
  // Equal endpoint scale by track; separate components avoid one generic difficulty coefficient.
  const density=Math.min(1,.15*u+.85*u**1.52), attackScale=.6*s+.4*u**1.15;
  const boss=bosses[bossID(i)];const appearances=1+Math.floor(i/40);
  const available=mobs.filter(x=>x.unlock<=stage);
  const cadence=pulse*Math.min(1.45, .32+u*1.01), late=Math.max(0,(u-.72)/.28)**1.45;
  const mobTail=curve==='mix'?1+.24*late:curve==='attrition'?1+.52*late:1;
  const bossTail=curve==='mix'?1+.72*late:curve==='attrition'?1+1.15*late:1;
  const attackTail=curve==='mix'?1-.15*late:1;
  const count=Math.round(lift(c.n,density));
  // Distinct, deterministic stage-specific legal mix, with the first stage deliberately simple.
  const n=Math.min(available.length,stage<12?2:stage<45?3:stage<85?4:stage<130?5:6);
  let pool=[],rng=forSeed((stage*26993+9818240)>>>0);
  if(available.length>1)pool.push(available.filter(x=>x.type==='mob').at(-1));
  const unlockedNew=available.filter(x=>stage-x.unlock<=7);
  if(pool.length<n&&unlockedNew.length&&stage>5&&!pool.includes(unlockedNew[0]))pool.push(unlockedNew[0]);
  const before=stage>40?makeBossPriorPool(stage,n,curve):new Set();
  while(pool.length<n){
    const p=available[Math.floor(rng()*available.length)];if(!pool.includes(p))pool.push(p);
  }
  if(stage>40&&pool.every(p=>before.has(p.id))&&before.size===n)
    pool[pool.length-1]=available.find(p=>!pool.includes(p)&&!before.has(p.id))??pool.at(-1);
  const weights=pool.map((p,j)=>num(j===0?1.6:1+(rng()*.46),3));
  const value=Object.freeze({stage,curve,archetype:boss.id,appearances,pool:Object.freeze(pool.map(x=>x.id)),weights:Object.freeze(weights),count,
    mobHp:Math.round(lift(c.mob,s)*pulse*mobTail),mobAttack:Math.round(lift(c.atk,attackScale)*pulse*attackTail),
    bossHp:Math.round(lift(c.boss,.88*s+.12*u**3)*pulse*boss.health*bossTail),
    bossAttack:Math.round(lift(c.bash,.84*attackScale+.16*s)*pulse*boss.power*attackTail),
    cadence:num(cadence,4),span:Object.freeze([0,119]),bossAt:90});
  stageCache.set(cacheKey,value);return value;
}
function makeBossPriorPool(stage,n,curve) {
  // The prior occurrence is fixed by the deterministic boss permutation; well-founded recursion.
  const id=bossID(stage-1);
  for(let z=stage-1;z>=1;z--)if(bossID(z-1)===id) {
    const p=makeStage(z,curve);return p.pool.length===n?new Set(p.pool):new Set();
  }
  return new Set();
}
const typeById=Object.fromEntries(mobs.map(x=>[x.id,x]));
const bossById=Object.fromEntries(bosses.map(x=>[x.id,x]));
export function makeEncounter(stage,seed,curve='mix') {
  const b=typeof stage==='object'?stage:makeStage(stage,curve);
  const rand=forSeed((seed^0x3fac821e)>>>0),sum=b.weights.reduce((a,v)=>a+v,0),N=b.count;
  const enemy=(type,at,h,a,groupAngle)=>({
    at,type:type.type,archetype:type.id,hp:Math.max(1,Math.round(h)),attack:Math.max(1,Math.round(a)),
    cd:type.cd,reach:type.reach,speed:type.speed,
    distance:num(9+.5*(type.reach>2.5)+3*rand(),6),angle:num(groupAngle,6)
  });
  const pack=Math.max(1,Math.min(5,Math.floor(1+b.cadence*9)));
  const S=Array.from({length:Math.ceil(N/pack)},()=>rand()*Math.PI*2);
  const mobs=Array.from({length:N},(_,i)=>{
    const r=rand(), u=rand(); rand(); const w=rand(); // retain seed alignment across difficulty models
    let remain=r*sum,ix=0;
    while(ix<b.weights.length-1&&remain>=b.weights[ix]){remain-=b.weights[ix];ix++;}
    const t=typeById[b.pool[ix]], offset=i%pack, k=Math.floor(i/pack);
    // Same seed gives the same legal mixture candidates; deterministic first opening cohort.
    const normalizedGrid=(k+.5*offset/pack+.12*u)/Math.max(1,S.length-1+.5+.15);
    const at=i===0?0:Math.min(118.98,118.75*normalizedGrid);
    const lane=(S[k]+.64*(w-.5)+2*Math.PI)%(2*Math.PI);
    return enemy(t,num(at,6),b.mobHp*t.health,b.mobAttack*t.power,lane);
  });
  const boss=bossById[b.archetype];
  return {mobs,boss:enemy(boss,90,b.bossHp,b.bossAttack,rand()*2*Math.PI)};
}
function qualify(ranks,items,gearTier) {
 const x={...ranks};
 for(const id of items) {
   const pair=needs.filter(r=>r[0].slice(0,2)===id.slice(0,2));assert.equal(pair.length,2);
   for(const n of pair) if(n[0].endsWith('N'))x[n[0]]=Math.max(x[n[0]]??0,3);
   else assert.ok(x[n[0]]>=3,'道具須同院兩技能均達三階');
 }
 for(const id of slots.slice(0,3))if(gearTier)x[id]=Math.max(x[id]??0,gearTier);
 if(gearTier>=3)x[slots[3]]=gearTier;
 const plan={story:{},needs:{},study:{},totals:{}};
 for(const [id,rank] of Object.entries(x)){
   const r=needs.find(a=>a[0]===id);assert.ok(r,id);
   plan.story[id]=rank*10;
   for(const axis of r.slice(3,5).filter(y=>y!=='—'))plan.needs[axis]=Math.max(plan.needs[axis]??0,[40,120,360,1080][rank-1]);
 }
 for(const id of items)plan.story[id]=40;
 for(const [axis,target] of Object.entries(plan.needs)){
   const c=colleges.find(a=>a[2]===axis);assert.ok(c,axis);
   const w=Math.max(0,Math.ceil((target-(plan.totals[axis]??0))/18));
   if(!w)continue;plan.study[c[0]]=w;
   for(const [k,v] of [[axis,18],...c[3].split('、').map(key=>[key,6])])plan.totals[k]=(plan.totals[k]??0)+v*w;
 }
 assert.ok(Object.entries(plan.needs).every(([k,v])=>plan.totals[k]>=v));
 return plan;
}
function theOrder(style){
  const fav=front[style];assert.ok(fav,style);
  // Shared tier strata with distinct unlock emphasis; no slot restrictions or disabling acquired abilities.
  const portable=['25A','38B','10A','36A','01B','12A','20A','07B','24B','09A','36B','37B','11A','14B','13A','17A'];
  const rest=all.filter(s=>!fav.includes(s.id)&&!portable.includes(s.id)).map(s=>s.id);
  const perm=forSeed(98192+styleOrder.indexOf(style)*971);
  const seeded=rest.map(id=>[perm(),id]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  return [...new Set([...fav,...portable,...seeded])];
}
const profiles=Object.fromEntries([...styleOrder,'complete'].map(s=>[s,theOrder(s)]));
const capTier=[[1,1],[33,2],[80,3],[132,4]];
function pureProfile(id,rank=1){
   assert.ok(skillMap[id],id);return {ranks:{[id]:rank},items:[],gear:{},spec:'直擊'};
}
export function makeProfile(stage,style='hybrid') {
  const full=style==='complete', end=stage===200;
  assert.ok(profiles[style],style);
  const g=stage<9?0:stage<51?1:stage<100?2:stage<150?3:4;
  const top=capTier.findLast(([i])=>stage>=i)[1], N=full?64:
    stage<16?1+Math.floor((stage-1)/8):stage<55?3+Math.floor((stage-16)/7):
    stage<115?9+Math.floor((stage-55)/4):stage<151?24+Math.floor((stage-115)/3):
    Math.min(51,36+Math.floor((stage-151)/3));
  const order=profiles[style].slice(0,N);
  const ranks=Object.fromEntries(order.map((id,i)=>{
    // Tiers depend on progress snapshots, not on an equip-by-stage trick; documented witnesses cover each.
    let r=full?4:Math.min(top,1+Math.max(0,Math.floor((stage-i*1.25+22)/40)));
    if(!full&&i>5&&i>=N*.81)r=Math.max(1,Math.min(r,top-1));
    return [id,r];
  }));
  const it=raw.items.map(a=>a.id).filter(id=>needs.filter(r=>r[0].slice(0,2)===id.slice(0,2)&&!r[0].endsWith('N')).every(x=>ranks[x[0]]>=3));
  // Fully fostered profiles obtain every legal item; snapshots use path-dependent subsets before then.
  const items=full?it:it.filter((id,i)=>i<Math.min(it.length,Math.floor(stage*.155)));
  const q=full?1.17:end?1.10:g>=3?1.06:1;
  return {ranks,items,gear:makeGear(full?4:g,styleMods[style],q),spec:skillSpec[style]??'直擊',g:full?4:g,quality:q};
}

const statKeys=['time','hp','healthRatio','bossDeath','lastMobDeath','peak','remaining','casts','hits','itemHits','incoming','healing','emptyPreBoss','emptyMixed','emptyFinish','at90Mobs','at90HP','at120Mobs','at120HP','maxTick','pending'];
function rawRow(r){
 const empty=i=>r.phases[i].samples>0?1-r.phases[i].occupied/r.phases[i].samples:null;
 return [r.outcome,r.time,r.hp,r.healthRatio,r.bossDeath,r.lastMobDeath,r.peak,r.remaining,r.evt.roots,r.evt.P+r.evt.T+r.evt.S,
   r.evt.I,r.phases.reduce((s,x)=>s+x.taken,0),r.evt.heal,empty(0),empty(1),empty(2),
   r.at90?.mobs,r.at90?.hp,r.at120?.mobs,r.at120?.hp,r.evt.peakPerTick,r.evt.pendingPeak].map(x=>Number.isFinite(x)?num(x):x??null);
}
const percentile=(a,q)=>a[Math.floor((a.length-1)*q)]??null;
function stats(data){
 const a=data.filter(Number.isFinite).toSorted((x,y)=>x-y);
 return [a.length,a.length?num(a.reduce((s,x)=>s+x,0)/a.length):null,a[0]??null,percentile(a,.1),percentile(a,.5),percentile(a,.9),a.at(-1)??null];
}
function interval(k,n){
 let p=k/n,z=1.959963984540054,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n**2)/d;
 return [num(Math.max(0,m-h)),num(Math.min(1,m+h))];
}
function runJob(job) {
 const {stage,curve,style,solo,sample=16,step=.25,gearless=false}=job;
 let player=solo?pureProfile(solo):style==='none'?{ranks:{},items:[],gear:{}}:makeProfile(stage,style);
 if(gearless)player={...player,gear:{}};
 const config=makeStage(stage,curve);
 const trials=[];
 const go=seed=>{
  const enc=makeEncounter(config,seed),x=simulateBattle({player,encounter:enc,seed,step,catalog});
  assert.equal(x.planned,config.count+1);
  assert.equal(x.remaining,x.planned-x.killed);
  assert.ok(x.spawned<=x.planned&&x.time<=180&&x.hp<=x.maxHp&&x.hp>=0);
  if(x.outcome==='win')assert.ok(x.time>=120&&x.remaining===0&&x.bossDeath!==null);
  return rawRow(x);
 };
 for(const seed of seeds.slice(0,sample))trials.push(go(seed));
 let wins=trials.filter(a=>a[0]==='win').length;
 if(job.adaptive&&sample<=16&&wins>0&&wins<sample){
   for(const seed of seeds.slice(sample,32))trials.push(go(seed));
   wins=trials.filter(a=>a[0]==='win').length;
 }
 const outcomes={win:0,death:0,timeout:0};
 for(const x of trials)outcomes[x[0]]++;
 return {id:job.id,stage,curve,style,solo:solo??null,n:trials.length,outcomes,win:num(wins/trials.length),ci95:interval(wins,trials.length),
   bounds:Object.fromEntries(statKeys.map((k,i)=>[k,stats(trials.map(x=>x[i+1]))])), raw:trials};
}
function structure(curve) {
 const data=Array.from({length:200},(_,i)=>makeStage(i+1,curve)), visited={};
 for(const s of data){
   assert.ok(s.pool.every(id=>typeById[id].unlock<=s.stage));assert.equal(s.pool.length,new Set(s.pool).size);
   (visited[s.archetype]??=[]).push(s);
   for(const seed of seeds.slice(0,3)){
     const x=makeEncounter(s,seed);assert.equal(x.mobs.length,s.count);assert.ok(x.mobs.every(m=>s.pool.includes(m.archetype)&&m.at<120&&m.at>=0));assert.equal(x.boss.at,90);
   }
 }
 assert.equal(Object.keys(visited).length,40);
 for(const aa of Object.values(visited)){
  assert.equal(aa.length,5);
  for(let i=1;i<5;i++){assert.ok(aa[i].bossHp>aa[i-1].bossHp);assert.ok(aa[i].bossAttack>aa[i-1].bossAttack);assert.notDeepEqual(aa[i].pool.toSorted(),aa[i-1].pool.toSorted());}
 }
 return data;
}
const selected='mix';
const stageIds=Array.from({length:200},(_,i)=>i+1);
function jobs(pref='full') {
 const out=[];
 const push=(id,stage,style,o={})=>out.push({id,stage,style,curve:selected,...o});
 const waypoints=[1,5,15,25,40,60,80,100,120,140,160,180,195,200];
 for(const s of active)push('single-'+s.id,1,'solo',{solo:s.id,sample:pref==='pilot'?4:64});
 push('no-skill',1,'none',{sample:pref==='pilot'?4:64});
 if(pref==='pilot'){
   for(const s of [12,30,60,90,120,150,170,185,200])
     for(const style of [...styleOrder,'complete']) push('pilot-'+s+'-'+style,s,style,{sample:8});
   return out;
 }
 for(const s of stageIds)push('stage-'+s,s,'hybrid',{sample:16,adaptive:true});
 for(const s of waypoints) for(const style of ['aoe','single','dot','summon','control','survival','tempo','complete'])
   push('route-'+s+'-'+style,s,style,{sample:s===200?128:32});
 for(const curve of ['exp','crowd','attrition'])for(const s of [20,45,75,105,140,170,185,200])
   for(const style of ['aoe','single','hybrid','complete'])
     push('compare-'+curve+'-'+s+'-'+style,s,style,{curve,sample:s===200?64:16});
 for(const style of ['hybrid','aoe','control','survival','complete']) {
   push('gearless-200-'+style,200,style,{gearless:true,sample:64});
   if(style==='hybrid')push('route-200-'+style,200,style,{sample:128});
 }
 return out;
}
async function execute() {
 const variant=process.env.WANDAO_STAGE_RUN==='pilot'?'pilot':'full';
 if(variant==='full') assert.equal(catalog?.skills?.length,64,'全研究须使用完整整合技能係數');
 const output=resolve(process.argv[2]??'/tmp/wandao-battle-stages');mkdirSync(output,{recursive:true});
 const test=jobs(variant), store={configs:Object.fromEntries(Object.keys(curves).map(k=>[k,structure(k)]))};
 const chunks=Array.from({length:Math.min(test.length,Math.max(1,Math.min(12,Number(process.env.WANDAO_STAGE_WORKERS)||6)))},()=>[]);
 for(let i=0;i<test.length;i++)chunks[i%chunks.length].push(test[i]);
 const result=await Promise.all(chunks.map(chunk=>new Promise((ok,bad)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{wandaoStageJobs:chunk}});
   w.on('message',ok);w.on('error',bad);w.on('exit',c=>{if(c!==0)bad(new Error('worker退出 '+c));});
 })));
 const byId=Object.fromEntries(result.flat().map(x=>[x.id,x]));
 const art=Object.fromEntries(test.map(j=>[j.id,byId[j.id].raw]));
 const packed=gzipSync(JSON.stringify(art),{level:9}).toString('base64');
 const rows=test.map(j=>{const {raw,...m}=byId[j.id];return m;});
 const playerWitness=Object.fromEntries([...new Set(test.filter(x=>x.stage===200&&!x.solo).map(x=>x.style))].map(s=>{
    const p=makeProfile(200,s);return [s,{profile:p,gate:qualify(p.ranks,p.items,p.g)}];
 }));
 const fingerprint=p=>createHash('sha256').update(readFileSync(new URL(p,import.meta.url))).digest('hex');
 const resolution={variant,basis:STUDY_BASIS,inputs:{catalog:catalog?fingerprint('./battle-integrated-candidates.json'):null,engine:fingerprint('./battle-integrated-model.mjs')},selected,curves,mobs,bosses,seeds, ...store,
    profiles:{milestones:capTier,order:profiles,completion:playerWitness},
    fields:['outcome',...statKeys],statsOrder:['n','mean','min','p10','p50','p90','max'],
    summary:rows,cases:rows.length,trials:rows.reduce((x,y)=>x+y.n,0),packed,encoding:'gzip+base64',
    limitations:['虛擬固定設定，不是正式關卡、素材命名或遊戲驗收。','各關獨立比較，代表養成配置不是假裝已完成前置關。','無敵空窗按代理模型在場敵人時間計，不等同 UI 是否有可操作事件。']};
 writeFileSync(resolve(output,variant==='pilot'?'battle-stages-pilot.json':'battle-stages-results.json'),JSON.stringify(resolution)+'\n');
 console.log(JSON.stringify({variant,cases:resolution.cases,trials:resolution.trials}));
}
if(!isMainThread&&workerData?.wandaoStageJobs)parentPort.postMessage(workerData.wandaoStageJobs.map(runJob));
else if(isMainThread&&process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await execute();
