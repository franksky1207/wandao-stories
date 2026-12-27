import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash as native} from 'node:crypto';
import {createHash,sha256,hex} from './sha256.mjs';
const ref=b=>native('sha256').update(b).digest('hex');
test('single input and all block boundaries match native SHA-256', ()=>{
 for(const n of [0,1,7,55,56,57,63,64,65,119,120,121,127,128,129,1024,65537]){
 const b=Uint8Array.from({length:n},(_,i)=>(i*29+11)%256);assert.equal(hex(sha256(b)),ref(b));
 for(const step of [1,5,31,63,64,65,127,1024]){
 const h=createHash('sha256');for(let i=0;i<n;i+=step)h.update(b.subarray(i,i+step));assert.equal(h.digest('hex'),ref(b),n+' '+step);
 }
 }
});
test('view offset, strings, empty update, post-update mutation and finalized state',()=>{
 const b=new Uint8Array([1,2,3,4,5]);const h=createHash('sha256');h.update('萬道').update(b.subarray(1,4)).update('');b.fill(255);h.update(new Uint8Array([7,8]).buffer);
 assert.equal(h.digest('hex'),ref(Buffer.concat([Buffer.from('萬道'),Buffer.from([2,3,4,7,8])])));
 assert.throws(()=>h.update('x'),/Digest already called/);assert.throws(()=>h.digest(),/Digest already called/);
});
