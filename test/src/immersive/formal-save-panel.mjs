// Presentation of the already-supported formal local save operations.
import {playerMessage} from './player-copy.mjs';
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
export function mountFormalSavePanel({host,service,onChange=()=>{},notify=()=>{},onError=()=>{},onClose=()=>{}}){
 let disposed=false,busy=false,stage='normal',url=null;
 const root=make('section','p3-save-panel'),message=make('output','p3-error');message.setAttribute('role','status');host.replaceChildren(root);
 const button=(text,fn,style='imm-btn')=>{const b=make('button',style,text);b.type='button';b.onclick=()=>{if(!disposed&&!busy)void fn()};return b;};
 async function run(fn){if(disposed||busy)return;busy=true;message.textContent='';for(const b of root.querySelectorAll('button,input'))b.disabled=true;try{await fn();}catch(error){if(!disposed){message.textContent=playerMessage(error,{save:true});onError(error);}}finally{busy=false;if(!disposed)for(const b of root.querySelectorAll('button,input'))b.disabled=false;}}
 function backup(){return run(async()=>{const data=await service.exportSave();if(disposed)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=make('a');a.href=url;a.download='萬道學園-正式存檔.json';a.click();notify('正式存檔備份已匯出。');});}
 function normal(){stage='normal';root.replaceChildren(make('h3','','本機存檔'),make('p','','遊戲自動保存位置與進度。建議定期匯出備份；備份僅存於你的裝置，不會上傳。'),button('匯出手動備份',backup));
  const label=make('label','p3-file','選擇正式存檔備份'),input=make('input');input.type='file';input.accept='.json,application/json';label.append(input);root.append(label,button('匯入備份',()=>{if(!input.files?.[0]){message.textContent='請先選擇備份檔案。';return;}const file=input.files[0];root.replaceChildren(make('h3','','覆蓋目前遊戲進度？'),make('p','','匯入僅接受正式備份，會替換目前角色、位置、資源與進度。無效或損壞檔案不會替換原存檔。'),button('確認匯入',()=>run(async()=>{await service.importSave(await file.text());if(disposed)return;notify('存檔已還原。');onChange();onClose();})),button('取消',normal),message);}),button('重新開始',()=>reset(1),'imm-btn p3-danger'),message);
 }
 function reset(step){stage='reset-'+step;root.replaceChildren(make('h3','','重新開始冒險'),make('p','',step===1?'重新開始會清除能力、任務、資源與探索進度，但保留人物造型。請先匯出備份。':'最後確認：冒險將從萬道廣場重新開始。沒有備份時，無法保證取回原進度。'),button(step===1?'仍要重新開始':'確認清除並重新開始',()=>step===1?reset(2):run(async()=>{await service.resetSave(undefined,{gender:service.getSnapshot()?.state?.settings?.exploreGender??'male'});if(disposed)return;notify('已重新開始冒險。');onChange();onClose();}),'imm-btn p3-danger'),button('取消',normal),message);}

 normal();return {getStage:()=>stage,dispose(){disposed=true;if(url)URL.revokeObjectURL(url);root.remove()}};
}
