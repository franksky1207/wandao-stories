// Cosmetic-only asset selection and shared presentation timeline.
// This module cannot evaluate a contest, alter a receipt, or generate an authority NPC.
import {rng} from './authority.mjs';
const norm=x=>String(x??'').padStart(2,'0');
const acceptKind=x=>({'backgrounds':'background','bodies':'body','heads':'head','back-hair':'back-hair','hair':'back-hair','accessories':'accessory','props':'prop','beasts':'beast','masks':'mask'}[x]??x);
const gender=x=>({'male':'M','female':'F','m':'M','f':'F'}[x]??x);
export function normalizeContestIndex(raw={}){
 const assets=(raw.assets??[]).map(a=>({...a,kind:acceptKind(a.kind??a.category),gender:gender(a.gender??a.sex),contest:a.contest==null?null:norm(a.contest),anchor:a.anchor??a.anchors??{}}));
 return {assets,contests:raw.contests??[],composition:raw.composition??{},byId:new Map(assets.map(a=>[a.id,a]))};
}
const sample=(a,r)=>a.length?a[Math.floor(r()*a.length)]:null;
function chooseHead(index,sex,r,player){
 const candidates=index.assets.filter(x=>x.kind==='head'&&x.gender===sex&&(player?x.variant==='player':x.variant!=='player'));
 return sample(candidates,r);
}
function posesFor(index,event,sex,alt){
 const all=index.assets.filter(x=>x.kind==='body'&&x.gender===sex);
 const main=all.filter(x=>x.contest===event.artId);
 let eligibleAlt=all.filter(x=>!x.contest&&x.family===event.family);
 if(event.artId==='12'&&!['action','finish'].every(pose=>eligibleAlt.some(a=>a.pose===pose&&a.rideCompatible===true&&a.anchor?.mount)))eligibleAlt=[];
 return alt&&eligibleAlt.length?eligibleAlt:main.length?main:eligibleAlt;
}
function bodyPoses(assets){
 const aliases={neutral:['neutral','N','idle','stand','base'],action:['action','G','W','M','A','C','R','cast','work','active','charge','ride'],finish:['finish','release','fire','forward','attack','lean','second','action2']};
 const found=Object.fromEntries(Object.entries(aliases).map(([slot,labels])=>[slot,assets.find(a=>labels.includes(a.pose))??null]));
 found.neutral??=assets[0]??null;found.action??=assets[1]??found.neutral;found.finish??=assets[2]??found.action;
 return found;
}
export const colorHex=c=>typeof c==='string'?c:c?.color;
export function commonApprovedColors(assets){
 const unique=[...new Map(assets.filter(Boolean).map(x=>[x.id,x])).values()];
 if(!unique.length)return [];
 const colors=a=>a.maskPath&&Array.isArray(a.approvedColors??a.palette)?(a.approvedColors??a.palette).map(colorHex).filter(Boolean):[];
 return colors(unique[0]).filter(c=>unique.every(a=>colors(a).includes(c)));
}
export function commonApprovedSkinGains(head,bodies){
 if(!head||head.variant==='player'||!head.skinMaskPath||!Array.isArray(head.approvedSkinGains))return [];
 const unique=[...new Map(bodies.filter(Boolean).map(a=>[a.id,a])).values()];
 if(!unique.length||unique.some(b=>!b.skinMaskPath||!head.skinCompatibleBodyIds?.includes(b.id)||!b.skinCompatibleHeadIds?.includes(head.id)))return [];
 return head.approvedSkinGains.filter(g=>typeof g==='number'&&g>0&&g<=1&&unique.every(b=>b.approvedSkinGains?.includes(g)));
}
// Every active pose must have a directly observed head-outfit-accessory
// compatibility record. A head-only whitelist (from the original prototype)
// is not sufficient for formal display.
export function isAccessoryCompatible(accessory,head,bodies,contestId){
 if(!accessory||!head||!accessory.headIds?.includes(head.id)||!Number.isFinite(accessory.scale)||accessory.scaleBasis!=='head-width')return false;
 const placement=accessory.placements?.[head.id]??accessory.positions?.[head.id];
 if(!Array.isArray(placement)||placement.length!==2||!placement.every(Number.isFinite))return false;
 const ids=[...new Set(bodies.filter(Boolean).map(b=>b.id))];
 if(!ids.length)return false;
 const c=contestId??bodies.find(b=>b?.contest)?.contest;
 if(!c)return false;
 const rows=(accessory.compatibility??[]).filter(x=>x.headId===head.id&&norm(x.contestId)===norm(c));
 return rows.some(row=>ids.every(id=>row.bodyIds?.includes(id)));
}
export function makeAppearance({index,event,sex='M',player=false,seed=1,used=[]}={}){
 const r=rng(seed),s=player?sex:(r()<.5?'M':'F');
 const options=index.assets.filter(x=>x.kind==='head'&&x.gender===s&&(player?x.variant==='player':x.variant!=='player'));
 const fresh=options.filter(x=>!used.includes(x.id));
 const head=sample(fresh.length?fresh:options,r)??chooseHead(index,s,r,player);
 const bodies=posesFor(index,event,s,!player&&r()<.65);
 let poseSet=bodyPoses(bodies);
 // When explicit family variants exist, choose one body set only for all poses.
 const group=poseSet.neutral?.group??poseSet.neutral?.outfit;
 if(group)poseSet=bodyPoses(bodies.filter(x=>(x.group??x.outfit)===group));
 const back=index.assets.find(x=>x.kind==='back-hair'&&(x.headId===head?.id||x.parent===head?.id||head?.backHair===x.id||head?.backHairId===x.id||x.forHead===head?.id))??null;
 const accessory=null; // Accessories are inspectable props unless an approved head whitelist exists.
 const approvedAccessories=index.assets.filter(x=>x.kind==='accessory'&&isAccessoryCompatible(x,head,Object.values(poseSet),event.artId));
 const useAccessory=!player&&approvedAccessories.length&&r()<.35?sample(approvedAccessories,r):accessory;
 const color=player||useAccessory?null:sample(commonApprovedColors(Object.values(poseSet)),r);
 const headColor=player||useAccessory?null:sample(commonApprovedColors([head,back].filter(Boolean)),r);
 const gains=player||useAccessory?[]:commonApprovedSkinGains(head,Object.values(poseSet));const skinGain=gains.length?sample([1,...gains],r):1;
 return Object.freeze({sex:s,contestId:event.artId,head,back,poses:poseSet,accessory:useAccessory,color,headColor,skinGain,mirror:false,headId:head?.id??null});
}
export function findBackground(index,event){
 const named=index.contests.find(x=>norm(x.id)===event.artId)?.background;
 return index.byId.get(named)??index.assets.find(x=>x.kind==='background'&&x.contest===event.artId)??index.byId.get(event.artId+'-background')??null;
}
export const PROPS=Object.freeze({
 '01':['01-lectern','01-scroll'],'02':['02-bow','02-arrow-glow','02-target'],
 '03':['shared-workbench','03-pot','03-ingredients','03-dish','03-tool'],
 '04':['shared-workbench','04-coins','04-crate','04-scale'],
 '05':['05-lute','05-drum','shared-pedestal'],'06':['shared-workbench','06-gear','06-housing','06-core','06-machine'],
 '07':['shared-workbench','07-board','07-piece-a','07-piece-b'],
 '08':['shared-workbench','08-dummy','08-kit','08-crystal'],
 '09':['shared-pedestal','09-planter','09-sprout','09-plant','09-stone'],
 '10':[],'11':['shared-pedestal','11-raw','11-half','11-statue'],
 '12':['12-flag'],'13':['13-launcher','13-petal']
});
export const CUES=Object.freeze({
 '01':'AV-PAPER-OPEN','02':'AV-BOW-LAUNCH','03':'AV-FOOD-MEAL','04':'AV-COIN-CHIME','05':'S16-b','06':'AV-WOOD-CLICK','07':'AV-WOOD-CLICK','08':'S17-a','09':'P-S12-a','10':'S06-a','11':'AV-CHISEL','12':'AV-BEAST-CHARGE','13':'P-S10-a'
});
export const EFFECTS=Object.freeze({
 '03':'fx-36-B-shortflame','06':'fx-global-cast-glint','08':'fx-13-D-soul','09':'fx-10-A-contact','10':'fx-22-B-cross-seal','11':'fx-01-B-contact','13':'fx-02-A-cast'
});
export const DURATION=4;
export function poseAt(t){
 const phase=t<.22?'neutral':t<.72?'action':t<.90?'finish':'neutral';
 return phase;
}
export function presentationFrame(t,roundSide,reduceMotion=false){
 t=Math.max(0,Math.min(1,t));
 const pulse=t<.9?Math.sin(Math.PI*Math.max(0,(t-.18)/.72)):0;
 return {pose:poseAt(t),progress:t,move:reduceMotion?0:Math.max(0,pulse)*.012,
   bob:reduceMotion?0:Math.sin(t*Math.PI*8)*Math.max(0,pulse)*.006,
   // Both actors perform before reveal; never infer result from cosmetic action.
   action:t>=.20&&t<.85,side:roundSide};
}
export function makeTimeline({duration=DURATION,onFrame,onReveal,requestFrame=cb=>requestAnimationFrame(cb),cancelFrame=id=>cancelAnimationFrame(id),now=()=>performance.now(),onCue=()=>{}}={}){
 let handle=null,origin=0,running=false,revealed=false,cue=false;
 function reveal(){
  if(revealed)return false;revealed=true;running=false;if(handle!=null)cancelFrame(handle);handle=null;onFrame?.(1);onReveal?.();return true;
 }
 function tick(){
  if(!running)return;const p=Math.min(1,Math.max(0,(now()-origin)/(duration*1000)));
  if(p>=.22&&!cue){cue=true;onCue()}
  if(p>=1){reveal();return}onFrame?.(p);handle=requestFrame(tick);
 }
 return {
  start({skip=false}={}){if(running||revealed)return false;if(skip||duration===0)return reveal();origin=now();running=true;onFrame?.(0);handle=requestFrame(tick);return true},
  skip:reveal,
  cancel(){running=false;if(handle!=null)cancelFrame(handle);handle=null;revealed=true;},
  get running(){return running},get revealed(){return revealed}
 };
}
