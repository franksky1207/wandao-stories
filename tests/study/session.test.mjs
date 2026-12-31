import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,recover,beginStudy,settleStudy,playbackAt,readStudy,persistStudy,actionCounts,RESTORE_MS} from '../../src/study/session.mjs';
import {layouts} from '../../src/study/layouts.mjs';
test('40 study scenes, fixed identities and three distinct axes',()=>{
 assert.equal(layouts.length,40);assert.equal(new Set(layouts.map(x=>x.background)).size,40);
 for(const x of layouts){assert.ok(actionCounts[x.action]);assert.equal(new Set(x.axes).size,3);assert.ok(x.x>0&&x.x<1&&x.y>0&&x.y<1&&x.h>0);}
 assert.equal(Object.values(actionCounts).reduce((a,b)=>a+b,0)*2,384);
});
test('precharge, independent locked rolls, no early credit or reentry',()=>{
 const s=freshState(1000);let draws=0;
 const b=beginStudy(s,{academy:'01',gender:'male',count:10,axes:layouts[0].axes},1000,()=>++draws===3?.05:.5,'batch');
 assert.equal(draws,10);assert.equal(b.quota,90);assert.equal(b.pending.results.filter(Boolean).length,1);assert.equal(b.values['推理'],0);
 assert.throws(()=>beginStudy(b,{academy:'01',gender:'male',count:1,axes:layouts[0].axes},1000));
 const map=new Map();const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 persistStudy(storage,b,1000);const restore=readStudy(storage,1000);
 assert.deepEqual(restore.pending,b.pending);assert.equal(restore.quota,90);
 const done=settleStudy(restore,'batch',1000);assert.equal(done.applied,true);assert.equal(done.state.values['推理'],33);assert.equal(done.state.values['感知'],11);
 assert.equal(settleStudy(done.state,'batch',1000).applied,false);
});
test('quota capped; stopping timer at full restarts on next spend',()=>{
 const b=beginStudy(freshState(0),{academy:'01',gender:'female',count:2,mode:'great',axes:layouts[0].axes},0,()=>.5,'x');
 assert.equal(recover(b,RESTORE_MS-1).quota,98);assert.equal(recover(b,RESTORE_MS).quota,99);
 const s=settleStudy(b,'x',2*RESTORE_MS).state;assert.equal(s.quota,100);assert.equal(s.nextAt,null);
 const c=beginStudy(s,{academy:'01',gender:'female',count:1,axes:layouts[0].axes},3*RESTORE_MS,()=>.5,'y');assert.equal(c.nextAt,4*RESTORE_MS);
});
test('all 28 action-to-celebration timelines stay within intended sheet',()=>{
 for(const [a,n] of Object.entries(actionCounts))if(a!=='H')for(const g of [false,true]){
  assert.equal(playbackAt(a,0,g).frame,1);
  assert.equal(playbackAt(a,3700,g).action,g?'H':'idle');
  assert.equal(playbackAt(a,4949,g).frame,g?16:1);
  for(let t=0;t<=5000;t+=13){const x=playbackAt(a,t,g);assert.ok(x.frame>=1&&x.frame<=(actionCounts[x.action]??1));}
 }
});
