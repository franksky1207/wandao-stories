import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildAppearanceCatalogue,filterAppearanceRows,createAppearanceStore,createDisplayImageCache} from '../../src/main-city/appearance.mjs';
const readJSON=p=>fs.readFile(new URL('../../'+p,import.meta.url),'utf8').then(JSON.parse);
const r=await readJSON('assets/residences/residence-index.json'),o=await readJSON('assets/outfits/outfit-index.json');
// Unit fixture until the independently generated residence index is merged;
// integration/browser tests read the actual stage4 index and asset instead.
const residences=r.residences.some(x=>x.id==='residence-00')?r:{...r,residences:[{id:'residence-00',number:'00',name:'初始住宅',path:'assets/residences/00.webp',free:true},...r.residences]};
test('41 residences and 242 outfits are indexed once; shop excludes free starter and initial outfit',async()=>{
 const catalogue=buildAppearanceCatalogue(residences,o);
 assert.equal(catalogue.residence.length,41);assert.equal(catalogue.residence.filter(x=>!x.free).length,40);assert.equal(catalogue.residence[0].id,'residence-00');assert.equal(catalogue.residence[0].price,0);
 assert.equal(catalogue.outfit.length,242);assert.equal(catalogue.outfit.filter(x=>x.gender==='male').length,121);assert.equal(catalogue.outfit.filter(x=>x.gender==='female').length,121);
 let fetches=0;const store=createAppearanceStore({assetURL:x=>x,fetcher:async p=>({ok:true,json:async()=>{fetches++;return p.includes('/residence')?residences:o}})});
 await Promise.all([store.load(),store.load()]);assert.equal(fetches,2);
 assert.equal(store.rows('residence','male','shop').length,40);assert.equal(store.rows('outfit','female','shop').length,120);
 assert.deepEqual(store.stats().active,{residence:'residence-00',outfit:'initial'});
 assert.equal(store.current('outfit','male').path,'assets/outfits/00/male-front.webp');
 assert.equal(store.choose('residence','residence-40','male'),true);assert.equal(store.choose('outfit','outfit-40-03','female'),true);
 assert.equal(store.current('outfit','male').path,'assets/outfits/40/03/male-front.webp');
 assert.equal(store.current('outfit','female').path,'assets/outfits/40/03/female-front.webp');
 assert.equal(store.owned('residence','residence-40'),false,'preview must not confer ownership');
 assert.equal(store.owned('outfit','outfit-40-03'),false);
 assert.equal(store.choose('outfit','initial','male'),true);assert.equal(store.choose('residence','residence-00','female'),true);assert.equal(store.current('residence').path,'assets/residences/00.webp');
 assert.equal(store.choose('residence','does-not-exist'),false);
});
test('shared filters preserve free/paid categories and independent shop ownership',()=>{
 const c=buildAppearanceCatalogue(residences,o);
 assert.equal(filterAppearanceRows(c.residence,{tier:'0'}).length,1);
 const totalByTier=[1,2,3,4,5,6].reduce((n,t)=>n+filterAppearanceRows(c.residence,{tier:String(t)}).length,0);assert.equal(totalByTier,40);
 assert.deepEqual(filterAppearanceRows(c.residence,{owned:'owned',isOwned:id=>id==='residence-40'}).map(x=>x.id),['residence-40']);
 assert.equal(filterAppearanceRows(c.outfit.filter(x=>x.gender==='female'),{tier:'2'}).length,40);
 assert.equal(filterAppearanceRows(c.outfit,{query:'40院'}).length,6);
});
test('display image cache only keeps a bounded set of decoded references',async()=>{
 let decodes=0,fetches=0;
 const cache=createDisplayImageCache({assetURL:x=>x,limit:3,imageFactory:()=>({naturalWidth:1254,naturalHeight:1254,decode:async()=>{decodes++},set src(url){fetches++;queueMicrotask(()=>this.onload?.())}})});
 await Promise.all([cache.load('a'),cache.load('a')]);assert.equal(fetches,1);assert.equal(decodes,1);
 await cache.load('b');await cache.load('c');await cache.load('d');assert.equal(cache.stats().entries,3);assert.equal(cache.stats().decodedBytes,3*1254*1254*4);
 await cache.load('a');assert.equal(fetches,5);assert.equal(cache.stats().entries,3);
 cache.dispose();assert.equal(cache.stats().entries,0);
});
test('all four appearance views and filters retain literal formal index order',async()=>{
 const store=createAppearanceStore({assetURL:x=>x,fetcher:async p=>({ok:true,json:async()=>p.includes('/residence')?residences:o})});
 await store.load();
 for(const mode of ['shop','private'])for(const kind of ['residence','outfit']){
  const rows=store.rows(kind,'female',mode);
  const expected=kind==='residence'?residences.residences.map(x=>x.id):o.outfits.filter(x=>x.view==='front'&&x.gender==='female').map(x=>x.themeId??'initial');
  assert.deepEqual(rows.map(x=>x.id),expected.filter(x=>mode==='private'||!['initial','residence-00'].includes(x)));
  assert.deepEqual(filterAppearanceRows(rows,{tier:'2'}).map(x=>x.id),rows.filter(x=>x.tier===2).map(x=>x.id));
 }
 const reversed=store.rows('residence','male','private').slice().reverse();
 assert.deepEqual(filterAppearanceRows(reversed).map(x=>x.id),reversed.map(x=>x.id));
});

test('closing appearance cancels every pending image, including evicted requests, with no stale completion',async()=>{
 const images=[];const cache=createDisplayImageCache({assetURL:x=>x,limit:1,imageFactory:()=>{const i={removed:false,removeAttribute(){this.removed=true}};images.push(i);return i}});
 const a=cache.load('a'),b=cache.load('b'),all=Promise.allSettled([a,b]);cache.dispose();
 const results=await all;assert(results.every(r=>r.status==='rejected'&&r.reason.name==='AbortError'));assert(images.every(i=>i.removed&&!i.onload&&!i.onerror));assert.equal(cache.stats().entries,0);assert.equal(cache.stats().errors,0);
});
