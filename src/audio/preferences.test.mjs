import assert from 'node:assert/strict';
import test from 'node:test';
import {createPresentationPreferences,defaultPresentationPreferences,normalizePresentationPreferences,PRESENTATION_PREFS_KEY} from './preferences.mjs';
const makeStorage=()=>{let data={};return {getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v,data}};
test('70/35 default, 0%, mute independent, strong; cross module/session recreation and restore',()=>{
 const storage=makeStorage(),a=createPresentationPreferences({storage});
 assert.deepEqual(a.get(),{music:70,sfx:35,muted:false,shake:'light'});
 a.set({music:0,sfx:23,shake:'strong'});a.set({muted:true});
 const b=createPresentationPreferences({storage});
 assert.deepEqual(b.get(),{music:0,sfx:23,muted:true,shake:'strong'});
 b.set({muted:false});assert.deepEqual(a.get(),{music:0,sfx:23,muted:false,shake:'strong'});
 assert.deepEqual(b.reset(),defaultPresentationPreferences());
 assert.deepEqual(a.get(),defaultPresentationPreferences());
 assert.equal(Object.keys(storage.data).length,1);
 assert.ok(PRESENTATION_PREFS_KEY.startsWith('wandao.development-center.'));
});
test('sanitizes invalid values, reduced motion initial default and explicit override',()=>{
 assert.deepEqual(normalizePresentationPreferences({music:101,sfx:-40,shake:'invalid',muted:'false'}),{music:100,sfx:0,shake:'light',muted:false});
 const storage=makeStorage(),a=createPresentationPreferences({storage,reducedMotion:true});
 assert.equal(a.get().shake,'off');a.set({shake:'light'});
 assert.equal(createPresentationPreferences({storage,reducedMotion:true}).get().shake,'light');
 storage.setItem(PRESENTATION_PREFS_KEY,'{broken');
 assert.deepEqual(createPresentationPreferences({storage}).get(),defaultPresentationPreferences());
});
test('blocked storage writes or reads keep live settings working',()=>{
 const storage={getItem:()=>JSON.stringify(defaultPresentationPreferences()),setItem:()=>{throw Error('quota')}};
 const a=createPresentationPreferences({storage});a.set({music:0,muted:true});
 assert.deepEqual(a.get(),{music:0,sfx:35,muted:true,shake:'light'});
 const b=createPresentationPreferences({storage:{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}});
 assert.equal(b.set({sfx:7}).sfx,7);assert.equal(b.get().sfx,7);
});
