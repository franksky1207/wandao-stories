import test from 'node:test';
import assert from 'node:assert/strict';
import {fullscreenAction,createFullscreenController} from '../../src/immersive/fullscreen.mjs';

const fixture=()=>{
 const doc=new EventTarget();doc.fullscreenEnabled=true;doc.fullscreenElement=null;
 const root={isConnected:true,ownerDocument:doc};root.requestFullscreen=async()=>{doc.fullscreenElement=root;doc.dispatchEvent(new Event('fullscreenchange'));};
 doc.exitFullscreen=async()=>{doc.fullscreenElement=null;doc.dispatchEvent(new Event('fullscreenchange'));};
 const button={attrs:{},setAttribute(k,v){this.attrs[k]=v;}};
 return {root,doc,button};
};
test('fullscreen is exposed only to supported, connected target or owned fullscreen',()=>{
 const {root,doc}=fixture();
 assert.equal(fullscreenAction(root),'enter');
 doc.fullscreenEnabled=false;assert.equal(fullscreenAction(root),null);
 doc.fullscreenEnabled=true;doc.fullscreenElement={};assert.equal(fullscreenAction(root),null);
 doc.fullscreenElement=root;doc.fullscreenEnabled=false;assert.equal(fullscreenAction(root),'exit');
 doc.fullscreenElement=null;doc.fullscreenEnabled=true;assert.equal(fullscreenAction(root,doc,{entryFailed:true}),null);
 root.isConnected=false;assert.equal(fullscreenAction(root),null);
});
test('fullscreen change, enter/exit, external owner and disposal',async()=>{
 const {root,doc,button}=fixture();let blocked=false;
 const controller=createFullscreenController({root,button,isBlocked:()=>blocked});
 assert.equal(button.hidden,false);assert.equal(button.textContent,'全螢幕');
 blocked=true;controller.sync();assert(button.disabled);assert.equal(await controller.toggle(),false);
 blocked=false;assert.equal(await controller.toggle(),true);assert.equal(doc.fullscreenElement,root);assert.equal(button.attrs['aria-pressed'],'true');
 assert.equal(await controller.toggle(),true);assert.equal(doc.fullscreenElement,null);assert.equal(button.textContent,'全螢幕');
 const other={};doc.fullscreenElement=other;doc.dispatchEvent(new Event('fullscreenchange'));assert(button.hidden);
 controller.dispose();assert.equal(doc.fullscreenElement,other);
});
test('rejected or falsely completed entry hides control and preserves nonfullscreen state',async()=>{
 for(const result of ['reject','no-transition']){
  const {root,doc,button}=fixture();root.requestFullscreen=async()=>{if(result==='reject')throw Error('denied')};
  let failure=0;const controller=createFullscreenController({root,button,onUnavailable:()=>failure++});
  assert.equal(await controller.toggle(),false);assert.equal(doc.fullscreenElement,null);assert(button.hidden);assert.equal(failure,1);
  assert.equal(await controller.toggle(),false);assert.equal(failure,1);controller.dispose();
 }
});
test('leaving an older standalone battle while fullscreen is pending releases it on completion',async()=>{
 const {root,doc,button}=fixture();let enter;
 root.requestFullscreen=()=>new Promise(resolve=>{enter=()=>{doc.fullscreenElement=root;doc.dispatchEvent(new Event('fullscreenchange'));resolve()};});
 const controller=createFullscreenController({root,button});
 const result=controller.toggle();controller.leave();enter();
 assert.equal(await result,false);assert.equal(doc.fullscreenElement,null);controller.dispose();
});
