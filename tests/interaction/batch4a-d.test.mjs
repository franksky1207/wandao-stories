import test from 'node:test';
import assert from 'node:assert/strict';
import {mirrorWitness,replay,enumerateMirror} from '../../tools/interaction/batch4a-d-witness.mjs';
import * as m from '../../src/interaction/challenge/batch4a-d.mjs';
test('complete directed reflection table',()=>{assert.deepEqual(['U','R','D','L'].map(d=>m.reflect('/',d)),['R','U','L','D']);assert.deepEqual(['U','R','D','L'].map(d=>m.reflect('\\',d)),['L','D','R','U']);});
for(const key of m.listMirrorFixtures())test(key+' formal geometry/unique or multi-solution enumeration, true normal operations, same reset and illegal rejection',()=>{
 const f=m.getMirrorFixture(key),i=m.createMirrorState(f);assert(m.validateMirrorFixture(f));assert(!m.traceAll(f,i.faces).success);
 const en=enumerateMirror(key);assert(en.solutions.length>0);
 const win=replay(key);assert(win.state.result?.success);assert(win.authority.success);assert.deepEqual(m.createMirrorState(f),i);
 const bad=m.reduceMirror(f,i,{type:'turn',id:'bogus'});assert(bad.error);assert.deepEqual(bad.faces,i.faces);assert.equal(bad.moves,0);
 const fixed=f.mirrors.find(a=>a.fixed);if(fixed){const q=m.reduceMirror(f,i,{type:'turn',id:fixed.id});assert(q.error);assert.deepEqual(q.faces,i.faces);assert.equal(q.moves,0);const altered={...i.faces,[fixed.id]:fixed.face==='/'?'\\':'/'};assert.deepEqual(m.traceAll(f,i.faces),m.traceAll(f,altered));}
 for(const ray of win.authority.rays){assert(ray.steps.length<=4*f.rows*f.cols);assert.equal(new Set(ray.steps.map(p=>p.r+','+p.c+','+p.in)).size,ray.steps.length);for(const r of ray.turned)assert.equal(r.out,m.reflect(r.face,r.in));}
});
test('C27-2 original crossing: same cell, different input direction, separately absorbed designated screens',()=>{
 const {authority:a}=replay('C27-2:23');assert.deepEqual(a.crossings.map(c=>c.cell).sort(),['2,4','3,3']);
 for(const c of a.crossings){const st=a.rays.map(r=>r.steps.find(s=>s.r+','+s.c===c.cell));assert.notEqual(st[0].in,st[1].in);assert.equal(st[0].in,st[0].out);assert.equal(st[1].in,st[1].out);}
 assert.equal(a.rays[0].stop.screen,'gA');assert.equal(a.rays[1].stop.screen,'gB');
});
test('C27-2 optional mirror: genuine multiple winning faces',()=>assert.equal(enumerateMirror('C27-2:08').solutions.length,2));
for(const key of ['C27-3:08','C27-3:23'])test(key+' required screen already illuminated but independent forbidden screen blocks completion',()=>{
 const a=replay(key,mirrorWitness[key].slice(0,-1));assert(a.authority.goals.every(x=>x.met));assert(a.authority.forbidden.some(x=>x.hit.length));assert.equal(a.state.status,'active');assert(!a.state.result);assert(enumerateMirror(key).goalWithoutAvoid.length>0);
});
test('absorbing wrong screen blocks passage to designated screen',()=>{
 const f={rows:3,cols:4,sources:[{id:'A',r:1,c:1,d:'R'},{id:'B',r:3,c:1,d:'R'}],mirrors:[],walls:[],screens:[{id:'b',r:1,c:2,source:'B',forbid:false},{id:'a',r:1,c:3,source:'A',forbid:false}]};
 assert(m.validateMirrorFixture(f));const z=m.traceAll(f,{});assert.equal(z.rays[0].stop.type,'wrong-screen');assert.equal(z.rays[0].steps.length,2);assert(!z.success);
});
test('loop stops on same cell and entering direction without a fabricated hit',()=>{
 const f={rows:4,cols:4,sources:[{id:'A',r:1,c:1,d:'U'}],mirrors:[{id:'a',r:1,c:1,face:'/',fixed:true},{id:'b',r:1,c:3,face:'\\',fixed:true},{id:'c',r:3,c:3,face:'/',fixed:true},{id:'d',r:3,c:1,face:'\\',fixed:true}],walls:[],screens:[{id:'s',r:4,c:4,source:'A',forbid:false}]};
 assert(m.validateMirrorFixture(f));const z=m.traceAll(f,{});assert.equal(z.rays[0].stop.type,'loop');assert.equal(z.rays[0].steps.length,8);assert(!z.success);
});
