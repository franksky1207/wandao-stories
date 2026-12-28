import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games,listFixtures,getFixture,flipLamp,lampSuccess,rotatePipe,evaluatePipe,createGridPrototype} from '../../src/interaction/challenge/batch1-grid.mjs';
import {witnessFor,verifyAll} from '../../tools/interaction/grid-witness.mjs';
import {createSession} from '../../src/interaction/shared/session.mjs';
test('named two families and four contracts, two representative academies each',()=>{
 assert.deepEqual(games.map(g=>g.id),['C14','C05']);
 assert.equal(listFixtures().length,8);
 for(const g of games)for(const version of g.versions)assert.equal(version.themes.length,2);
});
test('all eight independent M11 witnesses use legal inputs and finish unsolved fixtures',()=>{
 for(const r of verifyAll())assert(r.success&&r.legal,r.key);
 for(const key of listFixtures()){
  const f=getFixture(key),l=key.startsWith('C14');
  assert.equal(l?lampSuccess(f,f.initial):evaluatePipe(f,f.tiles).success,false,key);
 }
});
test('C14 XOR self and orthogonal, twice restores, no diagonal',()=>{
 const f=getFixture('C14-1:39'),i=4;
 const flipped=flipLamp(f,f.initial,i);
 assert.deepEqual(flipped,[false,true,false,false,true,false,false,true,false]);
 assert.deepEqual(flipLamp(f,flipped,i),f.initial);
});
test('locked valid cells can be affected by neighbours; holes never count or propagate',()=>{
 const f=getFixture('C14-2:24');
 assert.equal(flipLamp(f,f.initial,0),f.initial);
 assert.equal(flipLamp(f,f.initial,4),f.initial);
 const once=flipLamp(f,f.initial,1);
 assert.equal(once[0],null); assert.equal(once[4],false);
 assert.equal(lampSuccess(f,flipLamp(f,once,5)),true);
});
test('C14 non-all-dark target distinguishes false all-dark solution',()=>{
 const f=getFixture('C14-1:39');
 assert.equal(lampSuccess(f,new Array(9).fill(false)),false);
 assert.equal(lampSuccess(f,f.target),true);
});
test('C05 fixed piece and void reject, quarter-turn twice/fourth order and isolated no-leak ring rejection',()=>{
 const f=getFixture('C05-1:04');
 assert.equal(rotatePipe(f.tiles,5),f.tiles); assert.equal(rotatePipe(f.tiles,0),f.tiles);
 let tiles=f.tiles;for(let n=0;n<4;n++)tiles=rotatePipe(tiles,6);
 assert.deepEqual(tiles,f.tiles);
 const t=ports=>({fixed:false,channels:[{layer:0,ports}]});
 const isolate={rows:3,cols:3,terminals:[{index:0,dir:3,layer:0,kind:'source',owner:'A'},{index:0,dir:0,layer:0,kind:'sink',owner:'A'}]};
 const board=[t([0,3]),null,null,null,t([1,2]),t([2,3]),null,t([0,1]),t([0,3])];
 const ev=evaluatePipe(isolate,board);assert.equal(ev.leaks.length,0);assert.equal(ev.reached,1);assert.equal(ev.disconnected,4);assert.equal(ev.success,false);
});
test('C05 dual source network rejects mixed flow even without leaks',()=>{
 const fixture={rows:1,cols:2,terminals:[{index:0,dir:3,layer:0,kind:'source',owner:'A'},{index:1,dir:1,layer:0,kind:'source',owner:'B'}]};
 const two=Array.from({length:2},()=>({fixed:false,channels:[{layer:0,ports:[1,3]}]}));
 const result=evaluatePipe(fixture,two);
 assert.equal(result.leaks.length,0);assert.equal(result.mixed,2);assert.equal(result.success,false);
});
test('C05 bridge independent channels and same-layer-only external links',()=>{
 const f=getFixture('C05-2:31');let tiles=f.tiles;
 for(const i of witnessFor('C05-2:31'))tiles=rotatePipe(tiles,i);
 const good=evaluatePipe(f,tiles);assert.deepEqual(good.owners['7:0'],['A']);assert.deepEqual(good.owners['7:1'],['B']);
 assert.deepEqual(good.owners['17:0'],['A']);assert.deepEqual(good.owners['17:1'],['B']);
 const broken=structuredClone(tiles);broken[7].channels[1].layer=0;
 assert.equal(evaluatePipe(f,broken).success,false);
 assert.equal(evaluatePipe(f,rotatePipe(tiles,7)).success,false);
});
test('C05 rejects source A reaching wrong receiver with no leaks',()=>{
 const f={rows:1,cols:1,terminals:[{index:0,dir:3,layer:0,kind:'source',owner:'A'},{index:0,dir:1,layer:0,kind:'sink',owner:'B'}]};
 const e=evaluatePipe(f,[{fixed:false,channels:[{layer:0,ports:[1,3]}]}]);
 assert.equal(e.leaks.length,0);assert.equal(e.reached,0);assert.equal(e.success,false);
});
test('true authoritative completion, pause/input blocking, reset replays same fixture, no repeated finish',()=>{
 for(const key of listFixtures()){
  const s=createSession({prototype:createGridPrototype(key)});
  s.start();const initial=s.getState();
  s.pause();assert.equal(s.dispatch({type:'tile',index:witnessFor(key)[0]}),false);s.resume();
  for(const index of witnessFor(key))s.dispatch({type:'tile',index});
  assert.equal(s.getState().status,'complete',key);assert.equal(s.getState().result.success,true,key);
  assert.equal(s.dispatch({type:'tile',index:witnessFor(key)[0]}),false);
  s.reset();const reset=s.getState();assert.equal(reset.moves,0);assert.deepEqual(reset.cells,initial.cells);assert.deepEqual(reset.tiles,initial.tiles);
  s.leave();
 }
});
