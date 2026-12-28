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

test('proportion study changes head, hair and head accessory scale only; body, feet, grip and ride geometry remain fixed',async()=>{
 const {actorGeometry}=await import('./scene.mjs');
 const head={id:'test-head',width:300,height:400,anchor:{neck:[.52,.93]},headHeightBasis:.96};
 const body={id:'test-body',width:260,height:650,anchor:{neck:[.48,.035],foot:[.55,.99],hand:[.83,.37],mount:[.28,.55]},heightScale:.86};
 for(const flip of [false,true]){
  const input={body,head,x:.44,y:.77,height:.32,scale:1,dy:.006,flip};
  const baseline=actorGeometry({...input,headDisplayScale:1});
  for(const k of [.9,.85,.8,.75]){
   const changed=actorGeometry({...input,headDisplayScale:k});
   assert.equal(changed.bodyDraw,baseline.bodyDraw);assert.equal(changed.bw,baseline.bw);
   assert.equal(changed.neckX,baseline.neckX);assert.equal(changed.bodyNeckY,baseline.bodyNeckY);
   assert.equal(changed.handX,baseline.handX);assert.equal(changed.handY,baseline.handY);assert.deepEqual(changed.world(body.anchor.mount),baseline.world(body.anchor.mount));
   assert(Math.abs(changed.headDraw-baseline.headDraw*k)<1e-12);
   assert(Math.abs(changed.neckY-changed.bodyNeckY-changed.headDraw*.08)<1e-12);
  }
 }
});
test('only explicitly observed head + every active outfit pose passes accessory compatibility; head-only approval is insufficient',async()=>{
 const {isAccessoryCompatible}=await import('./presentation.mjs');
 const head={id:'opp-f-01'},a={id:'hairclip',headIds:[head.id],placements:{[head.id]:[.25,.34]},scale:.29,scaleBasis:'head-width'};
 const b=[{id:'03-f-neutral'},{id:'03-f-action'}];
 assert.equal(isAccessoryCompatible(a,head,b,'03'),false);
 assert.equal(isAccessoryCompatible({...a,compatibility:[{headId:head.id,contestId:'03',bodyIds:[b[0].id]}]},head,b,'03'),false);
 assert.equal(isAccessoryCompatible({...a,compatibility:[{headId:head.id,contestId:'03',bodyIds:b.map(x=>x.id)}]},head,b,'03'),true);
 assert.equal(isAccessoryCompatible({...a,compatibility:[{headId:'wrong',contestId:'03',bodyIds:b.map(x=>x.id)}]},head,b,'03'),false);
 assert.equal(isAccessoryCompatible({...a,compatibility:[{headId:head.id,contestId:'06',bodyIds:b.map(x=>x.id)}]},head,b,'03'),false);
 assert.equal(isAccessoryCompatible({...a,compatibility:[{headId:head.id,contestId:'03',bodyIds:[b[0].id]},{headId:head.id,contestId:'03',bodyIds:[b[1].id]}]},head,b,'03'),false);
});

test('narrow neck overlap is conditional, while old 100% and non-narrow dimensions keep original overlap',async()=>{
 const {actorGeometry}=await import('./scene.mjs');
 const body={id:'b',width:300,height:620,anchor:{foot:[.5,.98],neck:[.5,.03],neckWidth:.24}};
 const narrowHead={id:'h',width:300,height:400,anchor:{neck:[.52,.95],neckWidth:.16}};
 const wideHead={...narrowHead,anchor:{...narrowHead.anchor,neckWidth:.5}};
 const old=actorGeometry({body,head:narrowHead,height:.32,headDisplayScale:1});
 const fixed=actorGeometry({body,head:narrowHead,height:.32,headDisplayScale:.8});
 const wide=actorGeometry({body,head:wideHead,height:.32,headDisplayScale:.8});
 assert.equal(old.neckOverlap,.08);assert(fixed.neckRatio<.9);assert.equal(fixed.neckOverlap,.13);
 assert(wide.neckRatio>=.9);assert.equal(wide.neckOverlap,.08);
 assert.equal(old.bodyNeckY,fixed.bodyNeckY);assert.equal(old.bodyDraw,fixed.bodyDraw);
});

test('reviewed accessory combination does not stack independently reviewed hair, cloth or skin recolors',()=>{
 const body=(id,pose)=>({id,kind:'body',contest:'03',pose,gender:'M',maskPath:id,approvedColors:['#ABCDEF'],skinMaskPath:id+'-skin',approvedSkinGains:[.86],skinCompatibleHeadIds:['h']});
 const ids=['n','a'];
 const raw={assets:[{id:'h',kind:'head',variant:'opponent',gender:'M',maskPath:'hm',approvedColors:['#123456'],skinMaskPath:'hskin',approvedSkinGains:[.86],skinCompatibleBodyIds:ids},
 body('n','neutral'),body('a','action'),{id:'a1',kind:'accessory',headIds:['h'],placements:{h:[.5,.2]},scaleBasis:'head-width',scale:.4,compatibility:[{headId:'h',contestId:'03',bodyIds:ids}]}]};
 const index=normalizeContestIndex(raw),event=OFFICIAL_CONTESTS[2];let equipped=null;
 for(let seed=1;seed<500&&!equipped;seed++){const a=makeAppearance({index,event,seed});if(a.accessory)equipped=a}
 assert(equipped);assert.equal(equipped.color,null);assert.equal(equipped.headColor,null);assert.equal(equipped.skinGain,1);
});

test('music scene keeps drum on a low stand in every pose even if future metadata has a grip; lute stays hand-compatible',async()=>{
 const {ContestScene}=await import('./scene.mjs'),{readFile}=await import('node:fs/promises');
 const assets=JSON.parse(await readFile(new URL('../../assets/contest/index.json',import.meta.url))).assets;
 assert.equal(Object.keys(assets.find(a=>a.id==='05-drum').grips??{}).length,0);
 assert.equal(Object.keys(assets.find(a=>a.id==='05-lute').grips??{}).length,4);
 for(const pose of ['neutral','action','finish'])for(const flip of [false,true]){
  const calls=[],y=.8,x=.69;
  const receiver={heldProp:(...args)=>{calls.push(['held',...args]);return true},prop:(...args)=>calls.push(['prop',...args])};
  const a={bodyId:'test-'+pose};ContestScene.prototype.theme.call(receiver,'05',{progress:.5,action:pose==='action'},[[0,.31,y,!flip,a],[1,x,y,flip,a]]);
  assert.deepEqual(calls.map(c=>c.slice(0,2)),[['held','05-lute'],['prop','shared-pedestal'],['prop','05-drum']]);
  assert.equal(calls[1][2],calls[2][2]);assert(calls[2][3]<calls[1][3]);assert(calls[2][3]>.7);assert.equal(calls[2][4],.092);
 }
});
