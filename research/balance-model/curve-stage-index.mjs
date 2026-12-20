// Readable, machine-sortable 600-row view of the fully archived stage matrix.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const d=JSON.parse(readFileSync(process.argv[2]??new URL('./battle-dense-stages.json',import.meta.url),'utf8'));
const raw=JSON.parse(gunzipSync(Buffer.from(d.packed,'base64')));
const curveIds=['A','B','C'], summary=Object.fromEntries(d.summary.map(x=>[x.id,x]));
const keys=d.rawKeys??d.fields;
const rowIndex=new Map(keys.map((k,i)=>[k,i]));
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const med=a=>a.toSorted((x,y)=>x-y)[Math.floor((a.length-1)*.5)]??'';
const value=(rows,key)=>med(rows.map(r=>r[rowIndex.get(key)]).filter(Number.isFinite));
const numberFields=keys.slice(1).filter(key=>{
 const idx=rowIndex.get(key);
 return Object.values(raw).slice(0,10).some(rows=>rows.some(x=>Number.isFinite((x.r??x)[idx])));
});
const toCSV=(a)=>a.map(x=>x==null?'':typeof x==='string'?'"'+x.replaceAll('"','""')+'"':String(x)).join(',');
const out=[toCSV(['curve','stage','mobCount','bossId','bossHP','bossAttack','mobHP','mobAttack','eligibleMobIds','samples','win','death','timeout','wilson95Low','wilson95High',
 ...numberFields.map(k=>k+'P50')])];
for(const id of curveIds){
 const configs=d.configs[id];assert.deepEqual(configs.map(x=>x.stage),seq(200,i=>i+1));
 const bosses=new Map();
 for(const cfg of configs){
  (bosses.get(cfg.archetype)??bosses.set(cfg.archetype,[]).get(cfg.archetype)).push(cfg);
  assert.ok(cfg.pool.every(m=>d.mobs.find(f=>f.id===m)?.unlock<=cfg.stage));
  const k=id+'/stage-'+cfg.stage, s=summary[k], rr=raw[k];
  assert.ok(s&&rr?.length===s.n,k);
  const rows=rr.map(x=>x.r??x);
  const counts=['win','death','timeout'].map(o=>rows.filter(t=>t[0]===o).length);
  assert.deepEqual(counts,[s.wins,s.deaths,s.timeouts]);
  for(const t of rows)if(t[0]==='win'){
    assert.ok(t[rowIndex.get('s')]>=120&&t[rowIndex.get('s')]<=180&&t[rowIndex.get('finalHp')]>0&&t[rowIndex.get('remaining')]===0,k);
  }
  out.push(toCSV([id,cfg.stage,cfg.count,cfg.archetype,cfg.bossHp,cfg.bossAttack,cfg.mobHp,cfg.mobAttack,cfg.pool.join(' '),s.n,...counts,...s.interval95,
     ...numberFields.map(k=>value(rows,k))]));
 }
 assert.equal(bosses.size,40);
 for(const v of bosses.values())assert.equal(v.length,5);
}
assert.equal(out.length,601);
console.log(out.join('\n'));
