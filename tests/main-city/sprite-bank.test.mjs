import test from 'node:test';
import assert from 'node:assert/strict';
import {SpriteBank} from '../../src/main-city/sprite-bank.mjs';
import {CHARACTERS} from '../../src/main-city/characters.mjs';
const fake=()=>({naturalWidth:128,naturalHeight:128,set src(v){this.path=v;if(v)queueMicrotask(()=>this.onload?.())},decode(){return Promise.resolve()}});
test('all 16 directional assets decoded before switching; old frame remains valid; both genders bounded',async()=>{
 const s=new SpriteBank(p=>p,{imageFactory:fake});
 assert.equal(s.active,null);assert.equal(await s.activate('male'),true);
 assert.equal(s.stats().loaded,16);assert.equal(s.stats().decodedBytes,1048576);
 for(const d of Object.values(CHARACTERS.male.frames))for(const p of [...d.walk,...d.idle])assert.equal(s.get(p).path,p);
 const last=s.get(CHARACTERS.male.frames.right.idle[0]);
 const next=s.activate('female');assert.equal(s.active,'male');assert.equal(s.get('missing'),last);
 assert.equal(await next,true);assert.equal(s.active,'female');assert.equal(s.stats().loaded,32);assert.equal(s.stats().decodedBytes,2097152);
 for(let i=0;i<5;i++)await s.activate(i%2?'male':'female');
 assert.equal(s.stats().total,32);
 s.dispose();assert.equal(s.stats().total,0);assert.equal(s.get('missing'),null);
});
test('rapid reversal and decode failure do not publish partially prepared gender',async()=>{
 const pending=[];
 const s=new SpriteBank(p=>p,{imageFactory:()=>({naturalWidth:128,naturalHeight:128,set src(v){this.path=v;if(v)queueMicrotask(()=>this.onload?.())},decode(){return new Promise(resolve=>pending.push({path:this.path,resolve}))}})});
 let a=s.activate('male');await Promise.resolve();pending.splice(0).forEach(x=>x.resolve());assert.equal(await a,true);
 const b=s.activate('female'),c=s.activate('male');assert.equal(await c,true);await Promise.resolve();pending.splice(0).forEach(x=>x.resolve());assert.equal(await b,false);assert.equal(s.active,'male');
 s.dispose();
});
