import assert from 'node:assert/strict';
import {createHash as nodeHash,randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(process.argv[2]??path.join(here,'..'));
const runtime=path.resolve(process.argv[3]??path.join(root,'src/battle/engine'));
const old=await import(pathToFileURL(path.join(root,'research/balance-model/off-campus-v2/catalog.mjs')));
const n=await import(pathToFileURL(path.join(runtime,'catalog.mjs')));
const {createHash,sha256,hex}=await import(pathToFileURL(path.join(runtime,'sha256.mjs')));
assert.equal(n.sourceFingerprint,old.sourceFingerprint);
assert.deepEqual(n.catalog,old.catalog);
for(let len of [0,1,55,56,63,64,65,127,128,129,1000,65536]){
 const buf=randomBytes(len);assert.equal(hex(sha256(buf)),nodeHash('sha256').update(buf).digest('hex'));
 assert.equal(createHash('sha256').update(buf.subarray(0,len>>1)).update(buf.subarray(len>>1)).digest('hex'),nodeHash('sha256').update(buf).digest('hex'));
}
for(const value of ['','abc','混合文字😀','\ud800']){
 assert.equal(hex(sha256(value)),nodeHash('sha256').update(value).digest('hex'));
}
for(let seed of [0,1,999,4294967295]) for(let stream of ['battle','命中','spawn']) for(let key of [null,[],['actor','擊',7],{a:1,b:'😀'}]){
 assert.equal(n.seedFor(seed,stream,key),old.seedFor(seed,stream,key));
 const a=n.seededRandom(seed,stream,key),b=old.seededRandom(seed,stream,key);
 for(let i=0;i<20;i++)assert.equal(a(),b());
}
assert.deepEqual(n.defaultParams,old.defaultParams);
for(const build of [{},{skills:{'01A':1}},{skills:{'09A':1}},{skills:{'01A':3,'01B':3},items:['01D']}]){
 assert.deepEqual(n.normalizeBuild(build),old.normalizeBuild(build));
}
assert.throws(()=>n.normalizeBuild({skills:{'01A':1},items:['01D']}));
assert.notEqual(n.modelFingerprint(),old.modelFingerprint());
console.log('full catalog, legal build, default parameters, UTF8/binary SHA and RNG parity; source fingerprint',n.sourceFingerprint,'runtime:',n.fingerprintStatus);
