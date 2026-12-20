// Third batch: closed, reproducible research matrix; no production imports.
// node research/balance-model/battle-third.mjs [output directory]
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {simulateBattle} from './battle-third-model.mjs';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const C = JSON.parse(read('./combat-candidates.json'));
const APPROVED = 'b7678bd3608947c74f3eafc2d8867182b79513e7';
const SEALED_SKILLS = read('../../學院能力規模研究.md');
const SEALED_STUDY = read('../../研習數值系統研究.md');
const PLAN = read('../../遊戲玩法構想.md');
const rows = md => md.split('\n').filter(s => s.startsWith('|')).map(s => s.split('|').slice(1,-1).map(x=>x.trim()));
const needs = rows(SEALED_STUDY).filter(r => /^\d{2}[ABN]$/.test(r[0]));
const colleges = rows(SEALED_STUDY).filter(r => /^\d{2}$/.test(r[0]) && r.length===4);
const skillIds = C.skills.map(s=>s.id);
const thresholds = [40,120,360,1080];
assert.deepEqual(needs.filter(r=>!r[0].endsWith('N')).map(r=>r[0]).sort(),skillIds.toSorted());
for (const s of C.skills) {
  const n = needs.find(r=>r[0]===s.id);
  const row = rows(SEALED_SKILLS).find(r=>r[0]===s.id+' '+s.school);
  assert.equal(n?.[2],s.name); assert.equal(n?.[1],s.school);
  assert.equal(row?.[1],s.name); assert.deepEqual(row?.slice(4,8),s.stages);
}
assert.equal(needs.length,80); assert.equal(colleges.length,40);
assert.match(PLAN,/40／120／360／1,080/);
// Constructive witness, with zero great successes, no assumed simultaneous story+study.
function certificate(ranks, items, gearTier) {
  const r = {...ranks};
  const craft = needs.filter(n=>n[0].endsWith('N')&&/製作/.test(n[2]));
  assert.equal(craft.length,3);
  if(gearTier) for(const n of craft)r[n[0]]=Math.max(r[n[0]]??0,gearTier);
  if(gearTier===4) {
    const wash=needs.find(n=>n[0].endsWith('N')&&/洗煉/.test(n[2]));
    assert.ok(wash); r[wash[0]]=4;
  }
  for(const id of items) {
    const two=needs.filter(n=>n[0].slice(0,2)===id.slice(0,2)); assert.equal(two.length,2);
    for(const n of two) {
      if(n[0].endsWith('N')) r[n[0]]=Math.max(r[n[0]]??0,3);
      else assert.ok(r[n[0]]>=3,'道具須同院雙技能三階');
    }
  }
  const required={};
  for(const [id,rank] of Object.entries(r)) {
    const n=needs.find(x=>x[0]===id); assert.ok(n&&thresholds[rank-1]);
    for(const axis of n.slice(3,5).filter(x=>x!=='—')) required[axis]=Math.max(required[axis]??0,thresholds[rank-1]);
  }
  const studies={};const actual={};
  for(const [axis,score] of Object.entries(required)) {
    const c=colleges.find(r=>r[2]===axis);
    if((actual[axis]??0)>=score) continue;
    assert.ok(c,axis);
    const w=Math.ceil((score-(actual[axis]??0))/18);
    studies[c[0]]=(studies[c[0]]??0)+w;
    for(const [key,v] of [[axis,18],...c[3].split('、').map(k=>[k,6])])actual[key]=(actual[key]??0)+v*w;
  }
  assert.ok(Object.keys(required).every(k=>actual[k]>=required[k]));
  const story=Object.fromEntries(Object.entries(r).map(([id,rank])=>[id,rank*10]));
  for (const id of items) story[id]=40;
  // Stories/skills unlocked by a reachable end state; not an optimized route or calendar duration.
  return {required,actual,studies,story,storyLots:Math.ceil(Object.values(story).reduce((s,x)=>s+x,0)/30),studyWeeks:Object.values(studies).reduce((s,x)=>s+x,0)};
}
const baseline={hp:1150,attack:108,critChance:.05,critDamage:1.5};
const affixInfo={
  dmg:.05,typ:.075,crit:.025,critd:.07,mob:.075,boss:.09,hp:100,
  hpp:.06,regen:.0018,dodge:.025,onkill:.0075,cd:.055,qty:.23,
  area:.065,dur:.08,speed:.12,reach:.07,dotrate:.085,summonrate:.085
};
function equipment(tier, variant, quality) {
  if(!tier || !quality)return {slots:[],gear:{}};
  const weapon=variant==='boss'?['dmg','boss','crit','critd','typ']:
    variant==='crit'?['crit','critd','dmg','boss','typ']:['dmg','mob','typ','crit','critd'];
  const armor=variant==='survival'?['hp','regen','onkill','hpp','dodge']:['hp','hpp','regen','dodge','onkill'];
  const accessory=variant==='coverage'?['area','area','qty','reach','speed']:
    variant==='summon'?['qty','summonrate','reach','dur','cd']:
    variant==='dot'?['cd','dotrate','dur','area','reach']:
    variant==='tempo'?['cd','dur','dotrate','summonrate','area']:['cd','cd','reach','area','dur'];
  const slots=[],gear={};
  for(const [slot,a] of [['weapon',weapon],['armor',armor],['accessory',accessory]]) {
    const picks=a.slice(0,tier+1);
    assert.equal(new Set(picks.slice(1)).size,tier);
    slots.push({slot,tier,quality,picks:picks.map((id,i)=>{
      const value=affixInfo[id]*[1,1.5,2,2.5][tier-1]*(i===0?2:1)*quality;
      gear[id]=(gear[id]??0)+value; return {id,main:i===0,value};
    })});
  }
  return {gear,slots};
}
const groups={
  aoe:{label:'群體爆發',ids:['21A','25A','33A','37B'],variant:'coverage',spec:'直擊'},
  single:{label:'單體爆發',ids:['01B','09B','38B','40B'],variant:'boss',spec:'直擊'},
  dot:{label:'持續傷害',ids:['07B','11A','36B','40A'],variant:'dot',spec:'持續'},
  summon:{label:'召喚',ids:['10A','14B','18A','20A'],variant:'summon',spec:'召喚'},
  control:{label:'控制',ids:['04B','06A','12A','17A'],variant:'coverage',spec:'直擊'},
  survival:{label:'生存恢復',ids:['09A','36A','10A','36B'],variant:'survival',spec:'召喚'},
  tempo:{label:'高頻施放',ids:['01A','13A','22A','29B'],variant:'tempo',spec:'直擊'},
  hybrid:{label:'均衡混合',ids:['03A','24B','20A','36A'],variant:'crit',spec:'直擊'}
};
function player(id, ids, tier, variant, quality, spec, itemMode=false) {
  const ranks=Object.fromEntries(ids.map(s=>[s,tier]));
  assert.equal(ids.length,Object.keys(ranks).length);
  for(const s of ids)assert.ok(skillIds.includes(s),s);
  const {gear,slots}=equipment(tier,variant,quality);
  const items=itemMode?C.items.map(x=>x.id):[];
  return {id,model:{...baseline,ranks,gear,spec,items},slots,certificate:certificate(ranks,items,slots.length?tier:0)};
}
// Seeds drawn uniformly across uint32 space; two disjoint reproducible blocks.
function roll(seed) {let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const seedgen=roll(20261220);
const seeds=Array.from({length:128},()=>Math.floor(seedgen()*4294967296));
assert.equal(new Set(seeds).size,128);
const types={
  mob:{hp:1,atk:1,speed:2,cd:2.6,reach:1},
  pack:{hp:.58,atk:.55,speed:2.6,cd:2.9,reach:1},
  tank:{hp:3.1,atk:1.25,speed:1.15,cd:3.2,reach:1.2},
  striker:{hp:.78,atk:2.15,speed:2.7,cd:3.5,reach:1.1},
  caster:{hp:1.18,atk:1.15,speed:1.75,cd:3.1,reach:3.4},
  boss:{hp:14,atk:3.8,speed:1.45,cd:2.8,reach:2.2}
};
const encounters={
  first:{n:18,pool:['mob','mob','pack','mob','striker'],hp:100,attack:15,bossHP:650,bossAttack:31},
  firstLow:{n:12,pool:['mob','pack'],hp:90,attack:13,bossHP:480,bossAttack:24},
  firstCeil:{n:26,pool:['mob','mob','pack','striker','caster'],hp:115,attack:17,bossHP:900,bossAttack:36},
  low:{n:14,pool:['mob','pack','caster'],hp:140,attack:19,bossHP:900,bossAttack:38},
  mid:{n:32,pool:['mob','pack','tank','caster','striker'],hp:175,attack:21,bossHP:1250,bossAttack:48},
  swarm:{n:74,pool:['pack','pack','mob','pack','striker'],hp:130,attack:17,bossHP:1200,bossAttack:48},
  durable:{n:15,pool:['tank','tank','mob'],hp:165,attack:19,bossHP:1650,bossAttack:54},
  fast:{n:32,pool:['striker','pack','striker'],hp:154,attack:19,bossHP:1150,bossAttack:46},
  ranged:{n:27,pool:['caster','caster','pack'],hp:150,attack:21,bossHP:1470,bossAttack:54},
  bossHeavy:{n:22,pool:['pack','mob','caster'],hp:142,attack:18,bossHP:3400,bossAttack:68}
};
function arena(key, seed, {hp=1, attack=1, bossHP=hp,bossAttack=attack,n,compressed=false,bossAt,variance=true}={}) {
  const rand=roll((seed^0x2963595d)>>>0), d=encounters[key], N=n??d.n;
  const radius=()=>10+2*rand(), angle=()=>rand()*Math.PI*2;
  function enemy(type,at) {
    const x=types[type];
    const life=type==='boss'?d.bossHP*bossHP:d.hp*x.hp*hp;
    const hit=type==='boss'?d.bossAttack*bossAttack:d.attack*x.atk*attack;
    return {at,type,hp:Math.max(1,Math.round(life)),attack:Math.round(hit),cd:x.cd,reach:x.reach,speed:x.speed,distance:radius(),angle:angle()};
  }
  const mobs=Array.from({length:N},(_,i)=>{
    const u=rand(),v=rand();
    const type=d.pool[(variance?Math.floor(u*d.pool.length):i)%d.pool.length];
    const at=(i===0?0:1+116*(i+.65*(variance?v:.5))/N);
    return enemy(type,compressed?4*Math.floor(i/Math.ceil(N/4)):at);
  });
  const boss=enemy('boss',90);
  return {mobs,boss,legacyBossAt:bossAt??(compressed?12:90)};
}

const builds={};
const encDefs={};
const jobs=[];
function add(group,label,build,key,opts={},runtime={},use128=false) {
  const name=group+'/'+label;
  assert.ok(!jobs.some(x=>x.id===name),name);
  builds[build.id]=build;
  const k=JSON.stringify([key,opts]);
  encDefs[k]={key,opts};
  jobs.push({group,label,id:name,build:build.id,encounter:k,runtime,use128});
}
const early={
  none:[], aoe:['25A'], single:['01B'], dot:['11A'], summon:['10A'],
  few:['01B','07B','10A'], allI:skillIds
};
for(const [k,ids] of Object.entries(early))for(const qual of [0,1]){
  const p=player(k+'-I-q'+qual,ids,1,'coverage',qual,'直擊');
  for(const scene of ['firstLow','first','firstCeil'])add('R2',p.id+'-'+scene,p,scene,{}, {},true);
}
for(const [k,g] of Object.entries(groups)){
  for(let tier=1;tier<=4;tier++) for(const q of [0,1,1.18]){
    const p=player(k+'-'+tier+'-q'+q,g.ids,tier,g.variant,q,g.spec);
    // Fixed shared encounter by rank across all styles and all gear qualities.
    add('R4',p.id,p,'mid',{hp:[.70,1,1.55,2.3][tier-1],attack:[.8,1,1.25,1.7][tier-1]});
  }
  const high=player(k+'-IV-cultivated',g.ids,4,g.variant,1.18,g.spec);
  // IV quality is 86% of the allowed roll interval, not a perfect drop.
  // Deliberately broad finite brackets; no result sets the actual 200th stage.
  for(const [mark,h,a,b] of [['free',.35,.30,.45],['base',.85,.75,1],['medium',1.35,1.25,1.7],['hard',2.3,1.65,3.2],['edge',3.5,2.1,4.9],['over',5.2,2.7,7.8]]){
    add('R6',k+'-'+mark,high,'bossHeavy',{hp:h,attack:a,bossHP:b,bossAttack:a,n:42}, {},true);
  }
}
for(const k of ['aoe','single','control','survival','hybrid']){
  const g=groups[k];
  const p=player(k+'-II-pressure',g.ids,2,g.variant,1,g.spec);
  for(const scene of ['low','mid','swarm','durable','fast','ranged','bossHeavy'])add('R5',k+'-'+scene,p,scene);
}
const stress=player('all-IV-40-items',skillIds,4,'tempo',1.18,'直擊',true);
const stressBare=player('all-IV-no-items',skillIds,4,'tempo',1.18,'直擊');
for(const p of [stress,stressBare]) {
  for(const scene of ['swarm','bossHeavy'])add('R6S',p.id+'-'+scene,p,scene,{hp:8,attack:2.7,bossHP:12,bossAttack:2.7,n:92}, {},true);
}
for(const [k,g] of Object.entries(groups)){
  const p=player(k+'-II-R8',g.ids,2,g.variant,1,g.spec);
  const scene=k==='single'?'bossHeavy':k==='aoe'?'swarm':'mid';
  for(const mode of ['formal','clock','compressed','historical'])add('R8',k+'-'+mode,p,scene,{hp:1,attack:1,...(mode==='compressed'?{compressed:true}:{})},
    mode==='historical'?{historical:k==='single'?'boss':k==='aoe'?'pack':'mix'}:mode==='formal'?{}:{mode:'legacy-gate'});
}
const traitProbes=[
  ['cd','tempo','mid'],['area','aoe','swarm'],['qty','summon','mid'],
  ['dur','dot','durable'],['dotrate','dot','durable'],['summonrate','summon','mid'],
  ['regen','survival','bossHeavy'],['onkill','survival','swarm']
];
for(const [trait,k,scene] of traitProbes){
  const g=groups[k];
  // Add/remove one candidate I secondary magnitude, not a whole hidden bonus;
  // native envelope effects are diagnostic and need not correspond to gear obtainable without other traits.
  const base=player(k+'-II-affix-baseline',g.ids,2,g.variant,1,g.spec);
  for(const level of [0,1]) {
    const p=structuredClone(base);p.id=k+'-II-affix-'+trait+'-'+level;
    p.model.gear[trait]=level?(base.model.gear[trait]??0)+affixInfo[trait]:base.model.gear[trait]??0;
    p.override={trait,delta:level*affixInfo[trait],synthetic:true};
    for(const mode of ['formal','compressed'])add('R8T',trait+'-'+level+'-'+mode,p,scene,{...(mode==='compressed'?{compressed:true}:{})},
      mode==='formal'?{}:{mode:'legacy-gate'});
  }
}
for(const k of ['aoe','single','survival','hybrid']){
  const g=groups[k];
  const p=player(k+'-II-R7',g.ids,2,g.variant,1,g.spec);
  add('R7',k+'-stochastic',p,'mid');
  add('R7',k+'-fixed',p,'mid',{variance:false});
  for(const step of [.125,.5])add('R7',k+'-step'+step,p,'mid',{}, {step},true);
}
// The initial R6 envelope saturated for most styles. A second bounded, stronger
// follow-up uses unchanged mature builds to find useful failure boundaries.
for (const k of Object.keys(groups)) {
  const p=builds[k+'-IV-cultivated'];
  for (const [id,h,a,b] of [['upper-A',7.5,3.2,10.5],['upper-B',10,4.5,14],['upper-C',14,5.5,19]])
    add('R6B',k+'-'+id,p,'bossHeavy',{hp:h,attack:a,bossHP:b,bossAttack:a,n:42},{},true);
}
for(const [build,key,opts] of [
  ['aoe-I-q0','firstCeil',{n:23}],
  ['summon-I-q0','first',{attack:.78,bossAttack:.84}]
]){
  const p=builds[build];
  for(const step of [.25,.125,.5]) add('R7B',build+'-step'+step,p,key,opts,{step},true);
}
const archived = await import('data:text/javascript;base64,'+Buffer.from(read('./models.mjs')+'\nexport {fight as archivedFight};').toString('base64'));
const historicalP={p:C.skills,a:C.items};
function simulate(job,seed,extra={}){
  const b=builds[job.build];
  const {key,opts}=encDefs[job.encounter];
  if(job.runtime.historical) {
    // Exact old code with unchanged historical enemy generator, copied import only.
    // The old mixed preset contains multiple bosses; do not interpret this as a matched-roster treatment.
    const r=archived.archivedFight(historicalP,b.model,1,job.runtime.historical,seed,{hp:1150,attack:108,crit:.05,enemy:.9});
    return {outcome:r.end,time:r.sec,hp:null,healthRatio:r.hp,remaining:r.remaining,evt:r.evt,damage:r.damage};
  }
  const encounter=arena(key,seed,opts);
  const res=simulateBattle({player:b.model,encounter,seed,...job.runtime,...extra});
  assert.equal(res.planned,encounter.mobs.length+1);
  assert.ok(res.spawned<=res.planned&&res.killed<=res.spawned);
  assert.equal(res.remaining,res.planned-res.killed);
  if(job.runtime.mode!=='legacy-gate') {
    assert.ok(res.time<=180 && res.hp>=0 && res.hp<=res.maxHp);
    if(res.outcome==='win') assert.ok(res.time>=120&&res.remaining===0&&res.bossDeath!==null);
    if(res.outcome==='death') assert.equal(res.hp,0);
    if(res.outcome==='timeout') assert.ok(res.time===180&&res.remaining>0);
  }
  return res;
}
const metrics=['time','hp','healthRatio','bossDeath','lastMobDeath','planned','spawned','killed','remaining','active','peak','plannedMobs','spawnedMobs','killedMobs'];
const phaseKeys=['spawned','spawnedMobs','killed','killedMobs','peak','damage','taken','heal','regen','casts'];
const eventKeys=['roots','P','S','T','I','R','K','Q','heal','peakPerTick','pendingPeak'];
const snapKeys=['hp','active','mobs','remaining','spawned','planned'];
const damageKeys=['P','S','T','I','execute'];
const rounded=x=>x===null||x===undefined?null:Number(x.toFixed(6));
const fields=['outcome',...metrics,...['at90','at120'].flatMap(s=>snapKeys.map(k=>s+'.'+k)), ...[0,1,2].flatMap(i=>phaseKeys.map(k=>'phases.'+i+'.'+k)),...eventKeys.map(k=>'evt.'+k),...damageKeys.map(k=>'damage.'+k)];
function field(x,k){return k.split('.').reduce((a,key)=>a?.[key],x);}
function quantile(a,p) {return a.length?a[Math.floor(p*(a.length-1))]:null;}
function stats(data) {
  const a=data.filter(Number.isFinite).toSorted((x,y)=>x-y), sum=a.reduce((s,x)=>s+x,0);
  return {n:a.length,mean:a.length?rounded(sum/a.length):null,min:a[0]??null,p10:quantile(a,.1),p50:quantile(a,.5),p90:quantile(a,.9),max:a.at(-1)??null};
}
function ci(k,n){
  const p=k/n,z=1.959963984540054,d=1+z*z/n;
  const m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n**2)/d;
  return [rounded(Math.max(0,m-h)),rounded(Math.min(1,m+h))];
}
function encode(a){return gzipSync(JSON.stringify(a), {level:9}).toString('base64');}
function summarize(job, raw) {
  const n=raw.length;
  const outcomes={win:0,death:0,timeout:0};
  for(const x of raw){outcomes[x.outcome]++;assert.ok(['win','death','timeout'].includes(x.outcome));}
  const diag=Object.fromEntries(fields.slice(1).map(k=>[k,stats(raw.map(x=>rounded(field(x,k))))]));
  const both=raw.filter(x=>x.bossDeath!=null&&x.lastMobDeath!=null);
  function extreme(k,max) {
    const a=raw.map((r,i)=>({i,x:field(r,k)})).filter(x=>Number.isFinite(x.x));
    a.sort((x,y)=>max?y.x-x.x:x.x-y.x); return a.length?{seed:seeds[a[0].i],value:rounded(a[0].x)}:null;
  }
  return {id:job.id,n,outcomes,win:rounded(outcomes.win/n),wilson95:ci(outcomes.win,n),diag,
    terminal:{deathTime:stats(raw.filter(r=>r.outcome==='death').map(r=>r.time)),winTime:stats(raw.filter(r=>r.outcome==='win').map(r=>r.time)),
    bossFirst:both.filter(x=>x.bossDeath<x.lastMobDeath).length,mobsFirst:both.filter(x=>x.lastMobDeath<x.bossDeath).length,sameTick:both.filter(x=>x.lastMobDeath===x.bossDeath).length,both:both.length,
    timeoutBossAlive:raw.filter(x=>x.outcome==='timeout'&&x.bossDeath==null).length,
    timeoutMobsAlive:raw.filter(x=>x.outcome==='timeout'&&x.killedMobs<x.plannedMobs).length},
    extremes:{mostRemaining:extreme('remaining',true),lowestHp:extreme('hp',false),earliestDeath:raw.some(x=>x.outcome==='death')?seeds[raw.reduce((best,r,i)=>r.outcome==='death'&&(best<0||r.time<raw[best].time)?i:best,-1)]:null,largestPeak:extreme('peak',true)},
    activity:{skillSeen:[...new Set(raw.flatMap(x=>Object.keys(x.cast??{})))].sort(),itemSeen:[...new Set(raw.flatMap(x=>Object.keys(x.itemUsed??{})))].sort()}};
}

async function run(){
  const output=resolve(process.argv[2]??'/tmp/wandao-battle-third');
  const only=process.env.BATTLE_THIRD_ONLY?.split(',')??null;
  mkdirSync(output,{recursive:true});
  const readRaw={}; const summary=[];
  for(const job of jobs.filter(x=>!only||only.includes(x.group))) {
    const unitRange=job.use128?128:64;
    const raw=seeds.slice(0,unitRange).map(s=>simulate(job,s));
    const count=raw.filter(r=>r.outcome==='win').length;
    // Early screening cannot discard a borderline row. Widen new rows where 64-seed interval contains a design success boundary.
    if(unitRange===64&&[.25,.5,.75].some(c=>{const [l,h]=ci(count,64);return l<=c&&h>=c;}))
      for(const s of seeds.slice(64))raw.push(simulate(job,s));
    summary.push(summarize(job,raw));
    readRaw[job.id]=raw.map(x=>fields.map(k=>k==='outcome'?x.outcome:rounded(field(x,k))));
  }
  const compare=(left,right)=>{
    const n=Math.min(left.length,right.length),d={same:0,firstWinsOnly:0,secondWinsOnly:0,time:[],health:[]};
    for(let i=0;i<n;i++){
      const a=left[i],b=right[i]; const winA=a[0]==='win',winB=b[0]==='win';
      if(a[0]===b[0])d.same++;
      if(winA&&!winB)d.firstWinsOnly++;
      if(winB&&!winA)d.secondWinsOnly++;
      d.time.push(a[1]-b[1]);d.health.push(a[3]-b[3]);
    }
    return {n,sameOutcome:d.same,firstWinsOnly:d.firstWinsOnly,secondWinsOnly:d.secondWinsOnly,timeDelta:stats(d.time),healthRatioDelta:stats(d.health)};
  };
  const pairs={};
  // The same input seed does not align per-attack RNG across trajectories with different event counts.
  // Pairing does hold roster, mob properties, and initial geometry fixed in the structural controls.
  for(const k of Object.keys(groups)){
    const a=readRaw['R8/'+k+'-formal'];
    if(a)for(const mode of ['clock','compressed','historical'])pairs['R8/'+k+'-'+mode]=compare(a,readRaw['R8/'+k+'-'+mode]);
  }
  for(const k of ['aoe','single','survival','hybrid']){
    const a=readRaw['R7/'+k+'-stochastic'];
    if(a) for(const mode of ['fixed','step0.125','step0.5'])pairs['R7/'+k+'-'+mode]=compare(a,readRaw['R7/'+k+'-'+mode]);
  }
  for (const [trait] of traitProbes)
    for (const mode of ['formal','compressed']) if(readRaw['R8T/'+trait+'-1-'+mode])
      pairs['R8T/'+trait+'-'+mode]=compare(readRaw['R8T/'+trait+'-1-'+mode],readRaw['R8T/'+trait+'-0-'+mode]);
  for(const k of ['aoe-I-q0','summon-I-q0']){
    const a=readRaw['R7B/'+k+'-step0.25'];
    if(a) for(const step of [.125,.5])pairs['R7B/'+k+'-step'+step]=compare(a,readRaw['R7B/'+k+'-step'+step]);
  }
  const representative=[
    ['R2/aoe-I-q0-first',0],['R2/none-I-q0-first',0],
    ['R2/dot-I-q0-first',3],['R5/control-swarm',7],
    ['R5/survival-ranged',8],['R6S/all-IV-40-items-swarm',0],['R6/single-edge',3]
  ].filter(([id])=>readRaw[id]);
  const speedProofs=[];
  const evidence=representative.map(([id,index])=>{
    const j=jobs.find(x=>x.id===id), seed=seeds[index];
    const base=simulate(j,seed,{trace:true,timeline:true});
    const equal=[];
    for(const speed of [1,2,3,4,5]){
      assert.deepEqual(simulate(j,seed,{trace:true,timeline:true,speed}),base);
      equal.push(speed);
    }
    speedProofs.push({id,seed,matched:equal,eventCount:base.events.length});
    return {id,seed,log:base};
  });
  const report={basis:APPROVED,archivedBasis:C.basis,fields,seedStrategy:'mulberry32(master=20261220), 64 base, 128 early and bracket, and expanded when 64 Wilson interval brackets 25/50/75%; cross-cell common seeds, generator independent of battle RNG',seeds,
    variants:encounters,groups,configurations:builds,encounterOverrides:encDefs,jobs:jobs.filter(j=>readRaw[j.id]),probes:traitProbes,
    definitions:{bracket:'戰鬥代理壓力包絡，不是第200關落地；每流派4招 IV。',R4:'同階比較共用同一情境；跨階情境難度不同。',R8:'clock only changes gate/deadline, compressed separately moves releases and boss timing, historical runs original code and mismatched roster. Not direct model causality.',timeline:'phase [0,90), [90,120), [120,180], observed until terminal. at90/120 are pre-resolution snapshots; missing denotes combat ended.',affix:'人工單詞綴差分是局部機制敏感度，不是新詞綴確定值或可直接取得的裝備。',rate:'Wilson descriptive per cell; paired experimental designs are not independent of each other.',representative:'records preserve unrounded event payloads; summary rows round numeric values to six decimal places.'},
    total:summary.reduce((s,x)=>s+x.n,0),summary,speedProofs,pairs,encoding:'gzip + base64 JSON',raw:encode(readRaw),traces:encode(evidence)};
  writeFileSync(resolve(output,'battle-third-results.json'),JSON.stringify(report)+'\n');
  console.log(JSON.stringify({path:resolve(output,'battle-third-results.json'),total:report.total,cells:summary.length,speedProofs},null,2));
}
await run();
