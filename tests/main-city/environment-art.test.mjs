import test from 'node:test';
import assert from 'node:assert/strict';
import {CityEnvironment} from '../../src/main-city/environment.mjs';

test('formal environment uses traced world landmarks with bounded local water/foliage/flag/lamp layers',()=>{
 const events=[],gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:(...a)=>{events.push(['glow',...a]);return gradient}},{get(o,k){return o[k]??((...a)=>events.push([k,...a]))},set(o,k,v){o[k]=v;return true}});
 const env=new CityEnvironment({random:()=>.5});
 env.set('autoDay',false);env.set('autoWeather',false);env.set('time','night');env.update(.2);
 env.draw(ctx,{width:400,height:300},{scale:1,worldToScreen:(x,y)=>({x,y})},{environment:{water:[{x:40,y:50,rx:12,ry:8}],flags:[{x:80,y:75,w:8,h:12}],foliage:[{x:100,y:110,rx:12,ry:9}],lamps:[{x:180,y:120,r:20},{x:800,y:900,r:20}]}});
 assert.ok(events.some(e=>e[0]==='ellipse'&&e[1]===40&&e[2]===50&&e.length===8));
 assert.ok(events.some(e=>e[0]==='clip'));assert.ok(events.some(e=>e[0]==='rect'));
 assert.ok(events.some(e=>e[0]==='glow'&&e[1]===180));assert.ok(!events.some(e=>e[0]==='glow'&&e[1]===800));
 const t=env.elapsed;env.pause();env.update(1);assert.equal(env.elapsed,t);env.resume();env.update(.2);assert.ok(env.elapsed>t);
 env.dispose();const before=events.length;env.draw(ctx,{width:400,height:300});assert.equal(events.length,before);
});
