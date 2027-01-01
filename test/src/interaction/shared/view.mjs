// Reusable DOM primitives for the three story-stage layouts. No gameplay rules.
export function element(tag,cls='',content){
 const node=document.createElement(tag);if(cls)node.className=cls;
 if(content!==undefined)node.textContent=String(content);return node;
}
export function action(label,handler,{primary=false,disabled=false,id}={}){
 const b=element('button',primary?'iw-button iw-primary':'iw-button',label);
 b.type='button';b.disabled=disabled;if(id)b.dataset.action=id;
 b.addEventListener('click',handler);return b;
}
export function stageFrame({title,category,academy,story,progress,rules}){
 const frame=element('article','iw-frame');
 const bar=element('header','iw-frame-head');
 const tags=element('div','iw-tags');tags.append(element('span','iw-chip',academy),element('span','iw-chip',category),element('span','iw-chip',progress));
 bar.append(tags,element('h2','',title));if(story)bar.append(element('p','iw-story',story));
 const details=element('details','iw-rules');details.open=true;
 details.append(element('summary','','玩法說明'),element('p','',rules));
 const area=element('div','iw-play-area');
 const footer=element('div','iw-actions');frame.append(bar,details,area,footer);
 return {frame,bar,tags,area,footer,details};
}
export function resultPanel(title,detail,{success,action:next}={}){
 const panel=element('section','iw-result '+(success===false?'iw-failure':'iw-success'));
 panel.setAttribute('role','status');
 panel.append(element('span','iw-result-icon',success===false?'◇':'✧'),element('h3','',title),element('p','',detail));
 if(next)panel.append(next);return panel;
}
export function progressBar(){
 const outer=element('div','iw-clock');const bar=element('progress','iw-meter');
 bar.max=10000;bar.value=10000;bar.setAttribute('aria-label','作答剩餘時間');
 const count=element('strong','iw-count','10.0 秒');outer.append(bar,count);
 return {outer,update(ms){bar.value=Math.max(0,ms);count.textContent=(Math.max(0,ms)/1000).toFixed(1)+' 秒';}};
}
