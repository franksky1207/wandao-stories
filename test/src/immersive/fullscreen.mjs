// The CSS immersive viewport is always available. This controller is only
// for browser-owned fullscreen, on the actual frame element. Do not infer
// fullscreen from viewport size, a user agent string or standalone display.
export function fullscreenAction(root,doc=root?.ownerDocument,{entryFailed=false}={}) {
 if(!root||!doc||!root.isConnected)return null;
 if(doc.fullscreenElement===root)return typeof doc.exitFullscreen==='function'?'exit':null;
 if(doc.fullscreenElement||entryFailed||doc.fullscreenEnabled!==true)return null;
 return typeof root.requestFullscreen==='function'&&typeof doc.exitFullscreen==='function'?'enter':null;
}

export function createFullscreenController({root,button,onUnavailable=()=>{},isBlocked=()=>false}){
 const doc=root.ownerDocument;
 let entryFailed=false,pending=false,disposed=false,leaveRequested=false;
 const action=()=>fullscreenAction(root,doc,{entryFailed});
 function sync(){
  if(disposed)return;
  const next=action(),owned=doc.fullscreenElement===root;
  button.hidden=next===null;
  button.disabled=pending||isBlocked();
  button.textContent=owned?'退出全螢幕':'全螢幕';
  button.setAttribute('aria-pressed',String(owned));
 }
 async function toggle(){
  const next=action();if(disposed||pending||isBlocked()||!next)return false;
  pending=true;leaveRequested=false;sync();
  try {
   // Called synchronously from the user's click, before any awaited work.
   if(next==='enter')await root.requestFullscreen();else await doc.exitFullscreen();
   if(disposed||leaveRequested){if(doc.fullscreenElement===root)await doc.exitFullscreen().catch(()=>{});return false;}
   // An implementation which resolved without setting actual fullscreen
   // must not leave an apparently working control behind.
   const success=next==='enter'?doc.fullscreenElement===root:doc.fullscreenElement!==root;
   if(!success)throw Error('Browser did not complete fullscreen transition');
   return true;
  }catch(error){
   if(next==='enter')entryFailed=true;
   if(!disposed)onUnavailable(error);
   return false;
  }finally{pending=false;sync();}
 }
 doc.addEventListener('fullscreenchange',sync);
 sync();
 function leave(){
  leaveRequested=true;
  if(!pending&&doc.fullscreenElement===root)void doc.exitFullscreen().catch(()=>{});
 }
 return {sync,toggle,leave,dispose(){
  if(disposed)return;disposed=true;
  doc.removeEventListener('fullscreenchange',sync);
  if(doc.fullscreenElement===root&&typeof doc.exitFullscreen==='function')void doc.exitFullscreen().catch(()=>{});
 }};
}
