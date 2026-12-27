import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTimeline,normalizeContestIndex,makeAppearance,presentationFrame,PROPS,CUES} from './presentation.mjs';
import {OFFICIAL_CONTESTS,createContestState,createContestEdition} from './authority.mjs';
import {selectContestFixture} from '../../web/development-center/contest-workshop.mjs';

test('all 13 target result presets selected by real rule inputs; no forced scores',()=>{
 const targets={qualification:1,top8:2,top4:3,runnerup:4,champion:5};
 for(const ev of OFFICIAL_CONTESTS)for(const [kind,target] of Object.entries(targets)){
  const b=selectContestFixture(ev,12,kind,1234),s=createContestState();
  assert(b.stats.every(Number.isSafeInteger));
  const ed=createContestEdition({state:s,week:ev.index+1,stats:b.stats,seed:b.seed});
  let v=ed.enter();for(let i=0;i<3&&v.phase!=='finished';i++){v=ed.reveal(ed.beginRound().token);if(v.phase==='round-revealed')v=ed.nextRound();}
  assert.equal(v.place,target,ev.name+' '+kind);
 }
});
test('timeline skip, auto-skip, completion and disposal reveal at most once',()=>{
 let now=0,next=0;const handlers=new Map();const count={cue:0,reveal:0,frames:0};
 const make=()=>makeTimeline({duration:4,onCue:()=>count.cue++,onReveal:()=>count.reveal++,onFrame:()=>count.frames++,now:()=>now,requestFrame:cb=>{handlers.set(++next,cb);return next},cancelFrame:id=>handlers.delete(id)});
 let t=make();t.start();now=1000;handlers.get(next)();assert.equal(count.cue,1);t.skip();t.skip();assert.equal(count.reveal,1);
 t=make();t.start({skip:true});t.skip();assert.equal(count.reveal,2);assert.equal(count.cue,1);
 t=make();t.start();now=10001;handlers.get(next)();assert.equal(count.reveal,3);
 t=make();t.start();t.cancel();t.skip();assert.equal(count.reveal,3);
});
test('manifest scene contract supports 13 distinct props and cue routes, deterministic rough module composition',()=>{
 const raw={assets:[
  {id:'m-head',kind:'head',gender:'M',variant:'player'},
  {id:'f-head',kind:'head',gender:'F',variant:'opponent'},
  {id:'m-op',kind:'head',gender:'M',variant:'opponent'},
  {id:'m-n',kind:'body',gender:'M',contest:'01',pose:'neutral'},
  {id:'m-a',kind:'body',gender:'M',contest:'01',pose:'action'},
  {id:'f-n',kind:'body',gender:'F',contest:'01',pose:'neutral'},
  {id:'f-a',kind:'body',gender:'F',contest:'01',pose:'action'},
 ]};
 const index=normalizeContestIndex(raw),event=OFFICIAL_CONTESTS[0];
 const player=makeAppearance({index,event,sex:'M',player:true,seed:8});
 assert.equal(player.headId,'m-head');assert.equal(player.poses.action.id,'m-a');
 const npc=makeAppearance({index,event,player:false,seed:2});assert.notEqual(npc.headId,'m-head');assert(npc.poses.action);
 assert.deepEqual(npc,makeAppearance({index,event,player:false,seed:2}));
 const fNpc=makeAppearance({index,event,player:false,seed:1013904226});assert.equal(fNpc.sex,'F');assert.equal(fNpc.head.gender,'F');assert.equal(fNpc.poses.neutral.gender,'F');
 for(const ev of OFFICIAL_CONTESTS){assert(Array.isArray(PROPS[ev.artId]));assert(typeof CUES[ev.artId]==='string');}
 assert.equal(presentationFrame(.5,'both',true).bob,0);assert.equal(presentationFrame(.5,'both',true).move,0);
});

test('reviewed grayscale recolor preserves alpha, unmasked pixels, luminance and requires common pose color',async()=>{
 const {recolorPixelsRGBA}=await import('./scene.mjs');
 const {commonApprovedColors}=await import('./presentation.mjs');
 const original=new Uint8ClampedArray([10,20,30,0,90,130,170,192,60,120,160,255,40,130,200,128]);
 const after=recolorPixelsRGBA(new Uint8ClampedArray(original),new Uint8Array([255,0,255,127]),'#703d59');
 assert.deepEqual(Array.from(after.slice(0,8)),Array.from(original.slice(0,8)));
 for(let i=0;i<after.length;i+=4){assert.equal(after[i+3],original[i+3]);const lum=a=>a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722;assert(Math.abs(lum(after)-lum(original))<.65)}
 assert.notDeepEqual(Array.from(after.slice(8,11)),Array.from(original.slice(8,11)));
 assert.deepEqual(commonApprovedColors([{id:'a',maskPath:'a',approvedColors:['#703d59','#3b6e63']},{id:'b',maskPath:'b',approvedColors:['#703d59']}]),['#703d59']);
 assert.deepEqual(commonApprovedColors([{id:'a',maskPath:'a',approvedColors:['#703d59']},{id:'b'}]),[]);
});

test('only paired approved opponent head and all outfit poses receive a fixed skin gain',async()=>{
 const {commonApprovedSkinGains}=await import('./presentation.mjs'),{skinPixelsRGBA}=await import('./scene.mjs');
 const h={id:'opp-m-05',variant:'opponent',skinMaskPath:'h',approvedSkinGains:[.86],skinCompatibleBodyIds:['03-m-neutral','03-m-action']};
 const bs=['03-m-neutral','03-m-action'].map(id=>({id,skinMaskPath:id,approvedSkinGains:[.86],skinCompatibleHeadIds:[h.id]}));
 assert.deepEqual(commonApprovedSkinGains(h,bs),[.86]);assert.deepEqual(commonApprovedSkinGains({...h,variant:'player'},bs),[]);
 assert.deepEqual(commonApprovedSkinGains(h,[...bs,{id:'04-m-neutral'}]),[]);
 const pixels=new Uint8ClampedArray([200,100,50,255,200,100,50,200]);skinPixelsRGBA(pixels,new Uint8Array([255,0]),.86);
 assert.deepEqual([...pixels],[172,86,43,255,200,100,50,200]);
});
