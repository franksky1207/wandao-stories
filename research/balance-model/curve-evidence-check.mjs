// Postrun independent checks; no research outcomes are synthesized by this file.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base=new URL('.',import.meta.url);
const source=name=>readFileSync(new URL(name,base));
const archived={
 basis:'af847d493895db9a71b130b4d4a69ea2468e5a45',
 sourceCommit:'b2e7299c2f1625a9d246302e14c2097a50cb9bc7',
 modelSha:'b3abc45db122dee9c17e5aa8fc0b09dbda29824a3a330f7ed98e7172ef1bc791',
};
const sha=(name,expected,basis)=>{
 // Only the declared archived model fingerprint resolves to its pinned
 // source revision. Explicit new-result paths still verify current sources.
 const bytes=name==='battle-precision-model.mjs'&&basis===archived.basis&&expected===archived.modelSha
  ? execFileSync('git',['show',archived.sourceCommit+':research/balance-model/'+name],{
    cwd:fileURLToPath(new URL('../../',base))
   }) : source(name);
 return createHash('sha256').update(bytes).digest('hex');
};
const file=(i,name)=>JSON.parse(readFileSync(process.argv[i]??new URL(name,base),'utf8'));
const p0=file(2,'battle-dense-stages.json'), p1=file(3,'battle-dense-endpoint.json');
for(const k of ['configs','fingerprints','seedBank','rawKeys','engine','basis','step'])assert.deepEqual(p0[k],p1[k],k);
const p={...p0,summary:[...p0.summary,...p1.summary],n:p0.n+p1.n};
const unpack=x=>JSON.parse(gunzipSync(Buffer.from(x.packed,'base64')));
const raw={...unpack(p0),...unpack(p1)};
const col=new Map(p.rawKeys.map((s,i)=>[s,i]));
const by=Object.fromEntries(p.summary.map(x=>[x.id,x]));
assert.deepEqual(Object.keys(p.configs).sort(),['A','B','C']);
const known=p.fingerprints??{};
for(const [n,h] of Object.entries(known))assert.equal(sha(n,h,p.basis),h,n);
assert.equal(p.engine,'battle-precision-model.mjs','不能把校準舊引擎當作最終數據');
assert.equal(Object.keys(raw).length,p.summary.length);
const get=(r,k)=>r[col.get(k)];
const expected=(t,z)=>[Math.min(t,90),Math.max(0,Math.min(t,120)-90),Math.max(0,t-120)][z];
const epsilon=.00004;
let complete=0,n=0,loss=0,phaseChecks=0;
for(const s of p.summary){
  const rows=raw[s.id]; assert.equal(rows.length,s.n,s.id);
  assert.equal(s.wins,rows.filter(x=>x.r[0]==='win').length);
  assert.equal(s.deaths,rows.filter(x=>x.r[0]==='death').length);
  assert.equal(s.timeouts,rows.filter(x=>x.r[0]==='timeout').length);
  assert.equal(s.wins+s.deaths+s.timeouts,s.n); n+=s.n;loss+=s.deaths+s.timeouts;
  for(const {r,used} of rows){
    const end=get(r,'s'); assert.ok(end>=0&&end<=180,s.id);
    if(r[0]==='win')assert.ok(end>=120&&get(r,'finalHp')>0&&get(r,'remaining')===0&&get(r,'bossDeath')>=90,s.id);
    if(r[0]==='timeout')assert.equal(end,180,s.id);
    if(r[0]==='death')assert.equal(get(r,'finalHp'),0,s.id);
    assert.ok(get(r,'killedMobs')<=get(r,'spawnedMobs'),s.id);
    if(used){assert.equal(new Set(used.skills).size,used.skills.length);assert.ok(used.skills.length<=64);assert.equal(new Set(used.items).size,used.items.length);assert.ok(used.items.length<=40);}
    for(const [i,k] of ['pre90','mixed90_120','cleanup120_180'].entries()){
      const sum=x=>get(r,k+'.'+x);
      assert.ok(Math.abs(sum('durationSeconds')-expected(end,i))<epsilon,s.id+" duration");
      assert.ok(Math.abs(sum('emptySeconds')+sum('exactlyOneEnemySeconds')+sum('multiEnemySeconds')-expected(end,i))<epsilon,s.id+" partitions");
      assert.ok(sum('enemySeconds')+epsilon>=sum('exactlyOneEnemySeconds')+2*sum('multiEnemySeconds'),s.id+" integral");
      if(col.has(k+'.cooldownReadyOpportunities')) assert.ok(sum('cooldownReadyWithoutTarget')<=sum('cooldownReadyOpportunities'));
      if(col.has(k+'.effectiveRoots'))assert.ok(sum('effectiveRoots')<=sum('casts'));
      phaseChecks++;
    }
  }
}
assert.equal(n,p.n);
const cdfs={};
for(const name of ['A','B','C']){
 const arr=p.configs[name];assert.equal(arr.length,200);
 const seen=new Map();
 for(const [i,a] of arr.entries()){
  assert.equal(a.stage,i+1);assert.ok(a.count>=1);assert.equal(a.bossAt,90);
  for(const m of a.pool)assert.ok(p.mobs.some(q=>q.id===m&&q.unlock<=a.stage),m);
  const list=seen.get(a.archetype)??[];list.push(a);seen.set(a.archetype,list);
  assert.ok(by[name+'/stage-'+a.stage]?.n>1);complete++;
 }
 assert.equal(seen.size,40);assert.ok([...seen.values()].every(z=>z.length===5&&z.slice(1).every((a,i)=>a.bossHp>z[i].bossHp)));
 cdfs[name]=Object.fromEntries(['ivInitial','ivOrdinary','ivMatched','ivWash','ivHigh','ivPerfect'].map(k=>{
  const a=by[name+'/end/'+k];return [k,[a.wins,a.n,a.interval95]];
 }));
}
for(const k of ['ivInitial','ivOrdinary','ivMatched','ivWash','ivHigh','ivPerfect','ivPartial','iiiIVGear','iiiFull']){
 const [a,b,c]=['A','B','C'].map(v=>raw[v+'/end/'+k]);
 assert.equal(a.length,b.length,k);assert.equal(b.length,c.length,k);
 for(let i=0;i<a.length;i++) {assert.deepEqual(a[i].loadout.gear,b[i].loadout.gear,k);assert.deepEqual(b[i].loadout.gear,c[i].loadout.gear,k);}
}
console.log(JSON.stringify({caseRows:p.summary.length,trials:n,ordinaryTrialsPerCurve:cdfs.A.ivOrdinary[1],noWin:loss,verifiedStages:complete,verifiedPhaseRows:phaseChecks,cdfs}));
