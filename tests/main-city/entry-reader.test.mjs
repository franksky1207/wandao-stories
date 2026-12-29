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
