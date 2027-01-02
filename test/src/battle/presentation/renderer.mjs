// Shared Canvas-2D presentation. It observes authoritative events; never computes damage,
// targets, collisions, state outcomes, cooldowns, spawn schedules or random battle results.
import {drawMotif,resolveMotif,MOTIF_VOCABULARY} from './motifs.mjs';
import {actorMotionPose,syncVisualMotion} from './actor-motion.mjs';
import {BattleShake,observeImpact} from './impact-feedback.mjs';
import {SpriteBatch} from './sprite-renderer.mjs';
import {EffectAtlasCache} from './atlas-runtime.mjs';
import {collectVisualDecorations,createVisualScratch,visualBudget,drawVisualGround,drawVisualOverlay} from '../visual-procedural.mjs';
import {VISUAL_RULES} from '../visual-policy.generated.mjs';
import {FORMAL_VISUAL} from './formal-mappings.generated.mjs';
export {MOTIF_VOCABULARY,resolveMotif};
export const MODULES=Object.freeze({V01:'投射實體與路徑',V02:'瞬時線束與斬掌',V03:'連鎖與合法靶移交',V04:'門口與座標轉換',V05:'圈弧行波與掃掠',V06:'固定／移動有效域',V07:'延時續段與節拍',V08:'大型構形與幻像',V09:'權威召物外殼',V10:'附著與狀態標記',V11:'控制與合法位移',V12:'命中療傷死亡',V13:'條件終端與蓄積',V14:'道具來源提示',V15:'純裝飾',V16:'角色動作與框外提示'});
export const QUALITY=Object.freeze({full:{particles:16,budget:400,glow:1,detail:1,label:'完整'},standard:{particles:8,budget:180,glow:.72,detail:.72,label:'標準'},minimal:{particles:2,budget:44,glow:.2,detail:.25,label:'精簡'}});
export const DAMAGE_MODES=Object.freeze(['full','merged','minimal','off']);
const KINDS=new Set(['cast','segment','hit','control','heal','spawn','summonEnd','death','bossEnter','end','move']);
const HEIGHT={player:.18,small:.09,medium:.15,large:.24,boss:.36,summon:.12,decoy:.18};
const TAU=Math.PI*2,EPS=1e-9;const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const num=(x,d)=>Number.isFinite(x)?x:d;
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);const point=p=>validPoint(p)?{x:p.x,y:p.y}:null;const unit=p=>{let z=Math.hypot(p?.x??0,p?.y??0);return z>EPS?{x:p.x/z,y:p.y/z}:{x:0,y:-1};};
const color=(v,d='#b8e9ff')=>typeof v==='string'&&v.length?v:d;
const safeArray=(x)=>Array.isArray(x)?x:[];
const stageType=e=>e?.type??e?.kind;
function geo(raw){if(!raw)return null;let kind=raw.kind??raw.type;
 if(['sweep-projectile','beam','segment','ray'].includes(kind))kind='line';if(['circle','zone','aoe'].includes(kind))kind='area';if(['polyline','polygon','ring-path'].includes(kind))kind='path';
 const p=point(raw.point??raw.center);if(kind==='point')return p?{kind,point:p}:null;
 if(kind==='line'){const a=point(raw.start??raw.from),b=point(raw.end??raw.to);if(!a||!b)return null;return {kind,start:a,end:b,width:Math.max(0,num(raw.width,0))};}
 if(kind==='area'&&p&&Number.isFinite(raw.radius)&&raw.radius>=0)return {kind,center:p,radius:raw.radius};
 if(kind==='cone'&&p&&validPoint(raw.direction)&&Number.isFinite(raw.range)&&raw.range>=0&&Number.isFinite(raw.halfAngle)&&raw.halfAngle>=0)return {kind,center:p,direction:unit(raw.direction),range:raw.range,halfAngle:clamp(raw.halfAngle,0,Math.PI)};
 if(kind==='path'){const points=safeArray(raw.points).map(point);if(points.length>=2&&points.every(Boolean))return {kind,points,width:Math.max(0,num(raw.width,0)),filled:raw.filled===true,closed:raw.closed===true||raw.filled===true||Math.hypot(points[0].x-points.at(-1).x,points[0].y-points.at(-1).y)<EPS};}
 return null;
}
export function normalizeEvent(raw, fallbackTime=0){if(!raw||!KINDS.has(stageType(raw)))throw new TypeError('unsupported presentation event');const type=stageType(raw);const t=raw.t??raw.time??fallbackTime;if(!Number.isFinite(t)||t<0)throw new TypeError('invalid event time');
 const geometry=geo(raw.geometry);if(raw.geometry&&!geometry)throw new TypeError('invalid explicit presentation geometry');if(type==='segment'&&!geometry&&raw.authorityGeometryUnavailable!==true)throw new TypeError('segment requires explicit geometry');
 const duration=raw.duration??raw.durationSeconds;if(duration!==undefined&&(!Number.isFinite(duration)||duration<0))throw new TypeError('invalid event duration');
 const amount=raw.amount??raw.actual??raw.damage;if(amount!==undefined&&(!Number.isFinite(amount)||amount<0))throw new TypeError('invalid event amount');
 return {...raw,t,type,point:point(raw.point),sourcePoint:point(raw.sourcePoint),geometry,duration,amount};
}
// Deterministic cosmetic random stream: never shared with authoritative simulation RNG.
function seedOf(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function noise(seed,i){let x=(seed+Math.imul(i+11,0x9e3779b9))>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;}
function actorCopy(a){return {...a,anchor:Array.isArray(a.anchor)?{x:a.anchor[0],y:a.anchor[1]}:a.anchor&&typeof a.anchor==='object'?{...a.anchor}:{x:.5,y:1}};}
function defaultCanvasSize(canvas){const rect=canvas.getBoundingClientRect?.();let w=rect?.width||canvas.clientWidth||canvas.width||640,h=rect?.height||canvas.clientHeight||canvas.height||640;return {w,h};}
function ring(c,p,r){c.beginPath();c.arc(p.x,p.y,Math.max(0,r),0,TAU);}
function alongPath(ps,phase){if(ps.length<2)return ps[0]??null;let lengths=ps.slice(1).map((x,i)=>Math.hypot(x.x-ps[i].x,x.y-ps[i].y)),total=lengths.reduce((a,b)=>a+b,0),remain=total*phase;for(let i=0;i<lengths.length;i++){let l=lengths[i];if(remain<=l||i===lengths.length-1){let q=l?clamp(remain/l):0,a=ps[i],b=ps[i+1];return {x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q};}remain-=l;}return ps.at(-1);}
function linePath(c,ps){if(!ps.length)return;c.beginPath();c.moveTo(ps[0].x,ps[0].y);for(let i=1;i<ps.length;i++)c.lineTo(ps[i].x,ps[i].y);}
function star(c,p,r,phase=0,n=4){c.beginPath();for(let i=0;i<n*2;i++){let a=phase+i*Math.PI/n,rr=i%2?r*.33:r;let x=p.x+Math.cos(a)*rr,y=p.y+Math.sin(a)*rr;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();}
function tierNumber(p){let t=p?.tier??p?.rank;const n=typeof t==='string'?['I','II','III','IV'].indexOf(t)+1:Number(t);return Number.isFinite(n)&&n>=1?Math.min(n,4):1;}
// Display catalogue ranges are safety bounds, not unconditional maximum sizes.
// Compact fired props stay distinct from figures and bosses; actual area footprint
// remains derived from geometry in _spriteDraw.
export function prototypeDisplayEdge(asset,event,fieldSize=720){
 const d=asset.display_px??[32,96],lo=d[0]*fieldSize/720,hi=Math.max(lo,d[1]*fieldSize/720);
 const phase=(tierNumber(event.profile??event)-1)/3;
 const compact=asset.mode==='program-motion'&&asset.id!=='fx-18-B-hero';
 let choice=compact?.18+.25*phase:event.type==='hit'?.48+.22*phase:.36+.34*phase;
 if(event.major||event.critical)choice=Math.min(.85,choice+.14);
 let out=lo+(hi-lo)*choice;
 if(compact&&event.geometry?.kind==='line')out=Math.max(out,(event.geometry.width??0)*fieldSize*2*1.35);
 return Math.max(4,Math.min(hi,Math.max(lo,out)));
}

function profilesMap(p){if(p instanceof Map)return new Map(p);if(Array.isArray(p))return new Map(p.filter(x=>x?.id).map(x=>[x.id,x]));return new Map(Object.entries(p??{}));}
const TEAM={player:'#8efad9',enemy:'#ff977f',neutral:'#f4d6a0'};
const profilePalette=(p,e)=>{let arr=Array.isArray(p?.palette)?p.palette:[p?.palette];const base=color(e.color??arr[0],e.team==='enemy'?'#f7ae7c':'#b9e8ff'),hi=color(arr[1],'#fff5db'),third=color(arr[2],e.team==='enemy'?'#e96175':'#92c6ff');return {base,hi,third,team:TEAM[e.team]??TEAM.neutral};};
export class BattlePresentation{
 constructor(canvas,options={}){if(!canvas?.getContext)throw new TypeError('canvas required');this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw new Error('Canvas2D unavailable');this.quality=QUALITY[options.quality]?options.quality:'standard';this.speed=clamp(num(options.speed,1),1,4);this.damageMode=DAMAGE_MODES.includes(options.damageMode)?options.damageMode:'merged';this.shake=options.shake!==false;this.shakeController=new BattleShake(options.shakeStrength??(this.shake?'light':'off'));this.shake=this.shakeController.strength!=='off';this.showBossWorldBar=options.showBossWorldBar!==false;this.assetResolver=options.assetResolver??(x=>x);this.images=new Map();this.decodedSceneAssets=new Map();this.spriteAssets=new Map();this.spriteAssetReady=new Set();this.spriteFrameOwners=new Map();this.spriteMapping=new Map();this.spriteGeometryCoverage=new Map();this.spriteFrames=new Map();this.spriteBatch=new SpriteBatch({preferWebGL:options.spriteBackend!=='canvas2d',adaptiveThreshold:options.spriteBackend==='webgl2'?0:256,pageSize:1024,maxPages:16,maxTextureBytes:64*1024*1024});this.atlas=new EffectAtlasCache({resolve:this.assetResolver,onEvict:image=>this.spriteBatch.releaseImage?.(image),maxDecodedBytes:64*1024*1024,maxPages:16});this.formalVisual=false;this.proceduralEnabled=options.proceduralVisuals!==false;this.proceduralScratch=createVisualScratch();this.proceduralPeaks={trails:0,contacts:0,areas:0};this.proceduralCpuMs=0;this.adaptiveDensity=options.adaptiveDensity!==false;this.visualMode='rebuild';this.spriteMapped=0;this.spriteRendered=0;this.spritePending=0;this.legacyRendered=0;this.spriteRenderedIDs=new Set();this.spriteRenderedPhases=new Set();this.legacyPhases=new Set();this._terminalRAF=null;this.cacheLimit=Math.max(4,Math.trunc(num(options.cacheLimit,24)));this.assetFailures=0;this.paused=false;this.profiles=new Map();this.sceneToken=0;this.scene={background:null,actors:[]};this.actors=new Map();this.effects=[];this.flightVisuals=new Map();this.denseContacts=new Map();this.statusVisuals=new Map();this.denseVisualMerges={hit:0,heal:0};this.statusVisualRefreshes=0;this.denseGroundLayerMerges=0;this.numbers=[];this._numberLatest=new Map();this._lastNumberT=-Infinity;this._numberNonMonotonic=false;this._effectsExpiry=Infinity;this._numbersExpiry=Infinity;this.queue=[];this.cursor=0;this.time=0;this.realTime=0;this.duration=0;this.playing=false;this.completed=false;this.loop=false;this.eventsRendered=0;this.peakEffects=0;this.peakDecorations=0;this.activeDecorations=0;this.fps=0;this.frameMs=0;this._last=null;this._raf=null;this._destroyed=false;this._frame=(t)=>{if(this._destroyed||this._raf===null)return;const dt=this._last===null?0:clamp((t-this._last)/1000,0,.1);this._last=t;this.update(dt);this.render();if(dt>0){let f=1/dt;this.fps=this.fps ? .9*this.fps+.1*f : f;this.frameMs=dt*1000;}this._raf=requestAnimationFrame(this._frame);};if(options.autoStart!==false&&typeof requestAnimationFrame==='function')this.start();}
 setProceduralVisuals(on){this.proceduralEnabled=!!on;this.render();return this;}
 setProfiles(p){this.profiles=profilesMap(p);return this;}
 setVisualMode(mode){if(!['rebuild','legacy'].includes(mode))throw new Error('invalid visual mode');this.visualMode=mode;return this;}
 setVisualManifest(manifest){if(this._manifestRef===manifest)return this;this._manifestRef=manifest;this.spriteAssets.clear();this.spriteAssetReady.clear();this.spriteFrameOwners.clear();this.spriteMapping.clear();this.spriteGeometryCoverage.clear();this.spriteFrames.clear();this.spriteBatch.clearAssets();this.atlas.setManifest(manifest?.runtimeAtlas);this.formalVisual=(manifest?.assets?.length??0)===FORMAL_VISUAL.counts.assets;
 for(const item of manifest?.assets??[])if(item.id&&item.frames?.length){this.spriteAssets.set(item.id,item);for(const f of item.frames){if(!this.spriteFrameOwners.has(f.path))this.spriteFrameOwners.set(f.path,new Set());this.spriteFrameOwners.get(f.path).add(item.id);}}
 const formalRows=this.formalVisual?Object.entries(FORMAL_VISUAL.rows).flatMap(([effectId,map])=>Object.entries(map).map(([key,assetIds])=>{const [phase,idx]=key.split('|');return {effectId,phase,segmentIndex:idx==='*'?null:Number(idx),assetIds,geometryCovered:true};})):manifest?.mappings??[];
 for(const row of formalRows){if(!row.effectId||!row.phase)continue;const key=[row.effectId,row.phase,row.segmentIndex??'*'].join('|');const ids=(row.assetIds??[]).filter(id=>this.spriteAssets.has(id));if(ids.length){this.spriteMapping.set(key,[...new Set([...(this.spriteMapping.get(key)??[]),...ids])]);this.spriteGeometryCoverage.set(key,(this.spriteGeometryCoverage.get(key)??true)&&row.geometryCovered===true);}}
 if(this.formalVisual)for(const id of ['fx-global-cast-glint','fx-global-impact-soft','fx-global-contact-shadow','fx-global-dust-puff','fx-global-wind-stream'])this._loadSprite(id,0);return this;}
 _spriteKey(e){const n=e.segmentIndex??e.segment??'*',phase=e.cueOnly&&e.previewOnly?'preview':e.type,key=[e.effectId,phase,n].join('|');return this.spriteMapping.has(key)?key:[e.effectId,phase,'*'].join('|');}
 _spriteIds(e){
 if(e._renderAssets)return e._renderAssets;if(e.cueOnly&&!e.previewOnly)return [];
 if(!this.formalVisual){if(e.type==='control'&&e.accepted!==true)return [];return (this.spriteMapping.get(this._spriteKey(e))??[]).filter(id=>id!==e.persistentActorArt);}
 // Geometry-less authority segment proves a source cue, not a hit, line,
 // target or area. Never draw a skill's target-facing footprint from it.
 if(e.authorityGeometryUnavailable)return ['fx-global-cast-glint'];
 if(e.type==='control'&&e.accepted!==true)return e.accepted===false&&['immune','resistance'].includes(e.reason??e.rejectedReason)?['fx-global-impact-armor']:[];
 if(e.type==='death'){const a=this.actors.get(e.targetId??e.actorId);return [a?.kind==='boss'||e.major?'fx-global-boss-defeat':a?.locomotion==='float'||a?.kind==='summon'?'fx-global-death-light':'fx-global-death-dust'];}
 if(e.type==='bossEnter')return ['fx-global-boss-arrival-smoke','fx-global-boss-arrival-light'];
 const ids=(this.spriteMapping.get(this._spriteKey(e))??[]).filter(id=>id!==e.persistentActorArt);
 if(ids.length)return ids;if(e.cueOnly)return [];
 if(e.type==='hit'){const a=this.actors.get(e.targetId);return [a?.kind==='boss'||a?.sizeClass==='large'?'fx-global-impact-armor':a?.locomotion==='float'||a?.kind==='summon'?'fx-global-impact-ethereal':'fx-global-impact-soft'];}
 if(e.type==='heal')return ['fx-09-A-contact'];
 if(e.type==='control'||e.type==='cast')return ['fx-global-cast-glint'];
 if(e.type==='spawn')return ['fx-global-dust-puff'];
 if(e.type==='summonEnd')return ['fx-global-death-light'];
 if(e.type==='segment')return ['fx-global-wind-stream'];
 return [];
 }
 _spriteAge(e){return e.statusMarker===true?Math.max(0,this.time-e.begin)%0.72/0.72:clamp((this.time-e.begin)/Math.max(.016,e.until-e.begin));}
 _spriteFrame(e,id){const a=this.spriteAssets.get(id),age=this._spriteAge(e);return a?.frames[Math.min(a.frames.length-1,Math.floor(age*a.frames.length))];}
 _requestIndividualFrame(f){if(this.spriteFrames.has(f.path))return;const token={pending:true};this.spriteFrames.set(f.path,token);this._image(f.path).then(img=>{if(this.spriteFrames.get(f.path)===token)this.spriteFrames.set(f.path,img||false);});while(this.spriteFrames.size>256)this.spriteFrames.delete(this.spriteFrames.keys().next().value);}
 _spriteSource(f){if(!f)return null;const key=f.path,cache=this._frameSources;if(cache?.has(key))return cache.get(key);let v=this.atlas.get(key);if(!v){const img=this.spriteFrames.get(key);v=img&&!img.pending?{image:img,sx:0,sy:0,sw:f.width??img.width,sh:f.height??img.height,atlasPage:false}:null;}if(cache)cache.set(key,v);return v;}
 // Only real draw lookups pin a decoded image. Request/prefetch alone
 // must not occupy slots as though every speculative next frame were used.
 _requestFrame(f,priority=1){if(!f)return;const cache=this._frameRequests;if(cache){const prev=cache.get(f.path);if(prev!==undefined&&prev>=priority)return;cache.set(f.path,priority);}if(this.atlas.hasFrame(f.path)&&!this.atlas.failed(f.path)){void this.atlas.request(f.path,{priority});return;}this._requestIndividualFrame(f);}
 _loadSprite(id,priority=1){const a=this.spriteAssets.get(id);if(!a)return;if(this.formalVisual){this._requestFrame(a.frames[0],priority);return;}if(this.spriteAssetReady.has(id))return;
 for(const f of a.frames){if(this.spriteFrames.has(f.path))continue;
 const token={pending:true};this.spriteFrames.set(f.path,token);this._image(f.path).then(img=>{if(this.spriteFrames.get(f.path)!==token)return;this.spriteFrames.set(f.path,img||false);for(const owner of this.spriteFrameOwners.get(f.path)??[]){if(this.spriteAssets.get(owner)?.frames.every(g=>{const loaded=this.spriteFrames.get(g.path);return loaded&&!loaded.pending;}))this.spriteAssetReady.add(owner);}});}
 while(this.spriteFrames.size>256){const key=this.spriteFrames.keys().next().value;this.spriteFrames.delete(key);for(const owner of this.spriteFrameOwners.get(key)??[])this.spriteAssetReady.delete(owner);}
 }
 preloadVisualEffects(ids){const picked=new Set(ids??[]),requested=new Set(),pages=new Set();let bytes=0;const atlas=this._manifestRef?.runtimeAtlas;
 const allPages=new Set();
 if(atlas){for(const [key,assets] of this.spriteMapping){if(!picked.has(key.split('|')[0]))continue;for(const id of assets)for(const f of this.spriteAssets.get(id)?.frames??[]){const rect=atlas.frames?.[f.path];if(rect&&atlas.pages?.[rect.page])allPages.add(rect.page);}}}
 this.atlas.setDemandHint?.({pages:allPages.size,decodedBytes:[...allPages].reduce((sum,i)=>sum+atlas.pages[i].width*atlas.pages[i].height*4,0)});
 for(const [key,assets] of this.spriteMapping){const [effect,phase]=key.split('|');if(!picked.has(effect)||!['cast','segment'].includes(phase))continue;for(const id of assets){if(requested.has(id))continue;const f=this.spriteAssets.get(id)?.frames[0],rect=atlas?.frames?.[f?.path],p=rect&&atlas.pages?.[rect.page];if(p&&!pages.has(rect.page)){const cost=p.width*p.height*4;if(pages.size>=8||bytes+cost>24*1024*1024)continue;pages.add(rect.page);bytes+=cost;}else if(!p&&requested.size>=24)continue;requested.add(id);this._loadSprite(id,0);}}return this;}

 _spriteReady(e){const ids=this._spriteIds(e);return this.visualMode==='rebuild'&&ids.length>0&&ids.every(id=>!!this._spriteSource(this._spriteFrame(e,id)));}
 _spriteCoversGeometry(e){if(this.formalVisual)return this._spriteReady(e);if(this.spriteGeometryCoverage.get(this._spriteKey(e))!==true||!this._spriteReady(e))return false;if(e.effectId?.startsWith('13A-')&&e.type==='segment')return e.geometry?.kind==='line'||e.geometry?.kind==='path'&&!e.geometry.closed&&!e.geometry.filled;return true;}
 _spriteDraw(e){if(this.visualMode!=='rebuild')return false;let ids=this._spriteIds(e),fallbackOnly=false;if(!ids.length)return false;const groundLayer=this._denseGroundLayers?.get(e);if(groundLayer){ids=ids.filter(x=>x!==groundLayer);if(!ids.length)return true;}this.spriteMapped++;
 if(!this._spriteReady(e)){
  for(const id of ids){if(this.formalVisual){const f=this._spriteFrame(e,id);this._requestFrame(f,2);const a=this.spriteAssets.get(id);const idx=a?.frames.indexOf(f);if(idx>=0&&idx+1<a.frames.length)this._requestFrame(a.frames[idx+1],1);}else this._loadSprite(id);}
  if(!this._spriteReady(e)){this.spritePending++;if(!this.formalVisual)return false;
   // Keep available legitimate art and a small real source/impact cue when
   // remaining frames decode. Never revive old placeholder geometry.
   ids=ids.filter(id=>this._spriteSource(this._spriteFrame(e,id)));
   if(!ids.length&&groundLayer)return true;
   if(!ids.length){const local=e.type==='hit'?'fx-global-impact-soft':'fx-global-cast-glint';this._loadSprite(local,2);if(this._spriteSource(this._spriteFrame(e,local))){ids=[local];fallbackOnly=true;}}
   if(!ids.length)return true;
  }
 }
 if(e.geometry&&!this.formalVisual&&!this._spriteCoversGeometry(e))this._geometry(e);
 const aTime=this._spriteAge(e);let drawn=0;
 for(const id of ids){const a=this.spriteAssets.get(id);if(!a)continue;const frameIndex=Math.min(a.frames.length-1,Math.floor(aTime*a.frames.length)),f=a.frames[frameIndex],source=this._spriteSource(f),img=source?.image;
 if(this.formalVisual&&frameIndex+1<a.frames.length)this._requestFrame(a.frames[frameIndex+1],1);
 if(!img){this.spritePending++;continue;}let g=fallbackOnly?null:e.geometry,p=fallbackOnly?(e.type==='hit'?e.point:e.sourcePoint??e.point):e.type==='segment'?(g?.center??g?.point??e.point??e.sourcePoint):(e.point??g?.center??g?.point??e.sourcePoint),rotation=0,span=null;let edge=prototypeDisplayEdge(a,e,this.S);if(e.cueOnly)edge=Math.min(edge,this.S*.075);
 // 03D's authored lifecycle is one real area and a *small* slow mark
 // above each affected target, not a clock diagram larger than every body.
 if(e.statusMarker===true){const actor=this.actors.get(e.targetId),at=this._actorPoint(e.targetId)??point(e.point);
  if(at){const height=actor?.height??HEIGHT[actor?.sizeClass]??HEIGHT[actor?.kind]??.15;p={x:clamp(at.x+.016,.023,.977),y:clamp(at.y-height*.70,.025,.975)};}
  g=null;edge=Math.max(8,Math.min(edge,this.S*.045));
 }
 let path=g?.kind==='line'?[g.start,g.end]:g?.kind==='path'?g.points:null;
 if(e.type==='segment'&&path?.length>1){const start=path[0],last=path.at(-1);
 if(g.closed||g.filled){const xs=path.map(v=>v.x),ys=path.map(v=>v.y);const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);p={x:(left+right)/2,y:(top+bottom)/2};edge=Math.max(edge,Math.max(right-left,bottom-top)*this.S);}
 else{const sweep=e.geometryRawKind==='sweep-projectile',prev=sweep?path.at(-2):start;rotation=Math.atan2(last.y-prev.y,last.x-prev.x);if(sweep||a.mode==='program-motion')p=last;else{p=alongPath(path,.5);if(a.fitToPath===true)span=Math.max(edge,Math.hypot(last.x-start.x,last.y-start.y)*this.S);}}}
 if(e.type==='segment'&&g?.kind==='area'){p=g.center;edge=Math.max(4,g.radius*this.S*2);}
 if(e.type==='segment'&&g?.kind==='cone'){p={x:g.center.x+g.direction.x*g.range*.5,y:g.center.y+g.direction.y*g.range*.5};rotation=Math.atan2(g.direction.y,g.direction.x);if(a.fitToPath===true)span=Math.max(edge,g.range*this.S);}
 if(!validPoint(p))continue;let iw=source.sw,ih=source.sh,b=f.visibleBounds??{width:1,height:1},an=f.anchor??{x:.5,y:.5};
 if(!(iw>0&&ih>0))continue;
 // Water material is the actual committed path, not a glowing engineering line.
 // Combine consecutive collinear edges; turns remain distinct. No extrapolation.
 if(id==='fx-13-A-wake'&&e.type==='segment'&&path?.length>1&&!g.closed&&!g.filled){
  const runs=[];let from=path[0],previous=path[0];for(let n=1;n<path.length;n++){const next=path[n],ux=previous.x-from.x,uy=previous.y-from.y,vx=next.x-previous.x,vy=next.y-previous.y;if(Math.hypot(ux,uy)>EPS&&(Math.abs(ux*vy-uy*vx)>1e-8||ux*vx+uy*vy<0)){runs.push([from,previous]);from=previous;}previous=next;}runs.push([from,previous]);
  for(const [start,end] of runs){const span=Math.hypot(end.x-start.x,end.y-start.y)*this.S;if(span<=EPS)continue;const w=span/Math.max(.05,b.width),h=Math.max(3,(g.width??0)*this.S*2)/Math.max(.05,b.height),mid=this.P({x:(start.x+end.x)/2,y:(start.y+end.y)/2});this.spriteBatch.draw(img,{sx:source.sx,sy:source.sy,sw:source.sw,sh:source.sh,atlasPage:source.atlasPage,x:mid.x,y:mid.y,width:w,height:h,originX:.5,originY:.5,rotation:Math.atan2(end.y-start.y,end.x-start.x),alpha:.88*(1-aTime*.30)});drawn++;}
  this.spriteRenderedIDs.add(id);continue;
 }
 // For an actual committed line/path, project the same material across
 // its true geometric span. Flying body stays at actual endpoint; material
 // trail is translucent and purely cosmetic. No outline/hard program shape.
 if(this.formalVisual&&!fallbackOnly&&e.type==='segment'&&path?.length>1&&!g.closed&&!g.filled&&id===ids[0]&&!ids.includes('fx-13-A-wake')){
  const sweep=e.geometryRawKind==='sweep-projectile',traceAsset=sweep?this.spriteAssets.get('fx-global-wind-stream'):a,
    traceF=sweep?traceAsset?.frames?.[Math.min((traceAsset?.frames?.length??1)-1,Math.floor(aTime*(traceAsset?.frames?.length??1)))]:f,
    trace=this._spriteSource(traceF);
  if(trace){const vb=traceF.visibleBounds??{width:1,height:1};
   for(let i=1;i<path.length;i++){const u=path[i-1],v=path[i],length=Math.hypot(v.x-u.x,v.y-u.y)*this.S;if(length<EPS)continue;
    const center=this.P({x:(u.x+v.x)/2,y:(u.y+v.y)/2}),thickness=Math.max(4,(g.width??0)*this.S*2);
    this.spriteBatch.draw(trace.image,{sx:trace.sx,sy:trace.sy,sw:trace.sw,sh:trace.sh,atlasPage:trace.atlasPage,x:center.x,y:center.y,width:length/Math.max(.05,vb.width),height:thickness/Math.max(.05,vb.height),originX:.5,originY:.5,rotation:Math.atan2(v.y-u.y,v.x-u.x),alpha:sweep?.38:.52*(1-aTime*.4)});drawn++;
   }
  }else if(traceF)this._requestFrame(traceF,2);
 }
 const ratio=edge/Math.max(1,Math.max(iw*b.width,ih*b.height));let dw=iw*ratio,dh=ih*ratio;if(span!=null)dw=Math.max(dw,span);
 const pos=this.P(p),rotationMode=a.rotationMode??(['fx-13-A-boat','fx-18-B-hero'].includes(id)?'mirror-x':'path');if(rotationMode==='mirror-x'){if(Math.cos(rotation)<0)dw=-dw;rotation=0;}else if(rotationMode==='none')rotation=0;this.spriteBatch.draw(img,{sx:source.sx,sy:source.sy,sw:source.sw,sh:source.sh,atlasPage:source.atlasPage,x:pos.x,y:pos.y,width:dw,height:dh,originX:an.x??.5,originY:an.y??.5,rotation,alpha:e.cueOnly?.50:e.type==='segment'&&g?.kind==='area'?.72*(1-aTime*.25):Math.min(1,1.15-aTime*.25)});drawn++;this.spriteRenderedIDs.add(id);
 }
 if(drawn){this.spriteRendered+=drawn;this.spriteRenderedPhases.add([e.effectId,e.cueOnly&&e.previewOnly?'preview':e.type,e.segmentIndex??'*'].join('|'));}return drawn>0;
 }
 playTerminalAnimation(){if(typeof requestAnimationFrame!=='function')return;this._cancelTerminal();const start=performance.now(),time=this.time,real=this.realTime;const tail=now=>{if(this._destroyed)return;const dt=Math.min(.75,(now-start)/1000);this.time=time+dt;this.realTime=real+dt;this.effects=this.effects.filter(e=>!e.ended&&this.time<e.until+EPS);this._pruneNumbers();this.render();this.time=time;this.realTime=real;if(dt<.75)this._terminalRAF=requestAnimationFrame(tail);else this._terminalRAF=null;};this._terminalRAF=requestAnimationFrame(tail);}
 _cancelTerminal(){if(this._terminalRAF!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(this._terminalRAF);this._terminalRAF=null;}

 setQuality(q){if(!QUALITY[q])throw new TypeError('unknown quality');this.quality=q;return this;}
 setSpeed(v){if(!Number.isFinite(v)||v<1||v>4)throw new RangeError('speed 1..4');this.speed=v;return this;}
 setDamageMode(m){if(!DAMAGE_MODES.includes(m))throw new TypeError('unknown damage mode');this.damageMode=m;if(m==='off'){this.numbers=[];this._numberLatest.clear();this._lastNumberT=-Infinity;this._numberNonMonotonic=false;}return this;}
 setShakeEnabled(b){return this.setShakeStrength(b?'light':'off');}
 setShakeStrength(v){this.shakeController.setStrength(v);this.shake=v!=='off';return this;}
 async preloadSceneAssets(paths){const map=new Map();await Promise.all([...new Set(paths.filter(Boolean))].map(async p=>{const img=await this._image(p);if(!img)throw new Error('scene image unavailable: '+p);if(typeof img.decode==='function')await img.decode();map.set(p,img);}));this.decodedSceneAssets=map;return this;}
 async _image(input){if(!input)return null;if(typeof input!=='string')return input;let key=input;if(this.decodedSceneAssets.has(key))return this.decodedSceneAssets.get(key);if(this.images.has(key)){const value=this.images.get(key);this.images.delete(key);this.images.set(key,value);return value;}let task=(async()=>{try{let src=await this.assetResolver(input);if(src&&typeof src!=='string')return src;if(!src||typeof Image==='undefined')return null;const img=new Image();img.decoding='async';const loaded=new Promise((resolve,reject)=>{img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('image failed '+src));});img.src=src;return await loaded;}catch(e){this.assetFailures++;return null;}})();this.images.set(key,task);while(this.images.size>this.cacheLimit)this.images.delete(this.images.keys().next().value);task.then(value=>{if(!value&&this.images.get(key)===task)this.images.delete(key);});return task;}
 async setScene(scene={}){this.shakeController.resetTransient();let token=++this.sceneToken;this.scene={background:scene.background??null,actors:safeArray(scene.actors).map(actorCopy),backgroundImage:null};this._resetActors();const jobs=[this._image(this.scene.background).then(img=>{if(token===this.sceneToken)this.scene.backgroundImage=img;})];for(let a of this.scene.actors)jobs.push(this._image(a.image).then(img=>{if(token!==this.sceneToken)return;a._image=img;if(this.actors.has(a.id))this.actors.get(a.id)._image=img;}));await Promise.all(jobs);if(token===this.sceneToken)this.render();return this;}
 _resetActors(){this.actors=new Map(this.scene.actors.map(a=>[a.id,actorCopy(a)]));}
 clear(){this.proceduralScratch=createVisualScratch();this.proceduralPeaks={trails:0,contacts:0,areas:0};this.proceduralCpuMs=0;this._cancelTerminal();this.shakeController.clear();this.spriteMapped=0;this.spriteRendered=0;this.spritePending=0;this.legacyRendered=0;this.spriteRenderedIDs=new Set();this.spriteRenderedPhases=new Set();this.legacyPhases=new Set();this.effects=[];this.flightVisuals=new Map();this.denseContacts=new Map();this.statusVisuals=new Map();this.denseVisualMerges={hit:0,heal:0};this.statusVisualRefreshes=0;this.denseGroundLayerMerges=0;this.numbers=[];this._numberLatest=new Map();this._lastNumberT=-Infinity;this._numberNonMonotonic=false;this._effectsExpiry=Infinity;this._numbersExpiry=Infinity;this.queue=[];this.cursor=0;this.time=0;this.realTime=0;this.playing=false;this.completed=false;this.duration=0;this.eventsRendered=0;this.peakEffects=0;this.peakDecorations=0;this.activeDecorations=0;this._resetActors();return this;}
 play(events,{duration,loop=false}={}){this.clear();this.queue=safeArray(events).map((e,i)=>({...normalizeEvent(e),_i:i})).sort((a,b)=>a.t-b.t||a._i-b._i);this.duration=Math.max(0,num(duration,0),...this.queue.map(e=>e.t+(e.duration??.8)));this.playing=true;this.paused=false;this.loop=!!loop;this.completed=false;this._consume();return this;}
 push(raw){const e=normalizeEvent(raw,this.time);if(e.t<=this.time+EPS){this._observe(e);return this;}const remaining=this.queue.slice(this.cursor);remaining.push(e);remaining.sort((a,b)=>a.t-b.t);this.queue=remaining;this.cursor=0;this.playing=true;this.completed=false;this.duration=Math.max(this.duration,e.t+(e.duration??.8));return this;}
 // Opt-in fast read-only committed bridge input. normalizeEvent copies the
 // positional geometry; _observe creates its own visual state and never mutates
 // the incoming event / actor metadata. Generic external push consumers retain
 // the bridge's detached-copy contract.
 pushCommitted(raw){return this.push(raw);}
 _consume(){while(this.cursor<this.queue.length&&this.queue[this.cursor].t<=this.time+EPS)this._observe(this.queue[this.cursor++]);}
 update(dt){if(this.paused||!Number.isFinite(dt)||dt<0)return;this.realTime+=dt;if(this.playing){this.time+=dt*this.speed;this._consume();if(this.cursor===this.queue.length&&this.time>=this.duration-EPS){if(this.loop){const q=this.queue,d=this.duration;this.play(q,{duration:d,loop:true});}else{this.playing=false;this.completed=true;}}}else if(this.effects.length||this.numbers.length){this.time+=dt*this.speed;}
 if(this.time>=this._effectsExpiry){this.effects=this.effects.filter(e=>!e.ended&&this.time<e.until+EPS);this._effectsExpiry=this.effects.reduce((m,e)=>Math.min(m,e.until+EPS),Infinity);}if(this.realTime>=this._numbersExpiry)this._pruneNumbers();this.peakEffects=Math.max(this.peakEffects,this.effects.length);return this;}
 start(){this.paused=false;if(this._raf===null&&typeof requestAnimationFrame==='function'&&!this._destroyed){this._last=null;this._raf=requestAnimationFrame(this._frame);}return this;}
 stop(){this.paused=true;const wasShaking=!!this.shakeController.active;this.shakeController.resetTransient();if(wasShaking&&!this._destroyed)this.render();if(this._raf!==null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(this._raf);this._raf=null;this._last=null;return this;}
 clearAssets(){this.atlas.clear();this.images.clear();this.decodedSceneAssets.clear();this.spriteFrames.clear();this.spriteAssetReady.clear();this.spriteBatch.clearAssets();return this;}
 destroy(){this.stop();this.clear();this.clearAssets();this.scene={background:null,actors:[]};this.actors.clear();this.spriteBatch.destroy();this._destroyed=true;return this;}
 getStats(){return {playing:this.playing,paused:this.paused,completed:this.completed,time:this.time,duration:this.duration,quality:this.quality,speed:this.speed,damageMode:this.damageMode,activeEffects:this.effects.length,activeDecorations:this.activeDecorations,visibleNumbers:this.numbers.length,eventsRendered:this.eventsRendered,peakEffects:this.peakEffects,peakDecorations:this.peakDecorations,fps:this.fps,frameMs:this.frameMs,assetFailures:this.assetFailures,cachedImages:this.images.size,cacheLimit:this.cacheLimit,spriteMapped:this.spriteMapped,spriteRendered:this.spriteRendered,spritePending:this.spritePending,legacyRendered:this.legacyRendered,denseVisualMerges:{...this.denseVisualMerges},statusVisualRefreshes:this.statusVisualRefreshes,denseGroundLayerMerges:this.denseGroundLayerMerges,spriteBackend:this.spriteBatch.getStats(),atlas:this.atlas.getStats(),formalVisual:this.formalVisual,shake:this.shakeController.getStats(),spriteAssetIds:[...this.spriteRenderedIDs],spritePhases:[...this.spriteRenderedPhases],legacyPhases:[...this.legacyPhases],visualMode:this.visualMode,procedural:{enabled:this.formalVisual&&this.proceduralEnabled&&this.visualMode==='rebuild',counts:{...this.proceduralScratch.counts},peaks:{...this.proceduralPeaks},cpuMs:this.proceduralCpuMs,scanned:this.proceduralScratch.scanned}};}
 _actorPoint(id){return point(this.actors.get(id));}
 _observe(e){let a=this.actors.get(e.actorId),target=this.actors.get(e.targetId);const profile=this.profiles.get(e.effectId??e.profileId??e.skillId)??{},kind=e.type;const p=e.point??this._actorPoint(e.targetId)??this._actorPoint(e.actorId),from=e.sourcePoint??this._actorPoint(e.actorId);const team=(kind==='bossEnter'||kind==='death')?target?.team??a?.team??e.team??'neutral':e.team??a?.team??'neutral';const module=MODULES[e.module]?e.module:profile.moduleIds?.find(x=>MODULES[x])??'V16';
 if(kind==='move'){const moved=target??a;if(e.accepted!==false&&moved&&e.point){syncVisualMotion(moved,e.point.x,e.point.y,this.time,{moveType:e.previewOnly&&e.visualMoveType==='walk'?'walk':'control'});}return;}
 if(kind==='end'){for(let f of this.effects){const idMatch=e.instanceId?f.instanceId===e.instanceId:e.rootId?f.rootId===e.rootId:e.effectId?f.effectId===e.effectId:true;if(idMatch&&(!e.actorId||f.actorId===e.actorId)&&(!e.targetId||f.targetId===e.targetId)&&(e.instanceId||e.rootId||e.effectId||f.persistent))f.ended=true;}this._effectsExpiry=this.time;return;}
 if(kind==='spawn'||kind==='bossEnter'){if(kind==='bossEnter'&&target)a=target;if(e.actor?.id){a=actorCopy(e.actor);
 if(this.visualMode==='rebuild'&&['summon','decoy'].includes(a.kind)){
 const persistent=this.formalVisual?FORMAL_VISUAL.persistentActor[e.effectId?.split('-')[0]??a.skillId]:this._spriteIds(e).find(id=>this.spriteAssets.get(id)?.persistentActor===true||id==='fx-18-A-totem');
 const asset=this.spriteAssets.get(persistent),frame=asset?.frames?.[0];
 if(frame){a.image=frame.path;a.visibleBounds=frame.visibleBounds;a.anchor=frame.anchor??{x:.5,y:1};a._prototypeActorAsset=persistent;a._prototypeActorParts=FORMAL_VISUAL.actorParts[e.effectId?.split('-')[0]??a.skillId]??[];e={...e,persistentActorArt:persistent};if(this.formalVisual){this._loadSprite(persistent,2);for(const part of a._prototypeActorParts)this._loadSprite(part,2);}}}
 this.actors.set(a.id,a);const ready=this.decodedSceneAssets.get(a.image);if(ready)a._image=ready;else this._image(a.image).then(img=>{if(this.actors.get(a.id)===a)a._image=img;});}if(a){a._deadAt=null;a._enterAt=this.time;}}
 if(kind==='summonEnd'||kind==='death'){let x=this.actors.get(e.targetId??e.actorId);if(x)x._deadAt=this.time;for(let f of this.effects)if(((f.type==='spawn'||f.persistent)&&(f.actorId===x?.id||f.targetId===x?.id))||(f.statusMarker&&f.targetId===x?.id))f.ended=true;this._effectsExpiry=this.time;}
 if(kind==='hit'||kind==='heal'){const hpAfter=Number.isFinite(e.hpAfter)?e.hpAfter:e.hp;if(target&&Number.isFinite(hpAfter))target.hp=hpAfter;if(target&&Number.isFinite(e.maxHp))target.maxHp=e.maxHp;if(target&&kind==='hit')observeImpact(target,e,this.time,p,from);this._number({...e,point:p,team,targetId:e.targetId});}
 const lifespan=e.duration??({cast:.30,hit:.34,heal:.50,control:.65,bossEnter:1.05,death:.6,summonEnd:.35,spawn:.65,segment:.42}[kind]??.4);const f={...e,authorityPointAvailable:validPoint(e.point),type:kind,point:p,sourcePoint:from,profile,module,team,begin:e.t,until:e.t+Math.max(.016,lifespan),realBegin:this.realTime,seed:seedOf(`${e.effectId}|${e.t}|${e.actorId}|${e.segmentIndex??e.segment??0}|${this.eventsRendered}`)};if(kind==='cast'&&from&&!e.cueOnly){f.point=from;if(a)a._castAt=this.time;}if(kind==='segment'){const source=this.actors.get(e.sourceId??e.actorId);if(source&&(e.family==='B'||source.kind==='summon'||source.kind==='decoy')){source._castAt=this.time;const g=e.geometry;const dest=g?.end??g?.points?.at(-1)??e.point,origin=g?.start??e.sourcePoint??point(source);if(validPoint(dest)&&validPoint(origin))source._castDirection=Math.atan2(dest.y-origin.y,dest.x-origin.x);}}if(kind==='death'&&(target?.kind==='boss'||a?.kind==='boss'))f.major=true;this.shakeController.observe(e,a,target,this.realTime);let renderIds=null;if(this.visualMode==='rebuild'){renderIds=this._spriteIds(f);if(this.formalVisual)f._renderAssets=renderIds;}
 if(this._refreshContinuousStatus(f)||this._mergeCommittedFlight(f)||this._mergeDenseContact(f)){this.eventsRendered++;return;}
 if(renderIds)for(const id of renderIds)this._loadSprite(id);
 this._effectsExpiry=Math.min(this._effectsExpiry,f.until+EPS);this.effects.push(f);this.eventsRendered++;}
 // One continuous flight may emit a committed sweep at every logic step. A
 // single moving decorative shell with the exact still-visible concatenated
 // trail avoids overlapping duplicate shells. Each original event remains
 // observed and each actual hit/control/heal gets a separate visual.
 // During a dense frame, identical same-source impacts can occupy one
 // cosmetic decal. Every original hit/heal is still consumed above, updates HP
 // from authority, and contributes its exact amount to the selected damage
 // number mode; audio and authoritative event counters are untouched.
 // No cast, projectile segment, control, death, boss/player hit, critical,
 // separate root, or visibly displaced contact can be coalesced.
 // Authored 03D is a continuous slow zone, refreshed each authority step.
 // For each same actual root/target, a stationary accepted slow drives one
 // small marker with latest explicit expiration. Every refresh remains a
 // separate authority event, audio route and observer callback. Hard control,
 // movement, rejected/immune, different root and all other effects are untouched.
 _refreshContinuousStatus(f){
  if(!this.formalVisual||f.type!=='control'||f.effectId!=='03D'||f.kind!=='slow'||f.accepted!==true||!f.rootId||!f.targetId||(!Number.isFinite(f.duration)||f.duration<=0)||
    !validPoint(f.from)||!validPoint(f.to)||Math.hypot(f.from.x-f.to.x,f.from.y-f.to.y)>1e-9||Math.abs(f.moved??0)>1e-9)return false;
  f.statusMarker=true;const key=[f.rootId,f.actorId,f.targetId,f.segmentIndex??f.segment??''].join('|'),old=this.statusVisuals.get(key);
  if(old&&!old.ended&&f.t>=old.begin-EPS&&f.t<=old.until+EPS){old.point=f.point;old.until=f.until;this._effectsExpiry=Math.min(this._effectsExpiry,old.until+EPS);this.statusVisualRefreshes++;return true;}
  this.statusVisuals.set(key,f);if(this.statusVisuals.size>8192)this.statusVisuals.delete(this.statusVisuals.keys().next().value);return false;
 }
 _mergeDenseContact(f){
  if(!this.formalVisual||!this.adaptiveDensity||!f.rootId||!f.targetId||!validPoint(f.point)||f.critical||f.major||!['hit','heal'].includes(f.type))return false;
  if(f.type==='hit'&&(this.actors.get(f.targetId)?.kind!=='enemy'||f.targetKind==='boss'||f.targetKind==='player'))return false;
  const ids=this._spriteIds(f);if(!ids.length)return false;
  const key=[f.type,f.actorId,f.targetId,f.rootId,f.effectId,f.segmentIndex??f.segment??'',ids.join(',')].join('|');
  const old=this.denseContacts.get(key);
  // Only collapse near-exact contact points within 115ms of the last *shown*
  // decal. Keep its phase, lifetime, and position so continuous feedback
  // cannot freeze/restart an animated flash before it ever completes.
  if(this.effects.length>=96&&old&&!old.ended&&this.time<old.until+EPS&&f.t>=old.begin-EPS&&f.t-old.begin<=.115&&Math.hypot(old.point.x-f.point.x,old.point.y-f.point.y)<.0015){
   this.denseVisualMerges[f.type]++;return true;
  }
  this.denseContacts.set(key,f);if(this.denseContacts.size>8192)this.denseContacts.delete(this.denseContacts.keys().next().value);return false;
 }
 _mergeCommittedFlight(f){
  if(f.type!=='segment'||f.geometryRawKind!=='sweep-projectile'||!f.rootId||f.segmentIndex==null||f.geometry?.kind!=='line')return false;
  const g=f.geometry,key=[f.actorId,f.effectId,f.rootId,f.segmentIndex,f.copy??0,f.variant??0,f.visualPartIndex??0,f.sourceId??''].join('|');
  const live=(this.flightVisuals.get(key)??[]).filter(old=>!old.ended&&old.until+EPS>=this.time);
  // Ambiguous forks cannot merge: continuity, timing, width and source need
  // exactly one matching predecessor.
  const matches=live.filter(old=>{const tail=old.flightSegments?.at(-1);return tail&&Math.hypot(tail.end.x-g.start.x,tail.end.y-g.start.y)<1e-8&&Math.abs(tail.width-g.width)<1e-10&&f.t>=tail.at-EPS&&f.t-tail.at<=.08;});
  const part={start:g.start,end:g.end,width:g.width,at:f.t,until:f.until};
  if(matches.length===1){const old=matches[0],parts=old.flightSegments.filter(x=>x.until+EPS>=this.time);parts.push(part);Object.assign(old,f,{flightSegments:parts});this._refreshFlightPath(old);this._effectsExpiry=Math.min(this._effectsExpiry,old.until+EPS);this.flightVisuals.set(key,live);return true;}
  f.flightSegments=[part];this.flightVisuals.set(key,[...live,f]);if(this.flightVisuals.size>4096)this.flightVisuals.delete(this.flightVisuals.keys().next().value);return false;
 }
 _refreshFlightPath(e){if(!e.flightSegments)return;const parts=e.flightSegments.filter(x=>x.until+EPS>=this.time);if(!parts.length)return;e.flightSegments=parts;if(parts.length===1){const {start,end,width}=parts[0];e.geometry={kind:'line',start,end,width};}else e.geometry={kind:'path',points:[parts[0].start,...parts.map(x=>x.end)],width:parts[0].width,filled:false,closed:false};}
 _numberKey(e){return typeof e.targetId+':'+String(e.targetId)+'|'+e.type;}
 _pruneNumbers(){this.numbers=this.numbers.filter(n=>this.realTime<n.until);this._numbersExpiry=Infinity;this._numberLatest.clear();for(const n of this.numbers){this._numbersExpiry=Math.min(this._numbersExpiry,n.until);this._numberLatest.set(this._numberKey(n),n);}}
 _number(e){if(this.damageMode==='off'||!Number.isFinite(e.amount)||e.amount<=0||!e.point)return;if(this.damageMode==='minimal'&&!(e.major||e.critical||e.targetId==='player'||e.type==='heal'))return;const key=this._numberKey(e);if(e.t<this._lastNumberT-EPS)this._numberNonMonotonic=true;this._lastNumberT=e.t;if(this.damageMode==='merged'){let old=this._numberLatest.get(key);
 // Authority batches arrive in monotonic time. If a standalone preview
 // explicitly injects older events, preserve its former reverse scan behavior.
 if(old&&this._numberNonMonotonic&&(e.t<old.battleTime-EPS||e.t-old.battleTime>.15+EPS)){old=undefined;for(let i=this.numbers.length-1;i>=0;i--){const n=this.numbers[i];if(n.targetId===e.targetId&&n.type===e.type&&(e.t-n.battleTime)<=.15+EPS&&e.t>=n.battleTime-EPS){old=n;break;}}}
 if(old&&(e.t-old.battleTime)<=.15+EPS&&e.t>=old.battleTime-EPS){old.amount+=e.amount;old.critical||=e.critical;old.until=this.realTime+.72;this._numbersExpiry=Math.min(this._numbersExpiry,old.until);old.battleTime=e.t;return;}}
 this._numbersExpiry=Math.min(this._numbersExpiry,this.realTime+.72);const n={type:e.type,targetId:e.targetId,point:e.point,amount:e.amount,critical:!!e.critical,begin:this.realTime,battleTime:e.t,until:this.realTime+.72,offset:(this.numbers.length%5-2)*.016};this.numbers.push(n);this._numberLatest.set(key,n);}
 _size(){let {w,h}=defaultCanvasSize(this.canvas);const dpr=Math.min(2,Math.max(1,globalThis.devicePixelRatio??1));const pw=Math.max(1,Math.round(w*dpr)),ph=Math.max(1,Math.round(h*dpr));if(this.canvas.width!==pw)this.canvas.width=pw;if(this.canvas.height!==ph)this.canvas.height=ph;let size=Math.min(pw,ph);return {pw,ph,size,dpr,ox:(pw-size)/2,oy:(ph-size)/2};}
 render(){if(this._destroyed)return;const c=this.ctx,{pw,ph,size,dpr,ox,oy}=this._size();this.S=size;this.P=p=>({x:p.x*size,y:p.y*size});c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c111b';c.fillRect(0,0,pw,ph);c.save();c.translate(ox,oy);c.beginPath();c.rect(0,0,size,size);c.clip();const shake=this.paused?{x:0,y:0}:this.shakeController.offset(this.realTime,size,dpr);if(shake.x||shake.y)c.translate(shake.x,shake.y);this.atlas.beginFrame();this._frameSources=new Map();this._frameRequests=new Map();this._denseGroundLayers=this.formalVisual&&this.adaptiveDensity&&this.effects.length>=96?new Map():null;this._background(Math.max(Math.abs(shake.x),Math.abs(shake.y)));
 // Authority geometry on ground first. Actor artwork remains legible, with actual center/paths rendered again through translucent outline above.
 for(let e of this.effects)this._refreshFlightPath(e);for(let e of this.effects)if(!e.ended&&e.geometry&&(e.geometry.kind==='area'||e.geometry.kind==='cone'||e.geometry.filled)&&(e.module==='V06'||e.geometry.filled||e.persistent)){if(this.formalVisual){const dense=!!this._denseGroundLayers&&(e.module==='V06'||e.persistent===true)&&!e.major&&e.type==='segment';const rendered=this._groundArt(e,dense?.56:.34);if(rendered&&dense){this._denseGroundLayers.set(e,rendered);this.denseGroundLayerMerges++;this.spriteRendered++;this.spriteRenderedIDs.add(rendered);this.spriteRenderedPhases.add([e.effectId,e.type,e.segmentIndex??'*'].join('|'));}}else if(!this._spriteCoversGeometry(e))this._geometry(e,true);}this._actors();this.activeDecorations=0;const quality=QUALITY[this.quality];this._budget=quality.budget;this._cueLatest=new Map();if(this.effects.length<55)for(let e of this.effects)if(this._isCueBadge(e))this._cueLatest.set(this._cueKey(e),e);this.spriteBatch.begin(size,size);for(let e of this.effects){if(e.ended)continue;if(this._spriteDraw(e))continue;if(this.formalVisual)continue;this.legacyRendered++;if(e.effectId)this.legacyPhases.add([e.effectId,e.type,e.segmentIndex??'*'].join('|'));this._effect(e);}this.spriteBatch.flush(c);this.proceduralCpuMs=0;const scratch=this.proceduralScratch;if(this.formalVisual&&this.proceduralEnabled&&this.visualMode==='rebuild'){const started=performance.now();const caps=visualBudget(this.quality,this.effects.length);collectVisualDecorations(this.effects,this.time,caps,{rules:VISUAL_RULES,scratch});drawVisualGround(c,size,scratch.areas);drawVisualOverlay(c,size,scratch);for(const k of ['trails','contacts','areas'])this.proceduralPeaks[k]=Math.max(this.proceduralPeaks[k],scratch.counts[k]);this.proceduralCpuMs=performance.now()-started;}else{scratch.trails.length=scratch.contacts.length=scratch.areas.length=0;Object.assign(scratch.counts,{trails:0,contacts:0,areas:0});scratch.scanned=0;}this.peakDecorations=Math.max(this.peakDecorations,this.activeDecorations);this._numbers();if(this.formalVisual)this._formalLabels();c.restore();this._frameSources=null;this._frameRequests=null;this._denseGroundLayers=null;}
 _groundArt(e,alpha=.34){const g=e.geometry,id=this._spriteIds(e)[0],a=this.spriteAssets.get(id),f=a&&this._spriteFrame(e,id),src=this._spriteSource(f);if(!src){if(f)this._requestFrame(f,2);return;}let p=g.center,size=g.radius*this.S*2;if(g.kind==='cone'){p={x:g.center.x+g.direction.x*g.range*.5,y:g.center.y+g.direction.y*g.range*.5};size=g.range*this.S*2;}if(g.kind==='path'){const xs=g.points.map(v=>v.x),ys=g.points.map(v=>v.y);p={x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2};size=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))*this.S;}if(!validPoint(p)||!(size>0))return;const c=this.ctx,px=this.P(p);c.save();if(this._geoPath(g))c.clip();c.globalAlpha=alpha;c.drawImage(src.image,src.sx,src.sy,src.sw,src.sh,px.x-size/2,px.y-size/2,size,size);c.restore();return id;}
 _formalLabels(){const c=this.ctx,S=this.S;for(const e of this.effects){if(e.ended)continue;if(e.type==='control'&&e.accepted===false&&e.point&&['immune','resistance'].includes(e.reason??e.rejectedReason)){const p=this.P(e.point),label=(e.reason??e.rejectedReason)==='immune'?'免疫':'抗性';c.save();c.globalAlpha=.94;c.font='bold '+Math.max(11,S*.022)+'px sans-serif';c.textAlign='center';c.lineWidth=2;c.strokeStyle='#1a1420';c.strokeText(label,p.x,p.y-S*.06);c.fillStyle='#f3d999';c.fillText(label,p.x,p.y-S*.06);c.restore();}else if(e.type==='bossEnter'){const a=this.actors.get(e.targetId??e.actorId),text=e.label??a?.name??'魔王登場';const f=this.spriteAssets.get('fx-global-boss-banner')?.frames?.[0],src=this._spriteSource(f);c.save();c.globalAlpha=Math.max(.2,1-(this.time-e.begin)/Math.max(.2,e.until-e.begin));if(src)c.drawImage(src.image,src.sx,src.sy,src.sw,src.sh,S*.14,S*.03,S*.72,S*.13);c.font='bold '+Math.max(16,S*.035)+'px serif';c.textAlign='center';c.strokeStyle='#15101d';c.lineWidth=3;c.strokeText(text,S*.5,S*.105);c.fillStyle='#fff0c4';c.fillText(text,S*.5,S*.105);c.restore();}}}
 _background(margin=0){let c=this.ctx,S=this.S,img=this.scene.backgroundImage;if(img){c.drawImage(img,-margin,-margin,S+2*margin,S+2*margin);c.fillStyle='rgba(8,16,28,.09)';c.fillRect(-margin,-margin,S+2*margin,S+2*margin);return;}const g=c.createLinearGradient(0,0,S,S);g.addColorStop(0,'#24354a');g.addColorStop(.56,'#1d2937');g.addColorStop(1,'#101c2b');c.fillStyle=g;c.fillRect(-margin,-margin,S+2*margin,S+2*margin);c.lineWidth=Math.max(1,S*.001);c.strokeStyle='rgba(160,200,213,.065)';for(let i=-6;i<14;i++){c.beginPath();c.moveTo(i*S*.13,0);c.lineTo((i+4)*S*.13,S);c.stroke();}for(let y=.1;y<1;y+=.11){c.beginPath();c.moveTo(0,y*S);c.lineTo(S,y*S);c.stroke();}c.strokeStyle='rgba(190,206,230,.22)';c.strokeRect(S*.002,S*.002,S*.996,S*.996);}
 _actorGroundArt(id,x,y,w,h,phase=0,alpha=1){const a=this.spriteAssets.get(id);if(!a)return false;const f=a.frames[Math.min(a.frames.length-1,Math.floor(clamp(phase)*a.frames.length))],src=this._spriteSource(f);if(!src){this._requestFrame(f,1);return false;}const c=this.ctx;c.save();c.globalAlpha*=alpha;c.drawImage(src.image,src.sx,src.sy,src.sw,src.sh,x-w/2,y-h/2,w,h);c.restore();return true;}
 _actors(){const c=this.ctx,S=this.S,actors=[...this.actors.values()].sort((a,b)=>a.y-b.y||String(a.id).localeCompare(String(b.id)));for(let a of actors){if(!validPoint(a))continue;let dead=a._deadAt!=null,alpha=dead?clamp(1-(this.time-a._deadAt)/(a.kind==='boss'?.65:.37)):1;if(alpha<=0)continue;const p=this.P(a),height=(a.height??HEIGHT[a.sizeClass]??HEIGHT[a.kind]??.15)*S,w=height*.32,team=TEAM[a.team]??TEAM.neutral;// A planned enemy can die on the exact committed spawn timestamp. Do not
 // multiply its genuine defeat fade by zero spawn opacity: a one-hit enemy
 // otherwise vanishes throughout the final 600 ms hold. No new actors,
 // coordinates, attack timing, HP, or gameplay are synthesized.
 const born=dead&&a.planned===true?1:a._enterAt!=null?clamp((this.time-a._enterAt)/.35):1;c.save();c.globalAlpha=alpha*born;
 // Shadow and cue remain ground-anchored; image is a separate projected layer.
 const iw0=a._image?.naturalWidth??a._image?.width,ih0=a._image?.naturalHeight??a._image?.height,b0=a.visibleBounds,effectiveW=iw0&&ih0?height*iw0/ih0*(b0?.width??1)/Math.max(.01,b0?.height??1):height*.58,sh=a.shadow;const sw=sh?Math.max(1,sh.width*effectiveW/2):w*.8,shh=sh?Math.max(1,sh.height*height/2):w*.30,sx=p.x+(sh?.offset_x??0)*effectiveW,sy=p.y+(sh?.offset_y??0)*height;if(!this.formalVisual||!this._actorGroundArt('fx-global-contact-shadow',sx,sy,sw*2,shh*2,0,.78)){c.fillStyle='rgba(0,0,0,.34)';c.beginPath();c.ellipse(sx,sy,sw,shh,0,0,TAU);c.fill();}if(!this.formalVisual){c.strokeStyle=team;c.lineWidth=Math.max(1,S*.002);c.globalAlpha*=.62;c.beginPath();c.ellipse(p.x,p.y,w*.72,w*.24,0,0,TAU);c.stroke();}c.globalAlpha=alpha*born;
 const pose=actorMotionPose(a,this.time,this.realTime);if(this.formalVisual&&pose.moving&&a.kind!=='player'){const float=a.locomotion==='float',id=float?'fx-global-wind-stream':a.kind==='boss'||a.sizeClass==='large'?'fx-global-heavy-ground':'fx-global-dust-puff';this._actorGroundArt(id,sx,sy,Math.max(S*.03,w*1.4),Math.max(4,shh*2),((this.realTime*2.8)%1),.26);}
 let img=a._image??this.decodedSceneAssets.get(a.image)??(typeof a.image!=='string'?a.image:null),iw=img?.naturalWidth??img?.width,ih=img?.naturalHeight??img?.height,b=a.visibleBounds;const drawH=height/Math.max(.01,b?.height??1),drawW=iw&&ih?drawH*iw/ih:height*.58,anchor=a.anchor??{x:.5,y:1};const lift=a.locomotion==='float'?Math.max(0,num(a.floatingOffset,0))*height:a.kind==='summon'&&a.floating?Math.sin(this.realTime*3)*S*.003:0;
 if(img&&iw>0&&ih>0){if(a._prototypeActorAsset){this.spriteRenderedIDs.add(a._prototypeActorAsset);this.spriteRenderedPhases.add([a.skillId+'-'+(['I','II','III','IV'][Number(a.tier)-1]??a.tier),'spawn','actor'].join('|'));}c.save();c.translate(p.x,p.y);c.rotate(pose.rotation);c.scale(pose.sx,pose.sy);if(pose.brightness!==1)c.filter='brightness('+pose.brightness.toFixed(3)+')';c.drawImage(img,-drawW*num(anchor.x,.5),-drawH*num(anchor.y,1)-lift-pose.lift*height,drawW,drawH);c.restore();}
 else if(!this.formalVisual){let g=c.createLinearGradient(p.x-w,p.y-height,p.x+w,p.y);g.addColorStop(0,team);g.addColorStop(.5,a.team==='enemy'?'#9e6f75':'#487d91');g.addColorStop(1,'#24354b');c.fillStyle=g;c.strokeStyle='#d6dce3';c.lineWidth=S*.0015;const center={x:p.x,y:p.y-height*.48};if(a.kind==='boss'){star(c,center,height*.47,Math.PI/4,6);c.fill();c.stroke();}else{c.beginPath();c.moveTo(p.x,p.y-height*.95);c.quadraticCurveTo(p.x+w*1.15,p.y-height*.67,p.x+w*.54,p.y-height*.43);c.lineTo(p.x+w*.78,p.y-height*.23);c.lineTo(p.x+w*.35,p.y);c.lineTo(p.x-w*.35,p.y);c.lineTo(p.x-w*.78,p.y-height*.23);c.lineTo(p.x-w*.54,p.y-height*.43);c.quadraticCurveTo(p.x-w*1.15,p.y-height*.67,p.x,p.y-height*.95);c.fill();c.stroke();ring(c,{x:p.x,y:p.y-height*.83},height*.10);c.fillStyle='#dbe8df';c.fill();}}
 if(!this.formalVisual&&!img&&this.time-(a._lastHit??-9)<.12){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=S*.002;star(c,{x:p.x,y:p.y-height*.6},height*.11,this.time*4,4);c.stroke();}
 if(a.kind==='player'||(a.kind==='boss'?this.showBossWorldBar:(Number.isFinite(a.hp)&&Number.isFinite(a.maxHp)&&a.hp<a.maxHp))){let ratio=clamp(num(a.hp,1)/Math.max(1,num(a.maxHp,1))),bw=Math.max(S*.035,height*.44),bh=S*.006,by=p.y-height-S*.013;c.fillStyle='rgba(12,16,24,.8)';c.fillRect(p.x-bw/2,by,bw,bh);c.fillStyle=team;c.fillRect(p.x-bw/2,by,bw*ratio,bh);}
 c.restore();}}
 _geoPath(g){const c=this.ctx,S=this.S,P=this.P;if(!g)return false;if(g.kind==='area'){ring(c,P(g.center),g.radius*S);return true;}if(g.kind==='line'){linePath(c,[P(g.start),P(g.end)]);return true;}if(g.kind==='path'){linePath(c,g.points.map(P));if(g.closed)c.closePath();return true;}if(g.kind==='cone'){let p=P(g.center),a=Math.atan2(g.direction.y,g.direction.x);c.beginPath();c.moveTo(p.x,p.y);c.arc(p.x,p.y,g.range*S,a-g.halfAngle,a+g.halfAngle);c.closePath();return true;}return false;}
 _geometry(e,ground=false){const c=this.ctx,S=this.S,g=e.geometry;if(!g||g.kind==='point')return;const pal=profilePalette(e.profile,e),q=QUALITY[this.quality],age=clamp((this.time-e.begin)/Math.max(.02,e.until-e.begin)),life=e.persistent?1:Math.max(.30,1-age*.63);c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=ground?.14:.78*life;
 if(ground){if(g.kind==='area'||g.kind==='cone'||g.filled){if(this._geoPath(g)){c.fillStyle=pal.base;c.fill();}}c.restore();return;}
 if(!this._geoPath(g)){c.restore();return;}if(g.kind==='line'||g.kind==='path'&&!g.filled){const width=Math.max(0,num(g.width,0))*S*2;if(width>0){c.strokeStyle=pal.base;c.lineWidth=width;c.globalAlpha=.16*life;c.stroke();}// Contrast underlay is a one-pixel cosmetic halo along the exact centerline, not a wider region.
 c.globalAlpha=.96*life;c.strokeStyle='rgba(12,18,28,.92)';c.lineWidth=Math.max(3,S*.0041);c.stroke();c.globalAlpha=.97*life;c.strokeStyle=pal.team;c.lineWidth=Math.max(1.7,S*.0025);c.stroke();c.strokeStyle=pal.base;c.lineWidth=Math.max(1,S*.001);c.stroke();}
 else{c.strokeStyle=pal.team;c.lineWidth=Math.max(1,S*.0023);c.stroke();c.strokeStyle=pal.base;c.lineWidth=Math.max(1,S*.0011);c.stroke();}c.restore();}
 // Local foreground cue chip: a small square UI ornament, not a hit region.
 // It is deliberately outside an actor's visible body and never changes geometry.
 _isCueBadge(e){return e.cueOnly===true||e.geometry?.kind==='point'||e.type==='segment'&&e.module==='V13';}
 _cueKey(e){return [e.effectId,e.actorId,e.targetId,e.rootId].join('|');}
 _cueBadge(e,p,pal,q,clock){if(!p||this._cueLatest?.get(this._cueKey(e))!==e||this.effects.length>=55)return;
 const c=this.ctx,S=this.S,r=Math.max(6,S*.026),near=[...this.actors.values()].filter(a=>validPoint(a)&&a._deadAt==null).map(a=>({a,d:Math.hypot(a.x-p.x/S,a.y-p.y/S)})).sort((a,b)=>a.d-b.d)[0];
 let x=p.x+r*1.75,y=p.y-r*.55;if(near&&near.d<.14){const a=near.a,h=(a.height??HEIGHT[a.sizeClass]??HEIGHT[a.kind]??.15)*S,iw=a._image?.naturalWidth??a._image?.width,ih=a._image?.naturalHeight??a._image?.height,b=a.visibleBounds,bodyW=iw&&ih?h*iw/ih*(b?.width??1)/Math.max(.01,b?.height??1):h*.58;const side=a.x>.72?-1:1;x=a.x*S+side*(bodyW*.5+r*1.5);y=a.y*S-h*.23;}
 x=clamp(x,r+2,S-r-2);y=clamp(y,r+2,S-r-2);
 c.save();c.globalAlpha=.96;c.shadowBlur=0;c.fillStyle='rgba(9,17,29,.89)';c.strokeStyle=pal.team;c.lineWidth=Math.max(1,S*.0018);c.fillRect(x-r,y-r,2*r,2*r);if(e.cueOnly)c.setLineDash([Math.max(2,r*.36),Math.max(1,r*.22)]);c.strokeRect(x-r,y-r,2*r,2*r);c.setLineDash([]);
 // Explicit per-segment motif takes precedence over profile's fallback.
 drawMotif(c,resolveMotif({...e.profile,motifKind:e.motifKind??e.profile?.motifKind}),{x,y},r*.78,{phase:clock,base:pal.hi,hi:'#fff7df',third:pal.base,detail:q.detail,opacity:1});
 c.restore();}
 _effect(e){const c=this.ctx,S=this.S,P=this.P,p=e.point?P(e.point):e.geometry?.center?P(e.geometry.center):null,from=e.sourcePoint?P(e.sourcePoint):null;const q=QUALITY[this.quality],pal=profilePalette(e.profile,e),age=clamp((this.time-e.begin)/Math.max(.016,e.until-e.begin)),tier=tierNumber(e.profile),fade=e.persistent?1:Math.max(0,1-age),clock=this.realTime-e.realBegin;this._geometry(e);c.save();c.lineCap='round';c.lineJoin='round';let scale=S*.024;function mark(at,r,phase=0,n=4){if(!at)return;star(c,at,r,phase,n);c.stroke();}function circ(at,r){if(!at)return;ring(c,at,r);c.stroke();}const material=String(e.profile?.style??e.profile?.motif??'').toLowerCase();const n=/mechan|metal|機械|金屬|geomet|math|幾何/.test(material)?4:/water|ocean|水|潮|flora|植物/.test(material)?6:5;c.strokeStyle=pal.base;c.fillStyle=pal.hi;c.globalAlpha=Math.max(.08,fade)*(.76+q.glow*.2);c.lineWidth=Math.max(1,S*.002);if(q.glow>.4){c.shadowColor=pal.base;c.shadowBlur=S*.009*q.glow;}
 // All extra glyphs below are tiny non-authoritative markers, not additional strike zones. The exact hit region is solely _geometry above.
 if(e.type==='cast'){if(p&&e.cueOnly&&this.effects.length<55){const hint=typeof e.geometryHint==='string'?e.geometryHint:e.geometryHint?.kind;c.save();c.globalAlpha=.52;c.shadowBlur=0;c.strokeStyle=pal.hi;c.setLineDash([2,2]);c.lineWidth=Math.max(1,S*.0015);let u=scale*.44,x=p.x,y=p.y+scale*.97;c.beginPath();if(hint==='line'){c.moveTo(x-u,y);c.lineTo(x+u,y);}else if(hint==='path'){c.moveTo(x-u,y);c.lineTo(x,y-u*.5);c.lineTo(x+u,y);}else if(hint==='cone'){c.moveTo(x,y-u*.55);c.lineTo(x-u,y+u*.55);c.lineTo(x+u,y+u*.55);c.closePath();}else if(['area','orbit','summon'].includes(hint)){c.arc(x,y,u*.65,0,TAU);}else if(hint==='square'){c.rect(x-u*.65,y-u*.65,u*1.3,u*1.3);}if(['line','path','cone','area','orbit','summon','square'].includes(hint))c.stroke();c.restore();}else if(p&&!e.cueOnly){let r=scale*(.6+.3*age);if(this.effects.length>=55)mark(p,r,age*1.7,n);for(let j=0;j<tier;j++){let a=j*TAU/tier+clock;let x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;mark({x,y},scale*.21,clock,n);}}}
 else if(e.type==='hit'){if(p){mark(p,scale*(.55+age*.46)*(e.critical||e.major?1.30:1),age*.8,4);circ(p,scale*.15);}}
 else if(e.type==='heal'){if(p){c.lineWidth=S*.003;c.beginPath();c.moveTo(p.x-scale*.35,p.y);c.lineTo(p.x+scale*.35,p.y);c.moveTo(p.x,p.y-scale*.35);c.lineTo(p.x,p.y+scale*.35);c.stroke();circ(p,scale*(.55+age*.2));}}
 else if(e.type==='control'){if(p){if(e.accepted===false){c.strokeStyle='#d9b3a5';c.beginPath();c.moveTo(p.x-scale*.42,p.y-scale*.42);c.lineTo(p.x+scale*.42,p.y+scale*.42);c.moveTo(p.x+scale*.42,p.y-scale*.42);c.lineTo(p.x-scale*.42,p.y+scale*.42);c.stroke();}else{c.setLineDash([scale*.25,scale*.2]);circ(p,scale*.68);c.setLineDash([]);mark(p,scale*.25,clock,4);}}}
 else if(e.type==='death'||e.type==='summonEnd'){if(p){let x=e.major?1.65:1;for(let i=0;i<(e.major?6:3);i++){let a=i*TAU/(e.major?6:3);let d=scale*x*(.5+age);mark({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d},scale*.26*(1-age),a,4);}}}
 else if(e.type==='bossEnter'){if(p){c.strokeStyle=pal.team;mark(p,scale*1.5,.3+age,6);}const boss=this.actors.get(e.targetId??e.actorId);const label=e.label??boss?.name??'魔王登場';c.shadowBlur=0;c.globalAlpha=fade;c.font=`600 ${Math.max(16,S*.035)}px serif`;c.textAlign='center';c.fillStyle='#fff2d1';c.strokeStyle='rgba(15,10,25,.9)';c.lineWidth=S*.005;c.strokeText(label,S*.5,S*.11);c.fillText(label,S*.5,S*.11);}
 else if(e.type==='spawn'){if(p){mark(p,scale*.65,clock,5);circ(p,scale*.27);}}
 else switch(e.module){
 case 'V01':if(e.geometry?.kind==='line'||e.geometry?.kind==='path'){let points=e.geometry.kind==='line'?[e.geometry.start,e.geometry.end]:e.geometry.points,x=P(e.geometryRawKind==='sweep-projectile'?points.at(-1):alongPath(points,age));mark(x,scale*.36,clock,4);if(this.effects.length<45)drawMotif(c,resolveMotif({...e.profile,motifKind:e.motifKind??e.profile?.motifKind}),x,scale*.83,{phase:clock,base:pal.base,hi:pal.hi,third:pal.third,detail:q.detail});}else if(p)mark(p,scale*.30,clock,4);break;
 case 'V02':if(p)mark(p,scale*.35,.4,4);break; // instantaneous actual line/cone stays visible
 case 'V03':if(e.geometry?.kind==='path')for(let v of e.geometry.points)mark(P(v),scale*.28,clock,4);else if(p)mark(p,scale*.30,clock,4);break;
 case 'V04':if(from)circ(from,scale*.36);if(p){circ(p,scale*.40);mark(p,scale*.24,clock,4);}break;
 case 'V05':if(e.geometry?.kind==='area'){let v=P(e.geometry.center);mark(v,scale*.29,clock,n);}else if(p)mark(p,scale*.30,clock,n);break;
 case 'V06':if(p){mark(p,scale*.24,clock,n);if(e.persistent){c.shadowBlur=0;c.globalAlpha=.8;circ(p,scale*.13);}}break;
 case 'V07':if(p){let z=scale*.45;for(let j=0;j<tier;j++){let a=(j+clock)*TAU/Math.max(tier,1);mark({x:p.x+Math.cos(a)*z,y:p.y+Math.sin(a)*z},scale*.17,a,4);}}break;
 case 'V08':if(p){mark(p,scale*.64,age*.5,n);mark(p,scale*.26,-clock,n);}break;
 case 'V09':if(p){mark(p,scale*.37,0,5);circ(p,scale*.19);}break;
 case 'V10':if(p){mark(p,scale*.45,clock,4);mark(p,scale*.18,-clock,4);}break;
 case 'V11':if(p){c.setLineDash([scale*.14,scale*.12]);circ(p,scale*.43);c.setLineDash([]);}break;
 case 'V12':if(p)mark(p,scale*.46,age,4);break;
 case 'V13':if(p){for(let j=0;j<tier;j++)circ(p,scale*(.2+.12*j));mark(p,scale*.28,clock,n);}break;
 case 'V14':if(p){c.strokeStyle=pal.hi;c.strokeRect(p.x-scale*.22,p.y-scale*.22,scale*.44,scale*.44);mark(p,scale*.17,0,4);}break;
 case 'V15':break;
 case 'V16':if(p)circ(p,scale*.18);break;
 }
 if(p&&this.effects.length<55&&(e.type==='cast'||e.type==='segment'&&e.module!=='V01'||e.type==='spawn')){drawMotif(c,resolveMotif({...e.profile,motifKind:e.motifKind??e.profile?.motifKind}),p,scale*(tier>=3?1.08:.92),{phase:clock,base:pal.base,hi:pal.hi,third:pal.third,detail:q.detail,opacity:e.cueOnly?.42:this.quality==='minimal'?.45:.88});}
 c.restore();
 if(this.effects.length<55&&this._isCueBadge(e))this._cueBadge(e,p,pal,q,clock);
 // Cosmetic sparks budget is the only density-sensitive suppression. Mechanically necessary contours above are never dropped.
 if(!p||this._budget<=0||e.persistent||e.cueOnly)return;let desired=Math.max(0,Math.round(q.particles*(e.type==='hit'?.55:e.type==='cast'?.7:1)*(1+.12*(tier-1))));if(this.effects.length>30)desired=Math.max(0,Math.floor(desired*30/this.effects.length));const total=Math.min(this._budget,desired);if(total===0)return;this._budget-=total;this.activeDecorations+=total;c.save();c.fillStyle=pal.hi;c.shadowColor=pal.base;c.shadowBlur=S*.003*q.glow;for(let i=0;i<total;i++){let angle=noise(e.seed,i)*TAU,dist=scale*(.4+age*1.8)*(.32+noise(e.seed,i+100));let pos={x:p.x+Math.cos(angle)*dist,y:p.y+Math.sin(angle)*dist};let r=Math.max(1,S*.0022*(.6+noise(e.seed,i+300))*(1-age*.75));c.globalAlpha=(1-age)*(.35+.55*noise(e.seed,i+500));if(i%3===0){star(c,pos,r*2,angle,4);c.fill();}else{ring(c,pos,r);c.fill();}}c.restore();}
 _numbers(){if(this.damageMode==='off')return;const c=this.ctx,S=this.S;for(let n of this.numbers){const age=clamp((this.realTime-n.begin)/Math.max(.12,n.until-n.begin));const p=this.P(n.point);c.save();c.globalAlpha=1-age*.75;c.font=`${n.critical?'700':'600'} ${Math.max(12,S*(n.critical?.035:.027))}px system-ui`;c.textAlign='center';c.lineWidth=Math.max(2,S*.004);c.strokeStyle='rgba(5,10,18,.9)';c.fillStyle=n.type==='heal'?'#9cf4b7':n.critical?'#ffe2a0':'#fff7e8';let label=(n.type==='heal'?'+':'')+Math.round(n.amount).toLocaleString('en-US');let y=p.y-S*(.035+age*.06),x=p.x+n.offset*S;c.strokeText(label,x,y);c.fillText(label,x,y);c.restore();}}
}
export default BattlePresentation;
