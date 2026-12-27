import assert from 'node:assert/strict';
import fs from 'node:fs';
class Node {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.open=false;this.hidden=false;this.value='';this.checked=false;this.disabled=false;this.classList={toggle:()=>{},add:()=>{}}}
 append(...els){for(let x of els){if(typeof x==='object'){x.parent=this;this.children.push(x);if(this.tag==='select'&&this.children.length===1)this.value=x.value}}}
 replaceChildren(...els){this.children=[];this.append(...els)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelectorAll(q){let a=[];const matches=x=>q==='[data-track-id]'?!!x.dataset.trackId:q==='[data-sound-id]'?!!x.dataset.soundId:q.startsWith('.')?x.className?.split(' ').includes(q.slice(1)):false;const rec=n=>{for(const c of n.children){if(matches(c))a.push(c);rec(c)}};rec(this);return a}
 querySelector(q){return this.querySelectorAll(q)[0]??null}
}
const docIndex= JSON.parse(fs.readFileSync(new URL('../../assets/music/music-index.json',import.meta.url),'utf8'));
const sndIndex= JSON.parse(fs.readFileSync(new URL('../../assets/sound-effects/sound-index.json',import.meta.url),'utf8'));
const body=new Node('div');globalThis.document={createElement:tag=>new Node(tag)};
globalThis.window={};globalThis.fetch=async u=>({ok:true,json:async()=>u.includes('music-index')?docIndex:sndIndex,arrayBuffer:async()=>({duration:2,length:20,numberOfChannels:1})});
class Param{value=1;cancelScheduledValues(){}setTargetAtTime(v){this.value=v}}
class AudioNode{gain=new Param();playbackRate=new Param();connect(){}disconnect(){}start(){}stop(){}}
class AudioCtx{state='suspended';currentTime=0;destination={};createGain=()=>new AudioNode();createBufferSource=()=>new AudioNode();decodeAudioData=async a=>a;resume=async()=>this.state='running';close=async()=>this.state='closed'}
globalThis.AudioContext=AudioCtx;
const {createAudioWorkshop}=await import('../../web/development-center/audio-workshop.mjs');let ui=await createAudioWorkshop({container:body,repoBase:new URL('https://example.test/'),assetBase:'https://example.test/'});
const flat=n=>[n,...n.children.flatMap(flat)];const find=id=>flat(body).find(x=>x.id===id);const shown=x=>{while(x){if(x.hidden||x.tag==='details'&&!x.open)return false;x=x.parent}return true};
for(const id of ['audio-general-play','audio-boss-play','audio-sound-play','audio-preview-win','audio-preview-loss','audio-stop','audio-music-volume','audio-sfx-volume'])assert.ok(shown(find(id)),id);
for(const id of ['audio-mix','audio-density-test','audio-priority','audio-browser-audit','audio-finish-win','audio-random-general','audio-metric-played','audio-music-search','audio-sfx-search'])assert.ok(!shown(find(id)),id);
assert.equal(find('audio-general-select').children.length,5);assert.equal(find('audio-boss-select').children.length,5);assert.equal(find('audio-sound-select').children.length,42);assert.equal(body.querySelectorAll('[data-track-id]').length,10);assert.equal(body.querySelectorAll('[data-sound-id]').length,42);
const click=async id=>{find(id).onclick();await new Promise(r=>setTimeout(r,30))};
await click('audio-general-play');assert.equal(ui.getStatus().trackId,find('audio-general-select').value);
await click('audio-boss-play');assert.equal(ui.getStatus().trackId,find('audio-boss-select').value);
await click('audio-preview-win');assert.equal(find('audio-sound-select').value,'G04');assert.equal(ui.getStatus().trackId,null);assert.equal(ui.getStatus().activeVoices,1);
await click('audio-preview-loss');assert.equal(find('audio-sound-select').value,'G05');assert.equal(ui.getStatus().activeVoices,1);
find('audio-sound-select').value='S01-a';find('audio-sound-select').onchange();await click('audio-sound-play');assert.equal(ui.getStatus().activeVoices,1);
await click('audio-stop');assert.equal(ui.getStatus().activeVoices,0);
find('audio-advanced-details').open=true;assert.ok(shown(find('audio-browser-audit')));find('audio-library-details').open=true;assert.ok(shown(find('audio-music-search')));
find('audio-music-volume').value='25';find('audio-music-volume').oninput();assert.equal(ui.getStatus().musicVolume,.25);
find('audio-sfx-volume').value='31';find('audio-sfx-volume').oninput();assert.equal(ui.getStatus().sfxVolume,.31);
ui.dispose();console.log('PASS: actual workshop creation, compact 5+5+42 selectors, 10+42 cards preserved in collapsed library, advanced controls collapsed, visible cue previews, 3 selection/play handlers, stop, volume; mocked DOM and AudioContext only');
