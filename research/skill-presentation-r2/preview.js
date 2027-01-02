(function(){
'use strict';
const {cards,affixCards,axis}=window.CAPABILITY_PREVIEW;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const byId=id=>document.getElementById(id),list=byId('cards'),query=byId('query'),category=byId('category'),samples=byId('samples');
const kinds={combat:'戰鬥技能',production:'生產技能',item:'特殊道具',affix:'裝備詞綴'};
const ctxNotes={role:'持有狀態・可預覽未習得階級',task:'取得預覽・不揭露任務內容',battle:'戰前預覽・基礎數值',gear:'詞綴階級基準・非抽得數值'};
let context='role';
const selections=new Map(),opened=new Set(),detailOpen=new Set(),elements=new Map(),savedFilters=new Map();
function iconURL(c,rank){let p=c.icons[rank-1]??c.icons[0];return window.ICON_DATA?(window.ICON_DATA[p]??window.ICON_DATA[c.icons[0]]):'../../'+p}
function icon(c,rank){
 if(c.kind==='affix')return el('span',c.school[0],'ability-icon affix-mark');
 let n=el('img',null,'ability-icon');n.src=iconURL(c,rank);n.alt='';n.width=46;n.height=46;n.loading='lazy';n.decoding='async';return n;
}
function status(c){
 if(c.kind==='affix')return c.school;
 if(c.kind==='item')return c.owned===4?'已生效':c.owned+'／4 碎片';
 return c.owned?axis[c.owned-1]+'階':'未習得';
}
function rankOf(c){return selections.get(c.id)??(c.kind==='item'?1:Math.max(1,c.owned));}
function renderMetrics(fields){
 let dl=el('dl',null,'metrics');dl.style.setProperty('--metric-cols',Math.min(fields.length,3));for(const f of fields){let d=el('div');d.append(el('dt',f.label),el('dd',f.value));if(f.note)d.append(el('small',f.note));dl.append(d);}return dl
}
function installBody(c,body,headIcon){
 const rbar=el('div',null,'rank-bar'),slot=el('div',null,'body-inner');
 // This container is never replaced on rank switch. Focus and summary stay put.
 const ranks=[];
 if(c.kind!=='item'){
  rbar.setAttribute('role','group');rbar.setAttribute('aria-label','預覽階級');
  for(let i=1;i<=4;i++){const b=el('button',null,'rank-btn');b.type='button';b.dataset.rank=String(i);b.append(el('strong',axis[i-1]+'階'));
   if(c.kind!=='affix')b.append(el('small',c.owned>=i?'已習得':'預覽'));
   b.addEventListener('click',()=>{selections.set(c.id,i);refresh();});rbar.append(b);ranks.push(b)
  }
  body.append(rbar);
 }
 body.append(slot);
 let detailButton=null;
 function refresh(){
  const rank=rankOf(c),m=c.stages[c.kind==='item'?0:rank-1];
  // Row icon represents the held stage; previewing another rank never changes it.
  ranks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===rank)));
  // Do not rebuild the list or rank row when a stage changes. Never scrollIntoView here.
  slot.replaceChildren();
  if(!c.sample&&c.kind!=='affix')slot.append(el('p','保留現行摘要・未做新版精簡','old-note'));
  if(m.type?.length){const type=el('div',null,'type-line');for(const t of m.type){const badge=el('span',t,'type');badge.dataset.type=t;type.append(badge)}if(m.type.some(t=>['直擊','召喚','持續','道具傷害'].includes(t)))type.append(el('small','基礎傷害百分比以攻擊力計','basis-note'));slot.append(type);}
  slot.append(el('p',m.description,'description'));
  if(m.fields?.length)slot.append(renderMetrics(m.fields));
  if(c.kind==='item')slot.append(el('p',c.owned===4?'已集齊四片，永久生效，不占裝備欄。':'集齊四片才永久生效；碎片本身沒有能力。','unlock-note'));
  if(c.kind==='affix')slot.append(el('p','顯示本階基準；實際值依裝備抽取結果。','rank-note'));
  if(m.details){
   const button=el('button',null,'detail-toggle');button.type='button';button.dataset.detailToggle='';const detail=el('section',null,'detail');detail.id='detail-'+c.id;
   const h=el('span','詳細效果'),arrow=el('span','▾','arrow');button.append(h,arrow);button.setAttribute('aria-controls',detail.id);
   detail.append(el('h3',m.details.heading));
   for(const row of m.details.rows??[]){const line=el('div',null,'effect-row');line.append(el('span',row.label),el('strong',row.value));if(row.note)line.append(el('small',row.note));detail.append(line);}
   if(m.details.rules?.length){const ul=el('ul',null,'rules');for(const rule of m.details.rules)ul.append(el('li',rule));detail.append(ul);}
   if(m.affixes?.length)detail.append(affixNode(m.affixes));
   function setDetail(v){detail.hidden=!v;button.setAttribute('aria-expanded',String(v));h.textContent=v?'收合詳細效果':'詳細效果';arrow.textContent=v?'▴':'▾';}
   setDetail(detailOpen.has(c.id));
   button.addEventListener('click',()=>{const open=detail.hidden;if(open)detailOpen.add(c.id);else detailOpen.delete(c.id);setDetail(open);});
   slot.append(button,detail);detailButton=button;
  }else{if(m.affixes?.length)slot.append(affixNode(m.affixes));detailButton=null;}
 }
 refresh();return {refresh};
}
function affixNode(list){const p=el('p',null,'affixes');p.append(el('strong','與本技相關的詞綴：'),document.createTextNode(list.join('、')+'。'));return p}
function makeCard(c){
 const card=el('article',null,'card');card.dataset.cardId=c.id;card.dataset.sample=String(c.sample);
 const head=el('button',null,'card-head');head.type='button';head.dataset.cardToggle=c.id;
 const cover=icon(c,c.kind==='item'?1:Math.max(1,c.owned)),title=el('span',null,'title-stack');
 title.append(el('span',c.name,'ability-name'),el('span',c.kind==='affix'?kinds[c.kind]:c.school+'學院・'+kinds[c.kind],'subtitle'));
 const own=el('span',status(c),'status');own.dataset.owned=String(c.owned>0);
 const arr=el('span','▾','arrow');arr.setAttribute('aria-hidden','true');
 head.append(cover,title,own,arr);const body=el('div',null,'body');body.id='body-'+c.id;head.setAttribute('aria-controls',body.id);card.append(head,body);
 let mounted=null;
 function toggle(open){head.setAttribute('aria-expanded',String(open));card.dataset.open=String(open);arr.textContent=open?'▴':'▾';body.hidden=!open;if(open&&!mounted)mounted=installBody(c,body,cover);}
 head.addEventListener('click',()=>{const open=body.hidden;if(open)opened.add(c.id);else opened.delete(c.id);toggle(open)});
 toggle(opened.has(c.id));return card;
}
function option(v,t){const o=el('option',t);o.value=v;return o}
function source(){return context==='gear'?affixCards:cards.filter(c=>context==='battle'?c.kind==='combat'||c.kind==='item':true)}
function categories(){const opts=context==='gear'?[['all','全部'],['武器','武器'],['防具','防具'],['飾品','飾品']]:[['all','全部'],['combat','戰鬥技能'],...(context==='battle'?[]:[['production','生產技能']]),['item','特殊道具'],...Array.from(new Map(cards.map(c=>[c.academyId,c.school]))).map(([id,school])=>['academy:'+id,school+'學院'])];return opts}
function render(){
 const q=query.value.trim().toLowerCase(),v=category.value,rows=source().filter(c=>(!samples.checked||c.sample)&&(v==='all'||c.kind===v||c.kind==='affix'&&c.school===v||v==='academy:'+c.academyId)&&(!q||(c.name+' '+c.school+' '+(c.academyId??'')).toLowerCase().includes(q)));
 const fragment=document.createDocumentFragment();
 for(const c of rows){let node=elements.get(c.id);if(!node){node=makeCard(c);elements.set(c.id,node)}fragment.append(node);}
 list.replaceChildren(fragment);
 byId('count').textContent=rows.length+' 項'+(samples.checked?'代表樣本':'')+'／'+source().length+' 項';
 byId('empty').hidden=!!rows.length;byId('context-note').textContent=ctxNotes[context];
}
function switchContext(key){
 if(context===key)return;
 savedFilters.set(context,{q:query.value,v:category.value,s:samples.checked});
 context=key;
 document.querySelectorAll('[data-context]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.context===key)));
 category.replaceChildren(...categories().map(x=>option(...x)));
 const f=savedFilters.get(key);query.value=f?.q??'';category.value=f?.v??'all';samples.checked=f?.s??true;render();
}
document.querySelectorAll('[data-context]').forEach(b=>b.addEventListener('click',()=>switchContext(b.dataset.context)));
category.replaceChildren(...categories().map(x=>option(...x)));
query.addEventListener('input',render);category.addEventListener('change',render);samples.addEventListener('change',render);render();
})();
