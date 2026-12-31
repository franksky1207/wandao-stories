import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile(new URL('../../assets/music/music-index.json',import.meta.url),'utf8'));
test('study references only the two approved existing tracks, no ownership duplication',()=>{
 assert.deepEqual(data.usagePools.study,['bgm-contest-light-03','bgm-contest-light-02']);
 assert.deepEqual(Object.keys(data.pools),['battle-general','battle-boss','contest-light','contest-heat']);
 assert.deepEqual(Object.values(data.pools).map(x=>x.length),[5,5,3,3]);
 assert.equal(new Set(Object.values(data.pools).flat()).size,16);
 assert.equal(data.tracks.length,16);assert.equal(data.tracks.flatMap(x=>Object.values(x.playback).filter(p=>p?.path)).length,17);
 for(const x of data.usagePools.study)assert.equal(data.tracks.find(y=>y.id===x).playback.mode,'whole-track-loop');
});
