import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chooseContestTrack,contestMusicPool} from './music.mjs';
import {createContestEdition,createContestState,OFFICIAL_CONTESTS} from './authority.mjs';
const repo=new URL('../../',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,repo),'utf8'));
const idx=json('assets/music/music-index.json'),manifest=json('assets/manifest.json');
const expected=['CL01','CL03','CL04','CH01','CH03','CH05'];
test('formal 16 logical / 17 physical BGM, selected six exactly, manifest and source digests',()=>{
 assert.equal(idx.tracks.length,16);assert.equal(new Set(idx.tracks.map(t=>t.id)).size,16);
 assert.deepEqual(idx.tracks.slice(10).map(t=>t.candidateId),expected);
 assert.deepEqual(idx.tracks.slice(10).map(t=>t.order),[11,12,13,14,15,16]);
 assert.deepEqual(Object.values(idx.pools).map(p=>p.length),[5,5,3,3]);
 const musicRows=manifest.items.filter(m=>m.type==='music'),hashes=new Set(),paths=new Set();
 assert.equal(musicRows.length,17);assert.equal(manifest.statistics.music.logicalCount,16);
 assert.equal(manifest.statistics.music.fileCount,17);assert.equal(musicRows.reduce((s,m)=>s+m.bytes,0),manifest.statistics.music.bytes);
 for(const t of idx.tracks){
  for(const part of ['intro','loop']){
   const file=t.playback[part];if(!file)continue;
   const row=musicRows.find(m=>m.path===file.path);assert.ok(row);assert.equal(row.id,file.manifestId);assert.equal(row.logicalTrackId,t.id);
   const data=readFileSync(new URL(file.path,repo));assert.equal(data.length,row.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),row.sha256);assert.equal(row.license.name,'CC0 1.0');
   assert.ok(!hashes.has(row.sha256)&&!paths.has(row.path));hashes.add(row.sha256);paths.add(row.path);
  }
 }
 assert.equal(paths.size,17);assert.equal(manifest.statistics.soundEffects.fileCount,123);
 assert.ok(!existsSync(new URL('assets/music/contest-candidates',repo)));
 const library=readFileSync(new URL('assets/sound-effects/SOURCE-LIBRARY.md',repo),'utf8');
 for(const category of ['CL','CH'])for(let n=1;n<=6;n++)assert.ok(library.includes(category+String(n).padStart(2,'0')+' '));
});
test('independent unbiased three-track draw for all existing contest categories',()=>{
 for(const {artId} of OFFICIAL_CONTESTS){
  const key=contestMusicPool(artId);assert.equal(key,['02','10','12','13'].includes(artId)?'contest-heat':'contest-light');
  const counts={};
  for(let n=0;n<300;n++){let draws=0;const id=chooseContestTrack(idx,artId,()=>{draws++;return n;});assert.equal(draws,1);counts[id]=(counts[id]??0)+1}
  assert.deepEqual(Object.values(counts),[100,100,100]);
  const samples=[0xffffffff,2];assert.equal(chooseContestTrack(idx,artId,()=>samples.shift()),idx.pools[key][2]);assert.equal(samples.length,0);
 }
});
test('each valid music draw leaves authority receipts, cosmetic seeds and opponent generation untouched',()=>{
 for(const {artId,index,id} of OFFICIAL_CONTESTS){
  const run=draw=>{
   const state=createContestState();const ed=createContestEdition({state,week:index+1,stats:[120,120,120,120],seed:719,cosmeticSeed:501});
   let view=ed.enter();const selected=draw===null?null:chooseContestTrack(idx,artId,()=>draw);
   const snapshots=[view];let selectedAgain=selected;
   for(let i=0;i<3&&view.phase==='round-ready';i++){
    view=ed.beginRound();snapshots.push(view);view=ed.reveal(view.token);snapshots.push(view);
    if(view.phase==='round-revealed'){view=ed.nextRound();snapshots.push(view)}
    assert.equal(selectedAgain,selected);
   }
   return {snapshots,state};
  };
  const base=run(null);for(const draw of [0,1,2])assert.deepEqual(run(draw),base);
 }
});
