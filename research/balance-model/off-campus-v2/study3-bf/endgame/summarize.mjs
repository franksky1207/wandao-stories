import fs from 'node:fs';
import zlib from 'node:zlib';
// Exactly the adopted comparator logic (same as 3f-driver.mjs, no engine duplication).
const frac=(a,b)=>Math.max(Math.abs(a),Math.abs(b));
const differs=(a,b,floor,rel)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)>Math.max(floor,rel*frac(a,b));
function compare(a,b){
 const f=[];
 if(a.outcome!==b.outcome)f.push('outcome');
 if(a.reason!==b.reason)f.push('reason');
 for(const k of ['planned','spawned','killed'])if(a.counts[k]!==b.counts[k])f.push(k);
 if(differs(a.time,b.time,.05,.02))f.push('elapsed');
 if(differs(a.hp,b.hp,.02*Math.max(a.maxHp,b.maxHp),0))f.push('remainingHp');
 if(differs(a.minHp,b.minHp,.02*Math.max(a.maxHp,b.maxHp),0))f.push('minimumHp');
 for(const k of ['received','healed'])if(differs(a[k],b[k],.01*Math.max(a.maxHp,b.maxHp),.03))f.push(k);
 for(const k of ['roots','skillRoots','appliedHits'])if(differs(a.stats?.[k],b.stats?.[k],1,.02))f.push(k);
 for(const k of ['damage','healed'])if(differs(a.playerStats?.[k],b.playerStats?.[k],.01*Math.max(a.maxHp,b.maxHp),.03))f.push('player'+k);
 if(differs(a.hardSeconds,b.hardSeconds,.05,.02))f.push('playerHardControlSeconds');
 return f;
}
const top=['outcome','reason','planned','spawned','killed'];
const files=fs.readdirSync('endgame').filter(x=>/^(pilot|holdout|curve|growth|curve-growth|fine)-.*\.jsonl$/.test(x));
let rs=[],runs={},jobs={};
for(let p of files){let r=fs.readFileSync('endgame/'+p,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
 let summary=JSON.parse(fs.readFileSync('endgame/'+p+'.summary.json','utf8'));runs[p]={summary,rows:r};rs.push(...r.map(x=>({...x,version:x.purpose.split('|')[0],file:p}))); }
for(const p of fs.readdirSync('endgame').filter(x=>x.endsWith('-jobs.json')))jobs[p]=JSON.parse(fs.readFileSync('endgame/'+p,'utf8'));
const map=new Map();
for(let x of rs){let k=[x.version,x.stage,x.build,x.seed].join('|');if(!map.has(k))map.set(k,{});if(map.get(k)[x.step])throw Error('duplicate step '+k);map.get(k)[x.step]=x;}
const pairs=[];
for(let p of map.values()){
 let a=p[.025],b=p[.0125],c=p[.00625];if(!a||!b)throw Error('missing pair');
 let f=compare(a,b);if(f.length&&!c)throw Error('missing required precision reference '+b.inputHash);
 let fine=c?compare(b,c):[];
 pairs.push({version:b.version,stage:b.stage,build:b.build,seed:b.seed,coarseFlags:f,referenceFlags:fine,materialOutcomeUnresolved:fine.some(x=>top.includes(x)),rows:[a,b,c].filter(Boolean).map(x=>({step:x.step,result:x.outcome,time:x.time,minHp:x.minHp,maxHp:x.maxHp,hp:x.hp,received:x.received,healed:x.healed,killed:x.counts.killed,planned:x.counts.planned,fingerprint:x.inputHash,digest:x.authorityDigest}))});
}
const s={rows:rs.length,calls:rs.filter(x=>!x.reused).length,reused:rs.filter(x=>x.reused).length,steps:{},workers:[2],runs:Object.fromEntries(Object.entries(runs).map(([k,v])=>[k,v.summary])),totalRunWallMs:Object.values(runs).reduce((a,b)=>a+b.summary.wallMs,0),cpuMs:rs.filter(x=>!x.reused&&x.cpuScope==='thread').reduce((a,b)=>a+b.cpuMs,0),cpuScopeCounts:{},pairs:pairs.length,refPairs:pairs.filter(p=>p.rows.length===3).length,coarseFlagPairs:pairs.filter(p=>p.coarseFlags.length).length,referenceFlagPairs:pairs.filter(p=>p.referenceFlags.length).length,coarseOutcomeFlips:pairs.filter(p=>p.coarseFlags.some(x=>top.includes(x))).length,referenceOutcomeUnresolved:pairs.filter(p=>p.materialOutcomeUnresolved).length};
for(let x of rs){let k=x.step;s.steps[k]??={calls:0,reused:0};s.steps[k][x.reused?'reused':'calls']++;if(!x.reused)s.cpuScopeCounts[x.cpuScope]=(s.cpuScopeCounts[x.cpuScope]??0)+1;}
fs.writeFileSync('endgame/evidence-index.json',JSON.stringify({summary:s,pairs},null,2)+'\n');
fs.writeFileSync('endgame/evidence.json.gz',zlib.gzipSync(JSON.stringify({scope:'research only; no progression awarded',summary:s,jobs,runs}),{level:9,mtime:0}));
console.log(JSON.stringify(s,null,2));
