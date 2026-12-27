import fs from 'node:fs';
// Exact copied precision comparator from 3f-driver.mjs (not the battle model); importing driver would load old pure-career dependencies.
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

const rows=[];
for(const p of fs.readdirSync('endgame').filter(x=>/^(pilot|holdout|curve|growth|curve-growth)-.*\.jsonl$/.test(x)))for(const line of fs.readFileSync('endgame/'+p,'utf8').trim().split('\n').filter(Boolean)){let x=JSON.parse(line);rows.push({...x,version:x.purpose.split('|')[0],batch:p.split('-')[0]});}
const m=new Map();
for(let r of rows){let k=[r.version,r.stage,r.build,r.seed].join('|');if(!m.has(k))m.set(k,{});m.get(k)[r.step]=r;}
let pairs=[],jobs=[];
for(let p of m.values()){
 const a=p[.025],b=p[.0125];if(!a||!b)throw Error('missing pair '+JSON.stringify(Object.keys(p)));
 const flags=compare(a,b);
 const obj={version:b.version,stage:b.stage,build:b.build,seed:b.seed,coarse:b.step===.025?null:a.inputHash,main:b.inputHash,flags};
 pairs.push(obj);
 if(flags.length)jobs.push({...obj,step:.00625,purpose:'precision-flag:'+flags.join(','),observation:'debug'});
}
fs.writeFileSync('endgame/precision-jobs.json',JSON.stringify(jobs,null,2));
fs.writeFileSync('endgame/precision-pairs.json',JSON.stringify(pairs,null,2));
console.log('pairs',pairs.length,'fine targeted',jobs.length);
