// Shared development-center presentation preferences, not player saves or authority.
// Percent integers keep UI and persistence independent from the engine's 0..1 gain.
export const PRESENTATION_PREFS_KEY='wandao.development-center.audio.v1';
export function defaultPresentationPreferences(reducedMotion=false){
  return {music:70,sfx:35,muted:false,shake:reducedMotion?'off':'light'};
}
export function normalizePresentationPreferences(value,defaults=defaultPresentationPreferences()){
  const x=value&&typeof value==='object'?value:{};
  const pct=(n,fallback)=>typeof n==='number'&&Number.isFinite(n)?Math.round(Math.max(0,Math.min(100,n))):fallback;
  return {music:pct(x.music,defaults.music),sfx:pct(x.sfx,defaults.sfx),muted:typeof x.muted==='boolean'?x.muted:defaults.muted,
    shake:['off','light','strong'].includes(x.shake)?x.shake:defaults.shake};
}
export function createPresentationPreferences({storage, reducedMotion=false}={}){
  const defaults=defaultPresentationPreferences(reducedMotion);
  let state={...defaults},persistFailed=false;
  const read=()=>{if(persistFailed)return {...state};try{const raw=storage?.getItem(PRESENTATION_PREFS_KEY);if(raw!=null)state=normalizePresentationPreferences(JSON.parse(raw),defaults);}catch{}return {...state};};
  const write=(next)=>{state=normalizePresentationPreferences(next,defaults);try{storage?.setItem(PRESENTATION_PREFS_KEY,JSON.stringify(state));persistFailed=false;}catch{persistFailed=true;}return {...state};};
  return {get:read,set:patch=>write({...read(),...patch}),reset:()=>write(defaults)};
}
let shared;
export function presentationPreferences(){
  if(!shared){
    let storage,reducedMotion=false;
    try{storage=globalThis.localStorage;}catch{}
    try{reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;}catch{}
    shared=createPresentationPreferences({storage,reducedMotion});
  }
  return shared;
}
