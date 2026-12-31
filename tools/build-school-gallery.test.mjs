// Exact current formal source-index fixture, no image decoding, no combat.
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {strict as assert} from 'node:assert';
import {buildSchoolGallery} from './build-school-gallery.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(await readFile(path.join(root,'assets/manifest.json'),'utf8'));
const trackedAssets=new Set(execFileSync('git',['ls-tree','-r','--name-only','HEAD','--','assets'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).trim().split('\n'));
let contest=null;try{contest=JSON.parse(await readFile(path.join(root,'assets/contest/index.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const ctx={root,manifest,trackedAssets,contest};
const gallery=await buildSchoolGallery(ctx);
const c=gallery.statistics.counts;
const sceneIndex=JSON.parse(await readFile(path.join(root,'assets/backgrounds/scene-index.json'),'utf8'));const panoramaCount=sceneIndex.scenes.filter(x=>x.panorama).length;assert.equal(c.scene.files,120);assert.equal(c['scene-panorama'].files,panoramaCount);const resIndex=JSON.parse(await readFile(path.join(root,'assets/residences/residence-index.json'),'utf8'));const resPanos=resIndex.residences.filter(x=>x.panorama).length;assert.equal(c['residence-panorama']?.files??0,resPanos);const hallIndex=JSON.parse(await readFile(path.join(root,'assets/main-city/index.json'),'utf8'));const hallPanos=hallIndex.rows.filter(x=>x.kind==='city-hall'&&x.panorama).length;assert.equal(hallPanos,7);assert.equal(c['city-hall-panorama'].files,hallPanos);assert.equal(gallery.statistics.panoramaFiles,panoramaCount+resPanos+hallPanos);assert.ok(panoramaCount>=3&&panoramaCount<=120&&panoramaCount%3===0);assert.equal(c.npc.files,80);assert.equal(c.residence.files,41);
assert.equal(c.player.files,2);assert.equal(c.outfit.files,240);assert.equal(c['skill-icon'].files,320);
assert.equal(c['item-icon'].files,40);assert.equal(c['trophy-icon'].files,4);assert.equal(c['battle-player'].files,242);
assert.equal(c['battle-enemy'].files,40);assert.equal(c['battle-boss'].files,40);assert.equal(c['battle-background'].files,20);
assert.equal(c['battle-effect'].logical,402);assert.equal(c['battle-effect'].files,1846);
assert.equal(gallery.statistics.existingFiles,3075);
const academyMaps=JSON.parse(await readFile(path.join(root,'assets/academies/index.json'),'utf8'));assert.ok(academyMaps.rows.length>=1&&academyMaps.rows.length<=40);assert.equal(c['academy-map'].files,academyMaps.rows.length);assert.equal(c['academy-map'].logical,academyMaps.rows.length);assert.deepEqual(gallery.rows.filter(r=>r.kind==='academy-map').map(r=>r.frames[0].path).sort(),academyMaps.rows.map(r=>r.path).sort());assert.equal(c['city-map'].files,1);assert.equal(c['city-hall'].files,7);assert.equal(c['city-character'].logical,2);assert.equal(c['city-character'].files,32);assert.equal(c['city-entry-ui'].files,18);assert.ok(c['city-reader-ui'].files>=1);assert.equal(gallery.statistics.cityUIFiles,18+c['city-reader-ui'].files);
if(c['study-animation']){assert.equal(c['study-animation'].logical,30);assert.equal(c['study-animation'].files,384);}
const all=gallery.rows.flatMap(r=>r.frames.map(f=>f.path));assert.equal(new Set(all).size,all.length);
assert.equal(gallery.rows.filter(r=>r.kind==='outfit'&&r.gender==='female').length,120);
assert.equal(gallery.rows.filter(r=>r.kind==='outfit'&&r.gender==='male').length,120);
assert.ok(gallery.rows.filter(r=>r.kind==='scene'&&r.academy==='01').length===3);
assert.ok(gallery.rows.every(r=>r.name&&r.frames.length>0&&!('source' in r)&&!('sha256' in r.frames[0])));
if(contest)assert.equal(c['contest-background'].files,13);
const corrupted=new Set(trackedAssets);corrupted.delete(all[0]);
await assert.rejects(buildSchoolGallery({...ctx,trackedAssets:corrupted}),/untracked art/);
const badManifest={...manifest,items:manifest.items.filter(x=>x.path!==all[0])};
await assert.rejects(buildSchoolGallery({...ctx,manifest:badManifest}),/not in formal manifest/);
console.log(JSON.stringify({ok:true,sourceMembership:'exact git tree',logical:gallery.statistics.logical,files:gallery.statistics.files,counts:c,negativeChecks:['untracked asset','unmanifested asset']},null,2));
