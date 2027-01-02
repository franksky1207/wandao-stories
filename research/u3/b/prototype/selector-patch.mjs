// HTTP response-only research adapter, no gameplay mutation; world IDs, callback and disabled rules unchanged.
export function createWorldSelector({maps,onSelect}){
 const root=document.createElement('div');root.className='imm-world-selector u3-atlas';
 const style=document.createElement('style');style.textContent=`
 .u3-atlas .imm-world-grid{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px}
 .u3-atlas .imm-world-tile{display:flex!important;flex-direction:column;justify-content:flex-start;align-items:stretch;min-width:0;padding:3px 3px 6px!important;gap:5px;white-space:normal!important;font-size:14px;line-height:1.3;text-align:center;height:auto;min-height:0}
 .u3-atlas .imm-world-tile img{width:100%;aspect-ratio:16/9;display:block;object-fit:cover;border-radius:4px;min-height:0}
 .u3-atlas .imm-world-tile[aria-current=true]{opacity:.8;box-shadow:0 0 0 2px #f3d89a}
 .u3-atlas .imm-world-tile:focus-visible{outline:2px solid #fae1a4;outline-offset:1px}
 .u3-atlas .imm-world-home{width:100%}
 .u3-atlas .imm-world-home img{object-position:center 48%}
 @media(orientation:landscape) and (max-height:520px){.u3-atlas .imm-world-grid{grid-template-columns:repeat(auto-fit,minmax(99px,1fr));gap:5px}}
 @media(max-width:370px) and (orientation:portrait){.u3-atlas .imm-world-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 `;root.append(style);
 const grid=document.createElement('div');grid.className='imm-world-grid';grid.setAttribute('aria-label','學院');
 const destinations=new Map();
 for(const map of maps){const id=map.id??map.mapId;if(destinations.has(id))throw Error('重複地點');const b=document.createElement('button');b.type='button';b.className='imm-btn imm-world-tile '+(id==='radial'?'imm-world-home':'imm-world-academy');b.dataset.worldDestination=id;
 const label=id==='radial'?'萬道廣場（主城）':String(map.name??map.label).replace(/^\d{2}[\s.、：:－-]+/,'');
 const img=document.createElement('img');img.src='/u3-b/working/thumbs/'+id+'.webp';img.loading='lazy';img.alt='';img.decoding='async';const text=document.createElement('span');text.textContent=label;b.setAttribute('aria-label',label);b.append(img,text);
 b.onclick=()=>{if(!b.disabled)onSelect(id)};
 grid.append(b);destinations.set(id,b)}
 root.append(grid);return {root,project(mapId,{disabled=false}={}){for(const [id,b] of destinations){const current=mapId===id;b.disabled=Boolean(disabled||current);b.setAttribute('aria-current',String(current))}}}
}
