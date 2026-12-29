import test from 'node:test';import assert from 'node:assert/strict';
import {getFixture,listFixtures,initialState,reduce,aperture,membrane,supportState,grooveHeights,coverage,areaState,pushedObjects,frameCell,frameState} from '../../src/interaction/challenge/batch7-a.mjs';
import {explore,witnessFor} from '../../tools/interaction/batch7-a-witness.mjs';
for(const key of listFixtures())test(key+' 合法成功、非初態成功',()=>{const f=getFixture(key),x=explore(key);assert.ok(x.wins.length);let s=initialState(f);assert.equal(s.result,null);for(const a of witnessFor(key))s=reduce(f,s,a);assert.equal(s.result.success,true);if(f.mode!==3||f.gameId!=='C30')assert.equal(reduce(f,initialState(f),{type:'submit'}).result.success,false);});
test('共享錨線共同變形，兩孔不可獨立擴大',()=>{const f=getFixture('C30-1:04'),s=initialState(f);assert.equal(aperture(f,s).left,false);const r={...s,top:6.5,bottom:3.5};assert.deepEqual(aperture(f,r),{left:true,right:true});const bad=reduce(f,{...s,top:6.5,bottom:3.5},{type:'adjust',id:'bottom',delta:-.5});assert.equal(bad.last.accepted,false);assert.equal(bad.bottom,3.5);});
test('柔面真負載下垂、扶點限量、卸載回彈及入口',()=>{const f=getFixture('C30-2:23'),s=initialState(f),loaded=reduce(f,s,{type:'load'});assert.ok(membrane(f,loaded,5)<membrane(f,s,5));assert.equal(membrane(f,reduce(f,loaded,{type:'load'}),5),membrane(f,s,5));let n=reduce(f,s,{type:'pin',id:'4'});n=reduce(f,n,{type:'pin',id:'6'});const bad=reduce(f,n,{type:'pin',id:'8'});assert.equal(bad.last.accepted,false);assert.deepEqual(bad.pins,n.pins);n=reduce(f,n,{type:'load'});assert.deepEqual(supportState(f,n).heights,[3.5,3.5]);assert.equal(supportState(f,n).clear,true);});
test('壓槽共享鄰格、珠只逐段下坡、卸力實位置及外端落下',()=>{const f=getFixture('C30-3:27'),s=initialState(f),p=reduce(f,s,{type:'press',id:'2'});assert.deepEqual(grooveHeights(f,p).slice(0,4),[2,1.7,.8,1.7]);assert.equal(p.at,2);assert.equal(reduce(f,s,{type:'press',id:'0'}).result.success,false);for(const h of p.history)for(let i=1;i<h.path.length;i++)assert.equal(Math.abs(h.path[i]-h.path[i-1]),1);});
test('裁切真面積與兩側互補，局部非整片作用',()=>{const f=getFixture('C39-1:08'),s={...initialState(f),top:5,bottom:5},r={x:4,y:2,w:2,h:2};assert.equal(coverage(f,s,r),.5);assert.equal(coverage({...f,side:'right'},s,r),.5);const q={...s,top:6,bottom:4};assert.ok(Math.abs(coverage(f,q,{x:4,y:0,w:2,h:6})-.5)<1e-8);});
test('界線縮小推退、擴大不拉回、同側串推及越壁拒絕',()=>{const f=getFixture('C39-2:12'),s=initialState(f),p=pushedObjects(f,s,2.5);assert.equal(p.find(x=>x.id==='A').x,1);assert.equal(p.find(x=>x.id==='B').x,2);assert.deepEqual(pushedObjects(f,{...s,objects:p},5).map(o=>o.x),p.map(o=>o.x));assert.equal(pushedObjects(f,s,1.5),null);const n=reduce(f,{...s,bound:2,objects:pushedObjects(f,s,2)},{type:'adjust',id:'bound',delta:-.5});assert.equal(n.last.accepted,false);assert.equal(n.bound,2);});
test('框沿/獨立雙界/中央空洞三條件，不只兩界',()=>{const f=getFixture('C39-3:33'),s={...initialState(f),fx:1,fy:1,a:4,b:4};assert.deepEqual(frameState(f,s),{count:5,targets:true,protected:true,center:true});const c=frameCell(f,s,2,2);assert.equal(c.A&&c.B,true);assert.equal(c.active,false);assert.equal(frameCell(f,s,4,2).ring,true);assert.equal(frameCell(f,s,4,2).active,false);});
test('C39-3:08 不設定格數時與舊四格條件的有效解完全一致；33格數仍有實質作用',()=>{
 for(const [key,oldQuota] of [['C39-3:08',4],['C39-3:33',5]]){
  const f=getFixture(key),wins=[],quotaWins=[];
  for(let a=0;a<=f.w;a++)for(let b=0;b<=f.h;b++)for(let fx=0;fx<=f.w-f.size[0];fx++)for(let fy=0;fy<=f.h-f.size[1];fy++){
   const s={...initialState(f),a,b,fx,fy};const r=frameState(f,s);if(r.targets&&r.protected&&r.center){wins.push([a,b,fx,fy]);if(r.count===oldQuota)quotaWins.push([a,b,fx,fy]);}
  }
  if(key.endsWith(':08'))assert.deepEqual(wins,quotaWins);
  else assert(wins.length>quotaWins.length);
 }
});
