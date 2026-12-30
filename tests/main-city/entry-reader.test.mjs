import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GROUPS} from '../../src/main-city/ui.mjs';
import {CHRONICLE_SAMPLE_CHAPTERS,paginateChronicle} from '../../src/main-city/chronicle-reader.mjs';
const index=JSON.parse(readFileSync(new URL('../../assets/main-city/index.json',import.meta.url),'utf8'));
test('8 halls, 20 positions, 18 unique indexed entry art paths, residence and shop share both',()=>{
 assert.equal(Object.keys(GROUPS).length,8);
 const items=Object.values(GROUPS).flatMap(g=>g.items);
 assert.equal(items.length,20);
 const keys=items.map(x=>x[3]); assert.equal(new Set(keys).size,18);
 const assets=index.uiAssets.filter(x=>x.kind==='city-entry-ui');assert.equal(assets.length,18);
 for(const k of keys)assert.equal(assets.filter(x=>x.id==='city-entry-'+k&&x.path.endsWith('/'+k+'.webp')).length,1);
 assert.deepEqual(GROUPS.residence.items.map(x=>x[3]),GROUPS.shop.items.map(x=>x[3]));
 assert.equal(GROUPS.arcade.items[0][0],'挑戰遊戲');
 assert.equal(GROUPS.library.items.length,7);
 assert.equal(index.uiAssets.filter(x=>x.kind==='city-reader-ui').length,1);
});
for(const chapter of CHRONICLE_SAMPLE_CHAPTERS)for(const chars of [45,120,260,350])test('文字無遺漏：'+chapter.id+'／'+chars,()=>{
 const pages=paginateChronicle(chapter.text,t=>Array.from(t).length<=chars);
 assert.equal(pages.map(x=>x.text).join(''),chapter.text);
 assert.ok(pages.every(x=>Array.from(x.text).length<=chars));
 let at=0;for(const p of pages){assert.equal(p.start,at);at+=Array.from(p.text).length}
});

import {BOOK_PAGE_TRACE,paperPoint,createPaperModel,geometry} from '../../src/main-city/chronicle-page-curl.mjs';
test('traced page outlines, spine and endpoint UVs map exactly in three layouts',()=>{
 for(const [width,height,artWidth,artLeft] of [[390,470,702,-312],[870,430,870,0],[620,413,620,0]])for(const left of [false,true]){
  const m=createPaperModel({bookWidth:width,bookHeight:height,artLeft,artTop:0,artWidth,artHeight:height,left});
  const first=geometry({p:0,model:m}),last=geometry({p:1,model:m});
  assert.ok(first.length>36);
  for(let i=0;i<m.sections.length;i++)for(let j=0;j<m.sections[i].points.length;j++){
   const q=m.sections[i].points[j],a=first[i].points[j],b=last[i].points[j];
   assert.deepEqual([a.x,a.y],q.front);assert.deepEqual([b.x,b.y],q.back);
   assert.ok(Math.abs(m.front.x+a.frontUV[0]*m.front.width-a.x)<1e-7);
   assert.ok(Math.abs(m.back.y+b.backUV[1]*m.back.height-b.y)<1e-7);
  }
  for(const p of [0,.15,.35,.5,.65,.85,1]){
   const g=geometry({p,model:m});
   for(let j=0;j<g[0].points.length;j++)assert.deepEqual([g[0].points[j].x,g[0].points[j].y],m.sections[0].points[j].spine);
   for(const c of g)for(const q of c.points)assert.ok([q.x,q.y,q.z].every(Number.isFinite));
  }
 }
 for(const side of ['left','right']){
  const trace=BOOK_PAGE_TRACE[side];
  for(const [edge,v] of [['top',0],['bottom',1]]){
   const points=trace[edge];const x0=points[0][0],span=points.at(-1)[0]-x0;
   for(const q of points){const got=paperPoint(side,(q[0]-x0)/span,v);assert.ok(Math.hypot(got[0]-q[0],got[1]-q[1])<1e-7)}
  }
 }
});
