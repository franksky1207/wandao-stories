// V-03 isolated A/B prototype. Both modes use the exact same formal renderer,
// art catalogue, scenario fixture, consumed authoritative observations, and clock.
import {BattlePresentation} from './presentation/renderer.mjs';
import {profiles} from './presentation/fixtures.mjs';
import {buildStudioFixture} from './presentation/studio-fixture.mjs';
import {collectVisualDecorations,drawVisualGround,drawVisualOverlay,VISUAL_CAPS} from './visual-procedural.mjs';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const button=(text,action)=>{const b=el('button','vb-btn',text);b.type='button';b.onclick=action;return b};
export const VISUAL_SCENARIOS=Object.freeze([
 {id:'trail',label:'逐拍念刺・連續投射',ids:['17B-IV'],description:'沿既有已提交飛行軌跡補細尾跡，接觸僅短促火花。'},
 {id:'ground',label:'寒雲凝霜・範圍節拍',ids:['07B-IV'],description:'使用真實範圍的內緣微動與精簡命中火花，不新增或延長實際作用時間。'},
 {id:'dense',label:'八技同時・密集觀察',ids:['17B-IV','20A-IV','13A-IV','07B-IV','05A-IV','24B-IV','21A-IV','12A-IV'],description:'八項正式技能的隔離合法施放，同一種子、同一觀察資料，檢查密集時不放大遮蔽。'}
]);
const SEED=314159;
function digest(s){let h=2166136261;for(const c of JSON.stringify(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return(h>>>0).toString(16).padStart(8,'0')}
function summary(events){const byType={};for(const e of events)byType[e.type]=(byType[e.type]??0)+1;return{count:events.length,byType,eventDigest:digest(events),hitDigest:digest(events.filter(e=>['hit','heal','control','death'].includes(e.type)))}}
export class VisualCandidatePresentation extends BattlePresentation{
 constructor(canvas,options){super(canvas,{...options,autoStart:false});this.candidate=false;this.visualDecorations=null;this.visualPeaks={trails:0,contacts:0,areas:0};this.visualCpuMs=0}
 setCandidate(on){this.candidate=!!on;this.render();return this}
 render(){this.visualDecorations=null;this.visualCpuMs=0;super.render()}
 _actors(){if(this.candidate){const start=performance.now();this.visualDecorations=collectVisualDecorations(this.effects,this.time);this.visualCpuMs+=performance.now()-start;for(const k of Object.keys(this.visualPeaks))this.visualPeaks[k]=Math.max(this.visualPeaks[k],this.visualDecorations.counts[k]);}super._actors()}
 _numbers(){if(this.candidate&&this.visualDecorations){const start=performance.now();drawVisualGround(this.ctx,this.S,this.visualDecorations.areas);drawVisualOverlay(this.ctx,this.S,this.visualDecorations);this.visualCpuMs+=performance.now()-start;}super._numbers()}
 getStats(){return {...super.getStats(),candidate:this.candidate,visualCounts:this.visualDecorations?.counts??{trails:0,contacts:0,areas:0},visualPeaks:{...this.visualPeaks},visualCpuMs:this.visualCpuMs}}
}
function decorateFixture(f,battleIndex){
 const groups={};for(const a of battleIndex.assets)(groups[a.type]??=[]).push(a);
 const player=groups.player.find(a=>a.id==='battle-player-00-male')??groups.player[0],enemies=groups.enemy,boss=groups.boss[0],background=groups.background[0];
 function decorate(actor){let a;if(actor.kind==='player')a=player;else if(actor.kind==='boss')a=boss;else if(actor.kind==='enemy'){const i=Math.max(0,Number(String(actor.id).match(/(\d+)$/)?.[1]??1)-1),same=enemies.filter(e=>e.size_class===(actor.sizeClass??'medium'));a=same[i%same.length]??enemies[i%enemies.length]}if(!a)return{...actor};
  const r={...actor,image:a.path,name:a.name,sizeClass:a.size_class||actor.sizeClass,shadow:a.shadow,locomotion:a.locomotion,floatingOffset:a.floating_offset,mirrorAllowed:a.mirror_allowed};
  if(a.anchor&&a.width&&a.height)r.anchor={x:a.anchor.x/a.width,y:a.anchor.y/a.height};
  if(a.visible_bbox&&a.width&&a.height){const [x1,y1,x2,y2]=a.visible_bbox;r.visibleBounds={x:x1/a.width,y:y1/a.height,width:(x2-x1)/a.width,height:(y2-y1)/a.height};}return r;
 }
 return{...f,scene:{...f.scene,background:background.path,actors:f.scene.actors.map(decorate)},events:f.events.map(e=>e.actor?{...e,actor:decorate(e.actor)}:{...e})}
}
const quantile=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[Math.min(s.length-1,Math.floor((s.length-1)*p))]:null};
export async function createVisualBattlePrototype({container,repoBase,assetBase=repoBase,isCurrent=()=>true}={}){
 const repo=String(repoBase).replace(/\/?$/,'/'),asset=String(assetBase).replace(/\/?$/,'/'),abort=new AbortController();
 let disposed=false,ready=false,raf=0,last=null,playing=false,scenario=VISUAL_SCENARIOS[0],fixture=null,evidence=null,generation=0,mode='baseline',frameSamples={baseline:[],candidate:[]},renderSamples={baseline:[],candidate:[]},extraSamples=[];
 const root=el('section','vb-workshop'),style=el('style');
 style.textContent='.vb-workshop{display:grid;gap:12px;min-width:0;color:#eef1f4}.vb-workshop *{box-sizing:border-box}.vb-workshop [hidden]{display:none!important}.vb-header{padding:14px;border:1px solid #4c6072;border-radius:14px;background:#182c3a}.vb-header h3{margin:0 0 6px;color:#f6e6b8}.vb-header p{margin:5px 0;color:#c6d4df;line-height:1.5;font-size:.9rem}.vb-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.vb-btn,.vb-controls select{font:inherit;border:1px solid #a69165;border-radius:8px;color:#f6ecd0;background:#24384b;min-height:44px;padding:8px 12px}.vb-btn[aria-pressed=true]{background:#8a6d40;border-color:#f3d786;color:white}.vb-btn:disabled{opacity:.5}.vb-field{position:relative;width:min(100%,600px,70dvh);aspect-ratio:1;margin:auto;background:#0c111b;overflow:hidden;border-radius:12px;border:1px solid #6b644e}.vb-field canvas{width:100%;height:100%;display:block}.vb-clock{display:flex;align-items:center;justify-content:space-between;gap:8px;width:min(100%,600px,70dvh);margin:auto}.vb-clock progress{flex:1;min-width:40px;accent-color:#d8c18c}.vb-note,.vb-stats{padding:8px 12px;border-radius:8px;background:#132330;border:1px solid #394c5b;line-height:1.5;font-size:.82rem;color:#d2dce5;overflow-wrap:anywhere}.vb-workshop p{margin:0}@media(max-width:600px){.vb-field,.vb-clock{width:100%}.vb-controls select{width:100%}.vb-btn{flex:1 1 auto}}@media(orientation:landscape) and (max-height:560px){.vb-field,.vb-clock{width:min(100%,67dvh)}}';
 root.append(style);const head=el('header','vb-header');head.append(el('h3','', 'V-03 戰鬥程序化特效比較'),el('p','','同一組正式素材及合法技能觀察，固定1倍速；只切換候選描繪，不改變任何命中、傷害或結算。隔離預覽，不是正式裝備或戰鬥成果。'));root.append(head);
 const ctl=el('div','vb-controls'),sel=el('select');sel.setAttribute('aria-label','特效情境');for(const s of VISUAL_SCENARIOS){const o=el('option','',s.label);o.value=s.id;sel.append(o)}ctl.append(sel);
 const baseline=button('原版',()=>switchMode('baseline')),candidate=button('程序化候選',()=>switchMode('candidate')),pause=button('暫停',()=>toggle()),replay=button('重新播放',()=>restart());ctl.append(baseline,candidate,pause,replay);root.append(ctl);
 const desc=el('p','vb-note',scenario.description),stage=el('div','vb-field'),canvas=el('canvas');canvas.width=canvas.height=560;canvas.setAttribute('aria-label','正式戰鬥素材原版與候選特效比較');stage.append(canvas);root.append(desc,stage);
 const timebar=el('div','vb-clock'),progress=el('progress'),clock=el('span','','0.0 秒');progress.max=1;progress.value=0;timebar.append(progress,clock);root.append(timebar);
 const note=el('p','vb-note','載入正式戰鬥索引及素材…'),stats=el('p','vb-stats','原版與候選共用事件；比較可於暫停時切換。');root.append(note,stats);container.replaceChildren(root);
 const getJson=async p=>{const q=await fetch(new URL(p,repo),{signal:abort.signal});if(!q.ok)throw Error(p+' HTTP '+q.status);return q.json()};
 const resolver=p=>typeof p==='string'&&!/^(https?:|blob:|data:)/i.test(p)?new URL(p.replace(/^\/+/,''),asset).href:p;
 let renderer=null,manifest,index;
 function sync(){baseline.setAttribute('aria-pressed',String(mode==='baseline'));candidate.setAttribute('aria-pressed',String(mode==='candidate'));pause.textContent=playing?'暫停':'繼續';for(const b of [baseline,candidate,pause,replay])b.disabled=!ready;}
 sync();
 function switchMode(next){mode=next;renderer?.setCandidate(mode==='candidate');sync();updateText()}
 function restart(){if(!ready||!fixture)return;frameSamples[mode]=[];renderSamples[mode]=[];if(mode==='candidate')extraSamples=[];renderer.visualPeaks={trails:0,contacts:0,areas:0};renderer.play(fixture.events,{duration:fixture.duration,loop:true});playing=true;last=null;sync();renderer.render();updateText()}
 function toggle(){if(!ready)return;playing=!playing;last=null;sync()}
 function updateText(){if(!renderer||!fixture)return;const r=renderer.getStats();clock.textContent=Math.min(r.time,r.duration).toFixed(1)+'／'+r.duration.toFixed(1)+' 秒';progress.value=r.duration?Math.min(1,r.time/r.duration):0;
  const c=r.visualCounts;stats.textContent='目前：'+(mode==='candidate'?'程序化候選':'原版')+'・原版與候選採相同事件・已演出 '+r.eventsRendered+' 項'+(mode==='candidate'?'・尾跡 '+c.trails+'／接觸 '+c.contacts+'／範圍 '+c.areas:'');
 }
 async function loadScenario(s){const token=++generation;ready=false;playing=false;last=null;sync();scenario=s;desc.textContent=s.description;note.textContent='準備同條件觀察…';
  const f=decorateFixture(buildStudioFixture(s.ids,{mode:'simultaneous',seed:SEED}),index);
  if(disposed||!isCurrent()||token!==generation)return;
  await renderer.setScene(f.scene);if(disposed||!isCurrent()||token!==generation)return;
  renderer.preloadVisualEffects([...new Set([...s.ids,...f.events.map(e=>e.effectId).filter(Boolean)])]);fixture=f;evidence=summary(f.events);frameSamples={baseline:[],candidate:[]};renderSamples={baseline:[],candidate:[]};extraSamples=[];
  ready=true;note.textContent='原版／候選即時切換保留相同播放時間。正式特效索引 '+manifest.assets.length+' 件；不增加素材文件。靜音觀察，兩組相同。';restart()
 }
 sel.onchange=()=>void loadScenario(VISUAL_SCENARIOS.find(x=>x.id===sel.value)).catch(e=>{if(!disposed)note.textContent='載入失敗：'+e.message});
 function frame(now){if(disposed)return;raf=requestAnimationFrame(frame);if(!ready||!renderer||!playing||document.hidden){last=null;return}
  const ms=last==null?0:now-last;last=now;if(ms>0)renderer.update(Math.min(.10,ms/1000));
  const t=performance.now();renderer.render();const cost=performance.now()-t;
  if(ms>0){const f=frameSamples[mode],r=renderSamples[mode];f.push(ms);r.push(cost);if(f.length>720)f.shift();if(r.length>720)r.shift();if(mode==='candidate'){extraSamples.push(renderer.visualCpuMs);if(extraSamples.length>720)extraSamples.shift()}}
  // DOM text on 6 Hz, not every frame.
  if(!frame.lastText||now-frame.lastText>=166){frame.lastText=now;updateText()}
 }
 function statsOut(){return{ready,scenario:scenario.id,mode,playing,seed:SEED,authority:evidence,renderer:renderer?{...renderer.getStats(),eventsConsumed:renderer.cursor}:null,formalAssets:manifest?.assets?.length??0,caps:VISUAL_CAPS,
  performance:Object.fromEntries(['baseline','candidate'].map(k=>[k,{samples:frameSamples[k].length,frameP50:quantile(frameSamples[k],.5),frameP95:quantile(frameSamples[k],.95),renderP50:quantile(renderSamples[k],.5),renderP95:quantile(renderSamples[k],.95)}])),cosmeticCpuP95:quantile(extraSamples,.95),noAuthorityMutation:true}}
 try{[manifest,index]=await Promise.all([getJson('assets/battle/effects/index.json'),getJson('assets/battle/battle-index.json')]);if(disposed||!isCurrent()){abort.abort();root.remove();return null}
   renderer=new VisualCandidatePresentation(canvas,{quality:'full',speed:1,damageMode:'off',shakeStrength:'light',assetResolver:resolver,adaptiveDensity:true});renderer.setProfiles(profiles);renderer.setVisualManifest(manifest);renderer.setVisualMode('rebuild');
   await loadScenario(scenario);if(!isCurrent()){renderer.destroy();root.remove();return null}raf=requestAnimationFrame(frame)
 }catch(e){if(!disposed)note.textContent='無法載入：'+e.message}
 return{getStats:statsOut,dispose(){disposed=true;generation++;abort.abort();cancelAnimationFrame(raf);renderer?.destroy();renderer=null;root.remove()}}
}
