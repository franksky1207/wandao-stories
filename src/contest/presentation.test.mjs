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

test('music both sides retain the dedicated two-hand lute playing pose at ready, action and result; no drum or floating fallback',async()=>{
 const {ContestScene,actorGeometry}=await import('./scene.mjs'),{readFile}=await import('node:fs/promises');
 const raw=JSON.parse(await readFile(new URL('../../assets/contest/index.json',import.meta.url)));
 const index=normalizeContestIndex(raw),event=OFFICIAL_CONTESTS.find(x=>x.artId==='05');
 const lut=index.byId.get('05-lute'),drum=index.byId.get('05-drum');
 assert(drum.path.endsWith('.webp')); // gallery art retained
 assert.deepEqual(PROPS['05'],['05-lute']);
 assert.deepEqual(Object.keys(lut.grips).sort(),['05-f-action','05-m-action']);
 const checked=new Set();
 for(let seed=1;seed<=500;seed++)for(const sex of ['M','F']){
  for(const player of [false,true]){
   const a=makeAppearance({index,event,seed,sex,player});
   assert(Object.values(a.poses).every(p=>p?.id==='05-'+a.sex.toLowerCase()+'-action'));
   checked.add(a.sex);
  }
 }
 assert.deepEqual([...checked].sort(),['F','M']);
 for(const sex of ['M','F'])for(const flip of [false,true]){
  const body=index.byId.get('05-'+sex.toLowerCase()+'-action');
  const head=index.byId.get(sex==='M'?'player-m3':'player-f3');
  const geometry=actorGeometry({body,head,x:.5,y:.79,height:.32,headDisplayScale:raw.composition.headDisplayScale,bodyProportion:raw.composition.bodyProportion,flip});
  const draws=[],hands=[];
  const receiver={index,draw:(...args)=>{draws.push(args);return {}},drawHeldHands:(...args)=>hands.push(args)};
  assert(ContestScene.prototype.heldProp.call(receiver,'05-lute',geometry));
  assert.equal(draws[0][0].id,'05-lute');assert(Math.abs(draws[0][1]-geometry.world(lut.grips[body.id].anchor)[0])<1e-12);
  assert(Math.abs(draws[0][2]-geometry.world(lut.grips[body.id].anchor)[1])<1e-12);
  assert.equal(draws[0][4].flip,flip);assert.equal(hands.length,1);assert.equal(hands[0][1].length,2);
  assert(hands[0][1].every(poly=>poly.length>=3&&poly.every(p=>p.every(Number.isFinite))));
 }
 for(const progress of [0,.43,.78,1])for(const flip of [false,true])for(const works of [false,true]){
  const calls=[],receiver={heldProp:(...args)=>{calls.push(['held',...args]);return works?{}:null},prop:(...args)=>calls.push(['prop',...args])};
  const actor={bodyId:'test'};ContestScene.prototype.theme.call(receiver,'05',{progress,action:progress===.43},[[0,.31,.79,!flip,actor],[1,.69,.79,flip,actor]]);
  assert.deepEqual(calls.map(c=>c.slice(0,2)),[['held','05-lute'],['held','05-lute']]);
 }
});

test('refined garment warp is continuous, preserves foot, moves grip and maps mirrored and seated anchors without drift',async()=>{
 const {actorGeometry}=await import('./scene.mjs');
 const head={id:'h',width:300,height:400,anchor:{neck:[.52,.94],neckWidth:.16}};
 const body={id:'b',width:300,height:620,anchor:{foot:[.53,.98],neck:[.47,.03],neckWidth:.2,hand:[.86,.36],mount:[.35,.58]}};
 const bodyProportion={width:1.02,upperY:1.055,lowerY:1.235,waist:.5,rideUpperFactor:.4,rideLowerFactor:.12};
 const args={body,head,x:.4,y:.8,height:.32,headDisplayScale:.75,bodyProportion};
 const geo=actorGeometry(args),old=actorGeometry({...args,headDisplayScale:.8,bodyProportion:null});
 assert.deepEqual(geo.world(body.anchor.foot),[.4,.8]);
 assert(Math.abs(geo.ymap(.5-1e-9)-geo.ymap(.5+1e-9))<1e-8);
 assert(geo.lower>geo.upper);assert.notEqual(geo.handY,old.handY);
 assert(Math.abs((.8-geo.bodyNeckY)+geo.headDraw*.92-((.8-old.bodyNeckY)+old.headDraw*.92))<1e-12);
 const mirrored=actorGeometry({...args,flip:true});assert(Math.abs(geo.handX+mirrored.handX-.8)<1e-12);assert.equal(geo.handY,mirrored.handY);
 const rider={...body,rideCompatible:true};
 const ref=actorGeometry({...args,body:rider,x:0,y:0});
 assert(ref.lower-1<geo.lower-1);assert(ref.upper-1<geo.upper-1);
 const saddle=[.67,.62],delta=ref.world(body.anchor.mount);
 const anchored=actorGeometry({...args,body:rider,x:saddle[0]-delta[0],y:saddle[1]-delta[1]});
 const actual=anchored.world(body.anchor.mount);
 assert(Math.hypot(actual[0]-saddle[0],actual[1]-saddle[1])<1e-12);
});

test('category-specific accessory fit rules permit another head on approved clothing, reject unreviewed body poses and retain reviewed color intersections', async()=>{
 const {isAccessoryCompatible,accessoryColorOptions,accessoryPlacement}=await import('./presentation.mjs');
 const head={id:'h1',gender:'M',maskPath:'hm',approvedColors:['#123456','#abcdef']},h2={id:'h2',gender:'M'};
 const body=(id,pose)=>({id,gender:'M',pose,maskPath:id,approvedColors:['#090909','#eeeeee']});
 const neutral=body('n','neutral'),action=body('a','action'),finish=body('f','finish');
 const p={point:[.5,.2],width:.1};
 const bag={fit:{space:'body',placements:{n:p,a:p},rules:[{contestIds:['03'],bodyIds:['n','a']}],colorPolicy:{cloth:['#eeeeee'],hair:['#abcdef'],skin:[]}}};
 assert.equal(isAccessoryCompatible(bag,head,[neutral,action],'03'),true);
 assert.equal(isAccessoryCompatible(bag,h2,[neutral,action],'03'),true);
 assert.equal(isAccessoryCompatible(bag,head,[neutral,finish],'03'),false);
 assert.equal(isAccessoryCompatible(bag,head,[neutral,action],'06'),false);
 assert.deepEqual(accessoryColorOptions(bag,head,null,[neutral,action]),{cloth:['#eeeeee'],hair:['#abcdef'],skin:[]});
 const cap={fit:{space:'head',placements:{h1:p},rules:[{contestIds:['03','06'],bodyIds:['n','a','f']}] }};
 assert.equal(accessoryPlacement(cap,head,neutral),p);
 assert.equal(isAccessoryCompatible(cap,head,[neutral,finish],'06'),true);
 assert.equal(isAccessoryCompatible(cap,h2,[neutral,finish],'06'),false);
});

test('hair-tone-v1 changes luminance and chroma only for masked hair; skin-target curve preserves endpoints, alpha and shading',async()=>{
 const {recolorPixelsRGBA,skinPixelsRGBA}=await import('./scene.mjs');
 const src=new Uint8ClampedArray([120,78,58,255,190,145,105,255,80,50,30,190,220,190,170,255]);
 const mask=new Uint8Array([255,255,128,0]);
 const dark=recolorPixelsRGBA(new Uint8ClampedArray(src),mask,'#403139',{colorAlgorithm:'hair-tone-v1',colorBaseLuma:.43});
 const light=recolorPixelsRGBA(new Uint8ClampedArray(src),mask,'#b39663',{colorAlgorithm:'hair-tone-v1',colorBaseLuma:.43});
 assert.notDeepEqual(dark,light);assert(dark[0]<light[0]);assert.deepEqual([...dark.slice(12)],[...src.slice(12)]);
 for(let i=3;i<src.length;i+=4)assert.equal(dark[i],src[i]);
 const a={skinBaseRGB:[190,145,105],skinToneTargets:{'0.92':[231,188,155],'0.78':[194,142,105],'0.64':[145,96,72]}};
 const lighter=skinPixelsRGBA(new Uint8ClampedArray(src),mask,.92,a),deeper=skinPixelsRGBA(new Uint8ClampedArray(src),mask,.64,a);
 assert.deepEqual([...lighter.slice(4,7)],[231,188,155]);assert.deepEqual([...deeper.slice(4,7)],[145,96,72]);assert(lighter[0]<lighter[4]);assert(deeper[0]<deeper[4]);assert.deepEqual([...deeper.slice(12)],[...src.slice(12)]);
 for(let i=3;i<src.length;i+=4)assert.equal(lighter[i],src[i]);
});

test('formal color expansion covers all 88 bodies and 12 opponent heads, and keeps player colors fixed',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {normalizeContestIndex,makeAppearance,accessoryColorOptions,commonApprovedColors}=await import('./presentation.mjs');
 const {OFFICIAL_CONTESTS}=await import('./authority.mjs');
 const raw=JSON.parse(await readFile(new URL('../../assets/contest/index.json',import.meta.url),'utf8'));
 const index=normalizeContestIndex(raw),bodies=index.assets.filter(a=>a.kind==='body'),heads=index.assets.filter(a=>a.kind==='head'&&a.variant!=='player');
 assert.equal(bodies.length,88);assert.equal(heads.length,12);
 for(const a of [...bodies,...heads]){
  assert(a.maskPath&&a.approvedColors.length>=3,a.id);
  assert(a.skinMaskPath&&a.approvedSkinGains.length===3,a.id);
  assert.equal(index.assets.find(x=>x.path===a.maskPath)?.width,a.width);
  assert.equal(index.assets.find(x=>x.path===a.skinMaskPath)?.height,a.height);
 }
 for(const head of heads){
  const back=index.assets.find(a=>a.kind==='back-hair'&&(a.headId===head.id||head.backHairId===a.id));
  if(back)assert(commonApprovedColors([head,back]).length>=3);
 }
 const seen=new Set();
 for(const event of OFFICIAL_CONTESTS)for(let seed=1;seed<=200;seed++){
  for(const sex of ['M','F']){const player=makeAppearance({index,event,sex,player:true,seed});assert.equal(player.color,null);assert.equal(player.headColor,null);assert.equal(player.skinGain,1)}
  const actor=makeAppearance({index,event,seed:Math.imul(seed,2654435761)>>>0});
  assert.deepEqual(actor,makeAppearance({index,event,seed:Math.imul(seed,2654435761)>>>0}));
  const options=accessoryColorOptions(actor.accessory,actor.head,actor.back,Object.values(actor.poses));
  if(actor.color)assert(options.cloth.includes(actor.color));if(actor.headColor)assert(options.hair.includes(actor.headColor));if(actor.skinGain!==1)assert(options.skin.includes(actor.skinGain));
  if(actor.color&&actor.headColor&&actor.skinGain!==1)seen.add(event.artId);
 }
 assert.equal(seen.size,13,'each event can show actual combined cosmetic options');
});
