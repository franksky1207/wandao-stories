// Only existing U2/isolated fixture content plus display stress specimens, never official questions/story.
export const t=text=>({kind:'text',text}),f=(n,d)=>({kind:'fraction',n,d}),img=(asset,alt)=>({kind:'image',asset,alt});
export function richSpecimens(bank){
 const list=bank.map(q=>({id:q.id,stem:[t(q.prompt)],options:q.options.map((s,i)=>({id:'opt'+i,blocks:[t(s)]})),correctId:'opt'+q.correctIndex,order:'shuffle',explanation:q.explanation}));
 const rec=s=>list.find(q=>q.id.endsWith(s));
 rec('01-01').stem.push({kind:'rect',w:12,h:5});
 const frac=rec('01-02');frac.stem=[f(3,4),t('等於百分之多少？')];frac.order='fixed';frac.fixedReason='數值遞增';
 rec('01-03').stem.push({kind:'triangle',w:8,h:6});
 const p=rec('01-08');p.options.forEach((o,i)=>{const v=bank.find(q=>q.id.endsWith('01-08')).options[i].split('/').map(Number);o.blocks=[f(...v)]});
 rec('01-09').stem=[{kind:'power',base:2,exp:4},t('＝？')];
 rec('01-11').stem=[t('以下三個值的平均數？'),{kind:'chart',unit:'數值',bars:[{label:'甲',value:10},{label:'乙',value:20},{label:'丙',value:30}]}];
 const photos=['assets/backgrounds/01/01-01.webp','assets/backgrounds/01/01-02.webp','assets/backgrounds/01/01-03.webp','assets/backgrounds/02/02-01.webp'];
 const alts=['場景圖甲','場景圖乙','場景圖丙','場景圖丁'];
 list.push({id:'display-only-images',stem:[t('隔離圖像辨識：選擇和上方相同的圖。'),img(photos[0],alts[0])],options:photos.map((asset,i)=>({id:'opt'+i,blocks:[img(asset,alts[i])]})),correctId:'opt0',order:'shuffle',explanation:'隔離顯示試樣，不是正式內容。'});
 list.push({id:'display-only-mixed',stem:[t('隔離混合版面：選擇和上圖相同的一組。'),img(photos[1],alts[1])],options:photos.map((asset,i)=>({id:'opt'+i,blocks:[img(asset,alts[i]),t(alts[i])]})),correctId:'opt1',order:'shuffle',explanation:'隔離顯示試樣，不是正式內容。'});
 const source=bank[0];list.push({id:"display-only-overlong",stem:[t((source.prompt+"　").repeat(5)),{kind:"rect",w:12,h:5}],options:source.options.map((v,i)=>({id:"opt"+i,blocks:[t((v+"；").repeat(5))]})),correctId:"opt"+source.correctIndex,order:"shuffle",explanation:"只用來檢查不可完整顯示的舊題重複壓力，不是正式題。"});
 return list;
}
export function storyProgram(steps){
 const line=(x,id)=>({id,sceneId:x.sceneId,npcIds:x.npcIds,speakerId:x.speakerId,text:x.text});
 const out=steps.map((x,i)=>line(x,'beat'+i));
 const base=steps[3];out[3].choices=base.choices.map((x,i)=>({id:x.id,label:x.label,response:{...line(steps[4],'response'+i),sceneId:base.sceneId,npcIds:base.npcIds,speakerId:base.speakerId,text:x.nextText}}));
 out[4].cue='memory'; // Compare a restrained temporary tone; not a new formal interpretation of original story.
 return {version:1,entranceSceneId:steps[0].sceneId,beats:out};
}
