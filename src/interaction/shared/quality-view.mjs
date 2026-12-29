// Public-state presentation primitives. Never compute a solution or choose a move.
// Callers supply ONLY information already public under their own version contract.
const make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);return n;};
function card(label,value,{status}={}){
 const n=make('div');n.style.cssText='min-width:0;padding:.38rem .5rem;border-radius:.45rem;background:#152835;border:1px solid #637d8d;color:#f2f3ed;line-height:1.35';
 if(status===true)n.style.borderColor='#80c9a3';
 else if(status===false)n.style.borderColor='#e6a66d';
 const l=make('small',label);l.style.cssText='display:block;color:#d0e1e9;font-size:.75rem';
 n.append(l);
 if(value instanceof Node)n.append(value);else n.append(make('strong',value));
 if(status!==undefined){const s=make('small',status?' ✓ 已符合':' ○ 尚未符合');s.style.cssText='display:block;color:'+(status?'#a8e5c0':'#ffd1a2');n.append(s);}
 return n;
}
function grid(label,count){
 const panel=make('section');panel.setAttribute('aria-label',label);panel.style.cssText='min-width:0;max-width:100%;margin:.35rem 0';
 const title=make('strong',label);title.style.cssText='display:block;font-size:.86rem;margin-bottom:.25rem';panel.append(title);
 const box=make('div');box.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,'+(count>3?'88px':'112px')+'),1fr));gap:.25rem';panel.append(box);return {panel,box};
}
// S01: ordered public supply; each item's visual is provided by owner (shape, token, count).
export function publicSequence(label,items,{empty='無後續供件',render=(x)=>String(x)}={}){
 const {panel,box}=grid(label,items.length);
 if(!items.length){box.append(card('順序',empty));return panel;}
 items.forEach((v,i)=>box.append(card('第 '+(i+1)+' 個',render(v,i))));
 return panel;
}
// S02: show actual vs required side by side, with independent status and no solution.
export function publicComparison(label,rows){
 const {panel,box}=grid(label,rows.length);
 for(const r of rows){const pair=make('div');pair.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:.25rem;align-items:start';pair.append(card('現在',r.current),card('目標',r.target,{status:r.ok}));const title=make('strong',r.label);title.style.cssText='grid-column:1/-1;font-size:.82rem';pair.prepend(title);box.append(pair);}
 return panel;
}
// S03: actual selected action, position/direction or risk (caller computes from authoritative state).
export function publicForecast(label,items){
 const {panel,box}=grid(label,items.length);
 for(const r of items)box.append(card(r.label,r.value,{status:r.ok}));
 return panel;
}
// S04: chronological public stages; avoid adding a mandatory tutorial.
export function publicTimeline(label,steps,active){
 const {panel,box}=grid(label,steps.length);
 steps.forEach((step,i)=>{const c=card((i+1)+' · '+step.label,step.value??'',{status:step.ok});if(i===active){c.style.outline='2px solid #e6bb72';c.setAttribute('aria-current','step');}box.append(c);});
 return panel;
}
